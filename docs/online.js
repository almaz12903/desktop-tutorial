// =====================================================================
//  online.js: онлайн-комнаты
//  Канал «lobby» — список открытых комнат (каждый хост объявляет свою).
//  Канал «room-КОД» — игроки комнаты: кто в ней сидит (presence)
//  и сообщения игры (старт, ходы, ответы, чат).
//  Хост — тот, кто создал комнату: его браузер ведёт игру.
// =====================================================================
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let lobbyCh = null, roomCh = null, room = null, roomSize = 4, early = [], lastList = [], privRoom = false;

function onlineSay(text) { $('netStatus').textContent = text || ''; }
function myState(extra) { return { name: profile.nick, look: profile.look, badges: myBadges(), ...extra }; }

// ===== Список комнат =====
function openLobby() {
  if (lobbyCh) return;
  onlineSay(t('connecting'));
  lobbyCh = netOpen('lobby', {
    onStatus: ok => onlineSay(ok ? '' : t('netOff')),
    onSync: list => renderRoomList(list)
  });
}
// Список всех публичных комнат: и те, что ждут игроков, и те, где уже идёт игра
function renderRoomList(list) {
  lastList = list.filter(s => s && s.code);
  const rooms = lastList.filter(s => !room || s.code !== room.code)
    .sort((a, b) => (a.started - b.started) || ((b.count | 0) - (a.count | 0)));
  const box = $('roomList');
  box.innerHTML = rooms.length ? '' : `<p class="muted">${t('noRooms')}</p>`;
  rooms.slice(0, 30).forEach((r, k) => {
    const open = !r.started && (r.count | 0) < (r.max | 0);
    const b = document.createElement('button'); b.className = 'roomItem' + (open ? '' : ' closed'); b.style.animationDelay = k * .04 + 's';
    b.innerHTML = '<b></b><span></span><em></em><i></i><u></u>';
    b.querySelector('b').textContent = String(r.code).slice(0, 5);
    b.querySelector('span').innerHTML = nickHTML(String(r.host || ''));
    b.querySelector('em').textContent = r.started ? t('stPlaying') : t('stLobby');
    b.querySelector('em').className = r.started ? 'playing' : 'inlobby';
    b.querySelector('i').textContent = `${r.count | 0}/${r.max | 0}`;
    b.querySelector('u').textContent = open ? t('join') : (r.started ? '…' : t('full'));
    b.disabled = !open;
    b.onclick = () => joinRoom(String(r.code), false);
    box.appendChild(b);
  });
}
// «Быстрая игра»: садимся в публичную комнату нужного размера, а если такой нет, создаём свою
$('btnQuick').onclick = () => {
  const fit = lastList.filter(r => !r.started && (r.count | 0) < (r.max | 0) && (r.max | 0) === roomSize)
    .sort((a, b) => (b.count | 0) - (a.count | 0))[0];
  if (fit) joinRoom(String(fit.code), false);
  else createRoom(false);
};
function renderPriv() {
  document.querySelectorAll('#privSeg button').forEach(b => b.classList.toggle('on', (b.dataset.priv === '1') === privRoom));
  $('privNote').textContent = t(privRoom ? 'privateNote' : 'publicNote');
}
document.querySelectorAll('#privSeg button').forEach(b => b.onclick = () => { privRoom = b.dataset.priv === '1'; renderPriv(); });
renderPriv();
function renderSizes() {
  $('sizes').innerHTML = [2, 3, 4, 5, 6].map(n => `<button class="${n === roomSize ? 'on' : ''}" data-n="${n}">${n}</button>`).join('');
  $('sizes').querySelectorAll('button').forEach(b => b.onclick = () => { roomSize = +b.dataset.n; renderSizes(); });
}
renderSizes();
function createRoom(priv) {
  let code = ''; for (let i = 0; i < 5; i++) code += CODE_ABC[Math.random() * CODE_ABC.length | 0];
  joinRoom(code, true, priv);
}
$('btnCreate').onclick = () => createRoom(privRoom);
$('joinForm').addEventListener('submit', e => {
  e.preventDefault();
  const code = $('joinCode').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  if (code.length === 5) joinRoom(code, false);
});

