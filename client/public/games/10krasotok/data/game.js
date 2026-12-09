export const GAME = {
  id: 'mirror-case-011',
  title: '10 красоток',
  subtitle: 'Дело об одиннадцатой',
  saveKey: 'dramtezi.mirror.10krasotok.v1',
  version: 1,
};

export const CHARACTERS = [
  { id: 'c01', initials: 'СО', name: 'София Орлова', role: 'Основательница wellness-империи', portrait: 'assets/images/characters/sofia-orlova.webp', public: 'Холодная, точная, безупречно собранная. Утверждает, что старая трагедия не имеет отношения к юбилею.' },
  { id: 'c02', initials: 'ВЛ', name: 'Виктория Ланская', role: 'Телеведущая', portrait: 'assets/images/characters/viktoria-lanskaya.webp', public: 'Первая превратила кампанию в карьеру. Перед встречей хотела поговорить с Натальей наедине.' },
  { id: 'c03', initials: 'КВ', name: 'Кира Вольская', role: 'Фотограф', portrait: 'assets/images/characters/kira-volskaya.webp', public: 'Предпочитает оставаться за камерой. Хранит архив лучше, чем воспоминания.' },
  { id: 'c04', initials: 'АР', name: 'Алиса Рейн', role: 'Актриса', portrait: 'assets/images/characters/alisa-rein.webp', public: 'Помнит голоса и интонации. Не любит, когда её спрашивают, что она слышала той ночью.' },
  { id: 'c05', initials: 'МЛ', name: 'Марина Лебедева', role: 'Врач-косметолог', portrait: 'assets/images/characters/marina-lebedeva.webp', public: 'Отвечала за здоровье участниц. Считает старые протоколы закрытым делом.' },
  { id: 'c06', initials: 'ЕГ', name: 'Ева Грант', role: 'Певица', portrait: 'assets/images/characters/eva-grant.webp', public: 'Никогда не скрывала, что в молодости брала чужое. Скрывает — зачем.' },
  { id: 'c07', initials: 'ЛР', name: 'Лидия Романова', role: 'Продюсер', portrait: 'assets/images/characters/lidia-romanova.webp', public: 'Держала проект вместе договорами, штрафами и правильными формулировками.' },
  { id: 'c08', initials: 'ЯС', name: 'Яна Север', role: 'Дизайнер', portrait: 'assets/images/characters/yana-sever.webp', public: 'Получила контракт Ники. Слишком очевидный мотив, который не совпадает со временем.' },
  { id: 'c09', initials: 'ИМ', name: 'Инга Мирская', role: 'Инфлюенсер', portrait: 'assets/images/characters/inga-mirskaya.webp', public: 'Привыкла управлять вниманием аудитории. Даже когда аудитория состоит из девяти напуганных женщин.' },
  { id: 'c10', initials: 'ДЛ', name: 'Дарья Левина', role: 'Благотворитель', portrait: 'assets/images/characters/daria-levina.webp', public: 'Десять лет назад пыталась рассказать правду. Потом отступила.' },
];

export const KEY_FIGURES = [
  { id: 'nika', initials: 'НБ', name: 'Ника Белова', role: 'Одиннадцатая участница', portrait: 'assets/images/characters/nika-belova.webp', public: 'Её лицо вырезали из официальной истории кампании. Архивные материалы постепенно возвращают Нике имя и точный маршрут той ночи.', status: 'архив · 10 лет назад' },
  { id: 'natalia', initials: 'НТ', name: 'Наталья Белова', role: 'Режиссёр-документалист', portrait: 'assets/images/characters/natalia-belova.webp', public: 'Сестра Ники и автор автономной системы зеркал. Собрала признания, таймкоды и материалы, которые участницы предпочли забыть.', status: 'организатор встречи' },
  { id: 'zorin', initials: 'АЗ', name: 'Антон Зорин', role: 'Частный детектив', portrait: 'assets/images/characters/anton-zorin.webp', public: 'Приглашён в отель как независимый наблюдатель. Ведёт расследование, отделяя работу зеркал от действий преступника.', status: 'следователь' },
];

export const LOCATIONS = {
  hall: 'Центральный зал', restaurant: 'Ресторан', dressing: 'Гримёрная', spa: 'SPA и бассейн',
  studio: 'Фотостудия', rooms: 'Номера участниц', server: 'Серверная', darkroom: 'Старый фотолабораторный корпус',
  corridor: 'Служебные коридоры', platform: 'Стеклянная площадка',
};

