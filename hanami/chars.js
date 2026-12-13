// =====================================================================
//  chars.js: пиксельные персонажи и их кастомизация
//  Персонаж собирается из слоёв: волосы сзади, хвост, ноги, одежда,
//  руки, голова, лицо, уши, волосы спереди, аксессуар. Потом контур.
// =====================================================================
const CW = 24, CH = 34;   // размер спрайта персонажа в пикселях

// ---------- Цвета ----------
const SKIN = ['#ffe0c7', '#f9cfae', '#efb98f', '#d99a6c', '#b97a4e', '#8d5a36', '#6a4026', '#4a2c1b',
              '#f3d9e6', '#c9e8d6', '#9fd8e0', '#6fb3d2', '#4a86b8', '#7ccfb8', '#e89b8b', '#c7b3f0'];
const HAIR = ['#2a2230', '#5a3a26', '#8a5a34', '#c98d4e', '#f1d38a', '#f6f1e6', '#9aa0ad', '#d8443c',
              '#ff8fbf', '#b78cff', '#5aa8ff', '#5fd2a8', '#9be29a', '#ff9f43', '#3b4ea8', '#7a1f3d'];
const EYES = ['#3b6fd8', '#2f9e6a', '#8a5a34', '#c0392b', '#9b59b6', '#f1c40f', '#1abc9c', '#e84393', '#2a2230', '#ff8c00'];
const CLOTH = ['#e9e4ef', '#2a2a3a', '#d8443c', '#e8833a', '#f1c84b', '#5fae5a', '#2f8f83', '#3d7dd8',
               '#2b3f8c', '#7d4ccf', '#e66fa5', '#8a5a34', '#c9b48a', '#6b6f7d', '#a02c4a', '#1f5c45'];
const SHOE_COL = ['#3b2a22', '#1e1e2a', '#e9e4ef', '#8a5a34', '#c0392b', '#3d7dd8', '#9aa0ad', '#c9963a'];

// ---------- Варианты ----------
const RACES = [
  { id: 'human', ru: 'Человек', en: 'Human' },
  { id: 'elf', ru: 'Эльф', en: 'Elf' },
  { id: 'fish', ru: 'Рыболюд', en: 'Fishfolk' },
  { id: 'cat', ru: 'Кошколюд', en: 'Catfolk' },
  { id: 'fox', ru: 'Лис-оборотень', en: 'Foxfolk' },
  { id: 'wolf', ru: 'Волколюд', en: 'Wolffolk' },
  { id: 'bunny', ru: 'Зайцелюд', en: 'Bunnyfolk' }
];
const HAIRSTYLES = [
  ['short', 'Короткая', 'Short'], ['spiky', 'Ёжик', 'Spiky'], ['messy', 'Растрёпанная', 'Messy'], ['bob', 'Каре', 'Bob'],
  ['long', 'Длинные', 'Long'], ['pony', 'Хвост', 'Ponytail'], ['twin', 'Два хвоста', 'Twin tails'], ['bun', 'Пучок', 'Bun'],
  ['mohawk', 'Ирокез', 'Mohawk'], ['side', 'Чёлка набок', 'Side swept'], ['afro', 'Афро', 'Afro'], ['wavy', 'Волнистые', 'Wavy'],
  ['topknot', 'Самурайский пучок', 'Topknot'], ['hime', 'Химэ', 'Hime cut'], ['wolfcut', 'Вульфкат', 'Wolf cut'], ['bald', 'Лысый', 'Bald']
];
const TOPS = [
  ['tee', 'Футболка', 'T-shirt'], ['hoodie', 'Худи', 'Hoodie'], ['kimono', 'Кимоно', 'Kimono'], ['armor', 'Доспех', 'Armor'],
  ['robe', 'Мантия', 'Robe'], ['jacket', 'Куртка', 'Jacket'], ['tank', 'Майка', 'Tank top'], ['ninja', 'Ниндзя', 'Ninja'],
  ['sailor', 'Матроска', 'Sailor'], ['haori', 'Хаори', 'Haori'], ['sweater', 'Свитер', 'Sweater'], ['vest', 'Жилет', 'Vest']
];
const BOTTOMS = [
  ['pants', 'Брюки', 'Pants'], ['shorts', 'Шорты', 'Shorts'], ['skirt', 'Юбка', 'Skirt'], ['hakama', 'Хакама', 'Hakama'],
  ['leggings', 'Леггинсы', 'Leggings'], ['cargo', 'Карго', 'Cargo'], ['longskirt', 'Длинная юбка', 'Long skirt'], ['greaves', 'Латы', 'Greaves']
];
const SHOES = [['boots', 'Сапоги', 'Boots'], ['sneakers', 'Кеды', 'Sneakers'], ['sandals', 'Сандалии', 'Sandals'], ['geta', 'Гэта', 'Geta'], ['bare', 'Босиком', 'Barefoot'], ['armored', 'Латные', 'Armored']];
const ACCS = [
  ['none', 'Нет', 'None'], ['headband', 'Повязка', 'Headband'], ['glasses', 'Очки', 'Glasses'], ['mask', 'Маска кицунэ', 'Kitsune mask'],
  ['kasa', 'Соломенная шляпа', 'Straw hat'], ['crown', 'Корона', 'Crown'], ['patch', 'Повязка на глаз', 'Eye patch'], ['scarf', 'Шарф', 'Scarf'],
  ['flower', 'Цветок', 'Flower'], ['horns', 'Рога они', 'Oni horns'], ['halo', 'Нимб', 'Halo'], ['facemask', 'Маска на лицо', 'Face mask']
];

