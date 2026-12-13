// Poker dobierany (5 kart) przeciwko Violet.
import { S } from '../state.js';
import * as E from '../economy.js';
import { makeDeck, renderHand, resetHand } from '../cards.js';
import { betControl, sleep, fmt, toast, floatText, coinRain, shake, $ } from '../ui.js';
import { sfx } from '../audio.js';

export const HAND_NAMES = ['Wysoka karta', 'Para', 'Dwie pary', 'Trójka', 'Strit', 'Kolor', 'Full', 'Kareta', 'Poker', 'Poker królewski'];
const BONUS = { 4: 1, 5: 2, 6: 3, 7: 10, 8: 25, 9: 100 }; // bonus od ante przy wygranej

export function evalHand(cards) {
  const vals = cards.map(c => c.v).sort((a, b) => b - a);
  const cnt = {};
  vals.forEach(v => (cnt[v] = (cnt[v] || 0) + 1));
  const groups = Object.entries(cnt).map(([v, n]) => [+v, n]).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const flush = cards.length === 5 && cards.every(c => c.s === cards[0].s);
  const uniq = [...new Set(vals)];
  let straightHigh = 0;
  if (uniq.length === 5) {
    if (uniq[0] - uniq[4] === 4) straightHigh = uniq[0];
    else if (uniq.join() === '14,5,4,3,2') straightHigh = 5;
  }
  let cat;
  if (straightHigh && flush) cat = straightHigh === 14 ? 9 : 8;
  else if (groups[0][1] === 4) cat = 7;
  else if (groups[0][1] === 3 && (groups[1]?.[1]) === 2) cat = 6;
  else if (flush) cat = 5;
  else if (straightHigh) cat = 4;
  else if (groups[0][1] === 3) cat = 3;
  else if (groups[0][1] === 2 && (groups[1]?.[1]) === 2) cat = 2;
  else if (groups[0][1] === 2) cat = 1;
  else cat = 0;
  const tie = straightHigh && (cat === 4 || cat === 8 || cat === 9) ? [straightHigh] : groups.map(g => g[0]);
  return { cat, rank: [cat, ...tie], name: HAND_NAMES[cat] };
}
export function compare(a, b) {
  for (let i = 0; i < Math.max(a.rank.length, b.rank.length); i++) {
    const d = (a.rank[i] || 0) - (b.rank[i] || 0);
    if (d) return d;
  }
  return 0;
}
/** indeksy kart, które Violet wymienia */
export function aiDiscards(hand) {
  const e = evalHand(hand);
  if (e.cat >= 4) return [];
  const cnt = {};
  hand.forEach(c => (cnt[c.v] = (cnt[c.v] || 0) + 1));
  if (e.cat >= 1) return hand.map((c, i) => (cnt[c.v] >= 2 ? -1 : i)).filter(i => i >= 0);
  // 4 do koloru
  for (const s of ['s', 'h', 'd', 'c']) {
    const idx = hand.map((c, i) => (c.s === s ? i : -1)).filter(i => i >= 0);
    if (idx.length === 4) return hand.map((c, i) => i).filter(i => !idx.includes(i));
  }
  // 4 do strita
  const sorted = hand.map((c, i) => [c.v, i]).sort((a, b) => a[0] - b[0]);
  for (let skip = 0; skip < 5; skip++) {
    const rest = sorted.filter((_, k) => k !== skip);
    const vs = rest.map(r => r[0]);
    if (new Set(vs).size === 4 && vs[3] - vs[0] <= 4) return [sorted[skip][1]];
  }
  // zostaw figury (maks. 2)
  const keep = hand.map((c, i) => [c.v, i]).filter(x => x[0] >= 11).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);
  if (!keep.length) keep.push(sorted[4][1]);
  return hand.map((c, i) => i).filter(i => !keep.includes(i));
}

let inHand = false;

