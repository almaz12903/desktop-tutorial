// =====================================================================
//  scene.js: всё, что рисуется в игре (фон, острова, персонажи, катана, эффекты)
// =====================================================================
const W = 480, H = 270;                       // "настоящий" размер сцены в пикселях

// ===== Фоны (локации). Сейчас одна, остальные добавим так же =====
// У каждой локации свои цвета интерфейса и свои названия 5 редкостей.
const THEMES = [
  {
    id: 'sakura', ru: 'Сакура и горы', en: 'Sakura peaks',
    vars: { '--ink': '#f6eef4', '--muted': '#b9c3dc', '--panel': 'rgba(16,22,48,.82)', '--edge': '#33406e',
            '--accent': '#ff7eb0', '--accent2': '#9be29a', '--btn': '#e0527f', '--btnDark': '#7d2245', '--glow': 'rgba(255,120,170,.45)' },
    petals: ['#f7b6c8', '#e98aa7', '#ffd9e4', '#c95b82'],
    fog: [205, 226, 240],
    rarity: [
      { name: 'Sakura', kanji: '桜', color: '#b8bcc8', points: 10 },
      { name: 'Kitsune', kanji: '狐', color: '#5aa8ff', points: 20 },
      { name: 'Samurai', kanji: '侍', color: '#b07cff', points: 40 },
      { name: 'Ryū', kanji: '龍', color: '#ffd84a', points: 70 },
      { name: 'Amaterasu', kanji: '天照', color: '#ff9a3c', points: 120 }
    ]
  }
];
function pickTheme() {
  let pinned = null;
  try { pinned = localStorage.getItem('hanami.pinnedBg'); } catch (e) {}
  return THEMES.find(t => t.id === pinned) || THEMES[Math.floor(Math.random() * THEMES.length)];
}
const theme = pickTheme();
function applyTheme(on) {
  for (const k in theme.vars) on ? document.documentElement.style.setProperty(k, theme.vars[k]) : document.documentElement.style.removeProperty(k);
}

