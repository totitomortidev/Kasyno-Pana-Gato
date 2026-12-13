// Ekonomia: dom, zarabiacze, wystrój, karty VIP, bank, komornik, osiągnięcia.
import { S, saveLocal, changed, emit } from './state.js';

export const GENS = [
  { id: 'pig', name: 'Świnka-skarbonka', desc: 'Klasyka oszczędzania. Chrumka monetami.', cost: 15, inc: 1, req: 0 },
  { id: 'can', name: 'Puszka na datki', desc: 'Stoi przy wejściu. Przechodnie coś wrzucają.', cost: 45, inc: 3, req: 0 },
  { id: 'miner', name: 'Koparka KotCoinów', desc: 'Stary komputer kopie kocią kryptowalutę.', cost: 140, inc: 8, req: 1 },
  { id: 'vend', name: 'Automat z przekąskami', desc: 'Chrupki dla gości. 300% marży.', cost: 400, inc: 20, req: 1 },
  { id: 'catnip', name: 'Hodowla kocimiętki', desc: 'Ekologiczna, certyfikowana, pachnąca.', cost: 1100, inc: 50, req: 2 },
  { id: 'slot', name: 'Jednoręki bandyta', desc: 'Domowy automat. Goście grają, ty zarabiasz.', cost: 3000, inc: 125, req: 2 },
  { id: 'fish', name: 'Akwarium złotych rybek', desc: 'Rybki spełniają życzenia. Głównie finansowe.', cost: 8000, inc: 300, req: 3 },
  { id: 'stream', name: 'Studio streamingowe', desc: 'Grasz w kasynie na żywo, widzowie płacą.', cost: 22000, inc: 750, req: 3 },
  { id: 'mint', name: 'Mennica Prezesa', desc: 'Licencjonowane bicie złotych monet.', cost: 60000, inc: 1900, req: 4 },
  { id: 'wine', name: 'Winnica', desc: 'Rocznik 2026 — wyjątkowo dobry.', cost: 160000, inc: 4600, req: 4 },
  { id: 'stock', name: 'Terminal giełdowy', desc: 'Kup tanio, sprzedaj drogo. Proste.', cost: 450000, inc: 11500, req: 5 },
  { id: 'roul', name: 'Prywatna ruletka', desc: 'Mini-kasyno w salonie dla VIP-ów.', cost: 1200000, inc: 28000, req: 5 },
  { id: 'maneki', name: 'Złoty Maneki-neko', desc: 'Macha łapką i przyciąga fortunę.', cost: 3500000, inc: 75000, req: 6 },
];
export const GEN_GROWTH = 1.15;
export const GEN_MAX = 50;

export const DECOR = [
  { id: 'neon', name: 'Neon „GATO”', desc: '+10% do zarobków domu.', cost: 500, req: 1, boost: 0.10 },
  { id: 'rug', name: 'Perski dywan', desc: '+15% do zarobków domu.', cost: 2500, req: 2, boost: 0.15 },
  { id: 'safe', name: 'Sejf', desc: 'Dom zarabia offline do 8h (zamiast 2h).', cost: 4000, req: 2, offline: 8 },
  { id: 'litter', name: 'Złota kuweta', desc: '+20% do zarobków domu.', cost: 12000, req: 3, boost: 0.20 },
  { id: 'lawyer', name: 'Kot-prawnik na etacie', desc: 'Brak opłaty komorniczej, zajęte rzeczy wyceniane na 75%.', cost: 25000, req: 3, lawyer: true },
  { id: 'portrait', name: 'Portret Prezesa', desc: '+25% do zarobków. Prezes patrzy.', cost: 40000, req: 3, boost: 0.25 },
  { id: 'chand', name: 'Kryształowy żyrandol', desc: '+30% do zarobków domu.', cost: 150000, req: 4, boost: 0.30 },
  { id: 'fount', name: 'Fontanna z mlekiem', desc: '+40% do zarobków domu.', cost: 500000, req: 5, boost: 0.40 },
  { id: 'throne', name: 'Tron Prezesa', desc: '+60% do zarobków domu.', cost: 2500000, req: 6, boost: 0.60 },
];

export const HOUSES = [
  { name: 'Karton pod mostem', cost: 0, credit: 60 },
  { name: 'Kawalerka na Pradze', cost: 200, credit: 300 },
  { name: 'Mieszkanie w bloku', cost: 1500, credit: 1500 },
  { name: 'Domek z ogródkiem', cost: 9000, credit: 8000 },
  { name: 'Willa z basenem', cost: 60000, credit: 40000 },
  { name: 'Penthouse w centrum', cost: 400000, credit: 250000 },
  { name: 'Pałac Prezesa', cost: 2500000, credit: 1500000 },
];

export const VIPS = [
  { name: 'Bez karty', cost: 0, max: 50, req: 0 },
  { name: 'Karta Brązowa', cost: 250, max: 250, req: 1 },
  { name: 'Karta Srebrna', cost: 2000, max: 2000, req: 2 },
  { name: 'Karta Złota', cost: 15000, max: 15000, req: 3 },
  { name: 'Karta Platynowa', cost: 100000, max: 100000, req: 4 },
  { name: 'Karta Diamentowa', cost: 750000, max: 1000000, req: 5 },
  { name: 'Karta Prezesa', cost: 5000000, max: Infinity, req: 6 },
];

