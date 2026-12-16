// Procedural scene painters. Each draws one 600x450 picture; `diff` is the
// set of difference ids switched on for the right-hand picture (empty for
// the left). Everything is drawn with canvas paths — no image assets.
const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); }
function poly(c, pts, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }
function line(c, x1, y1, x2, y2, stroke, w = 2) { c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function grad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); for (const [o, col] of stops) g.addColorStop(o, col); return g; }
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 42 * s, 17 * s, fill); ell(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill); ell(c, x + 2 * s, y - 11 * s, 28 * s, 15 * s, fill);
}
function gull(c, x, y, s, col = '#33415e') {
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.beginPath();
  c.moveTo(x - 15 * s, y); c.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y - 1 * s);
  c.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 15 * s, y); c.stroke();
}
function star(c, x, y, r, fill) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.fill();
}
function pine(c, x, y, s, dark = '#1d4a38', light = '#2a6b4e', snow = null) {
  rect(c, x - 4 * s, y - 14 * s, 8 * s, 16 * s, '#5a4030');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (96 - i * 26) * s, bot = y - (38 - i * 22) * s;
    tri(c, x - w / 2, bot, x + w / 2, bot, x, top, i % 2 ? light : dark);
    if (snow) tri(c, x - w / 4, (top + bot) / 2, x + w / 4, (top + bot) / 2, x, top, snow);
  }
}
function cat(c, x, y, s, body, patch) {
  ell(c, x, y, 26 * s, 15 * s, body);                       // body
  circ(c, x + 24 * s, y - 12 * s, 13 * s, body);            // head
  tri(c, x + 14 * s, y - 22 * s, x + 19 * s, y - 34 * s, x + 24 * s, y - 23 * s, body);
  tri(c, x + 26 * s, y - 23 * s, x + 33 * s, y - 34 * s, x + 36 * s, y - 21 * s, body);
  c.strokeStyle = body; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath();
  c.moveTo(x - 24 * s, y - 2 * s); c.quadraticCurveTo(x - 42 * s, y - 16 * s, x - 36 * s, y - 34 * s); c.stroke();
  ell(c, x - 4 * s, y - 4 * s, 11 * s, 8 * s, patch);       // patch
  circ(c, x + 28 * s, y - 13 * s, 2.2 * s, '#20242e');      // eye
  line(c, x + 34 * s, y - 8 * s, x + 44 * s, y - 10 * s, '#20242e', 1.2 * s);
  line(c, x + 34 * s, y - 6 * s, x + 44 * s, y - 4 * s, '#20242e', 1.2 * s);
  rect(c, x - 16 * s, y + 8 * s, 8 * s, 12 * s, body); rect(c, x + 10 * s, y + 8 * s, 8 * s, 12 * s, body);
}

