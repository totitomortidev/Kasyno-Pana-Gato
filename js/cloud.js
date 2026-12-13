// Zapis w chmurze przez funkcję Vercel /api/save (baza Upstash Redis).
import { S } from './state.js';

const ACC = 'kpg_account';
export const cloud = {
  acc: JSON.parse(localStorage.getItem(ACC) || 'null'), // { nick, token }
  available: null,
  lastSync: 0,
  error: '',
};

async function api(body) {
  let r;
  try {
    r = await fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: body.action === 'save' });
  } catch { throw new Error('Brak połączenia z serwerem.'); }
  let j;
  try { j = await r.json(); } catch { throw new Error('Chmura jest niedostępna (gra nie działa na Vercelu?).'); }
  if (!r.ok) throw new Error(j.error || 'Błąd serwera');
  return j;
}

export async function checkCloud() {
  try {
    const r = await fetch('/api/save');
    const j = await r.json();
    cloud.available = !!j.cloud;
  } catch { cloud.available = false; }
  return cloud.available;
}

function setAcc(a) { cloud.acc = a; if (a) localStorage.setItem(ACC, JSON.stringify(a)); else localStorage.removeItem(ACC); }

export async function register(nick, pass) {
  const j = await api({ action: 'register', nick, pass, data: S.data });
  setAcc({ nick: j.nick, token: j.token });
  cloud.lastSync = Date.now(); S.dirty = false;
  return j;
}
export async function login(nick, pass) {
  const j = await api({ action: 'login', nick, pass });
  setAcc({ nick: j.nick, token: j.token });
  return j; // { data, updated }
}
export async function push() {
  if (!cloud.acc || !S.data) return false;
  try {
    await api({ action: 'save', nick: cloud.acc.nick, token: cloud.acc.token, data: S.data });
    cloud.lastSync = Date.now(); cloud.error = ''; S.dirty = false;
    return true;
  } catch (e) {
    cloud.error = e.message;
    if (/sesja|zaloguj/i.test(e.message)) setAcc(null);
    throw e;
  }
}
export async function pull() {
  if (!cloud.acc) return null;
  return api({ action: 'load', nick: cloud.acc.nick, token: cloud.acc.token });
}
export function logout() { setAcc(null); }

/** automatyczna synchronizacja co 45 s i przy zamknięciu karty */
export function startAutoSync() {
  setInterval(() => { if (cloud.acc && S.dirty) push().catch(() => {}); }, 45000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && cloud.acc && S.dirty) push().catch(() => {});
  });
}
