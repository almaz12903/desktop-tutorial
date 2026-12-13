// =====================================================================
//  chars.js: пиксельные персонажи и их кастомизация
//  Спрайт 32x40. Персонаж собирается из слоёв (крылья, волосы сзади,
//  хвост, ноги, низ, обувь, верх, руки, голова, лицо, волосы спереди,
//  уши, аксессуары), потом обводится тёмным контуром.
//  У каждой части есть форма и цвет: форма x цвет = сотни вариантов.
// =====================================================================
const CW = 32, CH = 40;
const OY = 2;                // всё тело сдвинуто на 2 пикселя вниз, чтобы уместить уши и нимб
const OUT = '#1c1424';       // цвет контура

// ---------- Работа с цветом ----------
function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function toHex(c) { return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function shade(h, k) { const c = rgb(h); return toHex(k < 0 ? c.map(v => v * (1 + k)) : c.map(v => v + (255 - v) * k)); }
function mix(a, b, k) { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * k)); }
function tones(c) { return { l: shade(c, .28), b: c, s: shade(c, -.2), d: shade(c, -.4) }; }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hashN = n => { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; return (n >>> 0) % 1000 / 1000; };

// ---------- Палитры ----------
const SKIN = ['#ffe6d2', '#fcd7bd', '#f3c39f', '#e5ab82', '#cf9065', '#b37450', '#8e573a', '#6b3f2a', '#4d2d1f',
              '#f6ecef', '#e3e9f7', '#ecdff7', '#dcf1e4', '#c9b9a9'];
const HAIR_C = ['#2b2433', '#4a3426', '#6e4a2f', '#9a6638', '#c98d4e', '#e8c070', '#f5e2a8', '#f4f0e6', '#b9bcc6', '#6d7180',
                '#c43a3a', '#e8733a', '#ff9fc4', '#e0569a', '#b48cff', '#6a4fc8', '#5aa8ff', '#2f5fb8', '#5fd2a8', '#3c8a5a'];
const EYE_C = ['#3b6fd8', '#5aa8ff', '#2f9e6a', '#7cd38a', '#8a5a34', '#c98d4e', '#c0392b', '#ff6b8a',
               '#9b59b6', '#c7a0ff', '#f1c40f', '#ff9f43', '#1abc9c', '#dcdce6', '#2a2230', '#8a90a0'];
const CLOTH_C = ['#f2eee8', '#2b2b3a', '#5c6070', '#c23b3b', '#e8833a', '#f1c84b', '#6fb35f', '#2f8f6f',
                 '#4f8fe0', '#2b4a9a', '#7d4ccf', '#e86fa5', '#f7b8cf', '#8a5a34', '#d8c39a', '#7a2338'];
const SHOE_C = ['#3b2a22', '#6b4a33', '#1f1f2a', '#f2eee8', '#c23b3b', '#2b4a9a', '#7a7f8c', '#c9963a', '#e86fa5', '#2f6b4a', '#9a6638', '#4a3a5a'];
const ACC_C = ['#d8443c', '#ff8fbf', '#f1c84b', '#f2eee8', '#2b2b3a', '#4f8fe0', '#7d4ccf', '#6fb35f', '#e8833a', '#8a5a34', '#c9a0ff', '#5fd2c8'];
const GOLD = '#f2c14e', METAL = '#b8c0cc';

// ---------- Расы ----------
const RACES = [['human', 'Человек', 'Human'], ['cat', 'Кошколюд', 'Catfolk'], ['bunny', 'Зайчик', 'Bunnyfolk'], ['elf', 'Эльф', 'Elf'], ['angel', 'Ангел', 'Angel']];

// ---------- Пол ----------
// Вещи помечены g: 'f' (женские) или 'm' (мужские); без пометки — для всех.
const GENDERS = [['f', 'Девушка', 'Girl'], ['m', 'Парень', 'Guy']];

// ---------- Глаза: 8 форм ----------
const EYES = [['round', 'Круглые', 'Round'], ['sharp', 'Острые', 'Sharp'], ['sleepy', 'Сонные', 'Sleepy'], ['big', 'Большие', 'Big'],
              ['cat', 'Кошачьи', 'Cat'], ['sparkle', 'Сияющие', 'Sparkle'], ['lashes', 'Ресницы', 'Lashes'], ['calm', 'Спокойные', 'Calm']];

// ---------- Причёски: 26 форм ----------
// fr: форма чёлки, side: до какого ряда свисают пряди у лица, back: длина волос сзади
const HAIRS = [
  ['short', 'Короткая', 'Short', { fr: 'messy', side: 12 }],
  ['hero', 'Герой', 'Hero', { fr: 'side', side: 13, ahoge: 1 }],
  ['spiky', 'Шипы', 'Spiky', { fr: 'spiky', side: 12, spikes: 1 }],
  ['bob', 'Каре', 'Bob', { fr: 'straight', side: 16, back: 16 }],
  ['long', 'Длинные', 'Long', { fr: 'parted', side: 22, back: 31 }],
  ['hime', 'Химэ', 'Hime', { fr: 'straight', side: 18, back: 32 }],
  ['pony', 'Хвост', 'Ponytail', { fr: 'parted', side: 14, pony: 1 }],
  ['twin', 'Два хвоста', 'Twin tails', { fr: 'straight', side: 14, twin: 1 }],
  ['bun', 'Пучок', 'Bun', { fr: 'side', side: 13, bun: 1 }],
  ['odango', 'Оданго', 'Odango', { fr: 'straight', side: 13, odango: 1 }],
  ['braid', 'Коса', 'Braid', { fr: 'parted', side: 13, braid: 1 }],
  ['wavy', 'Волнистые', 'Wavy', { fr: 'curtain', side: 22, back: 30, wavy: 1 }],
  ['curly', 'Кудри', 'Curly', { fr: 'messy', side: 16, back: 18, vol: 1, wavy: 1 }],
  ['afro', 'Афро', 'Afro', { fr: 'messy', side: 14, afro: 1 }],
  ['mohawk', 'Ирокез', 'Mohawk', { fr: 'shaved', mohawk: 1 }],
  ['undercut', 'Андеркат', 'Undercut', { fr: 'side', undercut: 1 }],
  ['slick', 'Зачёс назад', 'Slicked back', { fr: 'none', side: 11, back: 12 }],
  ['emo', 'Чёлка на глаз', 'Emo', { fr: 'cover', side: 15, back: 14 }],
  ['wolf', 'Вульфкат', 'Wolf cut', { fr: 'spiky', side: 17, back: 20, shag: 1 }],
  ['topknot', 'Самурай', 'Topknot', { fr: 'none', side: 12, topknot: 1 }],
  ['sidepony', 'Хвост набок', 'Side ponytail', { fr: 'side', side: 13, sidepony: 1 }],
  ['drills', 'Локоны', 'Drills', { fr: 'straight', side: 14, drills: 1 }],
  ['pixie', 'Пикси', 'Pixie', { fr: 'side', side: 14 }],
  ['lowpony', 'Низкий хвост', 'Low ponytail', { fr: 'curtain', side: 15, lowpony: 1 }],
  ['buzz', 'Ёжик', 'Buzz cut', { fr: 'buzz' }],
  ['bald', 'Лысый', 'Bald', { fr: 'bald' }],
  ['curtains', 'Пробор', 'Curtains', { fr: 'curtain', side: 12, g: 'm' }],
  ['shaggy', 'Лохматая', 'Shaggy', { fr: 'messy', side: 15, back: 16, shag: 1 }],
  ['ronin', 'Ронин', 'Ronin', { fr: 'parted', side: 15, back: 22, topknot: 1, g: 'm' }],
  ['spikylong', 'Длинные шипы', 'Long spikes', { fr: 'spiky', side: 16, back: 22, spikes: 1 }],
  ['fade', 'Фейд', 'Fade', { fr: 'messy', undercut: 1, ahoge: 1, g: 'm' }],
  ['messylong', 'Длинные лохматые', 'Messy long', { fr: 'messy', side: 20, back: 27, shag: 1 }],
  ['princess', 'Принцесса', 'Princess', { fr: 'parted', side: 20, back: 32, wavy: 1, bun: 1, g: 'f' }],
  ['twinbun', 'Пучки и хвосты', 'Buns and tails', { fr: 'straight', side: 14, odango: 1, twin: 1, g: 'f' }],
  ['hightail', 'Высокий хвост', 'High ponytail', { fr: 'side', side: 13, pony: 1, ahoge: 1 }],
  ['softbob', 'Мягкое каре', 'Soft bob', { fr: 'curtain', side: 17, back: 15, wavy: 1, g: 'f' }],
  ['braidlong', 'Длинная коса', 'Long braid', { fr: 'curtain', side: 15, braid: 1, back: 12 }],
  ['sidecut', 'Выбритый висок', 'Side shave', { fr: 'side', side: 16, back: 18, undercut: 1 }]
];