/* ---------------- Harbor at Dawn ---------------- */
function paintHarbor(c, d) {
  rect(c, 0, 0, 600, 450, grad(c, 0, 450, [[0, '#2e3a6e'], [0.42, '#7a5a8e'], [0.62, '#e88a6a'], [0.72, '#f7b267']]));
  // sun + halo
  const sunCol = d.has('sun') ? '#ff5d8f' : '#ffd166';
  circ(c, 492, 74, 52, d.has('sun') ? 'rgba(255,93,143,.28)' : 'rgba(255,209,102,.30)');
  circ(c, 492, 74, 34, sunCol); circ(c, 492, 74, 27, d.has('sun') ? '#ff8fab' : '#ffe29a');
  cloud(c, 150, 58, 1, 'rgba(255,214,190,.85)'); cloud(c, 330, 40, 0.75, 'rgba(255,205,180,.7)');
  cloud(c, 520, 140, 0.65, 'rgba(255,190,170,.55)');
  gull(c, 230, 108, 1); gull(c, 268, 88, 0.75);
  if (!d.has('gull')) gull(c, 392, 92, 1.15, '#26304d');
  gull(c, 440, 130, 0.7);
  // distant headland + town silhouette
  poly(c, [[0, 300], [120, 238], [250, 282], [360, 300], [600, 292], [600, 330], [0, 330]], '#4a4470');
  for (let i = 0; i < 9; i++) { const x = 368 + i * 26, h = 16 + (i * 37) % 22;
    rect(c, x, 300 - h, 20, h, '#3c3763'); tri(c, x - 2, 300 - h, x + 22, 300 - h, x + 10, 288 - h, '#332e57');
    rect(c, x + 6, 292 - h, 5, 6, '#ffd98a'); }
  // sea
  rect(c, 0, 318, 600, 132, grad(c, 318, 450, [[0, '#e8876b'], [0.25, '#9a5f83'], [1, '#2c3560']]));
  c.strokeStyle = 'rgba(255,220,170,.75)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const y = 330 + i * 15, w = 26 + i * 9;
    c.beginPath(); c.moveTo(492 - w / 2 + (i % 2 ? 8 : -8), y); c.lineTo(492 + w / 2 + (i % 2 ? 8 : -8), y); c.stroke(); }
  c.strokeStyle = 'rgba(200,215,255,.35)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const x = (i * 83) % 580 + 8, y = 330 + (i * 29) % 108;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 4, x + 18, y); c.stroke(); }
  // rocky point + lighthouse
  poly(c, [[0, 450], [0, 356], [60, 330], [140, 344], [176, 392], [150, 450]], '#3a3358');
  poly(c, [[20, 420], [70, 368], [118, 396], [96, 450], [30, 450]], '#463d68');
  const band = d.has('bands') ? '#15917b' : '#d64550';
  poly(c, [[64, 330], [112, 330], [104, 168], [72, 168]], '#f4ead8');
  poly(c, [[69, 286], [108, 286], [106, 248], [71, 248]], band);
  poly(c, [[73, 212], [104, 212], [103, 182], [74, 182]], band);
  rect(c, 82, 300, 13, 22, '#3a3358'); circ(c, 88, 232, 6, '#ffd98a');
  rect(c, 66, 156, 44, 12, '#33415e'); rect(c, 74, 128, 28, 28, '#ffd98a');
  line(c, 74, 128, 74, 156, '#33415e', 3); line(c, 102, 128, 102, 156, '#33415e', 3); line(c, 88, 128, 88, 156, '#33415e', 2);
  tri(c, 62, 128, 114, 128, 88, 104, '#33415e');
  line(c, 88, 104, 88, 84, '#33415e', 3);
  tri(c, 88, 84, 88, 102, 122, 93, d.has('flag') ? '#ffd166' : '#e63946');
  // light beam
  poly(c, [[102, 140], [300, 104], [300, 176]], 'rgba(255,224,150,.16)');
  // big sailboat
  line(c, 302, 196, 302, 318, '#4a3428', 5);
  tri(c, 306, 202, 306, 306, 372, 306, d.has('sail') ? '#c04a8a' : '#f7f0dd');
  if (d.has('sail')) { line(c, 318, 240, 344, 282, '#f2c14e', 6); line(c, 312, 272, 360, 306, '#f2c14e', 6); }
  tri(c, 298, 214, 298, 306, 244, 306, '#e8dcc0');
  tri(c, 302, 196, 302, 212, 330, 204, '#e63946');
  poly(c, [[232, 318], [382, 318], [356, 348], [258, 348]], '#8a4b3a');
  rect(c, 232, 312, 150, 8, '#6e3a2c');
  circ(c, 282, 332, 6, '#ffd98a'); circ(c, 312, 332, 6, '#ffd98a'); circ(c, 342, 332, 6, '#ffd98a');
  ell(c, 306, 356, 78, 6, 'rgba(255,255,255,.18)');
  // small fishing boat with cabin
  poly(c, [[404, 340], [508, 340], [488, 366], [424, 366]], '#2a6b7a');
  rect(c, 404, 334, 104, 8, '#1f5261');
  rrect(c, 432, 304, 42, 32, 4, '#f0e6d2'); tri(c, 428, 304, 478, 304, 453, 288, '#b5533c');
  rect(c, 444, 312, 16, 16, d.has('cabin') ? '#33415e' : '#ffd166');
  line(c, 490, 340, 490, 296, '#4a3428', 4); tri(c, 490, 296, 490, 330, 516, 330, '#e8dcc0');
  ell(c, 456, 374, 56, 5, 'rgba(255,255,255,.16)');
  // dock + crates
  rect(c, 120, 404, 190, 10, '#6e4a33');
  for (let i = 0; i < 5; i++) rect(c, 132 + i * 42, 414, 9, 30, '#54382a');
  const crate = (x, y, col) => { rrect(c, x, y, 36, 32, 3, col);
    line(c, x, y, x + 36, y + 32, 'rgba(0,0,0,.25)', 3); line(c, x + 36, y, x, y + 32, 'rgba(0,0,0,.25)', 3); };
  crate(132, 372, '#b07a45'); crate(216, 372, '#9a6a3e'); crate(174, 340, '#c08a52');
  if (!d.has('crates')) crate(176, 372, '#a8743f');
  circ(c, 150, 364, 9, '#e8876b'); circ(c, 166, 360, 8, '#f2a65a'); circ(c, 158, 350, 8, '#e8876b');
  // buoy
  if (!d.has('buoy')) {
    poly(c, [[514, 402], [542, 402], [534, 372], [522, 372]], '#e63946');
    rect(c, 519, 384, 18, 8, '#f7f0dd'); circ(c, 528, 364, 6, '#ffd166');
    ell(c, 528, 406, 26, 5, 'rgba(255,255,255,.22)');
  }
}

