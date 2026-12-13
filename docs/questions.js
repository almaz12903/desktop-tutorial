// =====================================================================
//  questions.js: категории вопросов на двух языках
//  Темы про названия, бренды, виды и породы: частый ответ знает каждый,
//  а редкий нужно вспомнить.
//  tiers: 5 уровней редкости, от самого частого (0) до легендарного (4).
//  Ответы разделены ";", варианты одного ответа "|": сначала русский,
//  потом английский, потом другие написания.
// =====================================================================
const CATEGORIES = [
  { ru: 'Назови *марку автомобилей*', en: 'Name a *car brand*', tiers: [
    'Тойота|Toyota; БМВ|BMW|бэха; Мерседес|Mercedes|Mercedes-Benz|Мерс; Лада|Lada|ВАЗ|Жигули; Ауди|Audi; Фольксваген|Volkswagen|VW|фольц',
    'Хонда|Honda; Ниссан|Nissan; Киа|Kia; Хендай|Hyundai|Хюндай|Хёндай|Хёндэ|Хендэ; Форд|Ford; Тесла|Tesla; Шкода|Skoda; Мазда|Mazda; Порше|Porsche; Феррари|Ferrari; Шевроле|Chevrolet|Шеви',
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
  { ru: 'Назови *известное аниме*', en: 'Name a *famous anime*', tiers: [
    'Наруто|Naruto; Ван Пис|One Piece; Атака титанов|Attack on Titan|Shingeki no Kyojin; Тетрадь смерти|Death Note; Драгон Болл|Dragon Ball',
    'Магическая битва|Jujutsu Kaisen; Клинок, рассекающий демонов|Demon Slayer|Kimetsu no Yaiba|Клинок; Блич|Bleach; Токийский гуль|Tokyo Ghoul; Моя геройская академия|My Hero Academia; Ванпанчмен|One Punch Man|One-Punch Man; Покемон|Pokemon; Сейлор Мун|Sailor Moon',
    'Стальной алхимик|Fullmetal Alchemist; Хантер х Хантер|Hunter x Hunter; Ковбой Бибоп|Cowboy Bebop; Евангелион|Evangelion|Neon Genesis Evangelion; Человек-бензопила|Chainsaw Man; Семья шпиона|Spy x Family; Сага о Винланде|Vinland Saga; Доктор Стоун|Dr. Stone; Ре:Зеро|Re:Zero; Бездомный бог|Noragami; Волейбол|Haikyuu; Мастера меча онлайн|Sword Art Online|SAO',
    'Твоё имя|Your Name|Kimi no Na wa; Фрирен|Frieren; Код Гиас|Code Geass; Акира|Akira; Синий экзорцист|Blue Exorcist; Тёмный дворецкий|Black Butler; Мононокэ|Mononoke; Паразит|Parasyte; Психопаспорт|Psycho-Pass; Врата Штейна|Steins Gate|Steins;Gate; Моб Психо|Mob Psycho 100; Дороро|Dororo; Госпожа Кагуя|Kaguya-sama; Блю Лок|Blue Lock',
    'Мушиши|Mushishi; Монстр|Monster; Серийные эксперименты Лэйн|Serial Experiments Lain|Lain; Пинг-понг|Ping Pong the Animation; Самурай Чамплу|Samurai Champloo; Легенда о героях Галактики|Legend of the Galactic Heroes; Хеллсинг|Hellsing; Берсерк|Berserk; Девочка, покорившая время|The Girl Who Leapt Through Time; Перфект Блю|Perfect Blue; Удзумаки|Uzumaki; Кайдзю номер восемь|Kaiju No. 8; Данданда|Dandadan; Поднятие уровня в одиночку|Solo Leveling'
  ] },
  { ru: 'Назови *бренд одежды или обуви*', en: 'Name a *clothing or shoe brand*', tiers: [
    'Найк|Nike|Найки; Адидас|Adidas; Пума|Puma; Гуччи|Gucci; Зара|Zara',
    'Рибок|Reebok; Нью Баланс|New Balance|NB; Луи Виттон|Louis Vuitton|LV|Луи Витон; Прада|Prada; Шанель|Chanel; Левайс|Levi\'s|Levis; Конверс|Converse; Ванс|Vans; H&M|HM|Эйч энд Эм; Юникло|Uniqlo',
    'Версаче|Versace; Баленсиага|Balenciaga; Диор|Dior|Christian Dior; Армани|Armani|Giorgio Armani; Томми Хилфигер|Tommy Hilfiger|Томми; Ральф Лорен|Ralph Lauren|Polo Ralph Lauren; Лакост|Lacoste; Кельвин Кляйн|Calvin Klein; Тимберленд|Timberland; Асикс|Asics; Фила|Fila; Under Armour|Андер Армор; Supreme|Суприм; The North Face|Норт Фейс|North Face; Гэп|Gap',
    'Бёрберри|Burberry; Гермес|Hermes|Эрмес; Фенди|Fendi; Дольче Габбана|Dolce & Gabbana|Dolce Gabbana|D&G; Валентино|Valentino; Ив Сен Лоран|Yves Saint Laurent|YSL|Saint Laurent; Хуго Босс|Hugo Boss|Boss; Кархарт|Carhartt; Стоун Айленд|Stone Island; Мончлер|Moncler; Коламбия|Columbia; Кроксы|Crocs; Доктор Мартинс|Dr. Martens|Dr Martens|Мартинсы; Манго|Mango; Бершка|Bershka; Пул энд Бир|Pull&Bear|Pull and Bear',
    'Офф-Вайт|Off-White; Живанши|Givenchy; Бальман|Balmain; Лоро Пьяна|Loro Piana; Мизуно|Mizuno; Саломон|Salomon; Арктерикс|Arc\'teryx|Arcteryx; Патагония|Patagonia; Кензо|Kenzo; Москино|Moschino; Бейп|Bape|A Bathing Ape; Стусси|Stussy; Палас|Palace; Миу Миу|Miu Miu; Селин|Celine; Лоэве|Loewe; Боттега Венета|Bottega Veneta; Рик Оуэнс|Rick Owens; Ди Сквэрд|Dsquared2|Dsquared; Асос|Asos'
  ] },
  { ru: 'Назови *породу кошек*', en: 'Name a *cat breed*', tiers: [
    'Британская|British Shorthair|британец; Сиамская|Siamese; Персидская|Persian|перс; Сфинкс|Sphynx',
    'Мейн-кун|Maine Coon|мейнкун; Шотландская вислоухая|Scottish Fold|шотландец|вислоухая; Бенгальская|Bengal; Русская голубая|Russian Blue; Абиссинская|Abyssinian',
    'Рэгдолл|Ragdoll; Норвежская лесная|Norwegian Forest Cat|норвежская; Сибирская|Siberian; Экзотическая|Exotic Shorthair|экзот; Невская маскарадная|Neva Masquerade; Египетская мау|Egyptian Mau|мау; Бурманская|Burmese; Ориентальная|Oriental',
    'Корниш-рекс|Cornish Rex; Девон-рекс|Devon Rex; Донской сфинкс|Donskoy; Турецкая ангора|Turkish Angora|ангора; Турецкий ван|Turkish Van; Тойгер|Toyger; Саванна|Savannah; Манчкин|Munchkin; Курильский бобтейл|Kurilian Bobtail; Японский бобтейл|Japanese Bobtail; Балинезийская|Balinese; Тонкинская|Tonkinese',
    'Петерболд|Peterbald; Сококе|Sokoke; Чаузи|Chausie; Лаперм|LaPerm; Селкирк-рекс|Selkirk Rex; Сингапурская|Singapura; Корат|Korat; Оцикет|Ocicat; Хайленд-фолд|Highland Fold; Американский кёрл|American Curl|керл; Мэнкс|Manx; Шартрез|Chartreux; Бомбейская|Bombay; Ликой|Lykoi; Эльф|Elf cat; Кимрик|Cymric'
  ] },
  { ru: 'Назови *птицу*', en: 'Name a *bird*', tiers: [
    'Воробей|Sparrow; Голубь|Pigeon|Dove; Ворона|Crow; Орёл|Eagle; Попугай|Parrot; Сова|Owl',
    'Синица|Tit|Titmouse; Ласточка|Swallow; Пингвин|Penguin; Страус|Ostrich; Лебедь|Swan; Утка|Duck; Аист|Stork; Фламинго|Flamingo; Павлин|Peacock|Peafowl; Дятел|Woodpecker; Сорока|Magpie',
    'Снегирь|Bullfinch; Соловей|Nightingale; Кукушка|Cuckoo; Ястреб|Hawk; Сокол|Falcon; Цапля|Heron; Пеликан|Pelican; Колибри|Hummingbird; Тукан|Toucan; Филин|Eagle owl; Чайка|Gull|Seagull; Грач|Rook; Журавль|Crane; Глухарь|Capercaillie; Скворец|Starling; Индюк|Turkey',
    'Альбатрос|Albatross; Кондор|Condor; Казуар|Cassowary; Эму|Emu; Киви|Kiwi; Зимородок|Kingfisher; Иволга|Oriole; Свиристель|Waxwing; Щегол|Goldfinch; Удод|Hoopoe; Тетерев|Black grouse; Зяблик|Chaffinch; Кеклик|Chukar; Какаду|Cockatoo; Ара|Macaw; Беркут|Golden eagle; Гриф|Vulture; Ибис|Ibis; Буревестник|Petrel',
    'Секретарь|Secretary bird; Птица-носорог|Hornbill; Китоглав|Shoebill; Олуша|Booby; Тупик|Puffin; Кайра|Murre|Guillemot; Гоацин|Hoatzin; Квезаль|Quetzal|Кетцаль; Нанду|Rhea; Какапо|Kakapo; Лирохвост|Lyrebird; Райская птица|Bird of paradise; Козодой|Nightjar; Пищуха|Treecreeper; Оляпка|Dipper; Зарянка|Robin|Малиновка; Чибис|Lapwing; Вальдшнеп|Woodcock; Фрегат|Frigatebird'
  ] },
  { ru: 'Назови *динозавра*', en: 'Name a *dinosaur*', tiers: [
    'Тираннозавр|Tyrannosaurus|T-Rex|Ти-рекс|тирекс; Велоцираптор|Velociraptor|раптор; Трицератопс|Triceratops',
    'Стегозавр|Stegosaurus; Брахиозавр|Brachiosaurus; Диплодок|Diplodocus; Птеродактиль|Pterodactyl|Pterodactylus; Спинозавр|Spinosaurus; Анкилозавр|Ankylosaurus',
    'Бронтозавр|Brontosaurus; Аллозавр|Allosaurus; Паразавролоф|Parasaurolophus; Игуанодон|Iguanodon; Дилофозавр|Dilophosaurus; Птеранодон|Pteranodon; Карнотавр|Carnotaurus; Пахицефалозавр|Pachycephalosaurus; Археоптерикс|Archaeopteryx',
    'Гигантозавр|Giganotosaurus; Аргентинозавр|Argentinosaurus; Компсогнат|Compsognathus; Овираптор|Oviraptor; Галлимим|Gallimimus; Протоцератопс|Protoceratops; Теризинозавр|Therizinosaurus; Барионикс|Baryonyx; Дейноних|Deinonychus; Майазавра|Maiasaura; Ихтиозавр|Ichthyosaurus; Плезиозавр|Plesiosaurus; Мозазавр|Mosasaurus; Кетцалькоатль|Quetzalcoatlus',
    'Микрораптор|Microraptor; Цератозавр|Ceratosaurus; Стиракозавр|Styracosaurus; Амаргазавр|Amargasaurus; Кархародонтозавр|Carcharodontosaurus; Эдмонтозавр|Edmontosaurus; Трудон|Troodon; Зауропелта|Sauropelta; Кентрозавр|Kentrosaurus; Дракорекс|Dracorex; Утараптор|Utahraptor; Альбертозавр|Albertosaurus; Тарбозавр|Tarbosaurus; Ютираннус|Yutyrannus; Пситтакозавр|Psittacosaurus; Ламбеозавр|Lambeosaurus; Маменчизавр|Mamenchisaurus'
  ] },
  { ru: 'Назови *покемона*', en: 'Name a *Pokémon*', tiers: [
    'Пикачу|Pikachu; Чармандер|Charmander; Бульбазавр|Bulbasaur; Сквиртл|Squirtle; Иви|Eevee',
    'Чаризард|Charizard; Мьюту|Mewtwo; Мью|Mew; Снорлакс|Snorlax; Джиглипуф|Jigglypuff; Психак|Psyduck; Генгар|Gengar; Мэджикарп|Magikarp; Гиарадос|Gyarados; Мяут|Meowth; Лукарио|Lucario',
    'Бласстойз|Blastoise; Венузавр|Venusaur; Райчу|Raichu; Онникс|Onix; Драгонайт|Dragonite; Ваппорион|Vaporeon|Вапореон; Джолтеон|Jolteon; Флареон|Flareon; Умбреон|Umbreon; Эспеон|Espeon; Сильвеон|Sylveon; Гренинджа|Greninja; Слоупок|Slowpoke; Тогепи|Togepi; Мачоп|Machop; Абра|Abra; Кадабра|Kadabra; Алаказам|Alakazam',
    'Лугия|Lugia; Хо-Ох|Ho-Oh; Рейкваза|Rayquaza; Гардевуар|Gardevoir; Тотодайл|Totodile; Чикорита|Chikorita; Синдаквил|Cyndaquil; Мимикью|Mimikyu; Ротом|Rotom; Дитто|Ditto; Волторб|Voltorb; Зубат|Zubat; Геодуд|Geodude; Вульпикс|Vulpix; Найнтейлз|Ninetales; Арканайн|Arcanine; Лапрас|Lapras; Сайтер|Scyther|Скайтер; Марилл|Marill; Воббаффет|Wobbuffet',
    'Гуззлорд|Guzzlord; Кюрем|Kyurem; Арцеус|Arceus; Гиратина|Giratina; Даркрай|Darkrai; Джирачи|Jirachi; Селеби|Celebi; Шеймин|Shaymin; Зераора|Zeraora; Мелметал|Melmetal; Корвикнайт|Corviknight; Дрейпульт|Dragapult; Кобальон|Cobalion; Виктини|Victini; Мелоэтта|Meloetta; Гудра|Goodra; Аэгислэш|Aegislash; Хунпа|Hoopa; Магиана|Magearna; Спиритомб|Spiritomb'
  ] },
  { ru: 'Назови *злодея из комиксов Marvel или DC*', en: 'Name a *Marvel or DC villain*', tiers: [
    'Джокер|Joker; Танос|Thanos; Локи|Loki; Веном|Venom',
    'Альтрон|Ultron; Магнето|Magneto; Харли Квинн|Harley Quinn; Зелёный гоблин|Green Goblin; Доктор Осьминог|Doctor Octopus|Док Ок; Лекс Лютор|Lex Luthor; Бэйн|Bane; Пингвин|Penguin',
    'Красный Череп|Red Skull; Карнаж|Carnage; Мистерио|Mysterio; Доктор Дум|Doctor Doom|Дум; Галактус|Galactus; Женщина-кошка|Catwoman; Загадочник|Riddler; Дарксайд|Darkseid; Двуликий|Two-Face; Ядовитый плющ|Poison Ivy; Хела|Hela; Кингпин|Kingpin',
    'Песочный человек|Sandman; Электро|Electro; Носорог|Rhino; Стервятник|Vulture; Ящер|Lizard; Крейвен|Kraven; Пугало|Scarecrow; Брейниак|Brainiac; Дэдшот|Deadshot; Мистер Фриз|Mr. Freeze|Mr Freeze; Ра’с аль Гул|Ra\'s al Ghul|Рас аль Гул; Апокалипсис|Apocalypse; Мефисто|Mephisto; Таскмастер|Taskmaster; Меченый|Bullseye|Буллсай',
    'Канг|Kang; Мордо|Mordo|Baron Mordo; Дормамму|Dormammu; Гродд|Gorilla Grodd|Гродд; Синестро|Sinestro; Зум|Zoom; Обратный Флэш|Reverse-Flash|Reverse Flash; Черный Адам|Black Adam; Детстроук|Deathstroke; Киллер Крок|Killer Croc; Шокер|Shocker; Скорпион|Scorpion; Абсорбирующий человек|Absorbing Man; Модок|MODOK; Высший Эволюционер|High Evolutionary; Мистер Синистер|Mister Sinister; Кулл Обсидиан|Cull Obsidian; Эбони Мо|Ebony Maw'
  ] },
  { ru: 'Назови *сорт сыра*', en: 'Name a *cheese*', tiers: [
    'Моцарелла|Mozzarella; Пармезан|Parmesan; Чеддер|Cheddar; Гауда|Gouda',
    'Фета|Feta; Маасдам|Maasdam; Брынза|Brynza; Российский|Russian cheese; Камамбер|Camembert; Бри|Brie; Сулугуни|Suluguni; Рикотта|Ricotta; Маскарпоне|Mascarpone',
    'Дор блю|Dor Blue; Горгонзола|Gorgonzola; Эмменталь|Emmental; Эдам|Edam; Филадельфия|Philadelphia|сливочный; Адыгейский|Adyghe; Голландский|Dutch cheese; Халуми|Halloumi; Чечил|Chechil|косичка; Тильзитер|Tilsiter',
    'Рокфор|Roquefort; Грюйер|Gruyere; Пекорино|Pecorino; Бурата|Burrata|Буррата; Манчего|Manchego; Стилтон|Stilton; Грана Падано|Grana Padano; Гойя|Goya; Монтерей Джек|Monterey Jack; Проволоне|Provolone; Ламбер|Lambert; Раклет|Raclette; Эсром|Esrom',
    'Эпуас|Epoisses; Конте|Comte; Реблошон|Reblochon; Таледжо|Taleggio; Валансе|Valencay; Тет де Муан|Tete de Moine; Аппенцеллер|Appenzeller; Лимбургер|Limburger; Мюнстер|Munster; Касу марцу|Casu marzu; Кабралес|Cabrales; Мимолет|Mimolette; Шаурс|Chaource; Котиха|Cotija; Панир|Paneer'
  ] },
  { ru: 'Назови *шоколадку или конфеты (бренд)*', en: 'Name a *candy or chocolate brand*', tiers: [
    'Сникерс|Snickers; Киткат|KitKat|Kit Kat; Милка|Milka; Марс|Mars; Твикс|Twix',
    'Баунти|Bounty; Киндер|Kinder|Kinder Surprise|Киндер сюрприз; Чупа-чупс|Chupa Chups|чупа чупс; М&Мс|M&M\'s|MMs|эмендемс; Скиттлс|Skittles; Ментос|Mentos; Нутелла|Nutella; Аленка|Alenka|Алёнка; Рафаэлло|Raffaello',
    'Тоблерон|Toblerone; Риттер Спорт|Ritter Sport|риттер; Ферреро Роше|Ferrero Rocher|Ферреро; Мерси|Merci; Хершис|Hershey\'s|Hershey; Линдт|Lindt; Альпен Гольд|Alpen Gold; Харибо|Haribo; Орбит|Orbit; Дирол|Dirol; Picnic|Пикник; Несквик|Nesquik; Бабаевский|Babaevsky; Красный Октябрь|Krasny Oktyabr',
    'Тик Так|Tic Tac; Рошен|Roshen; Коркунов|Korkunov; Мишка на Севере|Mishka na Severe; Белочка|Belochka; Птичье молоко|Ptichye Moloko; Бон Пари|Bonpari|Bon Pari; Фрутелла|Fruittella|Фруттелла; Мамба|Mamba; Россия щедрая душа|Rossiya; Вдохновение|Vdokhnovenie; Гирарделли|Ghirardelli; Кэдбери|Cadbury',
    'Риз|Reese\'s|Reeses; Батерфингер|Butterfinger; Годива|Godiva; Леонидас|Leonidas; Ниппон|Nippon; Роло|Rolo; Вертерс|Werther\'s|Werthers; Тоффифи|Toffifee; Дайм|Daim; Покки|Pocky; Хи-Чу|Hi-Chew|Хай-чу; Бэби Рут|Baby Ruth; Мон шери|Mon Cheri'
  ] },
  { ru: 'Назови *драгоценный или полудрагоценный камень*', en: 'Name a *gemstone*', tiers: [
    'Алмаз|Diamond|бриллиант; Рубин|Ruby; Изумруд|Emerald; Сапфир|Sapphire',
    'Аметист|Amethyst; Жемчуг|Pearl; Топаз|Topaz; Янтарь|Amber; Гранат|Garnet; Бирюза|Turquoise; Опал|Opal',
    'Аквамарин|Aquamarine; Нефрит|Jade|Nephrite; Малахит|Malachite; Агат|Agate; Турмалин|Tourmaline; Хрусталь|Rock crystal|Горный хрусталь; Лазурит|Lapis lazuli|ляпис-лазурь; Яшма|Jasper; Оникс|Onyx; Цитрин|Citrine; Кварц|Quartz',
    'Александрит|Alexandrite; Танзанит|Tanzanite; Шпинель|Spinel; Перидот|Peridot|Хризолит|Chrysolite; Морганит|Morganite; Лунный камень|Moonstone; Гелиотроп|Bloodstone; Сердолик|Carnelian; Обсидиан|Obsidian; Чароит|Charoite; Родонит|Rhodonite; Тигровый глаз|Tiger\'s eye|Tigers eye; Хризопраз|Chrysoprase; Циркон|Zircon; Берилл|Beryl',
    'Пайнит|Painite; Бенитоит|Benitoite; Демантоид|Demantoid; Паранба|Paraiba|Параиба; Таафеит|Taaffeite; Красный берилл|Red beryl|Биксбит|Bixbite; Грандидьерит|Grandidierite; Мусгравит|Musgravite; Джеремеевит|Jeremejevite; Кунцит|Kunzite; Лабрадорит|Labradorite; Аммолит|Ammolite; Ларимар|Larimar; Сугилит|Sugilite; Иолит|Iolite|Кордиерит; Хризоберилл|Chrysoberyl'
  ] },
  { ru: 'Назови *дерево*', en: 'Name a *tree*', tiers: [
    'Берёза|Birch; Дуб|Oak; Ель|Spruce|ёлка|елка; Сосна|Pine; Клён|Maple',
    'Липа|Linden|Lime tree; Тополь|Poplar; Ива|Willow; Осина|Aspen; Пальма|Palm; Каштан|Chestnut; Рябина|Rowan; Яблоня|Apple tree; Вишня|Cherry tree; Сакура|Sakura|Japanese cherry',
    'Кедр|Cedar; Пихта|Fir; Лиственница|Larch; Ясень|Ash; Вяз|Elm; Ольха|Alder; Бук|Beech; Граб|Hornbeam; Баобаб|Baobab; Секвойя|Sequoia; Эвкалипт|Eucalyptus; Кипарис|Cypress; Черёмуха|Bird cherry; Акация|Acacia',
    'Платан|Plane tree|Sycamore; Магнолия|Magnolia; Можжевельник|Juniper; Тис|Yew; Гинкго|Ginkgo; Бамбук|Bamboo; Самшит|Boxwood; Орех|Walnut; Олива|Olive|Маслина; Мангровое дерево|Mangrove; Сандал|Sandalwood; Рододендрон|Rhododendron; Туя|Thuja; Ирга|Serviceberry; Боярышник|Hawthorn',
    'Драцена|Dragon tree|Драконово дерево; Кебрачо|Quebracho; Махагони|Mahogany|Красное дерево; Тиковое дерево|Teak|Тик; Эбеновое дерево|Ebony; Бальса|Balsa; Араукария|Araucaria; Мелалеука|Melaleuca|Чайное дерево; Хлебное дерево|Breadfruit; Джакаранда|Jacaranda; Секвойядендрон|Giant sequoia; Пробковый дуб|Cork oak; Гледичия|Honey locust; Катальпа|Catalpa; Айлант|Ailanthus; Сумах|Sumac; Бакаут|Lignum vitae'
  ] },
  { ru: 'Назови *вид пасты*', en: 'Name a *pasta shape*', tiers: [
    'Спагетти|Spaghetti; Макароны|Macaroni; Лазанья|Lasagna|Lasagne',
    'Пенне|Penne; Фузилли|Fusilli|спиральки; Фарфалле|Farfalle|бантики; Равиоли|Ravioli; Феттучини|Fettuccine|Феттуччине; Тальятелле|Tagliatelle; Ракушки|Conchiglie|Shells',
    'Ригатони|Rigatoni; Каннеллони|Cannelloni; Тортеллини|Tortellini; Лингвини|Linguine; Вермишель|Vermicelli; Ньокки|Gnocchi; Букатини|Bucatini; Паппарделле|Pappardelle; Орзо|Orzo|Ризони|Risoni',
    'Орекьетте|Orecchiette; Капеллини|Capellini; Ротини|Rotini; Джемелли|Gemelli; Каватаппи|Cavatappi; Дитали|Ditalini|Диталини; Кампанелле|Campanelle; Тортеллони|Tortelloni; Мафальде|Mafalde|Mafaldine; Стеллине|Stelline|Звёздочки',
    'Казаречче|Casarecce; Страцоцапрети|Strozzapreti; Трофье|Trofie; Пачери|Paccheri; Радиаторе|Radiatori; Тротоле|Trottole; Мальтальяти|Maltagliati; Анелли|Anelli; Агнолотти|Agnolotti; Кавателли|Cavatelli; Пичи|Pici; Лумакони|Lumaconi; Фрегола|Fregola; Корцетти|Corzetti; Бузиате|Busiate'
  ] },
  { ru: 'Назови *авиакомпанию*', en: 'Name an *airline*', tiers: [
    'Аэрофлот|Aeroflot; Эмирейтс|Emirates; S7|С7|Сибирь; Победа|Pobeda',
    'Turkish Airlines|Туркиш|Турецкие авиалинии; Lufthansa|Люфтганза|Люфтганза; Qatar Airways|Катар|Qatar; Ryanair|Райанэйр; Уральские авиалинии|Ural Airlines|Уральские; Россия|Rossiya; Utair|Ютэйр|ЮТэйр; Air France|Эйр Франс',
    'British Airways|Бритиш Эйрвейз; Etihad|Этихад; KLM|КЛМ; Delta|Дельта; American Airlines|Американ; United|Юнайтед; EasyJet|Изиджет|Easyjet; Wizz Air|Визз|Wizz; Pegasus|Пегасус; FlyDubai|Флай Дубай|flydubai; Азур Эйр|Azur Air; Nordwind|Нордвинд; Red Wings|Ред Вингс',
    'Singapore Airlines|Сингапурские; Cathay Pacific|Катэй Пасифик; Japan Airlines|JAL; ANA|All Nippon; Korean Air|Кореан Эйр; Air China|Эйр Чайна; China Southern|Чайна Саутерн; Qantas|Кантас; Air Canada|Эйр Канада; Iberia|Иберия; Finnair|Финнэйр; SAS|Скандинавские; Swiss|Swiss International; Air Astana|Эйр Астана; Uzbekistan Airways|Узбекские; Southwest|Саутвест; JetBlue|Джетблю',
    'Aer Lingus|Аэр Лингус; TAP|TAP Air Portugal; LOT|ЛОТ; Avianca|Авианка; LATAM|Латам; Ethiopian|Эфиопские; EgyptAir|Египетские; Royal Jordanian|Роял Джорданиан; Garuda|Гаруда; Thai Airways|Тайские; Vietnam Airlines|Вьетнамские; EVA Air|Эва Эйр; Air New Zealand|Эйр Нью Зиланд; Icelandair|Исландские; Aegean|Эгейские; airBaltic|Эйр Балтик; Air Serbia|Эйр Сербия; Cebu Pacific|Себу; IndiGo|Индиго'
  ] },
  { ru: 'Назови *игровую приставку или консоль*', en: 'Name a *game console*', tiers: [
    'PlayStation|Плейстейшн|Пс|PS|Сонька; Xbox|Иксбокс; Nintendo Switch|Свитч|Switch|Нинтендо Свитч',
    'PlayStation 5|PS5|Пс5; PlayStation 4|PS4|Пс4; Денди|Dendy; Game Boy|Геймбой; Sega Mega Drive|Сега|Sega Genesis|Mega Drive; Steam Deck|Стим Дек; Xbox 360|Иксбокс 360; Nintendo DS|DS|ДС',
    'PSP|ПСП|PlayStation Portable; Nintendo Wii|Wii|Вии; Nintendo 64|N64; PlayStation 2|PS2|Пс2; PlayStation 3|PS3|Пс3; Xbox One|Иксбокс Ван; Xbox Series X|Series X; Nintendo 3DS|3DS; NES|Famicom|Фамиком; SNES|Super Nintendo|Супер Нинтендо',
    'GameCube|Геймкуб; Wii U|Вии Ю; PS Vita|Вита|PlayStation Vita; Game Boy Advance|GBA; Sega Dreamcast|Дримкаст|Dreamcast; Sega Saturn|Сатурн; Atari 2600|Атари|Atari; Neo Geo|Нео Гео; ZX Spectrum|Спектрум; Сюбор|Subor; Ну, погоди!|Электроника|Nu pogodi; Тамагочи|Tamagotchi; Ouya|Оуя; Nintendo Switch Lite|Switch Lite',
    'Virtual Boy|Виртуал Бой; 3DO|Panasonic 3DO; Atari Jaguar|Ягуар; Sega Game Gear|Game Gear|Гейм Гир; Sega Master System|Master System; TurboGrafx-16|PC Engine; Nokia N-Gage|N-Gage|Энгейдж; WonderSwan|Вандерсвон; Philips CD-i|CD-i; Magnavox Odyssey|Odyssey|Одиссей; ColecoVision|Колековижн; Intellivision|Интелливижн; Vectrex|Вектрекс; Playdate|Плейдейт; Ayaneo|Аянео; ROG Ally|Asus ROG Ally; Lenovo Legion Go|Legion Go'
  ] },
  { ru: 'Назови *насекомое*', en: 'Name an *insect*', tiers: [
    'Муха|Fly; Комар|Mosquito; Пчела|Bee; Бабочка|Butterfly; Муравей|Ant',
    'Таракан|Cockroach; Божья коровка|Ladybug|Ladybird; Стрекоза|Dragonfly; Кузнечик|Grasshopper; Оса|Wasp; Жук|Beetle; Шмель|Bumblebee; Блоха|Flea; Моль|Moth|Мотылёк',
    'Саранча|Locust; Сверчок|Cricket; Богомол|Mantis|Praying mantis; Шершень|Hornet; Майский жук|Cockchafer|May bug; Светлячок|Firefly; Термит|Termite; Клоп|Bug|Bedbug; Вошь|Louse; Тля|Aphid; Слепень|Horsefly; Цикада|Cicada; Жук-олень|Stag beetle',
    'Палочник|Stick insect; Медведка|Mole cricket; Уховёртка|Earwig; Скарабей|Scarab; Колорадский жук|Colorado beetle; Короед|Bark beetle; Златка|Jewel beetle; Жук-носорог|Rhinoceros beetle; Овод|Botfly; Мокрец|Midge; Жужелица|Ground beetle; Шелкопряд|Silkworm|Silk moth; Павлиний глаз|Peacock butterfly; Махаон|Swallowtail; Капустница|Cabbage white',
    'Голиаф|Goliath beetle; Ктырь|Robber fly; Муравьиный лев|Antlion; Златоглазка|Lacewing; Веснянка|Stonefly; Подёнка|Mayfly; Ручейник|Caddisfly; Пилильщик|Sawfly; Наездник|Ichneumon|Ichneumon wasp; Долгоносик|Weevil; Бронзовка|Rose chafer; Плавунец|Diving beetle; Водомерка|Water strider; Скорпионница|Scorpionfly; Жук-геркулес|Hercules beetle; Морфо|Morpho; Мадагаскарский таракан|Madagascar hissing cockroach'
  ] },
  { ru: 'Назови *специю или приправу*', en: 'Name a *spice or seasoning*', tiers: [
    'Соль|Salt; Перец|Pepper|чёрный перец; Корица|Cinnamon; Паприка|Paprika',
    'Куркума|Turmeric; Имбирь|Ginger; Карри|Curry; Чеснок|Garlic; Лавровый лист|Bay leaf|лаврушка; Ваниль|Vanilla; Укроп|Dill; Петрушка|Parsley; Базилик|Basil; Гвоздика|Clove',
    'Мускатный орех|Nutmeg; Кардамон|Cardamom; Орегано|Oregano; Розмарин|Rosemary; Тимьян|Thyme|Чабрец; Зира|Cumin|Кумин; Кориандр|Coriander|Кинза|Cilantro; Хмели-сунели|Khmeli suneli; Чили|Chili; Горчица|Mustard; Аджика|Adjika; Шафран|Saffron',
    'Бадьян|Star anise|Анис звездчатый; Анис|Anise; Фенхель|Fennel; Майоран|Marjoram; Шалфей|Sage; Эстрагон|Tarragon|Тархун; Пажитник|Fenugreek|Шамбала; Сумах|Sumac; Кайенский перец|Cayenne; Душистый перец|Allspice; Гарам масала|Garam masala; Васаби|Wasabi; Мята|Mint',
    'Асафетида|Asafoetida; Заатар|Za\'atar|Zaatar; Бербере|Berbere; Рас-эль-ханут|Ras el hanout; Сычуаньский перец|Sichuan pepper; Калинджи|Nigella|Черный тмин; Галангал|Galangal; Амчур|Amchur; Махлеб|Mahleb; Мелегета|Grains of paradise; Аннато|Annatto; Шичими|Shichimi; Фурикакэ|Furikake; Харисса|Harissa; Лемонграсс|Lemongrass|Лимонная трава; Уцхо-сунели|Utskho suneli'
  ] },
  { ru: 'Назови *язык программирования*', en: 'Name a *programming language*', tiers: [
    'Python|Питон|Пайтон; JavaScript|Джаваскрипт|JS; Java|Джава; C++|Си плюс плюс|cpp',
    'C#|Си шарп|C sharp; C|Си; PHP|ПХП; Go|Golang|Го; Swift|Свифт; Kotlin|Котлин; TypeScript|Тайпскрипт|TS; Ruby|Руби; SQL|Эскьюэль',
    'Rust|Раст; Lua|Луа; Pascal|Паскаль; Delphi|Делфи; Assembler|Ассемблер|Assembly; Scala|Скала; R|Эр; Dart|Дарт; Perl|Перл; Bash|Баш; Visual Basic|VB|Вижуал Бейсик; Objective-C|Обджектив си',
    'Haskell|Хаскелл; Fortran|Фортран; Cobol|Кобол; Lisp|Лисп; MATLAB|Матлаб; Julia|Джулия; Elixir|Эликсир; Erlang|Эрланг; Clojure|Кложур; F#|Эф шарп; Groovy|Груви; Zig|Зиг; Basic|Бейсик; Prolog|Пролог; 1С|1C; Solidity|Солидити',
    'OCaml|Окамл; Smalltalk|Смолток; Ada|Ада; Brainfuck|Брейнфак; Scheme|Схема; Racket|Ракет; Nim|Ним; Crystal|Кристал; Haxe|Хакс; Elm|Элм; APL|АПЛ; Forth|Форт; Tcl|Тикль; Algol|Алгол; Simula|Симула; Modula-2|Модула; Mojo|Моджо; Odin|Один; Carbon|Карбон'
  ] },
  { ru: 'Назови *технологическую компанию*', en: 'Name a *tech company*', tiers: [
    'Apple|Эпл|Эппл; Google|Гугл; Microsoft|Майкрософт; Samsung|Самсунг; Яндекс|Yandex',
    'Amazon|Амазон; Meta|Мета|Facebook|Фейсбук; Tesla|Тесла; Sony|Сони; Intel|Интел; Nvidia|Нвидиа|Энвидиа; Huawei|Хуавей; Xiaomi|Сяоми|Ксиаоми; Netflix|Нетфликс; Сбер|Sber|Сбербанк',
    'IBM|Ай би эм; AMD|АМД; OpenAI|Опен эй ай; Adobe|Адоби; Oracle|Оракл; Lenovo|Леново; Dell|Делл; HP|Хьюлетт-Паккард|Hewlett-Packard; Asus|Асус; Acer|Асер; Cisco|Циско; Tencent|Тенсент; Alibaba|Алибаба; ByteDance|Байтданс; Касперский|Kaspersky; VK|ВКонтакте|Вконтакте',
    'Qualcomm|Квалкомм; TSMC|ТСМК; ASML|АСМЛ; Spotify|Спотифай; Uber|Убер; Airbnb|Эйрбиэнби; PayPal|Пейпал; Salesforce|Сейлсфорс; SAP|САП; Logitech|Логитек; Razer|Рейзер; Valve|Вальв; Epic Games|Эпик; Anthropic|Антропик; Ozon|Озон; Wildberries|Вайлдберриз|ВБ; Avito|Авито',
    'Palantir|Палантир; Arm|ARM|Арм; Broadcom|Бродком; MediaTek|Медиатек; Foxconn|Фоксконн; Snowflake|Сноуфлейк; Atlassian|Атлассиан; Shopify|Шопифай; Twilio|Твилио; Cloudflare|Клаудфлер; Dropbox|Дропбокс; Figma|Фигма; Notion|Ноушн; Stripe|Страйп; JetBrains|Джетбрейнс; Kaspi|Каспи; Mistral|Мистраль; DeepMind|Дипмайнд; Rakuten|Ракутен; Naver|Навер'
  ] },
];
