// =====================================================================
//  lobby.js: лобби, выбор числа игроков, комната ожидания,
//  редактор персонажа и двери при входе в раунд
// =====================================================================

// ===== Профиль игрока (пока хранится в браузере; позже перенесём в аккаунт) =====
const profile = { nick: '', look: null };
try { Object.assign(profile, JSON.parse(localStorage.getItem('hanami.profile') || '{}')); } catch (e) {}
if (!profile.look) profile.look = randomLook();
if (!profile.nick) profile.nick = LANG === 'ru' ? 'Игрок' : 'Player';
function saveProfile() { try { localStorage.setItem('hanami.profile', JSON.stringify(profile)); } catch (e) {} }

function paint(canvas, look, pose) { const g = canvas.getContext('2d'); g.clearRect(0, 0, CW, CH); g.drawImage(drawCharacter(look, pose || {}), 0, 0); }

// ===== Переключение экранов =====
let navStack = ['scrMain'];
function show(id, push = true) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  if (push) navStack.push(id);
  if (id === 'scrMain') renderMain();
  if (id === 'scrChar') renderEditor();
}
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { cancelRoom(); navStack.pop(); show(navStack[navStack.length - 1] || 'scrMain', false); });
document.querySelectorAll('.langBtn').forEach(b => b.onclick = () => setLang(b.dataset.lang));
window.onLangChange = () => { renderMain(); if ($('scrChar').classList.contains('on')) renderEditor(); renderModes(); if (window.onAccLang) onAccLang(); };

// ===== Главный экран =====
let heroAnim = 0;
function renderMain() {
  $('heroName').textContent = profile.nick;
  paint($('heroChar'), profile.look);
  $('rarityRow').innerHTML = Scene.theme.rarity.map(r => `<span style="color:${r.color}">${r.kanji} ${r.name}</span>`).join('');
}
setInterval(() => { heroAnim++; if ($('scrMain').classList.contains('on')) paint($('heroChar'), profile.look, { breath: heroAnim % 2 === 1, blink: heroAnim % 7 === 0 }); }, 600);
$('goPlay').onclick = () => show('scrMode');
$('goChar').onclick = () => show('scrChar');

// ===== Выбор количества игроков: 2, 3, 4, 5, 6 =====
function renderModes() {
  $('modes').innerHTML = [2, 3, 4, 5, 6].map((n, k) =>
    `<button class="mode" data-n="${n}" style="animation-delay:${k * .06}s"><div class="dots">${'<i></i>'.repeat(n)}</div><b>${n}</b><small>${t('players')}</small></button>`).join('');
  $('modes').querySelectorAll('.mode').forEach(b => b.onclick = () => openRoom(+b.dataset.n));
}
renderModes();

// ===== Комната ожидания: боты заходят по одному, потом отсчёт =====
let roomTimer = [], roster = [], lastN = 4;
function cancelRoom() { roomTimer.forEach(clearTimeout); roomTimer = []; }
function openRoom(n) {
  cancelRoom(); lastN = n; show('scrRoom');
  $('roomTitle').textContent = `${n} ${t('players')}`;
  const names = shuffle(t('bots'));
  roster = [{ name: profile.nick, look: profile.look, me: true }];
  for (let i = 1; i < n; i++) roster.push({ name: names[i % names.length], look: randomLook(), me: false });
  const seats = $('seats'); seats.innerHTML = '';
  roster.forEach(() => { const s = document.createElement('div'); s.className = 'seat'; s.innerHTML = '<span class="wait">…</span>'; seats.appendChild(s); });
  const fill = i => {
    const s = seats.children[i], r = roster[i];
    s.className = 'seat filled' + (r.me ? ' me' : ''); s.innerHTML = '<canvas width="24" height="34"></canvas><b></b>';
    s.querySelector('b').textContent = r.name; paint(s.querySelector('canvas'), r.look);
  };
  fill(0); $('roomStatus').textContent = t('waiting');
  let delay = 400;
  for (let i = 1; i < n; i++) { delay += 450 + Math.random() * 600; roomTimer.push(setTimeout(() => fill(i), delay)); }
  for (let c = 3; c >= 1; c--) roomTimer.push(setTimeout(() => $('roomStatus').textContent = `${t('starting')} ${c}…`, delay + 600 + (3 - c) * 800));
  roomTimer.push(setTimeout(() => enterRound(roster), delay + 600 + 3 * 800));
}

