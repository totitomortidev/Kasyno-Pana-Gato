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
      <span class="pill" data-win></span>
      <span class="spacer"></span>
      <button class="btn ruby big" data-go="casino">🎰 Idź do kasyna</button>
    </div>
    <div class="room-frame"><canvas></canvas></div>
    <div data-handout></div>
    <div class="tabs">
      <button class="btn ghost" data-tab="gens">💸 Zarabiacze</button>
      <button class="btn ghost" data-tab="decor">🛋️ Wystrój i ulepszenia</button>
      <button class="btn ghost" data-tab="house">🏠 Przeprowadzka</button>
      <button class="btn ghost" data-tab="booth">🎰 Budka i CBŚP</button>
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
    $('[data-mult]', el).textContent = `Dom zarabia ×${E.mult().toFixed(2).replace('.', ',')}`;
    $('[data-win]', el).textContent = `Wygrane przy stołach ×${E.winMult().toFixed(2).replace('.', ',')}`;
  };

  const list = $('[data-list]', el);
  const render = () => {
    head();
    $$('[data-tab]', el).forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    if (tab === 'gens') list.innerHTML = `<div class="shop-list">${E.GENS.map(genHTML).join('')}</div>`;
    if (tab === 'decor') list.innerHTML = `<div class="shop-list">${E.DECOR.map(decorHTML).join('')}</div>`;
    if (tab === 'house') list.innerHTML = houseHTML();
    if (tab === 'booth') list.innerHTML = boothHTML();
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
    if (b.dataset.toggle !== undefined) { E.toggleBooth(); sfx.click(); toast(st.house.boothOn ? '🎰 Automaty włączone — kasa leci, radar rośnie.' : '🔌 Automaty wyłączone — radar CBŚP będzie opadał.', st.house.boothOn ? 'good' : ''); return; }
    const buy = b.dataset.buy;
    if (!buy) return;
    const [kind, id] = buy.split(':');
    let ok = false, msg = '';
    if (kind === 'gen') { const g = E.GENS.find(x => x.id === id); ok = E.buyGen(g); msg = `${g.name} — poziom ${E.genLevel(id)}`; }
    if (kind === 'decor') { const x = E.DECOR.find(x => x.id === id); ok = E.buyDecor(x); msg = `Kupiono: ${x.name}`; }
    if (kind === 'house') { ok = E.upgradeHouse(); msg = `Przeprowadzka! Witaj w: ${E.HOUSES[st.house.level].name}`; if (ok) coinRain(40); }
    if (kind === 'vip') { ok = E.buyVip(); msg = `Masz teraz: ${E.VIPS[st.house.vip].name}`; }
    if (kind === 'booth') { ok = E.buyBooth(); msg = `Budka z Automatami — poziom ${st.house.booth} (+${fmt(E.boothInc())}/rundę)`; }
    if (kind === 'cover') { const c = E.COVERS.find(x => x.id === id); ok = E.buyCover(c); msg = `${c.name}: radar CBŚP spada do ${Math.round(st.radar)}%`; }
    if (ok) { sfx.buy(); toast(msg, 'good'); } else { sfx.bad(); }
  });

  function genHTML(g) {
    const lvl = E.genLevel(g.id), locked = g.req > st.house.level, cost = E.genCost(g), max = lvl >= E.GEN_MAX;
    return `<div class="item ${locked ? 'locked' : ''} ${lvl ? 'owned' : ''}">
      <div class="ico"><img src="${itemIcon(g.id)}" alt=""></div>
      <div><h4>${g.name}</h4>
        <div class="lvl">${lvl && locked ? `😴 Uśpione (poziom ${lvl}) — wróć do lepszego domu` : lvl ? `Poziom ${lvl} · +${fmt(g.inc * lvl * E.mult())}/min` : `+${fmt(g.inc * E.mult())}/min za poziom`}</div>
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
    const rows = E.HOUSES.map((h, i) => `<tr class="${i < lvl ? 'done' : i === lvl ? 'cur' : ''}">
        <td>${i + 1}. ${h.name}</td><td>${h.cost ? fmt(h.cost) : '—'}</td><td>${h.tax ? fmt(h.tax) : '—'}</td><td>×${h.win.toFixed(2).replace('.', ',')}</td></tr>`).join('');
    const unlocks = next ? [
      ...E.GENS.filter(g => g.req === lvl + 1).map(g => g.name),
      ...E.DECOR.filter(g => g.req === lvl + 1).map(g => g.name),
      ...E.VIPS.filter(g => g.req === lvl + 1).map(g => g.name),
      ...(lvl + 1 === E.BOOTH.minHouse ? ['Budka z Automatami'] : []),
    ] : [];
    return `<div class="panel alt">
      <h2>${E.HOUSES[lvl].name}</h2>
      <p>Każdy dom <b class="emerald">mnoży wygrane przy stołach</b> i zarobki domu, podnosi limit kredytu i odblokowuje nowe rzeczy.
        Ale uwaga: co <b>5 rund</b> przy stołach płacisz <b class="ruby">podatek od nieruchomości</b>. Brak gotówki = Kot-Komornik zabiera całą kasę, a ty wracasz do kawalerki.</p>
      <div class="tbl-wrap"><table class="houses"><thead><tr><th>Posiadłość</th><th>Koszt</th><th>Podatek / 5 rund</th><th>Wygrane</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${next ? `<h3 style="margin-top:16px">Następny: ${next.name}</h3>
        <p>Odblokuje: ${unlocks.join(', ') || '—'}. Limit kredytu: ${money(next.credit)}. Podatek: ${money(next.tax)} co 5 rund.</p>
        <div class="progress"><i style="width:${Math.min(100, st.coins / next.cost * 100)}%"></i></div>
        <button class="btn big emerald" data-buy="house:1" data-cost="${next.cost}">Przeprowadź się ${money(next.cost)}</button>`
        : `<h3 style="margin-top:16px">Jesteś na orbicie. Wyżej się nie da. 🚀</h3><p>Teraz tylko płacić podatki... i może kupić Kartę Prezesa.</p>`}
    </div>`;
  }
  function boothHTML() {
    const h = st.house, lvl = h.booth, max = E.boothMax(), locked = h.level < E.BOOTH.minHouse;
    const next = E.BOOTH.levels[lvl];
    const r = st.radar, rc = r >= 80 ? 'hot' : r >= 50 ? 'warm' : '';
    return `<div class="panel alt booth">
      <div class="booth-head">
        <div class="ico big"><img src="${itemIcon('slot')}" alt=""></div>
        <div><h2>Budka z Automatami</h2>
          <p>Jednoręcy bandyci na twoim podwórku. Płacą <b class="emerald">po każdej rundzie</b> przy stole — idealne na podatki.</p></div>
      </div>
      ${locked ? `<div class="warnbox">🔒 Budkę możesz postawić od domu: <b>${E.HOUSES[E.BOOTH.minHouse].name}</b>.${lvl ? ` Twoja budka (poziom ${lvl}) czeka w magazynie.` : ''}</div>` : `
      <div class="booth-row">
        <div class="kv">
          <dt>Poziom</dt><dd>${lvl} / ${max}</dd>
          <dt>Dochód</dt><dd class="emerald">${lvl ? '+' + fmt(E.boothInc()) + ' / rundę' : '—'}</dd>
        </div>
        ${lvl ? `<button class="toggle ${h.boothOn ? 'on' : ''}" data-toggle><span></span>${h.boothOn ? 'Automaty WŁĄCZONE' : 'Automaty WYŁĄCZONE'}</button>` : ''}
      </div>
      ${next && lvl < max ? `<button class="btn big emerald" data-buy="booth:1" data-cost="${next[1]}">${lvl ? 'Rozbuduj' : 'Postaw budkę'} (+${fmt(next[0])}/rundę) ${money(next[1])}</button>`
        : next ? `<p class="muted">Kolejne poziomy odblokuje lepszy dom.</p>` : '<p class="gold">Budka na maksa! 🎰</p>'}`}
      <h3 style="margin-top:18px">🚨 Radar CBŚP</h3>
      <div class="radar ${rc}"><i style="width:${r}%"></i><span>${Math.round(r)}%</span></div>
      <p class="small muted">Włączone automaty: <b>+${3 + Math.max(1, lvl)}%</b> po każdej rundzie. Wielkie wygrane też podnoszą radar. Wyłączone automaty: <b>−7%</b>/rundę (bez dochodu).
        Przy <b class="ruby">100%</b> — nalot: konfiskata budki i 60% gotówki. Ratunek: Topowy Adwokat za <b>${fmt(E.lawyerCost())}</b> (jeśli masz tyle przy sobie).</p>
      <h3 style="margin-top:14px">🧺 Przykrywki (pranie pieniędzy)</h3>
      <div class="shop-list">${E.COVERS.map(c => `<div class="item"><div class="ico emoji">${c.ic}</div><div><h4>${c.name}</h4><p>${c.desc}</p>
        <div class="acts"><button class="btn sm" data-buy="cover:${c.id}" data-cost="${E.coverCost(c)}" data-lock="${r <= 0 ? 1 : 0}">Kup ${money(E.coverCost(c))}</button></div></div></div>`).join('')}</div>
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
