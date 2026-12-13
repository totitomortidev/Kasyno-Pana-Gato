// Drobne narzędzia interfejsu: formatowanie, toasty, modale, efekty, kontrolka zakładu.
import { coinURL, pawURL } from './sprites.js';
import { sfx } from './audio.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function fmt(n) {
  n = Math.floor(n);
  const a = Math.abs(n);
  if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 1 : 2).replace('.', ',') + ' mld';
  if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace('.', ',') + ' mln';
  if (a >= 1e5) return (n / 1e3).toFixed(0) + ' tys.';
  return n.toLocaleString('pl-PL');
}
export const coin = (lg = false) => `<i class="coin${lg ? ' lg' : ''}"></i>`;
export const money = n => `<span class="cost">${coin()}${fmt(n)}</span>`;

export function toast(msg, type = '', ms = 3200) {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, ms);
}

/** modal({title, html, buttons:[{label, cls, value}]}) -> Promise(value) */
export function modal({ title = '', html = '', buttons = [{ label: 'OK', value: true }], dismiss = true, onOpen }) {
  return new Promise(resolve => {
    const root = $('#modal-root');
    const bd = document.createElement('div');
    bd.className = 'backdrop';
    bd.innerHTML = `<div class="panel modal">${title ? `<h2>${title}</h2>` : ''}<div class="mbody">${html}</div><div class="macts"></div></div>`;
    const close = v => { bd.remove(); resolve(v); };
    buttons.forEach(b => {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (b.cls || '');
      btn.innerHTML = b.label;
      btn.onclick = () => { sfx.click(); close(typeof b.value === 'function' ? b.value(bd) : b.value); };
      $('.macts', bd).appendChild(btn);
    });
    if (dismiss) bd.addEventListener('mousedown', e => { if (e.target === bd) close(undefined); });
    root.appendChild(bd);
    onOpen?.(bd);
  });
}
export const confirmBox = (title, html, yes = 'Tak', no = 'Anuluj', cls = 'ruby') =>
  modal({ title, html, buttons: [{ label: no, cls: 'ghost', value: false }, { label: yes, cls, value: true }] });

export function floatText(target, text, color = 'var(--gold)') {
  const r = (target || document.body).getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'floater';
  el.style.left = (r.left + r.width / 2 - 40) + 'px';
  el.style.top = (r.top + Math.min(r.height / 2, 200)) + 'px';
  el.style.color = color;
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

export function coinRain(n = 30) {
  const box = document.createElement('div');
  box.className = 'coin-rain';
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animationDuration = (1.2 + Math.random() * 1.4) + 's';
    c.style.animationDelay = Math.random() * 0.6 + 's';
    box.appendChild(c);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3500);
}

export function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

export function initIcons() {
  document.documentElement.style.setProperty('--coin-img', `url(${coinURL()})`);
  document.documentElement.style.setProperty('--paw-img', `url(${pawURL()})`);
}

/* ---------- kontrolka zakładu ---------- */
const CHIPS = [[1, 'c1', '1'], [5, 'c5', '5'], [25, 'c25', '25'], [100, 'c100', '100'], [500, 'c500', '500'], [1000, 'c1k', '1K'], [10000, 'c10k', '10K'], [100000, 'c100k', '100K'], [1000000, 'c1m', '1M']];

/**
 * betControl(container, { getMax, getCoins, initial, onChange })
 * getMax: limit stołu; getCoins: saldo
 */
export function betControl(el, { getMax, getCoins, initial = 5, onChange }) {
  let v = initial;
  el.innerHTML = `<div class="bet">
      <div class="bet-display"><span>ZAKŁAD</span><b data-v></b><span data-max></span></div>
      <div class="chips"></div>
      <div class="bet-tools">
        <button class="btn ghost sm" data-op="clr">Zeruj</button>
        <button class="btn ghost sm" data-op="half">½</button>
        <button class="btn ghost sm" data-op="dbl">×2</button>
        <button class="btn ghost sm" data-op="max">Max</button>
      </div></div>`;
  const limit = () => Math.max(0, Math.floor(Math.min(getMax(), getCoins())));
  const clamp = () => { v = Math.max(0, Math.min(Math.floor(v), limit())); };
  const draw = () => {
    clamp();
    $('[data-v]', el).textContent = fmt(v);
    const m = getMax();
    $('[data-max]', el).textContent = m === Infinity ? 'bez limitu' : 'max ' + fmt(m);
    const chips = $('.chips', el);
    const show = CHIPS.filter(c => c[0] <= Math.max(1, m));
    if (chips.dataset.n !== String(show.length)) {
      chips.dataset.n = show.length;
      chips.innerHTML = show.map(c => `<button class="chip ${c[1]}" data-add="${c[0]}" title="+${c[0]}">${c[2]}</button>`).join('');
    }
    onChange?.(v);
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.add) { v += +b.dataset.add; sfx.chip(); }
    const op = b.dataset.op;
    if (op === 'clr') v = 0;
    if (op === 'half') v = Math.floor(v / 2);
    if (op === 'dbl') v = v * 2;
    if (op === 'max') v = limit();
    if (op) sfx.click();
    draw();
  });
  draw();
  return {
    get: () => { clamp(); return v; },
    set: n => { v = n; draw(); },
    refresh: draw,
    lock: on => $$('button', el).forEach(b => (b.disabled = on)),
  };
}
