// =====================================================================
//  game.js: правила раунда (очередь ходов, проверка ответов, жизни)
//  Три режима:
//   offline — игра с ботами прямо в браузере;
//   host    — ты создал онлайн-комнату: твой браузер ведёт игру и
//             рассылает всем, что происходит;
//   follow  — ты зашёл в чужую комнату: браузер показывает то,
//             что присылает хост, и отправляет ему твои ответы.
// =====================================================================
const LIVES = 3, TURN_TIME = 15000;
// сколько ходов держится одна категория: 4, а если игроков 5 или 6, то 5 или 6
const turnsPerCategory = () => Math.max(4, G.players.length);

// Приводим ответ к одному виду: маленькие буквы, ё = е, без дефисов и лишних пробелов
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[-–—_.,!?"'’`&]/g, ' ').replace(/\s+/g, ' ').trim();
// Разбираем вопросы: для каждого ответа запоминаем его редкость и id
CATEGORIES.forEach(c => {
  c.lookup = {}; c.answers = [];
  c.tiers.forEach((line, tier) => line.split(';').map(s => s.trim()).filter(Boolean).forEach(a => {
    const names = a.split('|').map(s => s.trim()), id = c.answers.length;
    c.answers.push({ id, tier, ru: names[0], en: names[1] || names[0], names });
    names.forEach(n => c.lookup[norm(n)] = id);
  }));
});

let G = null, gameId = 0;
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ===== Чат =====
function log(html, cls) {
  const li = document.createElement('li'); if (cls) li.className = cls; li.innerHTML = html;
  $('log').appendChild(li); $('log').scrollTop = 1e9;
  if (document.body.classList.contains('mobile') && !$('chat').classList.contains('open')) $('btnChat').classList.add('new');
}
function botSays() {
  if (!G || G.mode !== 'offline' || Math.random() > .25) return;
  const bots = G.players.filter(p => p.bot && !p.dead); if (!bots.length) return;
  const b = bots[Math.random() * bots.length | 0], lines = t('botChat');
  setTimeout(() => log(`<b>${nickHTML(b.name)}:</b> ${esc(lines[Math.random() * lines.length | 0])}`), 500 + Math.random() * 1200);
}

// ===== Вопрос: окно вырастает из точки, текст печатается =====
let typing = 0;
function catText(c) { return c[LANG] || c.ru; }
async function showCategory(n) {
  G.cat = CATEGORIES[G.cats[n % G.cats.length]]; G.catN = n + 1; G.used = new Set(); G.inCat = 0;
  if (window.Sfx) Sfx.play('question');
  const q = $('question');
  q.classList.remove('appear'); void q.offsetWidth; q.classList.add('appear');
  $('qNum').textContent = t('category') + ' ' + G.catN;
  // *слова* в звёздочках подсвечиваем розовым и зелёным по очереди
  const chars = []; let hl = false, k = 0;
  for (const ch of catText(G.cat)) { if (ch === '*') { hl = !hl; if (hl) k++; continue; } chars.push({ ch, cls: hl ? (k % 2 ? 'p' : 'g') : '' }); }
  const id = ++typing, h = $('qText'); h.innerHTML = '';
  log(`${t('category')} ${G.catN}: ${esc(catText(G.cat).replace(/\*/g, ''))}`, 'sys');
  await sleep(650);
  for (let i = 1; i <= chars.length; i++) {
    if (id !== typing) return;
    h.innerHTML = chars.slice(0, i).map(c => c.cls ? `<span class="${c.cls}">${esc(c.ch)}</span>` : esc(c.ch)).join('');
    await sleep(24);
  }
  await sleep(400);
}

// ===== Таймер хода =====
function startTimer(ms) {
  const bar = $('timer').firstElementChild; bar.style.transition = 'none'; bar.style.width = '100%';
  requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `width ${ms}ms linear`; bar.style.width = '0%'; }));
}
function stopTimer() { const bar = $('timer').firstElementChild; bar.style.transition = 'none'; bar.style.width = '0%'; }

