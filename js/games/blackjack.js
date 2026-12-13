// Blackjack u Raven: 6 talii, krupier stoi na 17, blackjack płaci 3:2, podwojenie na 2 kartach.
import { S, saveLocal } from '../state.js';
import * as E from '../economy.js';
import { makeDeck, renderHand, resetHand } from '../cards.js';
import { betControl, sleep, fmt, toast, floatText, coinRain, shake, $ } from '../ui.js';
import { sfx } from '../audio.js';

export function score(hand) {
  let t = 0, aces = 0;
  for (const c of hand) { t += c.v === 14 ? 11 : c.v > 10 ? 10 : c.v; if (c.v === 14) aces++; }
  while (t > 21 && aces) { t -= 10; aces--; }
  return { t, soft: aces > 0 };
}
const isBJ = h => h.length === 2 && score(h).t === 21;
const ten = c => c.v >= 10 && c.v <= 13;

let shoe = makeDeck(6);
let inHand = false;

export const blackjack = {
  busy: () => inHand,
  rules: `<ul>
    <li>Cel: zbliżyć się do <b>21</b> bardziej niż Raven, nie przekraczając 21.</li>
    <li>Karty 2–10 liczą się według wartości, J/Q/K = 10, As = 1 lub 11.</li>
    <li><b>Blackjack</b> (As + 10/figura w dwóch kartach) płaci <b>3:2</b>.</li>
    <li>Zwykła wygrana płaci 1:1, remis zwraca zakład.</li>
    <li><b>Dobierz</b> — weź kartę. <b>Stój</b> — koniec. <b>Podwój</b> — podwajasz zakład, dostajesz dokładnie jedną kartę.</li>
    <li>Raven dobiera do 16 i stoi na 17. Gra 6 taliami.</li></ul>`,
  mount(felt, dw) {
    const st = S.data;
    let busy = false;
    inHand = false;
    felt.innerHTML = `
      <div class="felt-label">BLACKJACK PŁACI 3:2 · KRUPIER STOI NA 17</div>
      <div class="hand-zone"><div class="hand-label">RAVEN <span class="score" data-ds>–</span></div><div class="cards" data-dh></div></div>
      <div class="msg" data-msg>Postaw zakład i kliknij „Rozdaj”.</div>
      <div class="hand-zone"><div class="cards" data-ph></div><div class="hand-label">TY <span class="score" data-ps>–</span></div></div>
      <div class="controls col" data-betbox>
        <div data-bet></div>
        <button class="btn big ruby" data-a="deal">🂠 Rozdaj</button>
      </div>
      <div class="controls hidden" data-play>
        <button class="btn big emerald" data-a="hit">Dobierz</button>
        <button class="btn big" data-a="stand">Stój</button>
        <button class="btn big violet" data-a="double">Podwój</button>
      </div>`;
    const dh = $('[data-dh]', felt), ph = $('[data-ph]', felt), msg = $('[data-msg]', felt);
    const bet = betControl($('[data-bet]', felt), { getMax: E.maxBet, getCoins: () => st.coins, initial: st.bets.bj || 5, onChange: v => { $('[data-a=deal]', felt) && ($('[data-a=deal]', felt).disabled = v < 1); } });
    let P = [], Dh = [], stake = 0, reveal = false;

    const setMsg = (t, cls = '') => { msg.textContent = t; msg.className = 'msg ' + cls; };
    const draw = () => {
      renderHand(dh, Dh, { hidden: reveal ? new Set() : new Set([1]) });
      renderHand(ph, P);
      $('[data-ps]', felt).textContent = P.length ? score(P).t : '–';
      $('[data-ds]', felt).textContent = Dh.length ? (reveal ? score(Dh).t : score([Dh[0]]).t + ' + ?') : '–';
    };
    const card = () => { if (shoe.length < 80) { shoe = makeDeck(6); toast('Raven tasuje nowy but kart.'); } return shoe.pop(); };
    const phase = p => {
      $('[data-betbox]', felt).classList.toggle('hidden', p !== 'bet');
      $('[data-play]', felt).classList.toggle('hidden', p !== 'play');
      if (p === 'play') $('[data-a=double]', felt).disabled = P.length !== 2 || st.coins < stake;
      if (p === 'bet') bet.refresh();
    };

    async function deal() {
      const b = bet.get();
      if (b < 1) return toast('Postaw co najmniej 1 monetę.', 'bad');
      if (!E.placeBet(b)) return toast('Nie masz tylu monet.', 'bad');
      busy = true; inHand = true; stake = b; st.bets.bj = b; reveal = false;
      resetHand(dh); resetHand(ph); P = []; Dh = [];
      phase('none'); setMsg('');
      for (const who of [P, Dh, P, Dh]) { who.push(card()); sfx.card(); draw(); await sleep(260); }
      // Raven zagląda pod kartę przy asie lub dziesiątce
      if (Dh[0].v === 14 || ten(Dh[0])) {
        if (isBJ(Dh)) { reveal = true; draw(); await sleep(300); return finish(isBJ(P) ? 'push' : 'dealerbj'); }
      }
      if (isBJ(P)) { reveal = true; draw(); await sleep(300); return finish('bj'); }
      busy = false;
      phase('play');
    }
    async function hit() {
      busy = true; phase('none');
      P.push(card()); sfx.card(); draw(); await sleep(250);
      const t = score(P).t;
      if (t > 21) return finish('bust');
      if (t === 21) return stand();
      busy = false; phase('play');
    }
    async function stand() {
      busy = true; phase('none');
      reveal = true; sfx.card(); draw(); await sleep(450);
      while (score(Dh).t < 17) { Dh.push(card()); sfx.card(); draw(); await sleep(500); }
      const p = score(P).t, d = score(Dh).t;
      finish(d > 21 ? 'dbust' : p > d ? 'win' : p < d ? 'lose' : 'push');
    }
    async function double() {
      if (!E.placeBet(stake)) return toast('Za mało monet na podwojenie.', 'bad');
      stake *= 2; busy = true; phase('none');
      floatText($('[data-ph]', felt), 'x2', 'var(--violet)');
      P.push(card()); sfx.card(); draw(); await sleep(350);
      if (score(P).t > 21) return finish('bust');
      stand();
    }
    function finish(res) {
      reveal = true; draw();
      let pay = 0;
      if (res === 'bj') { pay = Math.floor(stake * 2.5); E.unlock('blackjack'); dw.line('bj', 'wow'); setMsg(`BLACKJACK! +${fmt(pay - stake)}`, 'win'); sfx.big(); coinRain(30); }
      else if (res === 'win') { pay = stake * 2; dw.line('win', 'sad'); setMsg(`Wygrywasz! +${fmt(stake)}`, 'win'); sfx.win(); }
      else if (res === 'dbust') { pay = stake * 2; dw.line('dealerBust', 'sad'); setMsg(`Raven ma furę! +${fmt(stake)}`, 'win'); sfx.win(); }
      else if (res === 'push') { pay = stake; dw.line('push'); setMsg('Remis — zakład wraca.'); sfx.click(); }
      else if (res === 'bust') { dw.line('bust', 'smug'); setMsg(`Fura! −${fmt(stake)}`, 'lose'); sfx.lose(); shake(felt); }
      else if (res === 'dealerbj') { dw.say('Blackjack u mnie~ Przykro mi, słodziaku.', 'wink'); setMsg(`Raven ma blackjacka. −${fmt(stake)}`, 'lose'); sfx.lose(); }
      else { dw.line('lose', 'smug'); setMsg(`Przegrywasz. −${fmt(stake)}`, 'lose'); sfx.lose(); }
      if (pay > stake) floatText(ph, '+' + fmt(pay - stake));
      E.settle(stake, pay);
      busy = false; inHand = false;
      phase('bet');
    }

    felt.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (!a || (busy && a !== 'deal')) return;
      if (a === 'deal' && !busy) deal();
      if (a === 'hit') hit();
      if (a === 'stand') stand();
      if (a === 'double') double();
    });
    phase('bet');
  },
};