export const BANK = { baseRate: 0.10, deadline: 7, afterKomornik: 5, maxRate: 0.30 };
export function cleanRate() { return Math.min(BANK.maxRate, BANK.baseRate + 0.02 * (S.data.bank.komornik || 0)); }
export const HANDOUT = { amount: 15, cooldown: 3 * 60 * 1000, below: 5 };

export const ACH = [
  { id: 'first_win', ic: '🍀', name: 'Pierwsza wygrana', desc: 'Wygraj dowolne rozdanie.' },
  { id: 'blackjack', ic: '🂡', name: 'Oczko!', desc: 'Dostań blackjacka u Raven.' },
  { id: 'full_house', ic: '🃏', name: 'Pokerowa twarz', desc: 'Wygraj u Violet z fullem lub lepiej.' },
  { id: 'full_bus', ic: '🚌', name: 'Cały autobus', desc: 'Przejedź wszystkie 4 przystanki u Roxy.' },
  { id: 'rich_1k', ic: '💰', name: 'Tysiącznik', desc: 'Miej 1 000 monet.' },
  { id: 'rich_100k', ic: '💎', name: 'Gruby kot', desc: 'Miej 100 000 monet.' },
  { id: 'rich_1m', ic: '👑', name: 'Milioner', desc: 'Miej 1 000 000 monet.' },
  { id: 'loan', ic: '🏦', name: 'Na kredyt', desc: 'Weź pierwszą pożyczkę.' },
  { id: 'debt_free', ic: '🕊️', name: 'Czysta karta', desc: 'Spłać cały dług.' },
  { id: 'komornik', ic: '⚖️', name: 'Gość od komornika', desc: 'Doprowadź do wizyty komornika.' },
  { id: 'house_3', ic: '🏡', name: 'Własny ogródek', desc: 'Kup Domek z ogródkiem.' },
  { id: 'prezes', ic: '🎩', name: 'Nowy Prezes', desc: 'Kup Pałac Prezesa.' },
  { id: 'big_win', ic: '🎰', name: 'Grube wygrane', desc: 'Wygraj 10 000 monet w jednym rozdaniu.' },
];

const d = () => S.data;

/* ---------- monety ---------- */
export function addCoins(n) {
  d().coins += n;
  if (d().coins > d().stats.maxCoins) d().stats.maxCoins = d().coins;
  checkRich();
  changed();
}
export function canAfford(n) { return d().coins >= n; }
export function spend(n) {
  if (d().coins < n) return false;
  d().coins -= n;
  changed();
  return true;
}

/* ---------- osiągnięcia ---------- */
export function unlock(id) {
  if (d().ach[id]) return;
  d().ach[id] = Date.now();
  const a = ACH.find(x => x.id === id);
  if (a) emit('achievement', a);
}
function checkRich() {
  const c = d().coins;
  if (c >= 1000) unlock('rich_1k');
  if (c >= 100000) unlock('rich_100k');
  if (c >= 1000000) unlock('rich_1m');
}

/* ---------- gry: zakłady i wyniki ---------- */
export function maxBet() { return VIPS[d().house.vip].max; }
export function placeBet(n) {
  if (!spend(n)) return false;
  d().stats.wagered += n;
  return true;
}
/** won: wypłata (z zakładem), staked: postawione łącznie */
export function settle(staked, payout) {
  const s = d().stats;
  s.hands++;
  if (payout > staked) { s.wins++; unlock('first_win'); }
  else if (payout < staked) s.losses++;
  const net = payout - staked;
  if (net > s.biggestWin) s.biggestWin = net;
  if (net >= 10000) unlock('big_win');
  if (payout > 0) addCoins(payout);
  saveLocal();
}

/* ---------- dom ---------- */
export function genLevel(id) { return d().house.gens[id] || 0; }
export function genCost(g, lvl = genLevel(g.id)) { return Math.ceil(g.cost * Math.pow(GEN_GROWTH, lvl)); }
export function mult() {
  let m = 1 + 0.1 * d().house.level;
  for (const x of DECOR) if (x.boost && d().house.decor[x.id]) m += x.boost;
  return m;
}
export function baseIncome() { return GENS.reduce((a, g) => a + g.inc * genLevel(g.id), 0); }
export function incomePerMin() { return baseIncome() * mult(); }
export function offlineHours() { return d().house.decor.safe ? 8 : 2; }