// ---------- Верх: 25 форм ----------
// sl: рукава (0 нет, 1 короткие, 2 длинные, 3 широкие), neck: ворот, len: длина, f: детали, c2: второй цвет
const TOPS = [
  ['tee', 'Футболка', 'T-shirt', { sl: 1, neck: 'round' }],
  ['long', 'Лонгслив', 'Longsleeve', { sl: 2, neck: 'round', f: ['cuffs'] }],
  ['hoodie', 'Худи', 'Hoodie', { sl: 2, neck: 'hood', f: ['pocket', 'cuffs'], c2: '#f2eee8' }],
  ['tank', 'Майка', 'Tank top', { sl: 0, neck: 'round' }],
  ['kimono', 'Кимоно', 'Kimono', { sl: 3, neck: 'cross', f: ['obi'], c2: '#f2eee8', c3: 'dark' }],
  ['haori', 'Хаори', 'Haori', { sl: 3, neck: 'open', len: 30, f: ['trim'], c2: '#2b2b3a', c3: '#f2eee8' }],
  ['sailor', 'Матроска', 'Sailor', { sl: 1, neck: 'sailor', c2: '#2b4a9a', c3: '#d8443c' }],
  ['blazer', 'Пиджак', 'Blazer', { sl: 2, neck: 'open', f: ['tie', 'buttons'], c2: '#f2eee8', c3: '#c23b3b' }],
  ['leather', 'Косуха', 'Biker jacket', { sl: 2, neck: 'open', f: ['zip', 'collar'], c2: '#2b2b3a' }],
  ['vest', 'Жилет', 'Vest', { sl: 2, neck: 'vest', f: ['buttons'], c2: '#f2eee8' }],
  ['sweater', 'Свитер', 'Sweater', { sl: 2, neck: 'turtle', f: ['knit', 'cuffs'] }],
  ['stripe', 'Тельняшка', 'Striped tee', { sl: 1, neck: 'round', f: ['stripes'], c2: '#f2eee8' }],
  ['knight', 'Рыцарь', 'Knight', { sl: 2, neck: 'round', f: ['armor', 'belt'], c2: METAL, metalSleeves: 1 }],
  ['ninja', 'Ниндзя', 'Ninja', { sl: 2, neck: 'cross', f: ['scarf', 'belt'], c2: '#2b2b3a', c3: '#c23b3b' }],
  ['mage', 'Мантия мага', 'Mage robe', { sl: 3, neck: 'v', len: 32, f: ['trim', 'belt'], c2: GOLD }],
  ['tunic', 'Туника', 'Tunic', { sl: 1, neck: 'v', len: 29, f: ['belt'], c2: '#6b4a33' }],
  ['dress', 'Платье', 'Dress', { sl: 0, neck: 'round', len: 31, f: ['trim', 'bow'], c2: '#f2eee8' }],
  ['maid', 'Горничная', 'Maid', { sl: 1, neck: 'collar', len: 30, f: ['apron'], c2: '#f2eee8' }],
  ['coat', 'Пальто', 'Coat', { sl: 2, neck: 'open', len: 32, f: ['collar', 'buttons', 'cuffs'], c2: '#2b2b3a' }],
  ['crop', 'Топ', 'Crop top', { sl: 0, neck: 'round', len: 24 }],
  ['qipao', 'Ципао', 'Qipao', { sl: 0, neck: 'turtle', len: 30, f: ['trim', 'frog'], c2: GOLD }],
  ['jersey', 'Спортивка', 'Jersey', { sl: 1, neck: 'v', f: ['trim', 'number'], c2: '#f2eee8' }],
  ['cape', 'Плащ героя', 'Hero cape', { sl: 2, neck: 'round', f: ['cape', 'belt'], c2: '#c23b3b' }],
  ['priest', 'Одеяние', 'Vestment', { sl: 3, neck: 'v', len: 32, f: ['trim', 'sash'], c2: GOLD }],
  ['winter', 'Зимняя', 'Winter', { sl: 2, neck: 'round', f: ['scarf', 'cuffs', 'fur'], c2: '#f2eee8', c3: 'scarfRed' }],
  ['gakuran', 'Гакуран', 'Gakuran', { sl: 2, neck: 'turtle', f: ['buttons', 'cuffs'], g: 'm' }],
  ['polo', 'Поло', 'Polo', { sl: 1, neck: 'collar', f: ['buttons'], c2: '#f2eee8' }],
  ['jinbei', 'Дзинбэй', 'Jinbei', { sl: 1, neck: 'cross', f: ['obi'], c2: '#f2eee8', c3: 'dark', g: 'm' }],
  ['bomber', 'Бомбер', 'Bomber', { sl: 2, neck: 'open', f: ['zip', 'cuffs'], c2: '#e8833a' }],
  ['flannel', 'Фланелька', 'Flannel', { sl: 2, neck: 'collar', f: ['plaid', 'buttons'], c2: '#2b2b3a', g: 'm' }],
  ['suit', 'Костюм', 'Suit', { sl: 2, neck: 'open', f: ['tie', 'buttons'], c2: '#f2eee8', c3: '#1f1f2a' }],
  ['hawaii', 'Гавайка', 'Hawaiian', { sl: 1, neck: 'open', f: ['dots'], c2: '#f2eee8', g: 'm' }],
  ['samurai', 'Доспех самурая', 'Samurai armor', { sl: 3, neck: 'cross', f: ['armor', 'obi'], c2: METAL, c3: '#c23b3b', g: 'm' }],
  ['blouse', 'Блузка', 'Blouse', { sl: 1, neck: 'collar', f: ['bow'], c2: '#f2eee8', g: 'f' }],
  ['cardigan', 'Кардиган', 'Cardigan', { sl: 2, neck: 'open', f: ['buttons', 'knit'], c2: '#f2eee8', g: 'f' }],
  ['yukata', 'Юката', 'Yukata', { sl: 3, neck: 'cross', f: ['obi', 'dots'], c2: '#f2eee8', c3: '#f1c84b', g: 'f' }],
  ['sundress', 'Сарафан', 'Sundress', { sl: 0, neck: 'v', len: 31, f: ['dots'], c2: '#f2eee8', g: 'f' }],
  ['gothic', 'Готика', 'Gothic', { sl: 2, neck: 'collar', len: 30, f: ['trim', 'bow'], c2: '#2b2b3a', g: 'f' }],
  ['idol', 'Айдол', 'Idol', { sl: 1, neck: 'sailor', len: 28, f: ['trim', 'bow'], c2: '#ffffff', c3: '#ff8fbf', g: 'f' }],
  ['miko', 'Мико', 'Miko', { sl: 3, neck: 'cross', f: ['sash'], c2: '#d8443c', g: 'f' }],
  ['puffer', 'Пуховик', 'Puffer', { sl: 2, neck: 'turtle', f: ['puff', 'zip'] }]
];

// ---------- Низ: 20 форм ----------
const BOTTOMS = [
  ['pants', 'Брюки', 'Pants', { t: 'pants' }],
  ['jeans', 'Джинсы', 'Jeans', { t: 'pants', f: ['stitch'] }],
  ['shorts', 'Шорты', 'Shorts', { t: 'shorts' }],
  ['skirt', 'Юбка', 'Skirt', { t: 'skirt' }],
  ['pleated', 'Плиссе', 'Pleated', { t: 'skirt', f: ['pleats'] }],
  ['longskirt', 'Длинная юбка', 'Long skirt', { t: 'longskirt' }],
  ['hakama', 'Хакама', 'Hakama', { t: 'hakama', f: ['pleats'] }],
  ['leggings', 'Леггинсы', 'Leggings', { t: 'pants', tight: 1 }],
  ['cargo', 'Карго', 'Cargo', { t: 'pants', f: ['pockets'] }],
  ['joggers', 'Джоггеры', 'Joggers', { t: 'pants', f: ['cuffs', 'stripe'] }],
  ['wide', 'Широкие', 'Wide pants', { t: 'wide' }],
  ['ripped', 'Рваные', 'Ripped', { t: 'pants', f: ['rips', 'stitch'] }],
  ['greaves', 'Латы', 'Greaves', { t: 'pants', f: ['greaves'] }],
  ['kilt', 'Килт', 'Kilt', { t: 'skirt', f: ['plaid'] }],
  ['bloomers', 'Шаровары', 'Bloomers', { t: 'shorts', f: ['puffy'] }],
  ['tights', 'Юбка и колготки', 'Skirt and tights', { t: 'skirt', f: ['tights'] }],
  ['harem', 'Афгани', 'Harem pants', { t: 'wide', f: ['cuffs'] }],
  ['socks', 'Шорты и гольфы', 'Shorts and socks', { t: 'shorts', f: ['socks'] }],
  ['frill', 'Юбка с оборкой', 'Frilly skirt', { t: 'skirt', f: ['frill'] }],
  ['overall', 'Комбинезон', 'Overalls', { t: 'pants', f: ['straps'] }],
  ['slacks', 'Классические', 'Slacks', { t: 'pants', f: ['crease'], g: 'm' }],
  ['baggy', 'Мешковатые', 'Baggy', { t: 'wide', f: ['pockets'], g: 'm' }],
  ['board', 'Пляжные шорты', 'Board shorts', { t: 'shorts', f: ['stripe'], g: 'm' }],
  ['cargoshorts', 'Шорты карго', 'Cargo shorts', { t: 'shorts', f: ['pockets'], g: 'm' }],
  ['hakamastr', 'Хакама в полоску', 'Striped hakama', { t: 'hakama', f: ['pleats', 'stripe'], g: 'm' }],
  ['tutu', 'Пышная юбка', 'Puffy skirt', { t: 'skirt', f: ['frill', 'pleats'], g: 'f' }],
  ['schoolskirt', 'Школьная юбка', 'School skirt', { t: 'skirt', f: ['plaid', 'socks'], g: 'f' }],
  ['denimskirt', 'Джинсовая юбка', 'Denim skirt', { t: 'skirt', f: ['stitch'], g: 'f' }],
  ['flare', 'Клёш', 'Flares', { t: 'wide', f: ['stitch'], g: 'f' }],
  ['redhakama', 'Красная хакама', 'Red hakama', { t: 'hakama', f: ['pleats'], g: 'f' }]
];

// ---------- Обувь: 16 форм ----------
const SHOES = [
  ['boots', 'Ботинки', 'Boots', { h: 2 }], ['tall', 'Сапоги', 'Tall boots', { h: 5 }], ['sneakers', 'Кеды', 'Sneakers', { h: 1, sole: '#f2eee8', lace: 1 }],
  ['sandals', 'Сандалии', 'Sandals', { h: 0, strap: 1 }], ['geta', 'Гэта', 'Geta', { h: 0, geta: 1 }], ['loafers', 'Туфли', 'Loafers', { h: 1, shine: 1 }],
  ['armored', 'Латные', 'Armored', { h: 4, metal: 1 }], ['slippers', 'Тапочки', 'Slippers', { h: 1, fluffy: 1 }], ['heels', 'Каблуки', 'Heels', { h: 1, heel: 1 }],
  ['bare', 'Босиком', 'Barefoot', { bare: 1 }], ['rain', 'Резиновые', 'Rain boots', { h: 4, shine: 1 }], ['tabi', 'Таби', 'Tabi', { h: 1, split: 1 }],
  ['fur', 'Меховые', 'Fur boots', { h: 3, furTop: 1 }], ['cowboy', 'Ковбойские', 'Cowboy boots', { h: 4, heel: 1, stitch: 1 }],
  ['platform', 'Платформа', 'Platform', { h: 2, platform: 1 }], ['wrapped', 'Обмотки', 'Wraps', { h: 3, wraps: 1 }]
];

// ---------- Аксессуар на голову: 34 формы (цвет выбирается) ----------
const HEADS = ['none', 'bow', 'bigbow', 'ribbon', 'sakura', 'star', 'headband', 'ninja', 'crown', 'tiara', 'witch', 'beret',
  'cap', 'beanie', 'kasa', 'tophat', 'catband', 'horns', 'halo', 'headphones', 'foxmask', 'goggles', 'flowercrown', 'bandana',
  'helmet', 'chef', 'feather', 'antlers', 'hairpin', 'sprout', 'cloche', 'santa', 'pirate', 'bunnyband'];
const HEAD_NAMES = {
  none: ['Нет', 'None'], bow: ['Бантик', 'Bow'], bigbow: ['Большой бант', 'Big bow'], ribbon: ['Лента', 'Ribbon'], sakura: ['Сакура', 'Sakura pin'],
  star: ['Заколка-звезда', 'Star clip'], headband: ['Ободок', 'Headband'], ninja: ['Повязка ниндзя', 'Ninja band'], crown: ['Корона', 'Crown'],
  tiara: ['Тиара', 'Tiara'], witch: ['Шляпа ведьмы', 'Witch hat'], beret: ['Берет', 'Beret'], cap: ['Кепка', 'Cap'], beanie: ['Шапка', 'Beanie'],
  kasa: ['Соломенная шляпа', 'Straw hat'], tophat: ['Цилиндр', 'Top hat'], catband: ['Ушки на ободке', 'Cat ear band'], horns: ['Рога они', 'Oni horns'],
  halo: ['Нимб', 'Halo'], headphones: ['Наушники', 'Headphones'], foxmask: ['Маска лисы', 'Fox mask'], goggles: ['Очки-гогглы', 'Goggles'],
  flowercrown: ['Венок', 'Flower crown'], bandana: ['Бандана', 'Bandana'], helmet: ['Шлем', 'Helmet'], chef: ['Колпак', 'Chef hat'],
  feather: ['Перо', 'Feather'], antlers: ['Рожки оленя', 'Antlers'], hairpin: ['Кандзаси', 'Kanzashi'], sprout: ['Росток', 'Sprout'],
  cloche: ['Шляпка', 'Cloche'], santa: ['Колпак Санты', 'Santa hat'], pirate: ['Треуголка', 'Tricorn'], bunnyband: ['Заячьи ушки', 'Bunny band']
};
// ---------- Аксессуар на лицо: 14 форм ----------
const FACES = ['none', 'round', 'square', 'sun', 'monocle', 'patch', 'ninjamask', 'mask', 'bandaid', 'stickers', 'freckles', 'scar', 'mole', 'paint'];
const FACE_NAMES = {
  none: ['Нет', 'None'], round: ['Круглые очки', 'Round glasses'], square: ['Очки', 'Glasses'], sun: ['Солнечные очки', 'Sunglasses'],
  monocle: ['Монокль', 'Monocle'], patch: ['Повязка на глаз', 'Eye patch'], ninjamask: ['Маска ниндзя', 'Ninja mask'], mask: ['Маска', 'Face mask'],
  bandaid: ['Пластырь', 'Band-aid'], stickers: ['Румянец', 'Blush'], freckles: ['Веснушки', 'Freckles'], scar: ['Шрам', 'Scar'],
  mole: ['Родинка', 'Mole'], paint: ['Узор', 'Face paint']
};