// ===== Помощники =====
const $ = id => document.getElementById(id);
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function hash(a, b = 0, c = 0) { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const easeOut = t => 1 - (1 - t) ** 3;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const canv = {}, ctx = {};
for (const id of ['cSky', 'cFar', 'cMid', 'cNear', 'cFx']) {
  canv[id] = $(id); canv[id].width = W; canv[id].height = H;
  ctx[id] = canv[id].getContext('2d'); ctx[id].imageSmoothingEnabled = false;
}
const world = $('world'), layers = [...document.querySelectorAll('.layer')];

// ===== Размер: картинка заполняет весь экран (под ноутбуки и ПК 16:9) =====
let scale = 1, shiftX = 0, portrait = false;
function fit() {
  // на телефоне в портрете игроки стоят «столбиком» по кругу, и сцена крупнее
  const was = portrait;
  portrait = innerHeight > innerWidth * 1.1;
  scale = portrait ? innerWidth / 232 : Math.max(innerWidth / W, innerHeight / H);
  shiftX = portrait ? (W / 2 - 214) * scale : 0;   // центр круга игроков — по центру экрана
  world.style.width = W * scale + 'px'; world.style.height = H * scale + 'px';
  if (was !== portrait && window.sceneReady && players.length) { layout(players.length, true); renderTags(); }
}
addEventListener('resize', fit); fit();

// ===== Мышь: слои сдвигаются по-разному, получается объём =====
let mouse = { x: 0, y: 0, sx: 0, sy: 0 }, parallaxOn = true;
addEventListener('mousemove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });

// ===== Картинки =====
const IMG = {};
const imgNames = ['mountains', 'forest', 'tree', 'branch_top', 'branch_hang', 'branch_small'];
const loaded = Promise.all(imgNames.map(n => new Promise(ok => { const i = new Image(); i.onload = ok; i.onerror = ok; i.src = 'assets/' + n + '.png'; IMG[n] = i; })));
const TREE_FRAMES = 8;

// ===== Туман: пиксельная полоса с узором-сеткой (дизеринг) =====
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function makeFog(h, alpha, seed) {
  const c = makeCanvas(960, h), g = c.getContext('2d'), d = g.createImageData(960, h), [r, gg, b] = theme.fog;
  for (let y = 0; y < h; y++) for (let x = 0; x < 960; x++) {
    const wave = Math.sin(x / 60 * Math.PI + seed) * .22 + Math.sin(x / 19 + seed * 2) * .1;
    const v = Math.sin(y / h * Math.PI) * .8 + wave;
    if (v * 16 > BAYER[(y % 4) * 4 + (x % 4)] + 3) { const p = (y * 960 + x) * 4; d.data[p] = r; d.data[p + 1] = gg; d.data[p + 2] = b; d.data[p + 3] = alpha; }
  }
  g.putImageData(d, 0, 0); return c;
}
const fogFar = makeFog(40, 80, 0), fogNear = makeFog(46, 64, 3);

// ===== Парящие островки в японском стиле: 8 видов, рисуются кодом =====
// Каменная «капля» снизу, трава сверху, мелкие цветы, а на заднем краю —
// японская деталь (тории, каменный фонарь, сосна-бонсай, пруд с карпами...).
// Деталь стоит позади персонажа, поэтому его не закрывает.
const ISLANDS = [
  { grass: ['#b8ec8a', '#8fd36a', '#62ad55', '#3f8a4a'], deco: 'torii' },
  { grass: ['#c6f09a', '#9ad874', '#6cb35c', '#468f4e'], deco: 'lantern' },
  { grass: ['#addf86', '#84c76a', '#5aa257', '#3b7f49'], deco: 'pine' },
  { grass: ['#bfeea0', '#93d57a', '#65b15f', '#418c50'], deco: 'pond' },
  { grass: ['#ffd9e8', '#f7b3cf', '#dc87ad', '#b0628a'], deco: 'sakura' },
  { grass: ['#b5e78c', '#8ccd6c', '#5fa95a', '#3e864c'], deco: 'shrine' },
  { grass: ['#bde99a', '#92d07c', '#66ac63', '#458a52'], deco: 'ajisai' },
  { grass: ['#a9dd8e', '#7fc472', '#56a05f', '#387d4f'], deco: 'fall' }
];
const ROCK = ['#c9b39a', '#a88e76', '#86705f', '#64524a', '#463a3c'];
function genIsland(v, s, frameN) {
  const st = ISLANDS[v % ISLANDS.length];
  const w = Math.round(46 * s) | 1, rx = w / 2 - .5, ry = Math.max(5, Math.round(rx * .34)), lip = 3;
  const body = Math.round(24 * s), pad = 26, h = pad + ry * 2 + lip + body + 14;
  const W2 = w + 14, c = makeCanvas(W2, h), g = c.getContext('2d'), d = g.createImageData(W2, h), mask = new Uint8Array(W2 * h);
  const cx = W2 / 2, ty = pad + ry;
  const put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W2 || y >= h || !col) return; const p = (y * W2 + x) * 4, q = hex(col); d.data[p] = q[0]; d.data[p + 1] = q[1]; d.data[p + 2] = q[2]; d.data[p + 3] = 255; mask[y * W2 + x] = 1; };
  const dither = (x, y, k, a, b) => (k * 16 > BAYER[(y % 4) * 4 + (x % 4)] ? b : a);
  const rnd = (a, b) => hash(a, b, v * 31 + 5);
  // ---- низ: каменная капля со слоями породы и неровным краем
  const y0 = ty, y1 = ty + ry + lip + body;
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0);
    let hw = rx * Math.pow(1 - t, .75) * (t < .1 ? 1 : 1) + (rnd(y, 1) - .5) * 2.2 * (t > .15 ? 1 : 0);
    if (t > .55) hw -= (rnd(Math.floor(y / 2), 9) > .6 ? 1 : 0);
    for (let x = 0; x < W2; x++) {
      const dx = x + .5 - cx; if (Math.abs(dx) > hw) continue;
      const u = dx / Math.max(1, hw);
      const strata = Math.sin(y * .9 + Math.sin(x * .25 + v) * 1.4) > .72 ? .18 : 0;
      let k = Math.max(0, Math.min(.999, (u + 1) / 2 * .55 + t * .45 + strata));
      const lvl = k * 4, b0 = Math.floor(lvl);
      let col = dither(x, y, lvl - b0, ROCK[b0], ROCK[Math.min(4, b0 + 1)]);
      if (rnd(Math.floor(x / 3), Math.floor(y / 2)) > .94) col = ROCK[Math.max(0, b0 - 1)];        // светлые камешки
      if (t < .14) col = dither(x, y, t / .14, '#7a5a42', col);                                       // слой земли под травой
      put(x, y, col);
    }
  }
  // корни и лианы свисают снизу
  for (let k = 0; k < 6; k++) {
    let x = Math.round(cx + (rnd(k, 3) - .5) * rx * 1.3), y = Math.round(ty + ry + lip + 2 + rnd(k, 4) * body * .4);
    const len = 4 + Math.floor(rnd(k, 5) * 9), vine = k % 2 === 0;
    for (let j = 0; j < len; j++) { if (j % 3 === 2 && rnd(k, j) > .5) x += rnd(j, k) > .5 ? 1 : -1; put(x, y + j, vine ? (j === len - 1 ? '#9ad874' : '#4f8f4c') : (j === len - 1 ? '#8a6a4a' : '#6b4f3a')); if (vine && j % 3 === 1) put(x + 1, y + j, '#7cc46a'); }
  }
  // ---- верх: трава (эллипс) с толстым краем и «чёлкой» травинок
  for (let y = pad - 2; y <= ty + ry + lip; y++) for (let x = 0; x < W2; x++) {
    const dx = x + .5 - cx, yy = y + .5 - ty;
    const e = (dx / rx) ** 2 + (yy / ry) ** 2;
    if (e > 1) {
      const above = (dx / rx) ** 2 + ((yy - lip) / ry) ** 2;
      if (above <= 1 && y > ty) put(x, y, (x + y) % 5 === 0 ? st.grass[3] : st.grass[2]);
      continue;
    }
    const k = Math.min(.99, (dx / rx + 1) / 2 * .5 + (yy / ry + 1) / 2 * .35 + (e > .7 ? .18 : 0)), lv = k * 3, b0 = Math.floor(lv);
    let col = dither(x, y, lv - b0, st.grass[b0], st.grass[Math.min(3, b0 + 1)]);
    if (rnd(x, y) > .9) col = st.grass[Math.max(0, b0 - 1)];          // травинки
    put(x, y, col);
  }
  // травинки, свисающие через край
  for (let x = 1; x < W2 - 1; x += 2) {
    const dx = x + .5 - cx; if (Math.abs(dx) > rx - 1) continue;
    const yb = Math.round(ty + ry * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2))) + lip;
    const len = 1 + Math.floor(rnd(x, 7) * 2.6);
    for (let k = 0; k < len; k++) put(x, yb + k, k === len - 1 ? st.grass[3] : st.grass[2]);
  }
  // ---- цветочки на траве (не в центре, где стоит персонаж)
  const FL = st.deco === 'sakura' ? ['#ffffff', '#ff8fbf'] : st.deco === 'ajisai' ? ['#9db8ff', '#c7a0ff'] : ['#ffffff', '#ffd84a', '#ff9cc4', '#b8a6ff'];
  for (let k = 0; k < 14; k++) {
    const a = rnd(k, 11) * 6.283, r = .45 + rnd(k, 12) * .5, x = Math.round(cx + Math.cos(a) * rx * r), y = Math.round(ty + Math.sin(a) * ry * r * .9);
    if (Math.abs(x - cx) < 8 && Math.abs(y - ty) < 4) continue;
    const col = FL[k % FL.length];
    if (k % 3 === 0) { put(x, y - 1, col); put(x - 1, y, col); put(x + 1, y, col); put(x, y, '#ffcf3a'); put(x, y + 1, st.grass[3]); }
    else put(x, y - ((frameN + k) % 4 === 0 ? 1 : 0), col);
  }
  // ---- японская деталь на заднем крае
  const backY = x => Math.round(ty - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 2);
  const rect = (x0, y0, x1, y1, col) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, col); };
  const side = v % 2 ? 1 : -1;      // слева или справа (чередуем)
  const DX = Math.round(cx + side * rx * .5);
  switch (st.deco) {
    case 'torii': {
      const x = DX, y = backY(x) + 1, H2 = Math.round(16 * s);
      rect(x - 6, y - H2, x - 5, y, '#d8443c'); put(x - 5, y - H2 + 2, '#a8302c'); for (let k = 0; k < H2; k++) put(x - 5, y - k, '#b3362f');
      rect(x + 5, y - H2, x + 6, y, '#d8443c'); for (let k = 0; k < H2; k++) put(x + 6, y - k, '#b3362f');
      rect(x - 8, y - H2 - 2, x + 8, y - H2 - 1, '#2b2233'); put(x - 9, y - H2 - 3, '#2b2233'); put(x + 9, y - H2 - 3, '#2b2233');
      rect(x - 7, y - H2, x + 7, y - H2, '#d8443c');
      rect(x - 7, y - H2 + 4, x + 7, y - H2 + 4, '#c23b3b'); put(x, y - H2 + 1, '#c23b3b'); put(x, y - H2 + 2, '#c23b3b'); put(x, y - H2 + 3, '#c23b3b');
      rect(x - 6, y + 1, x - 5, y + 1, '#2b2233'); rect(x + 5, y + 1, x + 6, y + 1, '#2b2233');
      const r2 = Math.round(cx - side * rx * .55), ry2 = backY(r2) + 2; rect(r2 - 2, ry2 - 2, r2 + 2, ry2, '#9a948c'); rect(r2 - 1, ry2 - 3, r2 + 1, ry2 - 3, '#bdb7ae'); put(r2 - 2, ry2 - 2, '#6fae5a');
      break;
    }
    case 'lantern': {
      const x = DX, y = backY(x) + 1, glow = frameN ? '#ffe9a0' : '#ffd36e';
      rect(x - 3, y, x + 3, y, '#7f7a73'); rect(x - 1, y - 4, x + 1, y - 1, '#a29d95'); put(x + 1, y - 2, '#7f7a73');
      rect(x - 3, y - 5, x + 3, y - 5, '#a29d95'); rect(x - 2, y - 9, x + 2, y - 6, '#b8b3aa'); rect(x - 1, y - 8, x + 1, y - 7, glow); put(x + 2, y - 7, '#8e8982');
      rect(x - 4, y - 10, x + 4, y - 10, '#8e8982'); rect(x - 3, y - 11, x + 3, y - 11, '#a29d95'); rect(x - 1, y - 12, x + 1, y - 12, '#b8b3aa'); put(x, y - 13, '#8e8982');
      put(x - 3, y - 1, '#6fae5a'); put(x + 3, y - 1, '#5a9a4e');
      for (let k = 0; k < 3; k++) { const hx = Math.round(cx - side * rx * (.45 + k * .12)), hy = backY(hx) + 1 + (k % 2); rect(hx - 1, hy - 2, hx + 1, hy, k % 2 ? '#9db8ff' : '#c7a0ff'); put(hx, hy - 3, '#e0e8ff'); put(hx + 1, hy - 2, '#7a8fd8'); }
      break;
    }
    case 'pine': {
      const x = DX, y = backY(x) + 1;
      for (let k = 0; k < 9; k++) { const tx = x + Math.round(Math.sin(k * .7) * 1.5); put(tx, y - k, '#6b4a33'); put(tx + 1, y - k, '#4f3524'); }
      const pad2 = (px2, py2, rw) => { for (let yy = -1; yy <= 1; yy++) for (let xx = -rw; xx <= rw; xx++) if ((xx / rw) ** 2 + (yy / 1.6) ** 2 <= 1) put(px2 + xx, py2 + yy, yy < 0 ? '#5aa86a' : yy > 0 ? '#2f6b4a' : '#3f8a5a'); put(px2 - rw + 1, py2 - 1, '#7cc47c'); };
      pad2(x - 3, y - 8, 4); pad2(x + 4, y - 11, 4); pad2(x, y - 14, 3); pad2(x - 5, y - 4, 3);
      const r2 = Math.round(cx - side * rx * .55), ry2 = backY(r2) + 2; rect(r2 - 3, ry2 - 1, r2 + 2, ry2, '#8e8982'); rect(r2 - 2, ry2 - 2, r2 + 1, ry2 - 2, '#b0aba3'); put(r2 + 4, ry2, '#9a948c'); put(r2 + 4, ry2 - 1, '#b0aba3');
      break;
    }
    case 'pond': {
      const x = Math.round(cx + side * rx * .45), y = Math.round(ty - 1);
      for (let yy = -3; yy <= 3; yy++) for (let xx = -7; xx <= 7; xx++) { const e = xx * xx / 49 + yy * yy / 9; if (e <= 1) put(x + xx, y + yy, e > .7 ? '#7a7570' : yy < 0 ? '#5fb6e8' : '#3f93d0'); }
      const kx = frameN ? 2 : -2; put(x + kx, y, '#ff8a3c'); put(x + kx + 1, y, '#ffffff'); put(x - kx, y + 1, '#ffb04a');
      put(x + 4, y - 1, '#4f9a4c'); put(x + 5, y - 1, '#6fc26a'); put(x + 5, y - 2, '#ff9cc4');
      const bx = Math.round(cx - side * rx * .55), by = backY(bx) + 1;
      [[0, 15], [2, 18], [4, 13]].forEach(([o, hh]) => { for (let k = 0; k < hh; k++) put(bx + o * side, by - k, k % 4 === 0 ? '#3f8a4a' : '#7cc46a'); put(bx + o * side + 1, by - hh + 1, '#5fae5a'); put(bx + o * side - 1, by - hh + 3, '#5fae5a'); });
      break;
    }
    case 'sakura': {
      const x = DX, y = backY(x) + 1;
      for (let k = 0; k < 9; k++) { put(x, y - k, '#6e4434'); if (k < 3) put(x + 1, y - k, '#55342a'); }
      put(x - 1, y - 7, '#6e4434'); put(x - 2, y - 8, '#6e4434'); put(x + 1, y - 8, '#6e4434'); put(x + 2, y - 9, '#6e4434');
      for (let yy = -17; yy <= -8; yy++) for (let xx = -7; xx <= 7; xx++) { const e = xx * xx / 49 + (yy + 12.5) ** 2 / 22; if (e <= 1 && rnd(xx + 20, yy + 30) > .06) put(x + xx, y + yy, (xx + yy + frameN) % 4 === 0 ? '#ffe4f0' : xx > 2 || yy > -10 ? '#e889b0' : '#f8b4d0'); }
      put(x + 8, y - 6 + frameN * 2, '#ffd0e4'); put(x - 8, y - 3 + (1 - frameN) * 2, '#ffd0e4');
      break;
    }
    case 'shrine': {
      const x = DX, y = backY(x) + 1;
      rect(x - 4, y - 6, x + 4, y, '#8a5a34'); rect(x - 3, y - 5, x + 3, y - 1, '#f4ecdc'); put(x, y - 5, '#8a5a34'); put(x, y - 4, '#8a5a34'); put(x, y - 3, '#8a5a34'); put(x, y - 2, '#8a5a34'); put(x, y - 1, '#8a5a34');
      rect(x - 6, y - 7, x + 6, y - 7, '#c23b3b'); rect(x - 5, y - 8, x + 5, y - 8, '#d8443c'); rect(x - 3, y - 9, x + 3, y - 9, '#d8443c'); put(x - 7, y - 6, '#c23b3b'); put(x + 7, y - 6, '#c23b3b');
      rect(x - 2, y + 1, x + 2, y + 1, '#9a948c'); put(x - 2, y - 10, '#f1c84b'); put(x + 2, y - 10, '#f1c84b');
      const bx = Math.round(cx - side * rx * .55), by = backY(bx) + 1;
      [[0, 17], [2, 13], [-2, 11]].forEach(([o, hh]) => { for (let k = 0; k < hh; k++) put(bx + o, by - k, k % 4 === 0 ? '#3f8a4a' : '#7cc46a'); put(bx + o + 1, by - hh + 2, '#5fae5a'); });
      break;
    }
    case 'ajisai': {
      for (let k = 0; k < 4; k++) {
        const hx = Math.round(cx + (k < 2 ? -1 : 1) * rx * (.42 + (k % 2) * .2)), hy = backY(hx) + 1 + (k % 2);
        const cols = k % 2 ? ['#9db8ff', '#7a8fd8', '#d6e0ff'] : ['#c7a0ff', '#9b74d8', '#eadcff'];
        for (let yy = -4; yy <= 0; yy++) for (let xx = -3; xx <= 3; xx++) if (xx * xx / 9 + (yy + 2) ** 2 / 5 <= 1) put(hx + xx, hy + yy, (xx + yy + frameN) % 3 === 0 ? cols[2] : yy > -1 ? cols[1] : cols[0]);
        put(hx - 3, hy, '#4f8f4c'); put(hx + 3, hy, '#4f8f4c');
      }
      [[-.15, .45], [.15, .55], [0, .75]].forEach(([px2, py2]) => { const sx2 = Math.round(cx + px2 * rx), sy2 = Math.round(ty + py2 * ry); rect(sx2 - 2, sy2, sx2 + 2, sy2, '#b0aba3'); rect(sx2 - 1, sy2 - 1, sx2 + 1, sy2 - 1, '#cbc6be'); });
      break;
    }
    case 'fall': {
      // маленький водопад стекает с края в облака
      const x = Math.round(cx + side * rx * .7), y = Math.round(ty + 1);
      for (let yy = -2; yy <= 1; yy++) for (let xx = -4; xx <= 4; xx++) if (xx * xx / 16 + yy * yy / 4 <= 1) put(x + xx - side * 2, y + yy, yy < 0 ? '#7fd0ff' : '#5ab4f0');
      for (let k = 0; k < body + 10; k++) { const wx = x + side * 3 + (k > 4 ? side : 0); put(wx, y + k, (k + frameN * 2) % 4 < 2 ? '#e0f6ff' : '#8fd6ff'); put(wx + side, y + k, (k + frameN * 2 + 1) % 4 < 2 ? '#bfeaff' : '#6fc6f6'); }
      const r2 = Math.round(cx - side * rx * .5), ry2 = backY(r2) + 2; rect(r2 - 3, ry2 - 3, r2 + 2, ry2, '#8e8982'); rect(r2 - 2, ry2 - 4, r2 + 1, ry2 - 4, '#b0aba3'); rect(r2 - 3, ry2 - 3, r2 - 1, ry2 - 3, '#6fae5a');
      break;
    }
  }
  // ---- тёмный мягкий контур
  const outl = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < W2; x++) if (!mask[y * W2 + x]) {
    if ((x > 0 && mask[y * W2 + x - 1]) || (x < W2 - 1 && mask[y * W2 + x + 1]) || (y > 0 && mask[(y - 1) * W2 + x]) || (y < h - 1 && mask[(y + 1) * W2 + x])) outl.push([x, y]);
  }
  for (const [x, y] of outl) { const p = (y * W2 + x) * 4; d.data[p] = 38; d.data[p + 1] = 30; d.data[p + 2] = 52; d.data[p + 3] = 255; }
  g.putImageData(d, 0, 0);
  return { c, ox: Math.floor(cx), oy: ty, w: W2, h, bottom: ty + ry + lip + body };
}
function shadeHex(h, k) { const c = hex(h); return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join(''); }