export function buyGen(g) {
  const lvl = genLevel(g.id);
  if (g.req > d().house.level || lvl >= GEN_MAX) return false;
  if (!spend(genCost(g))) return false;
  d().house.gens[g.id] = lvl + 1;
  saveLocal(); emit('house');
  return true;
}
export function buyDecor(x) {
  if (d().house.decor[x.id] || x.req > d().house.level) return false;
  if (!spend(x.cost)) return false;
  d().house.decor[x.id] = 1;
  saveLocal(); emit('house');
  return true;
}
export function upgradeHouse() {
  const next = HOUSES[d().house.level + 1];
  if (!next || !spend(next.cost)) return false;
  d().house.level++;
  if (d().house.level >= 3) unlock('house_3');
  if (d().house.level >= 6) unlock('prezes');
  saveLocal(); emit('house');
  return true;
}
export function buyVip() {
  const next = VIPS[d().house.vip + 1];
  if (!next || next.req > d().house.level || !spend(next.cost)) return false;
  d().house.vip++;
  saveLocal(); emit('house');
  return true;
}

/** co sekundę */
export function tick(dtMs) {
  const inc = incomePerMin() * dtMs / 60000;
  if (inc > 0) { d().coins += inc; d().stats.earnedHome += inc; if (d().coins > d().stats.maxCoins) d().stats.maxCoins = d().coins; checkRich(); changed(); }
  d().lastTick = Date.now();
}
/** zarobki offline przy wczytaniu (50% wydajności) */
export function offlineEarnings() {
  const now = Date.now();
  const dt = Math.min(now - (d().lastTick || now), offlineHours() * 3600000);
  d().lastTick = now;
  if (dt < 60000) return 0;
  const earned = Math.floor(incomePerMin() * dt / 60000 * 0.5);
  if (earned > 0) addCoins(earned);
  return earned;
}

/* ---------- bank ---------- */
export function creditLimit() { return HOUSES[d().house.level].credit; }
export function canBorrow() { return Math.max(0, Math.floor(creditLimit() - d().bank.debt)); }
export function takeLoan(n) {
  n = Math.floor(n);
  if (n <= 0 || n > canBorrow()) return false;
  const b = d().bank;
  if (b.debt <= 0) { b.visitsLeft = BANK.deadline; b.rate = cleanRate(); }
  b.debt += n;
  d().stats.loans++;
  unlock('loan');
  addCoins(n);
  saveLocal();
  return true;
}
export function repay(n) {
  const b = d().bank;
  n = Math.min(Math.floor(n), Math.ceil(b.debt), Math.floor(d().coins));
  if (n <= 0) return false;
  spend(n);
  b.debt -= n;
  if (b.debt < 1) { b.debt = 0; b.visitsLeft = 0; b.rate = cleanRate(); unlock('debt_free'); }
  saveLocal();
  return true;
}

/** wejście do kasyna: odsetki, termin, ewentualnie komornik */
export function casinoVisit() {
  const b = d().bank;
  d().stats.visits++;
  const out = { interest: 0, komornik: null };
  if (b.debt > 0) {
    const i = Math.ceil(b.debt * b.rate);
    b.debt += i;
    out.interest = i;
    b.visitsLeft--;
    if (b.visitsLeft <= 0) out.komornik = komornik();
  }
  saveLocal();
  changed();
  return out;
}

export function komornik() {
  const b = d().bank, lawyer = !!d().house.decor.lawyer;
  const rep = { fee: 0, coins: 0, items: [], left: 0 };
  if (!lawyer) { rep.fee = Math.ceil(b.debt * 0.2); b.debt += rep.fee; }
  const take = Math.min(Math.floor(d().coins), Math.ceil(b.debt));
  d().coins -= take; b.debt -= take; rep.coins = take;
  const rate = lawyer ? 0.75 : 0.5;
  let guard = 0;
  while (b.debt > 0 && guard++ < 2000) {
    let best = null, bestVal = 0;
    for (const g of GENS) {
      const lvl = genLevel(g.id);
      if (lvl > 0) { const v = genCost(g, lvl - 1); if (v > bestVal) { bestVal = v; best = g; } }
    }
    if (!best) break;
    d().house.gens[best.id]--;
    const val = Math.floor(bestVal * rate);
    b.debt -= val;
    const ex = rep.items.find(x => x.id === best.id);
    if (ex) { ex.n++; ex.val += val; } else rep.items.push({ id: best.id, name: best.name, n: 1, val });
  }
  if (b.debt < 0) { d().coins += -b.debt; b.debt = 0; }
  b.debt = Math.ceil(b.debt);
  b.komornik++;
  unlock('komornik');
  if (b.debt > 0) { b.visitsLeft = BANK.afterKomornik; b.rate = Math.min(BANK.maxRate, Math.round((b.rate + 0.05) * 100) / 100); }
  else { b.visitsLeft = 0; b.rate = cleanRate(); }
  rep.left = b.debt;
  emit('house');
  changed();
  return rep;
}

/* ---------- jałmużna od Prezesa ---------- */
export function handoutReady() {
  return d().coins < HANDOUT.below && Date.now() - (d().lastHandout || 0) >= HANDOUT.cooldown;
}
export function handoutWait() { return Math.max(0, HANDOUT.cooldown - (Date.now() - (d().lastHandout || 0))); }
export function takeHandout() {
  if (!handoutReady()) return false;
  d().lastHandout = Date.now();
  addCoins(HANDOUT.amount);
  saveLocal();
  return true;
}
