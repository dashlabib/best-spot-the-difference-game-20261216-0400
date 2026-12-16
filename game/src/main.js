// Mirrorlight Atelier — a spot-the-difference campaign.
// Two near-identical pictures, a clock, a combo meter, three hints a level,
// and eight hunts across four hand-drawn scenes. Mouse or keyboard.
import { SCENES, LEVELS, pickDifferences } from './differences.js';
import { paintScene } from './scenes.js';
import { ensureAudio, setMuted, isMuted, sfx, startMusic, stopMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 800;
const PANELS = [{ x: 28, y: 168 }, { x: 652, y: 168 }];
const PW = 600, PH = 450;
const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const game = {
  screen: 'menu',           // menu | playing | paused | levelDone | gameOver | campaignDone
  levelIndex: 0,
  diffs: [], found: new Set(), foundAt: new Map(),
  timeLeft: 0, timeTotal: 0, score: 0, levelScore: 0,
  combo: 0, bestCombo: 0, mistakes: 0, hintsLeft: 3, hintsUsed: 0,
  message: '', messageUntil: 0, wrongMarks: [], particles: [],
  hintTarget: null, hintUntil: 0, shakeUntil: 0, lastTickSecond: -1,
  crosshair: { panel: 0, x: 300, y: 225, visible: false },
  unlocked: Number(localStorage.getItem('mirrorlight-unlocked') || 1),
  best: Number(localStorage.getItem('mirrorlight-best') || 0),
  stars: JSON.parse(localStorage.getItem('mirrorlight-stars') || '{}'),
  startedAt: 0,
};
let buttons = [];

function announce(text) { statusEl.textContent = text; }
function level() { return LEVELS[game.levelIndex]; }
function scene() { return SCENES[level().scene]; }
function remaining() { return game.diffs.length - game.found.size; }

function startLevel(index, keepScore = false) {
  game.levelIndex = index;
  const lv = level();
  game.diffs = pickDifferences(lv.scene, lv.count, index * 7 + 3);
  game.found = new Set(); game.foundAt = new Map();
  game.timeLeft = game.timeTotal = lv.time;
  game.levelScore = 0; game.combo = 0; game.mistakes = 0;
  game.hintsLeft = 3; game.hintsUsed = 0;
  game.wrongMarks = []; game.particles = []; game.hintTarget = null;
  game.lastTickSecond = -1; game.startedAt = performance.now();
  if (!keepScore) game.score = 0;
  game.screen = 'playing';
  game.message = `Find ${lv.count} differences`;
  game.messageUntil = performance.now() + 2600;
  announce(`${scene().name}. Find ${lv.count} differences. ${lv.time} seconds.`);
  ensureAudio(); startMusic(); sfx.level();
}

function finishLevel() {
  const timeBonus = Math.round(game.timeLeft) * 10;
  game.levelScore += timeBonus;
  game.score += game.levelScore;
  const flawless = game.mistakes === 0 && game.hintsUsed === 0;
  const stars = flawless && game.timeLeft > game.timeTotal * 0.35 ? 3
    : game.mistakes <= 2 ? 2 : 1;
  game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex] || 0, stars);
  game.unlocked = Math.min(LEVELS.length, Math.max(game.unlocked, game.levelIndex + 2));
  localStorage.setItem('mirrorlight-unlocked', String(game.unlocked));
  localStorage.setItem('mirrorlight-stars', JSON.stringify(game.stars));
  game.earnedStars = stars; game.timeBonus = timeBonus;
  game.screen = game.levelIndex === LEVELS.length - 1 ? 'campaignDone' : 'levelDone';
  if (game.screen === 'campaignDone' && game.score > game.best) {
    game.best = game.score; localStorage.setItem('mirrorlight-best', String(game.best));
  }
  stopMusic(); sfx.win();
  announce(`Level complete. ${stars} stars. Score ${game.score}.`);
}

function gameOver() {
  game.screen = 'gameOver'; stopMusic(); sfx.lose();
  announce(`Time up. ${remaining()} differences remained.`);
}

