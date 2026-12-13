import { router } from '../router.js';
import { S, newState, setData, saveLocal, changed } from '../state.js';
import { AV, drawPlayer, randomLook } from '../sprites.js';
import { esc, toast } from '../ui.js';
import { sfx } from '../audio.js';
import { startGame } from '../main.js';

const OPTS = [
  ['fur', 'Futro', AV.fur], ['pattern', 'Wzór', AV.pattern], ['eyes', 'Oczy', AV.eyes], ['outfit', 'Strój', AV.outfit],
  ['color', 'Kolor', AV.color], ['hat', 'Na głowę', AV.hat], ['acc', 'Dodatek', AV.acc],
];
const NAMES = ['Mruczek', 'Filemon', 'Puszek', 'Kicia', 'Szarik', 'Behemot', 'Garfunkel', 'Tosia', 'Bonifacy', 'Mia', 'Kot Wąsaty', 'Lucky'];

export function creatorScreen(el, { mode = 'new' } = {}) {
  const editing = mode === 'edit' && S.data;
  const look = editing ? { ...S.data.player.look } : randomLook();
  let name = editing ? S.data.player.name : NAMES[Math.floor(Math.random() * NAMES.length)];

  el.innerHTML = `<div class="page-title"><h1>${editing ? 'Zmień wygląd' : 'Stwórz swojego kota'}</h1>
      <span class="sub">${editing ? 'Fryzjer Prezesa robi to za darmo.' : 'Tak będą cię widzieć krupierki. Wybierz mądrze, mrrr.'}</span></div>
    <div class="creator">
      <div class="panel preview">
        <div class="preview-stage"><canvas></canvas></div>
        <div class="row" style="justify-content:center">
          <button class="btn ghost" data-rand>🎲 Losuj</button>
        </div>
      </div>
      <div class="panel">
        <label class="fld">Imię</label>
        <input class="txt" maxlength="16" data-name value="${esc(name)}">
        <div style="margin-top:12px" data-opts></div>
        <div class="row" style="margin-top:14px;justify-content:flex-end">
          ${editing ? '<button class="btn ghost" data-cancel>Anuluj</button>' : '<button class="btn ghost" data-back>← Wróć</button>'}
          <button class="btn big emerald" data-ok>${editing ? 'Zapisz wygląd' : 'Wchodzę do gry ▶'}</button>
        </div>
      </div>
    </div>`;
  const cv = el.querySelector('canvas');
  const optsEl = el.querySelector('[data-opts]');
  const label = (arr, i) => {
    const v = arr[i];
    if (Array.isArray(v)) return v[1] === 'hetero' ? `<span class="swatch" style="background:linear-gradient(90deg,#3ddc84 50%,#4fb3ff 50%)"></span>${v[0]}` : `<span class="swatch" style="background:${v[1]}"></span>${v[0]}`;
    return v;
  };
  const drawOpts = () => {
    optsEl.innerHTML = OPTS.map(([k, l, arr]) => `<div class="opt-row"><span class="lbl">${l}</span>
      <button class="btn ghost" data-k="${k}" data-d="-1">◀</button><div class="val">${label(arr, look[k])}</div>
      <button class="btn ghost" data-k="${k}" data-d="1">▶</button></div>`).join('');
  };
  let f = 0;
  const draw = () => drawPlayer(look, { frame: f, blink: f % 9 === 0 }).render(cv);
  drawOpts(); draw();
  router.every(350, () => { f++; draw(); });

  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    sfx.click();
    if (b.dataset.k) {
      const arr = OPTS.find(o => o[0] === b.dataset.k)[2];
      look[b.dataset.k] = (look[b.dataset.k] + +b.dataset.d + arr.length) % arr.length;
      drawOpts(); draw();
    }
    if (b.dataset.rand !== undefined) { Object.assign(look, randomLook()); drawOpts(); draw(); }
    if (b.dataset.back !== undefined) router.go('title');
    if (b.dataset.cancel !== undefined) router.go('profile');
    if (b.dataset.ok !== undefined) {
      name = el.querySelector('[data-name]').value.trim().slice(0, 16);
      if (name.length < 2) { toast('Imię musi mieć co najmniej 2 znaki.', 'bad'); return; }
      if (editing) {
        S.data.player.look = look; S.data.player.name = name;
        saveLocal(); changed(); toast('Nowy wygląd zapisany. Wyglądasz zabójczo.', 'good');
        router.go('profile');
      } else {
        setData(newState({ name, look }));
        saveLocal();
        sfx.meow();
        startGame(true);
      }
    }
  });
}
