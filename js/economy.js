// Ekonomia: dom, zarabiacze, wystrój, karty VIP, bank, komornik, osiągnięcia.
import { S, saveLocal, changed, emit } from './state.js';

export const GENS = [
  { id: 'pig', name: 'Świnka-skarbonka', desc: 'Klasyka oszczędzania. Chrumka monetami.', cost: 15, inc: 1, req: 0 },
  { id: 'can', name: 'Puszka na datki', desc: 'Stoi przy wejściu. Przechodnie coś wrzucają.', cost: 45, inc: 3, req: 0 },
  { id: 'miner', name: 'Koparka KotCoinów', desc: 'Stary komputer kopie kocią kryptowalutę.', cost: 140, inc: 8, req: 1 },
  { id: 'vend', name: 'Automat z przekąskami', desc: 'Chrupki dla gości. 300% marży.', cost: 400, inc: 20, req: 1 },
  { id: 'catnip', name: 'Hodowla kocimiętki', desc: 'Ekologiczna, certyfikowana, pachnąca.', cost: 1100, inc: 50, req: 2 },
  { id: 'slot', name: 'Flipper w salonie', desc: 'Goście grają, ty liczysz drobne.', cost: 3000, inc: 125, req: 2 },
  { id: 'fish', name: 'Akwarium złotych rybek', desc: 'Rybki spełniają życzenia. Głównie finansowe.', cost: 8000, inc: 300, req: 3 },
  { id: 'stream', name: 'Studio streamingowe', desc: 'Grasz w kasynie na żywo, widzowie płacą.', cost: 22000, inc: 750, req: 3 },
  { id: 'mint', name: 'Mennica Prezesa', desc: 'Licencjonowane bicie złotych monet.', cost: 60000, inc: 1900, req: 4 },
  { id: 'wine', name: 'Winnica', desc: 'Rocznik 2026 — wyjątkowo dobry.', cost: 160000, inc: 4600, req: 4 },
  { id: 'stock', name: 'Terminal giełdowy', desc: 'Kup tanio, sprzedaj drogo. Proste.', cost: 450000, inc: 11500, req: 5 },
  { id: 'roul', name: 'Prywatna ruletka', desc: 'Mini-kasyno w salonie dla VIP-ów.', cost: 1200000, inc: 28000, req: 6 },
  { id: 'maneki', name: 'Złoty Maneki-neko', desc: 'Macha łapką i przyciąga fortunę.', cost: 3500000, inc: 75000, req: 7 },
];
export const GEN_GROWTH = 1.15;
export const GEN_MAX = 50;

export const DECOR = [
  { id: 'neon', name: 'Neon „GATO”', desc: '+10% do zarobków domu.', cost: 500, req: 1, boost: 0.10 },
  { id: 'rug', name: 'Perski dywan', desc: '+15% do zarobków domu.', cost: 2500, req: 2, boost: 0.15 },
  { id: 'safe', name: 'Sejf', desc: 'Dom zarabia offline do 8h (zamiast 2h).', cost: 4000, req: 2, offline: 8 },
  { id: 'litter', name: 'Złota kuweta', desc: '+20% do zarobków domu.', cost: 12000, req: 3, boost: 0.20 },
  { id: 'lawyer', name: 'Kot-prawnik na etacie', desc: 'Brak opłaty komorniczej, zajęte rzeczy wyceniane na 75%.', cost: 25000, req: 3, lawyer: true },
  { id: 'portrait', name: 'Portret Prezesa', desc: '+25% do zarobków. Prezes patrzy.', cost: 40000, req: 4, boost: 0.25 },
  { id: 'chand', name: 'Kryształowy żyrandol', desc: '+30% do zarobków domu.', cost: 150000, req: 5, boost: 0.30 },
  { id: 'fount', name: 'Fontanna z mlekiem', desc: '+40% do zarobków domu.', cost: 500000, req: 6, boost: 0.40 },
  { id: 'throne', name: 'Tron Prezesa', desc: '+60% do zarobków domu.', cost: 2500000, req: 7, boost: 0.60 },
];