function markAt(panel, x, y) {
  if (game.screen !== 'playing') return;
  ensureAudio();
  const hit = game.diffs.find(d2 => !game.found.has(d2.id) &&
    Math.hypot(d2.x - x, d2.y - y) <= d2.r);
  const now = performance.now();
  if (hit) {
    game.found.add(hit.id); game.foundAt.set(hit.id, now);
    game.combo++; game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = 100 + (game.combo - 1) * 25;
    game.levelScore += points;
    game.message = `${hit.label}  +${points}${game.combo > 1 ? `  ·  combo ×${game.combo}` : ''}`;
    game.messageUntil = now + 2400;
    if (game.hintTarget === hit.id) game.hintTarget = null;
    for (const p of PANELS) burst(p.x + hit.x, p.y + hit.y);
    sfx.found(game.combo);
    announce(`Found: ${hit.label}. ${remaining()} remaining.`);
    if (remaining() === 0) setTimeout(finishLevel, 650);
  } else {
    const already = game.diffs.some(d2 => game.found.has(d2.id) &&
      Math.hypot(d2.x - x, d2.y - y) <= d2.r);
    if (already) { game.message = 'Already found that one'; game.messageUntil = now + 1400; return; }
    game.mistakes++; game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongMarks.push({ panel, x, y, at: now });
    game.shakeUntil = now + 320;
    game.message = 'Not a difference  ·  −5 seconds';
    game.messageUntil = now + 2000;
    sfx.wrong();
    announce(`Wrong. Minus five seconds. ${remaining()} remaining.`);
    if (game.timeLeft <= 0) gameOver();
  }
}

function useHint() {
  if (game.screen !== 'playing' || game.hintsLeft <= 0) return;
  const open = game.diffs.filter(d2 => !game.found.has(d2.id));
  if (!open.length) return;
  ensureAudio();
  game.hintsLeft--; game.hintsUsed++;
  game.levelScore = Math.max(0, game.levelScore - 150);
  game.combo = 0;
  game.hintTarget = open[Math.floor(Math.random() * open.length)].id;
  game.hintUntil = performance.now() + 3000;
  game.message = 'Hint used  ·  −150 points — watch the ring';
  game.messageUntil = performance.now() + 2400;
  sfx.hint();
  announce('Hint shown. Minus 150 points.');
}

function burst(x, y) {
  const cols = ['#ffd166', '#ef476f', '#2a9d8f', '#f7f0dd', '#7b5ea7'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    game.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 1, col: cols[i % cols.length], r: 2 + Math.random() * 3.4 });
  }
}

