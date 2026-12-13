// Bar w kasynie: drogie trunki podbijają szczęście, ale przesuwają pasek ryzyka.
import { router } from '../router.js';
import { S, on } from '../state.js';
import * as E from '../economy.js';
import { drawBarScene, bottleURL } from '../npcs.js';
import { fmt, money, toast, pick, tx, $, $$ } from '../ui.js';
import { sfx } from '../audio.js';
import { kickedOut, syncDrunk } from '../events.js';

const ZONE_TXT = {
  green: ['Strefa zielona', 'Pełen luz. Ochrona nawet na ciebie nie patrzy.'],
  yellow: ['Strefa żółta', 'Lekko szumi w głowie, ale wciąż bezpiecznie.'],
  red: ['ALARM — „Ochrona patrzy”', 'Po każdej rundzie ochrona może podejść. Im bliżej czarnego, tym szybciej.'],
  black: ['ZGON', 'Czarne pole = wylatujesz z kasyna.'],
};

/** pasek ryzyka (zielony → żółty → czerwony → czarny) */
export function riskHTML(r = S.data.bar.risk, { small = false, preview = null } = {}) {
  const z = E.riskZone(r);
  return `<div class="risk ${small ? 'small' : ''} ${z === 'red' || z === 'black' ? 'alarm' : ''}">
    <div class="risk-track"><i class="z g"></i><i class="z y"></i><i class="z r"></i><i class="z k"></i>
      ${preview != null && preview > r ? `<s class="prev" style="left:${r}%;width:${Math.min(100, preview) - r}%"></s>` : ''}
      <b class="mark" style="left:${Math.min(100, r)}%"></b></div>
    ${small ? '' : `<div class="risk-lbl"><b class="z-${z}">${ZONE_TXT[z][0]}</b> · ${ZONE_TXT[z][1]}${z === 'red' ? ` Szansa na ochronę: <b>${Math.round(E.securityChance(r) * 100)}%</b>/rundę.` : ''}</div>`}
  </div>`;
}
export const luckPct = () => Math.round(S.data.bar.luck);

export function barScreen(el) {
  const st = S.data;
  el.innerHTML = `
    <div class="table-top">
      <button class="btn ghost" data-go="casino">← Lobby</button>
      <h2>🍸 Bar „Pod Złotym Ogonem”</h2>
    </div>
    <div class="bar-scene"><canvas></canvas><div class="bubble" data-bubble>Co podać, szefie?</div></div>
    <div class="panel bar-status" data-status></div>
    <div class="drink-list" data-list></div>`;
  const cv = $('canvas', el);
  let f = 0;
  const scene = () => drawBarScene(E.DRINKS, f++).render(cv);
  scene();
  router.every(420, scene);

  const status = () => {
    const b = st.bar;
    $('[data-status]', el).innerHTML = `
      <div class="meters">
        <div><span class="lbl">🍀 Szczęście</span><b class="luckv">+${luckPct()}%</b><small class="muted">słabnie co rundę</small></div>
        <div><span class="lbl">🎴 Szansa na lepszą kartę</span><b>${Math.round(E.luckChance('') * 100)}%</b><small class="muted">+ sympatia krupierki</small></div>
        ${b.drunk > 0 ? `<div><span class="lbl">🥴 Spirytus</span><b class="ruby">${b.drunk} rund</b><small class="muted">literki tańczą</small></div>` : ''}
      </div>
      ${riskHTML()}
      <p class="muted small">Każda runda bez picia cofa pasek ryzyka o 5 punktów.</p>`;
  };
  const list = () => {
    const r = st.bar.risk;
    $('[data-list]', el).innerHTML = E.DRINKS.map(d => {
      const after = d.danger ? Math.max(r + d.risk, E.RISK.red + 12) : r + d.risk;
      const dead = after >= E.RISK.black;
      return `<div class="drink ${d.danger ? 'danger' : ''}">
        <img src="${bottleURL(d)}" alt="">
        <div class="dinfo"><h4>${d.name}</h4><p>${d.desc}</p>
          <div class="dstats"><span class="emerald">+${d.luck}% szczęścia</span> · <span class="${dead ? 'ruby' : 'muted'}">ryzyko +${d.risk}${dead ? ' → WYWALĄ CIĘ!' : ''}</span></div>
          ${riskHTML(r, { small: true, preview: after })}
        </div>
        <button class="pbtn ${dead ? 'r' : 'g'}" data-drink="${d.id}" data-cost="${d.price}">${money(d.price)}</button>
      </div>`;
    }).join('');
    refresh();
  };
  const refresh = () => $$('[data-cost]', el).forEach(b => { b.disabled = st.coins < +b.dataset.cost; });
  const render = () => { status(); list(); syncDrunk(); };
  render();
  router.every(1000, refresh);
  router.onLeave(on('house', render));

  el.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { router.go(go.dataset.go); return; }
    const b = e.target.closest('[data-drink]');
    if (!b) return;
    const d = E.DRINKS.find(x => x.id === b.dataset.drink);
    const out = E.drink(d);
    if (!out) { sfx.bad(); return toast('Nie stać cię. Barman patrzy z politowaniem.', 'bad'); }
    sfx.gulp();
    const bub = $('[data-bubble]', el);
    bub.textContent = tx(pick(d.danger ? ['Spirytus? Odważnie... Trzymaj się lady.', 'Na twoją odpowiedzialność, szefie.'] : ['Proszę bardzo. Na szczęście!', 'Zdrówko! Niech karty sprzyjają.', `${d.name}, doskonały wybór.`]));
    toast(`🍸 ${d.name}: <b>+${d.luck}% szczęścia</b>`, 'good', 2500);
    render();
    if (out.kick) setTimeout(() => kickedOut(out.kick), 400);
  });
}
