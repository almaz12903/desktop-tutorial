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
let scale = 1, shiftX = 0;
function fit() {
  // на телефоне в портрете показываем всю сцену по ширине (игроков не обрезает)
  const portrait = innerHeight > innerWidth * 1.1;
  scale = portrait ? innerWidth / 336 : Math.max(innerWidth / W, innerHeight / H);
  shiftX = portrait ? 26 * scale : 0;          // круг игроков чуть левее центра картинки — выравниваем по экрану
  world.style.width = W * scale + 'px'; world.style.height = H * scale + 'px';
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

// ===== Парящие острова-платформы: 6 видов, рисуются кодом =====
// ===== Милые парящие островки (у каждого есть мордочка, она реагирует на игру) =====
const ISLANDS = [
  { top: ['#c4f59a', '#8fd66c', '#62ab52'], body: ['#f0c497', '#d29a6c', '#a87150', '#7d5038'], deco: 'flowers' },     // луг с цветами
  { top: ['#ffd6e8', '#f8a2c6', '#d9739f'], body: ['#f3cfb0', '#d8a888', '#b08068', '#865c4c'], deco: 'sakura' },      // сакура
  { top: ['#ffffff', '#eef0ff', '#cdd3f6'], body: ['#f6f7ff', '#dde0f8', '#babfe9', '#9398cf'], deco: 'cloud', cloud: true },   // облачко
  { top: ['#ff9a9a', '#ec6474', '#bd4458'], body: ['#fff5df', '#f2dfbd', '#d9bf96', '#b3966f'], deco: 'mushroom', stem: true }, // грибок
  { top: ['#c2f7e8', '#8fe3cc', '#62c2ab'], body: ['#e6d9ff', '#c8b3f7', '#a38cd9', '#7d67b3'], deco: 'crystal' },     // кристаллы
  { top: ['#b2ec92', '#84cd6c', '#5ca651'], body: ['#f7e0aa', '#e3c284', '#c29c63', '#98754a'], deco: 'pond' }         // прудик
];
function genIsland(v, s, frameN, mood) {
  const st = ISLANDS[v % ISLANDS.length];
  const w = Math.round(44 * s) | 1, rx = w / 2 - .5, ry = Math.round(rx * .34), lip = 2;
  const body = Math.round((st.stem ? 22 : 19) * s), pad = 12, h = pad + ry * 2 + lip + body + 4;
  const W2 = w + 4, c = makeCanvas(W2, h), g = c.getContext('2d'), d = g.createImageData(W2, h), mask = new Uint8Array(W2 * h);
  const cx = W2 / 2, ty = pad + ry;
  const put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W2 || y >= h || !col) return; const p = (y * W2 + x) * 4, q = hex(col); d.data[p] = q[0]; d.data[p + 1] = q[1]; d.data[p + 2] = q[2]; d.data[p + 3] = 255; mask[y * W2 + x] = 1; };
  const dither = (x, y, k, a, b) => (k * 16 > BAYER[(y % 4) * 4 + (x % 4)] ? b : a);
  // ---- низ: круглая «булочка» (у грибка — ножка, у облачка — пушистые края)
  const y0 = ty + ry * .3, y1 = ty + ry + lip + body;
  for (let y = Math.floor(y0); y < y1; y++) {
    const t = (y - y0) / (y1 - y0);
    let hw = st.stem ? rx * (t < .12 ? 1 - t * 4.5 : .42 - Math.max(0, t - .75) * .5) : rx * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.1)));
    if (st.cloud) hw += Math.sin(y * 1.1 + v) * 1.3 + (t > .7 ? -1 : 0);
    for (let x = 0; x < W2; x++) {
      const dx = x + .5 - cx; if (Math.abs(dx) > hw) continue;
      const u = dx / Math.max(1, hw);
      let k = (u + 1) / 2 * .75 + t * .35;
      if (st.cloud && t > .6 && Math.abs(Math.sin(x * .7)) < .3) k += .15;
      k = Math.max(0, Math.min(.999, k));
      const lvl = k * 3, b0 = Math.floor(lvl);
      let col = dither(x, y, lvl - b0, st.body[b0], st.body[Math.min(3, b0 + 1)]);
      if (!st.stem && !st.cloud && hash(Math.floor(x / 3), Math.floor(y / 3), v + 7) > .93) col = st.body[Math.min(3, b0 + 1)];   // камешки
      put(x, y, col);
    }
  }
  // ---- верх: площадка, на которой стоит персонаж
  const capR = st.stem ? rx + 1 : rx;
  for (let y = pad - (st.stem ? 3 : 0); y <= ty + ry + lip; y++) for (let x = 0; x < W2; x++) {
    const dx = x + .5 - cx, yy = y + .5 - ty + (st.stem ? Math.max(0, ty - y) * .0 : 0);
    const e = (dx / capR) ** 2 + (yy / ry) ** 2;
    const domeUp = st.stem && y < ty && Math.abs(dx) < capR * Math.sqrt(Math.max(0, 1 - ((ty - y) / (ry + 3)) ** 2));
    if (e > 1 && !domeUp) {
      // толщина края с «фестончиками» травы
      const above = (dx / capR) ** 2 + ((yy - lip) / ry) ** 2;
      if (above <= 1 && y > ty) put(x, y, (x % 4 === 0 && y === Math.round(ty + ry * Math.sqrt(Math.max(0, 1 - (dx / capR) ** 2))) + lip) ? null : st.top[2]);
      continue;
    }
    const k = Math.min(.99, (dx / capR + 1) / 2 * .65 + (e > .65 ? .3 : 0)), lv = k * 3, b0 = Math.floor(lv);
    let col = dither(x, y, lv - b0, st.top[b0], st.top[Math.min(2, b0 + 1)]);
    if (st.deco === 'mushroom' && (hash(Math.floor(x / 4), Math.floor(y / 3), 21) > .72) && Math.abs(dx) > 5) col = '#fff6ee';     // белые пятнышки
    if (st.deco === 'sakura' && hash(x, y, 11) > .92) col = '#fff3f8';
    put(x, y, col);
  }
  // свисающие капельки травы под краем
  if (!st.cloud && !st.stem) for (let x = 2; x < W2 - 2; x += 3) {
    const dx = x + .5 - cx; if (Math.abs(dx) > rx - 1) continue;
    const yb = Math.round(ty + ry * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2))) + lip;
    const len = 1 + Math.floor(hash(x, 5, v) * 2.4);
    for (let k = 0; k < len; k++) put(x, yb + k, k === len - 1 ? st.top[2] : st.top[1]);
  }
  // ---- мордочка
  const fy = Math.round(ty + ry + lip + body * (st.stem ? .42 : .32)), fs = Math.max(4, Math.round(5 * s)), ink = '#3a2440';
  const eye = (ex, kind) => {
    if (kind === 'dot') { put(ex, fy, ink); put(ex, fy + 1, ink); put(ex + 1, fy, '#ffffff'); }
    if (kind === 'line') { put(ex - 1, fy + 1, ink); put(ex, fy + 1, ink); put(ex + 1, fy + 1, ink); }
    if (kind === 'happy') { put(ex - 1, fy + 1, ink); put(ex, fy, ink); put(ex + 1, fy + 1, ink); }
    if (kind === '>') { put(ex - 1, fy - 1, ink); put(ex, fy, ink); put(ex - 1, fy + 1, ink); }
    if (kind === '<') { put(ex + 1, fy - 1, ink); put(ex, fy, ink); put(ex + 1, fy + 1, ink); }
  };
  const L = Math.round(cx - fs), R = Math.round(cx + fs - 1);
  if (mood === 'worry') { eye(L, '>'); eye(R, '<'); put(cx - .5, fy + 3, ink); put(cx + .5, fy + 3, ink); put(cx - .5, fy + 4, '#ff7a9a'); }
  else if (mood === 'happy') { eye(L, 'happy'); eye(R, 'happy'); put(cx - 1.5, fy + 2, ink); put(cx - .5, fy + 3, '#ff7a9a'); put(cx + .5, fy + 3, '#ff7a9a'); put(cx + 1.5, fy + 2, ink); }
  else { eye(L, frameN ? 'line' : 'dot'); eye(R, frameN ? 'line' : 'dot'); put(cx - 1, fy + 3, ink); put(cx, fy + 3, ink); }
  put(L - 3, fy + 2, '#ff9cb8'); put(L - 2, fy + 2, '#ff9cb8'); put(R + 2, fy + 2, '#ff9cb8'); put(R + 3, fy + 2, '#ff9cb8');   // румянец
  // ---- украшения (по краям, чтобы не мешали персонажу)
  const edgeY = x => Math.round(ty - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)));
  const spots = [-.78, -.6, .6, .8];
  if (st.deco === 'flowers') spots.forEach((p, i) => {
    const x = Math.round(cx + rx * p), y = edgeY(x) - 1 + (i % 2), col = ['#ffffff', '#ffd84a', '#ff9cc4', '#b8a6ff'][i];
    put(x, y - 2, '#4f9a4c'); put(x, y - 1, '#4f9a4c');
    put(x, y - 3, '#ffcf3a'); put(x - 1, y - 3, col); put(x + 1, y - 3, col); put(x, y - 4, col); put(x, y - 2 + (frameN && i % 2 ? -1 : 0), '#4f9a4c');
  });
  if (st.deco === 'sakura') {
    const x = Math.round(cx - rx * .68), y = edgeY(x);
    for (let k = 0; k < 7; k++) put(x, y - k, '#7a4c3a');
    for (let yy = -12; yy <= -6; yy++) for (let xx = -4; xx <= 4; xx++) if (xx * xx / 18 + (yy + 9) ** 2 / 9 <= 1) put(x + xx, y + yy, (xx + yy) % 3 === 0 ? '#ffe4f0' : xx > 1 ? '#e889b0' : '#f8b4d0');
    put(x + 6, y - 4 + frameN * 2, '#ffd0e4');
  }
  if (st.deco === 'cloud') [[-.7, -3], [.65, -5], [.2, -8]].forEach(([p, dy], i) => { const x = Math.round(cx + rx * p), y = ty + dy; if ((frameN + i) % 2) { put(x, y - 1, '#fff6c0'); put(x - 1, y, '#fff6c0'); put(x + 1, y, '#fff6c0'); put(x, y + 1, '#fff6c0'); } put(x, y, '#ffffff'); });
  if (st.deco === 'mushroom') { const x = Math.round(cx + rx * .62), y = edgeY(x) + 1; put(x, y - 1, '#fff5df'); put(x, y - 2, '#fff5df'); put(x - 1, y - 3, '#ec6474'); put(x, y - 3, '#ec6474'); put(x + 1, y - 3, '#bd4458'); put(x, y - 4, frameN ? '#ffffff' : '#ec6474'); }
  if (st.deco === 'crystal') [[-.7, 6, '#ffc4e8'], [.66, 8, '#a8f0ff'], [-.5, 4, '#d9c4ff']].forEach(([p, hh, col], k) => {
    const bx = Math.round(cx + rx * p), by = edgeY(bx) + 1;
    for (let i = 0; i < hh; i++) { const ww = i < 2 ? 0 : 1; for (let j = -ww; j <= ww; j++) put(bx + j, by - hh + i, j < 0 ? '#ffffff' : j > 0 ? shadeHex(col, -.25) : ((frameN + k) % 2 && i === 2 ? '#ffffff' : col)); }
  });
  if (st.deco === 'pond') {
    const px0 = Math.round(cx + rx * .55), py0 = ty + 1;
    for (let yy = -2; yy <= 2; yy++) for (let xx = -5; xx <= 5; xx++) if (xx * xx / 25 + yy * yy / 4 <= 1) put(px0 + xx, py0 + yy, yy < 0 ? '#7fd0ff' : '#5ab4f0');
    put(px0 - 2 + frameN, py0, '#d8f2ff'); put(px0 + 2, py0 + 1, '#3f9a4a'); put(px0 + 3, py0 + 1, '#5fc06a'); put(px0 + 3, py0, '#ff9cc4');
    const rx2 = Math.round(cx - rx * .7), ry2 = edgeY(rx2); for (let k = 1; k < 6; k++) put(rx2, ry2 - k, '#5a8f3a'); put(rx2, ry2 - 6, '#8a5a34'); put(rx2, ry2 - 7, '#8a5a34');
  }
  // ---- мягкий контур
  const outl = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < W2; x++) if (!mask[y * W2 + x]) {
    if ((x > 0 && mask[y * W2 + x - 1]) || (x < W2 - 1 && mask[y * W2 + x + 1]) || (y > 0 && mask[(y - 1) * W2 + x]) || (y < h - 1 && mask[(y + 1) * W2 + x])) outl.push([x, y]);
  }
  for (const [x, y] of outl) { const p = (y * W2 + x) * 4; d.data[p] = 42; d.data[p + 1] = 30; d.data[p + 2] = 60; d.data[p + 3] = 255; }
  g.putImageData(d, 0, 0);
  return { c, ox: Math.floor(cx), oy: ty, w: W2, h, bottom: ty + ry + lip + body };
}
function shadeHex(h, k) { const c = hex(h); return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join(''); }

