// =====================================================================
//  menu.js: главное меню (сетка плиток), настройки, «Как играть»,
//  наборы тем, «Ежедневный вызов» и «Бесконечный» режим,
//  награды за серию дней и полный экран на телефоне.
// =====================================================================

// ===== Настройки (хранятся в браузере) =====
const SET_DEFAULT = { lowPower: false, colorblind: false, autocorrect: true, calm: false, fullscreen: true, showChat: true, shareLink: true, pack: 'all' };
window.SET = { ...SET_DEFAULT };
try { Object.assign(SET, JSON.parse(localStorage.getItem('hanami.settings') || '{}')); } catch (e) {}
function saveSet() { try { localStorage.setItem('hanami.settings', JSON.stringify(SET)); } catch (e) {} }

// цвета редкостей: обычные и для дальтоников (палитра Okabe–Ito)
const RARITY_BASE = Scene.theme.rarity.map(r => r.color);
const RARITY_CB = ['#bbbbbb', '#56b4e9', '#cc79a7', '#f0e442', '#e69f00'];
function applySet() {
  Scene.theme.rarity.forEach((r, k) => r.color = SET.colorblind ? RARITY_CB[k] : RARITY_BASE[k]);
  document.body.classList.toggle('cb', SET.colorblind);
  document.body.classList.toggle('calm', SET.calm);
  document.body.classList.toggle('lowPower', SET.lowPower);
  document.body.classList.toggle('noChat', !SET.showChat);
  if (SET.lowPower) Scene.setParallax(false);
}
applySet();

