// =====================================================================
//  lobby.js: лобби, игра с ботами, редактор персонажа, награды
//  и двери при входе в раунд. Онлайн-комнаты живут в online.js.
// =====================================================================

// ===== Профиль игрока (хранится в браузере; при входе в аккаунт синхронизируется) =====
const profile = { nick: '', look: null, stats: null };
try { Object.assign(profile, JSON.parse(localStorage.getItem('hanami.profile') || '{}')); } catch (e) {}
profile.look = normalizeLook(profile.look || randomLook());
if (!profile.look.show) profile.look.show = { star: true, flame: true };
profile.stats = { games: 0, wins: 0, best: 0, amaterasu: 0, streak: 0, ...(profile.stats || {}) };
if (!profile.nick) profile.nick = LANG === 'ru' ? 'Игрок' : 'Player';
function saveProfile() { try { localStorage.setItem('hanami.profile', JSON.stringify(profile)); } catch (e) {} }
// Награды рядом с ником: звезда = сколько раз был лучший ответ, огонёк = победы подряд
function myBadges() {
  const s = profile.stats, sh = profile.look.show || {};
  return { star: sh.star ? s.amaterasu : 0, flame: sh.flame ? s.streak : 0 };
}
// вызывается из игры после каждого раунда
window.recordGame = (won, score, amaterasu) => {
  const s = profile.stats;
  s.games++; if (won) { s.wins++; s.streak++; } else s.streak = 0;
  s.best = Math.max(s.best, score); s.amaterasu += amaterasu;
  saveProfile();
  if (window.pushStats) pushStats();
};

function paint(canvas, look, pose) { const g = canvas.getContext('2d'); g.clearRect(0, 0, CW, CH); g.drawImage(drawCharacter(look, pose || {}), 0, 0); }

// ===== Переключение экранов =====
let navStack = ['scrMain'];
function show(id, push = true) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  if (push) navStack.push(id);
  if (id === 'scrMain') { renderMain(); if (window.refreshTop) refreshTop(); }
  if (id === 'scrChar') renderEditor();
  if (window.onScreen) onScreen(id);
}
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
  cancelRoom(); if (window.leaveRoom) leaveRoom();
  navStack.pop(); show(navStack[navStack.length - 1] || 'scrMain', false);
});
document.querySelectorAll('.langBtn').forEach(b => b.onclick = () => setLang(b.dataset.lang));
window.onLangChange = () => {
  renderMain(); if ($('scrChar').classList.contains('on')) renderEditor(); renderModes();
  if (window.onAccLang) onAccLang(); if (window.onOnlineLang) onOnlineLang();
};

// ===== Главный экран =====
let heroAnim = 0;
function renderMain() {
  $('heroName').innerHTML = nickHTML(profile.nick);
  $('heroBadges').innerHTML = badgeHTML(myBadges());
  paint($('heroChar'), profile.look);
}
setInterval(() => {
  heroAnim++;
  const pose = { breath: heroAnim % 4 >= 2, blink: heroAnim % 14 === 0, anim: heroAnim % 8 };
  if ($('scrMain').classList.contains('on')) paint($('heroChar'), profile.look, pose);
  if ($('scrChar').classList.contains('on')) paint($('bigChar'), profile.look, pose);
}, 300);
$('goPlay').onclick = () => show('scrMode');
$('goChar').onclick = () => show('scrChar');

// ===== Вкладки «Онлайн» и «С ботами» =====
document.querySelectorAll('#modeTabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#modeTabs button').forEach(x => x.classList.toggle('on', x === b));
  $('panelBots').classList.toggle('hidden', b.dataset.mt !== 'bots');
  $('panelOnline').classList.toggle('hidden', b.dataset.mt !== 'online');
});

// ===== Игра с ботами: 2, 3, 4, 5, 6 игроков =====
function renderModes() {
  $('modes').innerHTML = [2, 3, 4, 5, 6].map((n, k) =>
    `<button class="mode" data-n="${n}" style="animation-delay:${k * .06}s"><div class="dots">${'<i></i>'.repeat(n)}</div><b>${n}</b><small>${t('players')}</small></button>`).join('');
  $('modes').querySelectorAll('.mode').forEach(b => b.onclick = () => openRoom(+b.dataset.n));
}
renderModes();

