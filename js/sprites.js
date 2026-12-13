// Postacie: krupierki, gracz, Prezes Gato + małe ikony.
import { Pix, shade, mix } from './pixel.js';

const INK = '#120a18';

/* ====================== KRUPIERKI ====================== */
export const DEALERS = {
  raven: {
    id: 'raven', name: 'Raven', game: 'Blackjack', theme: 'ruby', cls: '',
    style: 'alternatywka, gotka, słodka',
    fur: '#ebe5ef', inner: '#c98aa8', hair: '#2a2233', hairHi: '#b06cff',
    eyes: '#ff4f7a', lips: '#5a1a4a', blush: '#f0a0bc',
    dress: '#2a2030', dressHi: '#5a4a6a', neck: 'sweet', hairStyle: 'hime', earColor: null,
    lines: {
      greet: ['Hej... siadaj. Nie bój się, gryzę tylko na życzenie~', 'Ciemność, świeczki i blackjack. Idealny wieczór, nie?', 'Mrrr... postaw coś. Lubię, jak ktoś ryzykuje.'],
      win: ['Tsk... no dobra, wygrałeś. Ale ładnie ci to wyszło.', 'Masz szczęście jak czarny kot. Czyli dużo.', 'Okej, okej... zasłużyłeś. Uśmiechnę się. Raz.'],
      lose: ['Twoje monetki trafiają do mojej szkatułki~', 'Smutno ci? Przytulę... po następnym rozdaniu.', 'Kasyno zawsze wygrywa. Ja też.'],
      bj: ['Blackjack?! ...Dobra, to było naprawdę słodkie.', 'Oczko! Aż mi się serduszko zatrzymało.'],
      bust: ['Fura~ Za dużo, kotku. Jak zawsze.', 'Przesadziłeś. Uroczo, ale przesadziłeś.'],
      push: ['Remis. Ani dobrze, ani źle. Jak poniedziałek.', 'Po równo. Nudy... ale słodkie nudy.'],
      dealerBust: ['Ups... przesadziłam. Bierz, zanim się rozmyślę.', 'Fura u mnie?! Nie patrz tak, rumienię się.'],
    },
  },
  violet: {
    id: 'violet', name: 'Violet', game: 'Texas Hold’em', theme: 'violet', cls: 'violet',
    style: 'elegancka, słodka',
    fur: '#7a6e90', inner: '#e8a0c8', hair: '#e4d2ff', hairHi: '#ffffff',
    eyes: '#ffcc33', lips: '#c0408a', blush: '#e89ac0',
    dress: '#6b2bd1', dressHi: '#a77bff', gloves: '#f4ecff', neck: 'vee', hairStyle: 'long', earColor: null,
    lines: {
      greet: ['Dobry wieczór, kochanie. Zagramy partyjkę?', 'Poker to gra cierpliwych. A ja mam dla ciebie dużo cierpliwości~', 'Usiądź wygodnie. Herbatki? Kart?'],
      win: ['Och, brawo! Pięknie zagrane, kochanie.', 'Masz wspaniałe oko. Jestem pod wrażeniem.', 'Ta runda jest twoja. Zasłużenie~'],
      lose: ['Wybacz, kochanie... tym razem karty były po mojej stronie.', 'Twoje monety pięknie lśnią w mojej łapce~', 'Przegrałeś z klasą. To się ceni.'],
      fold: ['Pasujesz? Rozsądnie, kochanie.', 'Elegancki odwrót. Doceniam.'],
      big: ['Mój Boże... co za układ! Aż zabrakło mi tchu.', 'Takie karty widuje się raz na dziewięć żyć~'],
      draw: ['Podbijasz czy czekasz, kochanie?', 'Spójrz na swoje karty... i na moje oczy~'],
      raise: ['Odważnie! Lubię zdecydowanych.', 'Podbijasz? Mrrr, robi się gorąco.'],
      check: ['Czekasz? Cierpliwość to cnota~', 'Spokojnie... zobaczmy, co przyniesie stół.'],
    },
  },
  roxy: {
    id: 'roxy', name: 'Roxy', game: 'Ride the Bus', theme: 'pink', cls: 'pink',
    style: 'słodka, cukierkowa',
    fur: '#fff0f2', inner: '#ff9fc4', hair: '#ff8fc8', hairHi: '#ffe0f0',
    eyes: '#4fd8e8', lips: '#ff4f9a', blush: '#ffa0c0',
    dress: '#ff6fb8', dressHi: '#ffb8de', neck: 'corset', hairStyle: 'twin', earColor: null,
    lines: {
      greet: ['Hejka, słodziaku! Wsiadasz do cukierkowego autobusu?~', 'Roxy kocha jeździć autobusem! Bilecik kosztuje tyle, ile postawisz!', 'Cztery przystanki do fortuny! Lizaka na drogę?'],
      win: ['Jeeej! Słodko! Jedziemy dalej?', 'Dobrze zgadłeś! Następny przystanek!~', 'Wow, masz nosa jak do cukierków!'],
      lose: ['Ups! Wysiadka, słodziaku~', 'Ojej, autobus odjechał bez ciebie... Nie płacz!', 'Następnym razem! Trzymam pazurki!'],
      cash: ['Mądry kotek! Zgarnia i wysiada~', 'Bezpiecznie! Masz tu cukierka za rozsądek!'],
      full: ['CAŁY AUTOBUS! Jesteś słodką legendą!!', 'Do pętli i z powrotem! Aaa, niesamowite!'],
    },
  },
};

