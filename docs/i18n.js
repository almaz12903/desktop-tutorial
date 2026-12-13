// =====================================================================
//  i18n.js: два языка. Все надписи берутся отсюда.
// =====================================================================
const TEXT = {
  ru: {
    leaderboard: 'Топ-50', loading: 'Загружаем…', topEmpty: 'Пока никто не сыграл. Будь первым!', topNote: 'В таблицу попадают игроки с аккаунтом. Места считаются по победам, потом по лучшим ответам 天照.',
    colWins: 'победы', colGames: 'игры', colRate: '% побед', colBest: 'рекорд', checking: 'проверяю ответ…', wikiOk: '✓ найдено в Википедии', chat2: 'Чат',
    online: 'Онлайн', withBots: 'С ботами', createRoom: 'Создать комнату', roomSize: 'Сколько мест в комнате:', create: 'Создать',
    openRooms: 'Открытые комнаты', noRooms: 'Пока никто не ждёт. Создай свою комнату и отправь код другу!', codePh: 'КОД', join: 'Войти',
    connecting: 'Подключаемся…', netOff: 'Нет связи с сервером. Онлайн работает на опубликованном сайте.', onlineRoom: 'Онлайн-комната',
    roomCode: 'Код комнаты:', startGame: 'Начать игру', waitHost: 'Ждём, когда хост начнёт игру…', canStart: 'Игроков: {n} из {m}. Можно начинать!',
    roomFull: 'Комната заполнена.', roomStarted: 'Игра в этой комнате уже идёт.', roomNotFound: 'Комната не найдена. Проверь код.',
    hostLeft: 'Хост вышел из комнаты', leftGame: '{n} вышел из игры', showStar: 'Звезда у ника', showFlame: 'Огонёк у ника', st_streak: 'подряд',
    account: 'Аккаунт', accSignIn: 'Войти', accSignUp: 'Регистрация', accEmail: 'Почта', accPassword: 'Пароль (от 6 символов)',
    accWhy: 'В аккаунте хранятся твой персонаж, биография, статистика и будущие ачивки.',
    accCheckMail: 'Готово! Открой письмо на почте и нажми ссылку, чтобы подтвердить аккаунт.', accConfirm: 'Сначала подтверди почту: ссылка в письме.',
    accBadLogin: 'Неверная почта или пароль.', accExists: 'Такая почта уже зарегистрирована. Попробуй войти.', accShortPass: 'Пароль должен быть не короче 6 символов.',
    accOffline: 'Нет связи с сервером аккаунтов. Аккаунты работают на опубликованном сайте.',
    accBioL: 'Биография', accBioPh: 'Расскажи о себе…', accAch: 'Достижения', accAchSoon: 'Скоро здесь появятся ачивки', accLogout: 'Выйти из аккаунта',
    st_games: 'игр', st_wins: 'побед', st_best: 'рекорд', st_amaterasuN: '天照',
    play: 'Играть', character: 'Персонаж', settings: 'Настройки', tagline: 'Назови то, о чём другие не вспомнят',
    choosePlayers: 'Сколько игроков?', players: 'игроков', back: 'Назад', waiting: 'Ждём игроков…', starting: 'Начинаем через',
    nickname: 'Ник', nickPh: 'Твой ник', random: 'Случайно', save: 'Сохранить', saved: 'Сохранено!', customColor: 'Свой цвет',
    lang: 'Язык', pinBg: 'Закрепить фон локации', parallax: 'Глубина от движения мыши', close: 'Закрыть',
    score: 'Очки', alive: 'В игре', category: 'Категория', hint: '▼ чем реже ответ, тем больше очков ▼',
    chat: 'Чат', chatPh: 'написать…', answer: 'Ответ', answerPh: 'твой ответ…', waitOthers: 'ждём других…', waitStart: 'ждём начала…',
    yourTurn: '<b>Твой ход!</b> пиши ответ', turnOf: 'ходит <b>{n}</b>',
    joined: '{n} зашёл в игру', out: '{n} выбывает', legendary: '✦ {n} получает просветление 天照!',
    timeout: 'время вышло', dup: 'уже было', wrong: 'не подходит',
    win: 'Победа!', winner: 'Победил {n}', yourScore: 'Твои очки: {s}', again: 'Ещё раз', toLobby: 'В лобби',
    menu: 'Меню', leave: 'Выйти в лобби', you: 'ты', rarities: 'Редкости ответов', options: 'вариантов (форма × цвет)', combos: 'миллиарды комбинаций',
    bots: ['Кицунэ', 'Ронин', 'Тануки', 'Сакурка', 'Мотидзуки', 'Юки', 'Кодама', 'Сёгун', 'Акира', 'Хана'],
    botFail: ['эээ', 'не помню', 'пропуск', 'хм'],
    botChat: ['ого', 'хаха', 'gg', 'как ты это знаешь', 'я бы не вспомнил', 'жёстко', 'ну всё, я следующий', 'сакура топ', 'ааа', 'красиво']
  },
  en: {
    leaderboard: 'Top 50', loading: 'Loading…', topEmpty: 'Nobody has played yet. Be the first!', topNote: 'Players with an account appear here. Ranked by wins, then by 天照 best answers.',
    colWins: 'wins', colGames: 'games', colRate: 'win %', colBest: 'best', checking: 'checking the answer…', wikiOk: '✓ found on Wikipedia', chat2: 'Chat',
    online: 'Online', withBots: 'With bots', createRoom: 'Create a room', roomSize: 'Seats in the room:', create: 'Create',
    openRooms: 'Open rooms', noRooms: 'Nobody is waiting yet. Create a room and send the code to a friend!', codePh: 'CODE', join: 'Join',
    connecting: 'Connecting…', netOff: 'Can\'t reach the server. Online play works on the published site.', onlineRoom: 'Online room',
    roomCode: 'Room code:', startGame: 'Start game', waitHost: 'Waiting for the host to start…', canStart: 'Players: {n} of {m}. Ready to start!',
    roomFull: 'The room is full.', roomStarted: 'A game is already running in this room.', roomNotFound: 'Room not found. Check the code.',
    hostLeft: 'The host left the room', leftGame: '{n} left the game', showStar: 'Star next to nickname', showFlame: 'Flame next to nickname', st_streak: 'streak',
    account: 'Account', accSignIn: 'Sign in', accSignUp: 'Sign up', accEmail: 'Email', accPassword: 'Password (6+ characters)',
    accWhy: 'Your account keeps your character, bio, stats and future achievements.',
    accCheckMail: 'Done! Open the email we sent and click the link to confirm your account.', accConfirm: 'Please confirm your email first: the link is in the message.',
    accBadLogin: 'Wrong email or password.', accExists: 'This email is already registered. Try signing in.', accShortPass: 'Password must be at least 6 characters.',
    accOffline: 'Can\'t reach the account server. Accounts work on the published site.',
    accBioL: 'Bio', accBioPh: 'Tell others about yourself…', accAch: 'Achievements', accAchSoon: 'Achievements are coming soon', accLogout: 'Sign out',
    st_games: 'games', st_wins: 'wins', st_best: 'best', st_amaterasuN: '天照',
    play: 'Play', character: 'Character', settings: 'Settings', tagline: 'Name what nobody else remembers',
    choosePlayers: 'How many players?', players: 'players', back: 'Back', waiting: 'Waiting for players…', starting: 'Starting in',
    nickname: 'Nickname', nickPh: 'Your nickname', random: 'Random', save: 'Save', saved: 'Saved!', customColor: 'Custom color',
    lang: 'Language', pinBg: 'Pin this location', parallax: 'Mouse depth effect', close: 'Close',
    score: 'Score', alive: 'Alive', category: 'Category', hint: '▼ the rarer the answer, the more points ▼',
    chat: 'Chat', chatPh: 'say something…', answer: 'Send', answerPh: 'your answer…', waitOthers: 'waiting…', waitStart: 'waiting to start…',
    yourTurn: '<b>Your turn!</b> type an answer', turnOf: '<b>{n}</b> is up',
    joined: '{n} joined', out: '{n} is out', legendary: '✦ {n} is enlightened by 天照!',
    timeout: 'time is up', dup: 'already said', wrong: 'doesn\'t fit',
    win: 'Victory!', winner: '{n} wins', yourScore: 'Your score: {s}', again: 'Play again', toLobby: 'Lobby',
    menu: 'Menu', leave: 'Back to lobby', you: 'you', rarities: 'Answer rarities', options: 'options (shape × color)', combos: 'billions of combinations',
    bots: ['Kitsune', 'Ronin', 'Tanuki', 'Sakura', 'Mochi', 'Yuki', 'Kodama', 'Shogun', 'Akira', 'Hana'],
    botFail: ['uhh', 'no idea', 'skip', 'hmm'],
    botChat: ['wow', 'haha', 'gg', 'how do you know that', 'never would have thought', 'brutal', 'ok I\'m next', 'nice', 'aaa', 'beautiful']
  }
};
let LANG = 'ru';
try { LANG = localStorage.getItem('hanami.lang') || 'ru'; } catch (e) {}
if (!TEXT[LANG]) LANG = 'en';
function t(key, vars) {
  let s = TEXT[LANG][key] ?? TEXT.ru[key] ?? key;
  if (vars && typeof s === 'string') for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  document.querySelectorAll('[data-tph]').forEach(el => el.placeholder = t(el.dataset.tph));
  document.querySelectorAll('.langBtn').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
}
function setLang(l) { LANG = l; try { localStorage.setItem('hanami.lang', l); } catch (e) {} applyLang(); if (window.onLangChange) onLangChange(); }
