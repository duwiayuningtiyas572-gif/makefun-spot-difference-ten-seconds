// Procedural WebAudio: no audio files, everything is synthesised. Correct
// causes chime on a rising pentatonic ladder as the streak grows; wrong
// guesses thud; hints shimmer; a finished room plays a small fanfare.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type, gain) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain || 0.16, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98];

export const sfx = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  select() { tone(740, 0, 0.09, 'triangle', 0.08); },
  correct(streak) {
    const base = LADDER[Math.min(streak, LADDER.length - 1)];
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.28, 'sine', 0.14);
    tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
  },
  wrongCause() { tone(196, 0, 0.22, 'square', 0.07); tone(147, 0.09, 0.3, 'square', 0.07); },
  wrongSpot() { tone(110, 0, 0.18, 'sine', 0.2); tone(82, 0.02, 0.24, 'sine', 0.16); },
  hint() { [880, 1108, 1318, 1760].forEach((f, i) => tone(f, i * 0.06, 0.3, 'sine', 0.07)); },
  witness() { tone(392, 0, 0.14, 'triangle', 0.1); tone(523, 0.1, 0.2, 'triangle', 0.1); },
  tick() { tone(1180, 0, 0.05, 'square', 0.035); },
  fanfare(stars) {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.15));
    if (stars >= 3) [1318, 1568, 2093].forEach((f, i) => tone(f, 0.55 + i * 0.11, 0.5, 'sine', 0.12));
  },
  fail() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.34, 'triangle', 0.12)); },
};