// ===== Катана в сакуре (рисуется кодом, клинок смотрит вправо) =====
const KAT = (() => {
  const w = 76, h = 15, c = makeCanvas(w, h), g = c.getContext('2d'), cy = 7;
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const OUTL = '#141224';
  // клинок: лёгкий изгиб (сори), обух сверху, режущая кромка снизу светлая
  const by = x => cy - Math.round(((x - 26) / 48) ** 2 * 2);
  for (let x = 26; x <= 73; x++) {
    const y = by(x), tipCut = x >= 68 ? x - 67 : 0;       // остриё (киссаки)
    const top = y - 1 + Math.floor(tipCut / 2), bot = y + 1;
    px(x, top - 1, OUTL); px(x, bot + 1, OUTL);
    for (let yy = top; yy <= bot; yy++) {
      let col = yy === top ? '#6d7c99' : yy === bot ? '#f4f8ff' : '#c6d2e4';
      if (yy === bot - 1 && yy !== top && ((x * 5) % 7 < 3)) col = '#e4ecf8';     // волна закалки (хамон)
      px(x, yy, col);
    }
  }
  px(74, by(74), OUTL); px(74, by(74) + 1, OUTL);
  // хабаки (золотая муфта)
  for (let y = cy - 2; y <= cy + 2; y++) { px(24, y, '#f4d27a'); px(25, y, '#c9963a'); }
  px(24, cy - 3, OUTL); px(25, cy - 3, OUTL); px(24, cy + 3, OUTL); px(25, cy + 3, OUTL);
  // цуба (гарда): овал с золотым ободком
  for (let y = 0; y < h; y++) for (let x = 20; x <= 23; x++) {
    const e = ((x + .5 - 22) / 2.2) ** 2 + ((y + .5 - cy - .5) / 6.6) ** 2;
    if (e <= 1) px(x, y, e > .62 ? (x < 22 ? '#e2b24e' : '#a8782c') : (y % 2 ? '#2b2a35' : '#3a3846'));
    else if (e <= 1.35) px(x, y, OUTL);
  }
  // рукоять с ромбической обмоткой
  for (let x = 3; x <= 19; x++) for (let y = cy - 2; y <= cy + 2; y++) {
    const m = (x - 3) % 4, dd = Math.abs(m - 1.5) + Math.abs(y - cy);
    px(x, y, dd <= 1.5 ? (y < cy ? '#f6efe4' : '#d9cfc0') : (y === cy - 2 ? '#3a3450' : '#231f33'));
  }
  for (let x = 3; x <= 19; x++) { px(x, cy - 3, OUTL); px(x, cy + 3, OUTL); }
  px(10, cy, '#f4d27a'); px(11, cy, '#c9963a');                       // украшение менуки
  // навершие (касира)
  for (let y = cy - 3; y <= cy + 3; y++) { px(0, y, OUTL); px(1, y, y === cy - 3 || y === cy + 3 ? OUTL : '#c9963a'); px(2, y, y === cy - 3 || y === cy + 3 ? OUTL : '#e2b24e'); }
  // веточка сакуры обвивает рукоять
  for (let x = 2; x <= 30; x++) { const a = x / 2.2, y = Math.round(cy + Math.sin(a) * 4); if (Math.cos(a) > -.1) { px(x, y, '#6b3a2e'); } }
  const flower = (fx, fy) => { [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => px(fx + dx, fy + dy, '#ffb3cf')); px(fx - 1, fy - 1, '#ff8fbf'); px(fx + 1, fy + 1, '#ff8fbf'); px(fx, fy, '#ffe27a'); };
  flower(5, cy - 4); flower(14, cy + 4); flower(28, cy - 3);
  [[9, cy + 3], [19, cy - 4]].forEach(([x, y]) => { px(x, y, '#7ccf86'); px(x + 1, y, '#4f9a5c'); });
  return { c, w, h, cx: 38, cy, data: g.getImageData(0, 0, w, h).data };
})();

