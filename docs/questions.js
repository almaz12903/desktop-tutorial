// =====================================================================
//  questions.js: категории вопросов на двух языках
//  Простые и популярные темы: их знает почти каждый, но редкий ответ
//  всё равно нужно вспомнить.
//  tiers: 5 уровней редкости, от самого частого (0) до легендарного (4).
//  Ответы разделены ";", варианты одного ответа "|": сначала русский,
//  потом английский, потом другие написания.
// =====================================================================
const CATEGORIES = [
  { ru: 'Назови *марку автомобилей*', en: 'Name a *car brand*', tiers: [
    'Тойота|Toyota; БМВ|BMW|бэха; Мерседес|Mercedes|Mercedes-Benz|Мерс; Лада|Lada|ВАЗ|Жигули; Ауди|Audi; Фольксваген|Volkswagen|VW|фольц',
    'Хонда|Honda; Ниссан|Nissan; Киа|Kia; Хендай|Hyundai|Хюндай|Хёндай; Форд|Ford; Тесла|Tesla; Шкода|Skoda; Мазда|Mazda; Порше|Porsche; Феррари|Ferrari; Шевроле|Chevrolet|Шеви',
    'Лексус|Lexus; Субару|Subaru; Митсубиси|Mitsubishi|Мицубиси; Рено|Renault; Пежо|Peugeot; Вольво|Volvo; Ламборгини|Lamborghini|Ламба; Джип|Jeep; Ленд Ровер|Land Rover; Фиат|Fiat; Опель|Opel; Сузуки|Suzuki; Инфинити|Infiniti; Бентли|Bentley; Роллс-Ройс|Rolls-Royce',
    'Ситроен|Citroen; Додж|Dodge; Кадиллак|Cadillac; Ягуар|Jaguar; Мазерати|Maserati; Бугатти|Bugatti; Астон Мартин|Aston Martin; Макларен|McLaren; Мини|Mini; Джили|Geely; Чери|Chery; Хавал|Haval; УАЗ|UAZ; ГАЗ|GAZ|Волга; Москвич|Moskvich; Сеат|Seat; Альфа Ромео|Alfa Romeo; БИД|BYD; Акура|Acura',
    'Кенигсегг|Koenigsegg; Пагани|Pagani; Лотус|Lotus; Смарт|Smart; Дачия|Dacia; Лянча|Lancia; Ссангйонг|SsangYong; Тата|Tata; Махиндра|Mahindra; Дэу|Daewoo; Сааб|Saab; Хаммер|Hummer; Линкольн|Lincoln; Крайслер|Chrysler; Бьюик|Buick; Полестар|Polestar; Ривиан|Rivian; Лукид|Lucid; Эксид|Exeed; Танк|Tank; Омода|Omoda; Чанган|Changan; Аурус|Aurus'
  ] },
  { ru: 'Назови *фрукт или ягоду*', en: 'Name a *fruit or berry*', tiers: [
    'Яблоко|Apple; Банан|Banana; Апельсин|Orange; Груша|Pear; Клубника|Strawberry; Виноград|Grapes|Grape',
    'Мандарин|Tangerine|Mandarin; Арбуз|Watermelon; Вишня|Cherry; Персик|Peach; Ананас|Pineapple; Киви|Kiwi; Лимон|Lemon; Малина|Raspberry; Слива|Plum',
    'Манго|Mango; Абрикос|Apricot; Дыня|Melon; Черешня|Sweet cherry; Гранат|Pomegranate; Черника|Blueberry; Голубика; Смородина|Currant; Грейпфрут|Grapefruit; Хурма|Persimmon; Крыжовник|Gooseberry; Ежевика|Blackberry',
    'Лайм|Lime; Кокос|Coconut; Нектарин|Nectarine; Авокадо|Avocado; Папайя|Papaya; Маракуйя|Passion fruit; Клюква|Cranberry; Брусника|Lingonberry; Инжир|Fig; Финик|Date; Помело|Pomelo; Айва|Quince; Облепиха|Sea buckthorn; Фейхоа|Feijoa',
    'Личи|Lychee; Питахайя|Pitaya|Драконий фрукт|Dragon fruit; Рамбутан|Rambutan; Дуриан|Durian; Мангостин|Mangosteen; Гуава|Guava; Карамбола|Starfruit|Carambola; Кумкват|Kumquat; Морошка|Cloudberry; Джекфрут|Jackfruit; Лонган|Longan; Физалис|Physalis; Тамаринд|Tamarind; Черимойя|Cherimoya; Шелковица|Mulberry|Тутовник; Барбарис|Barberry; Кизил|Dogwood|Cornel'
  ] },
  { ru: 'Назови *страну Европы*', en: 'Name a *European country*', tiers: [
    'Франция|France; Германия|Germany; Италия|Italy; Испания|Spain; Россия|Russia; Великобритания|United Kingdom|UK|Англия|England|Britain',
    'Польша|Poland; Португалия|Portugal; Греция|Greece; Нидерланды|Netherlands|Голландия|Holland; Швеция|Sweden; Норвегия|Norway; Финляндия|Finland; Швейцария|Switzerland; Украина|Ukraine; Беларусь|Belarus|Белоруссия',
    'Австрия|Austria; Бельгия|Belgium; Дания|Denmark; Чехия|Czechia|Czech Republic; Ирландия|Ireland; Венгрия|Hungary; Румыния|Romania; Болгария|Bulgaria; Сербия|Serbia; Хорватия|Croatia; Исландия|Iceland',
    'Литва|Lithuania; Латвия|Latvia; Эстония|Estonia; Словакия|Slovakia; Словения|Slovenia; Молдова|Moldova|Молдавия; Черногория|Montenegro; Албания|Albania; Босния и Герцеговина|Bosnia and Herzegovina|Босния|Bosnia; Северная Македония|North Macedonia|Македония; Люксембург|Luxembourg; Мальта|Malta; Кипр|Cyprus',
    'Монако|Monaco; Андорра|Andorra; Лихтенштейн|Liechtenstein; Сан-Марино|San Marino; Ватикан|Vatican|Vatican City; Косово|Kosovo'
  ] },
  { ru: 'Назови *животное Африки*', en: 'Name an *African animal*', tiers: [
    'Лев|Lion; Слон|Elephant; Жираф|Giraffe; Зебра|Zebra; Обезьяна|Monkey',
    'Бегемот|Hippo|Hippopotamus; Носорог|Rhino|Rhinoceros; Крокодил|Crocodile; Гепард|Cheetah; Леопард|Leopard; Горилла|Gorilla; Страус|Ostrich',
    'Антилопа|Antelope; Гиена|Hyena; Шимпанзе|Chimpanzee; Буйвол|Buffalo; Фламинго|Flamingo; Гну|Wildebeest|Gnu; Сурикат|Meerkat; Газель|Gazelle; Бабуин|Baboon; Лемур|Lemur',
    'Окапи|Okapi; Импала|Impala; Бородавочник|Warthog; Шакал|Jackal; Гиеновая собака|African wild dog|Wild dog; Мандрил|Mandrill; Фенек|Fennec|Fennec fox; Трубкозуб|Aardvark; Дикобраз|Porcupine; Марабу|Marabou; Питон|Python; Чёрная мамба|Black mamba|Мамба|Mamba',
    'Птица-секретарь|Secretary bird|Секретарь; Китоглав|Shoebill; Даман|Hyrax; Сервал|Serval; Каракал|Caracal; Бонобо|Bonobo; Куду|Kudu; Ориксы|Oryx|Орикс; Бонго|Bongo; Дикдик|Dik-dik; Панголин|Pangolin|Ящер; Голый землекоп|Naked mole rat; Ай-ай|Aye-aye; Фосса|Fossa'
  ] },
  { ru: 'Назови *бренд телефонов*', en: 'Name a *phone brand*', tiers: [
    'Айфон|iPhone|Apple|Эпл; Самсунг|Samsung; Сяоми|Xiaomi|Ксиаоми',
    'Хуавей|Huawei; Хонор|Honor; Редми|Redmi; Нокиа|Nokia; Реалми|Realme; Оппо|Oppo; Поко|Poco',
    'Гугл Пиксель|Google Pixel|Pixel|Пиксель; Моторола|Motorola; Сони|Sony|Xperia; Виво|Vivo; ВанПлюс|OnePlus; Техно|Tecno; Инфиникс|Infinix; Тексет|teXet',
    'Асус|Asus|ROG Phone; Нотинг|Nothing; Блэкберри|BlackBerry; Эл Джи|LG; ЗТЕ|ZTE; Леново|Lenovo; Мейзу|Meizu; Алкатель|Alcatel; Сименс|Siemens; Ти Си Эл|TCL',
    'Эйчтиси|HTC; Вертю|Vertu; Йота|YotaPhone|Yota; Фэйрфон|Fairphone; Кэт|Cat; Ультифон|Ulefone; Дуги|Doogee; Блэквью|Blackview; Сони Эриксон|Sony Ericsson; Филипс|Philips; Палм|Palm; Бенкью|BenQ; Майкрософт Люмия|Lumia|Microsoft'
  ] },
  { ru: 'Назови *футбольный клуб*', en: 'Name a *football club*', tiers: [
    'Реал Мадрид|Real Madrid|Реал; Барселона|Barcelona|Барса|Barca; Манчестер Юнайтед|Manchester United|МЮ|Man United; Спартак|Spartak',
    'Ливерпуль|Liverpool; Челси|Chelsea; Бавария|Bayern|Bayern Munich; Ювентус|Juventus|Юве; Манчестер Сити|Manchester City|Ман Сити|Сити; Арсенал|Arsenal; ПСЖ|PSG|Пари Сен-Жермен; Зенит|Zenit; ЦСКА|CSKA',
    'Милан|Milan|AC Milan; Интер|Inter|Inter Milan; Боруссия Дортмунд|Borussia Dortmund|Боруссия|Dortmund; Атлетико Мадрид|Atletico Madrid|Атлетико; Тоттенхэм|Tottenham|Spurs; Локомотив|Lokomotiv; Динамо|Dynamo; Аякс|Ajax; Краснодар|Krasnodar',
    'Наполи|Napoli; Рома|Roma; Порту|Porto; Бенфика|Benfica; Севилья|Sevilla; Валенсия|Valencia; Байер|Bayer Leverkusen|Leverkusen; Ньюкасл|Newcastle; Астон Вилла|Aston Villa; Марсель|Marseille; Галатасарай|Galatasaray; Фенербахче|Fenerbahce; Селтик|Celtic; Рубин|Rubin; Ростов|Rostov',
    'Аталанта|Atalanta; Лацио|Lazio; Фиорентина|Fiorentina; Вильярреал|Villarreal; Бетис|Betis; Реал Сосьедад|Real Sociedad; Шальке|Schalke; Вердер|Werder|Werder Bremen; Лион|Lyon; Монако|Monaco; Эвертон|Everton; Вест Хэм|West Ham; ПСВ|PSV; Фейеноорд|Feyenoord; Бока Хуниорс|Boca Juniors|Бока; Ривер Плейт|River Plate; Сантос|Santos; Фламенго|Flamengo; Интер Майами|Inter Miami; Аль-Наср|Al Nassr'
  ] },
  { ru: 'Назови *вид спорта*', en: 'Name a *sport*', tiers: [
    'Футбол|Football|Soccer; Баскетбол|Basketball; Хоккей|Hockey|Ice hockey; Теннис|Tennis; Волейбол|Volleyball; Бокс|Boxing',
    'Плавание|Swimming; Бег|Running|Лёгкая атлетика|Athletics; Гимнастика|Gymnastics; Шахматы|Chess; Карате|Karate; Борьба|Wrestling; Бейсбол|Baseball; Велоспорт|Cycling; Лыжи|Skiing; Фигурное катание|Figure skating',
    'Гольф|Golf; Регби|Rugby; Американский футбол|American football; Настольный теннис|Table tennis|Пинг-понг|Ping pong; Бадминтон|Badminton; Дзюдо|Judo; Сноуборд|Snowboarding|Snowboard; Серфинг|Surfing; Скейтбординг|Skateboarding; Формула-1|Formula 1|F1|Автоспорт|Motorsport; ММА|MMA; Тяжёлая атлетика|Weightlifting; Гандбол|Handball; Фехтование|Fencing',
    'Биатлон|Biathlon; Кёрлинг|Curling; Крикет|Cricket; Водное поло|Water polo; Хоккей на траве|Field hockey; Тхэквондо|Taekwondo; Самбо|Sambo; Скалолазание|Climbing|Rock climbing; Конный спорт|Equestrian|Horse riding; Гребля|Rowing; Стрельба из лука|Archery; Прыжки в воду|Diving; Бобслей|Bobsleigh; Триатлон|Triathlon; Сумо|Sumo; Кендо|Kendo; Пейнтбол|Paintball; Боулинг|Bowling; Бильярд|Billiards|Pool|Snooker',
    'Скелетон|Skeleton; Хёрлинг|Hurling; Сепактакрау|Sepak takraw; Каббади|Kabaddi; Лакросс|Lacrosse; Флорбол|Floorball; Корфбол|Korfball; Пелота|Pelota|Jai alai; Поло|Polo; Квиддич|Quidditch|Квадбол|Quadball; Шорт-трек|Short track; Сквош|Squash; Пятиборье|Pentathlon|Modern pentathlon; Дартс|Darts; Капоэйра|Capoeira; Городки|Gorodki; Хапкидо|Hapkido; Паркур|Parkour'
  ] },
  { ru: 'Назови *музыкальный инструмент*', en: 'Name a *musical instrument*', tiers: [
    'Гитара|Guitar; Пианино|Piano|Фортепиано|Рояль; Скрипка|Violin; Барабаны|Drums|Барабан|Drum',
    'Флейта|Flute; Саксофон|Saxophone|Sax; Труба|Trumpet; Синтезатор|Synthesizer|Synth; Аккордеон|Accordion; Баян|Bayan; Балалайка|Balalaika; Виолончель|Cello; Укулеле|Ukulele',
    'Арфа|Harp; Кларнет|Clarinet; Тромбон|Trombone; Контрабас|Double bass|Contrabass; Бас-гитара|Bass guitar|Bass; Губная гармошка|Harmonica; Орган|Organ; Ксилофон|Xylophone; Бубен|Tambourine; Треугольник|Triangle; Гобой|Oboe; Альт|Viola; Валторна|French horn|Horn',
    'Фагот|Bassoon; Туба|Tuba; Банджо|Banjo; Мандолина|Mandolin; Клавесин|Harpsichord; Литавры|Timpani; Маракасы|Maracas; Кастаньеты|Castanets; Волынка|Bagpipes; Гусли|Gusli; Домра|Domra; Варган|Jaw harp; Ситар|Sitar; Окарина|Ocarina; Калимба|Kalimba; Терменвокс|Theremin; Джембе|Djembe; Кахон|Cajon',
    'Диджериду|Didgeridoo; Сямисэн|Shamisen; Кото|Koto; Сякухати|Shakuhachi; Тайко|Taiko; Эрху|Erhu; Пипа|Pipa; Бузуки|Bouzouki; Колёсная лира|Hurdy-gurdy; Челеста|Celesta; Ханг|Hang|Handpan; Дудук|Duduk; Зурна|Zurna; Кора|Kora; Мбира|Mbira; Шофар|Shofar; Глюкофон|Tongue drum; Вибрафон|Vibraphone; Маримба|Marimba'
  ] },
  { ru: 'Назови *профессию*', en: 'Name a *job*', tiers: [
    'Врач|Doctor; Учитель|Teacher; Полицейский|Police officer|Policeman; Пожарный|Firefighter|Fireman; Повар|Cook|Chef; Программист|Programmer|Developer',
    'Строитель|Builder; Водитель|Driver; Продавец|Seller|Salesperson|Cashier|Кассир; Медсестра|Nurse; Инженер|Engineer; Пилот|Pilot; Юрист|Lawyer|Адвокат; Бухгалтер|Accountant; Дизайнер|Designer; Парикмахер|Hairdresser',
    'Стоматолог|Dentist; Ветеринар|Vet|Veterinarian; Архитектор|Architect; Журналист|Journalist; Фотограф|Photographer; Актёр|Actor; Музыкант|Musician; Почтальон|Postman|Mail carrier; Официант|Waiter; Электрик|Electrician; Сантехник|Plumber; Механик|Mechanic; Космонавт|Astronaut|Cosmonaut; Фермер|Farmer; Блогер|Blogger',
    'Пекарь|Baker; Кондитер|Confectioner|Pastry chef; Библиотекарь|Librarian; Психолог|Psychologist; Переводчик|Translator; Хирург|Surgeon; Фармацевт|Pharmacist; Сварщик|Welder; Плотник|Carpenter; Столяр|Joiner; Рыбак|Fisherman; Шахтёр|Miner; Садовник|Gardener; Бариста|Barista; Стюардесса|Flight attendant|Стюард',
    'Сомелье|Sommelier; Таксидермист|Taxidermist; Палеонтолог|Paleontologist; Картограф|Cartographer; Звонарь|Bell ringer; Трубочист|Chimney sweep; Кузнец|Blacksmith; Гончар|Potter; Часовщик|Watchmaker; Ювелир|Jeweler; Дегустатор|Taster; Каскадёр|Stuntman|Stunt performer; Сурдопереводчик|Sign language interpreter; Флорист|Florist; Пасечник|Beekeeper|Пчеловод; Егерь|Ranger|Gamekeeper; Метеоролог|Meteorologist; Сапожник|Shoemaker|Cobbler'
  ] },
  { ru: 'Назови *сеть фастфуда или кафе*', en: 'Name a *fast food or cafe chain*', tiers: [
    'Макдоналдс|McDonalds|McDonald\'s|Макдак; KFC|КФС|Ростикс|Rostics; Бургер Кинг|Burger King|BK',
    'Вкусно и точка|Vkusno i tochka; Додо Пицца|Dodo Pizza|Додо; Сабвей|Subway; Старбакс|Starbucks; Теремок|Teremok; Шоколадница|Shokoladnitsa',
    'Домино\'с|Dominos|Domino\'s|Домино; Пицца Хат|Pizza Hut; Папа Джонс|Papa Johns|Papa John\'s; Тануки|Tanuki; Якитория|Yakitoria; Кофе Хаус|Coffee House; Стардогс|Stardogs; Крошка Картошка|Kroshka Kartoshka; Даблби|Double B; Кофикс|Cofix',
    'Венди\'с|Wendys|Wendy\'s; Тако Белл|Taco Bell; Панда Экспресс|Panda Express; Данкин|Dunkin|Dunkin Donuts; Крисп Крим|Krispy Kreme; Black Star Burger|Блэк Стар; Тим Хортонс|Tim Hortons; Коста Кофе|Costa|Costa Coffee; Му-Му|Mu-Mu; Ёбидоёби|Yobidoyobi',
    'Чипотле|Chipotle; Ин-эн-Аут|In-N-Out; Файв Гайз|Five Guys; Шейк Шек|Shake Shack; Попайс|Popeyes; Чик-фил-А|Chick-fil-A; Арбис|Arbys|Arby\'s; Дэйри Куин|Dairy Queen; Соник|Sonic; Нандос|Nandos; Йошиноя|Yoshinoya; Мос Бургер|MOS Burger; Жан-Жак|Jean-Jacques'
  ] },
  { ru: 'Назови *супергероя*', en: 'Name a *superhero*', tiers: [
    'Человек-паук|Spider-Man|Spiderman|Спайдермен; Бэтмен|Batman; Супермен|Superman; Железный человек|Iron Man',
    'Капитан Америка|Captain America; Халк|Hulk; Тор|Thor; Чудо-женщина|Wonder Woman; Росомаха|Wolverine; Флэш|Flash; Дэдпул|Deadpool; Чёрная вдова|Black Widow',
    'Аквамен|Aquaman; Доктор Стрэндж|Doctor Strange; Чёрная пантера|Black Panther; Человек-муравей|Ant-Man; Соколиный глаз|Hawkeye; Зелёный фонарь|Green Lantern; Капитан Марвел|Captain Marvel; Грут|Groot; Сорвиголова|Daredevil; Шазам|Shazam; Веном|Venom',
    'Алая ведьма|Scarlet Witch|Ванда|Wanda; Вижн|Vision; Звёздный лорд|Star-Lord; Ракета|Rocket; Сокол|Falcon; Робин|Robin; Киборг|Cyborg; Женщина-кошка|Catwoman; Шторм|Storm; Циклоп|Cyclops; Профессор Икс|Professor X; Мистер Фантастик|Mister Fantastic; Невидимая леди|Invisible Woman; Существо|The Thing; Призрачный гонщик|Ghost Rider; Каратель|Punisher',
    'Лунный рыцарь|Moon Knight; Блэйд|Blade; Зелёная стрела|Green Arrow; Бэтгёрл|Batgirl; Найтвинг|Nightwing; Мисс Марвел|Ms. Marvel; Шан-Чи|Shang-Chi; Женщина-Халк|She-Hulk; Ночной змей|Nightcrawler; Гамбит|Gambit; Роуг|Rogue|Шельма; Колосс|Colossus; Серебряный сёрфер|Silver Surfer; Мартиан Манхантер|Martian Manhunter; Хеллбой|Hellboy; Спаун|Spawn; Стальной|Steel; Атом|Atom'
  ] },
  { ru: 'Назови *породу собак*', en: 'Name a *dog breed*', tiers: [
    'Овчарка|Shepherd|German Shepherd|Немецкая овчарка; Лабрадор|Labrador; Хаски|Husky; Чихуахуа|Chihuahua; Такса|Dachshund',
    'Бульдог|Bulldog; Пудель|Poodle; Мопс|Pug; Корги|Corgi; Ротвейлер|Rottweiler; Доберман|Doberman; Шпиц|Spitz|Pomeranian|Померанский шпиц; Йорк|Yorkshire Terrier|Йоркширский терьер|Yorkie; Золотистый ретривер|Golden Retriever|Ретривер|Retriever',
    'Бигль|Beagle; Далматин|Dalmatian; Сенбернар|Saint Bernard; Акита|Akita|Хатико; Сиба-ину|Shiba Inu|Шиба; Алабай|Alabai; Питбуль|Pit bull; Бордер-колли|Border Collie|Колли|Collie; Шарпей|Shar Pei; Чау-чау|Chow Chow; Мастиф|Mastiff; Самоед|Samoyed; Маламут|Malamute',
    'Лайка|Laika; Ши-тцу|Shih Tzu; Бассет-хаунд|Basset Hound; Боксёр|Boxer; Кане-корсо|Cane Corso; Дог|Great Dane|Немецкий дог; Шнауцер|Schnauzer; Джек-рассел|Jack Russell; Мальтийская болонка|Maltese|Болонка; Папийон|Papillon; Борзая|Borzoi; Грейхаунд|Greyhound; Ньюфаундленд|Newfoundland; Тойтерьер|Toy terrier; Кокер-спаниель|Cocker Spaniel|Спаниель',
    'Басенджи|Basenji; Ксолоитцкуинтли|Xoloitzcuintli|Ксоло; Пули|Puli; Комондор|Komondor; Салюки|Saluki; Афганская борзая|Afghan Hound; Леонбергер|Leonberger; Тибетский мастиф|Tibetan Mastiff; Бедлингтон-терьер|Bedlington Terrier; Вельш-терьер|Welsh Terrier; Норвич-терьер|Norwich Terrier; Кеесхонд|Keeshond; Родезийский риджбек|Rhodesian Ridgeback|Риджбек; Тоса-ину|Tosa; Кисю|Kishu; Каи-кен|Kai Ken; Аффенпинчер|Affenpinscher'
  ] },
  { ru: 'Назови *обитателя моря*', en: 'Name a *sea creature*', tiers: [
    'Акула|Shark; Дельфин|Dolphin; Кит|Whale; Медуза|Jellyfish; Осьминог|Octopus',
    'Краб|Crab; Морская звезда|Starfish|Sea star; Черепаха|Turtle|Sea turtle; Креветка|Shrimp; Тюлень|Seal; Кальмар|Squid; Скат|Stingray|Ray; Морской конёк|Seahorse',
    'Омар|Lobster; Морж|Walrus; Касатка|Orca|Killer whale; Мурена|Moray|Moray eel; Морской ёж|Sea urchin; Каракатица|Cuttlefish; Устрица|Oyster; Мидия|Mussel; Рыба-клоун|Clownfish; Тунец|Tuna; Треска|Cod; Лосось|Salmon',
    'Нарвал|Narwhal; Морская корова|Manatee|Ламантин|Sea cow; Дюгонь|Dugong; Рыба-меч|Swordfish; Рыба-молот|Hammerhead|Акула-молот; Барракуда|Barracuda; Рыба-фугу|Pufferfish|Фугу; Морской огурец|Sea cucumber|Голотурия; Коралл|Coral; Губка|Sponge; Морской лев|Sea lion; Котик|Fur seal; Белуха|Beluga; Палтус|Halibut; Камбала|Flounder',
    'Удильщик|Anglerfish; Рыба-капля|Blobfish; Наутилус|Nautilus; Мечехвост|Horseshoe crab; Рыба-луна|Sunfish|Mola; Сифонофора|Siphonophore; Мант|Manta|Манта; Морской дракон|Sea dragon; Рак-богомол|Mantis shrimp; Гигантский кальмар|Giant squid; Кашалот|Sperm whale; Голубой кит|Blue whale|Синий кит; Морская оса|Sea wasp|Box jellyfish; Рыба-ангел|Angelfish; Морская свинья|Porpoise; Латимерия|Coelacanth'
  ] },
  { ru: 'Назови *соцсеть или мессенджер*', en: 'Name a *social network or messenger*', tiers: [
    'Телеграм|Telegram|ТГ; ВКонтакте|VK|ВК; Инстаграм|Instagram|Инста; Ютуб|YouTube; ТикТок|TikTok',
    'Ватсап|WhatsApp; Фейсбук|Facebook; Твиттер|Twitter|X|Икс; Дискорд|Discord; Одноклассники|Odnoklassniki|OK; Снэпчат|Snapchat',
    'Вайбер|Viber; Скайп|Skype; Пинтерест|Pinterest; Реддит|Reddit; Твич|Twitch; Линкедин|LinkedIn; Тредс|Threads; Лайк|Likee; Рутуб|Rutube; Дзен|Dzen|Яндекс Дзен',
    'Тамблер|Tumblr; Вичат|WeChat; Лайн|Line; Сигнал|Signal; Кик|Kik; Ask.fm|Аск; Блюскай|Bluesky; Мастодон|Mastodon; Би-реал|BeReal; Клабхаус|Clubhouse; Слак|Slack; Зум|Zoom; ICQ|Аська|ICQ; Мой Мир|My World; Тенчат|TenChat; ВК Мессенджер|VK Messenger; Макс|Max',
    'Майспейс|MySpace; Оркут|Orkut; Вайн|Vine; Google+|Гугл плюс|Google Plus; LiveJournal|Живой журнал|ЖЖ; Фликр|Flickr; Квора|Quora; Вейбо|Weibo; Какао|KakaoTalk; Дуосинь|Douyin; Сяохуншу|Xiaohongshu|RedNote; Бебо|Bebo; Хабр|Habr; Пикабу|Pikabu; Стим|Steam; Мейл.ру Агент|Mail.ru Agent'
  ] },
  { ru: 'Назови *известную видеоигру*', en: 'Name a *famous video game*', tiers: [
    'Майнкрафт|Minecraft; ГТА|GTA|Grand Theft Auto; Фортнайт|Fortnite; Доту|Dota|Dota 2|Дота; Контр-Страйк|Counter-Strike|CS|CS GO|КС|CS2',
    'Роблокс|Roblox; Тетрис|Tetris; Марио|Mario|Super Mario; Покемон|Pokemon; Ведьмак|The Witcher|Witcher; Кал оф Дьюти|Call of Duty|COD; Танки|World of Tanks|WoT; Бравл Старс|Brawl Stars; Амонг Ас|Among Us',
    'Зельда|Zelda|The Legend of Zelda; Симс|The Sims|Sims; Пабг|PUBG; Валорант|Valorant; Лига легенд|League of Legends|LoL; Варкрафт|Warcraft|WoW|World of Warcraft; Апекс|Apex Legends|Apex; Геншин|Genshin Impact|Genshin; Сталкер|STALKER; Скайрим|Skyrim; Ред Дед Редемпшн|Red Dead Redemption|RDR; Террария|Terraria; Овервотч|Overwatch',
    'Пакман|Pac-Man; Соник|Sonic; Халф-Лайф|Half-Life; Портал|Portal; Дарк Соулс|Dark Souls; Элден Ринг|Elden Ring; Хартстоун|Hearthstone; Фоллаут|Fallout; Ассасинс Крид|Assassin\'s Creed; Киберпанк|Cyberpunk 2077|Cyberpunk; Анчартед|Uncharted; Ласт оф Ас|The Last of Us; Стардью Вэлли|Stardew Valley; Холлоу Найт|Hollow Knight; Андертейл|Undertale; Дум|Doom; Хонкай|Honkai Star Rail; Тайтанфолл|Titanfall',
    'Чёрная книга|Black Book; Мор|Pathologic|Мор Утопия; Космические рейнджеры|Space Rangers; Дискоэлизиум|Disco Elysium; Аутер Уайлдс|Outer Wilds; Целесте|Celeste; Катамари|Katamari; Оками|Okami; Шенмью|Shenmue; Систем Шок|System Shock; Планескейп|Planescape Torment; Ико|Ico; Тень колосса|Shadow of the Colossus; Кингс Баунти|King\'s Bounty; Корсары|Corsairs; Аллоды|Allods; Пауэр Вош Симулятор|PowerWash Simulator'
  ] },
  { ru: 'Назови *мультфильм Disney или Pixar*', en: 'Name a *Disney or Pixar movie*', tiers: [
    'Король Лев|The Lion King|Lion King; Холодное сердце|Frozen; Тачки|Cars; История игрушек|Toy Story; Русалочка|The Little Mermaid',
    'Золушка|Cinderella; Белоснежка|Snow White; Красавица и чудовище|Beauty and the Beast; Аладдин|Aladdin; Моана|Moana; Рапунцель|Tangled|Rapunzel; В поисках Немо|Finding Nemo|Немо; Головоломка|Inside Out; Корпорация монстров|Monsters Inc|Monsters, Inc.',
    'Зверополис|Zootopia|Zootropolis; Тайна Коко|Coco|Коко; ВАЛЛ-И|WALL-E|Валли; Вверх|Up; Рататуй|Ratatouille; Суперсемейка|The Incredibles|Incredibles; Мулан|Mulan; Покахонтас|Pocahontas; Лило и Стич|Lilo & Stitch|Lilo and Stitch|Стич; Энканто|Encanto; Ральф|Wreck-It Ralph; Город героев|Big Hero 6; Бэмби|Bambi; Дамбо|Dumbo',
    'Питер Пэн|Peter Pan; Пиноккио|Pinocchio; Спящая красавица|Sleeping Beauty; Геркулес|Hercules; Тарзан|Tarzan; Горбун из Нотр-Дама|The Hunchback of Notre Dame; 101 далматинец|101 Dalmatians; Книга джунглей|The Jungle Book; Леди и Бродяга|Lady and the Tramp; Душа|Soul; Лука|Luca; Я краснею|Turning Red; Элементарно|Elemental; Отважная|Brave|Храбрая сердцем; Жизнь жуков|A Bug\'s Life; Вперёд|Onward',
    'Атлантида|Atlantis; Похождения императора|The Emperor\'s New Groove; Планета сокровищ|Treasure Planet; Братец медвежонок|Brother Bear; Робин Гуд|Robin Hood; Оливер и компания|Oliver & Company; Коты-аристократы|The Aristocats; Лис и пёс|The Fox and the Hound; Чёрный котёл|The Black Cauldron; Спасатели|The Rescuers; Принцесса и лягушка|The Princess and the Frog; Вольт|Bolt; Динозавр|Dinosaur; Фантазия|Fantasia; Желание|Wish; Райя и последний дракон|Raya and the Last Dragon|Райя; Странный мир|Strange World; Хороший динозавр|The Good Dinosaur'
  ] },
  { ru: 'Назови *овощ*', en: 'Name a *vegetable*', tiers: [
    'Картошка|Potato|Картофель; Морковь|Carrot|Морковка; Помидор|Tomato|Томат; Огурец|Cucumber; Лук|Onion',
    'Капуста|Cabbage; Перец|Pepper|Bell pepper|Болгарский перец; Чеснок|Garlic; Свёкла|Beet|Beetroot|Свекла; Кабачок|Zucchini|Courgette; Тыква|Pumpkin; Баклажан|Eggplant|Aubergine; Редиска|Radish|Редис',
    'Брокколи|Broccoli; Цветная капуста|Cauliflower; Кукуруза|Corn|Maize; Горох|Peas|Pea; Фасоль|Beans|Bean; Шпинат|Spinach; Сельдерей|Celery; Салат|Lettuce; Редька|Daikon|Black radish; Патиссон|Pattypan|Pattypan squash',
    'Спаржа|Asparagus; Батат|Sweet potato; Брюссельская капуста|Brussels sprouts; Артишок|Artichoke; Пастернак|Parsnip; Репа|Turnip; Брюква|Rutabaga|Swede; Хрен|Horseradish; Имбирь|Ginger; Лук-порей|Leek|Порей; Кольраби|Kohlrabi; Нут|Chickpeas|Chickpea; Чечевица|Lentils|Lentil; Топинамбур|Jerusalem artichoke',
    'Окра|Okra|Бамия; Фенхель|Fennel; Мангольд|Chard|Swiss chard; Руккола|Arugula|Rocket; Пак-чой|Bok choy|Pak choi; Романеско|Romanesco; Ямс|Yam; Маниок|Cassava|Кассава; Таро|Taro; Цикорий|Chicory; Эндивий|Endive; Кервель|Chervil; Скорцонера|Salsify|Козлобородник; Момордика|Bitter melon|Горькая тыква; Чайот|Chayote'
  ] },
  { ru: 'Назови *столицу мира*', en: 'Name a *world capital*', tiers: [
    'Москва|Moscow; Париж|Paris; Лондон|London; Токио|Tokyo; Берлин|Berlin; Рим|Rome',
    'Мадрид|Madrid; Пекин|Beijing|Peking; Вашингтон|Washington; Киев|Kyiv|Kiev; Минск|Minsk; Анкара|Ankara; Сеул|Seoul; Каир|Cairo; Афины|Athens; Прага|Prague; Варшава|Warsaw',
    'Вена|Vienna; Амстердам|Amsterdam; Стокгольм|Stockholm; Осло|Oslo; Хельсинки|Helsinki; Астана|Astana; Ташкент|Tashkent; Баку|Baku; Тбилиси|Tbilisi; Ереван|Yerevan; Оттава|Ottawa; Канберра|Canberra; Нью-Дели|New Delhi|Дели|Delhi; Бангкок|Bangkok; Лиссабон|Lisbon; Дублин|Dublin; Буэнос-Айрес|Buenos Aires',
    'Бразилиа|Brasilia; Мехико|Mexico City; Рига|Riga; Вильнюс|Vilnius; Таллин|Tallinn; Будапешт|Budapest; Бухарест|Bucharest; София|Sofia; Белград|Belgrade; Бишкек|Bishkek; Душанбе|Dushanbe; Ханой|Hanoi; Джакарта|Jakarta; Тегеран|Tehran; Эр-Рияд|Riyadh; Абу-Даби|Abu Dhabi; Найроби|Nairobi; Лима|Lima; Сантьяго|Santiago; Богота|Bogota',
    'Уагадугу|Ouagadougou; Тхимпху|Thimphu; Улан-Батор|Ulaanbaatar|Ulan Bator; Нейпьидо|Naypyidaw; Вадуц|Vaduz; Рейкьявик|Reykjavik; Монтевидео|Montevideo; Асунсьон|Asuncion; Ла-Пас|La Paz|Сукре|Sucre; Кишинёв|Chisinau; Подгорица|Podgorica; Скопье|Skopje; Тирана|Tirana; Валлетта|Valletta; Ашхабад|Ashgabat; Веллингтон|Wellington; Аддис-Абеба|Addis Ababa; Антананариву|Antananarivo; Порт-Морсби|Port Moresby; Катманду|Kathmandu'
  ] },
  { ru: 'Назови *то, что есть на кухне*', en: 'Name *something in a kitchen*', tiers: [
    'Холодильник|Fridge|Refrigerator; Плита|Stove|Cooker; Чайник|Kettle; Тарелка|Plate; Ложка|Spoon; Вилка|Fork; Нож|Knife',
    'Кастрюля|Pot|Saucepan; Сковорода|Frying pan|Pan|Сковородка; Микроволновка|Microwave; Кружка|Mug|Чашка|Cup; Стакан|Glass; Раковина|Sink; Духовка|Oven; Стол|Table',
    'Посудомойка|Dishwasher|Посудомоечная машина; Тостер|Toaster; Блендер|Blender; Миксер|Mixer; Половник|Ladle; Разделочная доска|Cutting board|Доска; Тёрка|Grater; Дуршлаг|Colander; Кофемашина|Coffee machine; Губка|Sponge; Мусорное ведро|Trash can|Bin; Солонка|Salt shaker',
    'Мультиварка|Multicooker|Slow cooker; Скалка|Rolling pin; Венчик|Whisk; Лопатка|Spatula; Шумовка|Skimmer; Ступка|Mortar; Прихватка|Oven mitt|Potholder; Фартук|Apron; Вытяжка|Range hood|Hood; Кофемолка|Coffee grinder; Сахарница|Sugar bowl; Хлебница|Bread box; Открывашка|Can opener|Opener; Штопор|Corkscrew; Сито|Sieve',
    'Пароварка|Steamer|Мантоварка; Чесночница|Garlic press; Овощечистка|Peeler; Мандолина|Mandoline; Сифон|Siphon; Турка|Cezve|Turkish coffee pot; Вок|Wok; Фондюшница|Fondue set; Йогуртница|Yogurt maker; Хлебопечка|Bread maker; Соковыжималка|Juicer; Мясорубка|Meat grinder; Кухонный таймер|Kitchen timer|Таймер; Подставка для ножей|Knife block; Сотейник|Saute pan; Гейзерная кофеварка|Moka pot; Таджин|Tagine'
  ] },
  { ru: 'Назови *предмет в школе*', en: 'Name a *school subject*', tiers: [
    'Математика|Math|Maths|Mathematics; Русский язык|Russian|Русский; Литература|Literature; Физкультура|PE|Physical education; Английский|English',
    'История|History; Физика|Physics; Химия|Chemistry; Биология|Biology; География|Geography; Алгебра|Algebra; Геометрия|Geometry; Информатика|Computer science|IT',
    'Обществознание|Social studies; Музыка|Music; ИЗО|Art|Рисование; Технология|Technology|Труд; ОБЖ|Safety|ОБЗР; Окружающий мир|Science; Чтение|Reading; Астрономия|Astronomy',
    'Экономика|Economics; Право|Law; Немецкий|German; Французский|French; Испанский|Spanish; Черчение|Technical drawing|Drawing; Природоведение|Nature studies; Экология|Ecology; Психология|Psychology; Философия|Philosophy; Логика|Logic',
    'Латынь|Latin; Риторика|Rhetoric; Этика|Ethics; Краеведение|Local history; Мировая художественная культура|МХК|Art history; Основы религиозных культур|ОРКСЭ|Religious studies; Каллиграфия|Calligraphy; Робототехника|Robotics; Китайский|Chinese; Японский|Japanese; Домоводство|Home economics; Статистика|Statistics; Программирование|Programming'
  ] },
  { ru: 'Назови *цвет*', en: 'Name a *color*', tiers: [
    'Красный|Red; Синий|Blue; Зелёный|Green|Зеленый; Жёлтый|Yellow|Желтый; Чёрный|Black|Черный; Белый|White',
    'Оранжевый|Orange; Фиолетовый|Purple|Violet; Розовый|Pink; Голубой|Light blue|Sky blue; Коричневый|Brown; Серый|Grey|Gray',
    'Бирюзовый|Turquoise; Бордовый|Burgundy|Maroon; Бежевый|Beige; Золотой|Gold|Golden; Серебряный|Silver; Сиреневый|Lilac; Салатовый|Lime|Light green; Малиновый|Crimson|Raspberry; Изумрудный|Emerald; Лиловый|Mauve',
    'Ультрамарин|Ultramarine; Индиго|Indigo; Пурпурный|Magenta; Фуксия|Fuchsia; Мятный|Mint; Персиковый|Peach; Оливковый|Olive; Горчичный|Mustard; Терракотовый|Terracotta; Лазурный|Azure; Коралловый|Coral; Хаки|Khaki; Кремовый|Cream; Охра|Ochre; Шоколадный|Chocolate',
    'Аквамарин|Aquamarine; Шартрез|Chartreuse; Циан|Cyan; Маренго|Marengo; Кармин|Carmine; Умбра|Umber; Сепия|Sepia; Киноварь|Vermilion; Сангрия|Sangria; Шампань|Champagne; Электрик|Electric blue; Ализариновый|Alizarin; Берлинская лазурь|Prussian blue; Мовеин|Mauveine; Тиффани|Tiffany blue; Пыльная роза|Dusty rose'
  ] },
  { ru: 'Назови *известное аниме*', en: 'Name a *famous anime*', tiers: [
    'Наруто|Naruto; Ван Пис|One Piece; Атака титанов|Attack on Titan|Shingeki no Kyojin; Тетрадь смерти|Death Note; Драгон Болл|Dragon Ball',
    'Магическая битва|Jujutsu Kaisen; Клинок, рассекающий демонов|Demon Slayer|Kimetsu no Yaiba|Клинок; Блич|Bleach; Токийский гуль|Tokyo Ghoul; Моя геройская академия|My Hero Academia; Ванпанчмен|One Punch Man|One-Punch Man; Покемон|Pokemon; Сейлор Мун|Sailor Moon',
    'Стальной алхимик|Fullmetal Alchemist; Хантер х Хантер|Hunter x Hunter; Ковбой Бибоп|Cowboy Bebop; Евангелион|Evangelion|Neon Genesis Evangelion; Человек-бензопила|Chainsaw Man; Семья шпиона|Spy x Family; Сага о Винланде|Vinland Saga; Доктор Стоун|Dr. Stone; Ре:Зеро|Re:Zero; Бездомный бог|Noragami; Волейбол|Haikyuu; Мастера меча онлайн|Sword Art Online|SAO',
    'Твоё имя|Your Name|Kimi no Na wa; Фрирен|Frieren; Код Гиас|Code Geass; Акира|Akira; Синий экзорцист|Blue Exorcist; Тёмный дворецкий|Black Butler; Мононокэ|Mononoke; Паразит|Parasyte; Психопаспорт|Psycho-Pass; Врата Штейна|Steins Gate|Steins;Gate; Моб Психо|Mob Psycho 100; Дороро|Dororo; Госпожа Кагуя|Kaguya-sama; Блю Лок|Blue Lock',
    'Мушиши|Mushishi; Монстр|Monster; Серийные эксперименты Лэйн|Serial Experiments Lain|Lain; Пинг-понг|Ping Pong the Animation; Самурай Чамплу|Samurai Champloo; Легенда о героях Галактики|Legend of the Galactic Heroes; Хеллсинг|Hellsing; Берсерк|Berserk; Девочка, покорившая время|The Girl Who Leapt Through Time; Перфект Блю|Perfect Blue; Удзумаки|Uzumaki; Кайдзю номер восемь|Kaiju No. 8; Данданда|Dandadan; Поднятие уровня в одиночку|Solo Leveling'
  ] }
];