// Описание всех настроек (для экрана кастомизации)
const CUSTOM = [
  { key: 'race', ru: 'Раса', en: 'Race', list: RACES.map(r => [r.id, r.ru, r.en]) },
  { key: 'skin', ru: 'Кожа', en: 'Skin', colors: SKIN },
  { key: 'hair', ru: 'Причёска', en: 'Hair', list: HAIRSTYLES },
  { key: 'hairColor', ru: 'Цвет волос', en: 'Hair color', colors: HAIR },
  { key: 'eyes', ru: 'Глаза', en: 'Eyes', colors: EYES },
  { key: 'top', ru: 'Верх', en: 'Top', list: TOPS },
  { key: 'topColor', ru: 'Цвет верха', en: 'Top color', colors: CLOTH },
  { key: 'bottom', ru: 'Низ', en: 'Bottom', list: BOTTOMS },
  { key: 'bottomColor', ru: 'Цвет низа', en: 'Bottom color', colors: CLOTH },
  { key: 'shoes', ru: 'Обувь', en: 'Shoes', list: SHOES },
  { key: 'shoeColor', ru: 'Цвет обуви', en: 'Shoe color', colors: SHOE_COL },
  { key: 'acc', ru: 'Аксессуар', en: 'Accessory', list: ACCS }
];

function randomLook(seed) {
  const r = seed == null ? Math.random : mulberry(seed);
  const pick = a => a[Math.floor(r() * a.length)];
  const race = pick(RACES).id;
  return {
    race, skin: race === 'fish' ? pick(SKIN.slice(9, 14)) : pick(SKIN.slice(0, 8)),
    hair: pick(HAIRSTYLES)[0], hairColor: pick(HAIR), eyes: pick(EYES),
    top: pick(TOPS)[0], topColor: pick(CLOTH), bottom: pick(BOTTOMS)[0], bottomColor: pick(CLOTH),
    shoes: pick(SHOES)[0], shoeColor: pick(SHOE_COL), acc: r() < .45 ? 'none' : pick(ACCS)[0]
  };
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- Работа с цветом ----------
function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function toHex(c) { return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function shade(h, k) { const c = rgb(h); return toHex(k < 0 ? c.map(v => v * (1 + k)) : c.map(v => v + (255 - v) * k)); }
function mix(a, b, k) { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * k)); }