/** 8 poziomów domu: koszt, podatek co 5 rund, mnożnik wygranych przy stołach, limit kredytu */
export const HOUSES = [
  { name: 'Kawalerka na Mokotowie', cost: 0, tax: 0, win: 1.00, credit: 60 },
  { name: 'Pokój hotelowy w Mariocie', cost: 1500, tax: 200, win: 1.15, credit: 500 },
  { name: 'Apartament na Złotej 44', cost: 5000, tax: 650, win: 1.35, credit: 2000 },
  { name: 'Willa w Konstancinie z basenem', cost: 15000, tax: 2000, win: 1.60, credit: 8000 },
  { name: 'Rezydencja z lądowiskiem', cost: 45000, tax: 6000, win: 1.90, credit: 25000 },
  { name: 'Pałac Prezesa Gato', cost: 120000, tax: 16000, win: 2.30, credit: 80000 },
  { name: 'Prywatna wyspa z kasynem', cost: 350000, tax: 45000, win: 2.80, credit: 250000 },
  { name: 'Złota Stacja Orbitalna', cost: 1000000, tax: 130000, win: 3.50, credit: 800000 },
];
export const TAX_EVERY = 5;

export const VIPS = [
  { name: 'Bez karty', cost: 0, max: 50, req: 0 },
  { name: 'Karta Brązowa', cost: 250, max: 250, req: 1 },
  { name: 'Karta Srebrna', cost: 2000, max: 2000, req: 2 },
  { name: 'Karta Złota', cost: 15000, max: 15000, req: 3 },
  { name: 'Karta Platynowa', cost: 100000, max: 100000, req: 4 },
  { name: 'Karta Diamentowa', cost: 750000, max: 1000000, req: 6 },
  { name: 'Karta Prezesa', cost: 5000000, max: Infinity, req: 7 },
];

/** Budka z automatami: [dochód na rundę, koszt poziomu] */
export const BOOTH = {
  minHouse: 3,
  levels: [[60, 2500], [150, 6000], [300, 12000], [550, 20000], [1100, 40000], [2200, 80000], [4500, 160000], [9000, 320000], [18000, 600000], [35000, 1100000]],
  maxByHouse: [0, 0, 0, 4, 6, 7, 9, 10],
  lawyer: [20000, 20000, 20000, 20000, 35000, 50000, 75000, 100000],
};
export const COVERS = [
  { id: 'wash', ic: '🚗', name: 'Myjnia samochodowa', desc: 'Brudne monety wychodzą czyste. Radar −30%.', cut: 30, k: 4, min: 500 },
  { id: 'laundry', ic: '👔', name: 'Pralnia chemiczna', desc: 'Pierze nie tylko koszule. Radar −60%.', cut: 60, k: 9, min: 1500 },
  { id: 'charity', ic: '🎗️', name: 'Fundacja charytatywna', desc: '„Pomagamy kotom w potrzebie”. Radar do zera.', cut: 100, k: 16, min: 4000 },
];

