import { router } from '../router.js';
import { S, setData, saveLocal, wipeLocal, encodeSave, decodeSave } from '../state.js';
import { cloud, checkCloud, register, login, push, pull, logout } from '../cloud.js';
import { esc, fmt, toast, modal, confirmBox, $ } from '../ui.js';
import { sfx } from '../audio.js';
import { startGame } from '../main.js';

const when = t => t ? new Date(t).toLocaleString('pl-PL') : '—';

export function accountScreen(el, { fromTitle = false } = {}) {
  const inGame = !!S.data && !fromTitle;
  const render = () => {
    const acc = cloud.acc;
    el.innerHTML = `<div class="page-title"><h1>☁️ Zapis gry</h1><span class="sub">Postęp zapisuje się automatycznie na tym komputerze. Załóż konto, żeby trzymać go w chmurze i grać z innych urządzeń.</span></div>
      <div class="grid2">
        <div class="panel">
          <h2>Chmura</h2>
          ${cloud.available === false ? `<div class="warnbox">Chmura jest teraz niedostępna. Działa po wdrożeniu gry na Vercel z podłączoną bazą Upstash Redis (instrukcja w README).</div>` : ''}
          ${acc ? `
            <p>Zalogowano jako <b class="gold">${esc(acc.nick)}</b>.</p>
            <p class="muted">Ostatnia synchronizacja: ${when(cloud.lastSync)}${cloud.error ? ` · <span class="ruby">${esc(cloud.error)}</span>` : ''}</p>
            <div class="row" style="gap:0">
              ${inGame ? '<button class="btn emerald" data-a="push">⬆ Zapisz teraz</button>' : ''}
              <button class="btn sky" data-a="pull">⬇ Wczytaj z chmury</button>
              <button class="btn ghost" data-a="logout">Wyloguj</button>
            </div>
            <p class="muted" style="font-size:15px">Gra sama wysyła zapis do chmury co ok. 45 sekund i przy zamykaniu karty.</p>`
          : `
            <label class="fld">Nick</label><input class="txt" data-nick maxlength="20" autocomplete="username" value="${esc(S.data?.player?.name?.replace(/[^\p{L}\p{N}_-]/gu, '') || '')}">
            <label class="fld">Hasło (min. 4 znaki)</label><input class="txt" type="password" data-pass maxlength="64" autocomplete="current-password">
            <div class="row" style="gap:0;margin-top:8px">
              <button class="btn sky" data-a="login">Zaloguj i wczytaj</button>
              ${inGame ? '<button class="btn emerald" data-a="register">Załóż konto z obecnym postępem</button>' : ''}
            </div>
            <p class="muted" style="font-size:15px">Hasło jest przechowywane jako bezpieczny skrót. Nie używaj hasła z innych serwisów.</p>`}
        </div>
        <div class="panel alt">
          <h2>Ten komputer</h2>
          ${inGame ? `
            <p>Zapis lokalny: <b>${esc(S.data.player.name)}</b>, ${fmt(S.data.coins)} monet.</p>
            <div class="row" style="gap:0">
              <button class="btn ghost" data-a="export">📋 Kopiuj kod zapisu</button>
              <button class="btn ghost" data-a="import">📥 Wklej kod zapisu</button>
            </div>
            <h3 style="margin-top:18px">Strefa niebezpieczna</h3>
            <button class="btn ruby" data-a="reset">Zacznij od nowa</button>`
          : `<p>Masz kod zapisu? Wklej go tutaj.</p><button class="btn ghost" data-a="import">📥 Wklej kod zapisu</button>
             <div style="margin-top:14px"><button class="btn ghost" data-a="title">← Wróć do menu</button></div>`}
        </div>
      </div>`;
  };
  render();
  if (cloud.available === null) checkCloud().then(render);

  const loaded = d => { setData(d); saveLocal(); startGame(); };

  el.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    sfx.click();
    const nick = $('[data-nick]', el)?.value.trim(), pass = $('[data-pass]', el)?.value;
    try {
      if (a === 'title') router.go('title');
      if (a === 'register') {
        if (!nick || !pass) return toast('Podaj nick i hasło.', 'bad');
        await register(nick, pass);
        toast(`Konto ${esc(nick)} założone. Postęp jest w chmurze!`, 'good'); render();
      }
      if (a === 'login') {
        if (!nick || !pass) return toast('Podaj nick i hasło.', 'bad');
        const j = await login(nick, pass);
        await resolve(j.data, j.updated);
      }
      if (a === 'pull') { const j = await pull(); await resolve(j.data, j.updated); }
      if (a === 'push') { await push(); toast('Zapisano w chmurze.', 'good'); render(); }
      if (a === 'logout') { logout(); toast('Wylogowano. Zapis lokalny zostaje na tym komputerze.'); render(); }
      if (a === 'export') {
        const code = encodeSave(S.data);
        try { await navigator.clipboard.writeText(code); toast('Kod zapisu skopiowany do schowka.', 'good'); }
        catch { modal({ title: 'Kod zapisu', html: `<textarea class="txt" style="height:140px" readonly>${code}</textarea>` }); }
      }
      if (a === 'import') {
        const code = await modal({
          title: 'Wklej kod zapisu', html: '<textarea class="txt" style="height:140px" data-code></textarea>',
          buttons: [{ label: 'Anuluj', cls: 'ghost', value: null }, { label: 'Wczytaj', cls: 'emerald', value: bd => bd.querySelector('[data-code]').value }],
        });
        if (!code) return;
        let d;
        try { d = decodeSave(code); } catch { return toast('Ten kod jest uszkodzony.', 'bad'); }
        if (S.data && !(await confirmBox('Nadpisać postęp?', `Wczytasz zapis gracza <b>${esc(d.player?.name)}</b> (${fmt(d.coins)} monet).`, 'Wczytaj'))) return;
        loaded(d);
      }
      if (a === 'reset') {
        if (!(await confirmBox('Na pewno?', 'Stracisz cały postęp na tym komputerze. Zapis w chmurze (jeśli jest) zostanie, dopóki gra go nie nadpisze.', 'Kasuj wszystko'))) return;
        wipeLocal(); S.data = null; logout(); location.reload();
      }
    } catch (err) { sfx.bad(); toast(esc(err.message), 'bad'); render(); }
  });

  async function resolve(data, updated) {
    if (!data) {
      if (S.data && inGame) { await push(); toast('Konto było puste — wysłano obecny postęp.', 'good'); render(); }
      else toast('To konto nie ma jeszcze zapisu.', 'bad');
      return;
    }
    if (inGame && S.data) {
      const v = await modal({
        title: 'Który zapis zostawić?',
        html: `<p>☁️ <b>Chmura</b>: ${esc(data.player?.name)}, ${fmt(data.coins)} monet (${when(updated)})</p>
               <p>💻 <b>Ten komputer</b>: ${esc(S.data.player.name)}, ${fmt(S.data.coins)} monet (${when(S.data.updated)})</p>`,
        buttons: [{ label: 'Zostaw komputer (nadpisz chmurę)', cls: 'ghost', value: 'local' }, { label: 'Wczytaj z chmury', cls: 'sky', value: 'cloud' }],
        dismiss: false,
      });
      if (v === 'local') { await push(); toast('Chmura nadpisana postępem z komputera.', 'good'); render(); return; }
    }
    toast('Wczytano zapis z chmury.', 'good');
    loaded(data);
  }
}