// Плавный пиксельный поворот (метод RotSprite): спрайт увеличиваем в 8 раз
// «умным» алгоритмом Scale2x (он сглаживает диагонали), поворачиваем и уменьшаем.
// Все 128 углов считаются один раз заранее, поэтому в игре катана не «ломается».
const KB = 96, KAT_STEPS = 128, KAT_ROT = [];
(() => {
  let W0 = KAT.w, H0 = KAT.h, px = new Uint32Array(W0 * H0);
  const dv = new DataView(KAT.data.buffer);
  for (let i = 0; i < W0 * H0; i++) px[i] = KAT.data[i * 4 + 3] ? dv.getUint32(i * 4) : 0;
  const scale2x = (src, w, h) => {
    const out = new Uint32Array(w * h * 4), W2 = w * 2, at = (x, y) => src[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
      let e0 = P, e1 = P, e2 = P, e3 = P;
      if (C === A && C !== D && A !== B) e0 = A;
      if (A === B && A !== C && B !== D) e1 = B;
      if (D === C && D !== B && C !== A) e2 = C;
      if (B === D && B !== A && D !== C) e3 = D;
      out[(y * 2) * W2 + x * 2] = e0; out[(y * 2) * W2 + x * 2 + 1] = e1; out[(y * 2 + 1) * W2 + x * 2] = e2; out[(y * 2 + 1) * W2 + x * 2 + 1] = e3;
    }
    return out;
  };
  for (let k = 0; k < 3; k++) { px = scale2x(px, W0, H0); W0 *= 2; H0 *= 2; }
  const S = 8, half = KB / 2;
  for (let a = 0; a < KAT_STEPS; a++) {
    const ang = a / KAT_STEPS * Math.PI * 2, cs = Math.cos(-ang), sn = Math.sin(-ang);
    const cvs = makeCanvas(KB, KB), cg = cvs.getContext('2d'), img = cg.createImageData(KB, KB), dd = new DataView(img.data.buffer);
    for (let j = 0; j < KB; j++) for (let i = 0; i < KB; i++) {
      const dx = i - half + .5, dy = j - half + .5;
      const sx = Math.floor((dx * cs - dy * sn + KAT.cx) * S), sy = Math.floor((dx * sn + dy * cs + KAT.cy) * S);
      if (sx < 0 || sy < 0 || sx >= W0 || sy >= H0) continue;
      const v = px[sy * W0 + sx]; if (v) dd.setUint32((j * KB + i) * 4, v);
    }
    cg.putImageData(img, 0, 0); KAT_ROT.push(cvs);
  }
})();
function drawKatana(g, x, y, ang, alpha = 1) {
  let k = Math.round(ang / (Math.PI * 2) * KAT_STEPS) % KAT_STEPS; if (k < 0) k += KAT_STEPS;
  g.globalAlpha = alpha; g.drawImage(KAT_ROT[k], Math.round(x - KB / 2), Math.round(y - KB / 2)); g.globalAlpha = 1;
}

// ===== Расстановка игроков по кругу =====
const RING_WIDE = { cx: 214, cy: 160, rx: 140, ry: 62 }, RING_TALL = { cx: 214, cy: 152, rx: 82, ry: 86 };
const KATANA_HOME = { x: 212, y: 140 };
let SLOTS = [];
let islandOrder = [];
function layout(n, keepIslands) {
  const RING = portrait ? RING_TALL : RING_WIDE;
  KATANA_HOME.x = RING.cx - 2; KATANA_HOME.y = RING.cy - (portrait ? 10 : 20);
  // ты всегда снизу, остальные по часовой стрелке; виды островов каждый раунд перемешиваются
  SLOTS = [];
  if (!keepIslands || !islandOrder.length) islandOrder = ISLANDS.map((_, i) => i).sort(() => Math.random() - .5);
  for (let k = 0; k < n; k++) {
    const a = Math.PI + k * Math.PI * 2 / n;
    const x = Math.round(RING.cx + RING.rx * Math.sin(a)), y = Math.round(RING.cy - RING.ry * Math.cos(a));
    const s = .82 + .18 * (y - (RING.cy - RING.ry)) / (2 * RING.ry);
    const v = islandOrder[k % islandOrder.length];
    SLOTS.push({ x, y, s, phase: k * 1.3, island: [genIsland(v, s, 0), genIsland(v, s, 1)] });
  }
}

// ===== Состояние сцены =====
let players = [];   // { name, look, lives, max, me, dead }
let turnSlot = -1;
const kat = { x: KATANA_HOME.x, y: KATANA_HOME.y, ang: Math.PI / 2, mode: 'idle', trail: [], bob: 0 };
let petals = [], nearPetals = [], streaks = [], sparks = [], slashes = [], beams = [];
let fxp = {};        // эффекты на игроках: отскок, вспышка, подъём, трещины
let freeze = 0, zoom = 1, zoomTo = 1, shake = 0, frame = 0, running = false;
const wind = { v: .35, gust: 0, next: 240, t0: -999 };
const cam = { fx: .5, fy: .55, k: 0, kTo: 0 };      // камера плавно наезжает на точку
function focus(x, y, k) { cam.fx = x / W; cam.fy = y / H; cam.kTo = k; }
const tweens = [];
function tween(ms, fn) { return new Promise(ok => tweens.push({ t0: performance.now(), ms, fn, ok })); }