// ===== Комната =====
function joinRoom(code, host, priv) {
  leaveRoom();
  room = { code, host, priv: !!priv, max: host ? roomSize : 6, members: [], hadHost: false, started: false, countdown: null };
  show('scrRoom');
  $('roomTitle').textContent = t('onlineRoom');
  $('roomCode').classList.remove('hidden'); $('roomCode').innerHTML = `${t('roomCode')} <b></b>`; $('roomCode').querySelector('b').textContent = code;
  $('btnStart').classList.toggle('hidden', !host); $('btnStart').disabled = true;
  emptySeats(room.max); $('roomStatus').textContent = t('connecting');
  const r = room;
  roomCh = netOpen('room-' + code, {
    onStatus: ok => { if (room === r) $('roomStatus').textContent = ok ? (host ? t('waiting') : t('waitHost')) : t('netOff'); },
    onSync: list => onMembers(r, list),
    onMsg: m => onRoomMsg(r, m)
  });
  roomCh.track(myState({ t: Date.now(), host, max: room.max }));
  // через 6 секунд никого нет — такой комнаты не существует
  if (!host) setTimeout(() => { if (room === r && !r.hadHost) { $('roomStatus').textContent = t('roomNotFound'); } }, 6000);
}
function leaveRoom() {
  if (!room) return;
  clearTimeout(room.countdown);
  if (room.host && lobbyCh) lobbyCh.untrack();
  if (roomCh) { roomCh.untrack(); roomCh.leave(); }
  roomCh = null; room = null; early = [];
}
function onMembers(r, list) {
  if (room !== r) return;
  list = list.filter(m => m && m.id).sort((a, b) => (a.t || 0) - (b.t || 0));
  const hostSt = list.find(m => m.host);
  if (hostSt) { r.hadHost = true; if (!r.host) r.max = Math.max(2, Math.min(6, hostSt.max | 0)); }
  // идёт игра: следим, кто вышел
  if (r.started) {
    const ids = new Set(list.map(m => m.id));
    (r.roster || []).forEach(p => { if (!ids.has(p.id) && !(r.gone || (r.gone = new Set())).has(p.id)) { r.gone.add(p.id); if (window.gameLeft) gameLeft(p.id); } });
    if (!r.host && r.hadHost && !hostSt) hostGone();
    return;
  }
  if (!r.host && r.hadHost && !hostSt) { $('roomStatus').textContent = t('hostLeft'); emptySeats(r.max); return; }
  if (!r.host && hostSt && hostSt.started) { $('roomStatus').textContent = t('roomStarted'); return; }
  const seated = list.slice(0, r.max);
  if (!r.host && hostSt && !seated.some(m => m.id === MY_ID) && list.some(m => m.id === MY_ID)) { $('roomStatus').textContent = t('roomFull'); }
  r.members = seated;
  // перерисовываем места, только если кто-то пришёл или ушёл
  const sig = seated.map(m => m.id).join(',') + '|' + r.max;
  if (sig === r.sig) return;
  r.sig = sig;
  emptySeats(r.max);
  seated.forEach((m, i) => fillSeat($('seats').children[i], { name: cutNick(m.name), look: normalizeLook(m.look), badges: m.badges, me: m.id === MY_ID }));
  if (r.host) {
    announce(r, seated.length, false);
    $('btnStart').disabled = seated.length < 2;
    $('roomStatus').textContent = seated.length < 2 ? t('waiting') : t('canStart', { n: seated.length, m: r.max });
    // комната заполнилась — стартуем сами через 3 секунды
    clearTimeout(r.countdown); r.countdown = null;
    if (seated.length >= r.max) { $('roomStatus').textContent = t('starting') + ' 3…'; Sfx.play('go'); r.countdown = setTimeout(() => startOnline(r), 3000); }
  } else if (hostSt) $('roomStatus').textContent = t('waitHost');
}
// хост объявляет свою комнату в общем списке (закрытые комнаты не видны, в них входят только по коду)
function announce(r, count, started) {
  if (!lobbyCh || r.priv) return;
  lobbyCh.track({ code: r.code, host: profile.nick, count, max: r.max, started });
}
$('btnStart').onclick = () => { if (room && room.host) startOnline(room); };
function startOnline(r) {
  if (room !== r || r.started || r.members.length < 2) return;
  r.started = true; clearTimeout(r.countdown);
  const roster = r.members.map(m => ({ id: m.id, name: cutNick(m.name), look: normalizeLook(m.look), badges: m.badges }));
  r.roster = roster;
  const cats = window.packCats ? packCats() : shuffle(CATEGORIES.map((c, k) => k));
  roomCh.send({ t: 'start', roster, cats });
  roomCh.track(myState({ t: r.members[0].t, host: true, max: r.max, started: true }));
  announce(r, roster.length, true);
  enterRound(roster, { mode: 'host', me: 0, cats, send: m => roomCh && roomCh.send(m), myId: MY_ID });
}
function onRoomMsg(r, m) {
  if (room !== r || !m || typeof m !== 'object') return;
  if (m.t === 'start' && !r.host && !r.started) {
    const roster = (Array.isArray(m.roster) ? m.roster : []).slice(0, 6).map(p => ({ id: String(p.id), name: cutNick(p.name), look: normalizeLook(p.look), badges: p.badges }));
    const me = roster.findIndex(p => p.id === MY_ID);
    if (me < 0) { $('roomStatus').textContent = t('roomStarted'); return; }
    const cats = (Array.isArray(m.cats) ? m.cats : []).filter(k => Number.isInteger(k) && CATEGORIES[k]);
    r.started = true; r.roster = roster;
    enterRound(roster, { mode: 'follow', me, cats: cats.length ? cats : CATEGORIES.map((c, k) => k), send: x => roomCh && roomCh.send(x), myId: MY_ID });
    // сообщения, пришедшие пока закрывались двери, отдаём игре чуть позже
    setTimeout(() => { const q = early; early = []; q.forEach(x => gameMessage(x)); }, 900);
    return;
  }
  if (m.t === 'chat') { chatFrom(String(m.id), String(m.text || '')); return; }
  if (!r.started) return;
  if (!G) { early.push(m); return; }
  gameMessage(m);
}
function hostGone() {
  if (!G || G.over) return;
  G.over = true; stopTimer();
  $('overTitle').textContent = t('hostLeft'); $('overText').textContent = '';
  $('btnAgain').classList.add('hidden'); $('over').classList.remove('hidden');
}

// подключаемся к списку комнат, когда открыт экран выбора игры
window.onScreen = id => { if (id === 'scrMode') openLobby(); };
window.onOnlineLang = () => { renderSizes(); renderPriv(); renderRoomList(lastList); if (lobbyCh) onlineSay(''); };
window.addEventListener('beforeunload', () => { leaveRoom(); if (lobbyCh) lobbyCh.leave(); });