const M = x => 63 - x; // lustro dla szerokości 64

/** Krupierka 64x80. opts: frame (0..3), blink, mood: neutral|happy|smug|sad|wow|wink */
export function drawDealer(id, { frame = 0, blink = false, mood = 'neutral' } = {}) {
  const D = DEALERS[id];
  const p = new Pix(64, 80);
  const fur = D.fur, furS = shade(fur, -0.16), furH = shade(fur, 0.25);
  const hair = D.hair, hairS = shade(hair, -0.3), hairD = shade(hair, -0.45);
  const dress = D.dress, dressS = shade(dress, -0.35), dressD = shade(dress, -0.55);
  const sway = [0, 1, 2, 1][frame % 4];

  // --- ogon (za postacią)
  const tailPts = [[47, 79], [52, 74], [56, 68], [58 + sway * 0.5, 61], [59 + sway, 54], [58 + sway, 48], [55 + sway, 44]];
  p.tube(tailPts, 3, 2.4, t => (t > 0.85 ? furH : fur));

  // --- włosy z tyłu
  if (D.hairStyle === 'long') {
    p.ell(32, 23, 16.5, 15, hair).rect(15, 23, 34, 38, hair).ell(32, 60, 17, 7, hair);
    [19, 25, 38, 44].forEach(x => p.vl(x, 32, 30, hairS));
  } else if (D.hairStyle === 'bob') {
    p.ell(32, 22, 16.5, 14, hair).rect(15, 22, 34, 14, hair).ell(18, 35, 5, 4, hair).ell(46, 35, 5, 4, hair);
    p.vl(17, 26, 9, hairS).vl(46, 26, 9, hairS);
  } else if (D.hairStyle === 'hime') { // długie proste z farbowanymi pasmami
    p.ell(32, 23, 16.5, 15, hair).rect(15, 23, 34, 40, hair).rect(15, 60, 34, 4, hair);
    [19, 25, 38, 44].forEach(x => p.vl(x, 32, 31, hairS));
    p.vl(17, 30, 33, D.hairHi).vl(46, 30, 33, D.hairHi);
  } else { // dwa kucyki (twintails)
    p.ell(32, 21, 15.5, 13, hair);
    const sw = sway * 0.5;
    for (const sd of [-1, 1]) {
      const X = x => sd < 0 ? x : 64 - x;
      p.ell(X(12), 13, 5, 4.5, hair).ell(X(9 - sw), 25, 5.5, 9, hair).ell(X(10 - sw), 38, 4.5, 8, hair).ell(X(12 - sw), 46, 3, 3.5, hair);
      p.vl(X(9 - sw), 20, 22, hairS).vl(X(11 - sw), 30, 14, D.hairHi);
    }
  }

  // --- ręce
  const armC = fur;
  p.ell(15, 48, 5.5, 5, armC).rect(10, 48, 8, 32, armC);
  p.ell(49, 48, 5.5, 5, armC).rect(46, 48, 8, 32, armC);
  p.vl(17, 52, 28, furS).vl(46, 52, 28, furS);
  if (D.gloves) { p.rect(10, 60, 8, 20, D.gloves).rect(46, 60, 8, 20, D.gloves); p.hl(10, 60, 8, shade(D.gloves, 0.3)).hl(46, 60, 8, shade(D.gloves, 0.3)); }
  else { p.hl(10, 66, 8, '#ffc93c').hl(46, 66, 8, '#ffc93c'); } // bransoletki

  // --- szyja, ramiona, dekolt
  p.rect(28, 27, 8, 16, fur);
  p.hl(28, 31, 8, furS).hl(29, 32, 6, furS);
  p.ell(32, 47.5, 17, 7, fur).rect(18, 42, 28, 12, fur);
  p.dots([23, 45, 24, 46, 25, 46, M(23), 45, M(24), 46, M(25), 46], furS); // obojczyki
  // biust (skóra)
  p.ell(25.5, 54, 8.6, 7.6, fur).ell(38.5, 54, 8.6, 7.6, fur);
  p.vl(31, 48, 4, furS).px(32, 51, furS);

  // --- sukienka (dekolt zależny od stylu)
  const cx = 31.5;
  const nl = D.neck === 'vee'
    ? x => 47 + Math.max(0, 7 - Math.abs(x - cx) * 0.9) | 0
    : D.neck === 'corset'
      ? x => 50 + (Math.abs(x - cx) < 1.6 ? 2 : 0)
      : x => 50 + (Math.abs(x - cx) < 1.6 ? 3 : Math.abs(x - cx) < 3 ? 1 : 0);
  p.clipTo((x, y) => y >= nl(x), () => {
    p.ell(25.5, 54, 8.6, 7.6, dress).ell(38.5, 54, 8.6, 7.6, dress);
    p.rect(18, 48, 28, 14, dress).rect(20, 60, 24, 20, dress);
    p.ell(23.5, 51.5, 3.2, 1.6, D.dressHi).ell(36.5, 51.5, 3.2, 1.6, D.dressHi);
  });
  // cienie pod biustem / talia
  for (let x = 19; x <= 44; x++) {
    const dx = x < 32 ? x - 25.5 : x - 38.5;
    const y = 61 + Math.round(Math.sqrt(Math.max(0, 1 - (dx / 8.6) ** 2)) * 0.3);
    if (x !== 31 && x !== 32) p.px(x, y, dressS);
  }
  p.vl(31, 56, 5, dressS).vl(32, 57, 4, dressS);
  p.vl(20, 62, 18, dressS).vl(43, 62, 18, dressS).vl(21, 66, 14, dressD).vl(42, 66, 14, dressD);
  if (D.neck === 'vee') { // ramiączka halter
    p.line(23, 48, 29, 37, dress).line(24, 48, 30, 37, dress);
    p.line(M(23), 48, M(29), 37, dress).line(M(24), 48, M(30), 37, dress);
    p.ell(31.5, 46.5, 1.6, 1.6, '#ffcc33').dots([27, 41, 28, 42, 29, 43, 30, 44, 36, 41, 35, 42, 34, 43, 33, 44], '#ffcc33');
  }
  if (D.neck === 'corset') { // falbanka, bufki, kokarda
    for (let x = 17; x <= 46; x++) p.px(x, nl(x) - 1, (x % 2) ? '#ffffff' : '#e8f4ee');
    p.ell(14, 47, 5.5, 4.5, '#ffffff').ell(M(14), 47, 5.5, 4.5, '#ffffff');
    p.dots([12, 46, 15, 45, M(12), 46, M(15), 45], '#d8e8e0');
    for (let y = 63; y < 80; y += 3) p.hl(30, y, 4, '#ffffff'); // sznurowanie
    p.vl(30, 62, 18, dressD).vl(33, 62, 18, dressD);
  }
  if (D.neck === 'sweet') { // pasek i plakietka
    p.hl(20, 63, 24, dressD).hl(20, 64, 24, '#1b1020');
    p.rect(30, 63, 4, 2, '#ffc93c');
    p.rect(37, 67, 5, 3, '#ffc93c').hl(38, 68, 3, '#9a5a00');
  }

  // --- głowa
  p.ell(32, 20, 11.6, 10.6, fur);
  p.tri(21, 23, 18.5, 29.5, 25, 28, fur).tri(M(21) + 1, 23, M(18.5) + 1, 29.5, M(25) + 1, 28, fur); // puszyste policzki
  if (D.points) p.ell(32, 25.5, 5, 3.6, mix(fur, D.points, 0.45));

  // --- uszy
  const earC = D.earColor || fur;
  const tw = frame === 3 ? 1 : 0;
  p.tri(19, 15, 21 - tw, 1 + tw, 30, 9, earC).tri(45, 15, 43, 1, 34, 9, earC);
  p.tri(21.5, 12.5, 22 - tw, 4.5 + tw, 27.5, 9.5, D.inner).tri(42.5, 12.5, 42, 4.5, 36.5, 9.5, D.inner);

  // --- grzywka i pasma
  p.ell(32, 12, 12.6, 6, hair);
  const bangs = D.hairStyle === 'hime' ? Array(22).fill(5) : [4, 5, 6, 6, 5, 4, 6, 7, 7, 6, 4, 4, 6, 7, 7, 6, 4, 5, 6, 6, 5, 4];
  bangs.forEach((l, i) => p.vl(21 + i, 13, l, hair));
  p.dots([23, 17, 27, 18, 33, 19, 38, 18], hairS);
  if (D.hairStyle === 'long') { p.rect(18, 12, 4, 34, hair).rect(42, 12, 4, 34, hair).vl(19, 20, 24, hairS).vl(44, 20, 24, hairS); }
  else if (D.hairStyle === 'bob') { p.rect(18, 12, 4, 20, hair).rect(42, 12, 4, 20, hair).ell(20, 31, 3, 2, hair).ell(44, 31, 3, 2, hair); }
  else if (D.hairStyle === 'hime') { p.rect(18, 12, 4, 36, hair).rect(42, 12, 4, 36, hair).vl(20, 14, 32, D.hairHi).vl(43, 14, 32, D.hairHi); }
  else { p.rect(19, 12, 3, 14, hair).rect(42, 12, 3, 14, hair); }
  for (let x = 25; x <= 38; x++) p.px(x, 8 + (Math.abs(x - 31.5) > 4.5 ? 1 : 0), D.hairHi); // połysk

  // --- twarz
  const eye = (side, closed) => {
    const X = x => side < 0 ? x : M(x);
    const ey = 19;
    if (closed === 'line') { for (let x = 23; x <= 28; x++) p.px(X(x), ey + 2 + (x === 23 || x === 28 ? -1 : 0), INK); return; }
    if (closed === 'happy') { p.dots([X(24), ey + 2, X(25), ey + 1, X(26), ey + 1, X(27), ey + 2], INK); return; }
    p.rect(X(24) - (side < 0 ? 0 : 3), ey + 1, 4, 3, D.eyes);
    p.hl(X(24) - (side < 0 ? 0 : 3), ey + 1, 4, shade(D.eyes, -0.4));
    p.vl(X(26), ey + 1, 3, INK);
    p.px(X(25), ey + 2, '#ffffff');
    p.hl(X(23) - (side < 0 ? 0 : 5), ey, 6, INK);
    p.px(X(22), ey - 1, INK).px(X(23), ey - 1, INK); // skrzydełko kreski
    p.px(X(28), ey + 4, shade(fur, -0.3));
  };
  const closedL = blink ? 'line' : mood === 'happy' ? 'happy' : null;
  const closedR = blink ? 'line' : mood === 'happy' ? 'happy' : mood === 'wink' ? 'happy' : null;
  eye(-1, closedL); eye(1, closedR);
  if (mood === 'smug') { p.hl(23, 18, 6, INK); p.hl(35, 18, 6, INK); }
  p.dots([23, 24, 24, 24, 25, 25, M(23), 24, M(24), 24, M(25), 25], D.blush);
  p.px(31, 24, shade(D.inner, -0.25)).px(32, 24, shade(D.inner, -0.25));
  const lip = D.lips, lipD = shade(lip, -0.4);
  if (mood === 'happy' || mood === 'wink') { p.hl(29, 26, 6, lipD).rect(30, 27, 4, 2, '#5a0a20').hl(31, 28, 2, '#ff8fa3').px(29, 26, lip).px(34, 26, lip); }
  else if (mood === 'wow') { p.rect(31, 26, 2, 3, '#5a0a20').ring(31.9, 27.5, 2, 2, lip, 0.5); }
  else if (mood === 'sad') { p.hl(30, 27, 4, lip).px(29, 28, lipD).px(34, 28, lipD); }
  else if (mood === 'smug') { p.hl(30, 27, 3, lip).px(33, 26, lipD).px(34, 25, lipD); }
  else { p.px(29, 26, lipD).hl(30, 27, 4, lip).px(34, 26, lipD).hl(31, 28, 2, shade(lip, 0.25)); }

  // --- dodatki
  if (id === 'raven') {
    p.rect(27, 35, 10, 3, '#120a18').dots([28, 38, 31, 38, 33, 38, 36, 38], '#d8d8e8'); // choker z ćwiekami
    p.ell(32, 39.5, 1.6, 1.6, '#b06cff');
    for (let x = 17; x <= 46; x++) if (x % 2) p.px(x, nl(x) - 1, '#5a4a6a'); // koronka
    p.sprite(['X...X', 'XX.XX', 'XXXXX', '.X.X.'], 38, 5, { X: '#120a18' }).px(40, 6, '#ff4f7a'); // nietoperz we włosach
    p.ring(19.5, 31.5, 1.6, 2, '#d8d8e8', 0.3).ring(M(19.5) + 1, 31.5, 1.6, 2, '#d8d8e8', 0.3);
    for (let y = 61; y < 80; y += 2) for (let x = 10 + (y % 4 ? 1 : 0); x < 18; x += 2) { p.px(x, y, '#3a3044'); p.px(x + 36, y, '#3a3044'); } // kabaretki
  }
  if (id === 'violet') {
    p.ell(42, 8, 3, 3, '#3a1670').ell(42, 8, 1.6, 1.6, '#a866ff').px(41, 7, '#e0c8ff');
    p.ell(39, 10, 1.6, 1.6, '#2a8a5a');
    p.dots([20, 30, 20, 31, M(20), 30, M(20), 31], '#ffffff'); // perłowe kolczyki
  }
  if (id === 'roxy') {
    for (const sd of [-1, 1]) { // kokardy na kucykach
      const X = x => sd < 0 ? x : 64 - x;
      p.tri(X(8), 8, X(13), 11, X(8), 14, '#ff3f9a').tri(X(18), 8, X(13), 11, X(18), 14, '#ff3f9a').rect(X(13) - 1, 10, 2, 2, '#ffffff');
    }
    p.sprite(['.X.X.', 'XXXXX', '.XXX.', '..X..'], 36, 9, { X: '#ff3f6c' }).px(37, 9, '#ffd0e0'); // spinka-serduszko
    p.tri(26, 36, 31, 38.5, 26, 41, '#ff3f9a').tri(38, 36, 33, 38.5, 38, 41, '#ff3f9a').rect(31, 37, 2, 3, '#ffffff');
    p.dots([22, 66, 25, 70, 38, 68, 41, 73, 28, 75, 35, 77], '#ffffff'); // kropki na sukience
    p.dots([10, 66, 11, 66, 12, 66, 13, 66, 50, 66, 51, 66, 52, 66, 53, 66], '#4fd8e8');
  }

  p.outline(INK);
  return p;
}