/** Bar: cena, szczęście (%), ryzyko (punkty paska) */
export const DRINKS = [
  { id: 'spirytus', name: 'Spirytus', price: 50, luck: 25, risk: 40, color: '#e8f4ff', danger: true, desc: 'Niebezpieczny. Litery tańczą, pasek od razu na czerwonym.' },
  { id: 'perla', name: 'Perła Miodowa', price: 80, luck: 8, risk: 5, color: '#e8a020', desc: 'Miodowe piwko na rozgrzewkę.' },
  { id: 'garage', name: 'Garage 8%', price: 140, luck: 10, risk: 16, color: '#ffd23f', desc: 'Mocny. Pasek ryzyka skacze szybciej.' },
  { id: 'dorato', name: 'Dorato', price: 220, luck: 12, risk: 8, color: '#fff3a0', desc: 'Złote bąbelki, złote myśli.' },
  { id: 'soplica', name: 'Soplica Kaktus Arbuz', price: 350, luck: 18, risk: 11, color: '#ff6f8a', desc: 'Smak lata. Ryzyko też letnie.' },
  { id: 'jack', name: 'Jack Daniel’s', price: 600, luck: 24, risk: 14, color: '#b0601c', desc: 'Klasyka przy blackjacku.' },
  { id: 'jager', name: 'Jägermeister', price: 950, luck: 30, risk: 17, color: '#3a5a2a', desc: '56 ziół i jeden zły pomysł.' },
  { id: 'chivas', name: 'Chivas Regal', price: 1400, luck: 36, risk: 20, color: '#c8801c', desc: 'Szkocka dla dżentelkotów.' },
  { id: 'belvedere', name: 'Belvedere', price: 2200, luck: 42, risk: 23, color: '#e8f0ff', desc: 'Polska wódka premium.' },
  { id: 'dom', name: 'Dom Pérignon', price: 3500, luck: 50, risk: 26, color: '#2a4a2a', desc: 'Szampan na wielkie wygrane.' },
  { id: 'billionaire', name: 'Billionaire Vodka', price: 8000, luck: 65, risk: 32, color: '#ffc93c', desc: 'Butelka w diamentach. Serio.' },
  { id: 'zoladkowa', name: 'Żołądkowa Gorzka', price: 15000, luck: 85, risk: 40, color: '#7a3a12', desc: 'Legenda. Najwięcej szczęścia, najwięcej kłopotów.' },
];
export const RISK = { yellow: 35, red: 60, black: 90 };
export const LUCK_CAP = 150;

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
  { id: 'house_3', ic: '🏊', name: 'Konstancin', desc: 'Kup Willę w Konstancinie z basenem.' },
  { id: 'prezes', ic: '🎩', name: 'Nowy Prezes', desc: 'Kup Pałac Prezesa Gato.' },
  { id: 'orbit', ic: '🚀', name: 'Na orbicie', desc: 'Kup Złotą Stację Orbitalną.' },
  { id: 'big_win', ic: '🎰', name: 'Grube wygrane', desc: 'Wygraj 10 000 monet w jednym rozdaniu.' },
  { id: 'drink', ic: '🍸', name: 'Na rozluźnienie', desc: 'Zamów coś w barze.' },
  { id: 'kicked', ic: '🚪', name: 'Persona non grata', desc: 'Zostań wywalony z kasyna przez ochronę.' },
  { id: 'booth', ic: '🎰', name: 'Biznesmen', desc: 'Postaw Budkę z Automatami.' },
  { id: 'raid', ic: '🚓', name: 'Nalot!', desc: 'Przeżyj nalot CBŚP.' },
  { id: 'taxman', ic: '📜', name: 'Fiskus pamięta', desc: 'Nie zapłać podatku od nieruchomości.' },
];

const d = () => S.data;

/* ---------- monety ---------- */
export function addCoins(n) {
  if (!Number.isFinite(n)) return;
  d().coins += n;
  if (d().coins > d().stats.maxCoins) d().stats.maxCoins = d().coins;
  checkRich();
  changed();
}
export function canAfford(n) { return d().coins >= n; }
export function spend(n) {
  if (!Number.isFinite(n) || n < 0 || d().coins < n) return false;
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
  n = Math.floor(n);
  if (!Number.isFinite(n) || n < 1 || !Number.isFinite(d().coins) || d().coins < n) return false;
  if (!spend(n)) return false;
  d().stats.wagered += n;
  return true;
}
export function winMult() { return HOUSES[d().house.level].win; }

/**
 * Koniec rundy przy stole. payout: wypłata (z zakładem), staked: postawione łącznie.
 * Dolicza mnożnik domu, a potem obsługuje wszystko, co dzieje się "po rundzie":
 * sympatię, bar, budkę, radar CBŚP, podatek i ochronę. Zwraca zdarzenia dla UI (emit 'round').
 */
