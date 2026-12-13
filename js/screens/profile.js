import { router } from '../router.js';
import { S } from '../state.js';
import * as E from '../economy.js';
import { drawPlayer, AV } from '../sprites.js';
import { esc, fmt, money } from '../ui.js';

export function profileScreen(el) {
  const st = S.data, s = st.stats, p = st.player;
  const winrate = s.hands ? Math.round(s.wins / s.hands * 100) : 0;
  el.innerHTML = `<div class="page-title"><h1>😺 ${esc(p.name)}</h1><span class="sub">${E.HOUSES[st.house.level].name} · ${E.VIPS[st.house.vip].name}</span></div>
    <div class="profile">
      <div class="panel preview">
        <div class="preview-stage"><canvas></canvas></div>
        <p class="muted" style="text-align:center">${AV.outfit[p.look.outfit]} · ${AV.fur[p.look.fur][0].toLowerCase()} futro</p>
        <button class="btn block" data-edit>✂️ Zmień wygląd</button>
      </div>
      <div>
        <div class="panel">
          <h2>Statystyki</h2>
          <dl class="kv">
            <dt>Monety</dt><dd class="gold">${money(st.coins)}</dd>
            <dt>Najwięcej monet naraz</dt><dd>${money(s.maxCoins)}</dd>
            <dt>Wyjścia do kasyna</dt><dd>${s.visits}</dd>
            <dt>Rozegrane rozdania</dt><dd>${s.hands}</dd>
            <dt>Wygrane / przegrane</dt><dd>${s.wins} / ${s.losses} (${winrate}%)</dd>
            <dt>Postawiono łącznie</dt><dd>${money(s.wagered)}</dd>
            <dt>Największa wygrana</dt><dd>${money(s.biggestWin)}</dd>
            <dt>Zarobki domu</dt><dd>${money(s.earnedHome)}</dd>
            <dt>Wzięte pożyczki</dt><dd>${s.loans}</dd>
            <dt>Zapłacone podatki</dt><dd>${money(s.taxes || 0)}</dd>
            <dt>Zarobki budki</dt><dd>${money(s.boothEarned || 0)}</dd>
            <dt>Drinki w barze</dt><dd>${s.drinks || 0}</dd>
            <dt>Wywalony z kasyna</dt><dd>${s.kicked || 0}×</dd>
            <dt>Naloty CBŚP</dt><dd>${s.raids || 0}×</dd>
          </dl>
        </div>
        <div class="panel alt" style="margin-top:14px">
          <h2>Osiągnięcia (${Object.keys(st.ach).length}/${E.ACH.length})</h2>
          <div class="ach-list">${E.ACH.map(a => `<div class="ach ${st.ach[a.id] ? 'on' : ''}"><span class="ic">${a.ic}</span><div><b>${a.name}</b>${a.desc}</div></div>`).join('')}</div>
        </div>
      </div>
    </div>`;
  const cv = el.querySelector('canvas');
  let f = 0;
  const draw = () => drawPlayer(p.look, { frame: f, blink: f % 9 === 0 }).render(cv);
  draw();
  router.every(350, () => { f++; draw(); });
  el.querySelector('[data-edit]').onclick = () => router.go('creator', { mode: 'edit' });
}
