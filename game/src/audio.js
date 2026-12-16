// Tiny synthesized sound effects and a soft music-box loop. No audio files.
let ctx = null, master = null, muted = false, musicTimer = null, step = 0;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.18, type = 'sine', vol = 0.22, when = 0, slide = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  found(combo = 1) { const base = 660 + Math.min(combo, 8) * 60;
    tone(base, 0.22, 'sine', 0.25); tone(base * 1.5, 0.3, 'sine', 0.2, 0.07); tone(base * 2, 0.36, 'triangle', 0.12, 0.14); },
  wrong() { tone(180, 0.22, 'square', 0.08, 0, -70); tone(120, 0.28, 'sine', 0.16, 0.02, -40); },
  hint() { tone(1180, 0.35, 'sine', 0.14); tone(1560, 0.4, 'sine', 0.1, 0.12); },
  click() { tone(520, 0.07, 'triangle', 0.12); },
  tick() { tone(980, 0.06, 'sine', 0.08); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'triangle', 0.2, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.18, i * 0.18)); },
  level() { [440, 587, 880].forEach((f, i) => tone(f, 0.35, 'triangle', 0.16, i * 0.1)); },
};
// Gentle pentatonic music-box arpeggio while playing.
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33,
               440, 523.25, 587.33, 659.25, 587.33, 523.25, 392, 440];
export function startMusic() {
  if (musicTimer || !ctx) return;
  musicTimer = setInterval(() => {
    if (!muted) tone(NOTES[step % NOTES.length], 0.9, 'sine', 0.045);
    step++;
  }, 420);
}
export function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