export function settle(staked, payout, dealer = '') {
  const s = d().stats;
  const ev = { dealer, staked, net: 0, bonus: 0, booth: 0, tax: null, raid: false, kick: null };
  s.hands++;
  if (payout > staked) {
    ev.bonus = Math.floor((payout - staked) * (winMult() - 1));
    payout += ev.bonus;
    s.wins++; unlock('first_win');
  } else if (payout < staked) s.losses++;
  const net = ev.net = payout - staked;
  if (net > s.biggestWin) s.biggestWin = net;
  if (net >= 10000) unlock('big_win');
  if (payout > 0) addCoins(payout);
  roundEnd(ev);
  saveLocal();
  emit('round', ev);
  return ev;
}

function roundEnd(ev) {
  const st = d(), b = st.bar, h = st.house;
  // sympatia krupierki
  if (ev.dealer && st.symp[ev.dealer] !== undefined) st.symp[ev.dealer] = Math.min(100, st.symp[ev.dealer] + (ev.net > 0 ? 3 : 2));
  // bar: szczęście słabnie, ryzyko spada, jeśli nic nie piłeś od ostatniej rundy
  b.luck = Math.max(0, Math.round((b.luck - Math.max(2, b.luck * 0.2)) * 10) / 10);
  if (!b.drank) b.risk = Math.max(0, b.risk - 5);
  b.drank = false;
  if (b.drunk > 0) b.drunk--;
  // budka z automatami i radar CBŚP
  if (h.booth > 0) {
    if (boothActive()) {
      ev.booth = boothInc();
      addCoins(ev.booth);
      st.stats.boothEarned += ev.booth;
      st.radar += 3 + h.booth;
    } else st.radar -= 7;
    if (ev.net > 0) st.radar += Math.min(15, ev.net / Math.max(2000, boothInc() * 10) * 4);
    st.radar = Math.max(0, Math.min(100, Math.round(st.radar * 10) / 10));
    if (st.radar >= 100) ev.raid = true;
  } else st.radar = 0;
  // podatek od nieruchomości co 5 rund
  st.taxIn--;
  if (st.taxIn <= 0) {
    st.taxIn = TAX_EVERY;
    const t = HOUSES[h.level].tax;
    if (t > 0) {
      if (st.coins >= t) { st.coins -= t; st.stats.taxes += t; ev.tax = { amount: t, paid: true }; }
      else {
        const taken = Math.floor(st.coins), old = h.level;
        st.coins -= taken; h.level = 0;
        ev.tax = { amount: t, paid: false, taken, oldLevel: old };
        unlock('taxman');
        emit('house');
      }
      changed();
    }
  }
  // ochrona Prezesa patrzy, gdy pasek ryzyka jest na czerwonym
  if (b.risk >= RISK.red) {
    const chance = 0.05 + (b.risk - RISK.red) / (RISK.black - RISK.red) * 0.35;
    if (Math.random() < chance) ev.kick = kickOut('security');
  }
}

