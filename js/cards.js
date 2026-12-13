// Talia, losowanie (kryptograficzne), renderowanie kart.
import { suitURL } from './sprites.js';

export const SUITS = ['s', 'h', 'd', 'c'];
export const SUIT_NAMES = { s: 'Pik', h: 'Kier', d: 'Karo', c: 'Trefl' };
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
let uid = 0;

export function rand(n) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
}
export function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) { const j = rand(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
export function makeDeck(decks = 1) {
  const d = [];
  for (let k = 0; k < decks; k++) for (const s of SUITS) RANKS.forEach((r, i) => d.push({ id: ++uid, s, r, v: i + 2 }));
  return shuffle(d);
}
export const isRed = c => c.s === 'h' || c.s === 'd';

export function cardHTML(c, { hidden = false, cls = '' } = {}) {
  if (hidden || !c) return `<div class="card back ${cls}" data-id="${c ? c.id : ''}"></div>`;
  const face = { J: '♞', Q: '♛', K: '♚' }[c.r];
  const mid = face ? `<span class="face">${face}</span>` : `<img class="cmid" src="${suitURL(c.s)}" alt="">`;
  return `<div class="card ${isRed(c) ? 'red' : ''} ${cls}" data-id="${c.id}">
    <span class="cr tl">${c.r}</span><img class="cs" src="${suitURL(c.s)}" alt="">${mid}<span class="cr br">${c.r}</span></div>`;
}

/**
 * Renderuje rękę; nowe karty dostają animację rozdania, odkryte — obrót.
 * hidden: Set indeksów zakrytych
 */
export function renderHand(el, cards, { hidden = new Set(), extra = () => '' } = {}) {
  const seen = el._seen || (el._seen = new Map()); // id -> czy był zakryty
  el.innerHTML = cards.map((c, i) => {
    const hid = hidden.has(i);
    let cls = extra(c, i) || '';
    if (!seen.has(c.id)) cls += ' deal';
    else if (seen.get(c.id) && !hid) cls += ' flip';
    seen.set(c.id, hid);
    return cardHTML(c, { hidden: hid, cls });
  }).join('');
}
export function resetHand(el) { el._seen = new Map(); el.innerHTML = ''; }

/**
 * Dobranie karty ze szczęściem: z prawdopodobieństwem p bierzemy dwie karty
 * i zostawiamy lepszą wg score(), drugą wtasowujemy z powrotem do talii.
 */
export function luckyPop(deck, p, score) {
  if (deck.length < 2 || !(p > 0) || Math.random() >= p) return deck.pop();
  const a = deck.pop(), b = deck.pop();
  const [keep, back] = score(a) >= score(b) ? [a, b] : [b, a];
  deck.splice(rand(deck.length + 1), 0, back);
  return keep;
}