export const poker = {
  busy: () => inHand,
  rules: `<ul>
    <li>Stawiasz <b>ante</b>. Ty i Violet dostajecie po 5 kart (jej są zakryte).</li>
    <li>Klikaj karty, które chcesz <b>wymienić</b>, potem „Wymień” (możesz nie wymieniać nic).</li>
    <li>Po wymianie decydujesz: <b>Sprawdzam</b> (dokładasz drugie tyle co ante) albo <b>Pas</b> (tracisz ante).</li>
    <li>Violet wymienia swoje karty i odkrywa rękę. Lepszy układ wygrywa. <b>Remis wygrywa krupierka.</b></li>
    <li>Wygrana płaci 1:1 na ante i sprawdzeniu, plus <b>bonus od ante</b>: strit ×1, kolor ×2, full ×3, kareta ×10, poker ×25, poker królewski ×100.</li>
    <li>Kolejność układów: wysoka karta &lt; para &lt; dwie pary &lt; trójka &lt; strit &lt; kolor &lt; full &lt; kareta &lt; poker &lt; poker królewski.</li></ul>`,
  mount(felt, dw) {
    const st = S.data;
    let busy = false;
    inHand = false;
    felt.innerHTML = `
      <div class="felt-label">POKER DOBIERANY · BONUS ZA STRITA I WYŻEJ</div>
      <div class="hand-zone"><div class="hand-label">VIOLET <span class="score" data-vn>–</span></div><div class="cards" data-vh></div></div>
      <div class="msg" data-msg>Postaw ante i rozdaj karty.</div>
      <div class="hand-zone"><div class="cards" data-ph></div><div class="hand-label">TY <span class="score" data-pn>–</span></div></div>
      <div class="controls col" data-p="bet"><div data-bet></div><button class="btn big violet" data-a="deal">🂠 Rozdaj (ante)</button></div>
      <div class="controls hidden" data-p="draw"><button class="btn big violet" data-a="draw">Wymień zaznaczone</button></div>
      <div class="controls hidden" data-p="decide">
        <button class="btn big emerald" data-a="call">Sprawdzam (+<span data-callv></span>)</button>
        <button class="btn big ghost" data-a="fold">Pas</button>
      </div>`;
    const vh = $('[data-vh]', felt), ph = $('[data-ph]', felt), msg = $('[data-msg]', felt);
    const bet = betControl($('[data-bet]', felt), { getMax: E.maxBet, getCoins: () => st.coins, initial: st.bets.poker || 5 });
    let deck, P = [], V = [], ante = 0, marked = new Set(), reveal = false, stage = 'bet', winIdx = new Set();

    const setMsg = (t, cls = '') => { msg.textContent = t; msg.className = 'msg ' + cls; };
    const phase = p => {
      stage = p;
      felt.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('hidden', x.dataset.p !== p));
      if (p === 'decide') { $('[data-callv]', felt).textContent = fmt(ante); $('[data-a=call]', felt).disabled = st.coins < ante; }
      if (p === 'bet') bet.refresh();
    };
    const draw = () => {
      renderHand(vh, V, { hidden: reveal ? new Set() : new Set([0, 1, 2, 3, 4]), extra: (c, i) => reveal && winIdx.has('v' + i) ? 'win-glow' : '' });
      renderHand(ph, P, { extra: (c, i) => (stage === 'draw' ? 'sel' : '') + (marked.has(i) ? ' marked' : '') + (winIdx.has('p' + i) ? ' win-glow' : '') });
      $('[data-pn]', felt).textContent = P.length === 5 ? evalHand(P).name : '–';
      $('[data-vn]', felt).textContent = reveal && V.length === 5 ? evalHand(V).name : '?';
    };

    async function deal() {
      const b = bet.get();
      if (b < 1) return toast('Postaw co najmniej 1 monetę.', 'bad');
      if (!E.placeBet(b)) return toast('Nie masz tylu monet.', 'bad');
      busy = true; inHand = true; ante = b; st.bets.poker = b;
      deck = makeDeck(1); P = []; V = []; marked = new Set(); reveal = false; winIdx = new Set();
      resetHand(vh); resetHand(ph); phase('none'); setMsg('');
      for (let i = 0; i < 5; i++) { P.push(deck.pop()); V.push(deck.pop()); sfx.card(); draw(); await sleep(150); }
      busy = false; phase('draw'); draw();
      $('[data-a=draw]', felt).textContent = 'Nie wymieniam';
      setMsg('Kliknij karty do wymiany.');
      dw.line('draw');
    }
    async function doDraw() {
      busy = true; phase('none');
      const n = marked.size;
      [...marked].forEach(i => { P[i] = deck.pop(); });
      marked = new Set();
      if (n) { sfx.card(); }
      draw(); await sleep(n ? 350 : 50);
      setMsg(`Masz: ${evalHand(P).name}. Sprawdzasz czy pasujesz?`);
      busy = false; phase('decide'); draw();
    }
    async function showdown(called) {
      busy = true; phase('none');
      if (!called) {
        dw.line('fold', 'smug'); setMsg(`Pas. −${fmt(ante)}`, 'lose'); sfx.lose();
        reveal = true; draw();
        E.settle(ante, 0);
        busy = false; inHand = false; phase('bet'); return;
      }
      if (!E.placeBet(ante)) { busy = false; phase('decide'); return toast('Za mało monet.', 'bad'); }
      const disc = aiDiscards(V);
      setMsg(disc.length ? `Violet wymienia ${disc.length} ${disc.length === 1 ? 'kartę' : disc.length < 5 ? 'karty' : 'kart'}...` : 'Violet nie wymienia kart...');
      await sleep(700);
      disc.forEach(i => { V[i] = deck.pop(); });
      if (disc.length) sfx.card();
      draw(); await sleep(450);
      reveal = true; sfx.card();
      const pe = evalHand(P), ve = evalHand(V);
      const c = compare(pe, ve);
      const staked = ante * 2;
      let pay = 0;
      if (c > 0) {
        const bonus = (BONUS[pe.cat] || 0) * ante;
        pay = staked * 2 + bonus;
        P.forEach((_, i) => winIdx.add('p' + i));
        setMsg(`${pe.name} bije ${ve.name.toLowerCase()}! +${fmt(pay - staked)}${bonus ? ` (bonus ${fmt(bonus)})` : ''}`, 'win');
        if (pe.cat >= 6) { E.unlock('full_house'); dw.line('big', 'wow'); sfx.big(); coinRain(30); } else { dw.line('win', 'sad'); sfx.win(); }
        floatText(ph, '+' + fmt(pay - staked));
      } else {
        V.forEach((_, i) => winIdx.add('v' + i));
        setMsg(c === 0 ? `Remis (${pe.name.toLowerCase()}) — wygrywa krupierka. −${fmt(staked)}` : `Violet ma: ${ve.name.toLowerCase()} i wygrywa. −${fmt(staked)}`, 'lose');
        dw.line('lose', 'smug'); sfx.lose(); shake(felt);
      }
      draw();
      E.settle(staked, pay);
      busy = false; inHand = false; phase('bet');
    }

    felt.addEventListener('click', e => {
      if (busy) return;
      const cardEl = e.target.closest('.card');
      if (cardEl && stage === 'draw' && ph.contains(cardEl)) {
        const i = [...ph.children].indexOf(cardEl);
        if (marked.has(i)) marked.delete(i); else marked.add(i);
        sfx.click(); draw();
        $('[data-a=draw]', felt).textContent = marked.size ? `Wymień ${marked.size}` : 'Nie wymieniam';
        return;
      }
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'deal') deal();
      if (a === 'draw') doDraw();
      if (a === 'call') showdown(true);
      if (a === 'fold') showdown(false);
    });
    phase('bet');
    $('[data-a=draw]', felt).textContent = 'Nie wymieniam';
  },
};
