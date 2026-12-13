// Texas Hold'em przeciwko Violet (heads-up, zasady w stylu kasynowym).
// Ante → 2 karty → podbij ×3 / czekaj → flop → podbij ×2 / czekaj → turn+river → sprawdź ×1 / pas.
import { S } from '../state.js';
import * as E from '../economy.js';
import { makeDeck, renderHand, resetHand, luckyPop } from '../cards.js';
import { betControl, sleep, fmt, toast, floatText, coinRain, shake, tx, $ } from '../ui.js';
import { sfx } from '../audio.js';
import { evalHand, compare } from './poker.js';

const BONUS = { 4: 1, 5: 2, 6: 3, 7: 10, 8: 25, 9: 100 }; // bonus od ante przy wygranej

/** najlepszy układ z 5–7 kart: { e, idx } (idx = indeksy użytych kart) */
export function best(cards) {
  if (cards.length <= 5) return { e: evalHand(cards), idx: cards.map((_, i) => i) };
  let top = null;
  const n = cards.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    const idx = [];
    for (let i = 0; i < n; i++) if (i !== a && i !== b) idx.push(i);
    if (idx.length !== 5) continue;
    const e = evalHand(idx.map(i => cards[i]));
    if (!top || compare(e, top.e) > 0) top = { e, idx };
  }
  if (n === 6) { // 6 kart: pomijamy jedną
    for (let a = 0; a < n; a++) {
      const idx = [...Array(n).keys()].filter(i => i !== a);
      const e = evalHand(idx.map(i => cards[i]));
      if (!top || compare(e, top.e) > 0) top = { e, idx };
    }
  }
  return top;
}

let inHand = false;