// Спрайты персонажей кешируются: перерисовываем только когда что-то изменилось
function sprite(i, pose) {
  const p = players[i], f = fxp[i];
  const key = JSON.stringify(pose);
  p.cache = p.cache || {};
  if (!p.cache[key]) p.cache[key] = drawCharacter(p.look, pose);
  return p.cache[key];
}

// ===== Подписи над игроками (HTML, чтобы текст был чётким) =====
const labels = $('labels');
function slotPos(i) {
  const sl = SLOTS[i], f = fxp[i] || {};
  const bob = Math.sin(frame / 60 * 1.2 + sl.phase) * 1.8 + (f.drop || 0);
  return { x: sl.x + (f.kx || 0), y: sl.y + bob + (f.ky || 0), base: sl.y + bob };
}
function renderTags() {
  labels.innerHTML = '';
  players.forEach((p, i) => {
    const el = document.createElement('div'); el.className = 'tag'; el.id = 'tag' + i;
    el.innerHTML = `<div class="hp"></div><div class="name"><span class="nm"></span>${badgeHTML(p.badges)}</div>`;
    el.querySelector('.nm').innerHTML = nickHTML(p.name);
    labels.appendChild(el);
  });
  updateTags();
}
function updateTags() {
  players.forEach((p, i) => {
    const el = $('tag' + i); if (!el) return;
    el.classList.toggle('turn', i === turnSlot); el.classList.toggle('me', !!p.me); el.classList.toggle('dead', !!p.dead);
    let hp = '';
    for (let k = 0; k < p.max; k++) hp += `<img src="${k < p.lives ? HEART_URL : HEART_EMPTY_URL}" alt="">`;
    el.querySelector('.hp').innerHTML = hp;
  });
}
function bubble(i, text, rarity, bad) {
  const el = document.createElement('div'); el.className = 'bubble' + (bad ? ' bad' : '');
  const span = document.createElement('span'); span.textContent = text; el.appendChild(span);
  if (rarity) {
    const sm = document.createElement('small'); sm.textContent = (rarity.kanji ? rarity.kanji + ' ' : '') + rarity.name; sm.style.color = rarity.color;
    el.appendChild(sm); el.style.borderColor = rarity.color;
  }
  const pos = slotPos(i); el.style.left = pos.x / W * 100 + '%'; el.style.top = (pos.y - CH - 16) / H * 100 + '%';
  labels.appendChild(el); setTimeout(() => el.remove(), 3200);
}

// ===== Лепестки =====
function spawnPetal(near) {
  const P = theme.petals, fromTree = Math.random() < .55;
  (near ? nearPetals : petals).push({
    x: fromTree ? 5 + Math.random() * 130 : (Math.random() < .5 ? -4 : 300 + Math.random() * 180),
    y: fromTree ? 5 + Math.random() * 90 : Math.random() * (near ? 270 : 160),
    vx: (near ? .55 : .25) + Math.random() * .5, vy: .05 + Math.random() * .18,
    ph: Math.random() * 6.28, c: P[Math.random() * P.length | 0], big: near || Math.random() < .25, life: 0, max: 260 + Math.random() * 300
  });
}
function drawSway(g, im, x, y, amp, t) {
  for (let r = 0; r < im.height; r++) {
    const k = r / im.height, off = Math.round(amp * Math.sin(t) * k * k);
    g.drawImage(im, 0, r, im.width, 1, x + off, y + r, im.width, 1);
  }
}