// Вкладки редактора: форма + цвет прямо рядом
const CUSTOM = [
  { key: 'gender', ru: 'Пол', en: 'Body', list: GENDERS },
  { key: 'race', ru: 'Раса', en: 'Race', list: RACES },
  { key: 'skin', ru: 'Кожа', en: 'Skin', colorKey: 'skin', colors: SKIN },
  { key: 'eyes', ru: 'Глаза', en: 'Eyes', list: EYES, colorKey: 'eyeColor', colors: EYE_C },
  { key: 'hair', ru: 'Причёска', en: 'Hair', list: HAIRS, colorKey: 'hairColor', colors: HAIR_C },
  { key: 'top', ru: 'Верх', en: 'Top', list: TOPS, colorKey: 'topColor', colors: CLOTH_C },
  { key: 'bottom', ru: 'Низ', en: 'Bottom', list: BOTTOMS, colorKey: 'bottomColor', colors: CLOTH_C },
  { key: 'shoes', ru: 'Обувь', en: 'Shoes', list: SHOES, colorKey: 'shoeColor', colors: SHOE_C },
  { key: 'head', ru: 'На голову', en: 'Headwear', list: HEADS.map(id => [id, ...HEAD_NAMES[id]]), colorKey: 'headColor', colors: ACC_C },
  { key: 'face', ru: 'На лицо', en: 'Face', list: FACES.map(id => [id, ...FACE_NAMES[id]]), colorKey: 'faceColor', colors: ACC_C }
];
const byId = list => Object.fromEntries(list.map(x => [x[0], x[3] || {}]));
const HAIR_P = byId(HAIRS), TOP_P = byId(TOPS), BOT_P = byId(BOTTOMS), SHOE_P = byId(SHOES);
// подходит ли вещь полу (вещи без пометки подходят всем)
const fitsGender = (item, gender) => !item[3] || !item[3].g || item[3].g === gender;

