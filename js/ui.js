// Drobne narzędzia interfejsu: formatowanie, toasty, modale, efekty, kontrolka zakładu.
import { coinURL, pawURL } from './sprites.js';
import { sfx } from './audio.js';
import { S } from './state.js';
import { router } from './router.js';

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
export function modal({ title = '', html = '', buttons = [{ label: 'OK', value: true }], dismiss = true, onOpen, cls = '' }) {
  return new Promise(resolve => {
    const root = $('#modal-root');
    const bd = document.createElement('div');
    bd.className = 'backdrop ' + cls;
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

/** animowany canvas w modalu: sam się zatrzymuje, gdy zniknie z DOM */
export function animCanvas(canvas, draw, ms = 300) {
  let f = 0;
  draw(f).render(canvas);
  const id = setInterval(() => { if (!canvas.isConnected) return clearInterval(id); draw(++f).render(canvas); }, ms);
}

export function initIcons() {
  document.documentElement.style.setProperty('--coin-img', `url(${coinURL()})`);
  document.documentElement.style.setProperty('--paw-img', `url(${pawURL()})`);
}

/* ---------- efekt spirytusu: literki zamieniają się miejscami ---------- */
export function scramble(s) {
  return String(s).replace(/\p{L}{4,}/gu, w => {
    const a = [...w];
    for (let i = 1; i < a.length - 2; i++) if (Math.random() < 0.5) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; i++; }
    return a.join('');
  });
}
export const tx = s => (S.data?.bar?.drunk > 0 ? scramble(s) : s);

/* ---------- kontrolka zakładu: przyciski zamiast żetonów ---------- */
const STEPS = [1, 5, 10, 25, 50, 100, 250, 500, 1e3, 2.5e3, 5e3, 1e4, 2.5e4, 5e4, 1e5, 2.5e5, 5e5, 1e6, 2.5e6, 5e6, 1e7, 2.5e7, 5e7, 1e8];
export const short = n => n >= 1e6 ? (n / 1e6 + 'M').replace('.', ',') : n >= 1e3 ? (n / 1e3 + 'K').replace('.', ',') : String(n);
const pickSteps = L => { const c = STEPS.filter(x => x <= Math.max(1, L / 2)); return c.length >= 3 ? c.slice(-3) : STEPS.slice(0, 3); };

/**
 * betControl(container, { getMax, getCoins, initial, action: {label, cls}, onAction, onChange })
 * Pasek: STAWKA · +a +b +c · MAX · WYCZYŚĆ · [przycisk akcji]
 */
export function betControl(el, { getMax, getCoins, initial = 10, action = { label: '▶ Rozdaj', cls: '' }, onAction, onChange }) {
  el.innerHTML = `<div class="betbar">
      <div class="bet-amt"><span>STAWKA:</span><b>${coin()}<em data-v></em></b></div>
      <div class="bet-btns"><span data-steps></span><button class="pbtn r" data-op="max">MAX</button><button class="pbtn n" data-op="clr">WYCZYŚĆ</button></div>
      <button class="pbtn go ${action.cls || ''}" data-act>${action.label}</button>
    </div>
    <div class="bet-hint hidden" data-hint>Nie masz monet. Poproś Prezesa o jałmużnę w <a href="#" data-nav="casino">lobby</a> albo weź pożyczkę w <a href="#" data-nav="bank">banku</a>.</div>`;
  const limit = () => Math.max(0, Math.floor(Math.min(getMax(), getCoins()) || 0));
  let v = initial > 0 ? initial : 10;
  if (v > limit()) v = Math.min(10, limit());
  const clamp = () => { v = Math.max(0, Math.min(Math.floor(v) || 0, limit())); };
  let lastSteps = '';
  const draw = () => {
    clamp();
    $('[data-v]', el).textContent = fmt(v);
    const st = pickSteps(limit()), key = st.join();
    if (key !== lastSteps) {
      lastSteps = key;
      $('[data-steps]', el).innerHTML = st.map((x, i) => `<button class="pbtn ${i < 2 ? 'e' : 'g'}" data-add="${x}">+${short(x)}</button>`).join('');
    }
    const broke = limit() < 1;
    $('[data-act]', el).disabled = v < 1;
    $('[data-hint]', el).classList.toggle('hidden', !broke);
    onChange?.(v);
  };
  el.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) { e.preventDefault(); router.go(nav.dataset.nav); return; }
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.act !== undefined) { clamp(); if (v >= 1) onAction?.(v); else toast('Postaw co najmniej 1 monetę.', 'bad'); return; }
    if (b.dataset.add) { v += +b.dataset.add; sfx.chip(); }
    const op = b.dataset.op;
    if (op === 'clr') v = 0;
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