// ===== Главный цикл: 60 раз в секунду =====
let frameAcc = 16.7, prevNow = 0;
function loop(now) {
  requestAnimationFrame(loop);
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i], p = Math.min(1, (now - tw.t0) / tw.ms); tw.fn(p);
    if (p >= 1) { tweens.splice(i, 1); tw.ok(); }
  }
  if (!running || freeze > now) { prevNow = now; return; }
  // одинаковая скорость анимаций на экранах 60, 90, 120 и 144 Гц
  frameAcc += Math.min(100, now - (prevNow || now)); prevNow = now;
  // режим экономии: 30 кадров в секунду вместо 60
  const step = window.SET && SET.lowPower ? 33.3 : 16.67;
  if (frameAcc < step - 1.2) return;
  frameAcc = Math.min(step, frameAcc - step);
  if (step > 20) frame++;
  frame++;
  const t = frame / 60;

  // --- камера: глубина от мыши, зум и тряска
  mouse.sx += ((parallaxOn ? mouse.x : 0) - mouse.sx) * .05; mouse.sy += ((parallaxOn ? mouse.y : 0) - mouse.sy) * .05;
  layers.forEach(l => {
    const d = +l.dataset.depth;
    l.style.transform = `translate(${(-mouse.sx * 16 * d).toFixed(2)}px, ${(-mouse.sy * 9 * d + Math.sin(t * .4) * 2 * d).toFixed(2)}px) scale(1.04)`;
  });
  if (window.SET && SET.calm) shake = 0;
  zoom += (zoomTo - zoom) * .07; shake *= .88; cam.k += (cam.kTo - cam.k) * .06;
  // наезд камеры, но так, чтобы край картинки никогда не показывался
  const mx = Math.max(0, (zoom * W * scale - innerWidth) / 2), my = Math.max(0, (zoom * H * scale - innerHeight) / 2);
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  const tx = clamp((.5 - cam.fx) * W * scale * cam.k * zoom, mx) + (Math.random() - .5) * shake, ty = clamp((.55 - cam.fy) * H * scale * cam.k * zoom, my) + (Math.random() - .5) * shake;
  world.style.transform = `translate(-50%,-50%) translate(${(tx + shiftX).toFixed(1)}px,${ty.toFixed(1)}px) scale(${zoom.toFixed(4)})`;

  // --- дальний слой: горы, лес, туман
  ctx.cSky.drawImage(IMG.mountains, 0, 0);
  const far = ctx.cFar; far.clearRect(0, 0, W, H);
  far.drawImage(IMG.forest, 0, 0);
  const fx1 = -((frame * .12) % 960); far.drawImage(fogFar, fx1, 150); far.drawImage(fogFar, fx1 + 960, 150);

  // --- средний слой: острова, персонажи, катана
  const g = ctx.cMid; g.clearRect(0, 0, W, H);
  const fx = ctx.cFx; fx.clearRect(0, 0, W, H);
  for (const b of beams) drawBeam(fx, b, t);
  const order = SLOTS.map((s, i) => i).sort((a, b) => SLOTS[a].y - SLOTS[b].y);
  const drawSlot = i => {
    const pos = slotPos(i), f = fxp[i];
    const isl = SLOTS[i].island[Math.floor(t * 1.6 + i * .37) % 2];
    const sx = Math.round(pos.x - (f.kx || 0) - isl.ox), sy = Math.round(pos.base - isl.oy);
    g.globalAlpha = f.drop ? Math.max(0, 1 - f.drop / 80) : 1;
    g.fillStyle = 'rgba(255,150,200,.09)'; g.fillRect(sx + 6, sy + isl.bottom + 3, isl.w - 12, 2);   // мягкое свечение под островом
    g.drawImage(isl.c, sx, sy);
    if (Math.random() < .008) sparks.push({ x: sx + isl.ox + (Math.random() - .5) * 10, y: sy + isl.bottom, vx: 0, vy: .3, life: 50, size: 1, c: '#3d4560', grav: .02 });   // падают камешки
    const p = players[i];
    if (p && !f.gone) {
      const pose = { breath: Math.floor(t * 1.6 + i * .7) % 2 === 1, blink: (frame + i * 37) % 220 < 7, anim: Math.floor(t * 5 + i * 3) % 8 };
      // чем меньше жизней, тем хуже держится: сначала хватается за руку, потом падает на колено
      const lost = p.max - p.lives;
      if (lost >= 1 && !p.dead) { pose.arms = 'clutch'; pose.face = 'wince'; }
      if (lost >= 2 && !p.dead) pose.kneel = 1;
      // пока ждут, персонажи живые: поправляют волосы, меняют стойку, руки на пояс
      if (!lost && !p.dead) {
        if (!f.idleNext) f.idleNext = frame + 120 + Math.random() * 300;
        if (frame >= f.idleNext && !f.idle) { const kinds = ['hair', 'lean', 'hips', 'lean2']; f.idle = kinds[Math.random() * kinds.length | 0]; f.idleEnd = frame + (f.idle === 'hair' ? 80 : 150 + Math.random() * 120); }
        if (f.idle && frame >= f.idleEnd) { f.idle = null; f.idleNext = frame + 240 + Math.random() * 420; }
        if (f.idle === 'hair') pose.arms = 'hair';
        else if (f.idle === 'hips') pose.arms = 'hips';
        else if (f.idle === 'lean') pose.lean = 1;
        else if (f.idle === 'lean2') pose.lean = -1;
      }
      if (f.hurt > 0) { pose.face = 'hurt'; pose.breath = false; pose.blink = false; }
      if (f.ascend) { pose.face = 'bliss'; pose.arms = 'down'; pose.kneel = 0; pose.lean = 0; pose.breath = false; pose.blink = false; }
      if (f.flash > 0) pose.white = true;
      const spr = sprite(i, pose);
      if (f.ascend) { g.fillStyle = 'rgba(255,226,140,.55)'; g.fillRect(Math.round(pos.x - 8), Math.round(pos.base - 1), 16, 2); }
      g.drawImage(spr, Math.round(pos.x - CW / 2), Math.round(pos.y - CH + 1));
      if (f.halo > 0) drawHalo(g, pos.x, pos.y - CH + 1 + (p.look.race === 'bunny' || p.look.race === 'cat' ? -2 : 0), f.halo, t);
      if (f.hurt > 0) f.hurt--; if (f.flash > 0) f.flash--;
    }
    g.globalAlpha = 1;
    const el = $('tag' + i);
    if (el) { el.style.left = pos.x / W * 100 + '%'; el.style.top = (pos.y - CH - 1) / H * 100 + '%'; }
  };
  const behind = order.filter(i => SLOTS[i].y <= kat.y), front = order.filter(i => SLOTS[i].y > kat.y);
  behind.forEach(drawSlot);
  updateKatana(t);
  const ka = kat.alpha == null ? 1 : kat.alpha;
  if (ka > 0) {
    kat.trail.forEach((a, k) => drawKatana(g, kat.x, kat.y + kat.bob, a, (.12 + k * .05) * ka));
    drawKatana(g, kat.x, kat.y + kat.bob, kat.ang, ka);
  }
  front.forEach(drawSlot);

  // ветер: лёгкий постоянный + порывы раз в 6–12 секунд
  if (frame >= wind.next) { wind.next = frame + 360 + Math.random() * 360; wind.t0 = frame; if (Math.random() < .6) Sfx.play('wind'); }
  const gp = (frame - wind.t0) / 150, gust = gp >= 0 && gp <= 1 ? Math.sin(gp * Math.PI) ** 2 : 0;
  wind.v = .35 + gust * 1.1 + Math.sin(t * .7) * .08; wind.gust = gust;
  // лепестки среднего плана (в порыв их срывает больше)
  if (frame % ((gust > .3 ? 2 : 4) * (window.SET && SET.lowPower ? 3 : 1)) === 0) spawnPetal(false);
  for (const p of petals) {
    p.life++;
    if (p.orbit) {                             // кружатся вокруг игрока (лучший ответ)
      const c = slotPos(p.orbit.i); p.orbit.a += p.orbit.v; p.orbit.r += (p.orbit.r0 - p.orbit.r) * .05;
      p.x = c.x + Math.cos(p.orbit.a) * p.orbit.r; p.y = c.y - 14 + Math.sin(p.orbit.a) * p.orbit.r * .45 - p.orbit.h;
      p.orbit.h += p.orbit.hv; if (Math.abs(p.orbit.h) > 26) p.orbit.hv *= -1;
    } else {
      p.vx += (wind.v + .1 - p.vx) * .02; p.vy += Math.sin(t * 2 + p.ph) * .006 - wind.gust * .002;
      p.x += p.vx + Math.sin(t * 3 + p.ph) * .12; p.y += p.vy + Math.cos(t * 2.3 + p.ph) * .08 * (1 + wind.gust);
    }
    if (!p.orbit && p.life > p.max - 40 && (p.life + (p.ph * 10 | 0)) % 3 === 0) continue;
    g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.big ? 2 : 1, 1);
    if (p.big && (frame + (p.ph * 10 | 0)) % (wind.gust > .3 ? 8 : 20) < (wind.gust > .3 ? 4 : 10)) g.fillRect(Math.round(p.x), Math.round(p.y) + 1, 1, 1);   // лепесток кувыркается
  }
  petals = petals.filter(p => p.orbit ? p.life < p.max : (p.x > -10 && p.x < W + 10 && p.y > -30 && p.y < H + 10 && p.life < p.max));
  for (const s of sparks) {
    s.x += s.vx; s.y += s.vy; s.vx *= s.drag || .94; s.vy = s.vy * (s.drag || .94) + (s.grav ?? .03); s.life--;
    g.fillStyle = s.c; g.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
  }
  sparks = sparks.filter(s => s.life > 0);

  // --- ближний слой: туман снизу, дерево, ветки, крупные лепестки
  const n = ctx.cNear; n.clearRect(0, 0, W, H);
  const fx2 = -((frame * .3) % 960); n.drawImage(fogNear, fx2, 228); n.drawImage(fogNear, fx2 + 960, 228);
  wind.treeAcc = (wind.treeAcc || 0) + 1 + wind.gust * 1.6;
  const tf = Math.floor(wind.treeAcc / 9) % TREE_FRAMES, tw = IMG.tree.width / TREE_FRAMES;
  n.drawImage(IMG.tree, tf * tw, 0, tw, IMG.tree.height, -16, -22, tw, IMG.tree.height);
  // ветки качаются, а в порыв ветра ещё и мелко дрожат
  wind.ph = (wind.ph || 0) + (1.3 + wind.gust * 2.2) / 60;
  const sw = wind.ph, tr = wind.gust * Math.sin(t * 23) * .5, amp = 1 + wind.gust * 1.4;
  drawSway(n, IMG.branch_top, W - IMG.branch_top.width + 6, -8, 1.5 * amp, sw + tr);
  drawSway(n, IMG.branch_hang, 300, -6, 2.4 * amp, sw + 1 + tr);
  drawSway(n, IMG.branch_small, 140, -16, 1.8 * amp, sw + 2 + tr);
  if (frame % ((wind.gust > .3 ? 8 : 22) * (window.SET && SET.lowPower ? 3 : 1)) === 0) spawnPetal(true);
  for (const p of nearPetals) {
    p.life++; p.vx += (wind.v * 2 + .2 - p.vx) * .02; p.x += p.vx + Math.sin(t * 2 + p.ph) * .25; p.y += p.vy + Math.cos(t * 1.7 + p.ph) * (.1 + wind.gust * .2);
    n.fillStyle = p.c; n.fillRect(Math.round(p.x), Math.round(p.y), 3, 2);
    n.fillStyle = 'rgba(255,255,255,.35)'; n.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
  }
  nearPetals = nearPetals.filter(p => p.x < W + 10 && p.y < H + 10 && p.life < p.max);

  // --- эффекты: полосы ветра, разрезы
  if (Math.random() < .015 + wind.gust * .08) streaks.push({ x: -20, y: 10 + Math.random() * 200, len: 8 + Math.random() * 16 + wind.gust * 14, v: 2.5 + Math.random() * 2 + wind.gust * 3 });
  for (const s of streaks) { s.x += s.v; fx.fillStyle = 'rgba(235,245,255,.35)'; fx.fillRect(Math.round(s.x), Math.round(s.y), Math.round(s.len), 1); }
  streaks = streaks.filter(s => s.x < W + 30);
  for (const sl of slashes) drawSlash(fx, sl);
  slashes = slashes.filter(s => s.life > 0);
}