/* ---------------- Cottage Garden ---------------- */
function paintGarden(c, d) {
  rect(c, 0, 0, 600, 450, grad(c, 0, 450, [[0, '#8ec9e8'], [0.55, '#cdeac0'], [1, '#7fb069']]));
  circ(c, 66, 62, 40, 'rgba(255,236,170,.55)'); circ(c, 66, 62, 27, '#ffe29a');
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8;
    line(c, 66 + Math.cos(a) * 34, 62 + Math.sin(a) * 34, 66 + Math.cos(a) * 44, 62 + Math.sin(a) * 44, '#ffd166', 4); }
  cloud(c, 220, 56, 0.9, 'rgba(255,255,255,.92)'); cloud(c, 500, 44, 0.7, 'rgba(255,255,255,.85)');
  // rolling hills
  ell(c, 90, 330, 260, 110, '#8fbf6f'); ell(c, 520, 340, 280, 120, '#7fb069');
  rect(c, 0, 330, 600, 120, '#6da457');
  for (let i = 0; i < 60; i++) { const x = (i * 97) % 600, y = 344 + (i * 41) % 96;
    line(c, x, y, x - 3, y - 9, '#5c8f49', 2); line(c, x + 4, y, x + 7, y - 8, '#5c8f49', 2); }
  // cottage
  rect(c, 404, 118, 30, 66, '#a2675a');
  for (let i = 0; i < 4; i++) line(c, 404, 132 + i * 14, 434, 132 + i * 14, 'rgba(0,0,0,.18)', 2);
  if (!d.has('smoke')) { circ(c, 420, 104, 11, 'rgba(255,255,255,.9)'); circ(c, 432, 84, 15, 'rgba(255,255,255,.8)');
    circ(c, 428, 58, 19, 'rgba(255,255,255,.65)'); circ(c, 446, 36, 14, 'rgba(255,255,255,.5)'); }
  rrect(c, 228, 196, 206, 140, 6, '#fdf3d8');
  for (let i = 0; i < 5; i++) line(c, 228, 222 + i * 26, 434, 222 + i * 26, 'rgba(190,160,110,.35)', 2);
  const roof = d.has('roof') ? '#2a6b7a' : '#c1443c';
  poly(c, [[206, 202], [456, 202], [398, 118], [264, 118]], roof);
  c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const y = 138 + i * 18, inset = 44 - i * 12;
    c.beginPath(); c.moveTo(264 - inset + 22, y); c.lineTo(398 + inset - 22, y); c.stroke(); }
  rect(c, 206, 196, 250, 10, 'rgba(0,0,0,.18)');
  // door + windows
  rrect(c, 308, 244, 46, 92, 20, d.has('door') ? '#7b5ea7' : '#2a7f62');
  circ(c, 344, 292, 4.5, '#ffd166'); rrect(c, 320, 256, 22, 26, 8, '#bfe3f2');
  const win = (x, y) => { rrect(c, x, y, 44, 44, 5, '#fff'); rrect(c, x + 5, y + 5, 34, 34, 3, '#a8d8ea');
    line(c, x + 22, y + 5, x + 22, y + 39, '#fff', 4); line(c, x + 5, y + 22, x + 39, y + 22, '#fff', 4);
    rect(c, x - 3, y + 44, 50, 9, '#b5533c');
    circ(c, x + 8, y + 44, 6, '#e63946'); circ(c, x + 22, y + 42, 6, '#f2a65a'); circ(c, x + 36, y + 44, 6, '#e63946'); };
  win(248, 232); win(372, 232);
  // path
  poly(c, [[314, 450], [352, 450], [342, 336], [322, 336]], '#e6d3a7');
  ell(c, 332, 360, 15, 6, '#cbb582'); ell(c, 330, 392, 18, 7, '#cbb582'); ell(c, 334, 426, 21, 8, '#cbb582');
  // apple tree
  poly(c, [[96, 340], [118, 340], [112, 252], [102, 252]], '#6e4a33');
  line(c, 107, 268, 66, 224, '#6e4a33', 9); line(c, 107, 260, 150, 218, '#6e4a33', 9);
  circ(c, 108, 176, 66, '#3e7d44'); circ(c, 58, 206, 42, '#4c9153'); circ(c, 158, 204, 44, '#4c9153');
  circ(c, 108, 140, 44, '#57a05e');
  const apples = [[78, 150], [128, 132], [152, 182], [66, 196], [104, 196], [136, 216], [88, 226], [116, 166]];
  const shown = d.has('apples') ? apples.slice(0, 3) : apples;
  for (const [x, y] of shown) { circ(c, x, y, 8, '#e63946'); circ(c, x - 2.5, y - 2.5, 2.6, '#ffb3ab'); }
  // fence
  c.fillStyle = '#f4ead8';
  for (let x = 8; x < 600; x += 34) { if (x > 300 && x < 366) continue;
    poly(c, [[x, 348], [x + 16, 348], [x + 16, 318], [x + 8, 308], [x, 318]], '#f4ead8'); }
  rect(c, 0, 326, 300, 7, '#e8dcc0'); rect(c, 368, 326, 232, 7, '#e8dcc0');
  // flower beds
  const bed = (x0, cols) => { ell(c, x0 + 70, 398, 82, 26, '#5c8f49');
    for (let i = 0; i < 14; i++) { const x = x0 + 8 + (i * 37) % 128, y = 380 + (i * 23) % 30;
      circ(c, x, y, 7, cols[i % cols.length]); circ(c, x, y, 2.8, '#fff3b0'); } };
  bed(56, d.has('flowers') ? ['#7b5ea7', '#9d7bd8', '#5e548e'] : ['#e63946', '#f2a65a', '#ef476f']);
  bed(392, ['#ffd166', '#ef476f', '#f78c6b']);
  // cat, butterfly, watering can
  cat(c, 478, 330, 1, d.has('cat') ? '#3a3f4a' : '#e8873a', d.has('cat') ? '#e8e8ee' : '#fdf3d8');
  if (!d.has('butterfly')) {
    ell(c, 502, 168, 13, 8, '#7b5ea7', -0.6); ell(c, 522, 168, 13, 8, '#9d7bd8', 0.6);
    ell(c, 504, 182, 10, 6, '#5e548e', 0.5); ell(c, 520, 182, 10, 6, '#7b5ea7', -0.5);
    ell(c, 512, 176, 3.4, 11, '#2b2438');
  }
  const can = d.has('can') ? '#e63946' : '#2a9d8f';
  rrect(c, 524, 390, 34, 26, 5, can);
  poly(c, [[524, 398], [504, 384], [510, 376], [526, 388]], can);
  c.strokeStyle = can; c.lineWidth = 5; c.beginPath(); c.arc(541, 390, 13, Math.PI, 0); c.stroke();
  circ(c, 506, 380, 6, can);
}

