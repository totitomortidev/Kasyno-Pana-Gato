import { router } from '../router.js';
import { S, on } from '../state.js';
import * as E from '../economy.js';
import { fmt, money, toast, $, coinRain } from '../ui.js';
import { sfx } from '../audio.js';

export function bankScreen(el) {
  const st = S.data;
  el.innerHTML = `<div class="page-title"><h1>🏦 Kocibank S.A.</h1><span class="sub">„Pożyczamy chętnie. Odzyskujemy jeszcze chętniej.”</span></div>
    <div class="bank-grid">
      <div class="panel" data-info></div>
      <div>
        <div class="panel alt">
          <h2>Weź pożyczkę</h2>
          <div class="amount-row"><input class="txt" type="number" min="1" step="1" data-loan placeholder="Kwota">
            <button class="btn emerald" data-act="loan">Pożycz</button></div>
          <div class="row" style="gap:0" data-quick-loan></div>
        </div>
        <div class="panel alt" style="margin-top:14px">
          <h2>Spłać dług</h2>
          <div class="amount-row"><input class="txt" type="number" min="1" step="1" data-pay placeholder="Kwota">
            <button class="btn" data-act="pay">Spłać</button></div>
          <div class="row" style="gap:0"><button class="btn sm ghost" data-act="payhalf">Połowę</button><button class="btn sm ruby" data-act="payall">Spłać wszystko</button></div>
        </div>
      </div>
    </div>`;
  const info = $('[data-info]', el);
  const render = () => {
    const b = st.bank, lim = E.creditLimit(), avail = E.canBorrow();
    info.innerHTML = `<h2>Twoje konto</h2>
      <dl class="kv">
        <dt>Gotówka</dt><dd class="gold">${money(st.coins)}</dd>
        <dt>Dług</dt><dd class="ruby">${money(b.debt)}</dd>
        <dt>Odsetki za każde wyjście do kasyna</dt><dd>${Math.round(b.rate * 100)}%</dd>
        <dt>Zostało wyjść do kasyna na spłatę</dt><dd>${b.debt > 0 ? b.visitsLeft : '—'}</dd>
        <dt>Limit kredytowy (${E.HOUSES[st.house.level].name})</dt><dd>${money(lim)}</dd>
        <dt>Możesz jeszcze pożyczyć</dt><dd class="emerald">${money(avail)}</dd>
        <dt>Wizyty komornika</dt><dd>${b.komornik}</dd>
      </dl>
      ${b.debt > 0 ? `<div class="warnbox">⚠️ Każde wyjście do kasyna dolicza <b>${Math.round(b.rate * 100)}%</b> odsetek. Jeśli nie spłacisz długu w ciągu <b>${b.visitsLeft}</b> ${b.visitsLeft === 1 ? 'wizyty' : 'wizyt'}, przyjdzie <b>komornik</b>: zabierze gotówkę, ${st.house.decor.lawyer ? '' : 'doliczy 20% opłaty, '}a potem zacznie wynosić twoje zarabiacze z domu.</div>`
        : `<div class="okbox">✔ Nie masz długów. Bank ma ofertę specjalnie dla ciebie, mrr.</div>`}
      <p class="muted" style="font-size:15px;margin-top:12px">Większy dom = większy limit. Po wizycie komornika bank daje gorsze oprocentowanie.</p>`;
    const q = $('[data-quick-loan]', el);
    const qh = [10, 50, 100, 500, 2000, 10000, 50000, 250000].filter(v => v <= avail).slice(-5)
      .map(v => `<button class="btn sm ghost" data-quick="${v}">+${fmt(v)}</button>`).join('') +
      (avail > 0 ? `<button class="btn sm ghost" data-quick="${avail}">Max (${fmt(avail)})</button>` : '<span class="muted" style="margin:8px">Limit wyczerpany.</span>');
    if (q._html !== qh) { q.innerHTML = qh; q._html = qh; }
  };
  render();
  router.onLeave(on('change', render));

  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const loanIn = $('[data-loan]', el), payIn = $('[data-pay]', el);
    if (b.dataset.quick) { loanIn.value = b.dataset.quick; sfx.click(); return; }
    const act = b.dataset.act;
    if (act === 'loan') {
      const n = Math.floor(+loanIn.value);
      if (!n || n <= 0) return toast('Wpisz kwotę pożyczki.', 'bad');
      if (n > E.canBorrow()) { sfx.bad(); return toast(`Bank może ci pożyczyć najwyżej ${fmt(E.canBorrow())}.`, 'bad'); }
      E.takeLoan(n); sfx.coin(); loanIn.value = '';
      toast(`Pożyczono ${fmt(n)} monet. Termin spłaty: ${st.bank.visitsLeft} wyjść do kasyna.`, 'good');
      if (n >= 1000) coinRain(20);
    }
    if (act === 'pay' || act === 'payhalf' || act === 'payall') {
      if (st.bank.debt <= 0) return toast('Nie masz żadnego długu.', '');
      let n = act === 'pay' ? Math.floor(+payIn.value) : act === 'payhalf' ? Math.ceil(st.bank.debt / 2) : Math.ceil(st.bank.debt);
      n = Math.min(n, Math.floor(st.coins));
      if (!n || n <= 0) { sfx.bad(); return toast('Nie masz czym spłacać.', 'bad'); }
      E.repay(n); sfx.coin(); payIn.value = '';
      toast(st.bank.debt <= 0 ? '🕊️ Dług spłacony w całości! Bank płacze.' : `Spłacono ${fmt(n)}. Zostało ${fmt(st.bank.debt)}.`, 'good');
    }
  });
}
