// =====================================================================
//  i18n.js: два языка. Все надписи берутся отсюда.
// =====================================================================
const TEXT = {
  ru: {
    secPlay: 'Играть', secMe: 'Моё', daily: 'Ежедневный вызов', dailyNew: 'новые темы дня', unlimited: 'Бесконечный', unlimitedNote: '7 тем подряд, без сердечек',
    party: 'Пати', partyNote: 'онлайн и с ботами, 2–6', packs: 'Наборы тем', charNote: 'внешность и ник', myHanami: 'Мой аккаунт', accNote: 'профиль, био, статистика',
    topNoteShort: 'лучшие игроки', setNote: 'звук, экран, подсказки', howto: 'Как играть', howtoNote: 'правила за минуту',
    volume: 'Громкость', volumeNote: 'всех звуков игры', packsNote: 'Набор влияет на игру с ботами, онлайн-комнаты, которые создаёшь ты, и «Бесконечный». В «Ежедневном вызове» темы общие для всех.',
    quickPlay: 'Быстрая игра', quickNote: 'сядем в открытую комнату или создадим её', public: 'Открытая', private: 'Закрытая',
    publicNote: 'Комнату видят все в списке, зайти может любой.', privateNote: 'Комнаты нет в списке. Зайти можно только по коду, который ты отправишь друзьям.',
    stPlaying: 'играют', stLobby: 'ждут', full: 'полная',
    sLow: 'Экономия батареи', sLowN: 'меньше лепестков, 30 кадров, без глубины', sCb: 'Режим для дальтоников', sCbN: 'цвета редкостей, которые легко различить',
    sAuto: 'Автоисправление ответов', sAutoN: 'Т9: засчитывать опечатки и другую раскладку', sCalm: 'Спокойный режим', sCalmN: 'без тряски экрана и ярких вспышек',
    sChat: 'Показывать чат', sChatN: 'сообщения игроков во время раунда', sFull: 'Полный экран на телефоне', sFullN: 'прячет панели браузера после первого нажатия',
    sShare: 'Ссылка при «Поделиться»', sShareN: 'добавлять адрес игры к результату', sClear: 'Сбросить настройки', sClearN: 'вернуть всё как было', sCleared: 'Настройки сброшены',
    howSteps: ['Всем игрокам дают одну тему, например «Назови <b>марку автомобилей</b>».', 'Игроки отвечают по очереди. На ответ 15 секунд.', '<b>Чем реже ответ, тем больше очков.</b> «Тойота» скажет каждый, а «Ласточка-Сааб» — почти никто.', 'Нет ответа, повтор или ответ не по теме: катана бьёт, ты теряешь сердечко. Без сердечек ты выбываешь.', 'Последний, кто остался, побеждает. Каждый день есть «Ежедневный вызов»: 7 тем, одинаковых для всех. Не пропускай дни: за серию открываются особые вещи для персонажа.'],
    howPhone: 'На iPhone игру можно открыть во весь экран: «Поделиться» → «На экран Домой».',
    pack_all: 'Все темы', pack_animals: 'Животные', pack_brands: 'Бренды', pack_food: 'Еда', pack_fun: 'Игры, аниме, кино', pack_world: 'Мир и разное',
    topics: 'тем', packSet: 'Набор: {p}', dailyStreak: 'Серия дней: {n} 🔥', dailyStreakShort: 'серия {n}', dailyKeep: 'серия {n} 🔥 не прерывай!',
    nextUnlock: 'ещё {n} дн. до «{item}»', inTime: '{h} ч {m} мин', dailyPlayed: 'Сегодня уже сыграно: {s} очков {g}. Новый вызов через {time}.',
    copied: 'Результат скопирован. Вставь его в чат другу!', days: '{n} дн.', lockedItem: 'Откроется за серию {n} дн. в «Ежедневном вызове»',
    dailyTitle: 'Ежедневный вызов #{n}', share: 'Поделиться',
    leaderboard: 'Топ-50', loading: 'Загружаем…', topEmpty: 'Пока никто не сыграл. Будь первым!', topNote: 'Только игроки с аккаунтом · места по победам, потом по 天照',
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
    secPlay: 'Play', secMe: 'Me', daily: 'Daily challenge', dailyNew: 'new topics today', unlimited: 'Unlimited', unlimitedNote: '7 topics in a row, no hearts',
    party: 'Party', partyNote: 'online and with bots, 2–6', packs: 'Topic packs', charNote: 'look and nickname', myHanami: 'My account', accNote: 'profile, bio, stats',
    topNoteShort: 'best players', setNote: 'sound, screen, hints', howto: 'How to play', howtoNote: 'rules in a minute',
    volume: 'Volume', volumeNote: 'all game sounds', packsNote: 'The pack is used for bot games, online rooms you create, and Unlimited. The Daily challenge has the same topics for everyone.',
    quickPlay: 'Quick play', quickNote: 'join an open room or create one', public: 'Public', private: 'Private',
    publicNote: 'Everyone sees the room in the list and can join.', privateNote: 'Not listed. Friends join only with the code you send them.',
    stPlaying: 'playing', stLobby: 'waiting', full: 'full',
    sLow: 'Battery saver', sLowN: 'fewer petals, 30 fps, no depth', sCb: 'Colorblind mode', sCbN: 'rarity colors that are easy to tell apart',
    sAuto: 'Answer autocorrect', sAutoN: 'accept typos and wrong keyboard layout', sCalm: 'Calm mode', sCalmN: 'no screen shake or bright flashes',
    sChat: 'Show chat', sChatN: 'player messages during a round', sFull: 'Fullscreen on phone', sFullN: 'hides browser bars after the first tap',
    sShare: 'Link in Share', sShareN: 'add the game address to your result', sClear: 'Reset settings', sClearN: 'back to defaults', sCleared: 'Settings reset',
    howSteps: ['Everyone gets the same topic, like “Name a <b>car brand</b>”.', 'Players answer in turns. You have 15 seconds.', '<b>The rarer the answer, the more points.</b> Everyone says “Toyota”, almost nobody says “Lancia”.', 'No answer, a repeat or a wrong answer: the katana strikes and you lose a heart. No hearts and you are out.', 'The last one standing wins. Every day there is a Daily challenge: 7 topics, the same for everyone. Keep your streak to unlock special items.'],
    howPhone: 'On iPhone you can play fullscreen: Share → Add to Home Screen.',
    pack_all: 'All topics', pack_animals: 'Animals', pack_brands: 'Brands', pack_food: 'Food', pack_fun: 'Games, anime, movies', pack_world: 'World and more',
    topics: 'topics', packSet: 'Pack: {p}', dailyStreak: 'Day streak: {n} 🔥', dailyStreakShort: 'streak {n}', dailyKeep: 'streak {n} 🔥 keep it going!',
    nextUnlock: '{n} more days to “{item}”', inTime: '{h}h {m}m', dailyPlayed: 'Already played today: {s} points {g}. Next challenge in {time}.',
    copied: 'Result copied. Paste it to a friend!', days: '{n}d', lockedItem: 'Unlocks with a {n}-day Daily challenge streak',
    dailyTitle: 'Daily challenge #{n}', share: 'Share',
    leaderboard: 'Top 50', loading: 'Loading…', topEmpty: 'Nobody has played yet. Be the first!', topNote: 'Account players only · ranked by wins, then 天照',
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