export const CHAPTERS = [
  { id: 1, time: '19:00', title: 'Возвращение', image: 'assets/images/va01-group-eleven.webp', summary: 'Десять женщин входят в зал. Организатора нет. Старый кадр ждёт первого внимательного взгляда.', requirements: ['e00','e01','e02','d01'] },
  { id: 2, time: '21:00', title: 'Вас было одиннадцать', image: 'assets/images/va02-eva-phone.webp', summary: 'Первое зеркало раскрывает ложь Виктории. В архиве есть время, которое она пыталась стереть из показаний.', requirements: ['e03','d02'] },
  { id: 3, time: '21:25', title: 'Первая жертва', image: 'assets/images/scenes/viktoria-studio.webp', summary: 'Виктория мертва в фотостудии. Улика на её одежде слишком красива, чтобы выглядеть опасной.', requirements: ['e04','e05','e06'] },
  { id: 4, time: '22:30', title: 'Автомат', image: 'assets/images/scenes/natalia-server.webp', summary: 'Наталью находят без сознания, но зеркала продолжают работать. Значит, система и преступник — не одно и то же.', requirements: ['e07','e08','d03'] },
  { id: 5, time: '23:30', title: 'Чужая игра', image: 'assets/images/scenes/inga-spa.webp', summary: 'Крик из SPA. Нападение кажется новым звеном — пока медицинские детали не складываются в другую версию.', requirements: ['e09','d04'] },
  { id: 6, time: '00:40', title: 'Красный свет', image: 'assets/images/va03-last-corridor.webp', summary: 'Кира исчезает. В старом корпусе проявляется негатив, где пустой коридор перестаёт быть пустым.', requirements: ['e10','e11','e12','d05'] },
  { id: 7, time: '01:30', title: 'Вторая смерть', image: 'assets/images/scenes/red-darkroom.webp', summary: 'Киру находят в фотолаборатории. Серебристый след связывает две современные сцены, а отражение показывает маршрут.', requirements: ['e13','e14','d07'] },
  { id: 8, time: '02:30', title: 'Пустое зеркало', image: 'assets/images/scenes/empty-mirror.webp', summary: 'Один архивный пакет исчез до запуска системы. Удаление — мотив вмешаться, но ещё не доказательство убийства.', requirements: ['e15','e16','d08'] },
  { id: 9, time: '03:00', title: 'Одиннадцатая ночь', image: 'assets/images/va03-last-corridor.webp', summary: 'Пора восстановить ночь Ники. Сначала порядок событий. Затем — человек, шедший следом.', requirements: ['timelinePast','d06'] },
  { id: 10, time: '03:25', title: 'Два плана', image: 'assets/images/va02-eva-phone.webp', summary: 'Зеркала публиковали архив. Инга разыграла нападение. Кто-то другой убивал конкретных свидетелей.', requirements: ['e17','d09','d10'] },
  { id: 11, time: '04:10', title: 'Подброшенная правда', image: 'assets/images/va04-service-door.webp', summary: 'Телефон Ники появляется там, где должен указывать на Еву. Но цепочка хранения упрямее красивой версии.', requirements: ['e18','d11'] },
  { id: 12, time: '05:40', title: 'Одиннадцатая', image: 'assets/images/va05-platform.webp', summary: 'Рассвет на стеклянной площадке. Соберите сегодняшнюю ночь, отделите старую трагедию от новых решений и предъявите цепочку.', requirements: ['timelinePresent','d12'] },
];

export const ENDINGS = {
  perfect: { title: 'Полная истина', rank: 'Золотое зеркало', text: 'Вы разделили все планы, восстановили обе ночи и вернули Нику в историю — без единого ложного обвинения.' },
  true: { title: 'Одиннадцатая', rank: 'Следователь', text: 'Современные убийства раскрыты, а имя Ники возвращено. Некоторые тайны остались в темноте, но главное доказано.' },
  oldOnly: { title: 'Старая ночь', rank: 'Архивист', text: 'Вы доказали, что случилось с Никой, но не защитили обвинение по современным убийствам.' },
  eva: { title: 'Чужой телефон', rank: 'Ложный след', text: 'Подброшенный телефон оказался убедительнее цепочки хранения. Настоящий план остался за отражением.' },
  natalia: { title: 'Автор зеркал', rank: 'Смешанные планы', text: 'Вы приняли систему разоблачений за систему убийств. Автор архива понесла вину за чужие преступления.' },
  inga: { title: 'Спектакль', rank: 'Поспешный вывод', text: 'Инсценировка оказалась громче фактов. Одно ложное нападение заслонило два настоящих убийства.' },
  ten: { title: 'Десять', rank: 'Незакрытое дело', text: 'В официальной истории снова осталось десять женщин. Одиннадцатая исчезла во второй раз.' },
  newOnly: { title: 'Сегодняшняя ночь', rank: 'Оперативник', text: 'Вы остановили убийцу сегодня, но не восстановили моральную правду старого дела.' },
};
