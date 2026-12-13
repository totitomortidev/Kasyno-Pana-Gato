import { router } from '../router.js';
import { hasLocal, loadLocal, setData } from '../state.js';
import { drawGato, drawDealer, GATO_LINES } from '../sprites.js';
import { confirmBox, pick, esc } from '../ui.js';
import { sfx } from '../audio.js';
import { startGame } from '../main.js';

export function titleScreen(el) {
  const has = hasLocal();
  const save = has ? loadLocal() : null;
  el.innerHTML = `<div class="title-screen">
    <div class="neon-sign"><h1>Kasyno<span class="l2">Prezesa Gato</span></h1></div>
    <div class="title-hero">
      <canvas data-d="raven"></canvas><canvas class="gato"></canvas><canvas data-d="roxy"></canvas>
    </div>
    <p class="tagline">„${esc(pick(GATO_LINES))}” — <b class="gold">Prezes Gato</b></p>
    <div class="title-menu">
      ${save ? `<button class="btn big emerald" data-a="cont">▶ Kontynuuj — ${esc(save.player?.name || 'Gracz')}</button>` : ''}
      <button class="btn big" data-a="new">✦ Nowa gra</button>
      <button class="btn sky" data-a="cloud">☁️ Wczytaj z chmury</button>
    </div>
    <p class="footer-note">Gra dla zabawy — monety są wirtualne i nic nie są warte poza kasynem Prezesa.</p>
  </div>`;
  const gc = el.querySelector('.gato');
  const dc = [...el.querySelectorAll('[data-d]')];
  let f = 0;
  const draw = () => {
    f++;
    drawGato({ frame: f, blink: f % 13 === 0 }).render(gc);
    dc.forEach((c, i) => drawDealer(c.dataset.d, { frame: f + i, blink: (f + i * 5) % 17 === 0, mood: i ? 'smug' : 'wink' }).render(c));
  };
  draw();
  router.every(400, draw);

  el.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    sfx.click();
    if (a === 'cont') { setData(save); startGame(); }
    if (a === 'new') {
      if (has && !(await confirmBox('Nowa gra?', 'Masz już zapis na tym komputerze. Nowa gra go nadpisze (chyba że zapisałeś go w chmurze).', 'Zaczynam od nowa'))) return;
      router.go('creator', { mode: 'new' });
    }
    if (a === 'cloud') router.go('account', { fromTitle: true });
  });
}
