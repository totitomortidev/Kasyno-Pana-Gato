// Zdarzenia po rundzie: bonus domu, budka, podatek (Kot-Komornik), nalot CBŚP, ochrona.
import { S, on } from './state.js';
import * as E from './economy.js';
import { router } from './router.js';
import { modal, toast, fmt, floatText, money, animCanvas, $ } from './ui.js';
import { drawNPC, drawRaid } from './npcs.js';
import { sfx } from './audio.js';

let queue = Promise.resolve();
const enqueue = fn => (queue = queue.then(fn).catch(e => console.error(e)));

/** efekt spirytusu na całym ekranie */
export function syncDrunk() { document.body.classList.toggle('drunk', !!(S.data && S.data.bar.drunk > 0)); }

on('round', ev => {
  syncDrunk();
  const felt = $('[data-felt]');
  if (ev.bonus > 0) setTimeout(() => floatText(felt, `🏠 +${fmt(ev.bonus)}`, 'var(--emerald)'), 650);
  if (ev.booth > 0) toast(`🎰 Budka z automatami: <b>+${fmt(ev.booth)}</b>`, 'good', 2200);
  if (ev.tax?.paid) { sfx.bad(); toast(`📜 Podatek od nieruchomości: <b>−${fmt(ev.tax.amount)}</b>`, 'bad', 3500); }
  if (ev.tax && !ev.tax.paid) enqueue(() => taxKomornik(ev.tax));
  if (ev.raid) enqueue(raidEvent);
  if (ev.kick) enqueue(() => kickedOut(ev.kick));
  // ostrzeżenie przed podatkiem
  const st = S.data, t = E.HOUSES[st.house.level].tax;
  if (!ev.kick && !(ev.tax && !ev.tax.paid) && t > 0 && st.taxIn === 1 && st.coins < t) toast(`⚠️ Za 1 rundę podatek <b>${fmt(t)}</b>, a masz mniej. Komornik już ostrzy pazury!`, 'bad', 4500);
  if (!ev.kick && E.riskZone() === 'red') toast('🕶️ Ochrona Prezesa patrzy na ciebie...', 'bad', 2200);
  if (st.radar >= 80 && st.radar < 100 && st.house.booth > 0) toast(`🚨 Radar CBŚP: ${Math.round(st.radar)}%! Wyłącz automaty albo kup przykrywkę.`, 'bad', 3500);
});

function taxKomornik(t) {
  sfx.bad();
  return modal({
    cls: 'event komornik',
    dismiss: false,
    title: '⚖️ Kot-Komornik puka do drzwi!',
    html: `<canvas class="npc" data-npc></canvas>
      <p>Minęło 5 rund i przyszedł czas na podatek od nieruchomości: <b class="ruby">${fmt(t.amount)}</b>. Nie masz tyle.</p>
      <ul>
        <li>Komornik zabiera całą gotówkę: <b class="ruby">−${fmt(t.taken)}</b></li>
        <li>Eksmisja z: <b>${E.HOUSES[t.oldLevel].name}</b></li>
        <li>Wracasz do: <b>${E.HOUSES[0].name}</b></li>
      </ul>
      <p class="muted">„Nic osobistego, mrr. Takie przepisy.”</p>`,
    onOpen: bd => animCanvas($('[data-npc]', bd), f => drawNPC('komornik', { frame: f, blink: f % 9 === 0 }), 320),
    buttons: [{ label: 'Ała...', cls: 'ruby', value: true }],
  });
}

async function raidEvent() {
  const st = S.data;
  if (st.radar < 100 || st.house.booth <= 0) return;
  sfx.siren();
  const cost = E.lawyerCost(), canLawyer = st.coins >= cost;
  const lost = Math.floor(st.coins * 0.6);
  const choice = await modal({
    cls: 'event raid',
    dismiss: false,
    title: '🚨 NALOT CBŚP! 🚨',
    html: `<canvas class="npc wide" data-npc></canvas>
      <p>Radar CBŚP doszedł do <b>100%</b>. Antyterroryści wbijają na posesję!</p>
      <ul>
        <li>Konfiskata <b>Budki z Automatami</b> (poziom ${st.house.booth})</li>
        <li>Kara skarbowa: <b class="ruby">60% gotówki (−${fmt(lost)})</b></li>
        <li class="muted">Dom zostaje nietknięty.</li>
      </ul>
      ${canLawyer ? `<p>Masz dość gotówki na <b class="gold">Topowego Adwokata</b> — umorzy sprawę i ochroni automaty oraz resztę pieniędzy.</p>`
        : `<p class="muted">Topowy Adwokat kosztuje ${fmt(cost)} — nie stać cię.</p>`}`,
    onOpen: bd => animCanvas($('[data-npc]', bd), f => drawRaid(f), 260),
    buttons: [
      ...(canLawyer ? [{ label: `⚖️ Topowy Adwokat ${money(cost)}`, cls: 'emerald', value: 'lawyer' }] : []),
      { label: 'Poddaję się...', cls: 'ruby', value: 'give' },
    ],
  });
  const r = E.raid(choice === 'lawyer');
  if (r.lawyer) { sfx.win(); toast(`⚖️ Adwokat umorzył sprawę za ${fmt(r.cost)}. Radar spadł do 25%.`, 'good', 5000); }
  else { sfx.lose(); toast(`🚓 CBŚP zabrało budkę i ${fmt(r.lost)} monet.`, 'bad', 5000); }
}

export async function kickedOut(k) {
  sfx.alarm();
  const why = k.reason === 'drunk'
    ? 'Przesadziłeś w barze. Pasek ryzyka doszedł do czarnego pola i ochrona wynosi cię kuchennym wyjściem.'
    : 'Ochrona Prezesa Gato długo miała cię na oku. Dwóch rosłych kocurów bierze cię pod łapy i wyprowadza.';
  await modal({
    cls: 'event kick',
    dismiss: false,
    title: '🚪 WYWALONY Z KASYNA!',
    html: `<canvas class="npc" data-npc></canvas>
      <p>${why}</p>
      <ul>
        <li>Zgubiona gotówka (50%): <b class="ruby">−${fmt(k.lost)}</b></li>
        ${k.oldLevel !== k.newLevel ? `<li>Dom spada o poziom: ${E.HOUSES[k.oldLevel].name} → <b>${E.HOUSES[k.newLevel].name}</b></li>` : '<li>Dom: niżej już się nie da.</li>'}
        <li>Sympatia krupierek: <b class="ruby">wyzerowana 💔</b></li>
      </ul>`,
    onOpen: bd => animCanvas($('[data-npc]', bd), f => drawNPC('bouncer', { frame: f, blink: f % 8 === 0 }), 300),
    buttons: [{ label: 'Wracam do domu...', cls: 'ruby', value: true }],
  });
  syncDrunk();
  router.go('home');
}
