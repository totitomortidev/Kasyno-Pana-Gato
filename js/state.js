// Stan gry, zapis lokalny i prosta szyna zdarzeń.
const KEY = 'kpg_save_v1';
const listeners = {};

export const S = { data: null, dirty: false };

export function on(evt, fn) { (listeners[evt] ||= []).push(fn); return () => off(evt, fn); }
export function off(evt, fn) { listeners[evt] = (listeners[evt] || []).filter(f => f !== fn); }
export function emit(evt, arg) { (listeners[evt] || []).forEach(f => { try { f(arg); } catch (e) { console.error(e); } }); }

export function newState(player) {
  const now = Date.now();
  return {
    v: 2,
    player,
    coins: 20,
    bank: { debt: 0, visitsLeft: 0, rate: 0.10, komornik: 0 },
    house: { level: 0, gens: {}, decor: {}, vip: 0, booth: 0, boothOn: true },
    taxIn: 5,          // rund do podatku od nieruchomości
    radar: 0,          // radar CBŚP 0..100
    bar: { luck: 0, risk: 0, drunk: 0, drank: false },
    symp: { raven: 0, violet: 0, roxy: 0 },
    stats: { visits: 0, hands: 0, wins: 0, losses: 0, biggestWin: 0, maxCoins: 20, loans: 0, earnedHome: 0, wagered: 0, taxes: 0, drinks: 0, kicked: 0, raids: 0, boothEarned: 0 },
    ach: {},
    bets: {},
    lastTick: now,
    lastHandout: 0,
    created: now,
    updated: now,
  };
}

/** uzupełnia brakujące pola w starszych zapisach */
export function migrate(d) {
  const base = newState(d.player || {});
  if ((d.v || 1) < 2 && d.house) { // 7 starych poziomów domu -> 8 nowych
    d.house.level = [0, 0, 1, 2, 4, 6, 7][d.house.level] ?? 0;
    d.v = 2;
  }
  if (!Number.isFinite(d.coins)) d.coins = 0;
  for (const k of Object.keys(base)) {
    if (d[k] === undefined) d[k] = base[k];
    else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) d[k] = { ...base[k], ...d[k] };
  }
  return d;
}

export function hasLocal() { return !!localStorage.getItem(KEY); }

export function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw));
  } catch (e) { console.warn('Uszkodzony zapis', e); return null; }
}

export function saveLocal() {
  if (!S.data) return;
  S.data.updated = Date.now();
  localStorage.setItem(KEY, JSON.stringify(S.data));
  S.dirty = true; // do wysłania do chmury
  emit('saved');
}

export function wipeLocal() { localStorage.removeItem(KEY); }

export function setData(d) { S.data = migrate(d); emit('change'); }

let raf = 0;
/** powiadom UI o zmianie (zbiorczo w następnej klatce) */
export function changed() {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; emit('change'); });
}

export function encodeSave(d) { return btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }
export function decodeSave(s) { return migrate(JSON.parse(decodeURIComponent(escape(atob(s.trim()))))); }