// ===== Вход в раунд: двери закрываются над лобби и открываются уже в локации =====
async function enterRound(list) {
  const doors = $('doors');
  doors.classList.add('closed'); await sleep(800);
  $('lobby').classList.add('hidden'); $('game').classList.remove('hidden');
  $('over').classList.add('hidden'); $('menu').classList.add('hidden');
  Scene.start(); applyLang();
  startRound(list);
  await sleep(500);
  doors.classList.remove('closed');
}
async function backToLobby() {
  const doors = $('doors');
  doors.classList.add('closed'); await sleep(800);
  stopRound(); Scene.stop();
  $('game').classList.add('hidden'); $('lobby').classList.remove('hidden');
  navStack = ['scrMain']; show('scrMain', false);
  await sleep(300); doors.classList.remove('closed');
}
$('btnLeave').onclick = backToLobby;
$('btnToLobby').onclick = backToLobby;
$('btnAgain').onclick = () => { $('over').classList.add('hidden'); openRoomFromGame(); };
async function openRoomFromGame() { await backToLobby(); openRoom(lastN); }

// ===== Редактор персонажа =====
let tab = 'race';
function renderEditor() {
  $('nick').value = profile.nick;
  paint($('bigChar'), profile.look);
  // сколько всего вариантов
  const total = CUSTOM.reduce((s, c) => s + (c.list ? c.list.length : c.colors.length), 0);
  $('optCount').textContent = `${total} ${t('options')} · ${t('combos')}`;
  $('tabs').innerHTML = CUSTOM.map(c => `<button data-k="${c.key}" class="${c.key === tab ? 'on' : ''}">${c[LANG]}</button>`).join('');
  $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.k; renderEditor(); });
  const c = CUSTOM.find(x => x.key === tab), cur = profile.look[tab], box = $('choices');
  box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  if (c.list) {
    // у каждого варианта маленькое превью персонажа с этой деталью
    box.innerHTML = c.list.map(([id, ru, en]) => `<button class="opt ${id === cur ? 'on' : ''}" data-v="${id}"><canvas width="24" height="34"></canvas><span>${LANG === 'ru' ? ru : en}</span></button>`).join('');
    box.querySelectorAll('.opt').forEach(b => paint(b.querySelector('canvas'), { ...profile.look, [tab]: b.dataset.v }));
  } else {
    box.innerHTML = c.colors.map(col => `<button class="sw ${col === cur ? 'on' : ''}" data-v="${col}" style="background:${col}"></button>`).join('') +
      `<label class="custom">${t('customColor')} <input type="color" id="pick" value="${cur}"></label>`;
    $('pick').oninput = e => { profile.look[tab] = e.target.value; paint($('bigChar'), profile.look); };
  }
  box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { profile.look[tab] = b.dataset.v; renderEditor(); });
}
$('btnRandom').onclick = () => { profile.look = randomLook(); renderEditor(); };
$('btnSave').onclick = () => {
  profile.nick = $('nick').value.trim().slice(0, 14) || profile.nick; saveProfile();
  if (window.syncProfile) syncProfile();     // если вошёл в аккаунт, сохраняем и туда
  const b = $('btnSave'); b.textContent = t('saved'); setTimeout(() => b.textContent = t('save'), 1200);
};
$('nick').addEventListener('input', () => { profile.nick = $('nick').value.trim().slice(0, 14) || profile.nick; });
let edAnim = 0;
setInterval(() => { edAnim++; if ($('scrChar').classList.contains('on')) paint($('bigChar'), profile.look, { breath: edAnim % 2 === 1, blink: edAnim % 6 === 0 }); }, 600);

// ===== Старт =====
applyLang();
show('scrMain', false);