// ===== Катана в сакуре (рисуется кодом, клинок смотрит вправо) =====
const KAT = (() => {
  const w = 90, h = 17, c = makeCanvas(w, h), g = c.getContext('2d'), cy = 8;
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const by = x => cy - Math.round(((x - 31) / 58) ** 2 * 2.4);      // изгиб клинка (сори)
  for (let x = 31; x < 89; x++) {
    const y0 = by(x) - 1, tip = x >= 81 ? Math.floor((x - 81) / 2.2) : 0, rows = 4 - tip;
    px(x, y0 - 1, '#121426');
    const cols = ['#56627c', '#a3b3cb', '#d9e3f1', '#f8fbff'];
    for (let r = 0; r < rows; r++) {
      let col = r === rows - 1 && tip ? '#f8fbff' : cols[r];
      if (r === 1 && x > 34 && x < 74) col = '#7f8fab';                  // дол (желобок)
      if (r === 2 && ((x * 7) % 9 < 3)) col = '#ffffff';                 // волна закалки (хамон)
      px(x, y0 + r, col);
    }
    px(x, y0 + rows, '#121426');
    if (x === 81) for (let r = 0; r < 4; r++) px(x, y0 + r, '#ffffff');  // линия острия
  }
  px(89, by(89) - 1, '#121426');
  for (let y = cy - 3; y <= cy + 2; y++) { px(29, y, '#f4d27a'); px(30, y, '#c9963a'); }   // хабаки
  for (let y = 0; y < h; y++) for (let x = 25; x <= 28; x++) {                              // цуба
    const e = ((x + .5 - 27) / 2.1) ** 2 + ((y + .5 - cy - .5) / 7.6) ** 2;
    if (e <= 1) px(x, y, e > .68 ? '#c9963a' : (y % 3 ? '#2b2a35' : '#3d3b4a'));
  }
  for (let x = 3; x <= 24; x++) for (let y = cy - 2; y <= cy + 2; y++) {                    // рукоять с обмоткой
    const m = ((x - 3) % 5), dd = Math.abs(m - 2) + Math.abs(y - cy);
    let col = dd <= 1 ? '#efe7dc' : '#1f1b2c';
    if (y === cy - 2 && dd > 1) col = '#3a3450';
    px(x, y, col);
  }
  for (let x = 3; x <= 24; x++) { px(x, cy - 3, '#0e0c18'); px(x, cy + 3, '#0e0c18'); }
  px(13, cy, '#f4d27a'); px(14, cy, '#c9963a');
  for (let y = cy - 3; y <= cy + 3; y++) { px(1, y, '#0e0c18'); px(2, y, y === cy - 3 || y === cy + 3 ? '#0e0c18' : '#c9963a'); }
  // ветка сакуры обвивает рукоять (спереди видна половина витка)
  for (let x = 2; x <= 40; x++) { const a = x / 2.4, y = Math.round(cy + Math.sin(a) * 4); if (Math.cos(a) > -.2) px(x, y, '#6b3a2e'); }
  const flower = (fx, fy) => { [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, 1]].forEach(([dx, dy], i) => px(fx + dx, fy + dy, i < 4 ? '#ffb3cf' : '#ff8fbf')); px(fx, fy, '#ffe27a'); };
  flower(6, cy - 4); flower(15, cy + 4); flower(22, cy - 5); flower(34, cy + 3);
  [[10, cy + 3], [19, cy - 4], [37, cy + 2]].forEach(([x, y]) => { px(x, y, '#7ccf86'); px(x + 1, y, '#4f9a5c'); });
  return { c, w, h, cx: 45, cy, data: g.getImageData(0, 0, w, h).data };
})();
const KB = 100, katBuf = makeCanvas(KB, KB), katCtx = katBuf.getContext('2d'), katImg = katCtx.createImageData(KB, KB);
function drawKatana(g, x, y, ang, alpha = 1) {
  // поворот без размытия: для каждого пикселя ищем, какой пиксель катаны сюда попадает
  const d = katImg.data; d.fill(0);
  const cs = Math.cos(-ang), sn = Math.sin(-ang), half = KB / 2;
  for (let j = 0; j < KB; j++) for (let i = 0; i < KB; i++) {
    const dx = i - half + .5, dy = j - half + .5;
    const sx = Math.floor(dx * cs - dy * sn + KAT.cx), sy = Math.floor(dx * sn + dy * cs + KAT.cy);
    if (sx < 0 || sy < 0 || sx >= KAT.w || sy >= KAT.h) continue;
    const s = (sy * KAT.w + sx) * 4; if (!KAT.data[s + 3]) continue;
    const p = (j * KB + i) * 4; d[p] = KAT.data[s]; d[p + 1] = KAT.data[s + 1]; d[p + 2] = KAT.data[s + 2]; d[p + 3] = 255;
  }
  katCtx.putImageData(katImg, 0, 0);
  g.globalAlpha = alpha; g.drawImage(katBuf, Math.round(x - half), Math.round(y - half)); g.globalAlpha = 1;
}

