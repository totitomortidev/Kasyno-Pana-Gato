import { router } from '../router.js';
import { S } from '../state.js';
import * as E from '../economy.js';
import { DEALERS, drawDealer, drawGato, GATO_LINES } from '../sprites.js';
import { fmt, pick, toast, $, $$, modal } from '../ui.js';
import { sfx } from '../audio.js';
import { blackjack } from '../games/blackjack.js';
import { poker } from '../games/poker.js';
import { bus } from '../games/bus.js';

const GAMES = { raven: blackjack, violet: poker, roxy: bus };

/* ---------------- LOBBY ---------------- */
export function casinoScreen(el) {
  const st = S.data;
  el.innerHTML = `
    <div class="lobby-head">
      <canvas data-gato></canvas>
      <div>
        <div class="bubble pop" data-bubble>${pick(GATO_LINES)}</div>
        <div class="row" style="gap:0">
          <span class="pill">Wizyta nr ${st.stats.visits}</span>
          <span class="pill">Maks. zakład: ${E.maxBet() === Infinity ? '∞' : fmt(E.maxBet())}</span>
          ${st.bank.debt > 0 ? `<span class="pill" style="color:var(--ruby)">Dług: ${fmt(st.bank.debt)} · zostało ${st.bank.visitsLeft} wizyt</span>` : ''}
          <span class="spacer"></span>
          <button class="btn ghost sm" data-go="home">🏠 Wróć do domu</button>
        </div>
      </div>
    </div>
    <div data-handout></div>
    <div class="tables">
      ${Object.values(DEALERS).map(d => `
        <div class="tcard ${d.cls}" data-table="${d.id}">
          <div class="stage"><canvas data-d="${d.id}"></canvas></div>
          <h3>${d.name}</h3>
          <div class="game">${d.game}</div>
          <div class="lim">Zakład od 1 do ${E.maxBet() === Infinity ? '∞' : fmt(E.maxBet())}</div>
          <button class="btn ${d.theme}">Usiądź przy stole</button>
        </div>`).join('')}
    </div>`;
  const gc = $('[data-gato]', el);
  const cvs = $$('[data-d]', el);
  let f = 0;
  const hover = {};
  const draw = () => {
    f++;
    drawGato({ frame: f, blink: f % 11 === 0 }).render(gc);
    cvs.forEach((c, i) => drawDealer(c.dataset.d, { frame: f + i, blink: (f + i * 4) % 14 === 0, mood: hover[c.dataset.d] ? 'wink' : 'neutral' }).render(c));
  };
  draw();
  router.every(380, draw);
  router.every(9000, () => { const b = $('[data-bubble]', el); b.textContent = pick(GATO_LINES); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });

  const handout = () => {
    const h = $('[data-handout]', el);
    const html = st.coins < E.HANDOUT.below ? `<div class="warnbox">Kieszenie puste?
      ${E.handoutReady() ? `<button class="btn sm" data-handout-btn>🐾 Poproś Prezesa o ${E.HANDOUT.amount} monet</button>` : `Prezes da ci jałmużnę za ${Math.ceil(E.handoutWait() / 1000)} s.`}
      Możesz też pożyczyć w <a href="#" data-go="bank">banku</a>.</div>` : '';
    if (h._html !== html) { h.innerHTML = html; h._html = html; }
  };
  handout();
  router.every(1000, handout);

  $$('.tcard', el).forEach(c => {
    c.addEventListener('mouseenter', () => { hover[c.dataset.table] = 1; });
    c.addEventListener('mouseleave', () => { hover[c.dataset.table] = 0; });
  });
  el.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); router.go(go.dataset.go); return; }
    if (e.target.closest('[data-handout-btn]')) {
      if (E.takeHandout()) { sfx.coin(); toast(`Prezes rzuca ci ${E.HANDOUT.amount} monet. „Oddasz z nawiązką, mrr.”`, 'good'); handout(); }
      return;
    }
    const t = e.target.closest('[data-table]');
    if (t) { sfx.click(); router.go('table', { dealer: t.dataset.table }); }
  });
}

/* ---------------- STÓŁ ---------------- */
export function tableScreen(el, { dealer = 'raven' } = {}) {
  const D = DEALERS[dealer];
  const game = GAMES[dealer];
  el.innerHTML = `
    <div class="table-top">
      <button class="btn ghost" data-back>← Lobby</button>
      <h2>${D.game} <small class="muted">przy stole ${D.name}</small></h2>
      <span class="spacer"></span>
      <button class="btn ghost" data-rules>📜 Zasady</button>
    </div>
    <div class="table-grid">
      <aside class="dealer-box" style="--tc: var(--${D.theme})">
        <div class="bubble" data-bubble></div>
        <div class="dealer-stage"><canvas></canvas></div>
        <div class="nameplate">${D.name}</div>
      </aside>
      <section class="felt ${dealer}" data-felt></section>
    </div>`;
  const dw = dealerWidget($('canvas', el), $('[data-bubble]', el), dealer);
  dw.say(pick(D.lines.greet), 'wink');
  game.mount($('[data-felt]', el), dw);
  el.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) {
      if (game.busy?.()) return toast('Najpierw dokończ rozdanie.', 'bad');
      sfx.click(); router.go('casino');
    }
    if (e.target.closest('[data-rules]')) { sfx.click(); modal({ title: `Zasady: ${D.game}`, html: `<div class="rules">${game.rules}</div>` }); }
  });
}

/** Animowana krupierka z dymkiem */
export function dealerWidget(canvas, bubble, id) {
  const D = DEALERS[id];
  let f = 0, mood = 'neutral', blinkAt = 8, moodTimer = 0;
  const draw = () => drawDealer(id, { frame: f, blink: f === blinkAt, mood }).render(canvas);
  router.every(260, () => {
    f++;
    if (f > blinkAt) blinkAt = f + 8 + Math.floor(Math.random() * 14);
    draw();
  });
  draw();
  return {
    D,
    say(text, m = 'neutral', ms = 3200) {
      bubble.textContent = text;
      bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
      this.mood(m, ms);
    },
    line(key, m) { const arr = D.lines[key]; if (arr) this.say(pick(arr), m); },
    mood(m, ms = 3200) {
      mood = m; draw();
      clearTimeout(moodTimer);
      if (m !== 'neutral') moodTimer = setTimeout(() => { mood = 'neutral'; }, ms);
    },
  };
}