/* ---------------- Lantern Market ---------------- */
function lantern(c, x, y, col, s = 1) {
  line(c, x, y - 26 * s, x, y - 14 * s, '#2b2438', 2);
  ell(c, x, y, 15 * s, 17 * s, col);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.6;
  for (const k of [-0.55, 0, 0.55]) { c.beginPath(); c.ellipse(x, y, Math.abs(k) * 15 * s + 2, 17 * s, 0, 0, TAU); c.stroke(); }
  rect(c, x - 7 * s, y - 19 * s, 14 * s, 5 * s, '#8a5a2b'); rect(c, x - 7 * s, y + 14 * s, 14 * s, 5 * s, '#8a5a2b');
  line(c, x, y + 19 * s, x, y + 30 * s, '#e63946', 3);
  circ(c, x, y, 6 * s, 'rgba(255,240,190,.85)');
}
function paintMarket(c, d) {
  rect(c, 0, 0, 600, 450, grad(c, 0, 450, [[0, '#171233'], [0.6, '#33255e'], [1, '#4a2c5e']]));
  for (let i = 0; i < 70; i++) { const x = (i * 89) % 600, y = (i * 47) % 190;
    circ(c, x, y, i % 5 ? 1.4 : 2.4, 'rgba(255,244,214,.8)'); }
  // crescent moon (flips when the difference is on)
  circ(c, 516, 66, 27, '#f7e8b0');
  circ(c, d.has('moon') ? 500 : 532, 58, 23, '#1d1740');
  // rooftops
  poly(c, [[0, 210], [0, 120], [70, 92], [150, 120], [150, 210]], '#241b47');
  poly(c, [[150, 210], [150, 140], [240, 112], [330, 140], [330, 210]], '#2b2054');
  poly(c, [[330, 210], [330, 128], [430, 100], [600, 132], [600, 210]], '#241b47');
  const litWin = (x, y, on = true) => rect(c, x, y, 15, 19, on ? '#ffd98a' : '#171233');
  litWin(36, 140); litWin(92, 156); litWin(196, 152); litWin(268, 162); litWin(386, 140); litWin(468, 150);
  litWin(532, 258, !d.has('window')); litWin(532, 300); litWin(36, 262);
  rect(c, 500, 226, 84, 224, '#2e2260'); rect(c, 16, 226, 70, 224, '#2e2260');
  // string of lanterns across the street
  c.strokeStyle = 'rgba(20,14,40,.9)'; c.lineWidth = 2.5; c.beginPath();
  c.moveTo(-6, 62); c.quadraticCurveTo(300, 128, 606, 54); c.stroke();
  const cols = ['#e63946', '#f2a65a', '#ffd166', '#2a9d8f', '#ef476f', '#f78c6b', '#e63946'];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7, x = -6 + t * 612;
    const y = (1 - t) * (1 - t) * 62 + 2 * (1 - t) * t * 128 + t * t * 54;
    const col = (i === 3 && d.has('lantern')) ? '#4cc9f0' : cols[i];
    lantern(c, x, y + 34, col, i === 3 ? 1.25 : 1);
  }
  // banner flags on the left building
  line(c, 70, 104, 196, 140, '#171233', 2.5);
  const flagCols = ['#e63946', '#ffd166', '#2a9d8f', '#ef476f', '#f2a65a'];
  for (let i = 0; i < 5; i++) {
    if (i === 2 && d.has('banner')) continue;
    const x = 84 + i * 26, y = 112 + i * 7;
    tri(c, x, y, x + 20, y + 5, x + 9, y + 28, flagCols[i]);
  }
  // street
  rect(c, 0, 392, 600, 58, '#241b47');
  ell(c, 300, 424, 290, 26, 'rgba(255,190,120,.14)');
  for (let i = 0; i < 12; i++) ell(c, 30 + i * 50, 418 + (i % 3) * 10, 20, 5, 'rgba(255,255,255,.06)');
  // left stall with striped awning
  const awnA = d.has('awning') ? '#2a9d8f' : '#e63946', awnB = '#fdf3d8';
  for (let i = 0; i < 6; i++) poly(c, [[92 + i * 26, 206], [118 + i * 26, 206], [112 + i * 26, 244], [86 + i * 26, 244]], i % 2 ? awnB : awnA);
  rect(c, 100, 244, 8, 128, '#5a4030'); rect(c, 228, 244, 8, 128, '#5a4030');
  rrect(c, 92, 330, 152, 16, 4, '#8a5a3b'); rect(c, 100, 346, 136, 44, '#6e4a33');
  for (let i = 0; i < 8; i++) { circ(c, 116 + i * 16, 322, 9, i % 2 ? '#f2a65a' : '#e8873a'); }
  for (let i = 0; i < 6; i++) { circ(c, 124 + i * 16, 306, 8, '#ffd166'); }
  lantern(c, 112, 276, '#ffd166', 0.8); lantern(c, 224, 276, '#ef476f', 0.8);
  // right stall + sign
  for (let i = 0; i < 5; i++) poly(c, [[368 + i * 26, 222], [394 + i * 26, 222], [388 + i * 26, 256], [362 + i * 26, 256]], i % 2 ? '#7b5ea7' : '#fdf3d8');
  rect(c, 374, 256, 8, 116, '#5a4030'); rect(c, 482, 256, 8, 116, '#5a4030');
  rrect(c, 366, 338, 132, 15, 4, '#8a5a3b'); rect(c, 374, 353, 116, 38, '#6e4a33');
  for (let i = 0; i < 6; i++) { rrect(c, 384 + i * 19, 314, 15, 24, 4, ['#2a9d8f', '#e63946', '#ffd166'][i % 3]); }
  rrect(c, 424, 186, 58, 42, 7, '#3a2a18');
  if (d.has('sign')) star(c, 453, 207, 15, '#ffd166');
  else { circ(c, 453, 207, 13, '#ffd166'); circ(c, 460, 202, 10, '#3a2a18'); }
  lantern(c, 384, 290, '#2a9d8f', 0.8); lantern(c, 480, 290, '#f2a65a', 0.8);
  // centre fruit cart
  rrect(c, 248, 356, 104, 14, 4, '#8a5a3b');
  circ(c, 268, 388, 15, '#3a2a18'); circ(c, 268, 388, 6, '#8a5a3b');
  circ(c, 332, 388, 15, '#3a2a18'); circ(c, 332, 388, 6, '#8a5a3b');
  const fruit = d.has('fruit') ? ['#7b5ea7', '#9d7bd8', '#5e548e'] : ['#e63946', '#ef476f', '#c9184a'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++)
    circ(c, 262 + i * 16 + r * 8, 344 - r * 14, 9, fruit[(i + r) % 3]);
  line(c, 300, 306, 300, 292, '#3e7d44', 4); ell(c, 310, 294, 9, 5, '#57a05e', -0.5);
  if (!d.has('marketcat')) cat(c, 92, 396, 0.95, '#2e2a3a', '#f4ead8');
  // hanging sign lanterns foreground glow
  ell(c, 300, 130, 300, 90, 'rgba(255,180,100,.07)');
}

