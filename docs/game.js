// =====================================================================
//  game.js: правила раунда (очередь ходов, проверка ответов, жизни)
// =====================================================================
const LIVES = 3, TURN_TIME = 13000, ANSWERS_PER_CATEGORY = 9;

// Приводим ответ к одному виду: маленькие буквы, ё = е, без дефисов и лишних пробелов
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[-–—_.,!?"'’`]/g, ' ').replace(/\s+/g, ' ').trim();
// Разбираем вопросы: для каждого ответа запоминаем его редкость и id
CATEGORIES.forEach(c => {
  c.lookup = {}; c.answers = [];
  c.tiers.forEach((line, tier) => line.split(';').map(s => s.trim()).filter(Boolean).forEach(a => {
    const names = a.split('|').map(s => s.trim()), id = c.answers.length;
    c.answers.push({ id, tier, ru: names[0], en: names[1] || names[0] });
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
}
function botSays() {
  if (!G || Math.random() > .25) return;
  const bots = G.players.filter(p => !p.me && !p.dead); if (!bots.length) return;
  const b = bots[Math.random() * bots.length | 0], lines = t('botChat');
  setTimeout(() => log(`<b>${esc(b.name)}:</b> ${esc(lines[Math.random() * lines.length | 0])}`), 500 + Math.random() * 1200);
}

// ===== Вопрос: окно вырастает из точки, текст печатается =====
let typing = 0;
function catText(c) { return c[LANG] || c.ru; }
async function showCategory() {
  G.cat = G.cats[G.catN % G.cats.length]; G.catN++; G.used = new Set(); G.inCat = 0;
  const q = $('question');
  q.classList.remove('appear'); void q.offsetWidth; q.classList.add('appear');
  $('qNum').textContent = t('category') + ' ' + G.catN;
  // *слова* в звёздочках подсвечиваем розовым и зелёным по очереди
  const chars = []; let hl = false, n = 0;
  for (const ch of catText(G.cat)) { if (ch === '*') { hl = !hl; if (hl) n++; continue; } chars.push({ ch, cls: hl ? (n % 2 ? 'p' : 'g') : '' }); }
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

// ===== Ход живого игрока: ждём ответ или конец времени =====
let answerResolve = null;
function waitAnswer() {
  return new Promise(resolve => {
    const inp = $('answer'); inp.disabled = false; $('send').disabled = false; inp.value = ''; inp.placeholder = t('answerPh'); inp.focus();
    const to = setTimeout(() => finish(''), TURN_TIME);
    function finish(v) { clearTimeout(to); answerResolve = null; inp.disabled = true; $('send').disabled = true; inp.placeholder = t('waitOthers'); resolve(v); }
    answerResolve = finish;
  });
}
$('answerForm').addEventListener('submit', e => { e.preventDefault(); const v = $('answer').value.trim(); if (v && answerResolve) answerResolve(v); });

// ===== Ход бота: чаще знает частые ответы, иногда ошибается =====
async function botAnswer() {
  await sleep(1000 + Math.random() * 2400);
  if (Math.random() < .16) { const f = t('botFail'); return Math.random() < .5 ? '' : f[Math.random() * f.length | 0]; }
  const r = Math.random(), want = r < .34 ? 0 : r < .6 ? 1 : r < .8 ? 2 : r < .94 ? 3 : 4;
  for (const tier of [want, 0, 1, 2, 3, 4]) {
    const free = G.cat.answers.filter(a => a.tier === tier && !G.used.has(a.id));
    if (free.length) { const a = free[Math.random() * free.length | 0]; return a[LANG]; }
  }
  return '';
}

// ===== Проверка ответа =====
function judge(text) {
  const a = norm(text);
  if (!a) return { ok: false, why: t('timeout') };
  const id = G.cat.lookup[a];
  if (id == null) return { ok: false, why: t('wrong') };
  if (G.used.has(id)) return { ok: false, why: t('dup') };
  return { ok: true, id, tier: G.cat.answers[id].tier };
}

// ===== Ход =====
function renderMyHearts() {
  const me = G.players[0];
  $('hearts').innerHTML = Array.from({ length: me.max }, (_, k) => `<img src="${k < me.lives ? HEART_URL : HEART_EMPTY_URL}" alt="">`).join('');
}
async function playTurn(i) {
  const gid = G.id, p = G.players[i];
  Scene.setTurn(i);
  $('turnInfo').innerHTML = p.me ? t('yourTurn') : t('turnOf', { n: esc(p.name) });
  startTimer(TURN_TIME);
  const text = p.me ? await waitAnswer() : await botAnswer();
  if (gid !== gameId) return;
  stopTimer();
  const res = judge(text);
  if (res.ok) {
    G.used.add(res.id); G.inCat++;
    const R = Scene.theme.rarity[res.tier]; p.score += R.points;
    if (p.me) $('score').textContent = p.score;
    Scene.bubble(i, text, R);
    log(`<b>${esc(p.name)}:</b> ${esc(text)} <span style="color:${R.color}">${R.kanji} ${R.name}</span>`);
    if (res.tier === 4) { p.amaterasu = (p.amaterasu || 0) + 1; log(t('legendary', { n: esc(p.name) }), 'sys'); await Scene.ascend(i); }
    else { Scene.sparkle(i, res.tier); await sleep(950); }
  } else {
    Scene.bubble(i, text || '…', { name: res.why, color: '#ff9b9b' }, true);
    log(`<b>${esc(p.name)}:</b> ${esc(text || '…')} (${res.why})`);
    await sleep(350);
    await Scene.pierce(i);
    if (gid !== gameId) return;
    p.lives--; Scene.crack(i); Scene.updateTags();
    if (p.me) { renderMyHearts(); $('hearts').classList.remove('hit'); void $('hearts').offsetWidth; $('hearts').classList.add('hit'); }
    if (p.lives <= 0) {
      p.dead = true; log(t('out', { n: esc(p.name) }), 'sys');
      await Scene.eliminate(i);
      $('alive').textContent = G.players.filter(x => !x.dead).length + '/' + G.players.length;
    }
  }
  botSays();
}

async function startRound(roster) {
  const gid = ++gameId;
  G = { id: gid, catN: 0, cats: shuffle(CATEGORIES), players: roster.map(r => ({ ...r, lives: LIVES, max: LIVES, score: 0, dead: false })) };
  Scene.setPlayers(G.players);
  $('log').innerHTML = ''; $('score').textContent = 0; $('alive').textContent = G.players.length + '/' + G.players.length; renderMyHearts();
  $('answer').placeholder = t('waitStart'); $('turnInfo').textContent = '';
  G.players.forEach(p => log(t('joined', { n: esc(p.name) })));
  await sleep(1200); if (gid !== gameId) return;
  await showCategory();
  let turn = 0;
  while (gid === gameId && G.players.filter(p => !p.dead).length > 1) {
    if (!G.players[turn].dead) {
      await playTurn(turn);
      if (gid !== gameId) return;
      if (G.inCat >= ANSWERS_PER_CATEGORY && G.players.filter(p => !p.dead).length > 1) { Scene.idle(); await sleep(500); await showCategory(); }
    }
    turn = (turn + 1) % G.players.length;          // по часовой стрелке
  }
  if (gid !== gameId) return;
  Scene.idle(); $('turnInfo').textContent = '';
  const win = G.players.find(p => !p.dead), mine = G.players[0];
  $('overTitle').textContent = win.me ? t('win') : t('winner', { n: win.name });
  $('overText').textContent = t('yourScore', { s: mine.score });
  $('over').classList.remove('hidden');
  if (window.recordGame) recordGame(!!win.me, mine.score, mine.amaterasu || 0);
}
function stopRound() { gameId++; if (answerResolve) answerResolve(''); G = null; }

// ===== Кнопки внутри игры =====
$('btnMenu').onclick = () => $('menu').classList.remove('hidden');
$('btnClose').onclick = () => $('menu').classList.add('hidden');
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') $('menu').classList.add('hidden'); });
try { $('pinBg').checked = localStorage.getItem('hanami.pinnedBg') === Scene.theme.id; } catch (e) {}
$('pinBg').onchange = e => { try { e.target.checked ? localStorage.setItem('hanami.pinnedBg', Scene.theme.id) : localStorage.removeItem('hanami.pinnedBg'); } catch (err) {} };
$('motion').onchange = e => Scene.setParallax(e.target.checked);
$('chatForm').addEventListener('submit', e => {
  e.preventDefault(); const v = $('chatInput').value.trim(); if (!v) return;
  log(`<b>${esc(G ? G.players[0].name : 'me')}:</b> ${esc(v)}`); $('chatInput').value = ''; botSays();
});
// Тест эффектов с клавиатуры (когда курсор не в поле ввода): L = лучший ответ, K = удар
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || !G) return;
  if (e.key === 'l' || e.key === 'д') Scene.ascend(0);
  if (e.key === 'k' || e.key === 'л') Scene.pierce(0).then(() => { Scene.crack(0); });
});