/* ====================== GRACZ ====================== */
export const AV = {
  fur: [['Rudy', '#f08a3c'], ['Czarny', '#2e2838'], ['Biały', '#f4f0ea'], ['Szary', '#8d8a9a'], ['Kremowy', '#ecd3a8'], ['Czekoladowy', '#7a4b33'], ['Niebieski', '#6f7fa8'], ['Liliowy', '#b9a3c9']],
  pattern: ['Jednolity', 'Pręgi', 'Łaty', 'Skarpetki', 'Syjamski'],
  eyes: [['Zielone', '#3ddc84'], ['Żółte', '#ffd23f'], ['Niebieskie', '#4fb3ff'], ['Bursztynowe', '#ff9f1c'], ['Fioletowe', '#b26bff'], ['Czerwone', '#ff3f6c'], ['Różne', 'hetero']],
  outfit: ['Garnitur', 'Smoking', 'Hawajska', 'Bluza', 'Sukienka', 'Dres', 'Skórzana kurtka'],
  color: [['Bordo', '#a3123a'], ['Granat', '#1f3a8a'], ['Czerń', '#24202c'], ['Biel', '#ece8f0'], ['Złoto', '#d9a520'], ['Szmaragd', '#14a37a'], ['Fiolet', '#6b2bd1'], ['Róż', '#ff6fae'], ['Pomarańcz', '#ff8a1c'], ['Błękit', '#3aa0e8']],
  hat: ['Brak', 'Fedora', 'Cylinder', 'Korona', 'Czapka z daszkiem', 'Kokarda', 'Kowbojski'],
  acc: ['Brak', 'Okulary', 'Monokl', 'Złoty łańcuch', 'Muszka', 'Kolczyk', 'Wykałaczka'],
};
export function randomLook() {
  const r = a => Math.floor(Math.random() * a.length);
  return { fur: r(AV.fur), pattern: r(AV.pattern), eyes: r(AV.eyes), outfit: r(AV.outfit), color: r(AV.color), hat: r(AV.hat), acc: r(AV.acc) };
}

