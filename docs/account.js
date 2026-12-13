// =====================================================================
//  account.js: аккаунты по почте через Supabase
//  Публичный ключ (publishable) можно хранить в коде сайта: данные
//  защищают правила RLS в базе (см. supabase/setup.sql).
// =====================================================================
const SUPABASE_URL = 'https://zwhrcdfnezwoqhmvlcyq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_pkbuxglcgc-MHBia0hfAwQ__FNgiyqK';

let sb = null, user = null, remote = null;
try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) { console.warn('Supabase не загрузился', e); }
window.sbClient = sb;      // этим же подключением пользуется онлайн-игра (net.js)

const acc = {
  btn: $('btnAccount'), modal: $('accModal'), msg: $('accMsg'),
  show(view) {
    this.modal.classList.remove('hidden');
    ['accLogin', 'accProfile'].forEach(id => $(id).classList.toggle('hidden', id !== view));
    this.msg.textContent = '';
    if (view === 'accProfile') renderAccProfile();
  },
  hide() { this.modal.classList.add('hidden'); }
};

// понятные сообщения вместо технических ошибок
function niceError(e) {
  const m = (e && e.message) || String(e);
  if (/fetch|network|Load failed/i.test(m)) return t('accOffline');
  if (/Invalid login/i.test(m)) return t('accBadLogin');
  if (/already registered/i.test(m)) return t('accExists');
  if (/Email not confirmed/i.test(m)) return t('accConfirm');
  if (/Password should be/i.test(m)) return t('accShortPass');
  return m;
}
function say(text, ok) { acc.msg.textContent = text; acc.msg.className = 'accMsg' + (ok ? ' ok' : ''); }

// ===== Вход и регистрация =====
let mode = 'in';
function setMode(m) {
  mode = m;
  document.querySelectorAll('#accTabs button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  $('accNickRow').classList.toggle('hidden', m !== 'up');
  $('accGo').textContent = t(m === 'up' ? 'accSignUp' : 'accSignIn');
  say('');
}
document.querySelectorAll('#accTabs button').forEach(b => b.onclick = () => setMode(b.dataset.m));
$('accForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!sb) return say(t('accOffline'));
  const email = $('accEmail').value.trim(), password = $('accPass').value;
  if (password.length < 6) return say(t('accShortPass'));
  $('accGo').disabled = true; say('…', true);
  try {
    if (mode === 'up') {
      const nickname = cutNick($('accNick').value.trim() || profile.nick);
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { nickname }, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      if (!data.session) say(t('accCheckMail'), true);      // нужно подтвердить почту
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
    }
  } catch (err) { say(niceError(err)); }
  $('accGo').disabled = false;
});

// ===== Профиль: загрузка и сохранение =====
async function loadRemote() {
  const { data, error } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (error) throw error;
  remote = data;
  if (!remote) {                                    // на всякий случай: профиля ещё нет
    const ins = await sb.from('profiles').insert({ id: user.id, nickname: profile.nick, look: profile.look }).select().single();
    if (ins.error) throw ins.error; remote = ins.data;
  }
  // внешность из аккаунта главнее; если в аккаунте её ещё нет, сохраняем текущую
  if (remote.look && Object.keys(remote.look).length) {
    profile.look = normalizeLook({ ...profile.look, ...remote.look }); if (!profile.look.show) profile.look.show = { star: true, flame: true };
    profile.nick = remote.nickname;
  }
  // статистика: берём ту, где сыграно больше игр
  const rs = remote.stats || {};
  if ((rs.games || 0) >= (profile.stats.games || 0)) profile.stats = { ...profile.stats, ...rs };
  saveProfile();
  await pushProfile({ stats: profile.stats });
}
async function pushProfile(extra = {}) {
  if (!sb || !user) return;
  const { data, error } = await sb.from('profiles').update({ nickname: profile.nick, look: profile.look, ...extra }).eq('id', user.id).select().single();
  if (error) throw error;
  remote = data;
}
// вызывается из лобби, когда игрок нажал «Сохранить» в редакторе
window.syncProfile = () => pushProfile().catch(e => console.warn(e));
// вызывается из лобби после каждого раунда (статистика уже посчитана в profile.stats)
window.pushStats = () => { if (user && remote) pushProfile({ stats: profile.stats }).catch(e => console.warn(e)); };

function renderAccProfile() {
  const r = remote || {}, s = profile.stats;
  paint($('accChar'), profile.look);
  $('accName').innerHTML = nickHTML(profile.nick);
  $('accMail').textContent = user ? user.email : '';
  $('accBio').value = r.bio || '';
  $('accStats').innerHTML = [['games', s.games], ['wins', s.wins], ['best', s.best], ['amaterasuN', s.amaterasu], ['streak', s.streak]]
    .map(([k, v]) => `<div><b>${v}</b><small>${t('st_' + k)}</small></div>`).join('');
  const ach = Array.isArray(r.achievements) ? r.achievements : [];
  $('accAch').innerHTML = ach.length ? ach.map(a => `<span>${esc(a)}</span>`).join('') : `<em>${t('accAchSoon')}</em>`;
}
$('accSaveBio').onclick = async () => {
  try { await pushProfile({ bio: $('accBio').value.slice(0, 300) }); say(t('saved'), true); } catch (e) { say(niceError(e)); }
};
$('accLogout').onclick = async () => { await sb.auth.signOut(); acc.hide(); };
$('accClose').onclick = () => acc.hide();
acc.modal.addEventListener('click', e => { if (e.target === acc.modal) acc.hide(); });

// ===== Кнопка аккаунта в лобби =====
function renderAccBtn() { acc.btn.textContent = user ? '◉ ' + profile.nick : t('account'); }
acc.btn.onclick = () => acc.show(user ? 'accProfile' : 'accLogin');

if (sb) sb.auth.onAuthStateChange((event, session) => {
  user = session ? session.user : null;
  // запросы к базе делаем вне этого обработчика (так советует Supabase)
  setTimeout(async () => {
    if (user) {
      try { await loadRemote(); } catch (e) { console.warn(e); }
      renderMain(); if (!acc.modal.classList.contains('hidden')) acc.show('accProfile');
    } else remote = null;
    renderAccBtn();
  }, 0);
});
window.onAccLang = () => { renderAccBtn(); setMode(mode); if (user && !acc.modal.classList.contains('hidden')) renderAccProfile(); };
setMode('in'); renderAccBtn();