/* ---------- bar, szczęście i ryzyko ---------- */
export function riskZone(r = d().bar.risk) { return r >= RISK.black ? 'black' : r >= RISK.red ? 'red' : r >= RISK.yellow ? 'yellow' : 'green'; }
export function securityChance(r = d().bar.risk) { return r < RISK.red ? 0 : 0.05 + (Math.min(r, RISK.black) - RISK.red) / (RISK.black - RISK.red) * 0.35; }
/** szansa, że karta zostanie "podkręcona" na korzyść gracza */
export function luckChance(dealer) {
  const sy = (d().symp[dealer] || 0) / 10;
  return Math.min(0.6, (d().bar.luck + sy) / 160);
}
export function drink(x) {
  const b = d().bar;
  if (!spend(x.price)) return null;
  b.luck = Math.min(LUCK_CAP, b.luck + x.luck);
  b.risk = Math.min(100, x.danger ? Math.max(b.risk + x.risk, RISK.red + 12) : b.risk + x.risk);
  if (x.danger) b.drunk = 6;
  b.drank = true;
  d().stats.drinks++;
  unlock('drink');
  const out = { kick: null };
  if (b.risk >= RISK.black) out.kick = kickOut('drunk');
  saveLocal(); changed();
  return out;
}
/** wywalenie z kasyna: zero sympatii, −50% gotówki, dom o poziom niżej */
export function kickOut(reason) {
  const st = d(), h = st.house;
  const lost = Math.floor(st.coins * 0.5), old = h.level;
  st.coins -= lost;
  h.level = Math.max(0, h.level - 1);
  for (const k of Object.keys(st.symp)) st.symp[k] = 0;
  st.bar = { luck: 0, risk: 0, drunk: 0, drank: false };
  st.stats.kicked++;
  unlock('kicked');
  saveLocal(); changed(); emit('house');
  return { reason, lost, oldLevel: old, newLevel: h.level };
}

/* ---------- budka z automatami i CBŚP ---------- */
export function boothInc(lvl = d().house.booth) { return lvl > 0 ? BOOTH.levels[lvl - 1][0] : 0; }
export function boothMax() { return BOOTH.maxByHouse[d().house.level]; }
export function boothActive() { const h = d().house; return h.booth > 0 && h.boothOn && h.level >= BOOTH.minHouse; }
export function boothNextCost() { const l = BOOTH.levels[d().house.booth]; return l ? l[1] : 0; }
export function buyBooth() {
  const h = d().house;
  if (h.booth >= boothMax() || !BOOTH.levels[h.booth]) return false;
  if (!spend(boothNextCost())) return false;
  h.booth++;
  if (h.booth === 1) h.boothOn = true;
  unlock('booth');
  saveLocal(); emit('house');
  return true;
}
export function toggleBooth() { d().house.boothOn = !d().house.boothOn; saveLocal(); emit('house'); }
export function coverCost(c) { return Math.max(c.min, Math.ceil(c.k * boothInc(Math.max(1, d().house.booth)) * (1 + d().house.level * 0.25))); }
export function buyCover(c) {
  if (d().radar <= 0 || !spend(coverCost(c))) return false;
  d().radar = Math.max(0, d().radar - c.cut);
  saveLocal(); emit('house');
  return true;
}
export function lawyerCost() { return BOOTH.lawyer[d().house.level]; }
/** nalot: z adwokatem (jeśli stać) albo konfiskata budki i 60% gotówki */
export function raid(payLawyer) {
  const st = d();
  st.stats.raids++;
  unlock('raid');
  if (payLawyer && spend(lawyerCost())) { st.radar = 25; saveLocal(); emit('house'); return { lawyer: true, cost: lawyerCost() }; }
  const lost = Math.floor(st.coins * 0.6);
  st.coins -= lost;
  const booth = st.house.booth;
  st.house.booth = 0;
  st.radar = 0;
  saveLocal(); changed(); emit('house');
  return { lawyer: false, lost, booth };
}

/* ---------- dom ---------- */
export function genLevel(id) { return d().house.gens[id] || 0; }
export function genCost(g, lvl = genLevel(g.id)) { return Math.ceil(g.cost * Math.pow(GEN_GROWTH, lvl)); }
export function mult() {
  let m = 1 + 0.1 * d().house.level;
  for (const x of DECOR) if (x.boost && d().house.decor[x.id]) m += x.boost;
  return m;
}
/** zarabiacze wymagający lepszego domu stoją uśpieni */
export const genActive = g => g.req <= d().house.level;
export function baseIncome() { return GENS.reduce((a, g) => a + (genActive(g) ? g.inc * genLevel(g.id) : 0), 0); }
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
  if (d().house.level >= 5) unlock('prezes');
  if (d().house.level >= 7) unlock('orbit');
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