// ===== Катана: парит, медленно вращается по часовой, на ходу поворачивается к игроку =====
function updateKatana(t) {
  if (kat.mode === 'strike' || kat.mode === 'hold') { kat.bob = 0; kat.trail.length && kat.trail.shift(); return; }
  kat.bob += ((Math.sin(t * 1.4) * 2.5) - kat.bob) * .1;
  const prev = kat.ang;
  kat.vel = kat.vel || 0;
  if (kat.mode === 'idle') { kat.vel += (.010 - kat.vel) * .05; }
  else if (kat.mode === 'aim' && turnSlot >= 0) {
    // пружина: катана мягко разгоняется и плавно тормозит, глядя на игрока
    const p = slotPos(turnSlot), target = Math.atan2(p.y - 14 - kat.y, p.x - kat.x);
    let diff = ((target - kat.ang) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    kat.vel += diff * .012 - kat.vel * .16;
    kat.vel += Math.sin(t * 2.6) * .0004;
  }
  kat.ang += kat.vel;
  if (Math.abs(kat.ang - prev) > .05) { kat.trail.push(prev); if (kat.trail.length > 3) kat.trail.shift(); }
  else if (kat.trail.length) kat.trail.shift();
}

// ===== Линия разреза через весь экран =====
function drawSlash(f, s) {
  s.life--; const k = s.life / s.max, width = Math.max(1, Math.round((k > .7 ? (1 - k) / .3 : k / .7) * 5));
  const len = 700, x0 = s.x - s.dx * len / 2, y0 = s.y - s.dy * len / 2, nx = -s.dy, ny = s.dx;
  for (let i = 0; i < len; i++) {
    const x = x0 + s.dx * i, y = y0 + s.dy * i;
    for (let w = -width - 1; w <= width + 1; w++) {
      f.fillStyle = Math.abs(w) > width ? '#0b0b14' : (Math.abs(w) < width - 1 ? '#ffffff' : '#ff9cc4');
      f.fillRect(Math.round(x + nx * w), Math.round(y + ny * w), 1, 1);
    }
  }
}

// ===== Небесный луч (лучший ответ): золотой столб света с неба и лучи рая =====
function drawBeam(f, b, t) {
  b.life++; const k = Math.min(1, b.life / 24) * (b.fade != null ? b.fade : 1);
  if (k <= 0) return;
  const p = slotPos(b.i), half = 10 + Math.sin(t * 5) * 1.2;
  // широкие расходящиеся лучи сверху
  for (let r = 0; r < 7; r++) {
    const a = -.55 + r * (1.1 / 6) + Math.sin(t * .8 + r) * .04, len = p.base + 10;
    const alpha = (.10 + .06 * Math.sin(t * 3 + r * 1.7)) * k;
    f.fillStyle = `rgba(255,236,170,${alpha.toFixed(3)})`;
    for (let y = 0; y < len; y += 1) { const x = p.x + Math.tan(a) * (y - len) * .55, wdt = 2 + (y / len) * 5; if ((y + r) % 2 === 0) f.fillRect(Math.round(x - wdt / 2), y, Math.round(wdt), 1); }
  }
  // сам столб: белое ядро, золотые края с узором-сеткой
  for (let y = 0; y < p.base + 2; y++) for (let x = -Math.ceil(half) - 3; x <= Math.ceil(half) + 3; x++) {
    const ax = Math.abs(x), edge = ax > half;
    if (edge && BAYER[(y % 4) * 4 + ((x + 64) % 4)] > (half + 3 - ax) * 4) continue;
    const a = (edge ? .3 : ax < 3 ? .85 : .55) * k * (0.78 + 0.22 * Math.sin(y / 7 - t * 6));
    f.fillStyle = ax < 3 ? `rgba(255,252,232,${a.toFixed(3)})` : `rgba(255,214,110,${a.toFixed(3)})`;
    f.fillRect(Math.round(p.x + x), y, 1, 1);
  }
  // свет на острове
  f.fillStyle = `rgba(255,230,150,${(.5 * k).toFixed(3)})`;
  for (let x = -14; x <= 14; x++) { const hgt = Math.round(3 * Math.sqrt(1 - (x / 15) ** 2)); f.fillRect(Math.round(p.x + x), Math.round(p.base - hgt), 1, hgt * 2); }
}
// Ангельский нимб: появляется над головой, сияет и потом тает
function drawHalo(g, x, top, a, t) {
  const cy = Math.round(top + 1 + Math.sin(t * 3) * .8), rx = 7, ry = 2;
  g.globalAlpha = Math.min(1, a) * .35; g.fillStyle = '#fff3b0';
  for (let k = 0; k < 6.28; k += .15) g.fillRect(Math.round(x + Math.cos(k) * (rx + 2)), Math.round(cy + Math.sin(k) * (ry + 1)), 1, 1);
  g.globalAlpha = Math.min(1, a);
  for (let k = 0; k < 6.28; k += .08) {
    const s = Math.sin(k);
    g.fillStyle = s < 0 ? '#ffe680' : '#f2b81e';
    g.fillRect(Math.round(x + Math.cos(k) * rx - .5), Math.round(cy + s * ry), 1, 1);
  }
  const sp = Math.floor(t * 8) % 14;
  g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + Math.cos(sp * .45) * rx), Math.round(cy + Math.sin(sp * .45) * ry), 1, 1);
  g.globalAlpha = 1;
}

function flashScreen(op, ms) {
  if (window.SET && SET.calm) op *= .25;
  const fl = $('flash'); fl.style.transition = 'none'; fl.style.opacity = op;
  requestAnimationFrame(() => requestAnimationFrame(() => { fl.style.transition = `opacity ${ms}ms`; fl.style.opacity = 0; }));
}
function bigText(text, color) {
  const z = $('zan'); z.textContent = text; z.style.color = color || '#fff';
  z.classList.remove('show'); void z.offsetWidth; z.classList.add('show');
}

// ===== Лучший ответ: луч с неба поднимает и благословляет игрока =====
// Интерфейс уходит на второй план, края экрана темнеют, камера приближается к игроку.
async function ascend(i) {
  const f = fxp[i], p = slotPos(i), R = theme.rarity[4];
  kat.mode = 'idle';
  // катана отлетает в сторону, чтобы не закрывать игрока
  const away = Math.atan2(KATANA_HOME.y - p.y, KATANA_HOME.x - p.x), aw = { x: KATANA_HOME.x + Math.cos(away) * 40, y: KATANA_HOME.y + Math.sin(away) * 26 };
  tween(600, q => { kat.x = lerp(KATANA_HOME.x, aw.x, ease(q)); kat.y = lerp(KATANA_HOME.y, aw.y, ease(q)); kat.alpha = 1 - q; });
  document.body.classList.add('blessed');
  const tag = $('tag' + i); if (tag) tag.classList.add('chosen');
  focus(p.x, p.y - 26, 1); zoomTo = 1.75;
  const beam = { i, life: 0 }; beams.push(beam);
  await sleep(350);
  f.ascend = true;
  bigText(R.kanji, '#ffd84a');
  // поднимается в воздух
  tween(1300, q => { f.ky = -16 * ease(q); });
  // золотые искорки поднимаются вверх
  const motes = setInterval(() => {
    for (let k = 0; k < 3; k++) sparks.push({ x: p.x + (Math.random() - .5) * 22, y: p.y - 4 + Math.random() * 6, vx: (Math.random() - .5) * .2, vy: -.35 - Math.random() * .5, life: 70 + Math.random() * 40, size: Math.random() < .2 ? 2 : 1, c: Math.random() < .6 ? '#ffe680' : '#fffbe6', grav: -.003, drag: 1 });
  }, 60);
  // немного розовых лепестков кружится вокруг (цвет локации)
  for (let k = 0; k < 18; k++) petals.push({ x: p.x, y: p.y, vx: 0, vy: 0, ph: 0, c: theme.petals[k % 4], big: k % 3 === 0, life: 0, max: 330,
    orbit: { i, a: Math.random() * 6.28, v: .06 + Math.random() * .04, r: 30, r0: 13 + Math.random() * 6, h: Math.random() * 20 - 4, hv: -.05 + Math.random() * .1 } });
  // нимб проявляется
  await tween(500, q => { f.halo = q; });
  await sleep(1700);
  flashScreen(.35, 700);
  clearInterval(motes);
  // нимб тает, луч гаснет, игрок мягко опускается
  petals.forEach(pt => { if (pt.orbit && pt.orbit.i === i) { const a = pt.orbit.a; pt.orbit = null; pt.vx = Math.cos(a) * 1.4; pt.vy = Math.sin(a) * .8 - .3; pt.max = pt.life + 70; } });
  await tween(800, q => { f.halo = 1 - q; beam.fade = 1 - q; f.ky = -16 * (1 - ease(q)); });
  beams = beams.filter(b => b !== beam);
  f.halo = 0; f.ascend = false; f.ky = 0; zoomTo = 1; cam.kTo = 0;
  document.body.classList.remove('blessed'); if (tag) tag.classList.remove('chosen');
  await tween(500, q => { kat.x = lerp(aw.x, KATANA_HOME.x, ease(q)); kat.y = lerp(aw.y, KATANA_HOME.y, ease(q)); kat.alpha = q; });
  kat.alpha = 1; kat.vel = 0; kat.mode = turnSlot >= 0 ? 'aim' : 'idle';
}