// ===== Мой ход: ждём ответ или конец времени =====
let answerResolve = null;
function waitAnswer() {
  return new Promise(resolve => {
    const inp = $('answer'); inp.disabled = false; $('send').disabled = false; inp.value = ''; inp.placeholder = t('answerPh'); inp.focus();
    const to = setTimeout(() => finish(''), TURN_TIME);
    const ticks = [3, 2, 1].map(k => setTimeout(() => window.Sfx && Sfx.play('tick'), TURN_TIME - k * 1000));
    function finish(v) { clearTimeout(to); ticks.forEach(clearTimeout); answerResolve = null; inp.value = ''; inp.disabled = true; $('send').disabled = true; inp.placeholder = t('waitOthers'); resolve(v); }
    answerResolve = finish;
  });
}
$('answerForm').addEventListener('submit', e => { e.preventDefault(); const v = $('answer').value.trim().slice(0, 60); if (v && answerResolve) answerResolve(v); });

// ===== Ход бота: чаще знает частые ответы, иногда ошибается =====
async function botAnswer() {
  await sleep(1400 + Math.random() * 3600);
  // боты стали сильнее: реже ошибаются и чаще знают редкие ответы
  if (Math.random() < .07) { const f = t('botFail'); return Math.random() < .5 ? '' : f[Math.random() * f.length | 0]; }
  const r = Math.random(), want = r < .18 ? 0 : r < .4 ? 1 : r < .66 ? 2 : r < .89 ? 3 : 4;
  for (const tier of [want, 0, 1, 2, 3, 4]) {
    const free = G.cat.answers.filter(a => a.tier === tier && !G.used.has(a.id));
    if (free.length) { const a = free[Math.random() * free.length | 0]; return a[LANG]; }
  }
  return '';
}

// ===== Ход другого человека (онлайн): ждём его ответ по сети =====
let remoteWait = null;
function waitRemote(p) {
  if (G.left && G.left.has(p.id)) return Promise.resolve('');          // игрок вышел
  return new Promise(resolve => {
    const to = setTimeout(() => done(''), TURN_TIME + 1500);           // запас на задержку сети
    function done(v) { clearTimeout(to); remoteWait = null; resolve(v); }
    remoteWait = { id: p.id, done };
  });
}

// ===== Показ хода (одинаковый для всех режимов) =====
// ===== Полоска моих ответов: каждый кусочек — цвет редкости (серый промах — тёмный) =====
function addRarity(tier, text) {
  const fill = $('rarityFill'), seg = document.createElement('i');
  if (tier < 0) { seg.className = 'miss'; seg.title = '✕ ' + text; }
  else { const R = Scene.theme.rarity[tier]; seg.style.background = R.color; seg.title = `${R.kanji} ${R.name} · ${text}`; }
  fill.appendChild(seg);
  const n = fill.children.length, wBar = $('rarityBar').clientWidth || 500;
  fill.style.setProperty('--w', Math.min(30, (wBar - (n - 1) * 2) / n) + 'px');
}
function renderMyHearts() {
  const me = G.players[0];
  $('hearts').innerHTML = Array.from({ length: me.max }, (_, k) => `<img src="${k < me.lives ? HEART_URL : HEART_EMPTY_URL}" alt="">`).join('');
}
function countUp(el, to) {
  const from = +el.textContent || 0, t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / 600); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); el.parentElement.classList.remove('bump'); void el.offsetWidth; el.parentElement.classList.add('bump');
}
function beginTurn(i) {
  const p = G.players[i];
  if (window.Sfx) Sfx.play(p.me ? 'myturn' : 'turn');
  Scene.setTurn(i);
  $('turnInfo').innerHTML = p.me ? t('yourTurn') : t('turnOf', { n: nickHTML(p.name) });
  startTimer(TURN_TIME);
}
async function present(i, r) {
  const gid = G.id, p = G.players[i];
  stopTimer();
  if (r.ok) {
    const R = Scene.theme.rarity[r.tier];
    const shown = r.fix && typeof r.fix[LANG] === 'string' ? r.fix[LANG] : r.text;
    p.score = r.score;
    if (p.me) countUp($('score'), p.score);
    Scene.bubble(i, shown, R);
    if (window.Sfx && r.tier < 4) Sfx.play('correct', r.tier);
    if (p.me) addRarity(r.tier, shown);
    log(`<b>${nickHTML(p.name)}:</b> ${esc(shown)} <span style="color:${R.color}">${R.kanji} ${R.name}</span>` +
      (r.fix && shown !== r.text ? ` <small class="fix">✎ ${esc(r.text)}</small>` : '') + (r.wiki ? ` <small class="fix">${t('wikiOk')}</small>` : ''));
    if (r.tier === 4) { p.amaterasu = (p.amaterasu || 0) + 1; log(t('legendary', { n: nickHTML(p.name) }), 'sys'); if (window.Sfx) Sfx.play('legend'); await Scene.ascend(i); }
    else { Scene.sparkle(i, r.tier); await sleep(950); }
  } else {
    const why = t(['timeout', 'dup', 'wrong'].includes(r.why) ? r.why : 'wrong');
    Scene.bubble(i, r.text || '…', { name: why, color: '#ff9b9b' }, true);
    if (window.Sfx) Sfx.play('wrong');
    if (p.me) addRarity(-1, r.text || '…');
    log(`<b>${nickHTML(p.name)}:</b> ${esc(r.text || '…')} (${why})`);
    await sleep(350);
    if (G.solo) { await sleep(600); botSays(); return; }       // в одиночном режиме жизни не тратятся
    await Scene.pierce(i);
    if (gid !== gameId) return;
    p.lives = r.lives; p.cache = null; Scene.updateTags();
    if (window.Sfx) Sfx.play('heart');
    if (p.me) { renderMyHearts(); $('hearts').classList.remove('hit'); void $('hearts').offsetWidth; $('hearts').classList.add('hit'); }
    if (r.dead) {
      p.dead = true; log(t('out', { n: nickHTML(p.name) }), 'sys'); if (window.Sfx) Sfx.play('out');
      await Scene.eliminate(i);
      $('alive').textContent = G.players.filter(x => !x.dead).length + '/' + G.players.length;
    }
  }
  botSays();
}