// ===== Расстановка игроков по кругу =====
const RING = { cx: 214, cy: 158, rx: 138, ry: 56 };
const KATANA_HOME = { x: 212, y: 140 };
let SLOTS = [];
function layout(n) {
  // ты всегда снизу, остальные по часовой стрелке
  SLOTS = [];
  for (let k = 0; k < n; k++) {
    const a = Math.PI + k * Math.PI * 2 / n;
    const x = Math.round(RING.cx + RING.rx * Math.sin(a)), y = Math.round(RING.cy - RING.ry * Math.cos(a));
    const s = .82 + .18 * (y - (RING.cy - RING.ry)) / (2 * RING.ry);
    const isl = {}; for (const m of ['calm', 'worry', 'happy']) isl[m] = [genIsland(k, s, 0, m), genIsland(k, s, 1, m)];
    SLOTS.push({ x, y, s, phase: k * 1.3, island: isl });
  }
}

// ===== Состояние сцены =====
let players = [];   // { name, look, lives, max, me, dead }
let turnSlot = -1;
const kat = { x: KATANA_HOME.x, y: KATANA_HOME.y, ang: Math.PI / 2, mode: 'idle', trail: [], bob: 0 };
let petals = [], nearPetals = [], streaks = [], sparks = [], slashes = [], beams = [];
let fxp = {};        // эффекты на игроках: отскок, вспышка, подъём, трещины
let freeze = 0, zoom = 1, zoomTo = 1, shake = 0, frame = 0, running = false;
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
    el.querySelector('.nm').textContent = p.name;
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
  if (frameAcc < 15.5) return;
  frameAcc = Math.min(16.7, frameAcc - 16.67);
  frame++;
  const t = frame / 60;

  // --- камера: глубина от мыши, зум и тряска
  mouse.sx += ((parallaxOn ? mouse.x : 0) - mouse.sx) * .05; mouse.sy += ((parallaxOn ? mouse.y : 0) - mouse.sy) * .05;
  layers.forEach(l => {
    const d = +l.dataset.depth;
    l.style.transform = `translate(${(-mouse.sx * 16 * d).toFixed(2)}px, ${(-mouse.sy * 9 * d + Math.sin(t * .4) * 2 * d).toFixed(2)}px) scale(1.04)`;
  });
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
    const pos = slotPos(i), f = fxp[i], mood = f.hurt > 0 || (players[i] && players[i].dead) ? 'worry' : f.ascend ? 'happy' : 'calm';
    const isl = SLOTS[i].island[mood][(Math.floor(t * .7 + i * .37) % 5 === 0) ? 1 : 0];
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
      if (f.hurt > 0) { pose.face = 'hurt'; pose.breath = false; pose.blink = false; }
      if (f.ascend) { pose.face = 'happy'; pose.arms = 'up'; pose.kneel = 0; pose.breath = false; pose.blink = false; }
      if (f.flash > 0) pose.white = true;
      const spr = sprite(i, pose);
      if (f.ascend) { g.fillStyle = 'rgba(255,170,210,.5)'; g.fillRect(Math.round(pos.x - 8), Math.round(pos.base - 1), 16, 2); }
      g.drawImage(spr, Math.round(pos.x - CW / 2), Math.round(pos.y - CH + 1));
      if (f.hurt > 0) f.hurt--; if (f.flash > 0) f.flash--;
    }
    g.globalAlpha = 1;
    const el = $('tag' + i);
    if (el) { el.style.left = pos.x / W * 100 + '%'; el.style.top = (pos.y - CH - 1) / H * 100 + '%'; }
  };
  const behind = order.filter(i => SLOTS[i].y <= kat.y), front = order.filter(i => SLOTS[i].y > kat.y);
  behind.forEach(drawSlot);
  updateKatana(t);
  kat.trail.forEach((a, k) => drawKatana(g, kat.x, kat.y + kat.bob, a, .12 + k * .05));
  drawKatana(g, kat.x, kat.y + kat.bob, kat.ang);
  front.forEach(drawSlot);

  // лепестки среднего плана
  if (frame % 4 === 0) spawnPetal(false);
  for (const p of petals) {
    p.life++;
    if (p.orbit) {                             // кружатся вокруг игрока (лучший ответ)
      const c = slotPos(p.orbit.i); p.orbit.a += p.orbit.v; p.orbit.r += (p.orbit.r0 - p.orbit.r) * .05;
      p.x = c.x + Math.cos(p.orbit.a) * p.orbit.r; p.y = c.y - 14 + Math.sin(p.orbit.a) * p.orbit.r * .45 - p.orbit.h;
      p.orbit.h += p.orbit.hv; if (Math.abs(p.orbit.h) > 26) p.orbit.hv *= -1;
    } else {
      p.vx += (.45 - p.vx) * .01; p.vy += Math.sin(t * 2 + p.ph) * .006;
      p.x += p.vx + Math.sin(t * 3 + p.ph) * .12; p.y += p.vy;
    }
    if (!p.orbit && p.life > p.max - 40 && (p.life + (p.ph * 10 | 0)) % 3 === 0) continue;
    g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.big ? 2 : 1, 1);
    if (p.big && (frame + (p.ph * 10 | 0)) % 20 < 10) g.fillRect(Math.round(p.x), Math.round(p.y) + 1, 1, 1);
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
  const tf = Math.floor(frame / 9) % TREE_FRAMES, tw = IMG.tree.width / TREE_FRAMES;
  n.drawImage(IMG.tree, tf * tw, 0, tw, IMG.tree.height, -16, -22, tw, IMG.tree.height);
  const sw = t * 1.3;
  drawSway(n, IMG.branch_top, W - IMG.branch_top.width + 6, -8, 1.5, sw);
  drawSway(n, IMG.branch_hang, 300, -6, 2.4, sw + 1);
  drawSway(n, IMG.branch_small, 140, -16, 1.8, sw + 2);
  if (frame % 22 === 0) spawnPetal(true);
  for (const p of nearPetals) {
    p.life++; p.vx += (.9 - p.vx) * .01; p.x += p.vx + Math.sin(t * 2 + p.ph) * .25; p.y += p.vy + Math.cos(t * 1.7 + p.ph) * .1;
    n.fillStyle = p.c; n.fillRect(Math.round(p.x), Math.round(p.y), 3, 2);
    n.fillStyle = 'rgba(255,255,255,.35)'; n.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
  }
  nearPetals = nearPetals.filter(p => p.x < W + 10 && p.y < H + 10 && p.life < p.max);

  // --- эффекты: полосы ветра, разрезы
  if (Math.random() < .03) streaks.push({ x: -20, y: 10 + Math.random() * 200, len: 8 + Math.random() * 16, v: 2.5 + Math.random() * 2 });
  for (const s of streaks) { s.x += s.v; fx.fillStyle = 'rgba(235,245,255,.35)'; fx.fillRect(Math.round(s.x), Math.round(s.y), Math.round(s.len), 1); }
  streaks = streaks.filter(s => s.x < W + 30);
  for (const sl of slashes) drawSlash(fx, sl);
  slashes = slashes.filter(s => s.life > 0);
}