// Небольшой эффект для остальных редкостей (искры цвета редкости)
function sparkle(i, tier) {
  const p = slotPos(i), R = theme.rarity[tier], n = [0, 8, 16, 30][tier] || 0;
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, s = .4 + Math.random() * (tier * .5); sparks.push({ x: p.x, y: p.y - 16, vx: Math.cos(a) * s, vy: Math.sin(a) * s - .4, life: 35 + Math.random() * 25, size: 1, c: k % 3 ? R.color : '#ffffff', grav: .01 }); }
  if (tier >= 3) { focus(p.x, p.y, .3); zoomTo = 1.06; setTimeout(() => { zoomTo = 1; cam.kTo = 0; }, 700); }
}

// ===== Потеря жизни: катана пронзает игрока насквозь =====
async function pierce(i) {
  const from = { x: KATANA_HOME.x, y: KATANA_HOME.y };
  let p = slotPos(i);
  const ang = Math.atan2(p.y - 14 - from.y, p.x - from.x), dx = Math.cos(ang), dy = Math.sin(ang);
  kat.mode = 'strike';
  const a0 = kat.ang;
  let dA = ((ang - a0) % 6.283 + 6.283 * 1.5) % 6.283 - 3.1416;           // кратчайший поворот
  const aT = a0 + dA;
  // 1) разворот к цели
  await tween(300, q => { const e = ease(q); kat.ang = lerp(a0, aT, e); });
  // 2) заряд: катана медленно отводится назад и дрожит, к клинку стягиваются розовые искры
  Sfx.play('charge');
  const chargeMs = 650;
  await tween(chargeMs, q => {
    const e = ease(q), tremble = q * q * 1.4;
    kat.x = from.x - dx * 16 * e + (Math.random() - .5) * tremble; kat.y = from.y - dy * 16 * e + (Math.random() - .5) * tremble;
    kat.ang = aT + Math.sin(q * 60) * .02 * q;
    if (Math.random() < .7) { const r = 22 + Math.random() * 14, a = Math.random() * 6.28, tx = kat.x + dx * 18, ty = kat.y + dy * 18;
      sparks.push({ x: tx + Math.cos(a) * r, y: ty + Math.sin(a) * r, vx: -Math.cos(a) * r / 16, vy: -Math.sin(a) * r / 16, life: 16, size: 1, c: Math.random() < .5 ? '#ffffff' : '#ff9cc4', grav: 0, drag: 1 }); }
    kat.glow = q;
  });
  for (let k = 0; k < 10; k++) sparks.push({ x: kat.x + dx * 30, y: kat.y + dy * 30, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, life: 12, size: 1, c: '#ffffff', grav: 0 });
  await sleep(90);
  // 3) рывок насквозь
  let hit = false;
  p = slotPos(i);
  const sx = kat.x, sy = kat.y, ex = p.x + dx * 70, ey = p.y - 14 + dy * 70;
  await tween(130, q => {
    kat.x = lerp(sx, ex, q); kat.y = lerp(sy, ey, q);
    for (let k = 0; k < 5; k++) sparks.push({ x: kat.x - dx * k * 7, y: kat.y - dy * k * 7, vx: 0, vy: 0, life: 9, size: 1, c: k % 2 ? '#ffffff' : '#ff9cc4', grav: 0 });
    if (!hit && q > .55) { hit = true; kat.glow = 0; Sfx.play('slash'); impact(i, p, dx, dy); }
  });
  await sleep(550);
  // 4) плавно возвращается в центр, делая оборот
  const bx = kat.x, by = kat.y, ba = kat.ang;
  await tween(800, q => { const e = ease(q); kat.x = lerp(bx, KATANA_HOME.x, e); kat.y = lerp(by, KATANA_HOME.y, e); kat.ang = ba + e * Math.PI * 2; });
  kat.vel = 0;
  kat.mode = turnSlot >= 0 ? 'aim' : 'idle';
}
function impact(i, p, dx, dy) {
  const f = fxp[i];
  freeze = performance.now() + 170;                    // стоп-кадр
  world.classList.add('bleach');
  setTimeout(() => { world.classList.remove('bleach'); world.classList.add('bleach2'); }, 170);
  setTimeout(() => world.classList.remove('bleach2'), 520);
  bigText('斬', '#ffffff');
  slashes.push({ x: p.x, y: p.y - 14, dx, dy, life: 40, max: 40 });
  focus(p.x, p.y, .35); zoomTo = 1.14; setTimeout(() => { zoomTo = 1; cam.kTo = 0; }, 550);
  shake = 18;
  // персонажа отбрасывает от удара, он белеет и морщится, потом возвращается на место
  f.flash = 6; f.hurt = 75;
  tween(750, q => { const k = q < .2 ? q / .2 : 1 - ease((q - .2) / .8); f.kx = dx * 12 * k + Math.sin(q * 40) * 2 * (1 - q); f.ky = dy * 6 * k - Math.sin(q * Math.PI) * 5; });
  for (let k = 0; k < 70; k++) {
    const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.6, s = 1 + Math.random() * 4;
    sparks.push({ x: p.x, y: p.y - 14, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 30 + Math.random() * 30, size: Math.random() < .3 ? 2 : 1, c: k % 3 === 0 ? '#f4eef6' : theme.petals[k % 4] });
  }
}
// после потери жизни поза меняется сама (смотри drawSlot); здесь только сбрасываем кеш
function crack(i) { }
async function eliminate(i) {
  const f = fxp[i], p = slotPos(i), spr = sprite(i, { face: 'hurt' });
  const d = spr.getContext('2d').getImageData(0, 0, CW, CH).data;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {       // рассыпается на осколки
    const q = (y * CW + x) * 4; if (!d[q + 3] || Math.random() < .4) continue;
    sparks.push({ x: p.x - CW / 2 + x, y: p.y - CH + y, vx: (Math.random() - .5) * 1.6, vy: -Math.random() * 1.5, life: 60 + Math.random() * 50, size: 1, c: `rgb(${d[q]},${d[q + 1]},${d[q + 2]})`, grav: .05, drag: .98 });
  }
  f.gone = true; flashScreen(.35, 400); shake = 8;
  await tween(1400, q => { f.drop = q * q * 100; });
  updateTags();
}

// ===== Что видят другие файлы =====
const Scene = {
  ready: loaded.then(() => requestAnimationFrame(loop)),
  start() { running = true; applyTheme(true); },
  stop() { running = false; applyTheme(false); },
  setPlayers(list) {
    players = list; turnSlot = -1; layout(list.length); fxp = {};
    list.forEach((p, i) => { fxp[i] = {}; p.cache = null; });
    kat.mode = 'idle'; kat.alpha = 1; document.body.classList.remove('blessed'); kat.x = KATANA_HOME.x; kat.y = KATANA_HOME.y; beams = []; petals = petals.filter(p => !p.orbit); renderTags();
  },
  setTurn(i) { turnSlot = i; kat.mode = 'aim'; updateTags(); },
  idle() { turnSlot = -1; kat.mode = 'idle'; updateTags(); },
  updateTags, bubble, ascend, sparkle, pierce, crack, eliminate,
  setParallax(on) { parallaxOn = on; },
  theme
};
window.sceneReady = true;
