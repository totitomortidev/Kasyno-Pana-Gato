// Pokój gracza: wygląd zależny od poziomu domu + kupione przedmioty.
import { Pix, shade } from './pixel.js';
import { drawPlayer } from './sprites.js';

const INK = '#120a18';
export const RW = 192, RH = 100;

/* ---------------- sprite'y przedmiotów (każdy zwraca Pix z obrysem) ---------------- */
const S = {
  pig(f) {
    const p = new Pix(14, 11);
    p.ell(6.5, 6, 5.5, 4, '#ff9ec4').ell(5, 4.5, 2.5, 1.5, '#ffc4dc');
    p.rect(11, 5, 2, 3, '#ff7aa8').px(12, 6, '#a3124a');
    p.tri(4, 1, 6, 4, 3, 4, '#ff7aa8').px(9, 4, INK).hl(5, 2, 3, '#7a2a4a');
    p.rect(3, 9, 2, 2, '#e07aa0').rect(8, 9, 2, 2, '#e07aa0').px(0, 5, '#ff7aa8');
    if (f % 4 === 0) p.px(6, 0, '#ffc93c');
    return p.outline(INK);
  },
  can(f) {
    const p = new Pix(9, 12);
    p.rect(1, 3, 7, 9, '#a8b0c0').ell(4.5, 3, 3.5, 1.3, '#d8dce8').rect(1, 6, 7, 3, '#ff3f6c').vl(2, 4, 8, '#e8ecf4');
    p.px(3, 1, '#ffc93c').px(5, 1, '#ffc93c').px(4, 0, '#ffe48a');
    return p.outline(INK);
  },
  miner(f) {
    const p = new Pix(24, 18);
    p.rect(0, 11, 24, 2, '#6a4428').rect(1, 13, 2, 5, '#4a2e1a').rect(21, 13, 2, 5, '#4a2e1a');
    p.rect(2, 2, 11, 8, '#2a2a3a').rect(3, 3, 9, 6, '#0a2a1a').rect(6, 10, 3, 1, '#2a2a3a');
    p.ell(7.5, 6, 2.2, 2.2, f % 2 ? '#ffc93c' : '#c8901c').vl(7, 5, 2, '#7a4a00');
    p.rect(15, 1, 7, 10, '#3a3a4a').px(16, 2, f % 2 ? '#23d9a0' : '#0a6048').ring(18.5, 7, 2, 2, '#7a7a9a', 0.3).px(18, 7, f % 2 ? '#aaa' : '#666');
    return p.outline(INK);
  },
  vend(f) {
    const p = new Pix(15, 28);
    p.rect(0, 0, 15, 28, '#d8143a').rect(0, 0, 15, 2, '#ff4d6d').rect(2, 4, 9, 17, '#9ad8ff');
    const sn = ['#ffc93c', '#23d9a0', '#a866ff', '#ff8a1c'];
    for (let r = 0; r < 4; r++) { p.hl(2, 8 + r * 4, 9, '#5a6a7a'); for (let c = 0; c < 4; c++) p.rect(3 + c * 2, 5 + r * 4, 1, 3, sn[(r + c) % 4]); }
    p.rect(12, 5, 2, 8, '#2a2a3a').px(12, 6, f % 2 ? '#23d9a0' : '#ff3f6c').rect(2, 23, 9, 3, '#2a1018').hl(1, 2, 13, '#ffd0d8');
    return p.outline(INK);
  },
  catnip(f) {
    const p = new Pix(20, 14);
    p.rect(0, 8, 20, 6, '#8a5a2e').hl(0, 8, 20, '#a8703a').hl(1, 13, 18, '#5a3a1a');
    for (let i = 0; i < 5; i++) { const x = 2 + i * 4; p.ell(x + 0.5, 5 + (i % 2), 2.6, 3.2, '#3ab54a').px(x, 3 + (i % 2), '#8ae88a').vl(x, 7, 2, '#2a7a2a'); }
    if (f % 3 === 0) p.px(10, 0, '#c8ffd0');
    return p.outline(INK);
  },
  slot(f) {
    const p = new Pix(16, 24);
    p.ell(7.5, 4, 6.5, 4, '#ff3f6c').rect(1, 4, 13, 17, '#ffc93c').rect(0, 20, 15, 4, '#9a5a00');
    p.rect(3, 8, 9, 6, '#fff8ec');
    const sym = ['#ff3f6c', '#23d9a0', '#a866ff', '#ffc93c', '#3fb6ff'];
    for (let i = 0; i < 3; i++) p.rect(4 + i * 3, 10, 2, 2, sym[(f + i * 2) % 5]);
    p.vl(14, 6, 8, '#b0b0c0').ell(14.5, 5, 1.5, 1.5, '#ff3f6c');
    p.dots([3, 2, 7, 1, 11, 2], f % 2 ? '#fff3a0' : '#ff9ab0').rect(5, 16, 5, 1, '#2a1018');
    return p.outline(INK);
  },
  fish(f) {
    const p = new Pix(24, 20);
    p.rect(1, 14, 22, 6, '#4a2a1a').hl(1, 14, 22, '#6a4428');
    p.rect(0, 0, 24, 14, '#2f7ac0').rect(1, 1, 22, 3, '#5aa8e8').rect(1, 11, 22, 2, '#e8d088');
    p.vl(4, 6, 5, '#2a9a4a').vl(5, 8, 3, '#3ab54a').vl(19, 5, 6, '#2a9a4a');
    const fx = 3 + (f * 2) % 16, fx2 = 18 - (f * 3) % 14;
    p.ell(fx + 1, 6, 2, 1.2, '#ff8a1c').px(fx - 1, 6, '#ffb020').px(fx + 2, 6, INK);
    p.ell(fx2, 9, 1.6, 1, '#ffc93c').px(fx2 + 1.5, 9, '#ffe48a');
    p.px(12, 8 - (f % 4), '#c8ecff').px(13, 5 - (f % 3), '#c8ecff');
    p.hl(0, 0, 24, '#9ad8ff');
    return p.outline(INK);
  },
  stream(f) {
    const p = new Pix(28, 18);
    p.rect(0, 11, 28, 2, '#2a2a3a').rect(1, 13, 2, 5, '#1a1a24').rect(25, 13, 2, 5, '#1a1a24');
    const rgb = ['#ff3f6c', '#ffc93c', '#23d9a0', '#3fb6ff', '#a866ff'];
    p.hl(1, 13, 26, rgb[f % 5]);
    p.rect(1, 2, 11, 8, '#111').rect(2, 3, 9, 6, '#6b2bd1').rect(3, 4, 3, 2, '#ff3fb0').hl(6, 7, 4, '#ffffff');
    p.rect(13, 3, 9, 7, '#111').rect(14, 4, 7, 5, '#0a2a3a').dots([15, 7, 16, 6, 17, 7, 18, 5, 19, 5], '#23d9a0');
    p.vl(25, 4, 7, '#6a6a7a').ell(25.5, 3, 1.6, 2.2, '#2a2a3a').px(26, 1, f % 2 ? '#ff3f6c' : '#5a0a20');
    return p.outline(INK);
  },
  mint(f) {
    const p = new Pix(20, 22);
    p.rect(2, 5, 16, 12, '#5a5a6a').rect(6, 0, 8, 6, '#7a7a8a').hl(2, 5, 16, '#8a8a9a');
    p.rect(8, 6 + (f % 2) * 2, 4, 4, '#3a3a48').ring(5, 11, 2.5, 2.5, '#b0b0c0', 0.3).ring(15, 11, 2.5, 2.5, '#b0b0c0', 0.3);
    p.ell(10, 19, 8, 3, '#ffc93c').dots([5, 18, 9, 17, 13, 18, 11, 19, 7, 20], '#fff3a0').dots([4, 20, 15, 20], '#c8901c');
    return p.outline(INK);
  },
  wine(f) {
    const p = new Pix(24, 16);
    for (const cx of [6, 17]) { p.ell(cx, 10, 6, 6, '#8a4a22').vl(cx - 3, 5, 11, '#5a2e12').vl(cx + 3, 5, 11, '#5a2e12').ell(cx, 10, 2, 2, '#a8653a').px(cx, 10, '#3a1a08'); }
    p.rect(9, 0, 2, 5, '#2a5a2a').rect(13, 1, 2, 4, '#6a0a2a').px(9, 0, '#ffc93c');
    return p.outline(INK);
  },
  stock(f) {
    const p = new Pix(22, 18);
    p.rect(0, 0, 22, 15, '#1a1a2a').rect(1, 1, 20, 12, '#061810').vl(10, 15, 3, '#3a3a48').hl(6, 17, 10, '#3a3a48');
    const pts = [11, 10, 12, 8, 9, 9, 7, 5, 6, 4, 2];
    pts.forEach((y, i) => { if (i < pts.length - 1) p.line(2 + i * 1.7, y, 2 + (i + 1) * 1.7, pts[i + 1], (i + f) % 5 === 0 ? '#ff3f6c' : '#23d9a0'); });
    p.px(19, 2, f % 2 ? '#ffc93c' : '#061810');
    return p.outline(INK);
  },
  roul(f) {
    const p = new Pix(28, 16);
    p.rect(0, 5, 28, 6, '#5a2a12').rect(1, 6, 26, 4, '#0c5a3e').rect(2, 11, 2, 5, '#3a1a08').rect(24, 11, 2, 5, '#3a1a08');
    p.ell(8, 6, 6, 3.4, '#3a1a08').ell(8, 6, 4.6, 2.4, '#ffc93c');
    const cols = ['#d6283f', '#1d1a2b'];
    for (let i = 0; i < 8; i++) { const a = (i + f) * Math.PI / 4; p.px(8 + Math.cos(a) * 3.6, 6 + Math.sin(a) * 1.8, cols[i % 2]); }
    p.px(8, 6, '#ffffff');
    for (let i = 0; i < 6; i++) p.rect(15 + i * 2, 7, 1, 2, i % 2 ? '#d6283f' : '#1d1a2b');
    return p.outline(INK);
  },
  maneki(f) {
    const p = new Pix(14, 18);
    p.ell(7, 13, 5.5, 5, '#ffc93c').ell(7, 6, 5.5, 4.8, '#ffd84a');
    p.tri(2, 4, 3, -1, 6, 2, '#ffc93c').tri(12, 4, 11, -1, 8, 2, '#ffc93c');
    p.hl(4, 6, 2, INK).hl(9, 6, 2, INK).px(7, 8, '#ff3f6c').hl(3, 10, 9, '#d6283f').ell(7, 11.5, 1.4, 1.4, '#fff3a0');
    const up = f % 2;
    p.rect(11, 3 + up, 3, 5, '#ffd84a').px(12, 3 + up, '#fff3a0');
    p.ell(7, 14, 2.2, 2.2, '#fff3a0').px(7, 14, '#c8901c');
    return p.outline(INK);
  },
  // ---- wystrój
  neon(f) {
    const p = new Pix(32, 11);
    const c = f % 9 === 0 ? '#7a1a5a' : '#ff3fb0', g = f % 9 === 0 ? '#3a0a2a' : '#ff9ad8';
    p.rect(0, 0, 32, 11, '#1a0a1a');
    p.sprite(['XXX..XX..XXX..XX.', 'X...X..X..X..X..X', 'X.X.XXXX..X..X..X', 'X.X.X..X..X..X..X', 'XXX.X..X..X...XX.'], 3, 2, { X: c });
    p.hl(1, 9, 30, g);
    return p;
  },
  rug(f) {
    const p = new Pix(64, 10);
    p.ell(32, 5, 32, 5, '#c8901c').ell(32, 5, 30, 4, '#8e0d2c').ell(32, 5, 22, 2.6, '#b0122e');
    for (let x = 6; x < 58; x += 6) p.px(x, 5, '#ffc93c');
    p.ell(32, 5, 5, 1.6, '#ffc93c');
    return p;
  },
  safe(f) {
    const p = new Pix(13, 13);
    p.rect(0, 0, 13, 13, '#4a4a5a').rect(1, 1, 11, 11, '#5a5a6e').ring(6.5, 6.5, 3, 3, '#b0b0c0', 0.4).px(6, 6, '#ffc93c').vl(10, 4, 5, '#2a2a3a').rect(1, 12, 2, 1, '#2a2a3a').rect(10, 12, 2, 1, '#2a2a3a');
    return p.outline(INK);
  },
  litter(f) {
    const p = new Pix(15, 8);
    p.rect(0, 2, 15, 6, '#ffc93c').rect(1, 2, 13, 2, '#f0e0b0').hl(0, 2, 15, '#fff3a0').dots([3, 3, 8, 3, 11, 3], '#d8c898').hl(1, 7, 13, '#c8901c');
    return p.outline(INK);
  },
  lawyer(f) {
    const p = new Pix(12, 9);
    p.rect(0, 2, 12, 7, '#6a3a1a').rect(4, 0, 4, 2, '#4a2a10').hl(0, 4, 12, '#4a2a10').rect(5, 4, 2, 2, '#ffc93c');
    return p.outline(INK);
  },
  portrait(f) {
    const p = new Pix(18, 22);
    p.rect(0, 0, 18, 22, '#ffc93c').rect(2, 2, 14, 18, '#2a1a3a').dots([0, 0, 17, 0, 0, 21, 17, 21], '#c8901c');
    p.ell(9, 12, 5, 4.5, '#9a96a6').tri(4, 10, 5, 4, 8, 8, '#9a96a6').tri(14, 10, 13, 4, 10, 8, '#9a96a6');
    p.rect(5, 3, 8, 4, '#141220').rect(4, 6, 10, 1, '#141220').hl(5, 5, 8, '#b0122e');
    p.hl(6, 11, 2, '#ffd23f').hl(10, 11, 2, '#ffd23f').hl(7, 14, 4, '#3a2228').rect(4, 17, 10, 3, '#1c1a2a').px(9, 18, '#ffc93c');
    return p.outline(INK);
  },
  chand(f) {
    const p = new Pix(26, 16);
    p.vl(13, 0, 4, '#c8901c').ell(13, 6, 11, 2.5, '#ffc93c').hl(3, 6, 21, '#c8901c');
    for (let i = 0; i < 6; i++) { const x = 4 + i * 3.6; p.vl(x, 8, 3 + (i % 2) * 2, '#bfe8ff').px(x, 12 + (i % 2) * 2, '#ffffff'); }
    for (const x of [3, 13, 23]) { p.rect(x - 0.5, 2, 1, 3, '#fff8ec').px(x, 1, (f + x) % 3 ? '#ffb020' : '#fff3a0'); }
    return p.outline(INK);
  },
  fount(f) {
    const p = new Pix(20, 20);
    p.ell(10, 16, 10, 4, '#d8d0e0').ell(10, 15.5, 8, 2.4, '#fff8f0').rect(8, 6, 4, 9, '#c8c0d4').ell(10, 6, 5, 2, '#d8d0e0').ell(10, 5.6, 3.6, 1.2, '#ffffff');
    for (let i = 0; i < 3; i++) { p.px(4 - (i % 2), 7 + ((f + i * 2) % 7), '#ffffff'); p.px(16 + (i % 2), 7 + ((f + i * 3) % 7), '#ffffff'); }
    p.vl(10, 1, 4, '#ffffff').px(10, 0 + (f % 2), '#f0f0ff');
    return p.outline(INK);
  },
  throne(f) {
    const p = new Pix(18, 28);
    p.rect(2, 0, 14, 20, '#ffc93c').rect(4, 2, 10, 16, '#8e0d2c').dots([9, 4, 6, 8, 12, 8, 9, 13], '#ffc93c');
    p.tri(2, 0, 4, -3, 6, 0, '#ffc93c').tri(7, 0, 9, -4, 11, 0, '#ffc93c').tri(12, 0, 14, -3, 16, 0, '#ffc93c');
    p.rect(0, 17, 18, 5, '#b0122e').hl(0, 17, 18, '#ff3f6c').rect(0, 22, 18, 2, '#ffc93c').rect(1, 24, 3, 4, '#c8901c').rect(14, 24, 3, 4, '#c8901c');
    p.rect(0, 12, 3, 6, '#ffc93c').rect(15, 12, 3, 6, '#ffc93c');
    return p.outline(INK);
  },
};