/** Gracz 32x44 (chibi kot) */
export function drawPlayer(look, { frame = 0, blink = false } = {}) {
  const p = new Pix(32, 44);
  p.oy = 4;
  const fur = AV.fur[look.fur][1], furS = shade(fur, -0.22), furH = shade(fur, 0.3);
  const dark = shade(fur, -0.55);
  const col = AV.color[look.color][1], colS = shade(col, -0.35), colH = shade(col, 0.3);
  const white = '#f8f4ee';
  const pat = look.pattern;
  const pawC = pat === 3 ? white : pat === 4 ? dark : fur;
  const isLight = (parseInt(fur.slice(1, 3), 16) + parseInt(fur.slice(3, 5), 16)) > 330;
  const sway = [0, 1, 0, -1][frame % 4];

  // ogon
  p.tube([[21, 33], [24, 31.5], [26, 29], [27 + sway * 0.4, 26], [27 + sway, 23], [26 + sway, 20.5]], 1.8, 1.6,
    t => pat === 4 && t > 0.5 ? dark : pat === 1 && Math.floor(t * 6) % 2 ? furS : fur);

  // nogi
  const dress = look.outfit === 4;
  const legC = dress ? fur : look.outfit === 5 ? col : look.outfit === 2 ? '#e8d6a8' : '#24202c';
  p.rect(11, 31, 4, 6, legC).rect(17, 31, 4, 6, legC);
  p.rect(10, 36, 5, 2, dress ? col : look.outfit === 5 ? white : '#141018').rect(17, 36, 5, 2, dress ? col : look.outfit === 5 ? white : '#141018');
  if (pat === 3 || pat === 4) { p.rect(11, 34, 4, 2, pawC).rect(17, 34, 4, 2, pawC); }

  // tułów
  const top = look.outfit === 1 ? '#1d1a26' : look.outfit === 6 ? '#2a2026' : col;
  const topS = shade(top, -0.35);
  p.ell(16, 22.5, 7, 3, top).rect(10, 22, 12, 10, top);
  if (dress) p.poly([9, 26, 23, 26, 25, 34, 7, 34], col).hl(7, 33, 19, colS);
  // ręce
  p.rect(7, 22, 3, 8, top).rect(22, 22, 3, 8, top).vl(9, 23, 7, topS).vl(22, 23, 7, topS);
  p.ell(8.5, 30.5, 2, 1.7, pawC).ell(23.5, 30.5, 2, 1.7, pawC);

  // detale stroju
  switch (look.outfit) {
    case 0: // garnitur
      p.tri(13, 21, 19, 21, 16, 27, white).rect(15, 22, 2, 7, '#ffc93c').px(15, 22, '#9a5a00');
      p.line(13, 21, 15, 27, topS).line(18, 21, 16, 27, topS).px(14, 29, colH);
      break;
    case 1: // smoking
      p.tri(13, 21, 19, 21, 16, 28, white).tri(13, 21, 16, 22.5, 13, 24, col).tri(19, 21, 16, 22.5, 19, 24, col).px(16, 22, colS);
      p.rect(10, 28, 12, 2, col).dots([16, 25, 16, 27], '#24202c');
      break;
    case 2: // hawajska
      p.tri(13, 21, 19, 21, 16, 25, fur);
      [[11, 24], [19, 23], [14, 28], [20, 29], [12, 31], [17, 26], [8, 25], [23, 26]].forEach(([x, y]) => p.px(x, y, '#fff3a0').px(x + 1, y, '#ff6fae'));
      break;
    case 3: // bluza
      p.ell(16, 21.5, 5, 2, topS).rect(12, 27, 8, 3, topS).hl(12, 27, 8, colH).dots([14, 23, 14, 24, 18, 23, 18, 24], white);
      break;
    case 4: // sukienka
      p.hl(10, 22, 12, colH).dots([12, 27, 16, 29, 20, 27, 14, 31, 18, 31], colH);
      break;
    case 5: // dres
      p.vl(16, 22, 10, '#ffffff').vl(7, 23, 7, white).vl(24, 23, 7, white).vl(12, 31, 5, white).vl(20, 31, 5, white);
      break;
    case 6: // skórzana kurtka
      p.tri(13, 21, 19, 21, 16, 26, col).line(13, 21, 14, 30, '#4a3a44').line(18, 21, 18, 30, '#4a3a44').dots([11, 24, 20, 24], '#c0c0c8');
      break;
  }

  // głowa
  p.ell(16, 13, 9.2, 8.2, fur);
  p.tri(7.5, 14, 5.5, 18, 10, 18, fur).tri(24.5, 14, 26.5, 18, 22, 18, fur);
  const earC = pat === 4 ? dark : fur;
  p.tri(7, 9, 8, 0, 14, 5, earC).tri(25, 9, 24, 0, 18, 5, earC);
  p.tri(8.5, 7, 9, 2.5, 12.5, 5.2, '#ff9fb0').tri(23.5, 7, 23, 2.5, 19.5, 5.2, '#ff9fb0');

  // wzory futra
  p.onTop(() => {
    if (pat === 1) { p.vl(16, 6, 3, furS).vl(13, 7, 2, furS).vl(19, 7, 2, furS).hl(7, 13, 2, furS).hl(7, 15, 2, furS).hl(24, 13, 2, furS).hl(24, 15, 2, furS); }
    if (pat === 2) { const pc = isLight ? '#e8882a' : '#f4f0ea'; p.ell(11, 9, 4.5, 4.5, pc); p.ell(22, 17, 3, 2.5, isLight ? '#2e2838' : '#e8882a'); }
    if (pat === 3) p.ell(16, 16.5, 4, 2.6, white);
    if (pat === 4) p.ell(16, 15, 5, 4, dark);
  });

  // oczy
  const eyeL = look.eyes === 6 ? '#3ddc84' : AV.eyes[look.eyes][1];
  const eyeR = look.eyes === 6 ? '#4fb3ff' : AV.eyes[look.eyes][1];
  if (blink) { p.hl(10, 13, 4, INK).hl(18, 13, 4, INK); }
  else {
    p.rect(10, 11, 4, 4, eyeL).rect(18, 11, 4, 4, eyeR);
    p.hl(10, 11, 4, shade(eyeL, -0.4)).hl(18, 11, 4, shade(eyeR, -0.4));
    p.vl(12, 12, 3, INK).vl(19, 12, 3, INK);
    p.px(11, 12, '#ffffff').px(20, 12, '#ffffff');
    p.hl(10, 10, 4, INK).hl(18, 10, 4, INK).px(9, 10, INK).px(22, 10, INK);
  }
  const noseC = pat === 4 ? '#3a2228' : '#ff7a96';
  p.px(15, 16, noseC).px(16, 16, noseC);
  p.dots([15, 17, 16, 17, 14, 18, 17, 18], pat === 4 || !isLight ? furH : INK);
  p.dots([8, 16, 9, 16, 22, 16, 23, 16], '#ff9aa8');

  // nakrycie głowy
  const hc = look.color, hatCol = AV.color[hc][1];
  switch (look.hat) {
    case 1: p.ell(16, 5, 7, 3.5, '#3a2a2a').rect(4, 5, 24, 2, '#2a1e1e').hl(9, 4, 14, hatCol); break;
    case 2: p.rect(10, -4, 12, 9, '#16121e').rect(6, 4, 20, 2, '#16121e').hl(10, 2, 12, hatCol).hl(10, -3, 12, '#2e2838'); break;
    case 3: p.rect(10, 1, 12, 4, '#ffc93c').dots([10, 0, 10, -1, 13, 0, 15, 0, 16, 0, 15, -1, 16, -1, 18, 0, 21, 0, 21, -1], '#ffc93c').hl(10, 4, 12, '#c8901c').px(15, 2, '#ff3f6c').px(16, 2, '#ff3f6c').dots([12, 2, 19, 2], '#3fb6ff'); break;
    case 4: p.clipTo((x, y) => y <= 6, () => p.ell(16, 6, 8.5, 5, hatCol)).rect(16, 5, 11, 2, shade(hatCol, -0.35)).px(16, 1, colH); break;
    case 5: p.tri(19, 3, 23, 0, 23, 6, hatCol).tri(27, 3, 23, 0, 23, 6, hatCol).rect(22, 2, 2, 2, colS); break;
    case 6: p.ell(16, 4, 6, 3.5, '#8a5a2a').rect(3, 5, 26, 2, '#6a4220').px(3, 4, '#6a4220').px(28, 4, '#6a4220').hl(10, 5, 12, '#3a2210'); break;
  }
  // dodatki
  switch (look.acc) {
    case 1: p.rect(9, 11, 6, 4, '#16121e').rect(17, 11, 6, 4, '#16121e').hl(15, 12, 2, '#16121e').px(10, 12, '#6a6a8a').px(18, 12, '#6a6a8a'); break;
    case 2: p.ring(19.5, 13, 3.2, 3.2, '#ffc93c', 0.55).vl(22, 16, 5, '#ffc93c'); break;
    case 3: p.dots([11, 22, 12, 23, 13, 24, 14, 25, 15, 25, 16, 25, 17, 25, 18, 24, 19, 23, 20, 22], '#ffc93c').rect(15, 25, 2, 3, '#ffc93c').px(15, 26, '#9a5a00'); break;
    case 4: p.tri(12, 19.5, 16, 21, 12, 23, hatCol).tri(20, 19.5, 16, 21, 20, 23, hatCol).rect(15, 20, 2, 2, colS); break;
    case 5: p.px(24, 8, '#ffc93c').px(24, 9, '#ffc93c').px(25, 9, '#ffe48a'); break;
    case 6: p.line(17, 18, 22, 17, '#e8c890'); break;
  }
  p.outline(INK);
  return p;
}