// ===== Катана: парит, медленно вращается по часовой, на ходу поворачивается к игроку =====
function updateKatana(t) {
  kat.bob = kat.mode === 'strike' ? 0 : Math.sin(t * 1.5) * 2.5;
  const prev = kat.ang;
  if (kat.mode === 'idle') kat.ang += .012;
  else if (kat.mode === 'aim' && turnSlot >= 0) {
    const p = slotPos(turnSlot), target = Math.atan2(p.y - 14 - kat.y, p.x - kat.x);
    let diff = (target - kat.ang) % (Math.PI * 2); if (diff < 0) diff += Math.PI * 2;
    if (diff > Math.PI * 1.94) diff -= Math.PI * 2;       // цель чуть позади: просто доворачиваем
    kat.ang += diff > 0 ? Math.min(diff, .03 + diff * .1) : diff * .2;
    kat.ang += Math.sin(t * 3) * .003;
  }
  if (Math.abs(kat.ang - prev) > .06) { kat.trail.push(prev); if (kat.trail.length > 4) kat.trail.shift(); }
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

// ===== Столб розового света (лучший ответ) =====
function drawBeam(f, b, t) {
  b.life++; const k = Math.min(1, b.life / 20) * (b.fade != null ? b.fade : 1);
  const p = slotPos(b.i), half = 9 + Math.sin(t * 6) * 1.5;
  for (let y = 0; y < p.base + 2; y++) for (let x = -Math.ceil(half) - 3; x <= Math.ceil(half) + 3; x++) {
    const ax = Math.abs(x), edge = ax > half;
    if (edge && BAYER[(y % 4) * 4 + ((x + 64) % 4)] > (half + 3 - ax) * 4) continue;
    const a = (edge ? .35 : ax < 3 ? .9 : .6) * k * (0.75 + 0.25 * Math.sin(y / 6 - t * 8));
    f.fillStyle = `rgba(255,${ax < 3 ? 226 : 128},${ax < 3 ? 240 : 190},${a.toFixed(3)})`;
    f.fillRect(Math.round(p.x + x), y, 1, 1);
  }
  const hy = Math.round(p.y - CH - 2);     // нимб над головой
  for (let a = 0; a < 6.28; a += .2) { f.fillStyle = `rgba(255,226,122,${k})`; f.fillRect(Math.round(p.x + Math.cos(a + t * 2) * 7), Math.round(hy + Math.sin(a + t * 2) * 2), 1, 1); }
}

function flashScreen(op, ms) {
  const fl = $('flash'); fl.style.transition = 'none'; fl.style.opacity = op;
  requestAnimationFrame(() => requestAnimationFrame(() => { fl.style.transition = `opacity ${ms}ms`; fl.style.opacity = 0; }));
}
function bigText(text, color) {
  const z = $('zan'); z.textContent = text; z.style.color = color || '#fff';
  z.classList.remove('show'); void z.offsetWidth; z.classList.add('show');
}

// ===== Лучший ответ: зум, подъём в розовом свете, маленький ураган вокруг игрока =====
async function ascend(i) {
  const f = fxp[i], p = slotPos(i), R = theme.rarity[4];
  kat.mode = 'idle';
  // катана отлетает в сторону от игрока, чтобы не закрывать его
  const away = Math.atan2(KATANA_HOME.y - p.y, KATANA_HOME.x - p.x), aw = { x: KATANA_HOME.x + Math.cos(away) * 34, y: KATANA_HOME.y + Math.sin(away) * 22 };
  tween(500, q => { kat.x = lerp(KATANA_HOME.x, aw.x, ease(q)); kat.y = lerp(KATANA_HOME.y, aw.y, ease(q)); });
  focus(p.x, p.y - 22, 1); zoomTo = 1.3; world.classList.add('enlight');
  f.ascend = true;
  const beam = { i, life: 0 }; beams.push(beam);
  bigText(R.kanji, R.color);
  for (let k = 0; k < 70; k++) petals.push({ x: p.x, y: p.y, vx: 0, vy: 0, ph: 0, c: k % 5 ? theme.petals[k % 4] : '#fff3f8', big: k % 3 === 0, life: 0, max: 400,
    orbit: { i, a: Math.random() * 6.28, v: .12 + Math.random() * .1, r: 40, r0: 12 + Math.random() * 14, h: Math.random() * 30 - 6, hv: -.08 + Math.random() * .16 } });
  await tween(900, q => { f.ky = -18 * easeOut(q); });
  for (let k = 0; k < 40; k++) sparks.push({ x: p.x + (Math.random() - .5) * 30, y: p.y - 20 + (Math.random() - .5) * 30, vx: (Math.random() - .5) * .6, vy: -.3 - Math.random() * .5, life: 60 + Math.random() * 40, size: 1, c: k % 2 ? '#ffe27a' : '#ffd1e3', grav: -.002, drag: .99 });
  await sleep(1500);
  flashScreen(.5, 500); shake = 6;
  petals.forEach(pt => { if (pt.orbit && pt.orbit.i === i) { const a = pt.orbit.a; pt.orbit = null; pt.vx = Math.cos(a) * 2.5; pt.vy = Math.sin(a) * 1.5 - .5; pt.max = pt.life + 60; } });
  await tween(600, q => { f.ky = -18 * (1 - ease(q)); beam.fade = 1 - q; });
  beams = beams.filter(b => b !== beam);
  f.ascend = false; f.ky = 0; zoomTo = 1; cam.kTo = 0; world.classList.remove('enlight');
  await tween(400, q => { kat.x = lerp(aw.x, KATANA_HOME.x, ease(q)); kat.y = lerp(aw.y, KATANA_HOME.y, ease(q)); });
  kat.mode = 'aim';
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
  const a0 = kat.ang, aT = a0 + (((ang - a0) % 6.283) + 6.283) % 6.283;
  // 1) замах: поворачивается к цели, отводится назад, по клинку пробегает блик
  await tween(360, q => { const e = ease(q); kat.ang = lerp(a0, aT, e); kat.x = from.x - dx * 12 * e; kat.y = from.y - dy * 12 * e; });
  for (let k = 0; k < 6; k++) sparks.push({ x: kat.x + dx * 30, y: kat.y + dy * 30, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, life: 12, size: 1, c: '#ffffff', grav: 0 });
  await sleep(140);
  // 2) рывок насквозь
  let hit = false;
  p = slotPos(i);
  const sx = kat.x, sy = kat.y, ex = p.x + dx * 70, ey = p.y - 14 + dy * 70;
  await tween(120, q => {
    kat.x = lerp(sx, ex, q); kat.y = lerp(sy, ey, q);
    for (let k = 0; k < 5; k++) sparks.push({ x: kat.x - dx * k * 7, y: kat.y - dy * k * 7, vx: 0, vy: 0, life: 9, size: 1, c: k % 2 ? '#ffffff' : '#ff9cc4', grav: 0 });
    if (!hit && q > .55) { hit = true; impact(i, p, dx, dy); }
  });
  await sleep(600);
  // 3) возвращается в центр, крутясь по часовой
  const bx = kat.x, by = kat.y, ba = kat.ang;
  await tween(650, q => { const e = ease(q); kat.x = lerp(bx, KATANA_HOME.x, e); kat.y = lerp(by, KATANA_HOME.y, e); kat.ang = ba + e * Math.PI * 4; });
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
    kat.mode = 'idle'; kat.x = KATANA_HOME.x; kat.y = KATANA_HOME.y; beams = []; petals = petals.filter(p => !p.orbit); renderTags();
  },
  setTurn(i) { turnSlot = i; kat.mode = 'aim'; updateTags(); },
  idle() { turnSlot = -1; kat.mode = 'idle'; updateTags(); },
  updateTags, bubble, ascend, sparkle, pierce, crack, eliminate,
  setParallax(on) { parallaxOn = on; },
  theme
};