// pozycja: x, y = dolna krawędź (podłoga) lub górna (ściana: wall:true)
const POS = {
  // ściana
  neon: { x: 52, y: 6, wall: true }, portrait: { x: 158, y: 8, wall: true }, chand: { x: 83, y: 0, wall: true }, stock: { x: 128, y: 16, wall: true },
  // tylny rząd (y = 70)
  slot: { x: 4, y: 70 }, fish: { x: 22, y: 70 }, stream: { x: 48, y: 70 }, miner: { x: 150, y: 70 }, throne: { x: 108, y: 70 },
  mint: { x: 130, y: 70 }, vend: { x: 174, y: 70 }, lawyer: { x: 134, y: 84 },
  // przedni rząd (y = 97)
  pig: { x: 2, y: 96 }, can: { x: 17, y: 96 }, catnip: { x: 27, y: 97 }, wine: { x: 50, y: 97 },
  litter: { x: 116, y: 97 }, safe: { x: 133, y: 97 }, roul: { x: 148, y: 97 }, maneki: { x: 177, y: 97 }, fount: { x: 152, y: 84 },
};

const STYLES = [
  { wall: '#7d8f6e', wall2: '#738563', floor: '#7a5232', floor2: '#6a4428', trim: '#3a2a1a', frame: '#e8e0d0' }, // kawalerka
  { wall: '#d8c8a8', wall2: '#c4b08a', floor: '#6a2a3a', floor2: '#5a1e2e', trim: '#8a6a3a', frame: '#f0e8d8' }, // hotel
  { wall: '#1c2238', wall2: '#2a3250', floor: '#14141c', floor2: '#1e1e2a', trim: '#3a3a50', frame: '#4a4a60' }, // apartament
  { wall: '#eee8dc', wall2: '#d8d0c0', floor: '#f0ece4', floor2: '#d0c8bc', trim: '#b8a888', frame: '#ffffff' }, // willa
  { wall: '#4a2a18', wall2: '#5a3420', floor: '#3a2214', floor2: '#2e1a0e', trim: '#c8901c', frame: '#2a1a0e' }, // rezydencja
  { wall: '#5a0e1e', wall2: '#ffc93c', floor: '#f0e8d8', floor2: '#1c1a24', trim: '#ffc93c', frame: '#ffc93c' }, // pałac
  { wall: '#c8b078', wall2: '#a89058', floor: '#d8b878', floor2: '#c0a060', trim: '#6a4a22', frame: '#6a4a22' }, // wyspa
  { wall: '#3a4258', wall2: '#ffc93c', floor: '#2a3040', floor2: '#1c2230', trim: '#ffc93c', frame: '#c8d0e0' }, // stacja
];

