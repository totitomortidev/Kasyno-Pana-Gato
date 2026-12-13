import { router } from '../router.js';
import { S, on } from '../state.js';
import * as E from '../economy.js';
import { drawRoom } from '../room.js';
import { itemIcon } from '../room.js';
import { fmt, money, toast, coinRain, $, $$ } from '../ui.js';
import { sfx } from '../audio.js';

let tab = 'gens';

export function homeScreen(el) {
  const st = S.data;
  el.innerHTML = `
    <div class="home-top">
      <h1 data-hname></h1>
      <span class="pill" data-mult></span>
      <span class="spacer"></span>
      <button class="btn ruby big" data-go="casino">🎰 Idź do kasyna</button>
    </div>
    <div class="room-frame"><canvas></canvas></div>
    <div data-handout></div>
    <div class="tabs">
      <button class="btn ghost" data-tab="gens">💸 Zarabiacze</button>
      <button class="btn ghost" data-tab="decor">🛋️ Wystrój i ulepszenia</button>
      <button class="btn ghost" data-tab="house">🏠 Przeprowadzka</button>
      <button class="btn ghost" data-tab="vip">💳 Karta VIP</button>
    </div>
    <div data-list></div>`;
  const cv = $('canvas', el);
  let f = 0;
  const drawR = () => drawRoom(st, f).render(cv);
  drawR();
  router.every(450, () => { f++; drawR(); });

  const head = () => {
    $('[data-hname]', el).textContent = E.HOUSES[st.house.level].name;
    $('[data-mult]', el).textContent = `Mnożnik zarobków ×${E.mult().toFixed(2).replace('.', ',')}`;
  };

  const list = $('[data-list]', el);
  const render = () => {
    head();
    $$('[data-tab]', el).forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    if (tab === 'gens') list.innerHTML = `<div class="shop-list">${E.GENS.map(genHTML).join('')}</div>`;
    if (tab === 'decor') list.innerHTML = `<div class="shop-list">${E.DECOR.map(decorHTML).join('')}</div>`;
    if (tab === 'house') list.innerHTML = houseHTML();
    if (tab === 'vip') list.innerHTML = vipHTML();
    refresh();
  };
  // tylko odświeżenie stanu przycisków (bez przebudowy DOM)
  const refresh = () => {
    $$('[data-cost]', list).forEach(b => { b.disabled = st.coins < +b.dataset.cost || b.dataset.lock === '1'; });
    const h = $('[data-handout]', el);
    if (st.coins < E.HANDOUT.below) {
      const w = E.handoutWait();
      const html = `<div class="warnbox">Pusto w kieszeni? ${w > 0 ? `Prezes Gato da ci jałmużnę za ${Math.ceil(w / 1000)} s.` : ''}
        <button class="btn sm" data-handout-btn ${w > 0 ? 'disabled' : ''}>🐾 Poproś Prezesa o ${E.HANDOUT.amount} monet</button>
        albo weź pożyczkę w <a href="#" data-go="bank">banku</a>.</div>`;
      if (h._html !== html) { h.innerHTML = html; h._html = html; }
    } else if (h._html) { h.innerHTML = ''; h._html = ''; }
  };
  render();
  router.every(1000, refresh);
  const offH = on('house', render);
  router.onLeave(offH);

  el.addEventListener('click', e => {
    const b = e.target.closest('button, a');
    if (!b) return;
    if (b.dataset.go) { e.preventDefault(); router.go(b.dataset.go); return; }
    if (b.dataset.tab) { sfx.click(); tab = b.dataset.tab; render(); return; }
    if (b.dataset.handoutBtn !== undefined) {
      if (E.takeHandout()) { sfx.coin(); toast(`Prezes Gato rzuca ci ${E.HANDOUT.amount} monet. „Tylko nie przepuść wszystkiego... albo przepuść, mrr.”`, 'good'); refresh(); }
      return;
    }
    const buy = b.dataset.buy;
    if (!buy) return;
    const [kind, id] = buy.split(':');
    let ok = false, msg = '';
    if (kind === 'gen') { const g = E.GENS.find(x => x.id === id); ok = E.buyGen(g); msg = `${g.name} — poziom ${E.genLevel(id)}`; }
    if (kind === 'decor') { const x = E.DECOR.find(x => x.id === id); ok = E.buyDecor(x); msg = `Kupiono: ${x.name}`; }
    if (kind === 'house') { ok = E.upgradeHouse(); msg = `Przeprowadzka! Witaj w: ${E.HOUSES[st.house.level].name}`; if (ok) coinRain(40); }
    if (kind === 'vip') { ok = E.buyVip(); msg = `Masz teraz: ${E.VIPS[st.house.vip].name}`; }
    if (ok) { sfx.buy(); toast(msg, 'good'); } else { sfx.bad(); }
  });

  function genHTML(g) {
    const lvl = E.genLevel(g.id), locked = g.req > st.house.level, cost = E.genCost(g), max = lvl >= E.GEN_MAX;
    return `<div class="item ${locked ? 'locked' : ''} ${lvl ? 'owned' : ''}">
      <div class="ico"><img src="${itemIcon(g.id)}" alt=""></div>
      <div><h4>${g.name}</h4>
        <div class="lvl">${lvl ? `Poziom ${lvl} · +${fmt(g.inc * lvl * E.mult())}/min` : `+${fmt(g.inc * E.mult())}/min za poziom`}</div>
        <p>${g.desc}</p>
        <div class="acts">${locked ? `<span class="pill">🔒 ${E.HOUSES[g.req].name}</span>`
          : max ? '<span class="pill">MAX</span>'
          : `<button class="btn sm" data-buy="gen:${g.id}" data-cost="${cost}">${lvl ? 'Ulepsz' : 'Kup'} ${money(cost)}</button>`}</div>
      </div></div>`;
  }
  function decorHTML(x) {
    const owned = !!st.house.decor[x.id], locked = x.req > st.house.level;
    return `<div class="item ${locked ? 'locked' : ''} ${owned ? 'owned' : ''}">
      <div class="ico"><img src="${itemIcon(x.id)}" alt=""></div>
      <div><h4>${x.name}</h4><p>${x.desc}</p>
        <div class="acts">${owned ? '<span class="pill">✔ Masz</span>' : locked ? `<span class="pill">🔒 ${E.HOUSES[x.req].name}</span>`
          : `<button class="btn sm" data-buy="decor:${x.id}" data-cost="${x.cost}">Kup ${money(x.cost)}</button>`}</div>
      </div></div>`;
  }
  function houseHTML() {
    const lvl = st.house.level, next = E.HOUSES[lvl + 1];
    const steps = E.HOUSES.map((h, i) => `<span class="${i < lvl ? 'done' : i === lvl ? 'cur' : ''}">${i + 1}. ${h.name}</span>`).join('');
    const unlocks = next ? [
      ...E.GENS.filter(g => g.req === lvl + 1).map(g => g.name),
      ...E.DECOR.filter(g => g.req === lvl + 1).map(g => g.name),
      ...E.VIPS.filter(g => g.req === lvl + 1).map(g => g.name),
    ] : [];
    return `<div class="panel alt">
      <h2>${E.HOUSES[lvl].name}</h2>
      <p>Każdy poziom domu daje <b class="emerald">+10%</b> do zarobków, większy limit kredytowy w banku i odblokowuje nowe rzeczy.</p>
      <div class="house-steps">${steps}</div>
      ${next ? `<h3 style="margin-top:16px">Następny: ${next.name}</h3>
        <p>Odblokuje: ${unlocks.join(', ') || '—'}. Limit kredytu: ${money(next.credit)}.</p>
        <div class="progress"><i style="width:${Math.min(100, st.coins / next.cost * 100)}%"></i></div>
        <button class="btn big emerald" data-buy="house:1" data-cost="${next.cost}">Przeprowadź się ${money(next.cost)}</button>`
        : `<h3 style="margin-top:16px">Mieszkasz w Pałacu. Jesteś Prezesem. 🎩</h3><p>Teraz tylko utrzymać fortunę... i może kupić Kartę Prezesa.</p>`}
    </div>`;
  }
  function vipHTML() {
    const v = st.house.vip, next = E.VIPS[v + 1];
    return `<div class="panel alt">
      <h2>${E.VIPS[v].name}</h2>
      <p>Karta VIP podnosi maksymalny zakład przy stołach. Obecnie: <b class="gold">${E.VIPS[v].max === Infinity ? 'bez limitu' : fmt(E.VIPS[v].max)}</b>.</p>
      <div class="house-steps">${E.VIPS.map((x, i) => `<span class="${i < v ? 'done' : i === v ? 'cur' : ''}">${x.name} (${x.max === Infinity ? '∞' : fmt(x.max)})</span>`).join('')}</div>
      ${next ? (next.req > st.house.level ? `<p class="muted" style="margin-top:14px">🔒 ${next.name} wymaga domu: <b>${E.HOUSES[next.req].name}</b>.</p>`
        : `<button class="btn big violet" style="margin-top:14px" data-buy="vip:1" data-cost="${next.cost}">Kup ${next.name} ${money(next.cost)}</button>`) : ''}
    </div>`;
  }
}
