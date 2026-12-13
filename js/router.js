// Minimalny router ekranów z czyszczeniem timerów przy zmianie ekranu.
import { emit } from './state.js';

const screens = {};
let cleanups = [];
let current = null;
let guard = null; // funkcja (from, to) -> true jeśli wolno przejść

export const router = {
  get current() { return current; },
  register(name, fn) { screens[name] = fn; },
  onLeave(fn) { cleanups.push(fn); },
  setGuard(fn) { guard = fn; },
  /** interval/timeout, które same się czyszczą przy zmianie ekranu */
  every(ms, fn) { const id = setInterval(fn, ms); cleanups.push(() => clearInterval(id)); return id; },
  later(ms, fn) { const id = setTimeout(fn, ms); cleanups.push(() => clearTimeout(id)); return id; },
  async go(name, params = {}) {
    if (guard && !(await guard(current, name, params))) return;
    const from = current;
    cleanups.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    cleanups = [];
    // świeży element ekranu: nasłuchiwacze kliknięć z poprzedniego ekranu znikają razem ze starym
    const old = document.getElementById('screen');
    const el = old.cloneNode(false);
    old.replaceWith(el);
    el.className = 'screen screen-' + name;
    void el.offsetWidth;
    current = name;
    screens[name](el, params, from);
    emit('route', name);
    window.scrollTo({ top: 0 });
  },
};