// ===== Ведущий игры (offline и host) =====
const send = m => { if (G && G.send) G.send(m); };
async function engineTurn(i) {
  const gid = G.id, p = G.players[i];
  send({ t: 'turn', i: G.toGlobal(i) });
  beginTurn(i);
  const text = p.me ? await waitAnswer() : p.bot ? await botAnswer() : await waitRemote(p);
  if (gid !== gameId) return;
  if (text) $('turnInfo').innerHTML = t('checking');
  const res = await judgeAnswer(G.cat, G.used, text);
  if (gid !== gameId) return;
  const r = { t: 'res', i: G.toGlobal(i), text: String(text || '').slice(0, 60), ok: res.ok };
  if (res.ok) {
    G.used.add(res.id); r.tier = res.tier; r.score = p.score + Scene.theme.rarity[res.tier].points;
    if (res.fixed) { const a = G.cat.answers[res.id]; r.fix = { ru: a.ru, en: a.en }; }
    if (res.wiki) r.wiki = 1;
  }
  else { r.why = res.why; r.lives = p.lives - 1; r.dead = r.lives <= 0; }
  send(r);
  await present(i, r);
}
async function runEngine() {
  const gid = G.id;
  await sleep(1200); if (gid !== gameId) return;
  send({ t: 'cat', n: 0 }); await showCategory(0);
  let turn = 0;
  while (gid === gameId && G.players.filter(p => !p.dead).length > 1) {
    if (!G.players[turn].dead) {
      await engineTurn(turn);
      if (gid !== gameId) return;
      G.inCat++;                                    // считаем ходы в категории
      if (G.inCat >= turnsPerCategory() && G.players.filter(p => !p.dead).length > 1) {
        Scene.idle(); await sleep(500); send({ t: 'cat', n: G.catN }); await showCategory(G.catN);
      }
    }
    turn = (turn + 1) % G.players.length;          // по часовой стрелке
  }
  if (gid !== gameId) return;
  const win = G.players.findIndex(p => !p.dead);
  send({ t: 'over', w: G.toGlobal(win) });
  finish(win);
}