/* ---------------- Alpine Observatory ---------------- */
function paintAlpine(c, d) {
  rect(c, 0, 0, 600, 450, grad(c, 0, 450, [[0, '#0d1230'], [0.55, '#23305e'], [1, '#3c4a7a']]));
  for (let i = 0; i < 110; i++) { const x = (i * 73) % 600, y = (i * 41) % 240;
    circ(c, x, y, i % 7 ? 1.3 : 2.2, 'rgba(255,248,225,.85)'); }
  if (!d.has('star')) { star(c, 96, 76, 13, '#fff3b0'); circ(c, 96, 76, 20, 'rgba(255,243,176,.18)'); }
  // aurora ribbons
  const aur = d.has('aurora') ? ['rgba(255,93,143,.5)', 'rgba(247,140,107,.4)', 'rgba(255,209,102,.32)']
                              : ['rgba(72,230,170,.5)', 'rgba(64,190,220,.42)', 'rgba(150,110,255,.34)'];
  for (let b = 0; b < 3; b++) {
    c.fillStyle = aur[b]; c.beginPath();
    c.moveTo(-10, 44 + b * 26);
    c.bezierCurveTo(150, 6 + b * 30, 330, 108 - b * 8, 610, 34 + b * 26);
    c.lineTo(610, 74 + b * 26);
    c.bezierCurveTo(330, 146 - b * 8, 150, 48 + b * 30, -10, 88 + b * 26);
    c.closePath(); c.fill();
  }
  circ(c, 540, 58, 22, '#f4ead8'); circ(c, 532, 52, 5, '#ddd2ba'); circ(c, 548, 66, 4, '#ddd2ba');
  // far peaks
  poly(c, [[-10, 320], [110, 168], [220, 300], [320, 190], [440, 310], [530, 216], [610, 320]], '#46538a');
  for (const [x, y] of [[110, 168], [320, 190], [530, 216]])
    poly(c, [[x - 34, y + 44], [x, y], [x + 34, y + 44], [x + 14, y + 34], [x, y + 46], [x - 16, y + 32]], '#eef3fb');
  // snow field
  poly(c, [[0, 450], [0, 336], [180, 308], [420, 326], [600, 306], [600, 450]], '#dfe9f7');
  ell(c, 140, 402, 190, 42, '#eef4fc'); ell(c, 470, 420, 200, 40, '#e6eefa');
  for (let i = 0; i < 40; i++) circ(c, (i * 97) % 600, 340 + (i * 53) % 100, 1.8, 'rgba(255,255,255,.9)');
  // observatory on its knoll
  ell(c, 428, 300, 118, 34, '#cddcf2');
  rrect(c, 372, 218, 112, 76, 8, '#8a93ad');
  for (let i = 0; i < 4; i++) line(c, 372, 236 + i * 17, 484, 236 + i * 17, 'rgba(40,48,80,.3)', 2);
  rrect(c, 414, 252, 28, 42, 12, '#33415e'); circ(c, 436, 274, 3.5, '#ffd166');
  rect(c, 386, 238, 18, 18, '#ffd98a'); rect(c, 452, 238, 18, 18, '#ffd98a');
  c.fillStyle = d.has('dome') ? '#b5533c' : '#5b6b8c';
  c.beginPath(); c.arc(428, 220, 58, Math.PI, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,26,52,.4)'; c.lineWidth = 3;
  for (const dx of [-38, -14, 14, 38]) { c.beginPath(); c.moveTo(428 + dx, 220);
    c.quadraticCurveTo(428 + dx * 0.8, 176, 428 + dx * 0.35, 166); c.stroke(); }
  rect(c, 366, 214, 124, 10, '#46538a');
  // telescope through the dome slit
  c.save(); c.translate(452, 168); c.rotate(d.has('telescope') ? -0.15 : -0.62);
  rrect(c, 0, -11, 84, 22, 9, d.has('telescope') ? '#e63946' : '#c9d4e8');
  rect(c, 66, -13, 16, 26, '#33415e'); rect(c, -14, -7, 16, 14, '#8a93ad');
  circ(c, 76, 0, 7, '#a8d8ea'); c.restore();
  // cabin
  rrect(c, 212, 316, 104, 66, 5, '#7a5238');
  for (let i = 0; i < 4; i++) line(c, 212, 332 + i * 15, 316, 332 + i * 15, 'rgba(0,0,0,.25)', 2);
  poly(c, [[198, 320], [330, 320], [296, 278], [232, 278]], '#5a4030');
  poly(c, [[198, 320], [330, 320], [318, 306], [210, 306]], '#eef3fb');
  rect(c, 240, 336, 24, 46, '#4a3428'); circ(c, 258, 360, 3, '#ffd166');
  rect(c, 280, 332, 24, 24, d.has('cabinwin') ? '#22304d' : '#ffd166');
  line(c, 292, 332, 292, 356, '#7a5238', 3); line(c, 280, 344, 304, 344, '#7a5238', 3);
  circ(c, 300, 268, 8, 'rgba(255,255,255,.75)'); circ(c, 308, 252, 11, 'rgba(255,255,255,.55)');
  rect(c, 292, 272, 14, 24, '#8a6a52');
  // pines
  pine(c, 60, 356, 1.15, '#173d2e', '#21543f', '#eef3fb');
  if (!d.has('pine')) pine(c, 150, 340, 1.3, '#173d2e', '#21543f', '#eef3fb');
  pine(c, 540, 352, 1.2, '#173d2e', '#21543f', '#eef3fb');
  pine(c, 356, 366, 0.85, '#173d2e', '#21543f', '#eef3fb');
  pine(c, 96, 330, 0.7, '#173d2e', '#21543f', '#eef3fb');
  // sled
  const sled = d.has('sled') ? '#2a9d8f' : '#c1443c';
  c.strokeStyle = sled; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(408, 408); c.lineTo(496, 408); c.quadraticCurveTo(512, 408, 510, 392); c.stroke();
  line(c, 420, 408, 428, 388, sled, 5); line(c, 484, 408, 476, 388, sled, 5);
  rrect(c, 416, 380, 76, 11, 5, sled);
  rrect(c, 434, 360, 34, 22, 6, '#f2a65a'); line(c, 451, 360, 451, 382, '#b5533c', 4);
  // fox
  if (!d.has('fox')) {
    ell(c, 104, 404, 27, 15, '#e8763a');
    circ(c, 130, 392, 13, '#e8763a');
    tri(c, 120, 384, 124, 368, 130, 382, '#e8763a'); tri(c, 134, 382, 142, 368, 144, 384, '#e8763a');
    tri(c, 128, 398, 146, 394, 130, 406, '#fdf3d8');
    c.strokeStyle = '#e8763a'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath();
    c.moveTo(80, 400); c.quadraticCurveTo(56, 392, 50, 372); c.stroke();
    circ(c, 50, 370, 8, '#fdf3d8');
    circ(c, 134, 390, 2.4, '#20242e');
    rect(c, 88, 414, 7, 13, '#c75a28'); rect(c, 116, 414, 7, 13, '#c75a28');
  }
  // footprints
  c.fillStyle = 'rgba(150,170,210,.5)';
  for (let i = 0; i < 7; i++) ell(c, 170 + i * 26, 428 - (i % 2) * 9, 6, 3.4, 'rgba(150,170,210,.5)', 0.4);
}

export const PAINTERS = { harbor: paintHarbor, garden: paintGarden, market: paintMarket, alpine: paintAlpine };

export function paintScene(c, sceneKey, diffIds) {
  c.save();
  c.beginPath(); c.rect(0, 0, 600, 450); c.clip();
  PAINTERS[sceneKey](c, diffIds instanceof Set ? diffIds : new Set(diffIds));
  // soft vignette so both panels feel like framed prints
  const v = c.createRadialGradient(300, 225, 240, 300, 225, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,26,.22)');
  c.fillStyle = v; c.fillRect(0, 0, 600, 450);
  c.restore();
}