/* ====================== PREZES GATO ====================== */
export function drawGato({ frame = 0, blink = false } = {}) {
  const p = new Pix(56, 68);
  p.oy = 4;
  const fur = '#9a96a6', furS = '#77738a', light = '#d4d0dc', suit = '#1c1a2a', suitH = '#2e2a44';
  // ogon
  p.tube([[42, 58], [48, 55], [51, 51], [52, 46], [51 + (frame % 2), 40]], 3, 2.5, t => Math.floor(t * 5) % 2 ? furS : fur);
  // tułów
  p.ell(28, 50, 18, 14, suit).rect(10, 50, 36, 14, suit);
  p.tri(21, 34, 35, 34, 28, 52, '#f2eee6').rect(27, 37, 3, 12, '#b0122e').tri(26, 48, 31, 48, 28.5, 51, '#b0122e');
  p.line(21, 34, 26, 52, suitH).line(35, 34, 30, 52, suitH);
  // złoty łańcuch
  for (let i = 0; i <= 14; i++) { const t = i / 14; p.px(17 + t * 22, 40 + Math.sin(t * Math.PI) * 9, i % 2 ? '#ffc93c' : '#c8901c'); }
  p.ell(28, 52, 3, 3, '#ffc93c').rect(27, 51, 2, 2, '#9a5a00');
  // łapy
  p.ell(10, 52, 5, 8, suit).ell(46, 52, 5, 8, suit);
  p.ell(10, 59, 4, 3, fur).ell(46, 59, 4, 3, fur);
  p.ell(46, 57, 3, 3, '#ffc93c').px(45, 56, '#fff3a0'); // moneta w łapie
  // głowa
  p.ell(28, 24, 14.5, 12, fur);
  p.tri(15, 18, 16, 4, 25, 13, fur).tri(41, 18, 40, 4, 31, 13, fur);
  p.tri(17, 15, 17.5, 8, 22.5, 13, '#d88a9e').tri(39, 15, 38.5, 8, 33.5, 13, '#d88a9e');
  p.ell(21, 30, 6.5, 4, light).ell(35, 30, 6.5, 4, light);
  p.vl(28, 13, 4, furS).vl(24, 14, 3, furS).vl(32, 14, 3, furS).hl(14, 24, 3, furS).hl(39, 24, 3, furS);
  // oczy (znudzone, pewne siebie)
  if (blink) { p.hl(19, 24, 6, INK).hl(31, 24, 6, INK); }
  else {
    p.rect(19, 23, 6, 3, '#ffd23f').rect(31, 23, 6, 3, '#ffd23f');
    p.vl(22, 23, 3, INK).vl(34, 23, 3, INK).hl(19, 22, 6, furS).hl(31, 22, 6, furS);
    p.hl(18, 22, 8, INK).hl(30, 22, 8, INK);
  }
  p.ring(34, 24.5, 4.5, 4.5, '#ffc93c', 0.6).line(38, 27, 41, 36, '#ffc93c');
  p.rect(26, 27, 4, 2, '#3a2228');
  p.dots([25, 31, 26, 32, 27, 32, 28, 31, 29, 32, 30, 32, 31, 31], INK);
  p.line(13, 29, 5, 27, light).line(13, 31, 5, 32, light).line(43, 29, 51, 27, light);
  // cygaro i dym
  p.rect(31, 31, 9, 2, '#8a4b2a').hl(31, 31, 9, '#a8653a').px(40, 31, '#ff6a1a').px(40, 32, '#ffb040');
  const sm = frame % 4;
  p.dots([41, 28 - sm, 42, 26 - sm, 41, 24 - sm, 43, 22 - sm], '#c8c4d4');
  // cylinder
  p.rect(18, -4, 20, 12, '#141220').rect(13, 7, 30, 3, '#141220').rect(18, 4, 20, 2, '#b0122e').hl(19, -3, 18, '#2e2a44');
  p.outline(INK);
  return p;
}
export const GATO_LINES = [
  'Witaj w moim kasynie. Rozgość się... i przegraj coś.',
  'Pamiętaj: dom zawsze wygrywa. Mój dom.',
  'Bank chętnie ci pożyczy. A ja chętnie to wygram.',
  'Któregoś dnia może i ty zostaniesz Prezesem... hah!',
  'Moje dziewczyny są najlepszymi krupierkami w mieście.',
  'Dług rośnie z każdą wizytą. Taki urok kapitalizmu, mrr.',
];