// ===== Зритель (follow): выполняем события хоста по очереди =====
const inbox = []; let pumping = false;
async function pump() {
  if (pumping) return; pumping = true;
  while (inbox.length && G) {
    const m = inbox.shift(), gid = G.id;
    try { await handle(m); } catch (e) { console.warn(e); }
    if (!G || gid !== gameId) break;
  }
  pumping = false;
}
async function handle(m) {
  if (m.t === 'cat') { Scene.idle(); await showCategory(m.n); }
  if (m.t === 'turn') {
    const i = G.toLocal(m.i); beginTurn(i);
    if (G.players[i].me) waitAnswer().then(text => { if (text !== null && G) G.send({ t: 'ans', id: G.myId, text }); });
  }
  if (m.t === 'res') { if (answerResolve) answerResolve(null); await present(G.toLocal(m.i), m); }
  if (m.t === 'over') finish(G.toLocal(m.w));
}
// сюда online.js передаёт всё, что пришло по сети
function gameMessage(m) {
  if (!G) return;
  if (G.mode === 'host') { if (m.t === 'ans' && remoteWait && remoteWait.id === m.id) remoteWait.done(String(m.text || '').slice(0, 60)); return; }
  if (G.mode === 'follow' && ['cat', 'turn', 'res', 'over'].includes(m.t)) { inbox.push(m); pump(); }
}
// игрок вышел из онлайн-комнаты
function gameLeft(id) {
  if (!G) return; (G.left = G.left || new Set()).add(id);
  const p = G.players.find(x => x.id === id); if (p) log(t('leftGame', { n: nickHTML(p.name) }), 'sys');
  if (remoteWait && remoteWait.id === id) remoteWait.done('');
}

// ===== Конец раунда =====
function finish(winIdx) {
  if (!G || G.over) return; G.over = true;
  Scene.idle(); $('turnInfo').textContent = ''; stopTimer();
  const win = G.players[winIdx] || G.players[0], mine = G.players[0];
  $('overTitle').innerHTML = win.me ? esc(t('win')) : t('winner', { n: nickHTML(win.name) });
  $('overText').textContent = t('yourScore', { s: mine.score });
  $('btnAgain').classList.toggle('hidden', G.mode !== 'offline');
  $('btnShare').classList.add('hidden');
  $('over').classList.remove('hidden');
  if (window.Sfx) Sfx.play(win.me ? 'win' : 'lose');
  if (window.recordGame) recordGame(!!win.me, mine.score, mine.amaterasu || 0);
}

// ===== Старт раунда =====
// roster: список игроков в общем порядке. opts: { mode, me (мой индекс в roster), cats, send, myId }
async function startRound(roster, opts = {}) {
  const gid = ++gameId, n = roster.length, me = opts.me || 0, mode = opts.mode || 'offline';
  // поворачиваем список так, чтобы я был первым (меня рисуют внизу), порядок по часовой сохраняется
  const local = roster.map((r, k) => roster[(k + me) % n]);
  G = {
    id: gid, mode, send: opts.send, myId: opts.myId, catN: 0, used: new Set(), inCat: 0,
    cats: opts.cats || (window.packCats ? packCats() : shuffle(CATEGORIES.map((c, k) => k))),
    players: local.map((r, k) => ({ ...r, me: k === 0, bot: mode === 'offline' && k !== 0, lives: LIVES, max: LIVES, score: 0, dead: false })),
    toLocal: g => (g - me + n) % n, toGlobal: l => (l + me) % n
  };
  inbox.length = 0;
  Scene.setPlayers(G.players);
  $('log').innerHTML = ''; $('rarityFill').innerHTML = ''; $('score').textContent = 0; $('alive').textContent = n + '/' + n; renderMyHearts();
  $('answer').placeholder = t('waitStart'); $('answer').disabled = true; $('send').disabled = true; $('turnInfo').textContent = '';
  G.players.forEach(p => log(t('joined', { n: nickHTML(p.name) })));
  G.solo = mode === 'daily' || mode === 'unlimited';
  G.soloLog = [];
  $('statAlive').classList.toggle('hidden', G.solo);
  $('hearts').classList.toggle('hidden', G.solo);
  if (G.solo) runSolo(opts);
  else if (mode !== 'follow') runEngine();
}

