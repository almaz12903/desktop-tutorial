// =====================================================================
//  judge.js: «умный судья»
//  1) точное совпадение с ответом из списка (русский или английский);
//  2) Т9: исправляет опечатки, транслит (toyota = тойота) и текст,
//     набранный не в той раскладке (nfqjnf = тойота);
//  3) если ответа нет в списке, проверяет его по Википедии (Wikidata):
//     например, «Koenigsegg» найдётся как «производитель автомобилей».
//     Такой ответ засчитывается как редкий.
// =====================================================================

// ---------- нормализация ----------
const normJ = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[-–—_.,!?"'’`&:;()«»]/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/^(the|a|an) /, '');
const RU_LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
// «звуковой скелет» слова: одинаковый для русского и английского написания
function phon(s) {
  let x = normJ(s).split('').map(ch => RU_LAT[ch] ?? ch).join('');
  x = x.replace(/dzh|dj|zh|j/g, 'j').replace(/ph/g, 'f').replace(/w/g, 'v').replace(/qu/g, 'kv').replace(/q|ck/g, 'k').replace(/x/g, 'ks')
    .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/gh/g, 'g').replace(/th/g, 't').replace(/kh/g, 'h').replace(/ts/g, 'c').replace(/y/g, 'i')
    .replace(/ou|oo/g, 'u').replace(/ee/g, 'i').replace(/[^a-z0-9]/g, '').replace(/(ch|sh)\1+/g, '$1').replace(/(.)\1+/g, '$1');
  return x;
}
// Как английское название звучит по-русски: Nike = «найк», Gucci = «гуччи», Hyundai ≈ «хендай»
function enSpeak(s) {
  return normJ(s).replace(/cci/g, 'chi').replace(/cce/g, 'che').replace(/sch/g, 'sh').replace(/tion/g, 'shn').replace(/igh/g, 'ai')
    .replace(/i([b-df-hj-np-tv-z])e\b/g, 'ai$1').replace(/a([b-df-hj-np-tv-z])e\b/g, 'ei$1').replace(/([ou])([b-df-hj-np-tv-z])e\b/g, '$1$2')
    .replace(/ea/g, 'i').replace(/ey\b/g, 'i').replace(/ay\b/g, 'ei').replace(/wh/g, 'v').replace(/oa/g, 'o').replace(/au/g, 'o')
    .replace(/\by(?=[aeiou])/g, 'j').replace(/([b-df-hj-np-tv-z])e\b/g, '$1');
}
// «Скелет» из согласных: помогает, когда гласные написаны иначе (хёндэ = hyundai)
function skel(p) {
  return p.replace(/ch|sh|j/g, 'x').replace(/[aeiouy]/g, '').replace(/[kgq]/g, 'k').replace(/[sz]/g, 's').replace(/[fv]/g, 'f').replace(/[dt]/g, 't').replace(/[bp]/g, 'p').replace(/(.)\1+/g, '$1');
}
// Неправильная раскладка: qwerty <-> йцукен
const EN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`", RU_KEYS = 'йцукенгшщзхъфывапролджэячсмитьбюё';
function swapLayout(s) {
  return [...String(s).toLowerCase()].map(ch => { let i = EN_KEYS.indexOf(ch); if (i >= 0) return RU_KEYS[i]; i = RU_KEYS.indexOf(ch); return i >= 0 ? EN_KEYS[i] : ch; }).join('');
}
// расстояние между словами (сколько букв поменять, вставить, удалить или переставить)
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const m = a.length, n = b.length; let prev2 = null, prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= n; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v); if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[n];
}
const allowFor = len => len <= 3 ? 0 : len <= 5 ? 1 : len <= 9 ? 2 : 3;

// ---------- подготовка категорий ----------
function prepCategory(c) {
  if (c.keys) return;
  c.keys = []; c.words = {}; c.skels = {};
  c.answers.forEach(a => a.names.forEach(n => {
    const k = phon(n); if (k) c.keys.push({ k, id: a.id });
    // латинское название ещё и «как слышится»
    if (/[a-z]/i.test(n)) { const k2 = phon(enSpeak(n)); if (k2 && k2 !== k) c.keys.push({ k: k2, id: a.id }); }
    [k, /[a-z]/i.test(n) ? phon(enSpeak(n)) : ''].forEach(x => { const sk = x && skel(x); if (sk && sk.length >= 3) (c.skels[sk] = c.skels[sk] || new Set()).add(a.id); });
    normJ(n).split(' ').filter(w => w.length >= 4).forEach(w => { (c.words[w] = c.words[w] || new Set()).add(a.id); });
  }));
}

// Синхронная проверка по списку: { id, fixed } или null
function matchLocal(c, text) {
  prepCategory(c);
  const n = normJ(text); if (!n) return null;
  if (c.lookup[n] != null) return { id: c.lookup[n], fixed: false };
  // автоисправление выключено в настройках: засчитываем только точное написание
  if (window.SET && SET.autocorrect === false) return null;
  const sw = normJ(swapLayout(text));
  if (c.lookup[sw] != null) return { id: c.lookup[sw], fixed: true };
  // одно слово из длинного названия: «бенц» = Mercedes-Benz (если такое слово есть только в одном ответе)
  for (const v of [n, sw]) if (c.words[v] && c.words[v].size === 1) return { id: [...c.words[v]][0], fixed: true };
  // Т9: ищем самое похожее звучание
  let best = null;
  for (const cand of [phon(text), phon(swapLayout(text))]) {
    if (!cand) continue;
    const max = allowFor(cand.length);
    for (const e of c.keys) {
      const d = e.k === cand ? 0 : dist(cand, e.k, max);
      if (d > max) continue;
      if (!best || d < best.d) best = { d, id: e.id, amb: false };
      else if (d === best.d && e.id !== best.id) best.amb = true;
    }
  }
  if (best && !best.amb) return { id: best.id, fixed: best.d > 0 || phon(text) !== phon(n) };
  // последний шанс: совпали все согласные (гласные могли записать по-разному)
  for (const cand of [phon(text), phon(enSpeak(text))]) {
    const sk = skel(cand);
    if (sk.length >= 3 && c.skels[sk] && c.skels[sk].size === 1) {
      const id = [...c.skels[sk]][0];
      const close = c.answers[id].names.some(nm => dist(cand, phon(nm), Math.max(2, Math.ceil(cand.length / 2))) <= Math.max(2, Math.ceil(cand.length / 2)));
      if (close) return { id, fixed: true };
    }
  }
  return null;
}

// ---------- проверка по Википедии ----------
const wikiCache = {};
async function wikiCheck(c, text) {
  if (!c.wiki) return false;
  const q = String(text).trim().slice(0, 60); if (q.length < 2) return false;
  const key = c.en + '|' + normJ(q); if (key in wikiCache) return wikiCache[key];
  const lang = /[а-яё]/i.test(q) ? 'ru' : 'en';
  const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&type=item&limit=7&language=${lang}&uselang=en&search=${encodeURIComponent(q)}`;
  let ok = false;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 3500);
    const r = await fetch(url, { signal: ctl.signal }); clearTimeout(to);
    const data = await r.json(), want = phon(q);
    const hit = list => (list || []).some(it => {
      const label = (it.match && it.match.text) || it.label || '';
      return (dist(phon(label), want, 1) <= 1 || dist(phon(enSpeak(label)), want, 1) <= 1) && c.wiki.test(it.description || '');
    });
    ok = hit(data.search);
    // «адидас» по-русски могли не найти: ищем ещё латиницей
    if (!ok && lang === 'ru') {
      const lat = normJ(q).split('').map(ch => RU_LAT[ch] ?? ch).join('');
      const r2 = await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&type=item&limit=7&language=en&uselang=en&search=${encodeURIComponent(lat)}`, { signal: ctl.signal });
      ok = hit((await r2.json()).search);
    }
  } catch (e) { ok = false; }
  wikiCache[key] = ok; return ok;
}

// ---------- главный вход ----------
// Возвращает { ok, id, tier, fixed, why }. id для ответов из Википедии — строка 'w:...'
async function judgeAnswer(c, used, text) {
  const n = normJ(text);
  if (!n) return { ok: false, why: 'timeout' };
  const m = matchLocal(c, text);
  if (m) {
    if (used.has(m.id)) return { ok: false, why: 'dup' };
    return { ok: true, id: m.id, tier: c.answers[m.id].tier, fixed: m.fixed };
  }
  const wid = 'w:' + phon(text);
  if (used.has(wid)) return { ok: false, why: 'dup' };
  if (await wikiCheck(c, text)) return { ok: true, id: wid, tier: 3, wiki: true };
  return { ok: false, why: 'wrong' };
}

// ---------- какие описания в Википедии подходят к категории ----------
const WIKI_RULES = {
  'car brand': /automobile (manufacturer|brand|marque|company|maker)|car (manufacturer|brand|company|marque|maker)|automaker|automotive (company|brand|manufacturer)|vehicle manufacturer/i,
  'fruit or berry': /\b(fruit|fruits|berry|berries)\b/i,
  'phone brand': /(mobile phone|smartphone|cell phone|electronics|consumer electronics|telecommunications equipment) (manufacturer|company|brand|maker)|smartphone brand|phone brand/i,
  'football club': /football club|soccer club|association football (club|team)|football team/i,
  'sport': /\bsports?\b|martial art|game played|ball game|olympic/i,
  'musical instrument': /musical instrument|percussion instrument|string instrument|wind instrument|keyboard instrument/i,
  'job': /\boccupation\b|\bprofession\b|\bjob\b|\btrade\b/i,
  'fast food or cafe chain': /(fast[- ]food|restaurant|coffee(house)?|cafe|café|pizza|doughnut|bakery|burger)[\w ,-]*(chain|company|franchise)/i,
  'superhero': /super ?hero|comic(s| book)? (character|superhero)|marvel comics|dc comics/i,
  'dog breed': /dog breed|breed of dog/i,
  'sea creature': /species of (fish|shark|ray|whale|dolphin|crustacean|crab|shrimp|mollus[ck]|cephalopod|squid|octopus|jellyfish|coral|sea|marine|bony fish|cartilaginous)|marine (animal|mammal|invertebrate|fish)|family of fish|genus of fish|order of fish/i,
  'social network or messenger': /social (network|media|networking)|instant messaging|messaging (app|application|service|platform)|messenger|video[- ]sharing|microblogging|live streaming/i,
  'famous video game': /video game/i,
  'vegetable': /vegetable|root crop|edible plant|cultivar|legume/i,
  'world capital': /capital (city )?of|capital and largest city|national capital/i,
  'something in a kitchen': /kitchen|cookware|kitchenware|utensil|(home|household|kitchen) appliance|tableware|cutlery|cooking (vessel|pot|device)/i,
  'school subject': /academic discipline|school subject|branch of (science|mathematics|biology|physics)|field of (study|science)|^language|natural science|social science/i,
  'color': /\bcolou?r\b|shade of|\bhue\b|pigment/i,
  'famous anime': /anime|manga/i,
  'clothing or shoe brand': /(clothing|fashion|apparel|footwear|shoe|sportswear|luxury|streetwear|outdoor)[\w ,&-]*(brand|company|house|label|retailer|manufacturer)|fashion house|fashion designer/i,
  'cat breed': /cat breed|breed of (domestic )?cat/i,
  'bird': /species of birds?|bird species|(family|genus|order) of birds|\bbirds?\b/i,
  'dinosaur': /dinosaur|pterosaur|plesiosaur|ichthyosaur|mosasaur|genus of (theropod|sauropod|ornithopod|ceratopsian|archosaur|reptiles)/i,
  'Pokémon': /Pok[ée]mon/i,
  'Marvel or DC villain': /(super)?villain|Marvel Comics|DC Comics/i,
  'cheese': /cheese/i,
  'candy or chocolate brand': /chocolate|candy|confectioner|chewing gum|sweets|lollipop|bonbon/i,
  'gemstone': /gemstone|\bgem\b|mineral|variety of (quartz|beryl|corundum|feldspar|garnet|chalcedony)|semi-?precious/i,
  'tree': /species of (tree|plant|conifer|flowering plant)|genus of (trees|plants|flowering plants|conifers)|\btree\b/i,
  'pasta shape': /pasta/i,
  'airline': /airline|air carrier/i,
  'game console': /(video )?game console|handheld (game )?(console|system)|home video game/i,
  'insect': /insect|beetle|butterfly|moth|species of (fly|ant|bee|wasp)|(genus|family) of (insects|beetles|moths|butterflies|flies)/i,
  'spice or seasoning': /spice|seasoning|culinary herb|\bherb\b|condiment/i,
  'programming language': /programming language/i,
  'tech company': /(technology|software|internet|electronics|semiconductor|computer|video game|e-commerce|telecommunications)[\w ,&-]*(company|corporation|developer|conglomerate)|tech(nology)? company/i
};
CATEGORIES.forEach(c => { const m = /\*(.+?)\*/.exec(c.en); if (m && WIKI_RULES[m[1]]) c.wiki = WIKI_RULES[m[1]]; });
