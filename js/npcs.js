// Postacie poboczne: ochroniarz, Kot-Komornik, oddział CBŚP, barman + butelki i scena baru.
import { Pix, shade } from './pixel.js';

const INK = '#120a18';

/** wspólna kocia głowa (jak u Prezesa): środek (28, 24) */
function head(p, fur, { inner = '#d88a9e', light = shade(fur, 0.35), stripes = shade(fur, -0.2) } = {}) {
  p.ell(28, 24, 14.5, 12, fur);
  p.tri(15, 18, 16, 4, 25, 13, fur).tri(41, 18, 40, 4, 31, 13, fur);
  p.tri(17, 15, 17.5, 8, 22.5, 13, inner).tri(39, 15, 38.5, 8, 33.5, 13, inner);
  p.ell(21, 30, 6.5, 4, light).ell(35, 30, 6.5, 4, light);
  if (stripes) p.vl(28, 13, 4, stripes).vl(24, 14, 3, stripes).vl(32, 14, 3, stripes);
  p.rect(26, 27, 4, 2, '#3a2228');
  p.dots([25, 31, 26, 32, 27, 32, 28, 31, 29, 32, 30, 32, 31, 31], INK);
  p.line(13, 29, 5, 27, light).line(13, 31, 5, 32, light).line(43, 29, 51, 27, light).line(43, 31, 51, 32, light);
}
function eyes(p, c, { blink = false, angry = false } = {}) {
  if (blink) { p.hl(19, 24, 6, INK).hl(31, 24, 6, INK); return; }
  p.rect(19, 22, 6, 4, c).rect(31, 22, 6, 4, c).vl(22, 22, 4, INK).vl(34, 22, 4, INK);
  if (angry) p.line(18, 19, 25, 21, INK).line(38, 19, 31, 21, INK);
}

