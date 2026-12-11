// Дані гри: мови, мотоцикли, тюнінг, збереження.
(function () {
  const L = {
    ua: {
      title: 'НІЧНИЙ СТАНТ', sub: 'козли по нічному місту',
      play: 'ГРА', garage: 'ГАРАЖ', settings: 'НАЛАШТУВАННЯ',
      back: 'Назад', buy: 'Купити', equip: 'Поставити', equipped: 'Стоїть', owned: 'Куплено', select: 'Вибрати', selected: 'Вибрано',
      bikes: 'Мотоцикли', engine: 'Двигун', chassis: 'Ходова', look: 'Зовнішній вигляд',
      graphics: 'Графіка', controls: 'Керування', sound: 'Звук', game: 'Гра', about: 'Про гру',
      quality: 'Якість графіки', low: 'Низька', mid: 'Середня', high: 'Висока',
      rain: 'Дощ', particles: 'Дим та іскри', fps: 'Показувати FPS', zoom: 'Масштаб камери', res: 'Роздільність', shake: 'Тряска камери', traffic: 'Машини на дорозі',
      editLayout: 'Змінити розташування кнопок', btnSize: 'Розмір кнопок', btnAlpha: 'Прозорість кнопок', throttleMode: 'Газ', thrSlider: 'Повзунок', thrButton: 'Кнопка',
      thrReturn: 'Газ сам повертається на нуль', mirror: 'Дзеркально (лівша)', gearbox: 'Коробка передач', manual: 'Ручна', auto: 'Автомат', resetLayout: 'Скинути розташування',
      keys: 'Клавіатура: W/↑ газ · S/↓ задне гальмо · Пробіл/Shift — затиснути зчеплення (відпустив — кинув) · Q/E передачі · Esc пауза',
      volume: 'Загальна гучність', engVol: 'Звук двигуна', sfxVol: 'Ефекти', mute: 'Вимкнути звук',
      lang: 'Мова', units: 'Одиниці швидкості', showAngle: 'Показувати кут', hints: 'Підказки', resetProgress: 'Скинути прогрес',
      confirmReset: 'Точно скинути весь прогрес? Гроші й тюнінг пропадуть.', yes: 'Так', no: 'Ні',
      done: 'Готово', reset: 'Скинути', layoutTip: 'Тягни кнопки куди зручно', size: 'Розмір',
      clutch: 'ЗЧЕП', gas: 'ГАЗ', brake: 'ГАЛЬМО',
      pause: 'Пауза', resume: 'Продовжити', restart: 'Заново', menu: 'Меню',
      crashed: 'ТИ ВПАВ', crashSub: 'Мотоцикл перекинувся — підняти вже не вийде.', loop: 'Перекинувся через спину',
      best: 'Найкращий козел', dist: 'Проїхав', earned: 'Зароблено', record: 'НОВИЙ РЕКОРД!',
      hint1: 'Витисни зчеплення (повзунок вниз), дай повний газ і різко кинь зчеплення вгору — встанеш на козла. Кут тримай газом, рятує задне гальмо.',
      wheelie: 'КОЗЕЛ', power: 'Потужність', weight: 'Вага', grip: 'Зчеплення шин', torque: 'Момент', hp: 'к.с.', kg: 'кг',
      balance: 'точка балансу', money: 'Гроші',
      admin: 'АДМІН-ПАНЕЛЬ', adminOpen: 'Адмін-панель відкрито', adminMoney: 'Видати гроші', adminSet: 'Встановити суму', adminPower: 'Потужність мотоцикла', adminGrip: 'Зчеплення шин', adminClutch: 'Сила зчеплення',
      adminGod: 'Безсмертя (не падати)', adminUnlock: 'Відкрити все безкоштовно', adminReset: 'Скинути адмін-налаштування', adminClose: 'Закрити', apply: 'OK', unlocked: 'Все відкрито',
      notEnough: 'Не вистачає грошей', bought: 'Куплено!', version: 'Версія', aboutText: 'Реалістичний стант: козел ставиться газом і кидком зчеплення, кут тримається газом і заднім гальмом. Перекинувся — заїзд закінчено.',
      gear: 'ПЕР', speed: 'км/год', rpm: 'об/хв', customText: 'Свій текст', number: 'Номер', color: 'Колір', free: 'Безкоштовно',
      clutchReturn: 'Зчеплення само повертається (відпустив — кинув)', clutchRet: 'Швидкість повернення зчеплення', retInstant: 'Миттєво', retFast: 'Швидко', retSmooth: 'Плавно',
      scrape: 'СКРЕЙП', tail: 'КРИЛО', tailBroken: 'Крило зламалось!', tailBent: 'Крило гнеться!',
      ledZones: 'Де світиться LED (можна кілька)', ledMode: 'Режим LED', ledStatic: 'Постійно', ledPulse: 'Пульс', ledFlow: 'Біжить', ledStrobe: 'Стробоскоп',
      zWheels: 'Колеса', zUnder: 'Днище', zFrame: 'Рама', zEngine: 'Двигун', zFork: 'Вилка', zTail: 'Хвіст', zBar: 'Кермо',
      adminPass: 'Введи пароль адміна', wrongPass: 'Невірний пароль', cancel: 'Скасувати', adminBtn: '🔒 Адмін-панель',
      adminFender: 'Міцність заднього крила', adminFenderGod: 'Крило не ламається',
      whatsNew: 'Що нового', updTitle: 'ОНОВЛЕННЯ 1.1', updOk: 'Круто, погнали!',
      updList: ['Зчеплення само повертається, коли відпускаєш повзунок (можна вимкнути в Налаштування → Керування)', 'LED-підсвітка в гаражі (Зовнішній вигляд): сам обираєш, де світиться — колеса, днище, рама, двигун, вилка, хвіст, кермо', 'Скрейп: на 12 годин заднє крило спершу гнеться і шкрябає асфальт з іскрами, з часом стирається — і тільки потім падіння', 'Нові, красивіші моделі мотоциклів і скутера', 'Адмін-панель у самому низу налаштувань (з паролем)'],
      elecNote: 'Електро: зчеплення віртуальне', cvtNote: 'Варіатор: передачі не потрібні', stats: 'Характеристики',
      cats: { exhaust: 'Вихлоп', intake: 'Фільтр', head: 'Портинг', bore: 'Циліндр', ecu: 'Прошивка', battery: 'Батарея', controller: 'Контролер', sprocket: 'Зірка', clutch: 'Зчеплення', flywheel: 'Маховик', tires: 'Гума', weight: 'Полегшення',
        paint: 'Фарба', paint2: 'Рама і диски', stickers: 'Наклейки', plate: 'Номер', neon: 'Неон', light: 'Фара', seat: 'Сидіння', helmet: 'Шолом', led: 'LED-підсвітка' },
    },
    ru: {
      title: 'НОЧНОЙ СТАНТ', sub: 'козлы по ночному городу',
      play: 'ИГРА', garage: 'ГАРАЖ', settings: 'НАСТРОЙКИ',
      back: 'Назад', buy: 'Купить', equip: 'Поставить', equipped: 'Стоит', owned: 'Куплено', select: 'Выбрать', selected: 'Выбран',
      bikes: 'Мотоциклы', engine: 'Двигатель', chassis: 'Ходовая', look: 'Внешний вид',
      graphics: 'Графика', controls: 'Управление', sound: 'Звук', game: 'Игра', about: 'Об игре',
      quality: 'Качество графики', low: 'Низкое', mid: 'Среднее', high: 'Высокое',
      rain: 'Дождь', particles: 'Дым и искры', fps: 'Показывать FPS', zoom: 'Масштаб камеры', res: 'Разрешение', shake: 'Тряска камеры', traffic: 'Машины на дороге',
      editLayout: 'Изменить расположение кнопок', btnSize: 'Размер кнопок', btnAlpha: 'Прозрачность кнопок', throttleMode: 'Газ', thrSlider: 'Ползунок', thrButton: 'Кнопка',
      thrReturn: 'Газ сам возвращается в ноль', mirror: 'Зеркально (левша)', gearbox: 'Коробка передач', manual: 'Ручная', auto: 'Автомат', resetLayout: 'Сбросить расположение',
      keys: 'Клавиатура: W/↑ газ · S/↓ задний тормоз · Пробел/Shift — зажать сцепление (отпустил — бросил) · Q/E передачи · Esc пауза',
      volume: 'Общая громкость', engVol: 'Звук двигателя', sfxVol: 'Эффекты', mute: 'Выключить звук',
      lang: 'Язык', units: 'Единицы скорости', showAngle: 'Показывать угол', hints: 'Подсказки', resetProgress: 'Сбросить прогресс',
      confirmReset: 'Точно сбросить весь прогресс? Деньги и тюнинг пропадут.', yes: 'Да', no: 'Нет',
      done: 'Готово', reset: 'Сбросить', layoutTip: 'Тяни кнопки куда удобно', size: 'Размер',
      clutch: 'СЦЕП', gas: 'ГАЗ', brake: 'ТОРМОЗ',
      pause: 'Пауза', resume: 'Продолжить', restart: 'Заново', menu: 'Меню',
      crashed: 'ТЫ УПАЛ', crashSub: 'Мотоцикл перевернулся — поднять уже не выйдет.', loop: 'Перевернулся через спину',
      best: 'Лучший козёл', dist: 'Проехал', earned: 'Заработано', record: 'НОВЫЙ РЕКОРД!',
      hint1: 'Выжми сцепление (ползунок вниз), дай полный газ и резко брось сцепление вверх — встанешь на козла. Угол держи газом, спасает задний тормоз.',
      wheelie: 'КОЗЁЛ', power: 'Мощность', weight: 'Вес', grip: 'Сцепление шин', torque: 'Момент', hp: 'л.с.', kg: 'кг',
      balance: 'точка баланса', money: 'Деньги',
      admin: 'АДМИН-ПАНЕЛЬ', adminOpen: 'Админ-панель открыта', adminMoney: 'Выдать деньги', adminSet: 'Установить сумму', adminPower: 'Мощность мотоцикла', adminGrip: 'Сцепление шин', adminClutch: 'Сила сцепления',
      adminGod: 'Бессмертие (не падать)', adminUnlock: 'Открыть всё бесплатно', adminReset: 'Сбросить админ-настройки', adminClose: 'Закрыть', apply: 'OK', unlocked: 'Всё открыто',
      notEnough: 'Не хватает денег', bought: 'Куплено!', version: 'Версия', aboutText: 'Реалистичный стант: козёл ставится газом и броском сцепления, угол держится газом и задним тормозом. Перевернулся — заезд окончен.',
      gear: 'ПЕР', speed: 'км/ч', rpm: 'об/мин', customText: 'Свой текст', number: 'Номер', color: 'Цвет', free: 'Бесплатно',
      clutchReturn: 'Сцепление само возвращается (отпустил — бросил)', clutchRet: 'Скорость возврата сцепления', retInstant: 'Мгновенно', retFast: 'Быстро', retSmooth: 'Плавно',
      scrape: 'СКРЕЙП', tail: 'КРЫЛО', tailBroken: 'Крыло сломалось!', tailBent: 'Крыло гнётся!',
      ledZones: 'Где светится LED (можно несколько)', ledMode: 'Режим LED', ledStatic: 'Постоянно', ledPulse: 'Пульс', ledFlow: 'Бегущий', ledStrobe: 'Стробоскоп',
      zWheels: 'Колёса', zUnder: 'Днище', zFrame: 'Рама', zEngine: 'Двигатель', zFork: 'Вилка', zTail: 'Хвост', zBar: 'Руль',
      adminPass: 'Введи пароль админа', wrongPass: 'Неверный пароль', cancel: 'Отмена', adminBtn: '🔒 Админ-панель',
      adminFender: 'Прочность заднего крыла', adminFenderGod: 'Крыло не ломается',
      whatsNew: 'Что нового', updTitle: 'ОБНОВЛЕНИЕ 1.1', updOk: 'Круто, погнали!',
      updList: ['Сцепление само возвращается, когда отпускаешь ползунок (можно выключить в Настройки → Управление)', 'LED-подсветка в гараже (Внешний вид): сам выбираешь, где светится — колёса, днище, рама, двигатель, вилка, хвост, руль', 'Скрейп: на 12 часов заднее крыло сначала гнётся и шкрябает асфальт с искрами, со временем стирается — и только потом падение', 'Новые, более красивые модели мотоциклов и скутера', 'Админ-панель в самом низу настроек (с паролем)'],
      elecNote: 'Электро: сцепление виртуальное', cvtNote: 'Вариатор: передачи не нужны', stats: 'Характеристики',
      cats: { exhaust: 'Выхлоп', intake: 'Фильтр', head: 'Портинг', bore: 'Цилиндр', ecu: 'Прошивка', battery: 'Батарея', controller: 'Контроллер', sprocket: 'Звезда', clutch: 'Сцепление', flywheel: 'Маховик', tires: 'Резина', weight: 'Облегчение',
        paint: 'Краска', paint2: 'Рама и диски', stickers: 'Наклейки', plate: 'Номер', neon: 'Неон', light: 'Фара', seat: 'Сиденье', helmet: 'Шлем', led: 'LED-подсветка' },
    },
    en: {
      title: 'NIGHT STUNT', sub: 'wheelies through the night city',
      play: 'PLAY', garage: 'GARAGE', settings: 'SETTINGS',
      back: 'Back', buy: 'Buy', equip: 'Equip', equipped: 'Equipped', owned: 'Owned', select: 'Select', selected: 'Selected',
      bikes: 'Bikes', engine: 'Engine', chassis: 'Chassis', look: 'Looks',
      graphics: 'Graphics', controls: 'Controls', sound: 'Sound', game: 'Game', about: 'About',
      quality: 'Graphics quality', low: 'Low', mid: 'Medium', high: 'High',
      rain: 'Rain', particles: 'Smoke & sparks', fps: 'Show FPS', zoom: 'Camera zoom', res: 'Resolution', shake: 'Camera shake', traffic: 'Traffic',
      editLayout: 'Edit button layout', btnSize: 'Button size', btnAlpha: 'Button opacity', throttleMode: 'Throttle', thrSlider: 'Slider', thrButton: 'Button',
      thrReturn: 'Throttle snaps back to zero', mirror: 'Mirror (left-handed)', gearbox: 'Gearbox', manual: 'Manual', auto: 'Automatic', resetLayout: 'Reset layout',
      keys: 'Keyboard: W/↑ throttle · S/↓ rear brake · Space/Shift — hold clutch (release to dump) · Q/E gears · Esc pause',
      volume: 'Master volume', engVol: 'Engine', sfxVol: 'Effects', mute: 'Mute',
      lang: 'Language', units: 'Speed units', showAngle: 'Show angle', hints: 'Hints', resetProgress: 'Reset progress',
      confirmReset: 'Reset all progress? Money and tuning will be lost.', yes: 'Yes', no: 'No',
      done: 'Done', reset: 'Reset', layoutTip: 'Drag the buttons where you like', size: 'Size',
      clutch: 'CLUTCH', gas: 'GAS', brake: 'BRAKE',
      pause: 'Paused', resume: 'Resume', restart: 'Restart', menu: 'Menu',
      crashed: 'YOU CRASHED', crashSub: 'The bike flipped — no getting it back up.', loop: 'Looped out',
      best: 'Best wheelie', dist: 'Distance', earned: 'Earned', record: 'NEW RECORD!',
      hint1: 'Pull the clutch (slider down), go full throttle and dump the clutch up — the front lifts. Hold the angle with the throttle; the rear brake saves you.',
      wheelie: 'WHEELIE', power: 'Power', weight: 'Weight', grip: 'Tyre grip', torque: 'Torque', hp: 'hp', kg: 'kg',
      balance: 'balance point', money: 'Money',
      admin: 'ADMIN PANEL', adminOpen: 'Admin panel unlocked', adminMoney: 'Give money', adminSet: 'Set amount', adminPower: 'Bike power', adminGrip: 'Tyre grip', adminClutch: 'Clutch strength',
      adminGod: 'God mode (no crashes)', adminUnlock: 'Unlock everything free', adminReset: 'Reset admin settings', adminClose: 'Close', apply: 'OK', unlocked: 'Everything unlocked',
      notEnough: 'Not enough money', bought: 'Bought!', version: 'Version', aboutText: 'Realistic stunting: lift the front with throttle and a clutch dump, hold the angle with throttle and rear brake. Flip it and the run is over.',
      gear: 'GEAR', speed: 'km/h', rpm: 'rpm', customText: 'Custom text', number: 'Number', color: 'Colour', free: 'Free',
      clutchReturn: 'Clutch springs back (let go = dump)', clutchRet: 'Clutch return speed', retInstant: 'Instant', retFast: 'Fast', retSmooth: 'Smooth',
      scrape: 'SCRAPE', tail: 'FENDER', tailBroken: 'Fender snapped!', tailBent: 'Fender is bending!',
      ledZones: 'Where the LEDs go (pick several)', ledMode: 'LED mode', ledStatic: 'Steady', ledPulse: 'Pulse', ledFlow: 'Chase', ledStrobe: 'Strobe',
      zWheels: 'Wheels', zUnder: 'Underbody', zFrame: 'Frame', zEngine: 'Engine', zFork: 'Fork', zTail: 'Tail', zBar: 'Handlebar',
      adminPass: 'Enter admin password', wrongPass: 'Wrong password', cancel: 'Cancel', adminBtn: '🔒 Admin panel',
      adminFender: 'Rear fender strength', adminFenderGod: 'Fender never breaks',
      whatsNew: "What's new", updTitle: 'UPDATE 1.1', updOk: "Cool, let's ride!",
      updList: ['The clutch springs back when you let go of the slider (can be turned off in Settings → Controls)', 'LED lighting in the garage (Looks): you choose where it glows — wheels, underbody, frame, engine, fork, tail, handlebar', 'Scraping: at 12 o\'clock the rear fender first bends and scrapes the tarmac with sparks, wears down over time — only then you crash', 'New, better-looking bike and scooter models', 'Admin panel at the very bottom of the settings (password protected)'],
      elecNote: 'Electric: virtual clutch', cvtNote: 'CVT: no gears needed', stats: 'Stats',
      cats: { exhaust: 'Exhaust', intake: 'Air filter', head: 'Porting', bore: 'Cylinder', ecu: 'ECU', battery: 'Battery', controller: 'Controller', sprocket: 'Sprocket', clutch: 'Clutch', flywheel: 'Flywheel', tires: 'Tyres', weight: 'Weight',
        paint: 'Paint', paint2: 'Frame & rims', stickers: 'Stickers', plate: 'Number', neon: 'Neon', light: 'Headlight', seat: 'Seat', helmet: 'Helmet', led: 'LED lighting' },
    },
  };

  const ring = (cx, cy, r, n) => { const o = []; for (let i = 0; i <= (n || 16); i++) { const a = i / (n || 16) * Math.PI * 2; o.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]); } return o; };
  // Мотоцикли. Геометрія в "юнітах" (300 юнітів = 1 м), початок — вісь заднього колеса, y вниз.
  const BIKES = [
    { id: 'dirt', name: { ua: 'Кросач 250', ru: 'Кроссач 250', en: 'Dirt 250' }, type: 'dirt', sprite: true, price: 0,
      R: 118, wb: 439, wheel: 'knobby', color: '#e3262b',
      phys: { mass: 185, b: 0.68, h: 0.82, k: 0.38, Tmax: 26, rpmPeak: 9000, rpmIdle: 1900, rpmRed: 13000, gears: [24, 18, 14.2, 11.6, 9.8], Je: 0.02, Iw: 0.55, mu: 1.35, clutchK: 2.6, cdA: 0.6, crash: 72 },
      sound: { cyl: 1, base: 0.5, rough: 0.6 },
      a: { lean: 0.42, hip: [138, -258], grip: [240, -306], peg: [188, -50], tip: [-22, -182], can: [[138, -104], [-22, -182]], header: [[300, -95], [250, -60], [170, -80], [128, -118]],
        cyl: [205, -122, 0.25], filter: [150, -112], light: [345, -235], glow: [40, 380, -40], sticker: [120, -190, 190, 70, 0.28], plate: [330, -265], hub: 38,
        tail: { tip: [-112, -240], hinge: [14, -218], poly: [[-150, -276], [18, -254], [18, -204], [-60, -209], [-150, -228]] },
        led: { under: [[[110, -4], [282, -4]]], frame: [[[326, -196], [292, -118], [278, -58]]], engine: [[[182, -120], [286, -122], [298, -40], [252, -10], [186, -22], [170, -68], [182, -120]]], fork: [[[292, -290], [362, -138], [428, -22]]], tail: [[[-96, -222], [20, -197], [130, -184]]], bar: [[[300, -300], [246, -310]]] } } },
    { id: 'scooter', name: { ua: 'Скутер 50', ru: 'Скутер 50', en: 'Scooter 50' }, type: 'scooter', price: 900,
      R: 66, wb: 372, wheel: 'scooter', color: '#2ec4b6',
      phys: { mass: 168, b: 0.46, h: 0.72, k: 0.36, Tmax: 6.5, rpmPeak: 7500, rpmIdle: 2000, rpmRed: 10500, gears: [26, 9], cvt: true, cvtSpeed: 15, Je: 0.006, Iw: 0.12, mu: 1.15, clutchK: 2.4, cdA: 0.55, crash: 68 },
      sound: { cyl: 1, base: 0.7, rough: 0.9, twoStroke: true },
      a: { lean: 0.08, hip: [70, -258], grip: [236, -312], peg: [196, -78], tip: [-70, -45], can: [[60, -45], [-70, -40]], header: [[110, -30], [80, -20], [60, -40]],
        cyl: [120, -55, 1.3], filter: [40, -95], light: [318, -238], glow: [10, 330, -30], sticker: [-40, -170, 190, 60, 0], plate: [-70, -120], hub: 22,
        tail: { tip: [-104, -170], hinge: [-44, -190], poly: [[-125, -255], [-44, -255], [-44, -112], [-125, -122]] },
        led: { under: [[[150, -36], [272, -36]]], frame: [[[146, -94], [272, -66]]], engine: [[[-20, -30], [150, -70], [186, -40], [160, 6], [-14, 24], [-20, -30]]], fork: [[[318, -205], [368, -12]]], tail: [[[-80, -118], [40, -84], [160, -90]]], bar: [[[232, -298], [336, -300]]] } } },
    { id: 'pit', name: { ua: 'Піт-байк 140', ru: 'Питбайк 140', en: 'Pit bike 140' }, type: 'pit', price: 2200,
      R: 92, wb: 360, wheel: 'knobby', color: '#ff8a00',
      phys: { mass: 150, b: 0.56, h: 0.76, k: 0.34, Tmax: 12, rpmPeak: 7500, rpmIdle: 1700, rpmRed: 10000, gears: [30, 21, 16, 13], Je: 0.012, Iw: 0.3, mu: 1.3, clutchK: 2.7, cdA: 0.55, crash: 70 },
      sound: { cyl: 1, base: 0.55, rough: 0.75 },
      a: null, scale: 0.82 },
    { id: 'emoto', name: { ua: 'Електро Volt X', ru: 'Электро Volt X', en: 'E-moto Volt X' }, type: 'emoto', price: 6500, electric: true,
      R: 99, wb: 381, wheel: 'moto', color: '#7cff4f',
      phys: { mass: 137, b: 0.6, h: 0.8, k: 0.35, Tmax: 38, rpmPeak: 2600, rpmIdle: 0, rpmRed: 6500, gears: [9.2], Je: 0.011, Iw: 0.35, mu: 1.3, clutchK: 3.0, cdA: 0.55, crash: 71, electric: true },
      sound: { electric: true },
      a: { lean: 0.38, hip: [120, -262], grip: [250, -318], peg: [165, -55], tip: [-40, -120], can: null, header: null,
        cyl: [175, -150, 0], filter: null, light: [342, -250], glow: [40, 330, -40], sticker: [150, -210, 110, 70, 0], plate: [-80, -190], hub: 30,
        tail: { tip: [-110, -216], hinge: [22, -232], poly: [[-132, -252], [26, -258], [26, -206], [-132, -196]] },
        led: { under: [[[126, -20], [222, -20]]], frame: [[[322, -256], [220, -200], [150, -150], [146, -60]]], engine: [[[148, -220], [306, -240], [288, -150], [262, -100], [162, -92], [140, -150], [148, -220]]], fork: [[[302, -300], [346, -138], [378, -12]]], tail: [[[-100, -204], [-20, -212], [40, -214]]], bar: [[[306, -306], [250, -318]]] } } },
    { id: 'moto', name: { ua: 'Супермото 450', ru: 'Супермото 450', en: 'Supermoto 450' }, type: 'moto', price: 11000,
      R: 96, wb: 439, wheel: 'smoto', color: '#1f6bff',
      phys: { mass: 196, b: 0.7, h: 0.79, k: 0.38, Tmax: 46, rpmPeak: 7800, rpmIdle: 1800, rpmRed: 11500, gears: [20, 15, 12, 10, 8.6, 7.6], Je: 0.028, Iw: 0.6, mu: 1.25, clutchK: 2.6, cdA: 0.6, crash: 72 },
      sound: { cyl: 1, base: 0.45, rough: 0.55 },
      a: { lean: 0.42, hip: [138, -258], grip: [240, -306], peg: [188, -50], tip: [-22, -182], can: [[138, -104], [-22, -182]], header: [[300, -95], [250, -60], [170, -80], [128, -118]],
        cyl: [205, -122, 0.25], filter: [150, -112], light: [345, -235], glow: [40, 380, -30], sticker: [120, -190, 190, 70, 0.28], plate: [330, -265], hub: 34,
        tail: { tip: [-112, -240], hinge: [14, -218], poly: [[-150, -276], [18, -254], [18, -204], [-60, -209], [-150, -228]] },
        led: { under: [[[110, -4], [282, -4]]], frame: [[[326, -196], [292, -118], [278, -58]]], engine: [[[182, -120], [286, -122], [298, -40], [252, -10], [186, -22], [170, -68], [182, -120]]], fork: [[[292, -290], [362, -138], [428, -22]]], tail: [[[-96, -222], [20, -197], [130, -184]]], bar: [[[300, -300], [246, -310]]] } } },
    { id: 'sport', name: { ua: 'Спорт 600', ru: 'Спорт 600', en: 'Sport 600' }, type: 'sport', price: 18000,
      R: 96, wb: 420, wheel: 'cast', color: '#ffd400',
      phys: { mass: 268, b: 0.68, h: 0.64, k: 0.4, Tmax: 66, rpmPeak: 11000, rpmIdle: 1500, rpmRed: 15500, gears: [17.5, 13, 10.5, 9, 8, 7.2], Je: 0.032, Iw: 0.75, mu: 1.35, clutchK: 2.5, cdA: 0.42, crash: 76 },
      sound: { cyl: 4, base: 0.3, rough: 0.25 },
      a: { lean: 0.9, hip: [112, -268], grip: [300, -286], peg: [150, -96], tip: [52, -150], can: [[176, -100], [52, -150]], header: [[300, -30], [210, -26], [190, -60], [176, -100]],
        cyl: [260, -140, -0.5], filter: [250, -215], light: [478, -220], glow: [40, 360, -30], sticker: [250, -200, 170, 80, 0.12], plate: [-60, -230], hub: 34,
        tail: { tip: [-72, -314], hinge: [42, -280], poly: [[-96, -336], [46, -306], [46, -246], [-84, -276]] },
        led: { under: [[[234, -4], [330, -10]]], frame: [[[352, -296], [270, -240], [188, -196]]], engine: [ring(214, -66, 40, 18)], fork: [[[392, -150], [418, -12]]], tail: [[[-66, -298], [-30, -278], [30, -252], [104, -244]]], bar: [[[370, -286], [300, -292]]] } } },
    { id: 'naked', name: { ua: 'Стрітфайтер 1000', ru: 'Стритфайтер 1000', en: 'Streetfighter 1000' }, type: 'naked', price: 32000,
      R: 96, wb: 435, wheel: 'cast5', color: '#9b30ff',
      phys: { mass: 280, b: 0.69, h: 0.66, k: 0.4, Tmax: 96, rpmPeak: 9000, rpmIdle: 1400, rpmRed: 13000, gears: [12.4, 9.6, 8.1, 7.1, 6.4, 5.9], Je: 0.045, Iw: 0.8, mu: 1.35, clutchK: 2.4, cdA: 0.55, crash: 75 },
      sound: { cyl: 2, base: 0.32, rough: 0.35, twin: true },
      a: { lean: 0.32, hip: [118, -275], grip: [300, -330], peg: [160, -92], tip: [60, -116], can: [[178, -64], [60, -116]], header: [[330, -70], [300, -20], [210, -30], [178, -64]],
        cyl: [245, -150, -0.35], filter: [200, -200], light: [428, -252], glow: [40, 370, -30], sticker: [230, -290, 150, 70, 0.05], plate: [-50, -235], hub: 34,
        tail: { tip: [-52, -312], hinge: [52, -280], poly: [[-76, -334], [56, -302], [56, -250], [-62, -286]] },
        led: { under: [[[202, -4], [300, -4]]], frame: [[[372, -282], [180, -164]], [[372, -282], [262, -112], [180, -84]]], engine: [[[166, -124], [322, -136], [348, -62], [302, -14], [200, -14], [162, -60], [166, -124]]], fork: [[[384, -286], [406, -142], [432, -12]]], tail: [[[-22, -284], [40, -262], [124, -256]]], bar: [[[372, -304], [304, -332]]] } } },
  ];

  // піт-байк = пропорційно зменшений кросач
  (function () {
    const d = BIKES[0].a, pit = BIKES.find(b => b.id === 'pit'), k = pit.scale;
    const sc = v => Array.isArray(v) ? (Array.isArray(v[0]) ? v.map(sc) : v.map((x, i) => (i < 2 ? x * k : (v.length === 5 && i < 4 ? x * k : x)))) : (v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).map(key => [key, sc(v[key])])) : v);
    pit.a = {};
    for (const key in d) pit.a[key] = typeof d[key] === 'number' ? (key === 'lean' ? d[key] : d[key] * k) : sc(d[key]);
  })();
  const COLORS = ['#e3262b', '#ff8a00', '#ffd400', '#7cff4f', '#18c964', '#2ec4b6', '#1f6bff', '#0d1b4c', '#9b30ff', '#ff3ea5', '#f4f4f4', '#9aa3ad', '#1b1b1f', '#c9a24a'];
  const LEDC = ['#ff2bd6', '#00e5ff', '#39ff14', '#ff3b30', '#ffd400', '#8a2bff', '#ff8a00', '#ffffff'];
  const LED_ZONES = ['wheels', 'under', 'frame', 'engine', 'fork', 'tail', 'bar'];
  const NEON = ['#ff2bd6', '#00e5ff', '#39ff14', '#ff3b30', '#ffd400', '#8a2bff', '#ffffff'];

  // Тюнінг. eff: power (множник), mass (кг), mu (+), gear (множник передач), clutch (множник), Je (множник), red (+об/хв)
  const PARTS = {
    exhaust: { group: 'engine', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Стоковий', ru: 'Стоковый', en: 'Stock' }, price: 0 },
      { id: 'straight', name: { ua: 'Прямоток', ru: 'Прямоток', en: 'Straight pipe' }, price: 900, eff: { power: 1.09, mass: -3 } },
      { id: 'carbon', name: { ua: 'Карбонова банка', ru: 'Карбоновая банка', en: 'Carbon can' }, price: 1600, eff: { power: 1.07, mass: -4 } },
      { id: 'titan', name: { ua: 'Титановий прямоток', ru: 'Титановый прямоток', en: 'Titanium straight pipe' }, price: 2600, eff: { power: 1.13, mass: -5 } },
    ] },
    intake: { group: 'engine', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Стоковий фільтр', ru: 'Стоковый фильтр', en: 'Stock airbox' }, price: 0 },
      { id: 'pod', name: { ua: 'Нульовик', ru: 'Нулевик', en: 'Pod filter' }, price: 450, eff: { power: 1.05 } },
      { id: 'pod2', name: { ua: 'Нульовик гоночний', ru: 'Нулевик гоночный', en: 'Race pod filter' }, price: 900, eff: { power: 1.08 } },
    ] },
    head: { group: 'engine', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Без портингу', ru: 'Без портинга', en: 'No porting' }, price: 0 },
      { id: 'port1', name: { ua: 'Портинг ГБЦ', ru: 'Портинг ГБЦ', en: 'Head porting' }, price: 1400, eff: { power: 1.1, red: 500 } },
      { id: 'port2', name: { ua: 'Портинг + полірування', ru: 'Портинг + полировка', en: 'Port & polish' }, price: 2800, eff: { power: 1.17, red: 900 } },
    ] },
    bore: { group: 'engine', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Стоковий циліндр', ru: 'Стоковый цилиндр', en: 'Stock cylinder' }, price: 0 },
      { id: 'big', name: { ua: 'Поршнева Big Bore', ru: 'Поршневая Big Bore', en: 'Big bore kit' }, price: 3200, eff: { power: 1.22, mass: 1 } },
    ] },
    ecu: { group: 'engine', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Стокова', ru: 'Стоковая', en: 'Stock' }, price: 0 },
      { id: 'tune', name: { ua: 'Прошивка / налаштування карба', ru: 'Прошивка / настройка карба', en: 'ECU / carb tune' }, price: 1100, eff: { power: 1.06, red: 700 } },
    ] },
    battery: { group: 'engine', onlyElectric: true, items: [
      { id: 'stock', name: { ua: 'Стокова 60V', ru: 'Стоковая 60V', en: 'Stock 60V' }, price: 0 },
      { id: 'b72', name: { ua: 'Батарея 72V', ru: 'Батарея 72V', en: '72V pack' }, price: 2400, eff: { power: 1.2, mass: 4 } },
    ] },
    controller: { group: 'engine', onlyElectric: true, items: [
      { id: 'stock', name: { ua: 'Стоковий', ru: 'Стоковый', en: 'Stock' }, price: 0 },
      { id: 'c2', name: { ua: 'Контролер 2x', ru: 'Контроллер 2x', en: 'Controller 2x' }, price: 3000, eff: { power: 1.3 } },
    ] },
    sprocket: { group: 'chassis', items: [
      { id: 'stock', name: { ua: 'Стокова зірка', ru: 'Стоковая звезда', en: 'Stock sprocket' }, price: 0 },
      { id: 'p3', name: { ua: 'Зірка +3 зуби', ru: 'Звезда +3 зуба', en: 'Sprocket +3' }, price: 350, eff: { gear: 1.07 } },
      { id: 'p6', name: { ua: 'Зірка +6 зубів', ru: 'Звезда +6 зубов', en: 'Sprocket +6' }, price: 600, eff: { gear: 1.14 } },
    ] },
    clutch: { group: 'chassis', items: [
      { id: 'stock', name: { ua: 'Стокове', ru: 'Стоковое', en: 'Stock' }, price: 0 },
      { id: 'hd', name: { ua: 'Посилене зчеплення', ru: 'Усиленное сцепление', en: 'Heavy-duty clutch' }, price: 800, eff: { clutch: 1.3 } },
      { id: 'race', name: { ua: 'Гоночне зчеплення', ru: 'Гоночное сцепление', en: 'Race clutch' }, price: 1700, eff: { clutch: 1.6 } },
    ] },
    flywheel: { group: 'chassis', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Стоковий', ru: 'Стоковый', en: 'Stock' }, price: 0 },
      { id: 'heavy', name: { ua: 'Важкий маховик', ru: 'Тяжёлый маховик', en: 'Heavy flywheel' }, price: 700, eff: { Je: 1.5, mass: 1 } },
      { id: 'light', name: { ua: 'Полегшений маховик', ru: 'Облегчённый маховик', en: 'Light flywheel' }, price: 700, eff: { Je: 0.7 } },
    ] },
    tires: { group: 'chassis', items: [
      { id: 'stock', name: { ua: 'Стокова гума', ru: 'Стоковая резина', en: 'Stock tyres' }, price: 0 },
      { id: 'sport', name: { ua: 'Спортивна гума', ru: 'Спортивная резина', en: 'Sport tyres' }, price: 650, eff: { mu: 0.1 } },
      { id: 'slick', name: { ua: 'Напівслік', ru: 'Полуслик', en: 'Semi-slick' }, price: 1300, eff: { mu: 0.2 } },
    ] },
    weight: { group: 'chassis', items: [
      { id: 'stock', name: { ua: 'Стоковий', ru: 'Стоковый', en: 'Stock' }, price: 0 },
      { id: 'light', name: { ua: 'Полегшення (батарея, болти)', ru: 'Облегчение (АКБ, болты)', en: 'Lightened (battery, bolts)' }, price: 900, eff: { mass: -6 } },
      { id: 'carbon', name: { ua: 'Карбон-кіт', ru: 'Карбон-кит', en: 'Carbon kit' }, price: 2200, eff: { mass: -12 } },
    ] },
    paint: { group: 'look', color: true, list: COLORS, price: 250 },
    paint2: { group: 'look', color: true, list: ['#f0f0f0', '#9aa3ad', '#1b1b1f', '#c9a24a', '#e3262b', '#1f6bff', '#ffd400', '#7cff4f', '#ff3ea5', '#00e5ff'], price: 200 },
    stickers: { group: 'look', items: [
      { id: 'none', name: { ua: 'Без наклейок', ru: 'Без наклеек', en: 'None' }, price: 0 },
      { id: 'flames', name: { ua: 'Вогонь', ru: 'Огонь', en: 'Flames' }, price: 300 },
      { id: 'stripes', name: { ua: 'Гоночні смуги', ru: 'Гоночные полосы', en: 'Race stripes' }, price: 250 },
      { id: 'checker', name: { ua: 'Шахи', ru: 'Шахматка', en: 'Checker' }, price: 300 },
      { id: 'skull', name: { ua: 'Череп', ru: 'Череп', en: 'Skull' }, price: 400 },
      { id: 'sponsor', name: { ua: 'Спонсори', ru: 'Спонсоры', en: 'Sponsors' }, price: 450 },
      { id: 'lightning', name: { ua: 'Блискавки', ru: 'Молнии', en: 'Lightning' }, price: 350 },
      { id: 'text', name: { ua: 'Свій напис', ru: 'Своя надпись', en: 'Custom text' }, price: 500, text: true },
    ] },
    plate: { group: 'look', items: [
      { id: 'none', name: { ua: 'Без номера', ru: 'Без номера', en: 'None' }, price: 0 },
      { id: 'num', name: { ua: 'Стартовий номер', ru: 'Стартовый номер', en: 'Race number' }, price: 200, num: true },
    ] },
    neon: { group: 'look', items: [{ id: 'none', name: { ua: 'Без неону', ru: 'Без неона', en: 'None' }, price: 0 }].concat(NEON.map((c, i) => ({ id: 'n' + i, c, price: 600, name: { ua: 'Неон', ru: 'Неон', en: 'Neon' } }))) },
    light: { group: 'look', items: [
      { id: 'stock', c: '#fff6d8', name: { ua: 'Тепла', ru: 'Тёплая', en: 'Warm' }, price: 0 },
      { id: 'white', c: '#eaf6ff', name: { ua: 'Біла LED', ru: 'Белая LED', en: 'White LED' }, price: 200 },
      { id: 'blue', c: '#6fb6ff', name: { ua: 'Синя', ru: 'Синяя', en: 'Blue' }, price: 250 },
      { id: 'purple', c: '#c07bff', name: { ua: 'Фіолетова', ru: 'Фиолетовая', en: 'Purple' }, price: 250 },
      { id: 'yellow', c: '#ffd54a', name: { ua: 'Жовта', ru: 'Жёлтая', en: 'Yellow' }, price: 200 },
    ] },
    led: { group: 'look', items: [{ id: 'none', name: { ua: 'Без LED', ru: 'Без LED', en: 'None' }, price: 0 }]
      .concat(LEDC.map((c, i) => ({ id: 'l' + i, c, price: 500, name: { ua: 'LED', ru: 'LED', en: 'LED' } })))
      .concat([{ id: 'rgb', rgb: true, c: '#ff2bd6', price: 1500, name: { ua: 'RGB-переливання', ru: 'RGB-перелив', en: 'RGB rainbow' } }]) },
    seat: { group: 'look', color: true, list: ['#232323', '#7a1a1a', '#1d3a8a', '#5a3a22', '#e8e8e8', '#e3262b', '#2ec4b6'], price: 150 },
    helmet: { group: 'look', color: true, list: ['#f4f4f4', '#1b1b1f', '#e3262b', '#ffd400', '#1f6bff', '#7cff4f', '#ff3ea5', '#9b30ff', '#ff8a00'], price: 150 },
  };
  const GROUPS = { engine: ['exhaust', 'intake', 'head', 'bore', 'ecu', 'battery', 'controller'], chassis: ['sprocket', 'clutch', 'flywheel', 'tires', 'weight'], look: ['paint', 'paint2', 'stickers', 'plate', 'neon', 'led', 'light', 'seat', 'helmet'] };

  function catFits(cat, bike) {
    const c = PARTS[cat];
    if (c.noElectric && bike.electric) return false;
    if (c.onlyElectric && !bike.electric) return false;
    return true;
  }

  function defaultTune(bike) {
    const t = { owned: {}, eq: {}, text: 'NIGHT', num: '77', ledZones: ['wheels', 'under'], ledMode: 'static' };
    for (const cat in PARTS) {
      const c = PARTS[cat];
      if (c.color) {
        const def = cat === 'paint' ? bike.color : c.list[0];
        t.eq[cat] = def; t.owned[cat] = [def];
      } else { t.eq[cat] = c.items[0].id; t.owned[cat] = [c.items[0].id]; }
    }
    if (bike.id === 'naked' || bike.id === 'sport') { t.eq.paint2 = '#1b1b1f'; t.owned.paint2.push('#1b1b1f'); }
    return t;
  }

  const SETTINGS_DEFAULT = {
    lang: 'ua', quality: 'high', rain: false, particles: true, fps: false, zoom: 1, res: 1, shake: true, traffic: true,
    btnSize: 1, btnAlpha: 0.85, thrMode: 'slider', thrReturn: true, mirror: false, gearbox: 'manual',
    volume: 0.8, engVol: 0.8, sfxVol: 0.8, mute: false, units: 'kmh', showAngle: true, hints: true,
    layout: null, clutchReturn: true, clutchRet: 'fast',
  };
  const ADMIN_DEFAULT = { unlocked: false, power: 1, grip: 1, clutch: 1, god: false, fender: 1, fenderGod: false };

  function newSave() {
    const s = { v: 1, money: 500, bikes: { dirt: defaultTune(BIKES[0]) }, ownedBikes: ['dirt'], current: 'dirt', best: 0, settings: Object.assign({}, SETTINGS_DEFAULT), admin: Object.assign({}, ADMIN_DEFAULT) };
    return s;
  }
  const KEY = 'nightStunt.save.v1';
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        s.settings = Object.assign({}, SETTINGS_DEFAULT, s.settings || {});
        s.admin = Object.assign({}, ADMIN_DEFAULT, s.admin || {});
        for (const b of BIKES) if (s.bikes[b.id]) {
          const d = defaultTune(b), t = s.bikes[b.id];
          for (const cat in PARTS) { if (!(cat in t.eq)) t.eq[cat] = d.eq[cat]; if (!t.owned[cat]) t.owned[cat] = d.owned[cat]; }
          if (!Array.isArray(t.ledZones)) t.ledZones = d.ledZones.slice();
          if (!t.ledMode) t.ledMode = d.ledMode;
        }
        return s;
      }
    } catch (e) { /* немає localStorage */ }
    return newSave();
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }

  // Зібрати фізичні параметри з урахуванням тюнінгу та адмінки
  function buildSpec(bike, tune, admin) {
    const p = bike.phys;
    let power = 1, mass = 0, mu = 0, gear = 1, clutch = 1, Je = 1, red = 0;
    for (const cat in PARTS) {
      const c = PARTS[cat];
      if (c.color || !catFits(cat, bike)) continue;
      const it = c.items.find(i => i.id === tune.eq[cat]);
      if (!it || !it.eff) continue;
      const e = it.eff;
      if (e.power) power *= e.power; if (e.mass) mass += e.mass; if (e.mu) mu += e.mu;
      if (e.gear) gear *= e.gear; if (e.clutch) clutch *= e.clutch; if (e.Je) Je *= e.Je; if (e.red) red += e.red;
    }
    const pw = power * (admin.power || 1);
    const R = bike.R / 300;
    const m = p.mass + mass;
    const Tmax = p.Tmax * pw;
    // кут, на якому заднє крило торкається асфальту (геометрично, від точки контакту заднього колеса)
    const tt = bike.a && bike.a.tail && bike.a.tail.tip;
    const tailAngle = tt ? Math.max(p.crash * Math.PI / 180, Math.atan2(bike.R - tt[1], -tt[0])) : 0;
    return {
      mass: m, b: p.b, h: p.h, k: p.k, R, Rf: R, wb: bike.wb / 300,
      Tmax, rpmPeak: p.rpmPeak, rpmIdle: p.rpmIdle, rpmRed: p.rpmRed + (bike.electric ? 0 : red),
      gears: p.cvt ? p.gears.slice() : p.gears.map(g => g * gear), cvt: !!p.cvt, cvtSpeed: p.cvtSpeed,
      Je: p.Je * Je, Iw: p.Iw, mu: (p.mu + mu) * (admin.grip || 1),
      clutchCap: Tmax * p.clutchK * clutch * (admin.clutch || 1), cdA: p.cdA, eta: 0.92,
      brakeT: m * 9.81 * R * 0.9, crashAngle: p.crash * Math.PI / 180, pitchDamp: 0.35,
      electric: !!p.electric, god: !!admin.god,
      // заднє крило: міцність (рад/с²), жорсткість, запас згину (рад тангажу), ресурс стирання (м)
      fenderY: 10.5 * (admin.fender || 1), fenderK: 650, fenderC: 3, fenderMaxBend: 0.2 * Math.min(2.5, admin.fender || 1), fenderLife: 55 * (admin.fender || 1), fenderGod: !!admin.fenderGod, tailAngle,
      powerMult: pw, // для звуку/статів
    };
  }
  function hpOf(spec) {
    // приблизна пікова потужність
    let best = 0;
    for (let r = 1000; r <= spec.rpmRed; r += 250) {
      const T = spec.Tmax * window.Physics.torqueShape(spec, r);
      best = Math.max(best, T * r / 9549 * 1.36);
    }
    return best;
  }

  window.GameData = { L, BIKES, PARTS, GROUPS, COLORS, LED_ZONES, catFits, defaultTune, load, save, newSave, buildSpec, hpOf, SETTINGS_DEFAULT, ADMIN_DEFAULT, KEY };
})();