/* ---------------- drawing helpers ---------------- */
function rr(x, y, w, h, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function text(str, x, y, size, col = '#f7f0dd', align = 'left', weight = 600) {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}
function button(id, x, y, w, h, label, opts = {}) {
  const { fill = '#3a2c63', col = '#f7f0dd', size = 19, disabled = false } = opts;
  rr(x, y, w, h, 12, disabled ? '#2a2148' : fill);
  ctx.strokeStyle = disabled ? '#3d3468' : 'rgba(255,220,160,.45)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, size, disabled ? '#7d76a3' : col, 'center', 700);
  if (!disabled) buttons.push({ id, x, y, w, h });
}
function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a45'); g.addColorStop(0.6, '#1a1236'); g.addColorStop(1, '#120c26');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x = (i * 149) % W, y = (i * 83) % H;
    ctx.fillStyle = `rgba(255,240,205,${0.10 + (i % 4) * 0.05})`;
    ctx.beginPath(); ctx.arc(x, y, i % 6 ? 1.3 : 2.2, 0, Math.PI * 2); ctx.fill();
  }
}
function drawPanel(panel, isRight, now) {
  const shake = now < game.shakeUntil ? Math.sin(now / 28) * 5 : 0;
  const x = panel.x + shake, y = panel.y;
  rr(x - 8, y - 8, PW + 16, PH + 16, 16, '#0e0a20');
  ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x - 8, y - 8, PW + 16, PH + 16, 16); ctx.stroke();
  ctx.save(); ctx.translate(x, y);
  paintScene(ctx, level().scene, isRight ? game.diffs.map(d2 => d2.id) : []);
  // found markers on both pictures
  for (const d2 of game.diffs) {
    if (game.found.has(d2.id)) {
      const age = Math.min(1, (now - (game.foundAt.get(d2.id) || 0)) / 380);
      const r = d2.r * (0.55 + 0.45 * age) + Math.sin(age * Math.PI) * 7;
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4.5;
      ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(d2.x, d2.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffd166'; ctx.beginPath();
      ctx.arc(d2.x + r * 0.72, d2.y - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(d2.x + r * 0.72 - 5, d2.y - r * 0.72);
      ctx.lineTo(d2.x + r * 0.72 - 1.4, d2.y - r * 0.72 + 4);
      ctx.lineTo(d2.x + r * 0.72 + 5.4, d2.y - r * 0.72 - 4.4); ctx.stroke();
    } else if (game.screen === 'gameOver') {
      ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 3.4; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.arc(d2.x, d2.y, d2.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // hint ring
  if (game.hintTarget && now < game.hintUntil) {
    const d2 = game.diffs.find(v => v.id === game.hintTarget);
    if (d2) {
      const pulse = 1 + Math.sin(now / 160) * 0.16;
      ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(d2.x, d2.y, (d2.r + 12) * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(76,201,240,.5)'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(d2.x, d2.y, (d2.r + 26) * pulse, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // wrong marks
  for (const m of game.wrongMarks) {
    if (PANELS[m.panel] !== panel) continue;
    const age = (now - m.at) / 900; if (age > 1) continue;
    ctx.strokeStyle = `rgba(239,71,111,${1 - age})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const s = 15;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s); ctx.stroke();
  }
  ctx.restore();
  text(isRight ? 'THE MIRROR' : 'THE ORIGINAL', x + PW / 2, y + PH + 30, 15, '#b8aede', 'center', 700);
}

function drawHud(now) {
  const lv = level();
  text('MIRRORLIGHT ATELIER', 28, 34, 17, '#ffd166', 'left', 800);
  text(`Level ${game.levelIndex + 1} of ${LEVELS.length} · ${lv.title}`, 28, 66, lv.title.length > 14 ? 25 : 30, '#f7f0dd', 'left', 800);
  text(`${scene().name} — ${scene().tagline}`, 28, 98, 18, '#b8aede', 'left', 500);
  // remaining counter, big and unmissable
  rr(470, 22, 340, 108, 16, 'rgba(14,10,32,.72)');
  ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(470, 22, 340, 108, 16); ctx.stroke();
  text(`${remaining()}`, 566, 68, 58, remaining() ? '#ffd166' : '#2a9d8f', 'center', 800);
  text(remaining() === 1 ? 'difference remaining' : 'differences remaining', 690, 56, 19, '#f7f0dd', 'center', 700);
  text(`found ${game.found.size} of ${game.diffs.length}`, 690, 86, 17, '#b8aede', 'center', 600);
  // timer
  const t = Math.max(0, Math.ceil(game.timeLeft));
  const mm = String(Math.floor(t / 60)), ss = String(t % 60).padStart(2, '0');
  const low = game.timeLeft < 20 && game.screen === 'playing';
  text(`${mm}:${ss}`, 866, 52, 40, low ? '#ef476f' : '#f7f0dd', 'left', 800);
  rr(866, 82, 150, 10, 5, '#2a2148');
  const frac = Math.max(0, game.timeLeft / game.timeTotal);
  rr(866, 82, 150 * frac, 10, 5, low ? '#ef476f' : frac < 0.4 ? '#f2a65a' : '#2a9d8f');
  text(`Score ${game.score + game.levelScore}`, 866, 116, 19, '#ffd166', 'left', 700);
  if (game.combo > 1) text(`combo ×${game.combo}`, 866, 142, 17, '#ef476f', 'left', 800);
  button('hint', 1046, 22, 206, 44, `Hint  ·  ${'●'.repeat(game.hintsLeft)}${'○'.repeat(3 - game.hintsLeft)}`,
    { fill: '#14506b', disabled: game.hintsLeft === 0 || game.screen !== 'playing' });
  button('pause', 1046, 76, 98, 40, game.screen === 'paused' ? 'Resume' : 'Pause', { size: 17 });
  button('sound', 1154, 76, 98, 40, isMuted() ? 'Sound off' : 'Sound on', { size: 17 });
  // footer: pips + message + controls
  const pipY = 690;
  game.diffs.forEach((d2, i) => {
    const x = 640 - (game.diffs.length - 1) * 26 + i * 52;
    ctx.fillStyle = game.found.has(d2.id) ? '#ffd166' : '#3d3468';
    ctx.beginPath(); ctx.arc(x, pipY, 13, 0, Math.PI * 2); ctx.fill();
    if (game.found.has(d2.id)) text('✓', x, pipY + 1, 15, '#3a2a10', 'center', 800);
  });
  if (now < game.messageUntil)
    text(game.message, 640, 732, 23, '#f7f0dd', 'center', 700);
  text('Click either picture to mark a difference  ·  H hint  ·  P pause  ·  arrows + Space for the crosshair',
    640, 768, 16, '#8d84b8', 'center', 500);
  button('menu', 28, 716, 120, 44, '☰ Menu', { size: 17 });
  button('restart', 1132, 716, 120, 44, '↻ Restart', { size: 17 });
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(10,6,26,.68)'; ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  rr(x, y, w, h, 22, '#221845');
  ctx.strokeStyle = 'rgba(255,209,102,.65)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.stroke();
  return { x, y };
}
function starRow(cx, y, earned) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 74;
    ctx.fillStyle = i < earned ? '#ffd166' : '#3d3468';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? 15 : 32;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
}

function drawMenu(now) {
  text('MIRRORLIGHT', 640, 92, 76, '#f7f0dd', 'center', 800);
  text('A T E L I E R', 640, 148, 30, '#ffd166', 'center', 800);
  text('Spot the differences between the original and its mirror. Eight hunts, four scenes, one clock.',
    640, 192, 20, '#b8aede', 'center', 500);
  // scene thumbnails
  const keys = Object.keys(SCENES);
  keys.forEach((key, i) => {
    const x = 92 + i * 282, y = 228, s = 0.43;
    rr(x - 6, y - 6, 600 * s + 12, 450 * s + 12, 12, '#0e0a20');
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    paintScene(ctx, key, []); ctx.restore();
    text(SCENES[key].name, x + 129, y + 450 * s + 30, 18, '#f7f0dd', 'center', 700);
  });
  // level select
  LEVELS.forEach((lv, i) => {
    const x = 92 + (i % 4) * 282, y = 500 + Math.floor(i / 4) * 86;
    const locked = i >= game.unlocked;
    button(`level-${i}`, x, y, 258, 70,
      locked ? `🔒 Level ${i + 1}` : `Level ${i + 1} · ${lv.title}`,
      { fill: i === 0 ? '#8a5a1e' : '#3a2c63', size: 18, disabled: locked });
    if (!locked && game.stars[i])
      text('★'.repeat(game.stars[i]), x + 129, y + 56, 15, '#ffd166', 'center', 800);
  });
  text(game.best ? `Best campaign score: ${game.best}` : 'Wrong guesses cost 5 seconds. Hints cost 150 points. Combos pay extra.',
    640, 712, 18, '#8d84b8', 'center', 500);
  text('Click a level to begin  ·  Enter starts level 1', 640, 744, 16, '#6f66a0', 'center', 500);
}

function draw(now) {
  buttons = [];
  backdrop();
  if (game.screen === 'menu') { drawMenu(now); return; }
  drawPanel(PANELS[0], false, now);
  drawPanel(PANELS[1], true, now);
  drawHud(now);
  // crosshair
  if (game.crosshair.visible && game.screen === 'playing') {
    const p = PANELS[game.crosshair.panel];
    const x = p.x + game.crosshair.x, y = p.y + game.crosshair.y;
    ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 26);
    ctx.stroke();
  }
  // particles
  for (const pt of game.particles) {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.col;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (game.screen === 'paused') {
    const { x, y } = overlayCard(520, 340);
    text('Paused', 640, y + 74, 48, '#f7f0dd', 'center', 800);
    text(`${remaining()} differences still hiding in ${scene().name}.`, 640, y + 126, 20, '#b8aede', 'center', 500);
    button('resume', x + 110, y + 168, 300, 56, 'Resume the hunt', { fill: '#8a5a1e', size: 21 });
    button('menu', x + 110, y + 240, 300, 50, 'Back to menu', { size: 19 });
  } else if (game.screen === 'levelDone' || game.screen === 'campaignDone') {
    const done = game.screen === 'campaignDone';
    const { x, y } = overlayCard(620, 470);
    text(done ? 'Campaign Complete!' : 'Level Complete!', 640, y + 66, 46, '#ffd166', 'center', 800);
    starRow(640, y + 138, game.earnedStars || 1);
    text(`${scene().name} solved with ${Math.ceil(game.timeLeft)}s to spare`, 640, y + 196, 20, '#b8aede', 'center', 500);
    text(`Time bonus +${game.timeBonus || 0}   ·   Mistakes ${game.mistakes}   ·   Hints used ${game.hintsUsed}`,
      640, y + 232, 19, '#f7f0dd', 'center', 600);
    text(`Score ${game.score}${done && game.best ? `   ·   Best ${game.best}` : ''}`, 640, y + 272, 30, '#ffd166', 'center', 800);
    if (done) {
      const grade = game.score > 9000 ? 'Grand Mirror Master' : game.score > 6500 ? 'Sharp-Eyed Sleuth' : 'Keen Observer';
      text(`Rank: ${grade}`, 640, y + 312, 21, '#2a9d8f', 'center', 700);
      button('again', x + 60, y + 348, 240, 56, 'Play again', { fill: '#8a5a1e', size: 20 });
      button('menu', x + 320, y + 348, 240, 56, 'Menu', { size: 20 });
    } else {
      button('next', x + 60, y + 330, 240, 58, `Next: ${LEVELS[game.levelIndex + 1].title}`, { fill: '#8a5a1e', size: 19 });
      button('menu', x + 320, y + 330, 240, 58, 'Menu', { size: 20 });
    }
  } else if (game.screen === 'gameOver') {
    const { x, y } = overlayCard(620, 430);
    text('Time Up!', 640, y + 70, 50, '#ef476f', 'center', 800);
    text(`${remaining()} ${remaining() === 1 ? 'difference' : 'differences'} stayed hidden — ringed in pink behind this card.`,
      640, y + 128, 19, '#b8aede', 'center', 500);
    text(`Found ${game.found.size} of ${game.diffs.length} in ${scene().name}`, 640, y + 170, 22, '#f7f0dd', 'center', 700);
    text(`Score ${game.score + game.levelScore}`, 640, y + 216, 28, '#ffd166', 'center', 800);
    button('retry', x + 60, y + 268, 240, 58, 'Try again', { fill: '#8a5a1e', size: 20 });
    button('menu', x + 320, y + 268, 240, 58, 'Menu', { size: 20 });
  }
}

/* ---------------- loop + input ---------------- */
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.screen === 'playing' && !SHOT) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== game.lastTickSecond) { game.lastTickSecond = sec; sfx.tick(); }
    if (game.timeLeft <= 0) { game.timeLeft = 0; gameOver(); }
  }
  for (const pt of game.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt * 1.1;
  }
  game.particles = game.particles.filter(p => p.life > 0);
  game.wrongMarks = game.wrongMarks.filter(m => now - m.at < 950);
  draw(now);
  requestAnimationFrame(frame);
}

function toGameCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointerdown', ev => {
  ensureAudio();
  const { x, y } = toGameCoords(ev);
  const btn = [...buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { handleButton(btn.id); return; }
  if (game.screen !== 'playing') return;
  PANELS.forEach((p, i) => {
    if (x >= p.x && x <= p.x + PW && y >= p.y && y <= p.y + PH) markAt(i, x - p.x, y - p.y);
  });
});
function handleButton(id) {
  sfx.click();
  if (id.startsWith('level-')) startLevel(Number(id.slice(6)));
  else if (id === 'hint') useHint();
  else if (id === 'pause' || id === 'resume')
    game.screen = game.screen === 'paused' ? 'playing' : 'paused';
  else if (id === 'sound') setMuted(!isMuted());
  else if (id === 'menu') { game.screen = 'menu'; stopMusic(); }
  else if (id === 'restart' || id === 'retry') startLevel(game.levelIndex, true);
  else if (id === 'next') startLevel(game.levelIndex + 1, true);
  else if (id === 'again') startLevel(0);
}
window.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (game.screen === 'menu' && (k === 'enter' || k === ' ')) { startLevel(0); return; }
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') {
    if (game.screen === 'playing' || game.screen === 'paused')
      game.screen = game.screen === 'paused' ? 'playing' : 'paused';
  } else if (k === 'm') setMuted(!isMuted());
  else if (k === 'r' && game.screen !== 'menu') startLevel(game.levelIndex, true);
  else if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k)) {
    ev.preventDefault();
    game.crosshair.visible = true;
    const step = ev.shiftKey ? 6 : 18, ch = game.crosshair;
    if (k === 'arrowleft' || k === 'a') ch.x -= step;
    if (k === 'arrowright' || k === 'd') ch.x += step;
    if (k === 'arrowup' || k === 'w') ch.y -= step;
    if (k === 'arrowdown' || k === 's') ch.y += step;
    if (ch.x < 0) { ch.panel = 0; ch.x = Math.max(0, ch.x); }
    if (ch.x > PW) { ch.panel = 1; ch.x = PW; }
    ch.y = Math.max(0, Math.min(PH, ch.y));
  } else if (k === 'tab') {
    ev.preventDefault();
    game.crosshair.visible = true;
    game.crosshair.panel = 1 - game.crosshair.panel;
  } else if ((k === ' ' || k === 'enter') && game.screen === 'playing') {
    ev.preventDefault();
    markAt(game.crosshair.panel, game.crosshair.x, game.crosshair.y);
  }
});

/* Screenshot staging: ?shot=cover|garden|market|win renders a fixed,
   representative mid-hunt state (timer frozen) for the entry screenshots. */
function stageShot(name) {
  const stage = (levelIndex, foundIds, timeLeft, score, combo) => {
    game.levelIndex = levelIndex;
    const lv = level();
    game.diffs = SCENES[lv.scene].differences.slice(0, lv.count);
    game.found = new Set(foundIds);
    game.foundAt = new Map(foundIds.map(id => [id, performance.now() - 2000]));
    game.timeLeft = timeLeft; game.timeTotal = lv.time;
    game.score = 0; game.levelScore = score; game.combo = combo;
    game.hintsLeft = 2; game.screen = 'playing';
    game.message = `${remaining()} still hiding — click either picture`;
    game.messageUntil = performance.now() + 60000;
  };
  if (name === 'cover') stage(0, ['sun', 'sail'], 102, 1450, 2);
  else if (name === 'garden') stage(1, ['roof', 'apples'], 118, 950, 2);
  else if (name === 'market') {
    stage(2, ['moon', 'lantern', 'awning'], 87, 2100, 3);
    game.hintTarget = 'sign'; game.hintUntil = performance.now() + 60000;
  } else if (name === 'win') {
    stage(7, SCENES.alpine.differences.map(d2 => d2.id), 41, 0, 8);
    game.score = 9840; game.earnedStars = 3; game.timeBonus = 410;
    game.mistakes = 1; game.hintsUsed = 1; game.best = 9840;
    game.screen = 'campaignDone';
  }
}
if (SHOT) stageShot(SHOT);
requestAnimationFrame(frame);