/** kind: bouncer | komornik | cbsp | barman */
export function drawNPC(kind, { frame = 0, blink = false } = {}) {
  const p = new Pix(56, 68);
  p.oy = 4;
  if (kind === 'bouncer') {
    const fur = '#4a4652', suit = '#15131c', suitH = '#2a2636';
    p.tube([[44, 58], [50, 54], [52, 48], [51 + (frame % 2), 42]], 3.2, 2.6, fur);
    p.ell(28, 52, 22, 15, suit).rect(6, 52, 44, 14, suit);
    p.tri(22, 36, 34, 36, 28, 50, '#f2eee6').rect(27, 38, 3, 12, INK);
    p.line(22, 36, 26, 54, suitH).line(34, 36, 30, 54, suitH);
    // skrzyżowane ręce
    p.rect(9, 46, 38, 8, suit).hl(9, 46, 38, suitH).line(12, 53, 44, 47, suitH);
    p.ell(10, 50, 4, 4, fur).ell(46, 50, 4, 4, fur);
    head(p, fur, { inner: '#a06070', stripes: null });
    p.line(36, 14, 39, 20, '#c88a9a'); // blizna
    eyes(p, '#ff4f4f', { blink, angry: true });
    // okulary przeciwsłoneczne
    p.rect(17, 21, 9, 5, INK).rect(30, 21, 9, 5, INK).hl(25, 22, 6, INK).hl(18, 22, 3, '#5a5a7a').hl(31, 22, 3, '#5a5a7a');
    // słuchawka
    p.ell(44, 22, 1.6, 2, '#2a2a3a').line(44, 24, 42, 34, '#c8c8d8').line(42, 34, 40, 38, '#c8c8d8');
    p.rect(20, 57, 16, 3, '#ffc93c').rect(22, 58, 12, 1, INK); // plakietka
  } else if (kind === 'komornik') {
    const fur = '#d8893a', suit = '#5a5a66', suitH = '#7a7a88';
    p.tube([[44, 60], [49, 56], [51, 50], [50 + (frame % 2), 44]], 3, 2.4, t => Math.floor(t * 5) % 2 ? shade(fur, -0.25) : fur);
    p.ell(28, 52, 18, 14, suit).rect(10, 52, 36, 14, suit);
    p.tri(21, 36, 35, 36, 28, 52, '#f2eee6').rect(27, 38, 3, 12, '#3a5a8a');
    p.line(21, 36, 26, 54, suitH).line(35, 36, 30, 54, suitH);
    p.ell(10, 54, 5, 8, suit).ell(46, 54, 5, 8, suit);
    // teczka i pieczątka
    p.rect(-2, 56, 16, 11, '#5a2e12').hl(-2, 56, 16, '#7a4a22').rect(3, 54, 6, 2, '#3a1a08').px(5, 61, '#ffc93c');
    p.ell(46, 60, 4, 3, fur).rect(43, 48 - (frame % 2) * 2, 6, 7, '#8a1a1a').rect(42, 55 - (frame % 2) * 2, 8, 2, '#c02a2a');
    head(p, fur, { stripes: shade(fur, -0.3) });
    eyes(p, '#7ad04a', { blink });
    // okrągłe okulary i wąsik
    p.ring(22, 24, 4.5, 4, '#2a2a3a', 0.55).ring(34, 24, 4.5, 4, '#2a2a3a', 0.55).hl(26, 23, 4, '#2a2a3a');
    p.hl(23, 29, 4, '#6a3a12').hl(29, 29, 4, '#6a3a12');
    // melonik
    p.ell(28, 9, 10, 5, '#2a2430').rect(14, 11, 28, 2, '#2a2430').hl(19, 10, 18, '#5a2a3a');
  } else if (kind === 'cbsp') {
    const gear = '#1c1e24', gearH = '#33363f', fur = '#2a2a30';
    p.tube([[44, 60], [49, 56], [51, 50], [50 + (frame % 2), 44]], 3, 2.4, fur);
    p.ell(28, 52, 20, 15, gear).rect(8, 52, 40, 14, gear);
    p.rect(14, 42, 28, 18, '#2a2e36').hl(14, 42, 28, gearH).rect(16, 50, 6, 6, gearH).rect(34, 50, 6, 6, gearH);
    // napis CBŚP na kamizelce
    const Y = '#ffd23f';
    p.sprite(['XXX', 'X..', 'X..', 'X..', 'XXX'], 15, 44, { X: Y });
    p.sprite(['XX.', 'X.X', 'XX.', 'X.X', 'XX.'], 19, 44, { X: Y });
    p.sprite(['XXX', 'X..', 'XXX', '..X', 'XXX'], 23, 44, { X: Y }).px(25, 42, Y);
    p.sprite(['XXX', 'X.X', 'XXX', 'X..', 'X..'], 27, 44, { X: Y });
    p.rect(32, 44, 9, 4, '#c02a2a').hl(32, 45, 9, '#ffffff');
    p.ell(9, 52, 5, 8, gear).ell(47, 52, 5, 8, gear);
    // kominiarka: widać tylko oczy
    p.ell(28, 24, 14.5, 12, '#141418');
    p.tri(15, 18, 16, 4, 25, 13, '#141418').tri(41, 18, 40, 4, 31, 13, '#141418');
    p.rect(17, 20, 22, 7, '#4a4652');
    eyes(p, '#ffe14f', { blink, angry: true });
    // hełm z goglami
    p.ell(28, 12, 15, 6, '#2e3a2a').rect(13, 12, 30, 3, '#2e3a2a').hl(16, 9, 24, '#4a5a44');
    p.rect(20, 7, 16, 3, '#5ac8ff').hl(21, 7, 6, '#c8f0ff');
  } else if (kind === 'barman') {
    const fur = '#eadcc0', vest = '#1c1a2a', shirt = '#f8f4ee';
    p.tube([[44, 60], [49, 56], [51, 50], [50 + (frame % 2), 44]], 3, 2.4, t => (t > 0.7 ? '#8a6a4a' : fur));
    p.ell(28, 52, 18, 14, shirt).rect(10, 52, 36, 14, shirt);
    p.poly([14, 42, 24, 40, 28, 60, 12, 66], vest).poly([42, 42, 32, 40, 28, 60, 44, 66], vest);
    p.tri(23, 37, 28, 39, 23, 41, '#d6283f').tri(33, 37, 28, 39, 33, 41, '#d6283f').rect(27, 38, 2, 2, '#8e0d2c');
    p.dots([28, 46, 28, 51, 28, 56], '#ffc93c');
    p.ell(10, 54, 5, 8, shirt).ell(46, 54, 5, 8, shirt);
    // shaker w łapie
    const up = frame % 2 ? -2 : 0;
    p.rect(42, 40 + up, 7, 12, '#c8c8d8').hl(42, 40 + up, 7, '#ffffff').rect(43, 37 + up, 5, 3, '#a8a8b8');
    p.ell(45, 53 + up, 4, 3, fur);
    head(p, fur, { inner: '#e89aae', stripes: '#c8a878' });
    eyes(p, '#4fb3ff', { blink });
    p.hl(22, 29, 5, '#5a3a22').hl(29, 29, 5, '#5a3a22').px(21, 30, '#5a3a22').px(34, 30, '#5a3a22'); // wąs
    p.ell(28, 12, 9, 3, '#3a2a1a'); // ulizana grzywka
  }
  p.outline(INK);
  return p;
}

/** scena nalotu: trzech funkcjonariuszy + koguty */
export function drawRaid(frame = 0) {
  const p = new Pix(150, 76);
  const a = frame % 2 ? '#ff2a4a' : '#2a6aff', b = frame % 2 ? '#2a6aff' : '#ff2a4a';
  p.rect(40, 0, 70, 6, '#2a2a33').rect(42, 1, 32, 4, a).rect(76, 1, 32, 4, b);
  p.blit(drawNPC('cbsp', { frame }), 0, 8).blit(drawNPC('cbsp', { frame: frame + 1 }), 94, 8).blit(drawNPC('cbsp', { frame, blink: frame % 7 === 0 }), 47, 6);
  return p;
}

