// =====================================================================
//  top.js: лидерборд. Берёт профили из базы (Supabase), сортирует
//  по победам, потом по лучшим ответам 天照 и рекорду, показывает топ-50.
// =====================================================================
// загружаем при показе главного экрана (не чаще раза в 30 секунд)
let topLoadedAt = 0, topBusy = false;
window.refreshTop = force => { if (!force && (topBusy || Date.now() - topLoadedAt < 30000)) return; topLoadedAt = Date.now(); topBusy = true; loadTop().finally(() => topBusy = false); };
$('topRefresh').onclick = () => refreshTop(true);

let topJob = 0;
async function loadTop() {
  const job = ++topJob;
  const box = $('topTable'), pod = $('podiumTop');
  if (!box.children.length) box.innerHTML = `<p class="muted">${t('loading')}</p>`;
  const client = window.sbClient;
  if (!client) { box.innerHTML = `<p class="muted">${t('netOff')}</p>`; return; }
  let rows;
  try {
    let q = await client.from('profiles').select('id,nickname,look,stats').order('stats->wins', { ascending: false, nullsFirst: false }).limit(300);
    if (q.error) q = await client.from('profiles').select('id,nickname,look,stats').limit(1000);
    if (q.error) throw q.error;
    rows = q.data || [];
  } catch (e) { box.innerHTML = `<p class="muted">${t('netOff')}</p>`; return; }
  if (job !== topJob) return;          // пришёл ответ на старый запрос
  const num = v => Math.max(0, Math.min(1e7, v | 0));
  rows = rows.map(r => {
    const s = r.stats || {};
    return { id: r.id, name: cutNick(r.nickname), look: normalizeLook(r.look || {}), show: (r.look && r.look.show) || {},
      games: num(s.games), wins: num(s.wins), ama: num(s.amaterasu), best: num(s.best), streak: num(s.streak) };
  }).filter(r => r.games > 0);
  rows.sort((a, b) => b.wins - a.wins || b.ama - a.ama || b.best - a.best || a.games - b.games);
  rows = rows.slice(0, 50);
  pod.innerHTML = '';
  if (!rows.length) { box.innerHTML = `<p class="muted">${t('topEmpty')}</p>`; return; }
  const meId = (typeof user !== 'undefined' && user) ? user.id : null;
  const badges = r => ({ star: r.show.star === false ? 0 : r.ama, flame: r.show.flame === false ? 0 : r.streak });

  // пьедестал для первых трёх: 2 — 1 — 3
  [1, 0, 2].forEach(k => {
    const r = rows[k]; if (!r) return;
    const el = document.createElement('div'); el.className = 'pod p' + (k + 1); el.style.animationDelay = (k === 0 ? .25 : k === 1 ? .1 : .4) + 's';
    el.innerHTML = `<canvas width="32" height="40"></canvas><b></b><span class="pb"></span><div class="step"><i>${k + 1}</i><small>${r.wins} ${t('colWins')}</small></div>`;
    el.querySelector('b').innerHTML = nickHTML(r.name); el.querySelector('.pb').innerHTML = badgeHTML(badges(r));
    paint(el.querySelector('canvas'), r.look, { anim: 0 });
    if (r.id === meId) el.classList.add('me');
    pod.appendChild(el);
  });
  // таблица
  box.innerHTML = `<div class="tr th"><span>#</span><span></span><span>${t('nickname')}</span><span>${t('colWins')}</span><span>天照</span></div>`;
  rows.forEach((r, k) => {
    const el = document.createElement('div'); el.className = 'tr' + (r.id === meId ? ' me' : '') + (k < 3 ? ' top' + (k + 1) : '');
    el.style.animationDelay = Math.min(k, 20) * .03 + 's';
    el.innerHTML = `<span class="pl">${k + 1}</span><span><canvas width="32" height="40"></canvas></span><span class="nm"><b></b>${badgeHTML(badges(r))}</span>` +
      `<span title="${r.games} ${t('colGames')} · ${Math.round(r.wins / r.games * 100)}%">${r.wins}</span><span>${r.ama}</span>`;
    el.querySelector('b').innerHTML = nickHTML(r.name);
    paint(el.querySelector('canvas'), r.look);
    box.appendChild(el);
  });
}
if ($('scrMain').classList.contains('on')) refreshTop(true);
