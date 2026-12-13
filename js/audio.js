// Proste 8-bitowe dźwięki z WebAudio (bez plików).
let ctx = null;
let muted = localStorage.getItem('kpg_muted') === '1';

function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.08, { type = 'square', vol = 0.04, when = 0, slide = 0 } = {}) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur = 0.05, vol = 0.05, when = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  f.type = 'highpass'; f.frequency.value = 1800;
  s.buffer = buf; g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination);
  s.start(a.currentTime + when);
}

export const sfx = {
  click: () => tone(880, 0.04, { vol: 0.025 }),
  chip: () => { tone(1400, 0.03, { vol: 0.03, type: 'triangle' }); tone(1900, 0.03, { vol: 0.02, type: 'triangle', when: 0.03 }); },
  card: () => noise(0.06, 0.06),
  coin: () => { tone(988, 0.06, { vol: 0.035 }); tone(1319, 0.12, { vol: 0.035, when: 0.06 }); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, { vol: 0.04, when: i * 0.08 })),
  big: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, { vol: 0.045, when: i * 0.09 })),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.16, { vol: 0.04, type: 'sawtooth', when: i * 0.12 })),
  buy: () => { tone(660, 0.05, { vol: 0.03 }); tone(990, 0.1, { vol: 0.03, when: 0.05 }); },
  bad: () => tone(160, 0.25, { vol: 0.05, type: 'sawtooth', slide: -60 }),
  meow: () => tone(700, 0.25, { vol: 0.03, type: 'triangle', slide: 300 }),
  // syrena policyjna: naprzemienne wycie przez ~2,4 s
  siren: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 900, 0.4, { vol: 0.035, type: 'square', when: i * 0.4, slide: i % 2 ? 280 : -280 }); },
  alarm: () => { for (let i = 0; i < 4; i++) tone(440, 0.12, { vol: 0.045, type: 'sawtooth', when: i * 0.22 }); },
  gulp: () => { tone(220, 0.08, { vol: 0.04, type: 'triangle', slide: -80 }); tone(180, 0.1, { vol: 0.04, type: 'triangle', when: 0.12, slide: -60 }); tone(1200, 0.05, { vol: 0.02, when: 0.3 }); },
};
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; localStorage.setItem('kpg_muted', muted ? '1' : '0'); return muted; }