function randomLook(seed) {
  const r = seed == null ? Math.random : mulberry(seed);
  const pick = a => a[Math.floor(r() * a.length)];
  const gender = r() < .5 ? 'f' : 'm', fit = list => list.filter(x => fitsGender(x, gender));
  // девушкам чаще длинные волосы и юбки, парням — короткие стрижки и брюки
  const hairs = fit(HAIRS).filter(h => h[0] !== 'bald' && (gender === 'f' ? true : !(h[3].back > 20) || r() < .3));
  const bots = fit(BOTTOMS).filter(b => gender === 'f' || !/skirt|kilt|tights|frill/.test(b[0]));
  return {
    gender, race: pick(RACES)[0], skin: pick(SKIN.slice(0, 9)), eyes: pick(EYES)[0], eyeColor: pick(EYE_C),
    hair: pick(hairs)[0], hairColor: pick(HAIR_C), top: pick(fit(TOPS).filter(x => gender === 'f' || !/dress|maid|crop|qipao/.test(x[0])))[0], topColor: pick(CLOTH_C),
    bottom: pick(bots)[0], bottomColor: pick(CLOTH_C), shoes: pick(SHOES.filter(x => gender === 'f' || x[0] !== 'heels'))[0], shoeColor: pick(SHOE_C),
    head: r() < .5 ? 'none' : pick(HEADS), headColor: pick(ACC_C), face: r() < .75 ? 'none' : pick(FACES), faceColor: pick(ACC_C)
  };
}
// Старые сохранённые персонажи (или битые данные) приводим к новым вариантам
function normalizeLook(l) {
  const d = randomLook(7), out = { ...d, ...(l || {}) };
  const ok = (list, v) => list.some(x => (Array.isArray(x) ? x[0] : x) === v);
  if (!ok(GENDERS, out.gender)) out.gender = 'f';
  if (!ok(RACES, out.race)) out.race = 'human';
  if (!ok(EYES, out.eyes)) out.eyes = 'round';
  if (!ok(HAIRS, out.hair)) out.hair = d.hair;
  if (!ok(TOPS, out.top)) out.top = 'tee';
  if (!ok(BOTTOMS, out.bottom)) out.bottom = 'pants';
  if (!ok(SHOES, out.shoes)) out.shoes = 'boots';
  if (!ok(HEADS, out.head)) out.head = 'none';
  if (!ok(FACES, out.face)) out.face = 'none';
  for (const k of ['skin', 'eyeColor', 'hairColor', 'topColor', 'bottomColor', 'shoeColor', 'headColor', 'faceColor'])
    if (!/^#[0-9a-f]{6}$/i.test(out[k] || '')) out[k] = d[k];
  return out;
}
function optionCount() { return CUSTOM.reduce((s, c) => s + (c.list ? c.list.length : 1) * (c.colors ? c.colors.length : 1), 0); }

// =====================================================================
//  Сборка спрайта
//  pose: { breath, blink, face: 'hurt'|'happy'|'wince', arms: 'down'|'up'|'clutch', kneel, white, anim (0..7) }
// =====================================================================
function drawCharacter(look, pose = {}) {
  look = look.__ok ? look : Object.assign(normalizeLook(look), { __ok: 1 });
  const g = Array.from({ length: CH }, () => Array(CW).fill(null));
  const a = (pose.anim || 0) & 7, race = look.race;
  // up: сдвиг верхней части тела (дыхание), hop: подпрыгивание всего спрайта
  let up = pose.breath ? 1 : 0;
  const hop = race === 'bunny' && (a === 5 || a === 6) && !pose.kneel ? -1 : race === 'angel' ? [0, 0, -1, -1, -1, 0, 0, 0][a] : 0;
  const set = (x, y, c) => { y += OY + hop; if (c && x >= 0 && y >= 0 && x < CW && y < CH) g[y][x] = c; };
  const get = (x, y) => { y += OY + hop; return y >= 0 && y < CH && x >= 0 && x < CW ? g[y][x] : null; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  const S = tones(look.skin), H = tones(look.hairColor), T = tones(look.topColor), B = tones(look.bottomColor), F = tones(look.shoeColor);
  const hp = HAIR_P[look.hair], tp = TOP_P[look.top], bp = BOT_P[look.bottom], sp = SHOE_P[look.shoes];
  const c2 = tp.c2 || '#f2eee8', C2 = tones(c2);
  const c3 = tp.c3 === 'dark' ? shade(look.topColor, -.45) : tp.c3 === 'scarfRed' ? '#c23b3b' : (tp.c3 || c2);

  // ================= 1. Крылья ангела (за спиной) =================
  if (race === 'angel') {
    const flap = [0, -1, -2, -1, 0, 1, 1, 0][a];
    for (const side of [-1, 1]) {
      const rows = [[0, 3], [1, 5], [2, 6], [3, 7], [4, 7], [5, 7], [6, 6], [7, 6], [8, 5], [9, 4], [10, 3]];
      rows.forEach(([r, w]) => {
        const y = 18 + r + (r < 4 ? flap : Math.round(flap / 2)) + up;
        for (let k = 0; k < w; k++) {
          const x = side < 0 ? 11 - k - (r > 1 ? 1 : 0) : 20 + k + (r > 1 ? 1 : 0);
          const edge = k === w - 1, feather = (r + k) % 3 === 0;
          set(x, y, edge ? '#d7deef' : feather ? '#e8ecf7' : '#ffffff');
        }
      });
    }
  }

  // ================= 2. Волосы сзади =================
  const backHair = () => {
    if (hp.afro) { for (let y = -1; y <= 16; y++) for (let x = 6; x <= 25; x++) { const dx = (x - 15.5) / 10, dy = (y - 7) / 9; if (dx * dx + dy * dy <= 1) set(x, y + up, (x * 7 + y * 3) % 5 === 0 ? H.s : H.b); } }
    if (hp.back) {
      for (let y = 6; y <= hp.back; y++) {
        const taper = y > hp.back - 3 ? y - (hp.back - 3) : 0;
        let x0 = 8 + Math.max(0, taper), x1 = 23 - Math.max(0, taper);
        if (hp.wavy) { const w = Math.round(Math.sin(y / 2)); x0 += w; x1 += w; }
        for (let x = x0; x <= x1; x++) {
          if (hp.shag && y > hp.back - 2 && (x % 2)) continue;
          if (y === hp.back && x % 3 === 1) continue;
          set(x, y + up, x === x0 || x === x1 ? H.s : (x % 3 === 0 ? H.s : H.b));
        }
      }
    }
    if (hp.pony) for (let y = 4; y <= 20; y++) { const x0 = 22 + Math.min(3, y - 4) - (y > 14 ? 1 : 0), w = y > 17 ? 1 : 3; for (let k = 0; k < w; k++) set(x0 + k, y + up, k === 0 ? H.l : k === w - 1 ? H.s : H.b); }
    if (hp.lowpony) for (let y = 15; y <= 27; y++) { const x0 = 20 + (y > 22 ? 1 : 0), w = y > 25 ? 1 : 2; for (let k = 0; k < w; k++) set(x0 + k, y + up, k ? H.s : H.b); }
    if (hp.twin) for (const sx of [6, 23]) for (let y = 7; y <= 23; y++) { const w = y > 20 ? 2 : 3, x0 = sx + (y > 20 ? (sx < 15 ? 1 : 0) : 0) + Math.round(Math.sin(y / 3) * .6); for (let k = 0; k < w; k++) set(x0 + k, y + up, k === 0 ? H.l : k === w - 1 ? H.s : H.b); }
    if (hp.sidepony) for (let y = 8; y <= 22; y++) { const x0 = 5 + (y > 18 ? 1 : 0), w = y > 20 ? 2 : 3; for (let k = 0; k < w; k++) set(x0 + k, y + up, k === 0 ? H.l : k === w - 1 ? H.s : H.b); }
    if (hp.drills) for (const sx of [7, 22]) for (let y = 11; y <= 25; y++) { const w = y > 23 ? 1 : 3, x0 = sx + (y > 23 ? 1 : 0); for (let k = 0; k < w; k++) set(x0 + k, y + up, (y + k) % 3 === 0 ? H.s : (y % 3 === 1 && k === 0 ? H.l : H.b)); }
  };
  backHair();

  // Капюшон и плащ за спиной
  if (tp.neck === 'hood') { for (let y = 15; y <= 19; y++) for (let x = 9; x <= 22; x++) set(x, y + up, x < 11 ? T.s : T.d); }
  if (tp.f && tp.f.includes('cape')) { for (let y = 19; y <= 33; y++) { const w = Math.min(4, (y - 19) >> 1); for (let x = 11 - w; x <= 20 + w; x++) set(x, y + up, y > 31 && x % 2 ? null : (x < 13 ? C2.l : x > 18 ? C2.s : C2.b)); } }

  // ================= 3. Хвосты рас =================
  if (race === 'cat') {
    const sw = [0, 1, 2, 2, 1, 0, -1, -1][a];
    const pts = [[20, 27], [21, 27], [22, 26], [23, 25], [24, 24], [24, 23], [25 + (sw > 1 ? 1 : 0), 22], [25 + sw, 21], [25 + sw, 20], [24 + sw, 19]];
    pts.forEach(([x, y], k) => { set(x, y, k > 7 ? H.l : H.b); set(x, y + 1, H.s); });
  }
  if (race === 'bunny') { rect(19, 26, 21, 28, '#ffffff'); set(21, 28, '#e3e3ee'); }

  // ================= 4. Ноги и низ =================
  const legY0 = 28, legY1 = 35, male = look.gender === 'm';
  // кожа ног (под одеждой)
  for (let y = legY0; y <= legY1; y++) { rect(12, y, 14, y, S.b); rect(17, y, 19, y, S.b); set(15, y, S.s); set(16, y, S.s); set(14, y, S.s); set(19, y, S.s); }
  const bt = bp.t, fe = bp.f || [];
  const legCol = (x, y) => x <= 13 ? B.l : (x === 15 || x === 16) ? B.s : x >= 19 ? B.s : B.b;
  if (bt === 'pants' || bt === 'wide') {
    for (let y = 27; y <= legY1; y++) {
      const wide = bt === 'wide' && y > 30 ? 1 : 0;
      for (let x = 12 - wide; x <= 19 + wide; x++) {
        if (y > 29 && (x === 15 || x === 16)) { set(x, y, x === 15 ? B.d : null); continue; }
        set(x, y, legCol(x, y));
      }
    }
    if (bp.tight) for (let y = 27; y <= legY1; y++) for (let x = 12; x <= 19; x++) if (get(x, y)) set(x, y, x === 12 || x === 17 ? B.b : B.s);
  }
  if (bt === 'shorts') {
    const puffy = fe.includes('puffy') ? 1 : 0;
    for (let y = 27; y <= 30 + puffy; y++) for (let x = 12 - puffy; x <= 19 + puffy; x++) { if (y > 29 && (x === 15 || x === 16)) continue; set(x, y, legCol(x, y)); }
  }
  if (bt === 'skirt' || bt === 'longskirt' || bt === 'hakama') {
    const end = bt === 'skirt' ? 31 : bt === 'longskirt' ? 35 : 35;
    for (let y = 27; y <= end; y++) {
      const w = Math.min(bt === 'skirt' ? 2 : 3, (y - 27 + 1) >> 1);
      for (let x = 12 - w; x <= 19 + w; x++) set(x, y, x <= 12 - w + 1 ? B.l : x >= 19 + w - 1 ? B.s : B.b);
      if (bt === 'hakama' && y > 31) { set(15, y, B.d); set(16, y, null); }
    }
    if (fe.includes('pleats') || bt === 'hakama') for (let y = 29; y <= end; y++) for (let x = 11; x <= 20; x += 2) if (get(x, y)) set(x, y, B.s);
    if (fe.includes('frill')) for (let x = 10; x <= 21; x++) set(x, end + 1, x % 2 ? '#f2eee8' : '#dcd8e4');
    if (fe.includes('plaid')) for (let y = 27; y <= end; y++) for (let x = 10; x <= 21; x++) if (get(x, y) && (x % 3 === 0 || y % 3 === 0)) set(x, y, x % 3 === 0 && y % 3 === 0 ? B.d : B.s);
  }
  // детали низа
  if (fe.includes('stitch')) for (let y = 28; y <= 35; y++) { if (get(13, y)) set(13, y, y % 2 ? B.l : B.b); }
  if (fe.includes('crease')) for (let y = 29; y <= 35; y++) { if (get(13, y)) set(13, y, B.b); if (get(18, y)) set(18, y, B.l); }
  if (fe.includes('pockets')) { rect(11, 30, 12, 31, B.s); rect(19, 30, 20, 31, B.s); set(11, 30, B.d); set(20, 30, B.d); }
  if (fe.includes('cuffs')) { rect(12, 35, 14, 35, B.d); rect(17, 35, 19, 35, B.d); }
  if (fe.includes('stripe')) for (let y = 28; y <= 34; y++) { set(12, y, '#f2eee8'); set(19, y, '#f2eee8'); }
  if (fe.includes('rips')) { set(13, 31, S.b); set(14, 31, S.s); set(18, 32, S.b); }
  if (fe.includes('greaves')) for (let y = 31; y <= 35; y++) { rect(12, y, 14, y, y === 31 ? '#dde3ea' : METAL); rect(17, y, 19, y, y === 31 ? '#dde3ea' : METAL); set(14, y, '#8a93a3'); set(19, y, '#8a93a3'); }
  if (fe.includes('tights')) for (let y = 32; y <= 35; y++) { rect(12, y, 14, y, '#2b2b3a'); rect(17, y, 19, y, '#2b2b3a'); set(12, y, '#3d3d52'); set(17, y, '#3d3d52'); }
  if (fe.includes('socks')) for (let y = 32; y <= 35; y++) { rect(12, y, 14, y, y === 32 ? B.b : '#f2eee8'); rect(17, y, 19, y, y === 32 ? B.b : '#f2eee8'); set(14, y, '#d6d2dc'); set(19, y, '#d6d2dc'); }
  if (fe.includes('straps')) { for (let y = 20; y <= 26; y++) { set(13, y + up, B.b); set(18, y + up, B.b); } rect(13, 24 + up, 18, 26 + up, B.b); set(13, 21 + up, GOLD); set(18, 21 + up, GOLD); }

  // бёдра у девушки чуть шире
  if (!male) for (let y = 27; y <= 29; y++) { const l = get(12, y), r = get(19, y); if (l && !get(11, y)) set(11, y, l); if (r && !get(20, y)) set(20, y, r); }

  // ================= 5. Обувь =================
  const shoe = (x0, x1, flip) => {
    if (sp.bare) { rect(x0, 36, x1 - 1, 37, S.b); set(flip ? x0 : x1 - 1, 37, S.s); return; }
    const top = 36 - (sp.h || 0) + (sp.h ? 1 : 0);
    for (let y = Math.min(top, 36); y <= 37; y++) for (let x = x0; x <= x1; x++) {
      if (y < 36 && (x === (flip ? x0 : x1))) continue;        // голенище уже, чем стопа
      let c = x === x0 ? F.l : F.b; if (y === 37) c = F.s;
      if (sp.metal) c = y === top ? '#dde3ea' : (x === x1 ? '#8a93a3' : METAL);
      set(x, y, c);
    }
    if (sp.sole) for (let x = x0; x <= x1; x++) set(x, 37, sp.sole);
    if (sp.lace) set(x0 + 1 + (flip ? 1 : 0), 36, '#f2eee8');
    if (sp.strap) { rect(x0, 36, x1, 37, S.b); for (let x = x0; x <= x1; x++) set(x, 36, F.b); for (let x = x0; x <= x1; x++) set(x, 38, null); set(x0, 37, F.s); set(x1, 37, F.s); }
    if (sp.geta) { rect(x0, 36, x1, 36, S.b); rect(x0, 37, x1, 37, '#c9a46a'); set(x0 + 1, 38 - 1, '#8a6a3a'); set(x1 - 1, 37, '#8a6a3a'); set(x0 + 2, 36, F.b); }
    if (sp.shine) set(x0 + 1, 36, F.l === F.b ? '#ffffff' : shade(F.l, .4));
    if (sp.fluffy) { for (let x = x0; x <= x1; x++) set(x, 36, x % 2 ? '#ffffff' : F.l); }
    if (sp.heel) set(flip ? x1 : x0, 37, F.d);
    if (sp.split) set(flip ? x0 + 1 : x1 - 1, 37, F.d);
    if (sp.furTop) for (let x = x0 - 0; x <= x1; x++) set(x, top, x % 2 ? '#fff4e6' : '#e8dcc8');
    if (sp.stitch) set(x0 + 1, top + 1, F.l);
    if (sp.platform) { for (let x = x0; x <= x1; x++) set(x, 37, F.d); }
    if (sp.wraps) for (let y = top; y <= 36; y++) for (let x = x0; x <= x1; x++) if ((x + y) % 2) set(x, y, '#e8dcc8');
  };
  shoe(11, 15, false); shoe(16, 20, true);

  // ================= 6. Торс (верх) =================
  const len = tp.len || 27, fe2 = tp.f || [];
  // Фигура: у парня шире плечи и грудь, у девушки плечи уже и тоньше талия
  const torsoW = y => male ? (y <= 23 ? [11, 20] : [12, 19]) : (y === 19 ? [12, 19] : (y >= 23 && y <= 25) ? [13, 18] : [12, 19]);
  for (let y = 19; y <= len; y++) {
    let [x0, x1] = torsoW(y);
    if (y > 27) { const w = Math.min(2, (y - 27 + 1) >> 1); x0 -= w; x1 += w; }
    for (let x = x0; x <= x1; x++) set(x, y + up, x <= x0 + 1 ? T.l : x >= x1 - 1 ? T.s : (y === len ? T.s : T.b));
  }
  if (len < 27) for (let y = len + 1; y <= 27; y++) { const [x0, x1] = torsoW(y); rect(x0, y + up, x1, y + up, S.b); set(x1, y + up, S.s); if (male && y === 26) { set(15, y + up, S.s); } }   // открытый живот
  // объём груди: мягкая тень (у парня — грудные мышцы)
  if (male) { set(13, 22 + up, T.s); set(14, 22 + up, T.s); set(17, 22 + up, T.s); set(18, 22 + up, T.s); set(15, 23 + up, T.s); }
  else { set(14, 21 + up, T.l); set(17, 21 + up, T.l); set(13, 22 + up, T.s); set(14, 22 + up, T.s); set(17, 22 + up, T.s); set(18, 22 + up, T.s); }
  // шея
  rect(14, 18 + up, 17, 18 + up, S.s);
  // ворот
  const nk = tp.neck;
  if (nk === 'round') { set(15, 19 + up, S.s); set(16, 19 + up, S.s); }
  if (nk === 'v') { set(15, 19 + up, S.b); set(16, 19 + up, S.s); set(15, 20 + up, S.s); set(16, 20 + up, S.s); set(15, 21 + up, T.d); }
  if (nk === 'turtle') rect(14, 18 + up, 17, 18 + up, T.s);
  if (nk === 'collar') { set(13, 19 + up, c2); set(14, 19 + up, c2); set(17, 19 + up, c2); set(18, 19 + up, c2); set(14, 20 + up, C2.s); set(17, 20 + up, C2.s); set(15, 19 + up, S.s); set(16, 19 + up, S.s); }
  if (nk === 'cross') { for (let k = 0; k < 5; k++) { set(13 + k, 19 + k + up, c3 === c2 ? c2 : C2.b); set(14 + k, 19 + k + up, T.d); } set(15, 19 + up, S.b); set(16, 19 + up, S.s); }
  if (nk === 'sailor') { rect(11, 19 + up, 20, 20 + up, c2); set(15, 19 + up, S.b); set(16, 19 + up, S.s); set(15, 20 + up, S.s); set(16, 20 + up, S.s); rect(11, 21 + up, 12, 21 + up, c2); rect(19, 21 + up, 20, 21 + up, c2); set(15, 21 + up, c3); set(16, 21 + up, c3); set(15, 22 + up, shade(c3, -.2)); set(13, 20 + up, '#f2eee8'); set(18, 20 + up, '#f2eee8'); }
  if (nk === 'hood') { rect(12, 19 + up, 19, 19 + up, T.d); set(14, 20 + up, c2); set(14, 21 + up, c2); set(17, 20 + up, c2); set(17, 21 + up, c2); }
  if (nk === 'open' || nk === 'vest') {
    for (let y = 19; y <= Math.min(len, 27); y++) { set(15, y + up, nk === 'vest' ? '#f2eee8' : C2.b); set(16, y + up, nk === 'vest' ? '#dcd8e4' : C2.s); }
    if (nk === 'vest') for (let y = 19; y <= 27; y++) { set(12, y + up, y < 20 ? T.l : '#f2eee8'); set(19, y + up, '#dcd8e4'); }
    set(14, 19 + up, T.d); set(17, 19 + up, T.d);
  }
  // детали верха
  const fx = name => fe2.includes(name);
  if (fx('belt')) { rect(12, 26 + up, 19, 26 + up, tp.c2 && tp.c2 !== METAL ? (nk === 'cross' ? '#2b2b3a' : c2) : '#5a3a26'); set(15, 26 + up, GOLD); set(16, 26 + up, shade(GOLD, -.25)); }
  if (fx('obi')) { rect(12, 24 + up, 19, 26 + up, c3); rect(12, 25 + up, 19, 25 + up, shade(c3, .15)); set(19, 26 + up, shade(c3, -.3)); }
  if (fx('stripes')) for (const y of [21, 23, 25]) for (let x = 12; x <= 19; x++) if (get(x, y + up)) set(x, y + up, x >= 18 ? C2.s : c2);
  if (fx('buttons')) for (const y of [21, 23, 25]) set(nk === 'open' ? 17 : 15, y + up, GOLD);
  if (fx('trim')) { for (let x = 9; x <= 22; x++) if (get(x, len + up)) set(x, len + up, c2); if (nk === 'open') for (let y = 19; y <= len; y++) { set(14, y + up, c2); set(17, y + up, C2.s); } }
  if (fx('tie')) { set(15, 20 + up, c3); set(16, 20 + up, c3); for (let y = 21; y <= 24; y++) set(15 + (y > 22 ? 0 : 0), y + up, y === 24 ? shade(c3, -.3) : c3), set(16, y + up, shade(c3, -.2)); }
  if (fx('zip')) for (let y = 20; y <= 27; y++) set(16, y + up, '#9aa0ad');
  if (fx('collar')) { set(13, 19 + up, T.l); set(14, 20 + up, T.l); set(18, 19 + up, T.s); set(17, 20 + up, T.s); }
  if (fx('knit')) for (let y = 21; y <= 27; y += 2) for (let x = 13; x <= 18; x += 2) set(x, y + up, T.s);
  if (fx('pocket')) { rect(13, 24 + up, 18, 25 + up, T.s); set(13, 24 + up, T.d); set(18, 24 + up, T.d); }
  if (fx('armor')) { rect(9, 19 + up, 12, 20 + up, METAL); rect(19, 19 + up, 22, 20 + up, '#8a93a3'); set(10, 19 + up, '#ffffff'); rect(13, 20 + up, 18, 24 + up, METAL); rect(13, 20 + up, 14, 21 + up, '#dde3ea'); rect(17, 21 + up, 18, 24 + up, '#8a93a3'); set(15, 22 + up, '#8a93a3'); set(16, 23 + up, '#8a93a3'); }
  if (fx('scarf')) { rect(12, 18 + up, 19, 19 + up, c3); rect(12, 18 + up, 13, 18 + up, shade(c3, .2)); for (let y = 20; y <= 24; y++) { set(18, y + up, c3); set(19, y + up, shade(c3, -.25)); } }
  if (fx('apron')) { for (let y = 21; y <= len; y++) for (let x = 13; x <= 18; x++) set(x, y + up, x === 18 ? '#dcd8e4' : '#ffffff'); rect(13, 20 + up, 13, 21 + up, '#ffffff'); rect(18, 20 + up, 18, 21 + up, '#ffffff'); for (let x = 12; x <= 19; x++) if (x % 2) set(x, len + 1 + up, '#ffffff'); }
  if (fx('bow')) { set(14, 20 + up, c2); set(17, 20 + up, c2); set(15, 20 + up, C2.s); set(16, 20 + up, C2.s); }
  if (fx('frog')) { set(15, 20 + up, c2); set(16, 21 + up, c2); set(15, 23 + up, c2); }
  if (fx('number')) { set(15, 22 + up, c2); set(16, 22 + up, c2); set(16, 23 + up, c2); set(15, 24 + up, c2); set(16, 24 + up, c2); }
  if (fx('cape')) { set(14, 19 + up, GOLD); set(17, 19 + up, GOLD); }
  if (fx('sash')) for (let k = 0; k < 8; k++) { set(12 + k, 19 + k + up, c2); set(13 + k, 19 + k + up, shade(c2, -.25)); }
  if (fx('fur')) for (let x = 11; x <= 20; x++) set(x, 19 + up, x % 2 ? '#fff4e6' : '#e8dcc8');
  if (fx('plaid')) for (let y = 20; y <= len; y++) for (let x = 11; x <= 20; x++) if (get(x, y + up) && (x % 3 === 0 || y % 3 === 0) && x !== 15 && x !== 16) set(x, y + up, x % 3 === 0 && y % 3 === 0 ? T.d : T.s);
  if (fx('dots')) for (const [x, y] of [[13, 21], [17, 22], [14, 24], [18, 25], [12, 26], [16, 27], [13, 29], [18, 30]]) if (y <= len && get(x, y + up)) set(x, y + up, c2);
  if (fx('puff')) for (const y of [21, 24, 27]) for (let x = 10; x <= 21; x++) if (get(x, y + up)) set(x, y + up, T.s);
  if (fx('cuffs')) { /* рисуются вместе с руками */ }

  // ================= 7. Руки =================
  // Каждая рука: список шагов от плеча к кисти. Рукав закрывает первые шаги.
  const sleeveSteps = [0, 3, 8, 8][tp.sl || 0];
  const armUp = pose.arms === 'up';
  const arm = (steps, side) => {
    steps.forEach((px, k) => {
      const isHand = k >= steps.length - 2, sleeve = k < sleeveSteps && !isHand;
      px.forEach(([x, y], j) => {
        let c;
        if (sleeve) {
          const metal = tp.metalSleeves;
          c = metal ? (j === 0 ? '#dde3ea' : METAL) : (j === 0 ? (side < 0 ? T.l : T.b) : T.s);
          if (fx('cuffs') && k === sleeveSteps - 1) c = T.d;
          if (fx('trim') && k === sleeveSteps - 1) c = c2;
        } else c = j === 0 ? S.b : S.s;
        set(x, y + up, c);
      });
      if (sleeve && tp.sl === 3 && k >= 4) set(side < 0 ? px[0][0] - 1 : px[px.length - 1][0] + 1, px[0][1] + up, T.s);    // широкий рукав
    });
  };
  // рука вниз; у парня на плече и бицепсе на пиксель шире
  const down = (x, side) => Array.from({ length: 10 }, (_, k) => {
    const p = [[x, 19 + k], [x + 1, 19 + k]];
    if (male && k >= 1 && k <= 4) side < 0 ? p.unshift([x - 1, 19 + k]) : p.push([x + 2, 19 + k]);
    return p;
  });
  const LX = male ? 9 : 10, RX = male ? 21 : 20;
  let lateHand = null;
  if (armUp) {
    arm(Array.from({ length: 10 }, (_, k) => [[9 - (k > 6 ? 0 : 0), 19 - k], [10, 19 - k]]).map((p, k) => k < 2 ? [[10, 19 - k], [11, 19 - k]] : p), -1);
    arm(Array.from({ length: 10 }, (_, k) => [[21, 19 - k], [22, 19 - k]]).map((p, k) => k < 2 ? [[20, 19 - k], [21, 19 - k]] : p), 1);
  } else if (pose.arms === 'clutch') {
    arm(down(10), -1);
    // правая рука держится за левое плечо
    arm([[[20, 19], [21, 19]], [[20, 20], [21, 20]], [[20, 21], [21, 21]], [[19, 22], [19, 23]], [[18, 22], [18, 23]], [[17, 22], [17, 23]],
         [[16, 22], [16, 23]], [[15, 22], [15, 23]], [[14, 22], [14, 23]], [[13, 22], [13, 23]], [[12, 21], [12, 22]], [[11, 21], [11, 22]]], 1);
  } else if (pose.arms === 'hair') {
    // поправляет волосы: правая рука согнута, ладонь у головы
    arm(down(LX, -1), -1);
    const steps = [[[RX, 19], [RX + 1, 19]], [[RX + 1, 18], [RX + 2, 18]], [[RX + 2, 17], [RX + 3, 17]], [[RX + 2, 16], [RX + 3, 16]],
      [[RX + 2, 15], [RX + 3, 15]], [[RX + 2, 14], [RX + 3, 14]], [[RX + 1, 13], [RX + 2, 13]], [[RX + 1, 12], [RX + 2, 12]]];
    arm(steps, 1); lateHand = steps.slice(-2);
  } else if (pose.arms === 'hips') {
    // руки на поясе (уверенная стойка)
    const hip = (x, s) => [[[x, 19], [x + 1, 19]], [[x, 20], [x + 1, 20]], [[x - s, 21], [x + 1 - s, 21]], [[x - s, 22], [x + 1 - s, 22]],
      [[x - s, 23], [x + 1 - s, 23]], [[x, 24], [x + 1, 24]], [[x + s, 25], [x + 1 + s, 25]], [[x + s, 26], [x + 1 + s, 26]]];
    arm(hip(LX, 1), -1); arm(hip(RX, -1), 1);
  } else { arm(down(LX, -1), -1); arm(down(RX, 1), 1); }

  // ================= 8. Голова =================
  const headRows = { 6: [12, 19], 7: [11, 20], 17: [12, 19], 16: [11, 20] };
  for (let y = 6; y <= 17; y++) {
    const [x0, x1] = headRows[y] || [10, 21];
    for (let x = x0; x <= x1; x++) set(x, y + up, x >= x1 || y === 17 ? S.s : S.b);
  }
  // уши человека
  if (race === 'human' || race === 'angel') { set(9, 12 + up, S.b); set(9, 13 + up, S.s); set(22, 12 + up, S.s); set(22, 13 + up, S.s); }

  // ================= 9. Лицо =================
  const face = pose.face, ec = tones(look.eyeColor), lash = '#2a1f2e';
  const eye = (x, mirror) => {
    const st = look.eyes, inner = mirror ? x : x + 1, outer = mirror ? x + 1 : x;
    if (face === 'bliss') { set(x, 14 + up, lash); set(x + 1, 14 + up, lash); set(outer, 13 + up, lash); return; }
    if (pose.blink || face === 'happy') {
      if (face === 'happy') { set(x, 13 + up, lash); set(x + 1, 13 + up, lash); set(outer, 14 + up, lash); }
      else { set(x, 14 + up, lash); set(x + 1, 14 + up, lash); }
      return;
    }
    if (face === 'hurt') { set(outer, 12 + up, lash); set(inner, 13 + up, lash); set(outer, 14 + up, lash); return; }
    if (face === 'wince' && !mirror) { set(x, 13 + up, lash); set(x + 1, 14 + up, lash); return; }
    if (st === 'sleepy') { set(x, 13 + up, lash); set(x + 1, 13 + up, lash); set(x, 14 + up, ec.b); set(x + 1, 14 + up, ec.s); return; }
    if (st === 'calm') { set(x, 13 + up, lash); set(x + 1, 13 + up, lash); set(inner, 14 + up, ec.s); set(outer, 14 + up, ec.b); return; }
    const top = st === 'big' ? 11 : 12;
    set(x, top + up, lash); set(x + 1, top + up, lash);
    if (st === 'sharp' || st === 'lashes') set(mirror ? x + 2 : x - 1, top + up - (st === 'lashes' ? 1 : 0), lash);
    for (let y = top + 1; y <= 14; y++) {
      const hl = y === top + 1;
      set(outer, y + up, hl && st !== 'cat' ? '#ffffff' : (y === 14 ? ec.l : ec.b));
      set(inner, y + up, y === 14 ? ec.b : ec.s);
    }
    if (st === 'cat') { set(inner, 13 + up, lash); set(outer, 13 + up, ec.l); }
    if (st === 'sparkle') { set(inner, 14 + up, '#ffffff'); }
    if (st === 'sharp') set(inner, 14 + up, S.b);
    if (st === 'big') set(inner, 13 + up, '#ffffff');
  };
  eye(12, false); eye(18, true);
  // брови при боли
  if (face === 'hurt' || face === 'wince') { set(12, 10 + up, H.d); set(19, 10 + up, H.d); }
  // рот
  const mouth = '#9c4a4a';
  if (face === 'hurt') { set(15, 16 + up, mouth); set(16, 16 + up, mouth); set(15, 15 + up, '#5a2430'); }
  else if (face === 'wince') { set(14, 16 + up, mouth); set(15, 15 + up, mouth); set(16, 16 + up, mouth); set(17, 15 + up, mouth); }
  else if (face === 'bliss') { set(15, 16 + up, mouth); set(16, 16 + up, mouth); set(14, 15 + up, mouth); set(17, 15 + up, mouth); }
  else if (face === 'happy') { set(15, 15 + up, mouth); set(16, 15 + up, mouth); set(15, 16 + up, '#e86f7a'); set(16, 16 + up, '#e86f7a'); }
  else set(16, 16 + up, mouth);
  // румянец
  if (face !== 'hurt') { set(11, 15 + up, mix(look.skin, '#ff7aa0', .35)); set(20, 15 + up, mix(look.skin, '#ff7aa0', .35)); }
  // капелька пота
  if (pose.kneel || face === 'wince') { set(21, 9 + up, '#bfe6ff'); set(21, 10 + up, '#7fc6f2'); }
  // человек иногда оглядывается: блик глаз смещается
  if (race === 'human' && (a === 3 || a === 4) && !pose.blink && !face) { set(12, 13 + up, ec.b); set(13, 13 + up, '#ffffff'); set(18, 13 + up, ec.b); set(19, 13 + up, '#ffffff'); }

  // ================= 10. Аксессуар на лицо (до волос) =================
  const fc = tones(look.faceColor), fcKind = look.face;
  if (fcKind === 'round' || fcKind === 'square' || fcKind === 'sun') {
    const frame = fcKind === 'sun' ? '#1f1f2a' : fc.d;
    for (const ex of [11, 17]) {
      for (let x = ex; x <= ex + 3; x++) { set(x, 12 + up, frame); set(x, 15 + up, fcKind === 'round' && (x === ex || x === ex + 3) ? null : frame); }
      set(ex, 13 + up, frame); set(ex, 14 + up, frame); set(ex + 3, 13 + up, frame); set(ex + 3, 14 + up, frame);
      if (fcKind === 'sun') { rect(ex + 1, 13 + up, ex + 2, 14 + up, '#2b2b3a'); set(ex + 1, 13 + up, '#6d7180'); }
    }
    set(15, 13 + up, frame); set(16, 13 + up, frame);
  }
  if (fcKind === 'monocle') { for (let x = 17; x <= 20; x++) { set(x, 11 + up, GOLD); set(x, 15 + up, GOLD); } for (let y = 12; y <= 14; y++) { set(17, y + up, GOLD); set(20, y + up, GOLD); } set(20, 16 + up, GOLD); set(21, 17 + up, GOLD); }
  if (fcKind === 'patch') { rect(11, 12 + up, 14, 14 + up, '#1f1f2a'); for (let x = 10; x <= 21; x++) if (x < 11 || x > 14) set(x, 11 + up - (x > 14 ? 1 : 0), '#1f1f2a'); }
  if (fcKind === 'ninjamask' || fcKind === 'mask') { for (let y = 15; y <= 17; y++) for (let x = 10; x <= 21; x++) { const [x0, x1] = headRows[y] || [10, 21]; if (x >= x0 && x <= x1) set(x, y + up, fcKind === 'mask' ? (x >= 20 ? '#dcd8e4' : '#ffffff') : (x >= 20 ? fc.s : fc.b)); } }
  if (fcKind === 'bandaid') { set(19, 15 + up, '#f2d0a8'); set(20, 15 + up, '#e8b98a'); set(19, 16 + up, '#e8b98a'); }
  if (fcKind === 'stickers') { rect(11, 15 + up, 12, 15 + up, '#ff8fb0'); rect(19, 15 + up, 20, 15 + up, '#ff8fb0'); }
  if (fcKind === 'freckles') { set(12, 15 + up, S.d); set(13, 16 + up, S.d); set(18, 16 + up, S.d); set(19, 15 + up, S.d); }
  if (fcKind === 'scar') { set(18, 11 + up, '#b05050'); set(19, 12 + up, '#b05050'); set(19, 14 + up, '#b05050'); set(20, 15 + up, '#b05050'); }
  if (fcKind === 'mole') set(19, 16 + up, '#4a2c1b');
  if (fcKind === 'paint') { set(11, 15 + up, fc.b); set(11, 16 + up, fc.b); set(20, 15 + up, fc.b); set(20, 16 + up, fc.b); set(15, 9 + up, fc.b); set(16, 9 + up, fc.b); }

  // ================= 11. Волосы спереди =================
  const fr = hp.fr;
  const fb = x => {           // нижняя граница чёлки для столбца x
    const d = Math.abs(x - 15.5);
    switch (fr) {
      case 'straight': return 10;
      case 'parted': return 8 + Math.min(3, Math.floor(d / 1.5));
      case 'side': return 9 + Math.floor((21 - x) / 3);
      case 'spiky': return 10 + [2, 1, 0][x % 3];
      case 'curtain': return 8 + Math.min(4, Math.floor(d));
      case 'messy': return 10 + Math.floor(hashN(x * 13 + 5) * 3);
      case 'cover': return x <= 14 ? 15 : 9 + (x > 17 ? 1 : 0);
      case 'none': return 7;
      default: return 7;
    }
  };
  if (fr === 'buzz' || fr === 'shaved' || hp.undercut) {
    const stub = mix(look.skin, look.hairColor, .55);
    for (let y = 5; y <= 9; y++) for (let x = 10; x <= 21; x++) { const [x0, x1] = headRows[y] || [10, 21]; if (y >= 6 && x >= x0 && x <= x1 || y === 5 && x >= 12 && x <= 19) set(x, y + up, (x + y) % 4 === 0 ? shade(stub, -.15) : stub); }
    if (fr === 'buzz') { set(9, 9 + up, stub); set(22, 9 + up, stub); }
  }
  if (hp.mohawk) for (let y = 0; y <= 8; y++) for (let x = 14; x <= 17; x++) { if (y < 2 && (x === 14 || x === 17)) continue; set(x, y + up, x === 14 ? H.l : x === 17 ? H.s : H.b); }
  if (hp.undercut) {
    for (let y = 3; y <= 9; y++) for (let x = 11; x <= 21; x++) { const top = y === 3 ? (x >= 13 && x <= 19) : true; if (!top) continue; if (y >= 8 && x > 13) continue; set(x, y + up, y <= 4 ? H.l : x >= 19 ? H.s : H.b); }
  }
  const capOn = !['bald', 'buzz', 'shaved'].includes(fr) && !hp.undercut;
  if (capOn) {
    const vol = hp.vol || 0;
    const capRows = { 3: [13 - vol, 18 + vol], 4: [11 - vol, 20 + vol], 5: [10 - vol, 21 + vol] };
    for (let y = 3 - vol; y <= 15; y++) {
      for (let x = 8; x <= 23; x++) {
        let on = false;
        if (y < 6) { const r = capRows[y] || (y < 3 ? [14, 17] : null); on = r && x >= r[0] && x <= r[1]; }
        else if (x >= 10 && x <= 21) on = y < fb(x);
        else if (x === 9 || x === 22) on = y <= Math.max(hp.side || 9, 9) && hp.side !== undefined || y < 9;
        else if ((x === 8 || x === 23) && vol) on = y <= (hp.side || 9);
        if ((x === 10 || x === 21) && hp.side && y <= hp.side && y >= 9) on = true;
        if (!on) continue;
        let c = H.b;
        if (x >= 19 || x === 22) c = H.s;
        if (x <= 10 && y > 6) c = H.b;
        if (y >= 6 && x >= 10 && x <= 21 && y === fb(x) - 1) c = H.s;
        if (y >= 6 && x >= 11 && x <= 20 && x % 3 === 1 && y >= fb(x) - 2) c = H.s;
        if ((y === 4 && x >= 12 && x <= 14) || (y === 5 && x >= 11 && x <= 12)) c = H.l;      // блик
        if (hp.wavy && (x === 9 || x === 22 || x === 8 || x === 23) && y % 3 === 0) c = H.d;
        set(x, y + up, c);
      }
    }
    if (hp.side > 15) for (let y = 16; y <= hp.side; y++) for (const x of [9, 10, 21, 22]) set(x + (hp.wavy ? Math.round(Math.sin(y / 2) * .6) : 0), y + up, x === 9 || x === 22 ? H.s : H.b);
    // пряди у лица на конце
    if (hp.side > 12) { set(10, hp.side + 1 + up, H.s); set(21, hp.side + 1 + up, H.s); }
  }
  if (hp.ahoge) { set(16, 2 + up, H.b); set(17, 1 + up, H.b); set(18, 1 + up, H.l); }
  if (hp.spikes) for (const sx of [11, 14, 17, 20]) { set(sx, 2 + up, H.b); set(sx, 1 + up, H.l); set(sx + 1, 2 + up, H.s); }
  if (hp.bun) { for (let y = 0; y <= 3; y++) for (let x = 13; x <= 18; x++) { if ((y === 0 || y === 3) && (x === 13 || x === 18)) continue; set(x, y + up, x <= 14 ? H.l : x >= 17 ? H.s : H.b); } }
  if (hp.odango) for (const bx of [9, 20]) for (let y = 1; y <= 4; y++) for (let x = bx; x <= bx + 2; x++) { if ((y === 1 || y === 4) && x !== bx + 1) continue; set(x, y + up, x === bx ? H.l : H.b); }
  if (hp.topknot) { for (let y = 0; y <= 3; y++) rect(14, y + up, 17, y + up, y === 2 ? '#c23b3b' : (y < 2 ? H.b : H.s)); set(14, up, H.l); }
  if (hp.braid) for (let y = 13; y <= 27; y++) { const x = 20 + (y > 18 ? 0 : 0); set(x, y + up, y % 2 ? H.l : H.b); set(x + 1, y + up, y % 2 ? H.s : H.b); if (y === 27) { set(x, y + up, '#c23b3b'); set(x + 1, y + up, '#c23b3b'); } }
  if (hp.twin) { set(8, 7 + up, '#c23b3b'); set(23, 7 + up, '#c23b3b'); }
  if (hp.pony) { set(22, 5 + up, '#c23b3b'); }

  // ================= 12. Уши рас =================
  if (race === 'elf') {
    const tip = (a === 2 || a === 3) ? -1 : 0;
    [[9, 11], [9, 12], [8, 11], [8, 12], [7, 10 + tip], [7, 11], [6, 10 + tip]].forEach(([x, y], k) => { set(x, y + up, k > 3 ? S.l : S.b); set(31 - x, y + up, k > 3 ? S.b : S.s); });
    set(8, 12 + up, S.s); set(23, 12 + up, S.d);
  }
  if (race === 'cat') {
    const tw = a === 3 ? 1 : 0;
    const ear = (x0, mirror, twitch) => {
      const rows = [[1, 1], [2, 2], [3, 3], [4, 4], [5, 4]];
      rows.forEach(([r, w]) => { for (let k = 0; k < w; k++) { const x = mirror ? x0 - k : x0 + k; set(x + (twitch && r < 3 ? (mirror ? 1 : -1) : 0), r + up, k === 0 || r === 5 ? H.s : (r >= 3 && k > 0 && k < w - 1 ? '#ffb3c7' : H.b)); } });
    };
    ear(10, false, false); ear(21, true, tw);
  }
  if (race === 'bunny') {
    const flop = a >= 4 && a <= 6;
    for (let y = -2; y <= 5; y++) { set(11, y + up, H.b); set(12, y + up, y > -2 && y < 5 ? '#ffb3c7' : H.b); set(13, y + up, H.s); }
    if (flop) { for (let y = 1; y <= 5; y++) { set(18, y + up, H.b); set(19, y + up, y > 1 && y < 5 ? '#ffb3c7' : H.b); set(20, y + up, H.s); } rect(19, 0 + up, 23, 0 + up, H.b); rect(20, 1 + up, 23, 1 + up, H.s); }
    else for (let y = -2; y <= 5; y++) { set(18, y + up, H.b); set(19, y + up, y > -2 && y < 5 ? '#ffb3c7' : H.b); set(20, y + up, H.s); }
  }

  // ================= 13. Аксессуар на голову =================
  const hc = tones(look.headColor), hk = look.head;
  const brim = (y, x0, x1, c) => rect(x0, y + up, x1, y + up, c);
  switch (hk) {
    case 'bow': set(19, 4 + up, hc.b); set(21, 4 + up, hc.b); set(20, 4 + up, hc.d); set(19, 5 + up, hc.s); set(21, 5 + up, hc.s); set(18, 3 + up, hc.l); set(22, 3 + up, hc.b); break;
    case 'bigbow': rect(11, 1 + up, 14, 3 + up, hc.b); rect(17, 1 + up, 20, 3 + up, hc.s); rect(15, 2 + up, 16, 3 + up, hc.d); set(11, 1 + up, hc.l); set(12, 1 + up, hc.l); break;
    case 'ribbon': brim(5, 11, 20, hc.b); brim(6, 10, 10, hc.b); set(21, 6 + up, hc.s); set(22, 7 + up, hc.b); set(22, 8 + up, hc.s); break;
    case 'sakura': set(20, 6 + up, '#ffc1d9'); set(21, 5 + up, '#ffc1d9'); set(22, 6 + up, '#ffc1d9'); set(21, 7 + up, '#ffc1d9'); set(21, 6 + up, '#f1c84b'); break;
    case 'star': set(20, 7 + up, hc.b); set(19, 8 + up, hc.b); set(20, 8 + up, '#ffffff'); set(21, 8 + up, hc.b); set(20, 9 + up, hc.b); break;
    case 'headband': brim(5, 11, 20, hc.b); set(11, 5 + up, hc.l); set(12, 5 + up, hc.l); set(10, 6 + up, hc.s); set(21, 6 + up, hc.s); break;
    case 'ninja': brim(8, 10, 21, hc.b); brim(9, 10, 21, hc.s); rect(14, 8 + up, 17, 9 + up, METAL); set(15, 8 + up, '#ffffff'); set(22, 9 + up, hc.b); set(23, 10 + up, hc.b); set(24, 11 + up, hc.s); break;
    case 'crown': brim(4, 12, 19, GOLD); for (const x of [12, 14, 16, 18]) { set(x, 3 + up, GOLD); } set(13, 2 + up, GOLD); set(15, 2 + up, GOLD); set(17, 2 + up, GOLD); set(19, 3 + up, GOLD); set(15, 4 + up, hc.b); set(13, 4 + up, hc.b); set(18, 4 + up, hc.b); break;
    case 'tiara': brim(5, 12, 19, '#dde3ea'); set(15, 4 + up, '#dde3ea'); set(16, 4 + up, '#dde3ea'); set(15, 3 + up, hc.b); set(16, 3 + up, hc.l); break;
    case 'witch': for (let y = -2; y <= 5; y++) { const w = Math.max(0, y + 1); rect(15 - Math.floor(w / 2), y + up, 16 + Math.floor(w / 2) + (y < 0 ? 1 : 0), y + up, y === 4 ? GOLD : hc.b); } brim(6, 7, 24, hc.s); brim(5, 9, 22, hc.b); set(20, -1 + up, hc.b); set(21, 0 + up, hc.s); break;
    case 'beret': brim(4, 11, 21, hc.b); brim(5, 10, 22, hc.s); brim(3, 13, 19, hc.b); set(16, 2 + up, hc.d); set(12, 4 + up, hc.l); break;
    case 'cap': rect(11, 2 + up, 20, 5 + up, hc.b); brim(6, 9, 22, hc.s); brim(6, 6, 9, hc.d); rect(12, 2 + up, 14, 3 + up, hc.l); set(15, 4 + up, '#ffffff'); break;
    case 'beanie': rect(11, 2 + up, 20, 6 + up, hc.b); brim(7, 10, 21, hc.s); brim(6, 10, 21, hc.s); for (let x = 11; x <= 20; x += 2) set(x, 4 + up, hc.s); rect(14, 0 + up, 17, 1 + up, '#ffffff'); break;
    case 'kasa': for (let y = 1; y <= 6; y++) rect(15 - y * 2, y + up, 16 + y * 2, y + up, (y % 2 ? '#e8c87a' : '#d1aa5c')); brim(7, 4, 27, '#b88d48'); break;
    case 'tophat': rect(12, -2 + up, 19, 5 + up, '#1f1f2a'); brim(3, 12, 19, hc.b); brim(6, 9, 22, '#1f1f2a'); set(12, -2 + up, '#3d3d52'); break;
    case 'catband': [[11, 3], [11, 4], [12, 4], [10, 5], [11, 5], [12, 5], [13, 5]].forEach(([x, y]) => { set(x, y + up, hc.b); set(31 - x, y + up, hc.b); }); brim(6, 11, 20, hc.d); break;
    case 'horns': [[12, 5], [12, 4], [11, 3], [11, 2]].forEach(([x, y], k) => { set(x, y + up, k > 1 ? '#fff4e6' : '#e8dcc8'); set(31 - x, y + up, k > 1 ? '#fff4e6' : '#e8dcc8'); }); break;
    case 'halo': rect(12, 1 + up, 19, 1 + up, GOLD); set(11, 2 + up, GOLD); set(20, 2 + up, GOLD); rect(12, 3 + up, 19, 3 + up, shade(GOLD, -.2)); set(13, 1 + up, '#fff6c9'); break;
    case 'headphones': brim(3, 12, 19, hc.d); set(11, 4 + up, hc.d); set(20, 4 + up, hc.d); for (const x of [8, 22]) rect(x, 10 + up, x + 1, 14 + up, hc.b); set(8, 10 + up, hc.l); set(23, 14 + up, hc.s); for (let y = 5; y <= 9; y++) { set(10 - (y > 7 ? 1 : 0), y + up, hc.d); set(21 + (y > 7 ? 1 : 0), y + up, hc.d); } break;
    case 'foxmask': rect(19, 3 + up, 23, 8 + up, '#ffffff'); set(19, 2 + up, '#ffffff'); set(23, 2 + up, '#ffffff'); set(20, 5 + up, hc.b); set(22, 5 + up, hc.b); set(21, 7 + up, '#c23b3b'); set(23, 8 + up, '#dcd8e4'); break;
    case 'goggles': brim(6, 10, 21, '#5a3a26'); rect(11, 4 + up, 14, 6 + up, METAL); rect(17, 4 + up, 20, 6 + up, METAL); rect(12, 5 + up, 13, 5 + up, hc.b); rect(18, 5 + up, 19, 5 + up, hc.b); set(12, 5 + up, '#ffffff'); break;
    case 'flowercrown': for (let x = 10; x <= 21; x++) set(x, 5 + up, '#6fb35f'); for (const x of [11, 14, 17, 20]) { set(x, 4 + up, hc.b); set(x + 1, 5 + up, hc.l); set(x, 5 + up, '#f1c84b'); } break;
    case 'bandana': rect(10, 3 + up, 21, 7 + up, hc.b); for (let x = 11; x <= 20; x += 3) set(x, 5 + up, '#ffffff'); set(22, 8 + up, hc.s); set(23, 9 + up, hc.b); break;
    case 'helmet': rect(10, 2 + up, 21, 9 + up, METAL); rect(11, 2 + up, 13, 4 + up, '#dde3ea'); rect(19, 3 + up, 21, 9 + up, '#8a93a3'); brim(9, 9, 22, '#8a93a3'); for (let y = 0; y <= 2; y++) set(15 + (y % 2), y + up, hc.b); set(16, 0 + up, hc.l); break;
    case 'chef': rect(11, -2 + up, 20, 4 + up, '#ffffff'); for (let x = 12; x <= 19; x += 3) set(x, -1 + up, '#e3e3ee'); brim(5, 11, 20, '#e3e3ee'); break;
    case 'feather': set(20, 5 + up, hc.b); set(21, 4 + up, hc.b); set(21, 3 + up, hc.l); set(22, 2 + up, hc.b); set(22, 1 + up, hc.l); set(23, 0 + up, hc.b); break;
    case 'antlers': [[12, 5], [11, 4], [11, 3], [10, 2], [12, 2], [9, 3]].forEach(([x, y]) => { set(x, y + up, '#9a6638'); set(31 - x, y + up, '#7a4f2a'); }); break;
    case 'hairpin': set(19, 7 + up, GOLD); set(20, 6 + up, GOLD); set(21, 5 + up, hc.b); set(22, 4 + up, hc.b); set(22, 5 + up, hc.l); set(21, 6 + up, hc.s); set(20, 8 + up, hc.b); set(20, 9 + up, hc.b); break;
    case 'sprout': set(16, 3 + up, '#5fa14f'); set(16, 2 + up, '#5fa14f'); set(15, 1 + up, '#7cd38a'); set(14, 1 + up, '#7cd38a'); set(17, 1 + up, '#5fa14f'); set(18, 0 + up, '#5fa14f'); break;
    case 'cloche': rect(11, 2 + up, 20, 6 + up, hc.b); brim(7, 9, 22, hc.s); brim(5, 11, 20, '#ffffff'); set(19, 4 + up, '#ff8fbf'); rect(12, 2 + up, 14, 3 + up, hc.l); break;
    case 'santa': rect(11, 3 + up, 20, 5 + up, '#d8443c'); rect(13, 1 + up, 21, 2 + up, '#d8443c'); set(22, 2 + up, '#d8443c'); set(23, 3 + up, '#ffffff'); brim(6, 10, 21, '#ffffff'); brim(7, 10, 21, '#e3e3ee'); break;
    case 'pirate': rect(9, 2 + up, 22, 5 + up, '#1f1f2a'); brim(6, 7, 24, '#2b2b3a'); set(8, 5 + up, '#2b2b3a'); set(23, 5 + up, '#2b2b3a'); brim(5, 9, 22, GOLD); set(15, 3 + up, '#ffffff'); set(16, 3 + up, '#ffffff'); set(15, 4 + up, '#dcd8e4'); set(16, 4 + up, '#dcd8e4'); break;
    case 'bunnyband': for (let y = -1; y <= 5; y++) { set(12, y + up, hc.b); set(13, y + up, y > -1 && y < 5 ? '#ffb3c7' : hc.b); set(18, y + up, hc.b); set(19, y + up, y > -1 && y < 5 ? '#ffb3c7' : hc.s); } brim(6, 11, 20, hc.d); break;
  }
  // нимб ангела висит над головой и покачивается
  if (race === 'angel' && hk !== 'halo') { const hy = [0, 0, -1, -1, -1, 0, 0, 0][a] + (hk === 'none' ? 1 : -1); rect(12, hy + up, 19, hy + up, GOLD); set(11, hy + 1 + up, GOLD); set(20, hy + 1 + up, GOLD); rect(12, hy + 2 + up, 19, hy + 2 + up, shade(GOLD, -.2)); set(13, hy + up, '#fff6c9'); }

  // ладонь поверх волос (поза «поправляет причёску»)
  if (lateHand) lateHand.forEach(px => px.forEach(([x, y], j) => set(x, y + up, j === 0 ? S.b : S.s)));

  // ================= 14. Поза на колене =================
  let G2 = g.map(r => r.slice());
  if (pose.kneel) {
    G2 = Array.from({ length: CH }, () => Array(CW).fill(null));
    const legStart = 28 + OY + hop, keep = [28, 30, 32, 34, 35].map(y => y + OY + hop);
    for (let y = 0; y < legStart; y++) if (y + 3 < CH) G2[y + 3] = g[y].slice();           // верх тела опускается
    keep.forEach((sy, k) => { const ty = legStart + 3 + k; if (ty >= CH || sy >= CH) return;
      for (let x = 0; x < CW; x++) { const c = g[sy][x]; if (!c) continue; const nx = k >= 2 ? (x < 16 ? x - 1 : x + 1) : x; if (nx >= 0 && nx < CW) G2[ty][nx] = c; } });
    for (let y = 36 + OY + hop; y < CH; y++) for (let x = 0; x < CW; x++) if (g[y] && g[y][x]) { const nx = x < 16 ? x - 1 : x + 1; if (nx >= 0 && nx < CW && !G2[y][nx]) G2[y][nx] = g[y][x]; }
  }

  // смена стойки: верх тела чуть смещается вбок
  if (pose.lean && !pose.kneel) {
    const hipY = 27 + OY + hop, d = pose.lean > 0 ? 1 : -1;
    for (let y = 0; y < hipY && y < CH; y++) { const row = G2[y], nr = Array(CW).fill(null); for (let x = 0; x < CW; x++) if (row[x]) { const nx = x + d; if (nx >= 0 && nx < CW) nr[nx] = row[x]; } G2[y] = nr; }
  }

  // ================= 15. Контур и вывод =================
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const cx = c.getContext('2d');
  const filled = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && G2[y][x] && G2[y][x] !== '__o';
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    if (!G2[y][x] && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) G2[y][x] = '__o';
  }
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    let col = G2[y][x]; if (!col) continue;
    if (col === '__o') col = OUT;
    if (pose.white) col = '#ffffff';
    cx.fillStyle = col; cx.fillRect(x, y, 1, 1);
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

// ===== Награды у ника: звезда (лучшие ответы) и огонёк (победы подряд) =====
const STAR = ['....X....', '...XYX...', '...XYX...', 'XXXXYYXXX', 'XYYYYYYYX', '.XYYYYYX.', '..XYYYX..', '.XYYXYYX.', '.XYX.XYX.', 'XXX...XXX'];
const FLAME = ['...X....', '..XYX...', '..XYYX..', '.XYYYX.X', '.XYYYYXY', 'XYYZYYYX', 'XYZZZYYX', 'XYZWZZYX', '.XZWWZX.', '..XXXX..'];
function iconURL(rows, pal) {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c.toDataURL();
}
const STAR_URL = iconURL(STAR, { X: '#7a4a10', Y: '#ffd84a' }), FLAME_URL = iconURL(FLAME, { X: '#7a1f10', Y: '#ff7a2a', Z: '#ffc14a', W: '#fff2b0' });
// b = { star: число лучших ответов или 0, flame: серия побед или 0 }
function badgeHTML(b) {
  if (!b) return '';
  b = { star: Math.max(0, Math.min(99999, b.star | 0)), flame: Math.max(0, Math.min(9999, b.flame | 0)) };   // данные могут прийти по сети: только числа
  let h = '';
  if (b.star > 0) h += `<span class="badge star" title="★"><img src="${STAR_URL}" alt=""><i>${b.star}</i></span>`;
  if (b.flame > 0) h += `<span class="badge flame" title="🔥"><img src="${FLAME_URL}" alt=""><i>${b.flame}</i></span>`;
  return h;
}

// ===== Пиксельные эмодзи для ника =====
// В нике хранится обычный эмодзи (🍓), а на экране он рисуется пиксельной картинкой.
const NICK_EMOJI = {
  '🍓': [['...GG....', '..GGGG...', '.RRGGRR..', 'RRWRRRRR.', 'RRRRRWRR.', 'RWRRRRRR.', '.RRRWRR..', '..RRRR...', '...RR....'], { G: '#4caf50', R: '#e8364f', W: '#ffe6a0' }],
  '🌸': [['...PP....', '..PLLP...', 'PP.PP.PP.', 'PLPYYPLP.', '.PPYYPP..', '.PLPPLP..', 'PLP..PLP.', 'PP....PP.', '.........'], { P: '#ff8fbf', L: '#ffd1e4', Y: '#f1c84b' }],
  '💮': [['.........', '....P....', '...PLP...', '..PLLLP..', '..PLLLP..', '...PLP...', '....P....', '.........', '.........'], { P: '#ff8fbf', L: '#ffe3ef' }],
  '🌼': [['...YY....', '..YLLY...', 'YY.YY.YY.', 'YLYOOYLY.', '.YYOOYY..', '.YLYYLY..', 'YLY..YLY.', 'YY....YY.', '.........'], { Y: '#f6c63c', L: '#fff1a8', O: '#e8833a' }],
  '⭐': [['....Y....', '...YLY...', 'YYYYLYYYY', '.YLLLLLY.', '..YLLLY..', '..YLYLY..', '.YLY.YLY.', '.YY...YY.', '.........'], { Y: '#f2b81e', L: '#ffe680' }],
  '🌙': [['...YYY...', '..YLY....', '.YLY.....', '.YLY.....', '.YLY.....', '.YLLY....', '..YLLYYY.', '...YYYY..', '.........'], { Y: '#f2c14e', L: '#fff1a8' }],
  '💖': [['.RR...RR.', 'RLLR.RLLR', 'RLWRRRLWR', 'RLLLLLLLR', '.RLLLLLR.', '..RLLLR..', '...RLR...', '....R....', '.........'], { R: '#e0457b', L: '#ff8fbf', W: '#ffffff' }],
  '🐱': [['K.......K', 'KK.....KK', 'KWWWWWWWK', 'WWKWWWKWW', 'WWWWWWWWW', 'WPWWKWWPW', '.WWKWKWW.', '..WWWWW..', '.........'], { K: '#3b2f3a', W: '#f5f0f2', P: '#ffb3c7' }],
  '🦊': [['O.......O', 'OO.....OO', 'OOOOOOOOO', 'OOKOOOKOO', 'WOOOOOOOW', '.WWOKOWW.', '..WWWWW..', '...WWW...', '.........'], { O: '#e8833a', K: '#2a1f2e', W: '#fff4e6' }],
  '🍙': [['...WWW...', '..WWWWW..', '.WWWWWWW.', '.WWWWWWW.', 'WWWWWWWWW', 'WWWNNNWWW', 'WWWNNNWWW', '.WWNNNWW.', '.........'], { W: '#f7f4ee', N: '#24302a' }],
  '🍡': [['......B..', '.....PP..', '....PPPP.', '...WWPP..', '..WWWW...', '.GGWW....', 'GGGG.....', '.GG......', 'B........'], { P: '#ff9fc4', W: '#f7f4ee', G: '#8fd07a', B: '#c9a46a' }],
  '👑': [['Y...Y...Y', 'YY.YYY.YY', 'YYYYYYYYY', 'YRYYBYYRY', 'YYYYYYYYY', 'LLLLLLLLL', '.........', '.........', '.........'], { Y: '#f2c14e', L: '#c9963a', R: '#e8364f', B: '#4f8fe0' }],
  '🍵': [['..S.S....', '...S.S...', 'WWWWWWW..', 'WGGGGGWWW', 'WGGGGGW.W', 'WWWWWWWWW', '.WWWWW...', '..WWW....', '.........'], { W: '#f2eee8', G: '#7cb85a', S: '#cfd6e0' }],
  '🎐': [['....K....', '...BBB...', '..BLLLB..', '..BLLLB..', '..BBBBB..', '....K....', '....R....', '....R....', '....R....'], { K: '#3b2f3a', B: '#5aa8ff', L: '#cfe6ff', R: '#e8364f' }]
};
const NICK_EMOJI_URL = Object.fromEntries(Object.entries(NICK_EMOJI).map(([k, [rows, pal]]) => [k, iconURL(rows, pal)]));
const EMOJI_RE = new RegExp('(' + Object.keys(NICK_EMOJI).map(e => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gu');
// ник не длиннее 14 символов (эмодзи считается за один)
function cutNick(s) { return Array.from(String(s == null ? '' : s)).slice(0, 14).join('') || '?'; }
// безопасный HTML ника: текст экранируется, эмодзи заменяются пиксельными картинками
function nickHTML(s) {
  const e = String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return e.replace(EMOJI_RE, m => `<img class="nemo" src="${NICK_EMOJI_URL[m]}" alt="${m}">`);
}