const BOTTLE_SHAPE = {
  spirytus: 'vodka', perla: 'beer', garage: 'beer', dorato: 'champ', soplica: 'liq', jack: 'whisky',
  jager: 'liq', chivas: 'whisky', belvedere: 'vodka', dom: 'champ', billionaire: 'vodka', zoladkowa: 'vodka',
};
const LABEL = { spirytus: '#d6283f', perla: '#ffe8a0', garage: '#1c1a2a', dorato: '#ffc93c', soplica: '#3ab54a', jack: '#1c1a2a', jager: '#ff8a1c', chivas: '#f0e0b0', belvedere: '#c8d8f0', dom: '#ffc93c', billionaire: '#ffffff', zoladkowa: '#e8d0a0' };

/** butelka 14×30 */
export function drawBottle(d) {
  const p = new Pix(14, 30);
  const c = d.color, sh = BOTTLE_SHAPE[d.id] || 'vodka', hl = shade(c, 0.45), dk = shade(c, -0.35);
  if (sh === 'beer') { p.rect(3, 10, 8, 19, c).ell(7, 10, 4, 3, c).rect(5, 2, 4, 8, c).rect(5, 1, 4, 2, '#c8c8d8'); }
  else if (sh === 'champ') { p.rect(2, 13, 10, 16, c).ell(7, 13, 5, 4, c).rect(5, 3, 4, 9, c).rect(4, 0, 6, 5, '#ffc93c'); }
  else if (sh === 'whisky') { p.rect(1, 10, 12, 19, c).rect(5, 4, 4, 6, c).rect(4, 1, 6, 3, '#2a1a10'); }
  else if (sh === 'liq') { p.ell(7, 18, 6, 10, c).rect(5, 3, 4, 7, c).rect(4, 0, 6, 3, '#2a1a10'); }
  else { p.rect(3, 9, 8, 20, c).ell(7, 9, 4, 3, c).rect(5, 2, 4, 6, c).rect(4, 0, 6, 3, d.id === 'billionaire' ? '#ffc93c' : '#d8d8e8'); }
  p.onTop(() => { p.vl(4, 4, 24, hl).vl(10, 10, 18, dk); p.rect(2, 16, 10, 7, LABEL[d.id] || '#fff').hl(3, 18, 8, dk); });
  if (d.id === 'billionaire') p.dots([5, 12, 9, 14, 6, 25, 10, 24], '#ffffff');
  if (d.danger) p.onTop(() => p.hl(4, 19, 6, '#ffffff'));
  return p.outline(INK);
}
const bottleCache = {};
export const bottleURL = d => bottleCache[d.id] || (bottleCache[d.id] = drawBottle(d).url());

/** scena baru 192×84: półki z butelkami, neon, lada i barman */
export function drawBarScene(drinks, frame = 0) {
  const p = new Pix(192, 84);
  p.rect(0, 0, 192, 84, '#1a0e1e');
  for (let x = 0; x < 192; x += 12) p.vl(x, 0, 60, '#221326');
  // neon BAR
  const on = frame % 13 !== 0, nc = on ? '#ff3fb0' : '#5a1a40';
  p.sprite(['XXX...XX..XXX.', 'X..X.X..X.X..X', 'XXX..XXXX.XXX.', 'X..X.X..X.X.X.', 'XXX..X..X.X..X'], 89, 2, { X: nc });
  // półki z butelkami: po 6 trunków z każdej strony (2 rzędy po 3)
  [[2, drinks.slice(0, 6)], [128, drinks.slice(6, 12)]].forEach(([sx, list]) => {
    for (let r = 0; r < 2; r++) p.rect(sx, 30 + r * 28, 62, 3, '#5a2e12').hl(sx, 30 + r * 28, 62, '#8a4a22');
    list.forEach((d, k) => {
      const b = drawBottle(d), r = Math.floor(k / 3), c = k % 3;
      p.blit(b, sx + 4 + c * 20, 30 + r * 28 - b.h);
    });
  });
  p.blit(drawNPC('barman', { frame, blink: frame % 9 === 0 }), 68, 8);
  // lada
  p.rect(0, 62, 192, 22, '#5a2e12').hl(0, 62, 192, '#c8901c').hl(0, 63, 192, '#8a4a22').hl(0, 70, 192, '#4a2410');
  for (let x = 8; x < 192; x += 24) p.rect(x, 72, 10, 12, '#3a1a08');
  // kieliszki na ladzie
  for (const x of [30, 150]) p.rect(x, 56, 5, 4, '#bfe8ff').vl(x + 2, 60, 2, '#bfe8ff').hl(x, 61, 5, '#bfe8ff').px(x + 1, 57, '#ffc93c');
  return p;
}
