// =====================================================================
//  questions.js: категории вопросов на двух языках
//  tiers: 5 уровней редкости, от самого частого (0) до легендарного (4).
//  Ответы разделены ";", варианты одного ответа "|": сначала русский, потом английский, потом другие написания.
// =====================================================================
const CATEGORIES = [
  { ru: 'Назови полнометражный фильм *студии Гибли*', en: 'Name a *Studio Ghibli* feature film', tiers: [
    'Унесённые призраками|Spirited Away; Мой сосед Тоторо|My Neighbor Totoro|Тоторо|Totoro; Ходячий замок|Howl\'s Moving Castle|Ходячий замок Хаула',
    'Принцесса Мононоке|Princess Mononoke|Мононоке; Рыбка Поньо на утёсе|Ponyo|Поньо; Ведьмина служба доставки|Kiki\'s Delivery Service',
    'Небесный замок Лапута|Castle in the Sky|Лапута|Laputa; Навсикая из Долины ветров|Nausicaa of the Valley of the Wind|Навсикая|Nausicaa; Ветер крепчает|The Wind Rises; Мальчик и птица|The Boy and the Heron; Могила светлячков|Grave of the Fireflies',
    'Порко Россо|Porco Rosso; Ариэтти из страны лилипутов|Arrietty|Ариэтти|The Secret World of Arrietty; Воспоминания о Марни|When Marnie Was There|Марни; Кот возвращается|The Cat Returns; Сказания Земноморья|Tales from Earthsea; Шёпот сердца|Whisper of the Heart',
    'Помпоко|Pom Poko; Ая и ведьма|Earwig and the Witch|Ведьма Ая; Со склонов Кокурико|From Up on Poppy Hill|Кокурико; Мои соседи Ямада|My Neighbors the Yamadas; Ещё вчера|Only Yesterday; Сказание о принцессе Кагуя|The Tale of the Princess Kaguya|Принцесса Кагуя; Я слышу океан|Ocean Waves'
  ] },
  { ru: 'Назови члена *Акацуки* из «Наруто»', en: 'Name a member of the *Akatsuki* from Naruto', tiers: [
    'Итачи|Itachi|Итачи Учиха; Пейн|Pain|Пэйн; Дейдара|Deidara',
    'Кисамэ|Kisame|Кисаме; Сасори|Sasori; Конан|Konan; Хидан|Hidan; Тоби|Tobi',
    'Какузу|Kakuzu; Зецу|Zetsu; Нагато|Nagato; Обито|Obito',
    'Орочимару|Orochimaru; Яхико|Yahiko',
    'Саске|Sasuke|Сасукэ'
  ] },
  { ru: 'Назови *спутник Юпитера*', en: 'Name a *moon of Jupiter*', tiers: [
    'Ио|Io; Европа|Europa; Ганимед|Ganymede',
    'Каллисто|Callisto',
    'Амальтея|Amalthea; Гималия|Himalia; Метида|Metis; Адрастея|Adrastea; Фива|Thebe|Теба',
    'Элара|Elara; Леда|Leda; Лиситея|Lysithea; Пасифе|Pasiphae; Синопе|Sinope; Карме|Carme; Ананке|Ananke',
    'Каллирое|Callirrhoe; Фемисто|Themisto; Калике|Kalyke; Иокасте|Iocaste; Праксидике|Praxidike; Гарпалике|Harpalyke; Мнеме|Mneme; Эвпорие|Euporie; Валетудо|Valetudo; Эрса|Ersa; Пандия|Pandia; Дия|Dia; Карпо|Carpo; Изоноэ|Isonoe; Ортозие|Orthosie; Эвридоме|Eurydome'
  ] },
  { ru: 'Назови *инертный (благородный) газ*', en: 'Name a *noble gas*', tiers: [
    'Гелий|Helium', 'Неон|Neon', 'Аргон|Argon', 'Криптон|Krypton; Ксенон|Xenon; Радон|Radon', 'Оганесон|Oganesson'
  ] },
  { ru: 'Назови *столицу* страны *Африки*', en: 'Name a *capital* city in *Africa*', tiers: [
    'Каир|Cairo; Найроби|Nairobi',
    'Аддис-Абеба|Addis Ababa; Абуджа|Abuja; Претория|Pretoria; Рабат|Rabat; Алжир|Algiers; Тунис|Tunis; Дакар|Dakar; Аккра|Accra',
    'Хартум|Khartoum; Луанда|Luanda; Киншаса|Kinshasa; Кампала|Kampala; Хараре|Harare; Мапуту|Maputo; Триполи|Tripoli; Додома|Dodoma; Кейптаун|Cape Town; Антананариву|Antananarivo',
    'Лусака|Lusaka; Виндхук|Windhoek; Габороне|Gaborone; Бамако|Bamako; Ниамей|Niamey; Нджамена|NDjamena|N Djamena; Яунде|Yaounde; Кигали|Kigali; Могадишо|Mogadishu; Джибути|Djibouti; Асмэра|Asmara|Асмара; Лилонгве|Lilongwe; Монровия|Monrovia; Фритаун|Freetown; Конакри|Conakry; Ломе|Lome; Порто-Ново|Porto-Novo; Ямусукро|Yamoussoukro; Нуакшот|Nouakchott; Либревиль|Libreville; Браззавиль|Brazzaville; Банги|Bangui; Джуба|Juba; Гитега|Gitega; Уагадугу|Ouagadougou',
    'Масеру|Maseru; Мбабане|Mbabane; Ломбамба|Lobamba; Бисау|Bissau; Банжул|Banjul; Прая|Praia; Малабо|Malabo; Сан-Томе|Sao Tome; Морони|Moroni; Виктория|Victoria; Порт-Луи|Port Louis'
  ] },
  { ru: 'Назови *кость* человека', en: 'Name a *bone* of the human body', tiers: [
    'бедренная|femur|бедренная кость; череп|skull; ребро|rib; ключица|clavicle|collarbone',
    'лопатка|scapula|shoulder blade; плечевая|humerus|плечевая кость; большеберцовая|tibia; тазовая|pelvis|таз|hip bone; грудина|sternum; надколенник|patella|коленная чашечка|kneecap',
    'лучевая|radius; локтевая|ulna; малоберцовая|fibula; позвонок|vertebra; копчик|coccyx|tailbone; крестец|sacrum; нижняя челюсть|mandible|челюсть|jaw',
    'пяточная|calcaneus|heel bone; таранная|talus; подъязычная|hyoid; стремечко|stapes|stirrup; молоточек|malleus|hammer; наковальня|incus|anvil; атлант|atlas; эпистрофей|axis; скуловая|zygomatic|cheekbone; клиновидная|sphenoid',
    'решётчатая|ethmoid; сошник|vomer; ладьевидная|scaphoid|navicular; гороховидная|pisiform; полулунная|lunate; трёхгранная|triquetrum; крючковидная|hamate; головчатая|capitate; трапеция|trapezium; кубовидная|cuboid; слёзная|lacrimal; нёбная|palatine'
  ] },
  { ru: 'Назови *химический элемент*, названный *в честь места*', en: 'Name a *chemical element* named after *a place*', tiers: [
    'Америций|Americium; Германий|Germanium; Франций|Francium',
    'Полоний|Polonium; Европий|Europium; Калифорний|Californium',
    'Галлий|Gallium; Скандий|Scandium; Рутений|Ruthenium; Московий|Moscovium; Нихоний|Nihonium',
    'Гафний|Hafnium; Лютеций|Lutetium; Тулий|Thulium; Гольмий|Holmium; Берклий|Berkelium; Дармштадтий|Darmstadtium; Хассий|Hassium; Теннессин|Tennessine; Дубний|Dubnium',
    'Иттрий|Yttrium; Иттербий|Ytterbium; Тербий|Terbium; Эрбий|Erbium; Стронций|Strontium; Рений|Rhenium; Магний|Magnesium; Медь|Copper'
  ] },
  { ru: 'Назови *период* истории *Японии*', en: 'Name a *period* of *Japanese* history', tiers: [
    'Эдо|Edo; Мэйдзи|Meiji|Мейдзи',
    'Сёва|Showa|Сева; Хэйсэй|Heisei|Хейсей; Рэйва|Reiwa|Рейва; Сэнгоку|Sengoku|Сенгоку',
    'Хэйан|Heian|Хейан; Камакура|Kamakura; Муромати|Muromachi; Тайсё|Taisho|Тайсе',
    'Нара|Nara; Асука|Asuka; Адзути-Момояма|Azuchi-Momoyama|Момояма',
    'Дзёмон|Jomon|Дземон; Яёй|Yayoi|Яей; Кофун|Kofun; Намбокутё|Nanbokucho|Намбокуте'
  ] },
  { ru: 'Назови *шахматный дебют* или *защиту*', en: 'Name a *chess opening* or *defence*', tiers: [
    'Сицилианская защита|Sicilian Defence|сицилианская|Sicilian; Ферзевый гамбит|Queen\'s Gambit',
    'Французская защита|French Defence|французская|French; Итальянская партия|Italian Game|итальянская|Italian; Испанская партия|Ruy Lopez|испанская|Spanish; Защита Каро-Канн|Caro-Kann|каро-канн',
    'Королевский гамбит|King\'s Gambit; Английское начало|English Opening|английское; Староиндийская защита|King\'s Indian|староиндийская; Славянская защита|Slav Defence|славянская|Slav; Скандинавская защита|Scandinavian|скандинавская; Лондонская система|London System|лондонская',
    'Голландская защита|Dutch Defence|голландская|Dutch; Защита Пирца|Pirc; Защита Алехина|Alekhine; Русская партия|Petrov|Petroff|защита Петрова; Венская партия|Vienna Game|венская; Шотландская партия|Scotch Game|шотландская|Scotch; Защита Грюнфельда|Grunfeld; Защита Нимцовича|Nimzo-Indian|Nimzo Indian|нимцоиндийская',
    'Будапештский гамбит|Budapest Gambit; Гамбит Эванса|Evans Gambit; Защита Филидора|Philidor; Латышский гамбит|Latvian Gambit; Дебют Берда|Bird\'s Opening|Bird; Дебют Сокольского|Sokolsky|Polish Opening|Орангутанг|Orangutan; Защита Оуэна|Owen\'s Defence|Owen; Бонгклауд|Bongcloud'
  ] },
  { ru: 'Назови *язык программирования*', en: 'Name a *programming language*', tiers: [
    'Python|Python|Питон|Пайтон; JavaScript|JavaScript|JS|джаваскрипт; Java|Java|джава; C++|C++|си плюс плюс',
    'C#|C#|си шарп; C|C|си; PHP|PHP; Go|Go|golang; TypeScript|TypeScript; Kotlin|Kotlin|котлин; Swift|Swift',
    'Rust|Rust|раст; Ruby|Ruby|руби; Lua|Lua|луа; Dart|Dart; Scala|Scala; R|R; MATLAB|MATLAB; Perl|Perl; Scratch|Scratch',
    'Haskell|Haskell|хаскель; Elixir|Elixir; Erlang|Erlang; Clojure|Clojure; F#|F#; Julia|Julia; Fortran|Fortran|фортран; COBOL|COBOL|кобол; Pascal|Pascal|паскаль; Delphi|Delphi; Ассемблер|Assembly|assembler; Lisp|Lisp|лисп; Prolog|Prolog|пролог; OCaml|OCaml; Zig|Zig',
    'Brainfuck|Brainfuck; Haxe|Haxe; Crystal|Crystal; Smalltalk|Smalltalk; Ada|Ada; Forth|Forth; APL|APL; Racket|Racket; Elm|Elm; Nim|Nim; Odin|Odin; Malbolge|Malbolge; Whitespace|Whitespace; Рефал|Refal; Оберон|Oberon'
  ] },
  { ru: 'Назови художника *эпохи Возрождения*', en: 'Name a *Renaissance* painter', tiers: [
    'Леонардо да Винчи|Leonardo da Vinci|Леонардо|Leonardo|да Винчи; Микеланджело|Michelangelo; Рафаэль|Raphael|Рафаэль Санти',
    'Боттичелли|Botticelli|Сандро Боттичелли; Тициан|Titian; Донателло|Donatello',
    'Альбрехт Дюрер|Durer|Дюрер; Джотто|Giotto; Ян ван Эйк|Jan van Eyck|ван Эйк; Иероним Босх|Hieronymus Bosch|Босх|Bosch; Питер Брейгель|Bruegel|Брейгель',
    'Мазаччо|Masaccio; Тинторетто|Tintoretto; Веронезе|Veronese; Джорджоне|Giorgione; Беллини|Bellini; Мантенья|Mantegna; Гольбейн|Holbein; Корреджо|Correggio; Перуджино|Perugino; Фра Анджелико|Fra Angelico',
    'Пьеро делла Франческа|Piero della Francesca; Уччелло|Uccello; Гирландайо|Ghirlandaio; Филиппо Липпи|Filippo Lippi|Липпи; Верроккьо|Verrocchio; Пармиджанино|Parmigianino; Понтормо|Pontormo; Лукас Кранах|Cranach|Кранах; Синьорелли|Signorelli'
  ] },
  { ru: 'Назови блюдо *японской кухни*', en: 'Name a *Japanese* dish', tiers: [
    'Суши|Sushi; Рамен|Ramen; Роллы|Rolls; Мисо-суп|Miso soup|мисо',
    'Темпура|Tempura; Онигири|Onigiri; Удон|Udon; Сашими|Sashimi; Моти|Mochi; Гёдза|Gyoza|гедза',
    'Якитори|Yakitori; Такояки|Takoyaki; Окономияки|Okonomiyaki; Соба|Soba; Тонкацу|Tonkatsu; Данго|Dango; Дораяки|Dorayaki; Натто|Natto',
    'Сукияки|Sukiyaki; Сябу-сябу|Shabu-shabu; Тайяки|Taiyaki; Караагэ|Karaage|караге; Умэбоси|Umeboshi|умебоси; Эдамамэ|Edamame|эдамаме; Оякодон|Oyakodon; Гюдон|Gyudon; Кацудон|Katsudon',
    'Одэн|Oden|оден; Набэ|Nabe|набе; Вагаси|Wagashi; Ёкан|Yokan|екан; Тамагояки|Tamagoyaki; Тикува|Chikuwa; Мондзяяки|Monjayaki|монджаяки; Фугу|Fugu; Отядзукэ|Ochazuke|очазуке; Цукэмоно|Tsukemono|цукемоно; Кайсэки|Kaiseki|кайсеки'
  ] },
  { ru: 'Назови *созвездие*', en: 'Name a *constellation*', tiers: [
    'Большая Медведица|Ursa Major; Малая Медведица|Ursa Minor; Орион|Orion; Кассиопея|Cassiopeia',
    'Лебедь|Cygnus; Лира|Lyra; Персей|Perseus; Андромеда|Andromeda; Пегас|Pegasus; Дракон|Draco; Скорпион|Scorpius|Scorpio; Лев|Leo',
    'Геркулес|Hercules; Волопас|Bootes; Возничий|Auriga; Цефей|Cepheus; Южный Крест|Crux|Southern Cross; Близнецы|Gemini; Телец|Taurus; Стрелец|Sagittarius; Дева|Virgo; Весы|Libra; Рак|Cancer; Рыбы|Pisces; Овен|Aries; Водолей|Aquarius; Козерог|Capricornus|Capricorn',
    'Змееносец|Ophiuchus; Орёл|Aquila; Большой Пёс|Canis Major; Малый Пёс|Canis Minor; Гидра|Hydra; Кит|Cetus; Эридан|Eridanus; Центавр|Centaurus; Северная Корона|Corona Borealis; Дельфин|Delphinus; Заяц|Lepus',
    'Жираф|Camelopardalis; Единорог|Monoceros; Рысь|Lynx; Ящерица|Lacerta; Лисичка|Vulpecula; Секстант|Sextans; Часы|Horologium; Микроскоп|Microscopium; Телескоп|Telescopium; Столовая Гора|Mensa; Живописец|Pictor; Резец|Caelum; Насос|Antlia; Компас|Pyxis; Сетка|Reticulum; Летучая Рыба|Volans; Хамелеон|Chamaeleon; Муха|Musca; Октант|Octans; Наугольник|Norma; Циркуль|Circinus; Тукан|Tucana; Феникс|Phoenix; Журавль|Grus; Павлин|Pavo; Райская Птица|Apus; Южная Гидра|Hydrus; Золотая Рыба|Dorado; Голубь|Columba; Корма|Puppis; Киль|Carina; Паруса|Vela'
  ] }
];