function sky(p, x, y, w, h, f, big = false) {
  for (let j = 0; j < h; j++) p.hl(x, y + j, w, j < h * 0.5 ? '#141038' : j < h * 0.8 ? '#241a50' : '#3a1d5e');
  const rnd = i => (Math.sin(i * 91.7) * 43758.5) % 1;
  for (let i = 0; i < w * h / 40; i++) { const sx = x + Math.abs(rnd(i)) * w, sy = y + Math.abs(rnd(i + 99)) * h * 0.6; p.px(sx, sy, (i + f) % 7 ? '#fff8d0' : '#8a80b0'); }
  p.ell(x + w - 8, y + 7, 3.5, 3.5, '#fff3c0').ell(x + w - 7, y + 6, 3, 3, '#141038');
  // panorama miasta
  for (let bx = x; bx < x + w; bx += 5) {
    const bh = 5 + Math.abs(rnd(bx)) * (big ? h * 0.5 : h * 0.4);
    p.rect(bx, y + h - bh, 4, bh, '#0a0818');
    for (let wy = y + h - bh + 2; wy < y + h - 1; wy += 3) if (rnd(bx * wy) > 0.2) p.px(bx + 1 + (wy % 2), wy, '#ffd23f');
  }
}

/* widoki za oknem */
function garden(p, x, y, w, h, f) {
  for (let j = 0; j < h; j++) p.hl(x, y + j, w, j < h * 0.45 ? '#8ad0ff' : '#5ab04a');
  p.ell(x + 6, y + 5, 3, 3, '#fff3a0');
  p.rect(x + 4, y + h * 0.55, w - 8, h * 0.3, '#3ab0e0').hl(x + 4, y + h * 0.55, w - 8, '#bfefff');
  for (let i = 0; i < 3; i++) p.hl(x + 6 + ((f + i * 5) % (w - 14)), y + h * 0.65 + i * 2, 3, '#bfefff');
  for (const tx of [x + 2, x + w - 6]) p.ell(tx + 2, y + h * 0.35, 4, 5, '#2a7a2a').vl(tx + 2, y + h * 0.45, 4, '#5a3a1a');
}
function helipad(p, x, y, w, h, f) {
  for (let j = 0; j < h; j++) p.hl(x, y + j, w, j < h * 0.55 ? '#1a1838' : '#3a3a44');
  p.ell(x + w / 2, y + h * 0.78, w * 0.32, h * 0.16, '#5a5a66').ring(x + w / 2, y + h * 0.78, w * 0.32, h * 0.16, '#ffd23f', 0.75);
  p.sprite(['X.X', 'XXX', 'X.X'], x + w / 2 - 1, y + h * 0.72, { X: '#ffffff' });
  const hx = x + w / 2 - 6, hy = y + h * 0.35;
  p.ell(hx + 6, hy + 5, 5, 3, '#d6283f').rect(hx + 10, hy + 4, 7, 2, '#d6283f').rect(hx + 16, hy + 2, 2, 3, '#d6283f').ell(hx + 4, hy + 4, 2, 1.5, '#8ad0ff');
  p.hl(hx + 2, hy + 9, 9, '#c8c8d8').vl(hx + 6, hy + 1, 2, '#c8c8d8');
  p.hl(hx + (f % 2 ? -3 : 1), hy, 15, '#e8e8f0');
  p.dots([x + 3, y + 3, x + w - 5, y + 5, x + 12, y + 2], '#fff8d0').px(x + w - 6, y + h * 0.5, f % 2 ? '#ff3f6c' : '#3a3a44');
}
function sea(p, x, y, w, h, f) {
  for (let j = 0; j < h; j++) p.hl(x, y + j, w, j < h * 0.25 ? '#ff8a5a' : j < h * 0.5 ? '#ffb070' : '#2a8ac0');
  p.ell(x + w * 0.6, y + h * 0.5, 6, 4, '#fff0a0');
  for (let i = 0; i < 5; i++) p.hl(x + ((i * 13 + f * 2) % w), y + h * 0.62 + i * 2.5, 4, '#8ad8ff');
  p.ell(x + w * 0.25, y + h * 0.52, 8, 2, '#e8d088').rect(x + w * 0.2, y + h * 0.36, 6, 5, '#ffc93c').px(x + w * 0.2 + 2, y + h * 0.34, '#ff3f6c');
  const px = x + w - 8;
  p.line(px, y + h, px - 2, y + h * 0.3, '#6a4a22');
  for (const [dx, dy] of [[-7, 2], [6, 2], [-5, -2], [5, -2]]) p.line(px - 2, y + h * 0.3, px - 2 + dx, y + h * 0.3 + dy + 2, '#2a8a3a');
}
function space(p, cx, cy, r, f) {
  p.ell(cx, cy, r, r, '#05040e');
  const rnd = i => Math.abs((Math.sin(i * 91.7) * 43758.5) % 1);
  for (let i = 0; i < r * 2; i++) p.px(cx - r + rnd(i) * r * 2, cy - r + rnd(i + 50) * r * 2, (i + f) % 5 ? '#fff8d0' : '#5a5a8a');
  p.ell(cx + r * 0.3, cy + r * 0.35, r * 0.55, r * 0.55, '#2a6ad0').ell(cx + r * 0.2, cy + r * 0.3, r * 0.2, r * 0.15, '#3ab54a').ell(cx + r * 0.45, cy + r * 0.45, r * 0.15, r * 0.12, '#3ab54a');
  p.ring(cx, cy, r + 1, r + 1, '#ffc93c', 0.7);
}