/* ====================== IKONY ====================== */
const SUIT_ROWS = {
  h: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...', '.......'],
  d: ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...', '.......'],
  s: ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '...X...', '..XXX..'],
  c: ['..XXX..', '..XXX..', 'XX.X.XX', 'XXXXXXX', 'XX.X.XX', '...X...', '..XXX..', '.......'],
};
const iconCache = {};
export function suitURL(s) {
  if (iconCache[s]) return iconCache[s];
  const p = new Pix(7, 8);
  p.sprite(SUIT_ROWS[s], 0, 0, { X: s === 'h' || s === 'd' ? '#d6283f' : '#1d1a2b' });
  return (iconCache[s] = p.url());
}
export function coinURL() {
  if (iconCache.coin) return iconCache.coin;
  const p = new Pix(10, 10);
  p.ell(5, 5, 5, 5, '#9a5a00').ell(5, 5, 4.2, 4.2, '#ffc93c').ell(5, 5, 2.8, 2.8, '#ffb020');
  p.vl(5, 3, 4, '#9a5a00').px(3, 2, '#fff3a0').px(2, 3, '#fff3a0');
  return (iconCache.coin = p.url());
}
export function pawURL() {
  if (iconCache.paw) return iconCache.paw;
  const p = new Pix(8, 8);
  p.sprite(['........', '.X.X....', '........', 'X.XX....', '.XXX....', '........', '....X.X.', '.......X'], 0, 0, { X: '#a32a4a' });
  return (iconCache.paw = p.url());
}
export function drawBus() {
  const p = new Pix(30, 18);
  p.rect(1, 2, 28, 12, '#ffd23f').rect(1, 2, 28, 2, '#ffb020').hl(1, 9, 28, '#e0284f');
  for (let x = 4; x < 26; x += 5) p.rect(x, 4, 4, 4, '#7ad0ff').px(x, 4, '#d8f2ff');
  p.rect(25, 4, 3, 9, '#2a6a8a').rect(1, 11, 28, 3, '#c88a10');
  p.ell(7, 15, 2.5, 2.5, '#1d1a2b').ell(23, 15, 2.5, 2.5, '#1d1a2b').px(7, 15, '#aaa').px(23, 15, '#aaa');
  p.px(29, 11, '#fff3a0').px(0, 11, '#ff3f6c');
  p.outline(INK);
  return p;
}
