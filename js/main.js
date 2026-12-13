// Start gry: rejestracja ekranów, pętla zarobków, wizyty w kasynie, autozapis.
import { S, on, saveLocal, loadLocal } from './state.js';
import * as E from './economy.js';
import { router } from './router.js';
import { initHud, update as hudUpdate, snapCoins } from './hud.js';
import { initIcons, toast, modal, fmt, money, esc } from './ui.js';
import { sfx } from './audio.js';
import { cloud, checkCloud, startAutoSync } from './cloud.js';
import { blackjack } from './games/blackjack.js';
import { holdem } from './games/holdem.js';
import { syncDrunk } from './events.js';
import { bus } from './games/bus.js';
import { titleScreen } from './screens/title.js';
import { creatorScreen } from './screens/creator.js';
import { homeScreen } from './screens/home.js';
import { casinoScreen, tableScreen } from './screens/casino.js';
import { barScreen } from './screens/bar.js';
import { bankScreen } from './screens/bank.js';
import { profileScreen } from './screens/profile.js';
import { accountScreen } from './screens/account.js';

router.register('title', titleScreen);
router.register('creator', creatorScreen);
router.register('home', homeScreen);
router.register('casino', casinoScreen);
router.register('table', tableScreen);
router.register('bar', barScreen);
router.register('bank', bankScreen);
router.register('profile', profileScreen);
router.register('account', accountScreen);

const GAMES = [blackjack, holdem, bus];
const IN_CASINO = ['casino', 'table', 'bar'];

router.setGuard(async (from, to) => {
  if (from === 'table' && GAMES.some(g => g.busy())) {
    toast('Najpierw dokończ rozdanie — zakład leży na stole!', 'bad');
    return false;
  }
  const needsGame = !['title', 'creator', 'account'].includes(to);
  if (needsGame && !S.data) { router.go('title'); return false; }
  if (to === 'casino' && !IN_CASINO.includes(from) && S.data) {
    const out = E.casinoVisit();
    setTimeout(() => showVisit(out), 120);
  }
  return true;
});

function showVisit(out) {
  const b = S.data.bank;
  if (out.komornik) {
    const k = out.komornik;
    sfx.bad();
    modal({
      title: '⚖️ Wizyta komornika!',
      html: `<p>Nie spłaciłeś długu na czas. Komornik złapał cię przy wejściu do kasyna.</p>
        <ul>
          ${k.fee ? `<li>Opłata egzekucyjna: <b class="ruby">${fmt(k.fee)}</b></li>` : '<li>Kot-prawnik wywalczył brak opłaty egzekucyjnej.</li>'}
          <li>Zabrana gotówka: <b class="ruby">${fmt(k.coins)}</b></li>
          ${k.items.map(i => `<li>Zajęto: ${esc(i.name)} ×${i.n} poziomów (${fmt(i.val)})</li>`).join('')}
        </ul>
        ${k.left > 0 ? `<p>Wciąż jesteś winien <b class="ruby">${fmt(k.left)}</b>. Nowy termin: ${b.visitsLeft} wizyt, oprocentowanie ${Math.round(b.rate * 100)}%.</p>` : '<p>Dług został pokryty. Bank zapamięta ten incydent (wyższe oprocentowanie).</p>'}`,
      buttons: [{ label: 'Ała...', cls: 'ruby', value: true }],
    });
  } else if (out.interest > 0) {
    toast(`🏦 Odsetki za wyjście do kasyna: +${fmt(out.interest)} długu. Zostało ${b.visitsLeft} ${b.visitsLeft === 1 ? 'wizyta' : 'wizyt'} na spłatę.`, b.visitsLeft <= 2 ? 'bad' : '', 4500);
  }
}

let started = false;
export function startGame(isNew = false) {
  if (!started) {
    started = true;
    initHud();
    let last = Date.now(), saveAt = Date.now();
    setInterval(() => {
      const now = Date.now();
      if (S.data && router.current !== 'title' && router.current !== 'creator') {
        E.tick(Math.min(now - last, 5000));
        if (now - saveAt > 10000) { saveLocal(); saveAt = now; }
      }
      last = now;
    }, 1000);
    startAutoSync();
  }
  snapCoins();
  syncDrunk();
  const earned = isNew ? 0 : E.offlineEarnings();
  saveLocal();
  router.go('home').then(() => {
    hudUpdate();
    if (isNew) welcome();
    else if (earned > 0) modal({ title: '🏠 Witaj z powrotem!', html: `<p>Gdy cię nie było, twój dom zarobił ${money(earned)}.</p><p class="muted">Zarobki offline: 50% normalnej wydajności, maks. ${E.offlineHours()}h.</p>` });
  });
}

function welcome() {
  modal({
    title: `Witaj, ${esc(S.data.player.name)}!`,
    html: `<p>Prezes Gato daje ci na start <b class="gold">20 monet</b> i kawalerkę na Mokotowie. Reszta zależy od ciebie.</p>
      <ul>
        <li>🎰 W <b>kasynie</b> czekają <b class="ruby">Raven</b> (Blackjack), <b class="violet">Violet</b> (Texas Hold’em) i <b class="pink">Roxy</b> (Ride the Bus). W <b>barze</b> kupisz szczęście — ale uważaj na ochronę.</li>
        <li>🏠 Lepszy <b>dom</b> mnoży wygrane przy stołach, ale co 5 rund trzeba zapłacić <b>podatek</b>. Nie zapłacisz — Kot-Komornik zabierze wszystko.</li>
        <li>🏦 <b>Bank</b> pożyczy ci monety, ale każde wyjście do kasyna to <b>+10% odsetek</b>.</li>
        <li>☁️ Postęp zapisuje się sam. Załóż konto w zakładce <b>Zapis</b>, by mieć go w chmurze.</li>
      </ul>
      <p>Cel? <b>Złota Stacja Orbitalna</b>. Mrrr.</p>`,
    buttons: [{ label: 'Do dzieła!', cls: 'emerald', value: true }],
  });
}

on('achievement', a => { sfx.coin(); toast(`🏆 Osiągnięcie: <b>${esc(a.name)}</b> — ${esc(a.desc)}`, 'good', 4500); });
window.addEventListener('beforeunload', () => { if (S.data) saveLocal(); });

// --- start
initIcons();
checkCloud();
const saved = loadLocal();
if (saved) { S.data = saved; }
router.go('title');
