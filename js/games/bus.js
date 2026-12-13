// Ride the Bus u Roxy: 4 przystanki, po każdym trafieniu można zgarnąć wygraną.
import { S } from '../state.js';
import * as E from '../economy.js';
import { makeDeck, renderHand, resetHand, isRed, SUIT_NAMES, luckyPop } from '../cards.js';
import { drawBus } from '../sprites.js';
import { betControl, sleep, fmt, toast, floatText, coinRain, shake, tx, $, $$ } from '../ui.js';
import { sfx } from '../audio.js';

const MULT = [2, 3, 4, 20];
const STEPS = [
  { q: 'Czerwona czy czarna?', opts: [['red', '<i class="sg">♥♦</i> Czerwone', 'fr'], ['black', '<i class="sg">♠♣</i> Czarne', 'fk']] },
  { q: 'Wyżej czy niżej?', opts: [['hi', '▲ Wyżej', 'fe'], ['lo', '▼ Niżej', 'fs']] },
  { q: 'Pomiędzy czy poza?', opts: [['in', '↔ Pomiędzy', 'fv'], ['out', '⇹ Poza', 'fg']] },
  { q: 'Jaki znak?', opts: [['s', '<i class="sg">♠</i> Pik', 'fk'], ['h', '<i class="sg">♥</i> Kier', 'fr'], ['d', '<i class="sg">♦</i> Karo', 'fr'], ['c', '<i class="sg">♣</i> Trefl', 'fk']] },
];

function check(step, choice, cards) {
  const c = cards[step];
  if (step === 0) return (choice === 'red') === isRed(c);
  if (step === 1) { const a = cards[0].v; return choice === 'hi' ? c.v > a : c.v < a; }
  if (step === 2) {
    const lo = Math.min(cards[0].v, cards[1].v), hi = Math.max(cards[0].v, cards[1].v);
    return choice === 'in' ? c.v > lo && c.v < hi : c.v < lo || c.v > hi;
  }
  return c.s === choice;
}

let inHand = false;