// ---------- Причёски: '#' = волосы спереди. Строки начинаются с 2-го ряда ----------
// Голова занимает столбцы 6..17 и ряды 6..17.
const HAIR_FRONT = {
  short:  ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....###.#.##.#.###', '.....##..........##', '.....#............#'],
  spiky:  ['.......#..#..#..#', '.......##.##.##.##', '......############', '.....##############', '....################', '.....##############', '.....##############', '.....##.#.####.#.##', '.....#............#'],
  messy:  ['', '.........#...#', '........###.###.#', '.......##########', '......############', '.....##############', '.....##############', '.....####.###.#.###', '.....##.#......#.##', '.....#............#', '.....#............#'],
  bob:    ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....##############', '.....###........###', '.....##..........##', '.....##..........##', '.....##..........##', '.....###........###', '......##........##'],
  long:   ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....######.#######', '.....###.........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....#............#'],
  pony:   ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....###.####.#####', '.....##..........##', '.....#............#'],
  twin:   ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....####.####.####', '.....##..........##', '.....#............#'],
  bun:    ['.........######', '........########', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....######.#######', '.....##..........##', '.....#............#'],
  mohawk: ['...........##', '...........##', '..........####', '..........####', '..........####', '......############'],
  side:   ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....#########.####', '.....#######.....##', '.....#####.......##', '.....####.........#', '.....##'],
  afro:   ['.......##########', '.....##############', '....################', '...##################', '...##################', '...##################', '...##################', '...######.####.######', '...####..........####', '...###............###', '....##............##'],
  wavy:   ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....####.##.######', '.....###.........##', '....##...........###', '....##............##', '.....##...........##', '....##............##', '....##...........##', '.....##...........##', '....##............##', '.....#.............#'],
  topknot:['..........####', '..........####', '...........##', '.......##########', '......############', '.....##############', '.....##############', '.....##.########.##', '.....#............#'],
  hime:   ['', '', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....##############', '.....###........###', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##', '.....##..........##'],
  wolfcut:['', '.........#..#', '........########', '.......##########', '......############', '.....##############', '.....##############', '.....###.##.##.####', '.....##.#........##', '.....##..........##', '.....##...........#', '......#...........#'],
  bald:   []
};
// длина волос сзади (до какого ряда)
const HAIR_BACK = { long: 27, wavy: 28, hime: 27, bob: 16, pony: 0, twin: 0, wolfcut: 19, side: 13, messy: 12, short: 11, spiky: 11, afro: 15, topknot: 11, bun: 12, mohawk: 0, bald: 0 };

// ---------- Сборка спрайта ----------
const OUTLINE = '#171328';
function drawCharacter(look, pose = {}) {
  const g = Array.from({ length: CH }, () => Array(CW).fill(null));
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < CW && y < CH && c) g[y][x] = c; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  const dy = pose.breath ? 1 : 0;                       // дыхание: верх тела на 1 пиксель ниже
  const skin = look.skin, skinS = shade(skin, -.18), skinL = shade(skin, .25);
  const hair = look.hairColor, hairS = shade(hair, -.28), hairL = shade(hair, .28);
  const top = look.topColor, topS = shade(top, -.25), topL = shade(top, .22);
  const bot = look.bottomColor, botS = shade(bot, -.25);
  const shoe = look.shoeColor, shoeS = shade(shoe, -.3);
  const isBeast = ['cat', 'fox', 'wolf', 'bunny'].includes(look.race);

  // 1. Волосы сзади
  const back = HAIR_BACK[look.hair] || 0;
  if (back) for (let y = 9 + dy; y <= back + dy; y++) {
    const narrow = y > 22 ? 1 : 0;
    for (let x = 5 + narrow; x <= 18 - narrow; x++) set(x, y, (x + y) % 5 === 0 ? hairS : shade(hair, -.12));
  }
  if (look.hair === 'pony') for (let y = 8; y <= 22; y++) { const x = 18 + Math.round(Math.sin(y / 3) * .8); set(x, y + dy, hair); set(x + 1, y + dy, hairS); }
  if (look.hair === 'twin') for (let y = 8; y <= 21; y++) { set(4, y + dy, hair); set(3, y + dy, hairS); set(19, y + dy, hair); set(20, y + dy, hairS); }

  // 2. Хвост (зверолюди)
  if (isBeast) {
    const tc = look.race === 'wolf' ? shade(hair, -.05) : hair;
    const tail = { cat: [[18, 25], [19, 24], [20, 23], [20, 22], [21, 21], [21, 20]], fox: [[18, 25], [19, 24], [19, 23], [20, 24], [20, 23], [20, 22], [21, 23], [21, 22], [21, 21], [22, 21], [22, 20], [21, 20]],
      wolf: [[18, 25], [19, 25], [19, 24], [20, 24], [20, 23], [21, 23], [21, 22], [22, 22]], bunny: [[18, 26], [19, 26], [18, 25], [19, 25]] }[look.race];
    tail.forEach(([x, y], i) => set(x, y, look.race === 'fox' && i > 8 ? '#fff6ee' : look.race === 'bunny' ? '#fff6ee' : (i % 3 ? tc : shade(tc, -.2))));
  }

  // 3. Ноги и низ
  const legTop = 26;
  const legSkin = (x, y) => set(x, y, x % 3 === 2 ? skinS : skin);
  // ноги
  for (let y = legTop; y <= 30; y++) { for (let x = 8; x <= 10; x++) legSkin(x, y); for (let x = 13; x <= 15; x++) legSkin(x, y); }
  const B = look.bottom;
  if (B === 'pants' || B === 'cargo' || B === 'leggings' || B === 'greaves') {
    rect(8, legTop - 1, 15, legTop, bot);
    for (let y = legTop + 1; y <= 30; y++) { rect(8, y, 10, y, bot); rect(13, y, 15, y, bot); set(10, y, botS); set(15, y, botS); }
    if (B === 'cargo') { set(8, 28, botS); set(9, 28, botS); set(14, 28, botS); set(15, 28, botS); }
    if (B === 'leggings') for (let y = legTop + 1; y <= 30; y++) { set(8, y, botS); set(15, y, botS); }
    if (B === 'greaves') for (let y = legTop + 1; y <= 30; y += 2) { rect(8, y, 10, y, '#c9ced8'); rect(13, y, 15, y, '#c9ced8'); }
  } else if (B === 'shorts') {
    rect(8, legTop - 1, 15, legTop + 1, bot); rect(8, legTop + 2, 10, legTop + 2, botS); rect(13, legTop + 2, 15, legTop + 2, botS);
  } else if (B === 'skirt') {
    rect(8, legTop - 1, 15, legTop, bot); rect(7, legTop + 1, 16, legTop + 2, bot); for (let x = 7; x <= 16; x += 2) set(x, legTop + 2, botS);
  } else if (B === 'longskirt' || B === 'hakama') {
    rect(8, legTop - 1, 15, legTop, bot); for (let y = legTop + 1; y <= 30; y++) rect(7, y, 16, y, bot);
    for (let y = legTop + 1; y <= 30; y++) { set(9, y, botS); set(14, y, botS); if (B === 'hakama') { set(11, y, botS); set(12, y, botS); } }
    if (B === 'hakama') { set(11, 30, null); set(12, 30, null); }
  }
  // обувь
  const S = look.shoes;
  if (S !== 'bare') {
    const sc = S === 'armored' ? '#c9ced8' : shoe, sS = S === 'armored' ? '#8a90a0' : shoeS;
    if (S === 'boots' || S === 'armored') { rect(8, 29, 10, 30, sc); rect(13, 29, 15, 30, sc); }
    rect(7, 31, 10, 32, sc); rect(13, 31, 16, 32, sc); rect(7, 32, 10, 32, sS); rect(13, 32, 16, 32, sS);
    if (S === 'sneakers') { set(7, 32, '#ffffff'); set(16, 32, '#ffffff'); set(9, 31, '#ffffff'); set(14, 31, '#ffffff'); }
    if (S === 'sandals') { rect(7, 31, 10, 31, skin); rect(13, 31, 16, 31, skin); set(9, 31, sc); set(14, 31, sc); }
    if (S === 'geta') { rect(7, 31, 10, 31, skin); rect(13, 31, 16, 31, skin); rect(7, 32, 10, 32, '#8a5a34'); rect(13, 32, 16, 32, '#8a5a34'); set(9, 31, '#c0392b'); set(14, 31, '#c0392b'); }
  } else { rect(7, 31, 10, 32, skin); rect(13, 31, 16, 32, skin); set(10, 32, skinS); set(16, 32, skinS); }

  // 4. Туловище и руки
  const T = look.top, u = dy;
  const armsUp = pose.armsUp;
  const sleeveLong = !['tee', 'tank', 'vest'].includes(T);
  // руки
  const armRows = armsUp ? [13, 14, 15, 16, 17, 18, 19] : [19, 20, 21, 22, 23, 24];
  for (const y of armRows) {
    const yy = y + u;
    const isHand = armsUp ? y <= 14 : y >= 24;
    const sleeve = !isHand && (sleeveLong || (armsUp ? y >= 18 : y <= 20)) && T !== 'tank';
    const cl = sleeve ? (T === 'armor' ? '#aab1c0' : top) : skin, cs = sleeve ? (T === 'armor' ? '#7c8496' : topS) : skinS;
    if (T === 'kimono' || T === 'haori' || T === 'robe') { if (!isHand && !armsUp) { set(4, yy, cl); } }
    set(5, yy, cl); set(6, yy, cs); set(17, yy, cl); set(18, yy, cs);
  }
  if (!armsUp) { rect(5, 25 + u, 6, 25 + u, skin); rect(17, 25 + u, 18, 25 + u, skin); set(6, 25 + u, skinS); set(18, 25 + u, skinS); }
  // туловище
  for (let y = 19; y <= 25; y++) for (let x = 7; x <= 16; x++) {
    let c = x >= 15 ? topS : x <= 8 ? topL : top;
    if (y === 19 && (x === 7 || x === 16)) continue;
    if (T === 'tank' && y <= 20 && (x <= 8 || x >= 15)) c = x >= 15 ? skinS : skin;
    if (T === 'armor') { c = (y % 2 ? '#aab1c0' : '#c9ced8'); if (x >= 15) c = '#7c8496'; if (x === 11 || x === 12) c = top; }
    if (T === 'hoodie' && y === 23 && x >= 9 && x <= 14) c = topS;          // карман
    if (T === 'jacket' && (x === 11 || x === 12)) c = '#e9e4ef';             // рубашка под курткой
    if (T === 'vest' && (x >= 10 && x <= 13)) c = '#e9e4ef';
    if (T === 'sweater' && y % 2 === 0) c = shade(c, -.08);
    if (T === 'ninja') c = x >= 15 ? '#141420' : '#232335';
    set(x, y + u, c);
  }
  if (T === 'kimono' || T === 'haori' || T === 'robe') {
    // запах кимоно (V) и пояс оби
    for (let i = 0; i < 5; i++) { set(9 + i, 19 + i + u, '#f3efe6'); set(14 - i, 19 + i + u, topS); }
    if (T !== 'haori') rect(7, 24 + u, 16, 24 + u, T === 'robe' ? '#c9963a' : '#c0392b');
    if (T === 'haori') { for (let y = 19; y <= 25; y++) { set(11, y + u, '#2a2230'); set(12, y + u, '#2a2230'); } for (let x = 7; x <= 16; x += 3) set(x, 25 + u, '#ffffff'); }
    if (T === 'robe') for (let y = 26; y <= 30; y++) rect(7, y, 16, y, y % 2 ? top : topS);
  }
  if (T === 'sailor') { rect(7, 19 + u, 16, 20 + u, '#2b3f8c'); set(11, 21 + u, '#d8443c'); set(12, 21 + u, '#d8443c'); set(11, 22 + u, '#d8443c'); }
  if (T === 'hoodie') { rect(8, 18 + u, 15, 18 + u, topS); set(10, 20 + u, '#e9e4ef'); set(13, 20 + u, '#e9e4ef'); }
  // шея
  rect(10, 18 + u, 13, 18 + u, skinS);

  // 5. Голова
  const hy = 6 + u;
  const headRows = [[8, 15], [7, 16], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [7, 16], [8, 15]];
  headRows.forEach(([a, b], i) => { for (let x = a; x <= b; x++) set(x, hy + i, x === b || i === 11 ? skinS : (x === a + 1 && i > 3 && i < 8 ? skinL : skin)); });
  // уши
  if (look.race === 'human' || isBeast) { set(5, hy + 7, skin); set(18, hy + 7, skinS); }
  if (look.race === 'elf') { [[5, 7], [4, 6], [3, 5], [5, 8], [4, 7]].forEach(([x, y]) => set(x, hy + y, skin)); [[18, 7], [19, 6], [20, 5], [18, 8], [19, 7]].forEach(([x, y]) => set(x, hy + y, skinS)); }
  if (look.race === 'fish') {
    const fin = mix(skin, '#ffffff', .35), finS = shade(skin, -.3);
    [[5, 5], [4, 4], [3, 3], [4, 5], [5, 6], [4, 6], [3, 6], [5, 7], [4, 8]].forEach(([x, y]) => set(x, hy + y, y % 2 ? fin : finS));
    [[18, 5], [19, 4], [20, 3], [19, 5], [18, 6], [19, 6], [20, 6], [18, 7], [19, 8]].forEach(([x, y]) => set(x, hy + y, y % 2 ? fin : finS));
    set(7, hy + 9, skinL); set(16, hy + 9, skinL); set(8, hy + 10, skinS); set(15, hy + 10, skinS);   // чешуйки на щеках
  }
  // 6. Лицо
  const ey = hy + 6;
  if (pose.face === 'hurt') {
    [[8, 0], [9, 1], [9, 0], [8, 1]].forEach(() => {}); set(8, ey, OUTLINE); set(9, ey + 1, OUTLINE); set(15, ey, OUTLINE); set(14, ey + 1, OUTLINE);
    set(11, ey + 3, OUTLINE); set(12, ey + 3, OUTLINE);
  } else if (pose.face === 'happy' || pose.blink) {
    if (pose.face === 'happy') { set(8, ey + 1, OUTLINE); set(9, ey, OUTLINE); set(14, ey, OUTLINE); set(15, ey + 1, OUTLINE); }
    else { rect(8, ey + 1, 9, ey + 1, OUTLINE); rect(14, ey + 1, 15, ey + 1, OUTLINE); }
    set(11, ey + 3, shade(skin, -.4)); set(12, ey + 3, shade(skin, -.4));
  } else {
    const e = look.eyes, eS = shade(e, -.35);
    set(8, ey, '#ffffff'); set(9, ey, e); set(8, ey + 1, eS); set(9, ey + 1, OUTLINE);
    set(14, ey, e); set(15, ey, '#ffffff'); set(14, ey + 1, OUTLINE); set(15, ey + 1, eS);
    set(11, ey + 3, shade(skin, -.4));
  }
  if (look.race !== 'fish') { set(7, ey + 2, mix(skin, '#ff7a9a', .45)); set(16, ey + 2, mix(skin, '#ff7a9a', .45)); }

  // 7. Звериные уши
  if (isBeast) {
    const ec = hair, inner = mix(skin, '#ff9fb8', .4);
    const ears = {
      cat: [[[7, 3], [7, 4], [8, 4], [7, 5], [8, 5], [9, 5]], [[16, 3], [16, 4], [15, 4], [16, 5], [15, 5], [14, 5]]],
      fox: [[[6, 2], [6, 3], [7, 3], [6, 4], [7, 4], [8, 4], [6, 5], [7, 5], [8, 5], [9, 5]], [[17, 2], [17, 3], [16, 3], [17, 4], [16, 4], [15, 4], [17, 5], [16, 5], [15, 5], [14, 5]]],
      wolf: [[[7, 2], [7, 3], [8, 3], [7, 4], [8, 4], [9, 4], [7, 5], [8, 5], [9, 5]], [[16, 2], [16, 3], [15, 3], [16, 4], [15, 4], [14, 4], [16, 5], [15, 5], [14, 5]]],
      bunny: [[[8, 0], [8, 1], [9, 1], [8, 2], [9, 2], [8, 3], [9, 3], [8, 4], [9, 4], [9, 5]], [[15, 0], [15, 1], [14, 1], [15, 2], [14, 2], [15, 3], [14, 3], [15, 4], [14, 4], [14, 5]]]
    }[look.race];
    ears.forEach((side, s) => side.forEach(([x, y], i) => set(x, y + u, i === 3 || i === 4 ? inner : (s ? shade(ec, -.15) : ec))));
  }

  // 8. Волосы спереди
  const rows = HAIR_FRONT[look.hair] || [];
  rows.forEach((row, i) => { for (let x = 0; x < row.length; x++) if (row[x] === '#') { const y = i + 2 + u; set(x, y, x >= 15 ? hairS : (i <= 4 && (x + i) % 4 === 0) ? hairL : hair); } });
  if (look.hair === 'pony') { set(17, 7 + u, '#c0392b'); }
  if (look.hair === 'twin') { set(5, 8 + u, '#ff8fbf'); set(18, 8 + u, '#ff8fbf'); }

  // 9. Аксессуары
  const A = look.acc;
  if (A === 'headband') { for (let x = 5; x <= 18; x++) set(x, 9 + u, x % 4 ? '#e9e4ef' : '#c0392b'); set(19, 10 + u, '#e9e4ef'); set(20, 11 + u, '#e9e4ef'); }
  if (A === 'glasses') { [[7, 0], [8, 0], [9, 0], [10, 0], [13, 0], [14, 0], [15, 0], [16, 0], [11, 0], [12, 0], [7, 1], [10, 1], [13, 1], [16, 1]].forEach(([x, y]) => set(x, ey + y, OUTLINE)); }
  if (A === 'mask') { rect(15, 4 + u, 19, 8 + u, '#fff6ee'); set(16, 6 + u, '#c0392b'); set(18, 6 + u, '#c0392b'); set(17, 8 + u, '#c0392b'); set(15, 4 + u, '#c0392b'); set(19, 4 + u, '#c0392b'); }
  if (A === 'kasa') { for (let i = 0; i < 5; i++) rect(11 - i * 2 - 1, 2 + i + u, 12 + i * 2 + 1, 2 + i + u, i % 2 ? '#c9a45c' : '#e0c07a'); rect(1, 7 + u, 22, 7 + u, '#a8843e'); }
  if (A === 'crown') { rect(8, 3 + u, 15, 4 + u, '#f1c84b'); [8, 11, 12, 15].forEach(x => set(x, 2 + u, '#f1c84b')); set(11, 3 + u, '#d8443c'); set(12, 3 + u, '#5aa8ff'); }
  if (A === 'patch') { rect(13, ey - 1, 16, ey + 1, OUTLINE); for (let x = 6; x <= 17; x++) if (x < 13) set(x, ey - 2 - Math.floor((13 - x) / 3), OUTLINE); }
  if (A === 'scarf') { rect(8, 18 + u, 15, 19 + u, '#d8443c'); rect(15, 20 + u, 16, 23 + u, '#d8443c'); set(16, 23 + u, '#a02c4a'); }
  if (A === 'flower') { set(16, 6 + u, '#ffb3cf'); set(18, 6 + u, '#ffb3cf'); set(17, 5 + u, '#ffb3cf'); set(17, 7 + u, '#ff8fbf'); set(17, 6 + u, '#ffe27a'); }
  if (A === 'horns') { [[8, 4], [8, 3], [7, 2], [15, 4], [15, 3], [16, 2]].forEach(([x, y], i) => set(x, y + u, i % 3 === 2 ? '#fff6ee' : '#e8d9b0')); }
  if (A === 'halo') { rect(9, 0, 14, 0, '#ffe27a'); set(8, 1, '#ffe27a'); set(15, 1, '#ffe27a'); rect(9, 1, 14, 1, null); }
  if (A === 'facemask') { rect(7, ey + 2, 16, ey + 4, '#2a2a3a'); rect(7, ey + 2, 16, ey + 2, '#3a3a4e'); }

  // 10. Контур
  const out = [];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (!g[y][x]) {
    if ((x > 0 && g[y][x - 1]) || (x < CW - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < CH - 1 && g[y + 1][x])) out.push([x, y]);
  }
  out.forEach(([x, y]) => g[y][x] = OUTLINE);

  // в холст
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const cx = c.getContext('2d'), img = cx.createImageData(CW, CH);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (g[y][x]) {
    let col = rgb(g[y][x]);
    if (pose.porcelain) col = col.map(v => v + (238 - v) * pose.porcelain);   // становится похож на фарфор
    if (pose.white) col = [255, 255, 255];
    const p = (y * CW + x) * 4; img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  // трещины "фарфора" после урона
  if (pose.cracks) {
    const r = mulberry(7);
    for (let k = 0; k < pose.cracks; k++) {
      let x = 8 + Math.floor(r() * 8), y = 7 + Math.floor(r() * 18);
      for (let i = 0; i < 9; i++) {
        if (g[y] && g[y][x] && g[y][x] !== OUTLINE) { cx.fillStyle = '#3a2238'; cx.fillRect(x, y, 1, 1); if (g[y][x + 1] && g[y][x + 1] !== OUTLINE) { cx.fillStyle = '#ffd1e3'; cx.fillRect(x + 1, y, 1, 1); } }
        y += 1; x += r() < .5 ? -1 : 1; if (r() < .25) y += 1;
      }
    }
  }
  return c;
}

// Красивое пиксельное сердечко (как на референсе)
const HEART = [
  '..XXX...XXX..',
  '.XaabX.XabbX.',
  'XawaabXabwabX',
  'XawaaabaawabX',
  'XaaaaaaaaaabX',
  '.XbaaaaaaabX.',
  '..XbaaaaabX..',
  '...XbaaabX...',
  '....XbabX....',
  '.....XbX.....',
  '......X......'
];
function heartCanvas(empty) {
  const c = document.createElement('canvas'); c.width = 13; c.height = 11; const g = c.getContext('2d');
  const pal = empty ? { X: '#0b0d1a', a: '#3b3550', b: '#2a2540', w: '#4b4565' } : { X: '#0b0d1a', a: '#ff5fa2', b: '#e01a6e', w: '#ffd6ea' };
  HEART.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
}
const HEART_URL = heartCanvas(false).toDataURL(), HEART_EMPTY_URL = heartCanvas(true).toDataURL();