// ===== Одиночный режим: «Ежедневный вызов» (7 тем дня, одинаковых для всех) и «Бесконечный» =====
const SOLO_ROUNDS = 7;
async function runSolo(opts) {
  const gid = G.id, p = G.players[0];
  await sleep(1200);
  for (let k = 0; k < SOLO_ROUNDS && gid === gameId; k++) {
    await showCategory(k); if (gid !== gameId) return;
    beginTurn(0);
    const text = await waitAnswer(); if (gid !== gameId) return;
    if (text) $('turnInfo').innerHTML = t('checking');
    const res = await judgeAnswer(G.cat, G.used, text); if (gid !== gameId) return;
    const r = { text: String(text || '').slice(0, 60), ok: res.ok };
    if (res.ok) { G.used.add(res.id); r.tier = res.tier; r.score = p.score + Scene.theme.rarity[res.tier].points; if (res.fixed) { const a = G.cat.answers[res.id]; r.fix = { ru: a.ru, en: a.en }; } }
    else { r.why = res.why; r.lives = p.lives; }
    G.soloLog.push({ cat: catText(G.cat).replace(/\*/g, ''), tier: res.ok ? res.tier : -1, text: r.fix ? r.fix[LANG] : r.text });
    await present(0, r);
    Scene.idle(); await sleep(400);
  }
  if (gid !== gameId) return;
  finishSolo(opts);
}
const SQUARES = ['⬜', '🟦', '🟪', '🟨', '🟧'];
function finishSolo(opts) {
  if (!G || G.over) return; G.over = true;
  Scene.idle(); $('turnInfo').textContent = ''; stopTimer();
  const me = G.players[0], grid = G.soloLog.map(x => x.tier < 0 ? '⬛' : SQUARES[x.tier]).join('');
  const daily = G.mode === 'daily';
  const title = daily ? t('dailyTitle', { n: opts.day }) : t('unlimited');
  $('overTitle').textContent = title;
  $('overText').innerHTML = `<span class="soloGrid">${grid}</span><br>${esc(t('yourScore', { s: me.score }))}` +
    (daily && window.dailyDone ? `<br><small>${esc(dailyDone(opts.day, me.score, grid))}</small>` : '');
  G.shareText = `Hanami ${daily ? '#' + opts.day : '∞'} · ${me.score}\n${grid}` + (window.SET && SET.shareLink ? '\n' + location.origin + location.pathname : '');
  $('btnShare').classList.remove('hidden');
  $('btnAgain').classList.toggle('hidden', daily);
  $('over').classList.remove('hidden');
  if (window.Sfx) Sfx.play('win');
  if (window.recordSolo) recordSolo(me.score, me.amaterasu || 0);
}
function stopRound() { gameId++; if (answerResolve) answerResolve(null); if (remoteWait) remoteWait.done(''); inbox.length = 0; G = null; }

// ===== Кнопки внутри игры =====
$('btnMenu').onclick = () => $('menu').classList.remove('hidden');
$('btnChat').onclick = () => { $('chat').classList.toggle('open'); $('btnChat').classList.remove('new'); };
$('btnClose').onclick = () => $('menu').classList.add('hidden');
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') $('menu').classList.add('hidden'); });
try { $('pinBg').checked = localStorage.getItem('hanami.pinnedBg') === Scene.theme.id; } catch (e) {}
$('pinBg').onchange = e => { try { e.target.checked ? localStorage.setItem('hanami.pinnedBg', Scene.theme.id) : localStorage.removeItem('hanami.pinnedBg'); } catch (err) {} };
$('motion').onchange = e => Scene.setParallax(e.target.checked);
$('chatForm').addEventListener('submit', e => {
  e.preventDefault(); const v = $('chatInput').value.trim().slice(0, 80); if (!v || !G) return;
  log(`<b>${nickHTML(G.players[0].name)}:</b> ${esc(v)}`); $('chatInput').value = '';
  if (G.send) G.send({ t: 'chat', id: G.myId, text: v }); else botSays();
});
function chatFrom(id, text) {
  if (!G) return; const p = G.players.find(x => x.id === id); if (!p) return;
  log(`<b>${nickHTML(p.name)}:</b> ${esc(String(text).slice(0, 80))}`);
}
// Тест эффектов с клавиатуры (только с ботами): L = лучший ответ, K = удар
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || !G || G.mode !== 'offline') return;
  if (e.key === 'l' || e.key === 'д') Scene.ascend(0);
  if (e.key === 'k' || e.key === 'л') Scene.pierce(0);
});