export const bus = {
  busy: () => inHand,
  rules: `<ul>
    <li>Stawiasz zakład i wsiadasz do autobusu. Są <b>4 przystanki</b> — na każdym zgadujesz kolejną kartę.</li>
    <li>1) <b>Czerwona czy czarna</b> → ×2 &nbsp; 2) <b>Wyżej czy niżej</b> niż 1. karta → ×3</li>
    <li>3) <b>Pomiędzy czy poza</b> dwiema pierwszymi → ×4 &nbsp; 4) <b>Jaki znak</b> (♠♥♦♣) → ×20</li>
    <li>Ta sama wartość (remis) = pudło. As jest najwyższy.</li>
    <li>Po każdym trafieniu możesz <b>zgarnąć</b> wygraną albo jechać dalej. Pudło = tracisz zakład.</li></ul>`,
  mount(felt, dw) {
    const st = S.data;
    let busy = false;
    inHand = false;
    felt.innerHTML = `
      <div class="felt-label">RIDE THE BUS · 4 PRZYSTANKI DO FORTUNY</div>
      <div class="road" data-road>
        ${[0, 1, 2, 3].map(i => `<span class="stop" style="left:${12 + i * 25}%"></span>`).join('')}
        <canvas data-bus style="left:0%"></canvas>
      </div>
      <div class="bus-track">${STEPS.map((s, i) => `<div class="bus-step" data-step="${i}"><div class="cards" data-c="${i}"><div class="card slot">?</div></div><div class="mult">×${MULT[i]}</div><div class="q">${s.q}</div></div>`).join('')}</div>
      <div class="msg" data-msg>Kup bilet (postaw zakład) i ruszamy!</div>
      <div class="controls" data-p="bet"><div data-bet></div></div>
      <div class="controls play hidden" data-p="play"><div class="opts" data-opts></div>
        <button class="pbtn big g" data-a="cash">💰 Zgarnij <span data-cashv></span></button></div>`;
    drawBus().render($('[data-bus]', felt));
    const msg = $('[data-msg]', felt);
    const bet = betControl($('[data-bet]', felt), { getMax: E.maxBet, getCoins: () => st.coins, initial: st.bets.bus, action: { label: '🚌 Wsiadam' }, onAction: () => { if (!busy && !inHand) start(); } });
    let deck, cards = [], step = 0, stake = 0;

    const setMsg = (t, cls = '') => { msg.textContent = tx(t); msg.className = 'msg ' + cls; };
    const moveBus = i => { $('[data-bus]', felt).style.left = `calc(${i < 0 ? 0 : 12 + i * 25}% - 14px)`; };
    const phase = p => {
      felt.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('hidden', x.dataset.p !== p));
      if (p === 'bet') bet.refresh();
    };
    const steps = () => $$('.bus-step', felt).forEach((s, i) => {
      s.classList.toggle('active', i === step && inHand);
      s.classList.toggle('won', i < step);
    });
    const opts = () => {
      $('[data-opts]', felt).innerHTML = STEPS[step].opts.map(([v, l, cls]) =>
        `<button class="pbtn big ${cls}" data-pick="${v}">${l}</button>`).join('');
      const cb = $('[data-a=cash]', felt);
      cb.classList.toggle('hidden', step === 0);
      $('[data-cashv]', felt).textContent = step ? fmt(stake * MULT[step - 1]) : '';
    };
    const clearSlots = () => $$('[data-c]', felt).forEach(c => { resetHand(c); c.innerHTML = '<div class="card slot">?</div>'; });

    function start() {
      const b = bet.get();
      if (b < 1 || !E.placeBet(b)) { bet.refresh(); return toast('Nie masz monet na bilet.', 'bad'); }
      stake = b; st.bets.bus = b; inHand = true;
      deck = makeDeck(1); cards = []; step = 0;
      clearSlots(); moveBus(-1); steps();
      setMsg(STEPS[0].q);
      phase('play'); opts();
      sfx.click();
    }
    async function pickOpt(choice) {
      busy = true;
      $$('[data-opts] button', felt).forEach(b => (b.disabled = true));
      const c = luckyPop(deck, E.luckChance('roxy'), x => (check(step, choice, [...cards, x]) ? 1 : 0));
      cards.push(c);
      const slot = $(`[data-c="${step}"]`, felt);
      slot.innerHTML = '';
      renderHand(slot, [c]);
      sfx.card();
      await sleep(380);
      if (check(step, choice, cards)) {
        moveBus(step);
        step++;
        steps();
        if (step === 4) {
          const pay = stake * MULT[3];
          setMsg(`CAŁY AUTOBUS! ${SUIT_NAMES[c.s]}! +${fmt(pay - stake)}`, 'win');
          dw.line('full', 'wow'); sfx.big(); coinRain(50); E.unlock('full_bus');
          floatText(slot, '+' + fmt(pay - stake));
          end(pay);
        } else {
          setMsg(`Trafione! Teraz: ${STEPS[step].q} (lub zgarnij ${fmt(stake * MULT[step - 1])})`, 'win');
          dw.line('win', 'happy'); sfx.coin();
          opts();
        }
      } else {
        setMsg(`Pudło! Wysiadka. −${fmt(stake)}`, 'lose');
        dw.line('lose', 'smug'); sfx.lose(); shake(felt);
        end(0);
      }
      busy = false;
    }
    function cash() {
      const pay = stake * MULT[step - 1];
      setMsg(`Zgarniasz ${fmt(pay)}! (+${fmt(pay - stake)})`, 'win');
      dw.line('cash', 'happy'); sfx.win();
      floatText($('[data-a=cash]', felt), '+' + fmt(pay - stake));
      end(pay);
    }
    function end(pay) {
      inHand = false; steps();
      phase('bet');
      E.settle(stake, pay, 'roxy');
      setTimeout(() => { if (!inHand) moveBus(-1); }, 1500);
    }

    felt.addEventListener('click', e => {
      if (busy) return;
      const p = e.target.closest('[data-pick]');
      if (p && inHand) return pickOpt(p.dataset.pick);
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'cash' && inHand && step > 0) cash();
    });
    moveBus(-1);
    phase('bet');
  },
};
