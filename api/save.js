// Funkcja Vercel: konta graczy i zapisy w chmurze (Upstash Redis przez REST, bez zależności).
import crypto from 'node:crypto';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const MAX_SIZE = 200_000;

async function redis(...cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const hashPass = (pass, salt) => crypto.scryptSync(String(pass), salt, 32).toString('hex');
const safeEq = (a, b) => {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: true, cloud: !!(URL_ && TOKEN) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metoda niedozwolona.' });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'Chmura nie jest skonfigurowana — podłącz bazę Upstash Redis w panelu Vercel.' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const { action, nick, pass, token, data } = body || {};

  if (typeof nick !== 'string' || !/^[\p{L}\p{N}_-]{3,20}$/u.test(nick)) {
    return res.status(400).json({ error: 'Nick: 3–20 znaków (litery, cyfry, _ lub -).' });
  }
  const key = 'kpg:user:' + nick.toLowerCase();

  try {
    if (action === 'register') {
      if (typeof pass !== 'string' || pass.length < 4 || pass.length > 64) return res.status(400).json({ error: 'Hasło: 4–64 znaki.' });
      if (data && JSON.stringify(data).length > MAX_SIZE) return res.status(413).json({ error: 'Zapis jest za duży.' });
      const salt = crypto.randomBytes(16).toString('hex');
      const tok = crypto.randomBytes(24).toString('hex');
      const rec = { nick, salt, hash: hashPass(pass, salt), token: tok, data: data || null, updated: Date.now(), created: Date.now() };
      const ok = await redis('SET', key, JSON.stringify(rec), 'NX');
      if (!ok) return res.status(409).json({ error: 'Ten nick jest już zajęty.' });
      return res.status(200).json({ nick, token: tok, updated: rec.updated });
    }

    const raw = await redis('GET', key);
    if (!raw) return res.status(404).json({ error: 'Nie ma gracza o takim nicku.' });
    const rec = JSON.parse(raw);

    if (action === 'login') {
      // prosty limit prób logowania: 10 na 5 minut
      const rl = 'kpg:rl:' + nick.toLowerCase();
      const n = await redis('INCR', rl);
      if (n === 1) await redis('EXPIRE', rl, 300);
      if (n > 10) return res.status(429).json({ error: 'Za dużo prób. Spróbuj za kilka minut.' });
      if (!safeEq(hashPass(pass || '', rec.salt), rec.hash)) return res.status(401).json({ error: 'Złe hasło.' });
      await redis('DEL', rl);
      return res.status(200).json({ nick: rec.nick, token: rec.token, data: rec.data, updated: rec.updated });
    }

    if (!token || !safeEq(token, rec.token)) return res.status(401).json({ error: 'Sesja wygasła — zaloguj się ponownie.' });

    if (action === 'load') return res.status(200).json({ data: rec.data, updated: rec.updated });
    if (action === 'save') {
      if (!data || typeof data !== 'object') return res.status(400).json({ error: 'Brak danych zapisu.' });
      if (JSON.stringify(data).length > MAX_SIZE) return res.status(413).json({ error: 'Zapis jest za duży.' });
      rec.data = data;
      rec.updated = Date.now();
      await redis('SET', key, JSON.stringify(rec));
      return res.status(200).json({ updated: rec.updated });
    }
    return res.status(400).json({ error: 'Nieznana akcja.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Błąd bazy danych.' });
  }
}