const SETTINGS = [
  ['lowPower', 'sLow', 'sLowN'], ['colorblind', 'sCb', 'sCbN'], ['autocorrect', 'sAuto', 'sAutoN'],
  ['calm', 'sCalm', 'sCalmN'], ['showChat', 'sChat', 'sChatN'], ['fullscreen', 'sFull', 'sFullN'], ['shareLink', 'sShare', 'sShareN']
];
function renderSettings() {
  $('setList').innerHTML = SETTINGS.map(([k, n, d]) =>
    `<label class="setRow"><div><b>${t(n)}</b><small>${t(d)}</small></div><span class="sw2"><input type="checkbox" data-k="${k}" ${SET[k] ? 'checked' : ''}><i></i></span></label>`).join('') +
    `<button class="setRow danger" id="setClear"><div><b>${t('sClear')}</b><small>${t('sClearN')}</small></div><span>↺</span></button>`;
  $('setList').querySelectorAll('input[data-k]').forEach(i => i.onchange = () => { SET[i.dataset.k] = i.checked; saveSet(); applySet(); });
  $('setClear').onclick = () => {
    Object.assign(SET, SET_DEFAULT); saveSet(); applySet(); renderSettings(); toast(t('sCleared'));
  };
  $('setVolume').value = Math.round(Sfx.volume * 100);
  document.querySelectorAll('#settings [data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
}
$('setVolume').oninput = e => Sfx.setVolume(e.target.value / 100);
$('setVolume').onchange = () => Sfx.play('correct');
document.querySelectorAll('#settings [data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); renderSettings(); });

// ===== Окна-«листы»: открыть / закрыть =====
function openSheet(id) {
  document.querySelectorAll('.sheet').forEach(s => s.classList.toggle('hidden', s.id !== id));
  if (id === 'settings') renderSettings();
  if (id === 'hub') renderHub();
  if (id === 'packs') renderPacks();
  if (id === 'howto') renderHowto();
}
function closeSheets() { document.querySelectorAll('.sheet').forEach(s => s.classList.add('hidden')); }
document.querySelectorAll('.sheet').forEach(s => {
  s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-close]')) closeSheets(); });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });
$('btnHub').onclick = () => openSheet('hub');
$('btnGameSettings').onclick = () => { $('menu').classList.add('hidden'); openSheet('settings'); };

// маленькое всплывающее сообщение внизу экрана
function toast(text) {
  let el = $('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.textContent = text; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(el.tm); el.tm = setTimeout(() => el.classList.remove('show'), 3200);
}

// ===== Главное меню =====
function renderHub() {
  const d = dailyState(), day = dayNumber(), r = d.results[day];
  $('hubDailyNote').textContent = r ? `#${day} ✓ ${r.score}` : `#${day} · ${t('dailyNew')}`;
  $('hubPackNote').textContent = packName(SET.pack);
}
document.querySelectorAll('#hub [data-go]').forEach(b => b.onclick = () => {
  const go = b.dataset.go; closeSheets();
  if (go === 'daily') startSolo('daily');
  else if (go === 'unlimited') startSolo('unlimited');
  else if (go === 'play') show('scrMode');
  else if (go === 'char') show('scrChar');
  else if (go === 'account') $('btnAccount').click();
  else if (go === 'top') { show('scrMain'); const tp = $('topPanel'); if (tp) { tp.scrollIntoView({ behavior: 'smooth' }); tp.classList.remove('pulse'); void tp.offsetWidth; tp.classList.add('pulse'); } }
  else openSheet(go);
});

// ===== Как играть =====
function renderHowto() {
  const R = Scene.theme.rarity;
  $('howList').innerHTML = t('howSteps').map((s, k) => `<div class="howStep" style="animation-delay:${k * .06}s"><i>${k + 1}</i><p>${s}</p></div>`).join('') +
    `<div class="howRar">${R.map(r => `<span style="border-color:${r.color};color:${r.color}">${r.kanji} ${r.name}<small>+${r.points}</small></span>`).join('')}</div>` +
    `<p class="muted small">${t('howPhone')}</p>`;
}

// ===== Наборы тем =====
const PACKS = {
  all: { icon: '✿', cats: null },
  animals: { icon: '🐾', cats: [3, 11, 12, 20, 21, 22, 32] },
  brands: { icon: '🏷', cats: [0, 4, 9, 13, 19, 26, 30, 31, 35] },
  food: { icon: '🍙', cats: [1, 9, 16, 25, 26, 29, 33] },
  fun: { icon: '🎮', cats: [10, 14, 15, 18, 23, 24, 31] },
  world: { icon: '🌍', cats: [2, 5, 6, 7, 8, 17, 27, 28, 30, 34] }
};
const packName = id => t('pack_' + id);
// номера категорий выбранного набора в случайном порядке (для игры с ботами, онлайна и «Бесконечного»)
window.packCats = () => {
  const p = PACKS[SET.pack] || PACKS.all;
  return shuffle((p.cats || CATEGORIES.map((c, k) => k)).filter(k => CATEGORIES[k]));
};
function renderPacks() {
  $('packGrid').innerHTML = Object.entries(PACKS).map(([id, p], k) => {
    const n = (p.cats || CATEGORIES).length;
    const ex = (p.cats || [0, 14, 21]).slice(0, 3).map(i => CATEGORIES[i] ? catText(CATEGORIES[i]).replace(/^\S+\s/, '').replace(/\*/g, '') : '').join(', ');
    return `<button class="pack ${SET.pack === id ? 'on' : ''}" data-p="${id}" style="animation-delay:${k * .05}s"><i>${p.icon}</i><b>${packName(id)}</b><small>${n} ${t('topics')} · ${ex}…</small></button>`;
  }).join('');
  $('packGrid').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { SET.pack = b.dataset.p; saveSet(); renderPacks(); toast(t('packSet', { p: packName(SET.pack) })); });
}

// ===== Ежедневный вызов =====
// Номер дня: 1 декабря 2026 = #1. У всех игроков в один день одни и те же 7 тем.
function dayNumber(date = new Date()) {
  return Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2026, 11, 1)) / 864e5) + 1;
}
function dailyCats(day) {
  const r = mulberry(day * 7919 + 17), ids = CATEGORIES.map((c, k) => k);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return ids.slice(0, 7);
}
function dailyState() {
  let d = null; try { d = JSON.parse(localStorage.getItem('hanami.daily') || 'null'); } catch (e) {}
  return { lastDay: 0, streak: 0, maxStreak: 0, best: 0, results: {}, ...(d || {}) };
}
function saveDaily(d) {
  const keep = Object.keys(d.results).map(Number).sort((a, b) => b - a).slice(0, 40);
  d.results = Object.fromEntries(keep.map(k => [k, d.results[k]]));
  try { localStorage.setItem('hanami.daily', JSON.stringify(d)); } catch (e) {}
}
// текущая серия: если вчера не играл, серия сгорела
function liveStreak(d = dailyState()) { const today = dayNumber(); return d.lastDay >= today - 1 ? d.streak : 0; }
const maxDayStreak = () => Math.max(dailyState().maxStreak, profile.stats.maxDayStreak || 0);

window.dailyDone = (day, score, grid) => {
  const d = dailyState();
  if (!d.results[day]) {
    d.streak = d.lastDay === day - 1 ? d.streak + 1 : (d.lastDay === day ? d.streak : 1);
    d.lastDay = Math.max(d.lastDay, day); d.maxStreak = Math.max(d.maxStreak, d.streak); d.best = Math.max(d.best, score);
    d.results[day] = { score, grid };
    saveDaily(d);
    profile.stats.dayStreak = d.streak; profile.stats.maxDayStreak = Math.max(profile.stats.maxDayStreak || 0, d.maxStreak);
    saveProfile(); if (window.pushStats) pushStats();
  }
  const next = nextUnlock(maxDayStreak());
  return t('dailyStreak', { n: d.streak }) + (next ? ' · ' + t('nextUnlock', { n: next.days - maxDayStreak(), item: next.name }) : '');
};
// одиночные режимы тоже считаются в рекорд и лучшие ответы
window.recordSolo = (score, amaterasu) => {
  const s = profile.stats; s.best = Math.max(s.best, score); s.amaterasu += amaterasu;
  saveProfile(); if (window.pushStats) pushStats();
};
function untilMidnight() {
  const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const min = Math.ceil((m - n) / 60000); return t('inTime', { h: Math.floor(min / 60), m: min % 60 });
}
function startSolo(mode) {
  if (mode === 'daily') {
    const day = dayNumber(), r = dailyState().results[day];
    if (r) { toast(t('dailyPlayed', { s: r.score, g: r.grid, time: untilMidnight() })); return; }
    enterRound([{ name: profile.nick, look: profile.look, badges: myBadges(), me: true }], { mode: 'daily', cats: dailyCats(day), day });
  } else {
    enterRound([{ name: profile.nick, look: profile.look, badges: myBadges(), me: true }], { mode: 'unlimited', cats: packCats() });
  }
}
// кнопка «Ежедневный вызов» на главном экране
(() => {
  const b = document.createElement('button'); b.className = 'lb daily'; b.id = 'goDaily';
  b.innerHTML = `<span id="goDailyT"></span><small id="goDailyS"></small>`;
  $('goPlay').after(b); b.onclick = () => startSolo('daily');
})();
function renderDailyBtn() {
  const day = dayNumber(), d = dailyState(), r = d.results[day], st = liveStreak(d);
  $('goDailyT').textContent = t('daily') + ' #' + day;
  $('goDailyS').textContent = r ? `✓ ${r.score} · ${t('dailyStreakShort', { n: st })}` : (st ? t('dailyKeep', { n: st }) : t('dailyNew'));
  $('goDaily').classList.toggle('done', !!r);
}
renderDailyBtn();