export const holdem = {
  busy: () => inHand,
  rules: `<ul>
    <li>Stawiasz <b>ante</b>. Ty i Violet dostajecie po <b>2 karty</b>, na stół trafi 5 wspólnych.</li>
    <li>Przed flopem: <b>Podbij ×3</b> (dokładasz 3× ante) albo <b>Czekaj</b>.</li>
    <li>Po flopie (3 karty): <b>Podbij ×2</b> albo <b>Czekaj</b>.</li>
    <li>Po turnie i riverze: <b>Sprawdź ×1</b> albo <b>Pas</b> (tracisz ante). Podbić można tylko raz.</li>
    <li>Wygrywa lepszy układ 5 kart z 7. Wygrana płaci 1:1 na ante i podbiciu, remis zwraca stawki.</li>
    <li>Violet <b>musi mieć co najmniej parę</b> — jeśli nie ma, ante wraca do ciebie, a podbicie gra normalnie.</li>
    <li><b>Bonus od ante</b> przy wygranej: strit ×1, kolor ×2, full ×3, kareta ×10, poker ×25, poker królewski ×100.</li></ul>`,
  mount(felt, dw) {
    const st = S.data;
    let busy = false;
    inHand = false;
    felt.innerHTML = `
      <div class="felt-label">TEXAS HOLD’EM · VIOLET GRA OD PARY</div>
      <div class="hand-zone sm"><div class="hand-label">VIOLET <span class="score" data-vn>–</span></div><div class="cards" data-vh></div></div>
      <div class="board"><div class="cards" data-bd></div></div>
      <div class="msg" data-msg>Postaw ante i rozdaj karty.</div>
      <div class="hand-zone sm"><div class="cards" data-ph></div><div class="hand-label">TY <span class="score" data-pn>–</span></div></div>
      <div class="controls" data-p="bet"><div data-bet></div></div>
      <div class="controls play hidden" data-p="act">
        <button class="pbtn big e" data-a="raise"></button>
        <button class="pbtn big n" data-a="check"></button>
      </div>`;
    const vh = $('[data-vh]', felt), ph = $('[data-ph]', felt), bd = $('[data-bd]', felt), msg = $('[data-msg]', felt);
    const bet = betControl($('[data-bet]', felt), { getMax: E.maxBet, getCoins: () => st.coins, initial: st.bets.poker, action: { label: '▶ Rozdaj' }, onAction: () => { if (!busy && !inHand) deal(); } });
    let deck, P = [], V = [], B = [], ante = 0, play = 0, stage = 'bet', reveal = false, glow = new Set();

    const setMsg = (t, cls = '') => { msg.textContent = tx(t); msg.className = 'msg ' + cls; };
    const draw = () => {
      renderHand(vh, V, { hidden: reveal ? new Set() : new Set([0, 1]), extra: (c, i) => (glow.has('v' + i) ? 'win-glow' : '') });
      renderHand(ph, P, { extra: (c, i) => (glow.has('p' + i) ? 'win-glow' : '') });
      renderHand(bd, B, { extra: (c, i) => (glow.has('b' + i) ? 'win-glow' : '') });
      for (let i = B.length; i < 5; i++) bd.insertAdjacentHTML('beforeend', '<div class="card slot"></div>');
      $('[data-pn]', felt).textContent = P.length ? best([...P, ...B]).e.name : '–';
      $('[data-vn]', felt).textContent = reveal && V.length ? best([...V, ...B]).e.name : '?';
    };
    const MULT = { pre: 3, flop: 2, river: 1 };
    const phase = p => {
      stage = p;
      felt.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('hidden', !(x.dataset.p === p || (x.dataset.p === 'act' && MULT[p]))));
      if (MULT[p]) {
        const m = MULT[p], r = $('[data-a=raise]', felt), c = $('[data-a=check]', felt);
        r.textContent = p === 'river' ? `✔ Sprawdź (+${fmt(ante)})` : `▲ Podbij ×${m} (+${fmt(ante * m)})`;
        r.disabled = st.coins < ante * m;
        c.textContent = p === 'river' ? '✖ Pas' : '● Czekaj';
        c.className = 'pbtn big ' + (p === 'river' ? 'r' : 'n');
      }
      if (p === 'bet') bet.refresh();
    };
    // szczęście: lepsze karty własne, a czasem korzystniejsza karta na stole
    const luck = () => E.luckChance('violet');
    const boardCard = () => luckyPop(deck, luck() / 2, c => Math.sign(compare(best([...P, ...B, c]).e, best([...V, ...B, c]).e)));

    async function deal() {
      const b = bet.get();
      if (b < 1 || !E.placeBet(b)) { bet.refresh(); return toast('Nie masz tylu monet.', 'bad'); }
      busy = true; inHand = true; ante = b; play = 0; st.bets.poker = b;
      deck = makeDeck(1); P = []; V = []; B = []; reveal = false; glow = new Set();
      resetHand(vh); resetHand(ph); resetHand(bd); phase('none'); setMsg('');
      for (const who of [P, V, P, V]) {
        who.push(who === P ? luckyPop(deck, luck(), c => c.v) : deck.pop());
        sfx.card(); draw(); await sleep(220);
      }
      busy = false;
      setMsg('Podbij ×3 albo czekaj na flopa.');
      dw.line('draw');
      phase('pre');
    }
    async function addBoard(n) {
      for (let i = 0; i < n; i++) { B.push(boardCard()); sfx.card(); draw(); await sleep(260); }
    }
    async function raise() {
      const m = MULT[stage];
      if (!E.placeBet(ante * m)) return toast('Za mało monet.', 'bad');
      busy = true; play = ante * m;
      floatText($('[data-a=raise]', felt), stage === 'river' ? 'SPRAWDZAM' : '×' + m, 'var(--emerald)');
      phase('none');
      if (stage !== 'river') dw.line('raise', 'happy');
      await addBoard(5 - B.length);
      showdown(false);
    }
    async function check() {
      busy = true; const from = stage; phase('none');
      if (from === 'river') return showdown(true);
      dw.line('check');
      if (from === 'pre') { await addBoard(3); setMsg(`Flop! Masz: ${best([...P, ...B]).e.name.toLowerCase()}. Podbij ×2 albo czekaj.`); busy = false; phase('flop'); }
      else { await addBoard(2); setMsg(`Turn i river. Masz: ${best([...P, ...B]).e.name.toLowerCase()}. Sprawdzasz czy pas?`); busy = false; phase('river'); }
    }
    async function showdown(folded) {
      busy = true; phase('none');
      await sleep(250);
      reveal = true; sfx.card();
      const pb = best([...P, ...B]), vb = best([...V, ...B]);
      const staked = ante + play;
      if (folded) {
        draw();
        dw.line('fold', 'smug'); setMsg(`Pas. Violet miała: ${vb.e.name.toLowerCase()}. −${fmt(ante)}`, 'lose'); sfx.lose();
        busy = false; inHand = false; phase('bet');
        E.settle(ante, 0, 'violet');
        return;
      }
      const c = compare(pb.e, vb.e), qual = vb.e.cat >= 1;
      const antePay = !qual ? ante : c > 0 ? ante * 2 : c === 0 ? ante : 0;
      const playPay = c > 0 ? play * 2 : c === 0 ? play : 0;
      const bonus = c > 0 ? (BONUS[pb.e.cat] || 0) * ante : 0;
      const pay = antePay + playPay + bonus;
      const mark = (bb, own) => bb.idx.forEach(i => glow.add(i < 2 ? own + i : 'b' + (i - 2)));
      if (c > 0) mark(pb, 'p'); else if (c < 0) mark(vb, 'v');
      draw();
      const qn = qual ? '' : ' Violet nie ma pary — ante wraca.';
      if (c > 0) {
        setMsg(`${pb.e.name} bije ${vb.e.name.toLowerCase()}! +${fmt(pay - staked)}${bonus ? ` (bonus ${fmt(bonus)})` : ''}.${qn}`, 'win');
        if (pb.e.cat >= 6) { E.unlock('full_house'); dw.line('big', 'wow'); sfx.big(); coinRain(30); } else { dw.line('win', 'sad'); sfx.win(); }
        floatText(ph, '+' + fmt(pay - staked));
      } else if (c === 0) {
        setMsg(`Remis (${pb.e.name.toLowerCase()}) — stawki wracają.`); sfx.click(); dw.say(tx('Remis, kochanie. Jak w tańcu~'));
      } else {
        setMsg(`Violet ma: ${vb.e.name.toLowerCase()} i wygrywa. ${pay - staked < 0 ? '−' + fmt(staked - pay) : ''}${qn}`, 'lose');
        dw.line('lose', 'smug'); sfx.lose(); shake(felt);
      }
      busy = false; inHand = false; phase('bet');
      E.settle(staked, pay, 'violet');
    }

    felt.addEventListener('click', e => {
      if (busy || !inHand) return;
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'raise') raise();
      if (a === 'check') check();
    });
    draw();
    phase('bet');
  },
};