// Места в комнате ожидания
function fillSeat(s, r) {
  if (window.Sfx) Sfx.play('join');
  s.className = 'seat filled' + (r.me ? ' me' : '');
  s.innerHTML = '<canvas width="32" height="40"></canvas><b></b><span class="sb"></span>';
  s.querySelector('b').innerHTML = nickHTML(r.name); s.querySelector('.sb').innerHTML = badgeHTML(r.badges);
  paint(s.querySelector('canvas'), r.look);
}
function emptySeats(n) {
  const seats = $('seats'); seats.innerHTML = '';
  for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'seat'; s.innerHTML = '<span class="wait">…</span>'; seats.appendChild(s); }
}
// Комната с ботами: боты заходят по одному, потом отсчёт
let roomTimer = [], roster = [], lastN = 4;
function cancelRoom() { roomTimer.forEach(clearTimeout); roomTimer = []; }
function openRoom(n) {
  cancelRoom(); lastN = n; show('scrRoom');
  $('roomTitle').textContent = `${n} ${t('players')}`; $('roomCode').classList.add('hidden'); $('btnStart').classList.add('hidden');
  const names = shuffle(t('bots'));
  roster = [{ name: profile.nick, look: profile.look, badges: myBadges(), me: true }];
  for (let i = 1; i < n; i++) {
    const bb = Math.random() < .3 ? { star: 1 + (Math.random() * 12 | 0), flame: Math.random() < .5 ? 1 + (Math.random() * 5 | 0) : 0 } : null;
    roster.push({ name: names[i % names.length], look: randomLook(), badges: bb, me: false });
  }
  emptySeats(n); fillSeat($('seats').children[0], roster[0]); $('roomStatus').textContent = t('waiting');
  let delay = 400;
  for (let i = 1; i < n; i++) { delay += 450 + Math.random() * 600; roomTimer.push(setTimeout(() => fillSeat($('seats').children[i], roster[i]), delay)); }
  for (let c = 3; c >= 1; c--) roomTimer.push(setTimeout(() => { $('roomStatus').textContent = `${t('starting')} ${c}…`; Sfx.play('count'); }, delay + 600 + (3 - c) * 800));
  roomTimer.push(setTimeout(() => enterRound(roster), delay + 600 + 3 * 800));
}

// ===== Вход в раунд: двери закрываются над лобби и открываются уже в локации =====
async function enterRound(list, opts) {
  const doors = $('doors'); Sfx.play('door');
  doors.classList.add('closed'); await sleep(800);
  $('lobby').classList.add('hidden'); $('game').classList.remove('hidden');
  $('over').classList.add('hidden'); $('menu').classList.add('hidden');
  Scene.start(); applyLang();
  startRound(list, opts);
  setTimeout(() => doors.classList.remove('closed'), 500);
}
async function backToLobby() {
  const doors = $('doors'); Sfx.play('door');
  doors.classList.add('closed'); await sleep(800);
  stopRound(); Scene.stop(); if (window.leaveRoom) leaveRoom();
  $('game').classList.add('hidden'); $('lobby').classList.remove('hidden');
  navStack = ['scrMain']; show('scrMain', false);
  await sleep(300); doors.classList.remove('closed');
}
$('btnLeave').onclick = backToLobby;
$('btnToLobby').onclick = backToLobby;
$('btnAgain').onclick = () => { $('over').classList.add('hidden'); openRoomFromGame(); };
async function openRoomFromGame() { await backToLobby(); openRoom(lastN); }