// «Поделиться» результатом
$('btnShare').onclick = async () => {
  const text = G && G.shareText; if (!text) return;
  try { if (navigator.share && document.body.classList.contains('mobile')) { await navigator.share({ text }); return; } } catch (e) { return; }
  try { await navigator.clipboard.writeText(text); toast(t('copied')); } catch (e) { toast(text); }
};
// «Ещё раз» в «Бесконечном» запускает новый забег без выхода в лобби
const againDefault = $('btnAgain').onclick;
$('btnAgain').onclick = () => {
  if (G && G.mode === 'unlimited') {
    $('over').classList.add('hidden'); const roster = [{ name: profile.nick, look: profile.look, badges: myBadges(), me: true }];
    stopRound(); $('rarityFill') && ($('rarityFill').innerHTML = ''); startRound(roster, { mode: 'unlimited', cats: packCats() });
  } else againDefault();
};

// ===== Награды за серию ежедневных вызовов =====
const UNLOCKS = [
  { days: 3, key: 'head', id: 'foxmask' }, { days: 3, key: 'top', id: 'haori' },
  { days: 7, key: 'head', id: 'kasa' }, { days: 7, key: 'top', id: 'samurai' },
  { days: 14, key: 'head', id: 'crown' }, { days: 14, key: 'top', id: 'priest' },
  { days: 30, key: 'head', id: 'halo' }, { days: 30, key: 'hair', id: 'princess' }
];
const lockOf = (key, id) => UNLOCKS.find(u => u.key === key && u.id === id && maxDayStreak() < u.days);
function itemName(key, id) {
  const c = CUSTOM.find(x => x.key === key), it = c && c.list.find(x => x[0] === id);
  return it ? (LANG === 'ru' ? it[1] : it[2]) : id;
}
function nextUnlock(have) {
  const u = UNLOCKS.find(x => x.days > have); return u ? { days: u.days, name: itemName(u.key, u.id) } : null;
}
// в редакторе закрытые вещи показываем с замком
const renderEditorBase = renderEditor;
renderEditor = function () {
  renderEditorBase();
  $('choices').querySelectorAll('.opt').forEach(b => {
    const u = lockOf(tab, b.dataset.v); if (!u) return;
    b.classList.add('locked'); b.insertAdjacentHTML('beforeend', `<em>🔒 ${t('days', { n: u.days })}</em>`);
    b.onclick = e => { e.stopPropagation(); toast(t('lockedItem', { n: u.days })); };
  });
};
// «Случайно» не выдаёт закрытые вещи
const randomBase = $('btnRandom').onclick;
$('btnRandom').onclick = () => {
  randomBase();
  const L = profile.look;
  UNLOCKS.forEach(u => { if (L[u.key] === u.id && lockOf(u.key, u.id)) L[u.key] = u.key === 'hair' ? 'long' : u.key === 'head' ? 'none' : 'tee'; });
  renderEditor();
};

// ===== Полный экран на телефоне =====
// Браузер разрешает полный экран только после касания, поэтому включаем его на первое нажатие кнопки.
document.addEventListener('click', e => {
  if (!SET.fullscreen || !document.body.classList.contains('mobile') || !e.target.closest('button')) return;
  const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || document.fullscreenElement || document.webkitFullscreenElement) return;
  try { const p = req.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (err) {}
}, true);

// язык поменялся: обновляем всё, что нарисовано из этого файла
const langBase = window.onLangChange;
window.onLangChange = () => {
  langBase && langBase(); renderDailyBtn();
  if (!$('hub').classList.contains('hidden')) renderHub();
  if (!$('packs').classList.contains('hidden')) renderPacks();
  if (!$('howto').classList.contains('hidden')) renderHowto();
};
// вернулись в лобби: кнопка дня могла поменяться
const showBase = window.onScreen;
window.onScreen = id => { showBase && showBase(id); if (id === 'scrMain') renderDailyBtn(); };
