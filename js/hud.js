// Górny pasek: monety, dług, zarobki, nawigacja.
import { S, on } from './state.js';
import { router } from './router.js';
import { incomePerMin } from './economy.js';
import { drawGato } from './sprites.js';
import { fmt, coin, $ } from './ui.js';
import { sfx, isMuted, toggleMute } from './audio.js';

const NAV = [['home', '🏠', 'Dom'], ['casino', '🎰', 'Kasyno'], ['bank', '🏦', 'Bank'], ['profile', '😺', 'Postać'], ['account', '☁️', 'Zapis']];
let shown = 0;

export function initHud() {
  const hud = $('#hud');
  hud.innerHTML = `<div class="hud-inner">
    <button class="logo-btn" data-go="home" title="Dom"><canvas></canvas><div class="logo-txt">Kasyno<span>Prezesa Gato</span></div></button>
    <div class="hud-stats">
      <div class="stat coins">${coin(true)}<div><span class="lbl">Monety</span><span class="val" data-coins>0</span></div></div>
      <div class="stat income"><div><span class="lbl">Dom / min</span><span class="val" data-inc>0</span></div></div>
      <div class="stat debt hidden" data-debtbox><div><span class="lbl">Dług · zostało wizyt</span><span class="val" data-debt>0</span></div></div>
    </div>
    <nav class="hud-nav">
      ${NAV.map(([k, ic, l]) => `<button class="btn ghost" data-go="${k}"><i>${ic}</i><span>${l}</span></button>`).join('')}
      <button class="btn ghost" data-mute title="Dźwięk"><i data-mi>${isMuted() ? '🔇' : '🔊'}</i><span>Dźwięk</span></button>
    </nav></div>`;
  drawGato().render($('canvas', hud));
  hud.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) { sfx.click(); router.go(b.dataset.go); }
    if (b.dataset.mute !== undefined) { b.querySelector('[data-mi]').textContent = toggleMute() ? '🔇' : '🔊'; sfx.click(); }
  });
  on('change', update);
  on('route', name => {
    hud.hidden = name === 'title' || name === 'creator';
    const map = { table: 'casino', bar: 'casino' };
    hud.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('active', b.dataset.go === (map[name] || name) && !b.classList.contains('logo-btn')));
    update();
  });
  // płynne liczenie monet
  let last = performance.now();
  const anim = t => {
    const dt = t - last; last = t;
    if (S.data) {
      const target = S.data.coins;
      const diff = target - shown;
      shown = Math.abs(diff) < 1 ? target : shown + diff * Math.min(1, dt / 180);
      const el = hud.querySelector('[data-coins]');
      if (el) el.textContent = fmt(shown);
    }
    requestAnimationFrame(anim);
  };
  requestAnimationFrame(anim);
}

export function update() {
  if (!S.data) return;
  const hud = $('#hud');
  hud.querySelector('[data-inc]').textContent = '+' + fmt(incomePerMin());
  const b = S.data.bank, box = hud.querySelector('[data-debtbox]');
  box.classList.toggle('hidden', b.debt <= 0);
  box.classList.toggle('warn', b.debt > 0 && b.visitsLeft <= 2);
  hud.querySelector('[data-debt]').innerHTML = `${fmt(b.debt)} · ${b.visitsLeft}`;
}
export function snapCoins() { if (S.data) shown = S.data.coins; }