export function drawRoom(st, f = 0) {
  const lvl = st.house.level, T = STYLES[lvl] || STYLES[0];
  const p = new Pix(RW, RH);
  // ściana
  p.rect(0, 0, RW, 66, T.wall);
  if (lvl === 0) for (let x = 0; x < RW; x += 8) p.vl(x, 0, 66, T.wall2);
  if (lvl === 1) { for (let y = 4; y < 64; y += 8) for (let x = (y / 8 % 2) * 4; x < RW; x += 8) p.px(x, y, T.wall2); for (const lx of [60, 132]) p.rect(lx, 14, 4, 6, '#fff3c0').rect(lx - 1, 20, 6, 2, '#c8901c'); }
  if (lvl === 3) for (let i = 0; i < 12; i++) p.line(i * 17, 0, i * 17 + 10, 60, T.wall2);
  if (lvl === 4) { for (let x = 0; x < RW; x += 16) p.vl(x, 0, 66, T.wall2); p.hl(0, 40, RW, T.trim); }
  if (lvl === 5) { for (let y = 6; y < 62; y += 10) for (let x = ((y / 10) % 2) * 6; x < RW; x += 12) p.dots([x, y - 1, x - 1, y, x + 1, y, x, y + 1], T.wall2); p.hl(0, 2, RW, '#ffc93c').hl(0, 58, RW, '#ffc93c'); }
  if (lvl === 6) for (let x = 0; x < RW; x += 4) p.vl(x, 0, 66, x % 8 ? T.wall2 : '#d8c088');
  if (lvl === 7) { for (let x = 0; x < RW; x += 24) p.vl(x, 0, 66, '#2a3044'); for (let y = 10; y < 66; y += 18) p.hl(0, y, RW, '#2a3044'); p.hl(0, 2, RW, '#ffc93c').hl(0, 61, RW, '#ffc93c'); for (let x = 12; x < RW; x += 24) p.px(x, 6, f % 2 ? '#23d9a0' : '#0a6048'); }
  // okno / widok
  if (lvl === 2) { sky(p, 4, 4, 184, 52, f, true); for (let x = 4; x <= 188; x += 46) p.rect(x - 1, 4, 2, 52, T.frame); p.hl(4, 4, 184, T.frame).hl(4, 55, 184, T.frame); }
  else if (lvl === 3) { garden(p, 6, 8, 44, 34, f); p.rect(5, 7, 46, 1, T.frame).rect(5, 42, 46, 2, T.frame).vl(5, 7, 36, T.frame).vl(50, 7, 36, T.frame).vl(28, 8, 34, T.frame); }
  else if (lvl === 4) { helipad(p, 6, 6, 46, 32, f); p.rect(5, 5, 48, 2, T.trim).rect(5, 38, 48, 2, T.trim).rect(5, 5, 2, 35, T.trim).rect(51, 5, 2, 35, T.trim); p.rect(2, 4, 3, 38, '#5a0e1e').rect(53, 4, 3, 38, '#5a0e1e'); }
  else if (lvl === 6) { sea(p, 4, 6, 60, 36, f); p.rect(3, 5, 62, 2, T.frame).rect(3, 42, 62, 2, T.frame).vl(3, 5, 39, T.frame).vl(64, 5, 39, T.frame); }
  else if (lvl === 7) { space(p, 24, 24, 15, f); space(p, 168, 20, 10, f + 3); }
  else { sky(p, 8, 10, 34, 28, f); p.rect(7, 9, 36, 1, T.frame).rect(7, 38, 36, 2, T.frame).rect(7, 9, 1, 30, T.frame).rect(42, 9, 1, 30, T.frame).rect(24, 10, 2, 28, T.frame).rect(8, 23, 34, 1, T.frame); if (lvl >= 1) { p.rect(4, 8, 3, 34, '#8e0d2c').rect(43, 8, 3, 34, '#8e0d2c'); } }
  // kolumny
  if (lvl === 3 || lvl === 5) for (const cx of [60, 146]) { p.rect(cx, 4, 6, 62, lvl === 5 ? '#ffc93c' : '#f8f4ec').vl(cx + 1, 4, 62, lvl === 5 ? '#fff3a0' : '#ffffff').vl(cx + 5, 4, 62, lvl === 5 ? '#c8901c' : '#d0c8bc').rect(cx - 1, 2, 8, 3, T.trim); }
  // listwa i podłoga
  p.rect(0, 64, RW, 3, T.trim);
  for (let y = 67; y < RH; y++) p.hl(0, y, RW, T.floor);
  if (lvl === 0 || lvl === 4) for (let y = 67; y < RH; y += 5) { p.hl(0, y, RW, T.floor2); for (let x = (y * 7) % 23; x < RW; x += 23) p.vl(x, y, 5, T.floor2); }
  if (lvl === 1) for (let y = 69; y < RH; y += 6) for (let x = (y % 12); x < RW; x += 12) p.dots([x, y, x + 1, y + 1, x - 1, y + 1, x, y + 2], T.floor2);
  if (lvl === 2) for (let y = 70; y < RH; y += 6) p.hl(0, y, RW, T.floor2);
  if (lvl === 3 || lvl === 5) for (let y = 67; y < RH; y += 8) for (let x = ((y - 67) / 8 % 2) * 12; x < RW; x += 24) p.rect(x, y, 12, 8, T.floor2);
  if (lvl === 5) p.rect(70, 67, 52, 33, '#8e0d2c').vl(70, 67, 33, '#ffc93c').vl(121, 67, 33, '#ffc93c');
  if (lvl === 6) for (let y = 67; y < RH; y += 4) p.hl(0, y, RW, T.floor2);
  if (lvl === 7) { for (let y = 67; y < RH; y += 4) p.hl(0, y, RW, T.floor2); for (let x = 0; x < RW; x += 8) p.vl(x, 67, 33, T.floor2); p.hl(0, 67, RW, '#ffc93c'); }
  if (lvl === 0) { p.rect(150, 78, 30, 8, '#c8a878').hl(150, 78, 30, '#e0c898'); } // stary materac
  if (lvl === 1) { p.rect(150, 74, 34, 12, '#f8f4ee').rect(150, 72, 34, 3, '#8a6a3a').rect(152, 75, 10, 4, '#ffffff').hl(150, 80, 34, '#d8d0c0'); } // hotelowe łóżko

  const own = id => (st.house.gens[id] || 0) > 0 || st.house.decor[id];
  const put = (id) => {
    if (!own(id)) return;
    const sp = S[id](f), pos = POS[id];
    p.blit(sp, pos.x, pos.wall ? pos.y : pos.y - sp.h);
  };
  ['neon', 'portrait', 'stock', 'chand'].forEach(put);
  if (own('rug')) p.blit(S.rug(f), 64, 84);
  ['slot', 'fish', 'stream', 'miner', 'throne', 'mint', 'vend'].forEach(put);
  p.blit(drawPlayer(st.player.look, { frame: f, blink: f % 11 === 0 }), 82, 95 - 42);
  ['fount', 'pig', 'can', 'catnip', 'wine', 'litter', 'safe', 'lawyer', 'roul', 'maneki'].forEach(put);
  return p;
}

const icons = {};
export function itemIcon(id) {
  if (icons[id]) return icons[id];
  return (icons[id] = S[id](1).url());
}