// ===== Редактор персонажа =====
// Вкладки сверху; в каждой: цвета (маленькие кружки) и формы, уже показанные в выбранном цвете.
// Список фильтруется по полу. При выборе ничего не перестраивается, поэтому экран не прыгает.
let tab = 'gender';
const tabList = c => c.list ? c.list.filter(x => c.key === 'gender' || c.key === 'race' || fitsGender(x, profile.look.gender)) : null;
function renderEditor() {
  const L = profile.look;
  $('nick').value = profile.nick;
  paint($('bigChar'), L);
  $('optCount').textContent = `${optionCount()} ${t('options')}`;
  $('showStar').checked = !!L.show.star; $('showFlame').checked = !!L.show.flame;
  $('showStarL').innerHTML = `<img class="ico" src="${STAR_URL}" alt=""> ${profile.stats.amaterasu}`;
  $('showFlameL').innerHTML = `<img class="ico" src="${FLAME_URL}" alt=""> ${profile.stats.streak}`;
  $('showStar').parentElement.title = t('showStar'); $('showFlame').parentElement.title = t('showFlame');
  $('tabs').innerHTML = CUSTOM.map(c => `<button data-k="${c.key}" class="${c.key === tab ? 'on' : ''}">${c[LANG]}</button>`).join('');
  $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.k; renderEditor(); $('choices').scrollTop = 0; });
  $('emojiRow').innerHTML = Object.keys(NICK_EMOJI).map(e => `<button type="button" data-e="${e}" title="${e}"><img src="${NICK_EMOJI_URL[e]}" alt="${e}"></button>`).join('');
  $('emojiRow').querySelectorAll('button').forEach(b => b.onclick = () => addEmoji(b.dataset.e));
  const c = CUSTOM.find(x => x.key === tab), box = $('choices');
  let html = '';
  if (c.colors) {
    const cur = L[c.colorKey];
    html += `<div class="swatches">` + c.colors.map(col => `<button class="sw ${col === cur ? 'on' : ''}" data-c="${col}" style="background:${col}"></button>`).join('') + '</div>';
  }
  const list = tabList(c);
  if (list) html += '<div class="optGrid">' + list.map(([id, ru, en]) => `<button class="opt ${id === L[c.key] ? 'on' : ''}" data-v="${id}"><canvas width="32" height="40"></canvas><span>${LANG === 'ru' ? ru : en}</span></button>`).join('') + '</div>';
  box.innerHTML = html;
  paintThumbs();
  box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
    L[c.key] = b.dataset.v; delete L.__ok;
    if (c.key === 'gender') fixGender();
    refreshEditor();
  });
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    L[c.colorKey] = b.dataset.c; delete L.__ok;
    box.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b));
    paintThumbs(); paint($('bigChar'), L);
  });
}
// миниатюры рисуем по очереди, чтобы не было подвисания
let thumbJob = 0;
function paintThumbs() {
  const c = CUSTOM.find(x => x.key === tab), L = profile.look, job = ++thumbJob;
  const btns = [...$('choices').querySelectorAll('.opt')];
  let k = 0;
  const step = () => {
    if (job !== thumbJob) return;
    const end = Math.min(btns.length, k + 12);
    for (; k < end; k++) paint(btns[k].querySelector('canvas'), { ...L, [c.key]: btns[k].dataset.v, __ok: 0 });
    if (k < btns.length) requestAnimationFrame(step);
  };
  step();
}
// после смены пола: вещи другого пола заменяем подходящими
function fixGender() {
  const L = profile.look;
  [['hair', HAIRS], ['top', TOPS], ['bottom', BOTTOMS]].forEach(([k, list]) => {
    const cur = list.find(x => x[0] === L[k]);
    if (cur && !fitsGender(cur, L.gender)) L[k] = list.find(x => fitsGender(x, L.gender))[0];
  });
}
// выбор формы: меняем только рамку выбора и большого персонажа
function refreshEditor() {
  const c = CUSTOM.find(x => x.key === tab);
  $('choices').querySelectorAll('.opt').forEach(b => b.classList.toggle('on', b.dataset.v === profile.look[c.key]));
  paint($('bigChar'), profile.look);
  if (c.key === 'gender') paintThumbs();
}
function addEmoji(e) {
  const inp = $('nick'), cur = Array.from(inp.value);
  if (cur.length >= 14) return;
  const pos = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
  inp.value = inp.value.slice(0, pos) + e + inp.value.slice(pos);
  profile.nick = cutNick(inp.value.trim()) ; Sfx.play('pop');
  inp.focus(); const np = pos + e.length; try { inp.setSelectionRange(np, np); } catch (er) {}
}
$('showStar').onchange = e => { profile.look.show.star = e.target.checked; saveProfile(); };
$('showFlame').onchange = e => { profile.look.show.flame = e.target.checked; saveProfile(); };
$('btnRandom').onclick = () => { profile.look = { ...randomLook(), show: profile.look.show }; renderEditor(); };
$('btnSave').onclick = () => {
  profile.nick = $('nick').value.trim() ? cutNick($('nick').value.trim()) : profile.nick; saveProfile();
  if (window.syncProfile) syncProfile();     // если вошёл в аккаунт, сохраняем и туда
  const b = $('btnSave'); b.textContent = t('saved'); setTimeout(() => b.textContent = t('save'), 1200);
};
$('nick').addEventListener('input', () => { const v = $('nick').value.trim(); if (v) profile.nick = cutNick(v); });

// ===== Звук вкл/выкл =====
document.querySelectorAll('.muteBtn').forEach(b => b.onclick = e => { e.stopPropagation(); Sfx.setMuted(!Sfx.muted); });
Sfx.setMuted(Sfx.muted);

// ===== Телефон: включаем мобильную раскладку =====
function checkMobile() {
  const m = innerWidth < 900 || innerHeight < 560;
  document.body.classList.toggle('mobile', m);
  document.body.classList.toggle('portrait', innerHeight > innerWidth);
}
addEventListener('resize', checkMobile); checkMobile();
// клавиатура телефона: поднимаем поле ответа над ней
if (window.visualViewport) {
  const kb = () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px');
  visualViewport.addEventListener('resize', kb); visualViewport.addEventListener('scroll', kb);
}

// ===== Старт =====
applyLang();
show('scrMain', false);
