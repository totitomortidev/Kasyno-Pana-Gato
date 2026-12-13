// Ocena układów pokerowych (5 kart) — używana przez Texas Hold'em.

export const HAND_NAMES = ['Wysoka karta', 'Para', 'Dwie pary', 'Trójka', 'Strit', 'Kolor', 'Full', 'Kareta', 'Poker', 'Poker królewski'];

export function evalHand(cards) {
  const vals = cards.map(c => c.v).sort((a, b) => b - a);
  const cnt = {};
  vals.forEach(v => (cnt[v] = (cnt[v] || 0) + 1));
  const groups = Object.entries(cnt).map(([v, n]) => [+v, n]).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const flush = cards.length === 5 && cards.every(c => c.s === cards[0].s);
  const uniq = [...new Set(vals)];
  let straightHigh = 0;
  if (uniq.length === 5) {
    if (uniq[0] - uniq[4] === 4) straightHigh = uniq[0];
    else if (uniq.join() === '14,5,4,3,2') straightHigh = 5;
  }
  let cat;
  if (straightHigh && flush) cat = straightHigh === 14 ? 9 : 8;
  else if (groups[0][1] === 4) cat = 7;
  else if (groups[0][1] === 3 && (groups[1]?.[1]) === 2) cat = 6;
  else if (flush) cat = 5;
  else if (straightHigh) cat = 4;
  else if (groups[0][1] === 3) cat = 3;
  else if (groups[0][1] === 2 && (groups[1]?.[1]) === 2) cat = 2;
  else if (groups[0][1] === 2) cat = 1;
  else cat = 0;
  const tie = straightHigh && (cat === 4 || cat === 8 || cat === 9) ? [straightHigh] : groups.map(g => g[0]);
  return { cat, rank: [cat, ...tie], name: HAND_NAMES[cat] };
}
export function compare(a, b) {
  for (let i = 0; i < Math.max(a.rank.length, b.rank.length); i++) {
    const d = (a.rank[i] || 0) - (b.rank[i] || 0);
    if (d) return d;
  }
  return 0;
}
