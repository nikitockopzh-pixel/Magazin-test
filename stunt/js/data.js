// Дані гри: мови, мотоцикли, тюнінг, збереження.
(function () {
  const L = {
    ua: {
      title: 'НІЧНИЙ СТАНТ', sub: 'козли по нічному місту',
      play: 'ГРА', garage: 'ГАРАЖ', settings: 'НАЛАШТУВАННЯ', mStunt: 'СТАНТ', mCourier: 'КУР\'ЄР', mCourierS: 'Доставка по селу: ями, кочки, зустрічні', mRace: 'ЕНДУРО-ГОНКА', mRaceS: '6 гонщиків · приз за 1-е і 2-е місце', settingsS: 'Налашт.', mapS: 'Карта', stuntMapS: 'Козли й трюки · ',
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
      best: 'Найкращий козел', dist: 'Проїхав', earned: 'Зароблено', shopName: 'МАГАЗИН', cHint: 'Довези продукти до хати з жовтою міткою і зупинись. Не стрибай і не став козла — продукти випадуть. Зустрічний — тисни УЗБІЧЧЯ (X).', rHint: 'Чекай відліку, потім газ! Гроші тільки за 1-е і 2-е місце. Впав — піднімешся, але втратиш час.', cItems: 'Продукти', cTo: 'до адреси', cOnc: '⚠ ЗУСТРІЧНИЙ! Зʼїжджай на узбіччя', cLane: 'УЗБІЧЧЯ', cRoad: 'ДОРОГА', cLost: 'Випало з сумки!', cDone: 'ДОСТАВЛЕНО', cFail: 'ЗАМОВЛЕННЯ ЗІРВАНЕ', cMissed: 'Проїхав адресу — клієнт не дочекався', cEmpty: 'Сумка порожня — нічого везти', cTip: 'чайові за швидкість', cStop: 'Зупинись біля хати', cHeadon: 'Зіткнувся із зустрічним мотоциклом', cSpill: 'Упав — усі продукти розсипались', cOrder: 'Замовлення', cHouse: 'Адреса', cTime: 'Час', rPlace: 'Місце', rFee: 'Внесок за гонку', rNoMoney: 'Не вистачає на внесок', rGo: 'СТАРТ!', rFinish: 'ФІНІШ', rRes: 'РЕЗУЛЬТАТ ГОНКИ', rPrize: 'Приз', rUp: 'Піднімаєшся…', rNoPrize: 'Без призу — гроші тільки за 1-е і 2-е місце', rPlaceN: '-е місце', record: 'НОВИЙ РЕКОРД!',
      hint1: 'Витисни зчеплення (повзунок вниз), дай повний газ і різко кинь зчеплення вгору — встанеш на козла. Кут тримай газом, рятує задне гальмо.',
      wheelie: 'КОЗЕЛ', power: 'Потужність', weight: 'Вага', grip: 'Зчеплення шин', torque: 'Момент', hp: 'к.с.', kg: 'кг',
      balance: 'точка балансу', money: 'Гроші',
      admin: 'АДМІН-ПАНЕЛЬ', adminOpen: 'Адмін-панель відкрито', adminMoney: 'Видати гроші', adminSet: 'Встановити суму', adminPower: 'Потужність мотоцикла', adminGrip: 'Зчеплення шин', adminClutch: 'Сила зчеплення',
      adminGod: 'Безсмертя (не падати)', adminUnlock: 'Відкрити все безкоштовно', adminReset: 'Скинути адмін-налаштування', adminClose: 'Закрити', apply: 'OK', unlocked: 'Все відкрито',
      notEnough: 'Не вистачає грошей', bought: 'Куплено!', version: 'Версія', aboutText: 'Реалістичний стант: козел ставиться газом і кидком зчеплення, кут тримається газом і заднім гальмом. Перекинувся — заїзд закінчено.',
      gear: 'ПЕР', speed: 'км/год', rpm: 'об/хв', customText: 'Свій текст', number: 'Номер', color: 'Колір', free: 'Безкоштовно',
      elecNote: 'Електро: зчеплення віртуальне', cvtNote: 'Варіатор: передачі не потрібні', stats: 'Характеристики',
      stunt: 'СТАНТ', stuntBtn: 'Кнопка «Стант» (авто-зчеплення для підйому)', clMode: 'Зчеплення', clModeClutch: 'Важіль зчеплення', clModeStunt: 'Кнопка «Стант»', pose: 'ПОЗА', poseSit: 'Сидячи', poseStand1: 'Стоячи: 1 нога на гальмі', poseStand2: 'Стоячи: на сидінні', noBrakePose: 'У цій позі гальмо недоступне', noShiftPose: 'У цій позі передачі недоступні', map: 'Карта', mapCity: 'Нічне місто', mapSand: 'Піщані дюни', hpFrame: 'Рама', hpArm: 'Маятник', hpFork: 'Вилка', hpTire: 'Шина', dmgRepair: 'Ремонт', dmgOk: 'Усе цілe', cleanLand: 'Чисте приземлення', hardLand: 'Жорстке приземлення!', flatTire: 'Шина пробита!', reasonFrame: 'Рама тріснула', reasonArm: 'Маятник тріснув', reasonFork: 'Вилка зламалась', reasonFace: 'Приземлився на передок — перекинуло', reasonFlip: 'Приземлився догори колесами', reasonWall: 'Влетів у стінку ями', reasonLoop: 'Перекинуло через спину', km: 'км', stuntNote: 'Стант: тримаєш — мотоцикл сам піднімається і газує, відпустив — перестає. Натиснув знову — знову їде.',
      clRet: 'Зчеплення само повертається (відпустив палець — відпустив важіль)', clRetTime: 'Швидкість повернення зчеплення',
      ledWhere: 'Де світить LED', led: { under: 'Під двигуном', wheels: 'Колеса', fork: 'Вилка', tail: 'Хвіст', frame: 'Рама' }, ledNeed: 'Спочатку купи неон — тоді вибереш, де його ставити',
      fender: 'Заднє крило', wear: 'Стертість', repair: 'Відремонтувати', repaired: 'Крило як нове', fenderOk: 'Ціле',
      brkT: 'Налаштування гальм', brkForce: 'Сила гальмування', brkSoft: 'Плавність гальма', brkTip: 'Опускання назад з козла', brkReset: 'Скинути',
      adminBtn: 'Адмін-панель', password: 'Пароль', wrongPwd: 'Невірний пароль', scrape: 'КРИЛО!',
      cats: { exhaust: 'Вихлоп', intake: 'Фільтр', head: 'Портинг', bore: 'Циліндр', ecu: 'Прошивка', battery: 'Батарея', controller: 'Контролер', sprocket: 'Зірка', clutch: 'Зчеплення', flywheel: 'Маховик', tires: 'Гума', weight: 'Полегшення', rollers: 'Грузики варіатора', cspring: 'Пружина зчеплення', variator: 'Варіатор', belt: 'Ремінь', guards: 'Захист', extras: 'Обвіс', brakes: 'Гальма', suspension: 'Підвіска', fendermat: 'Матеріал крила',
        paint: 'Фарба', paint2: 'Рама і диски', stickers: 'Наклейки', plate: 'Номер', neon: 'Неон', light: 'Фара', seat: 'Сидіння', helmet: 'Шолом' },
    },
    ru: {
      title: 'НОЧНОЙ СТАНТ', sub: 'козлы по ночному городу',
      play: 'ИГРА', garage: 'ГАРАЖ', settings: 'НАСТРОЙКИ', mStunt: 'СТАНТ', mCourier: 'КУРЬЕР', mCourierS: 'Доставка по деревне: ямы, кочки, встречные', mRace: 'ЭНДУРО-ГОНКА', mRaceS: '6 гонщиков · приз за 1-е и 2-е место', settingsS: 'Настр.', mapS: 'Карта', stuntMapS: 'Козлы и трюки · ',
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
      best: 'Лучший козёл', dist: 'Проехал', earned: 'Заработано', shopName: 'МАГАЗИН', cHint: 'Довези продукты до дома с жёлтой меткой и остановись. Не прыгай и не ставь козла — продукты выпадут. Встречный — жми ОБОЧИНА (X).', rHint: 'Жди отсчёта, потом газ! Деньги только за 1-е и 2-е место. Упал — поднимешься, но потеряешь время.', cItems: 'Продукты', cTo: 'до адреса', cOnc: '⚠ ВСТРЕЧНЫЙ! Съезжай на обочину', cLane: 'ОБОЧИНА', cRoad: 'ДОРОГА', cLost: 'Выпало из сумки!', cDone: 'ДОСТАВЛЕНО', cFail: 'ЗАКАЗ СОРВАН', cMissed: 'Проехал адрес — клиент не дождался', cEmpty: 'Сумка пустая — нечего везти', cTip: 'чаевые за скорость', cStop: 'Остановись у дома', cHeadon: 'Столкнулся со встречным мотоциклом', cSpill: 'Упал — все продукты рассыпались', cOrder: 'Заказ', cHouse: 'Адрес', cTime: 'Время', rPlace: 'Место', rFee: 'Взнос за гонку', rNoMoney: 'Не хватает на взнос', rGo: 'СТАРТ!', rFinish: 'ФИНИШ', rRes: 'РЕЗУЛЬТАТ ГОНКИ', rPrize: 'Приз', rUp: 'Поднимаешься…', rNoPrize: 'Без приза — деньги только за 1-е и 2-е место', rPlaceN: '-е место', record: 'НОВЫЙ РЕКОРД!',
      hint1: 'Выжми сцепление (ползунок вниз), дай полный газ и резко брось сцепление вверх — встанешь на козла. Угол держи газом, спасает задний тормоз.',
      wheelie: 'КОЗЁЛ', power: 'Мощность', weight: 'Вес', grip: 'Сцепление шин', torque: 'Момент', hp: 'л.с.', kg: 'кг',
      balance: 'точка баланса', money: 'Деньги',
      admin: 'АДМИН-ПАНЕЛЬ', adminOpen: 'Админ-панель открыта', adminMoney: 'Выдать деньги', adminSet: 'Установить сумму', adminPower: 'Мощность мотоцикла', adminGrip: 'Сцепление шин', adminClutch: 'Сила сцепления',
      adminGod: 'Бессмертие (не падать)', adminUnlock: 'Открыть всё бесплатно', adminReset: 'Сбросить админ-настройки', adminClose: 'Закрыть', apply: 'OK', unlocked: 'Всё открыто',
      notEnough: 'Не хватает денег', bought: 'Куплено!', version: 'Версия', aboutText: 'Реалистичный стант: козёл ставится газом и броском сцепления, угол держится газом и задним тормозом. Перевернулся — заезд окончен.',
      gear: 'ПЕР', speed: 'км/ч', rpm: 'об/мин', customText: 'Свой текст', number: 'Номер', color: 'Цвет', free: 'Бесплатно',
      elecNote: 'Электро: сцепление виртуальное', cvtNote: 'Вариатор: передачи не нужны', stats: 'Характеристики',
      stunt: 'СТАНТ', stuntBtn: 'Кнопка «Стант» (авто-сцепление для подъёма)', clMode: 'Сцепление', clModeClutch: 'Рычаг сцепления', clModeStunt: 'Кнопка «Стант»', pose: 'ПОЗА', poseSit: 'Сидя', poseStand1: 'Стоя: 1 нога на тормозе', poseStand2: 'Стоя: на сиденье', noBrakePose: 'В этой позе тормоз недоступен', noShiftPose: 'В этой позе передачи недоступны', map: 'Карта', mapCity: 'Ночной город', mapSand: 'Песчаные дюны', hpFrame: 'Рама', hpArm: 'Маятник', hpFork: 'Вилка', hpTire: 'Шина', dmgRepair: 'Ремонт', dmgOk: 'Всё цело', cleanLand: 'Чистое приземление', hardLand: 'Жёсткое приземление!', flatTire: 'Шина пробита!', reasonFrame: 'Рама треснула', reasonArm: 'Маятник треснул', reasonFork: 'Вилка сломалась', reasonFace: 'Приземлился на перед — перекинуло', reasonFlip: 'Приземлился вверх колёсами', reasonWall: 'Влетел в стенку ямы', reasonLoop: 'Перекинуло через спину', km: 'км', stuntNote: 'Стант: держишь — мотоцикл сам поднимается и газует, отпустил — перестаёт. Нажал снова — снова едет.',
      clRet: 'Сцепление само возвращается (отпустил палец — отпустил рычаг)', clRetTime: 'Скорость возврата сцепления',
      ledWhere: 'Где светит LED', led: { under: 'Под двигателем', wheels: 'Колёса', fork: 'Вилка', tail: 'Хвост', frame: 'Рама' }, ledNeed: 'Сначала купи неон — потом выберешь, куда его ставить',
      fender: 'Заднее крыло', wear: 'Стёртость', repair: 'Отремонтировать', repaired: 'Крыло как новое', fenderOk: 'Целое',
      brkT: 'Настройка тормозов', brkForce: 'Сила торможения', brkSoft: 'Плавность тормоза', brkTip: 'Опускание назад с козла', brkReset: 'Сбросить',
      adminBtn: 'Админ-панель', password: 'Пароль', wrongPwd: 'Неверный пароль', scrape: 'КРЫЛО!',
      cats: { exhaust: 'Выхлоп', intake: 'Фильтр', head: 'Портинг', bore: 'Цилиндр', ecu: 'Прошивка', battery: 'Батарея', controller: 'Контроллер', sprocket: 'Звезда', clutch: 'Сцепление', flywheel: 'Маховик', tires: 'Резина', weight: 'Облегчение', rollers: 'Грузики вариатора', cspring: 'Пружина сцепления', variator: 'Вариатор', belt: 'Ремень', guards: 'Защита', extras: 'Обвес', brakes: 'Тормоза', suspension: 'Подвеска', fendermat: 'Материал крыла',
        paint: 'Краска', paint2: 'Рама и диски', stickers: 'Наклейки', plate: 'Номер', neon: 'Неон', light: 'Фара', seat: 'Сиденье', helmet: 'Шлем' },
    },
    en: {
      title: 'NIGHT STUNT', sub: 'wheelies through the night city',
      play: 'PLAY', garage: 'GARAGE', settings: 'SETTINGS', mStunt: 'STUNT', mCourier: 'COURIER', mCourierS: 'Village deliveries: holes, bumps, oncoming traffic', mRace: 'ENDURO RACE', mRaceS: '6 riders · prize for 1st and 2nd', settingsS: 'Settings', mapS: 'Map', stuntMapS: 'Wheelies & tricks · ',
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
      best: 'Best wheelie', dist: 'Distance', earned: 'Earned', shopName: 'GROCERY', cHint: 'Deliver the groceries to the house with the yellow pin and stop there. No jumps or wheelies or they fall out. Oncoming bike: tap SHOULDER (X).', rHint: 'Wait for the countdown, then go! Money only for 1st and 2nd. Crash and you get back up, but lose time.', cItems: 'Groceries', cTo: 'to address', cOnc: '⚠ ONCOMING! Pull onto the shoulder', cLane: 'SHOULDER', cRoad: 'ROAD', cLost: 'Fell out of the bag!', cDone: 'DELIVERED', cFail: 'ORDER FAILED', cMissed: 'Rode past the address — customer gave up', cEmpty: 'Bag is empty — nothing to deliver', cTip: 'speed tip', cStop: 'Stop at the house', cHeadon: 'Head-on with an oncoming bike', cSpill: 'Crashed — groceries everywhere', cOrder: 'Order', cHouse: 'Address', cTime: 'Time', rPlace: 'Place', rFee: 'Race entry fee', rNoMoney: 'Not enough for the entry fee', rGo: 'GO!', rFinish: 'FINISH', rRes: 'RACE RESULT', rPrize: 'Prize', rUp: 'Getting up…', rNoPrize: 'No prize — money only for 1st and 2nd', rPlaceN: ' place', record: 'NEW RECORD!',
      hint1: 'Pull the clutch (slider down), go full throttle and dump the clutch up — the front lifts. Hold the angle with the throttle; the rear brake saves you.',
      wheelie: 'WHEELIE', power: 'Power', weight: 'Weight', grip: 'Tyre grip', torque: 'Torque', hp: 'hp', kg: 'kg',
      balance: 'balance point', money: 'Money',
      admin: 'ADMIN PANEL', adminOpen: 'Admin panel unlocked', adminMoney: 'Give money', adminSet: 'Set amount', adminPower: 'Bike power', adminGrip: 'Tyre grip', adminClutch: 'Clutch strength',
      adminGod: 'God mode (no crashes)', adminUnlock: 'Unlock everything free', adminReset: 'Reset admin settings', adminClose: 'Close', apply: 'OK', unlocked: 'Everything unlocked',
      notEnough: 'Not enough money', bought: 'Bought!', version: 'Version', aboutText: 'Realistic stunting: lift the front with throttle and a clutch dump, hold the angle with throttle and rear brake. Flip it and the run is over.',
      gear: 'GEAR', speed: 'km/h', rpm: 'rpm', customText: 'Custom text', number: 'Number', color: 'Colour', free: 'Free',
      elecNote: 'Electric: virtual clutch', cvtNote: 'CVT: no gears needed', stats: 'Stats',
      stunt: 'STUNT', stuntBtn: 'Stunt button (auto clutch kick to lift)', clMode: 'Clutch', clModeClutch: 'Clutch lever', clModeStunt: 'Stunt button', pose: 'POSE', poseSit: 'Seated', poseStand1: 'Standing: 1 foot on brake', poseStand2: 'Standing on seat', noBrakePose: 'No brake in this pose', noShiftPose: 'No gear shifts in this pose', map: 'Map', mapCity: 'Night city', mapSand: 'Sand dunes', hpFrame: 'Frame', hpArm: 'Swingarm', hpFork: 'Fork', hpTire: 'Tyre', dmgRepair: 'Repair', dmgOk: 'All intact', cleanLand: 'Clean landing', hardLand: 'Hard landing!', flatTire: 'Flat tyre!', reasonFrame: 'Frame cracked', reasonArm: 'Swingarm cracked', reasonFork: 'Fork broke', reasonFace: 'Landed on the nose and flipped', reasonFlip: 'Landed upside down', reasonWall: 'Hit the pit wall', reasonLoop: 'Looped out backwards', km: 'km', stuntNote: 'Stunt: hold it and the bike lifts and revs by itself, release and it stops. Press again to go again.',
      clRet: 'Clutch springs back (lift finger = release lever)', clRetTime: 'Clutch return speed',
      ledWhere: 'LED placement', led: { under: 'Under engine', wheels: 'Wheels', fork: 'Fork', tail: 'Tail', frame: 'Frame' }, ledNeed: 'Buy a neon first, then choose where it goes',
      fender: 'Rear fender', wear: 'Wear', repair: 'Repair', repaired: 'Fender like new', fenderOk: 'Intact',
      brkT: 'Brake tuning', brkForce: 'Braking force', brkSoft: 'Brake smoothness', brkTip: 'Tip back down from wheelie', brkReset: 'Reset',
      adminBtn: 'Admin panel', password: 'Password', wrongPwd: 'Wrong password', scrape: 'FENDER!',
      cats: { exhaust: 'Exhaust', intake: 'Air filter', head: 'Porting', bore: 'Cylinder', ecu: 'ECU', battery: 'Battery', controller: 'Controller', sprocket: 'Sprocket', clutch: 'Clutch', flywheel: 'Flywheel', tires: 'Tyres', weight: 'Weight', brakes: 'Brakes', rollers: 'Variator weights', cspring: 'Clutch spring', variator: 'Variator', belt: 'Belt', guards: 'Guards', extras: 'Extras', suspension: 'Suspension', fendermat: 'Fender material',
        paint: 'Paint', paint2: 'Frame & rims', stickers: 'Stickers', plate: 'Number', neon: 'Neon', light: 'Headlight', seat: 'Seat', helmet: 'Helmet' },
    },
  };

  Object.assign(L.ua.cats, { engine: 'Двигун (свап)', carb: 'Карбюратор', kit: 'Кіт / стиль', cdi: 'Запалювання (CDI)', plug: 'Свічка', oil: 'Масло', chain: 'Ланцюг', cage: 'Стант-клітка', bars: 'Кермо', mirrors: 'Дзеркала', rack: 'Багажник' });
  Object.assign(L.ru.cats, { engine: 'Двигатель (свап)', carb: 'Карбюратор', kit: 'Кит / стиль', cdi: 'Зажигание (CDI)', plug: 'Свеча', oil: 'Масло', chain: 'Цепь', cage: 'Стант-клетка', bars: 'Руль', mirrors: 'Зеркала', rack: 'Багажник' });
  Object.assign(L.en.cats, { engine: 'Engine (swap)', carb: 'Carburetor', kit: 'Kit / style', cdi: 'Ignition (CDI)', plug: 'Spark plug', oil: 'Oil', chain: 'Chain', cage: 'Stunt cage', bars: 'Handlebars', mirrors: 'Mirrors', rack: 'Rack' });
  L.ua.reasonSeize = 'Двигун заклинило від перегріву'; L.ru.reasonSeize = 'Двигатель заклинило от перегрева'; L.en.reasonSeize = 'Engine seized from overheating';
  L.ua.dirtLbl = 'Бруд'; L.ru.dirtLbl = 'Грязь'; L.en.dirtLbl = 'Dirt'; L.ua.toWash = 'час на мийку (Місто → Мийка)'; L.ru.toWash = 'пора на мойку (Город → Мойка)'; L.en.toWash = 'time for a wash (City → Car wash)';

  Object.assign(L.ua, { moreBikes: '+ Інші мотоцикли', moreBikesS: 'Купуються в Місті → Мотосалон', partsInShop: 'У гаражі лише ставиш куплене і налаштовуєш. Нові деталі — у магазині «Запчастини».', toParts: 'Відкрити магазин запчастин' });
  Object.assign(L.ru, { moreBikes: '+ Другие мотоциклы', moreBikesS: 'Покупаются в Городе → Мотосалон', partsInShop: 'В гараже только ставишь купленное и настраиваешь. Новые детали — в магазине «Запчасти».', toParts: 'Открыть магазин запчастей' });
  Object.assign(L.en, { moreBikes: '+ More bikes', moreBikesS: 'Buy them in City → Dealership', partsInShop: 'The garage is for installing what you own and tuning. Buy parts in the Parts shop.', toParts: 'Open parts shop' });
  Object.assign(L.ua, { stalled: 'ЗАГЛОХ — крути газ, щоб завести', cranking: 'ЗАВОДИМО…', sw_idle: 'бідні / низькі холості', sw_flood: 'захлинувся: багатий жиклер',
    ns_lean: 'НЕ ЗАВОДИТЬСЯ: бідна суміш на холостих (пілот / гвинт якості)', ns_flood: 'ЗАЛИВАЄ СВІЧКУ: суміш надто багата', ns_ign: 'НЕ ЗАВОДИТЬСЯ: запалювання збите', ns_tight: 'ПОРШЕНЬ ЗАКЛИНИЛО: циліндр розточено замало', ns_comp: 'НЕМА КОМПРЕСІЇ: циліндр розточено забагато', ns_unbored: 'Поршень Big Bore не стає — розточи циліндр у гаражі' });
  Object.assign(L.ru, { stalled: 'ЗАГЛОХ — крути газ, чтобы завести', cranking: 'ЗАВОДИМ…', sw_idle: 'бедный / низкий холостой', sw_flood: 'захлебнулся: богатый жиклёр',
    ns_lean: 'НЕ ЗАВОДИТСЯ: бедная смесь на холостых (пилот / винт качества)', ns_flood: 'ЗАЛИВАЕТ СВЕЧУ: смесь слишком богатая', ns_ign: 'НЕ ЗАВОДИТСЯ: зажигание сбито', ns_tight: 'ПОРШЕНЬ ЗАКЛИНИЛО: цилиндр расточен мало', ns_comp: 'НЕТ КОМПРЕССИИ: цилиндр расточен слишком', ns_unbored: 'Поршень Big Bore не встаёт — расточи цилиндр в гараже' });
  Object.assign(L.en, { stalled: 'STALLED — twist the throttle to start', cranking: 'CRANKING…', sw_idle: 'lean / low idle', sw_flood: 'flooded: main jet too rich',
    ns_lean: 'WON\'T START: idle mixture too lean', ns_flood: 'FLOODING THE PLUG: mixture too rich', ns_ign: 'WON\'T START: ignition timing off', ns_tight: 'PISTON SEIZED: bore too tight', ns_comp: 'NO COMPRESSION: bored too far', ns_unbored: 'Big bore piston won\'t fit — bore the cylinder in the garage' });

  const BIKES = [];
  // Мультяшні мотоцикли (Toon Bikes Pack). Геометрія задається в пікселях вихідного малюнка (t: масштаб і вісь заднього колеса)
  // і переводиться в "юніти" (300 юнітів = 1 м), початок — вісь заднього колеса, y вниз.
  // gp: голова вилки (вісь вилки йде від неї до переднього колеса), вісь маятника, полігони пера вилки й маятника (вони ходять окремо від рами).
  // tr: хід підвіски [перед, зад] (0 — жорстко). tl: хвіст, що гнеться [x кріплення, y низу, x кінчика].
  const nm3 = (ua, ru, en) => ({ ua, ru: ru || ua, en: en || ua });
  const SND = { mx: { cyl: 1, base: 0.5, rough: 0.6 } };
  function toon(o) {
    const T = o.t, P = ([x, y]) => [Math.round((x - T.rx) * T.s), Math.round((y - T.ry) * T.s)];
    const R = Math.round(T.R * T.s);
    o.photo = true; o.toon = true; o.R = R; o.Rf = R; o.wb = Math.round((T.fx - T.rx) * T.s); o.wheel = 'toon';
    const a = o.ap, gl = a.glow ? [P(a.glow[0])[0], P(a.glow[1])[0], P(a.glow[0])[1]] : [0, o.wb, -10];
    o.a = { lean: a.lean, hip: a.hipU || P(a.hip), grip: P(a.grip), peg: P(a.peg), light: P(a.light), can: a.can ? a.can.map(P) : null, tip: P(a.tip || a.light), glow: gl, plate: P(a.plate || [T.rx, T.ry - 200]), sticker: [0, -150, 100, 30, 0] };
    o.g = { head: P(o.gp.head), pivot: P(o.gp.pivot) };
    o.gpU = { fork: o.gp.fork.map(P), arm: o.gp.arm ? o.gp.arm.map(P) : null };
    o.trF = o.tr[0]; o.trR = o.tr[1];
    o.tail = o.tl ? [P([o.tl[0], 0])[0], P([0, o.tl[1]])[1], P([o.tl[2], 0])[0]] : [-2000, -2000, -2100];
    o.hue = T.hue;
    BIKES.push(o); return o;
  }
  toon({ id: 'bicycle', name: nm3('Велосипед «Рудий»', 'Велосипед «Рыжий»', 'Ginger bicycle'), type: 'bicycle', rk: 0.82, electric: true, pedal: true, price: 0, color: '#f7931e', paintable: true,
    t: { s: 0.40755, rx: 195.5, ry: 743.2, fx: 990.5, R: 216.7, hue: 0.08 }, crash: 80, tr: [0.8, 0],
    phys: { mass: 86, b: 0.42, h: 0.95, k: 0.3, Tmax: 16, rpmPeak: 900, rpmIdle: 0, rpmRed: 2900, gears: [9.2], Je: 0.004, Iw: 0.22, mu: 1.2, clutchK: 3.0, cdA: 0.45, electric: true },
    sound: { electric: true, silent: true },
    ap: { lean: 0.3, hip: [410, 300], grip: [800, 245], peg: [545, 745], light: [880, 300], glow: [[250, 745], [800, 745]] },
    gp: { head: [860, 320], pivot: [545, 745], fork: [[880, 500], [925, 485], [1020, 730], [1010, 775], [970, 780], [950, 755]], arm: null }, tl: null });
  toon({ id: 'kick', name: nm3('Електросамокат', 'Электросамокат', 'Electric kick scooter'), type: 'kick', rk: 0.84, electric: true, price: 450, color: '#7a7a7a',
    t: { s: 0.35521, rx: 232, ry: 821.1, fx: 1009, R: 145.9, hue: 0 }, crash: 58, tr: [0.35, 0],
    phys: { mass: 92, b: 0.48, h: 0.9, k: 0.3, Tmax: 13, rpmPeak: 2000, rpmIdle: 0, rpmRed: 4200, gears: [9], Je: 0.004, Iw: 0.1, mu: 1.1, clutchK: 3.0, cdA: 0.45, electric: true },
    sound: { electric: true },
    ap: { lean: 0.05, hipU: [130, -290], grip: [840, 215], peg: [500, 790], light: [880, 215], tip: [300, 760], glow: [[250, 840], [800, 840]] },
    gp: { head: [850, 240], pivot: [500, 820], fork: [[935, 640], [985, 625], [1065, 800], [1050, 845], [1000, 850], [975, 815]], arm: null }, tl: [360, 770, 150] });
  toon({ id: 'scooty', name: nm3('Моторолер «Бриз» 50', 'Мотороллер «Бриз» 50', 'Breeze 50 scooter'), type: 'scooter', carb: 'sc17', price: 1100, color: '#8ccfdd', paintable: true,
    t: { s: 0.55618, rx: 269, ry: 776, fx: 981, R: 131.9, hue: 0.52 }, crash: 60, tr: [0.7, 0.8],
    phys: { mass: 140, b: 0.38, h: 0.78, k: 0.36, Tmax: 7.2, rpmPeak: 7500, rpmIdle: 2000, rpmRed: 10500, gears: [24, 10], cvt: true, cvtSpeed: 14, Je: 0.006, Iw: 0.12, mu: 1.15, clutchK: 2.4, cdA: 0.55 },
    sound: { cyl: 1, base: 0.72, rough: 0.9, twoStroke: true },
    ap: { lean: 0.08, hip: [390, 425], grip: [720, 290], peg: [650, 735], light: [895, 285], tip: [200, 790], can: [[330, 790], [200, 790]], glow: [[280, 800], [600, 800]] },
    gp: { head: [925, 660], pivot: [450, 760], fork: [[915, 680], [955, 660], [1000, 770], [990, 795], [960, 795], [935, 760]], arm: null }, tl: [200, 600, 110] });
  toon({ id: 'dirt', name: nm3('Кросовик «Апельсин» 250', 'Кроссовик «Апельсин» 250', 'Orange 250 dirt bike'), type: 'dirt', mount: 'mx', engine: 'mx250', carb: 'pwk38', price: 4800, color: '#f0811a', paintable: true,
    t: { s: 0.56203, rx: 188.3, ry: 774.4, fx: 978.3, R: 237.9, hue: 0.08 }, crash: 78, tr: [1.3, 1.3],
    phys: { mass: 178, b: 0.62, h: 0.86, k: 0.37, Tmax: 28, rpmPeak: 9000, rpmIdle: 1900, rpmRed: 13000, gears: [24, 18, 14.5, 12, 10.3], Je: 0.018, Iw: 0.62, mu: 1.35, clutchK: 2.7, cdA: 0.6 },
    sound: SND.mx,
    ap: { lean: 0.42, hip: [420, 365], grip: [705, 228], peg: [470, 700], light: [835, 330], tip: [90, 470], can: [[200, 480], [90, 470]], glow: [[300, 660], [800, 660]] },
    gp: { head: [805, 255], pivot: [425, 690], fork: [[880, 592], [950, 560], [1058, 752], [1042, 808], [980, 822], [920, 792]], arm: [[138, 700], [170, 688], [405, 638], [445, 652], [448, 728], [262, 792], [208, 818], [140, 808]] }, tl: [300, 545, 55] });
  toon({ id: 'cruiser', name: nm3('Круізер «Блюз» 883', 'Круизер «Блюз» 883', 'Blues 883 cruiser'), type: 'cruiser', mount: 'vtw', engine: 'vt883', carb: 'cv40', price: 9500, color: '#1a95c8', paintable: true,
    t: { s: 0.67688, rx: 271, ry: 657, fx: 989, R: 184.7, hue: 0.54 }, crash: 64, tr: [0.8, 0.7],
    phys: { mass: 320, b: 0.56, h: 0.76, k: 0.45, Tmax: 70, rpmPeak: 3500, rpmIdle: 900, rpmRed: 6000, gears: [19, 12.5, 9, 7.1, 5.8], Je: 0.09, Iw: 0.9, mu: 1.3, clutchK: 2.4, cdA: 0.7 },
    sound: { cyl: 2, base: 0.26, rough: 0.95, twin: true },
    ap: { lean: 0.15, hip: [470, 440], grip: [670, 295], peg: [760, 640], light: [940, 380], tip: [225, 690], can: [[430, 690], [225, 690]], glow: [[420, 740], [780, 740]] },
    gp: { head: [835, 368], pivot: [440, 620], fork: [[845, 525], [925, 500], [1025, 650], [990, 695], [950, 690], [905, 640], [830, 700], [800, 690], [812, 600]], arm: [[232, 598], [320, 590], [430, 598], [448, 640], [330, 660], [300, 664], [232, 664]] }, tl: [420, 560, 110] });
  toon({ id: 'sport', name: nm3('Спортбайк «Червоний» 600', 'Спортбайк «Красный» 600', 'Red 600 sportbike'), type: 'sport', price: 17000, color: '#cc0000', paintable: true,
    t: { s: 0.563, rx: 217, ry: 691, fx: 963, R: 161, hue: 0 }, crash: 70, tr: [0.9, 0.9],
    phys: { mass: 228, b: 0.6, h: 0.68, k: 0.4, Tmax: 66, rpmPeak: 11500, rpmIdle: 1300, rpmRed: 14000, gears: [14, 10.5, 8.6, 7.4, 6.6, 6], Je: 0.04, Iw: 0.7, mu: 1.35, clutchK: 2.4, cdA: 0.42 },
    sound: { cyl: 4, base: 0.32, rough: 0.25 },
    ap: { lean: 0.85, hip: [420, 405], grip: [800, 350], peg: [500, 600], light: [1000, 440], tip: [190, 650], can: [[300, 640], [190, 650]], glow: [[450, 770], [780, 770]] },
    gp: { head: [880, 475], pivot: [460, 665], fork: [[905, 605], [945, 590], [990, 690], [972, 712], [945, 705]], arm: [[165, 630], [250, 550], [370, 600], [470, 640], [475, 720], [400, 700], [260, 690], [190, 700], [170, 690]] }, tl: [330, 480, 115] });
  for (const b of BIKES) { b.phys.crash = b.crash; }
  // старі мотоцикли (до фото-оновлення): ціни для компенсації
  const OLD_BIKES = { alpha: 900, delta: 900, jog: 1200, ycf125: 2400, regul: 3200, talaria: 6800, crf450: 9500, yz450: 9800, ktm450: 10800, smc690: 14500, cbr1000: 30000, m1000rr: 38000, scooter: 900, pit: 2200, emoto: 6500, moto: 11000, sport: 18000, naked: 32000, delta50: 1100, delta110: 1700, izh: 2800 };
  const COLORS = ['#e3262b', '#ff8a00', '#ffd400', '#7cff4f', '#18c964', '#2ec4b6', '#1f6bff', '#0d1b4c', '#9b30ff', '#ff3ea5', '#f4f4f4', '#9aa3ad', '#1b1b1f', '#c9a24a'];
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
    rollers: { group: 'engine', only: ['scooter'], items: [
      { id: 'stock', name: { ua: 'Стокові ролики 12 г', ru: 'Стоковые ролики 12 г', en: 'Stock rollers 12 g' }, price: 0 },
      { id: 'r10', name: { ua: 'Грузики 10 г', ru: 'Грузики 10 г', en: 'Weights 10 g' }, price: 350, eff: { gear: 1.07 } },
      { id: 'r8', name: { ua: 'Грузики 8 г (разгін)', ru: 'Грузики 8 г (разгон)', en: 'Weights 8 g (launch)' }, price: 650, eff: { gear: 1.14 } },
      { id: 'r14', name: { ua: 'Важкі 14 г (швидкість)', ru: 'Тяжёлые 14 г (скорость)', en: 'Heavy 14 g (top speed)' }, price: 450, eff: { gear: 0.93 } },
    ] },
    cspring: { group: 'engine', only: ['scooter'], items: [
      { id: 'stock', name: { ua: 'Стокова пружина зчеплення', ru: 'Стоковая пружина сцепления', en: 'Stock clutch spring' }, price: 0 },
      { id: 'sp1', name: { ua: 'Посилена пружина +10%', ru: 'Усиленная пружина +10%', en: 'Stiffer spring +10%' }, price: 300, eff: { clutch: 1.12 } },
      { id: 'sp2', name: { ua: 'Спорт-пружина + контр-пружина', ru: 'Спорт-пружина + контр-пружина', en: 'Sport + contra spring' }, price: 700, eff: { clutch: 1.25, red: 300 } },
    ] },
    variator: { group: 'engine', only: ['scooter'], items: [
      { id: 'stock', name: { ua: 'Стоковий варіатор', ru: 'Стоковый вариатор', en: 'Stock variator' }, price: 0 },
      { id: 'kit', name: { ua: 'Тюнінг-варіатор (кіт)', ru: 'Тюнинг-вариатор (кит)', en: 'Variator kit' }, price: 1400, eff: { gear: 1.08, clutch: 1.08, Je: 0.92 } },
      { id: 'race', name: { ua: 'Гоночний варіатор', ru: 'Гоночный вариатор', en: 'Race variator' }, price: 2800, eff: { gear: 1.14, clutch: 1.18, Je: 0.82 } },
    ] },
    belt: { group: 'engine', only: ['scooter'], items: [
      { id: 'stock', name: { ua: 'Стоковий ремінь', ru: 'Стоковый ремень', en: 'Stock belt' }, price: 0 },
      { id: 'kev', name: { ua: 'Посилений кевларовий ремінь', ru: 'Усиленный кевларовый ремень', en: 'Kevlar belt' }, price: 500, eff: { clutch: 1.15 } },
    ] },
    head: { group: 'engine', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Без портингу', ru: 'Без портинга', en: 'No porting' }, price: 0 },
      { id: 'port1', name: { ua: 'Портинг ГБЦ', ru: 'Портинг ГБЦ', en: 'Head porting' }, price: 1400, eff: { power: 1.1, red: 500 } },
      { id: 'port2', name: { ua: 'Портинг + полірування', ru: 'Портинг + полировка', en: 'Port & polish' }, price: 2800, eff: { power: 1.17, red: 900 } },
    ] },
    bore: { group: 'engine', noElectric: true, items: [
      { id: 'stock', name: { ua: 'Стоковий циліндр', ru: 'Стоковый цилиндр', en: 'Stock cylinder' }, price: 0 },
      { id: 'big', name: { ua: 'Поршнева Big Bore (потрібна розточка)', ru: 'Поршневая Big Bore (нужна расточка)', en: 'Big bore kit (needs boring)' }, price: 3200, eff: { mass: 1 } },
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
    brakes: { group: 'chassis', items: [
      { id: 'stock', name: { ua: 'Стокові гальма', ru: 'Стоковые тормоза', en: 'Stock brakes' }, price: 0 },
      { id: 'soft', name: { ua: 'М\'які колодки (плавне)', ru: 'Мягкие колодки (плавное)', en: 'Soft pads (smooth)' }, price: 300, eff: { brake: 0.9, bsoft: 0.25 } },
      { id: 'pads', name: { ua: 'Спорт-колодки', ru: 'Спорт-колодки', en: 'Sport pads' }, price: 450, eff: { brake: 1.2 } },
      { id: 'abs', name: { ua: 'Гальма з ABS', ru: 'Тормоза с ABS', en: 'ABS brakes' }, price: 1700, eff: { brake: 1.3, bsoft: 0.3 } },
      { id: 'steel', name: { ua: 'Армовані шланги + диск', ru: 'Армированные шланги + диск', en: 'Braided lines + disc' }, price: 1100, eff: { brake: 1.45 } },
      { id: 'big', name: { ua: 'Великий диск, 4-поршневий', ru: 'Большой диск, 4-поршневой', en: 'Big disc, 4-piston' }, price: 2300, eff: { brake: 1.8 } },
    ] },
    suspension: { group: 'chassis', items: [
      { id: 'stock', name: { ua: 'Стокова підвіска', ru: 'Стоковая подвеска', en: 'Stock suspension' }, price: 0 },
      { id: 'soft', name: { ua: 'М\'яка (плавний козел)', ru: 'Мягкая (плавный козёл)', en: 'Soft (smooth wheelie)' }, price: 700, eff: { damp: 1.5, sus: 1.15 } },
      { id: 'sport', name: { ua: 'Спорт-амортизатор', ru: 'Спорт-амортизатор', en: 'Sport shock' }, price: 1500, eff: { damp: 2.1, sus: 1.35 } },
      { id: 'race', name: { ua: 'Гоночна, регульована', ru: 'Гоночная, регулируемая', en: 'Race, adjustable' }, price: 3200, eff: { damp: 2.8, sus: 1.6 } },
    ] },
    fendermat: { group: 'chassis', items: [
      { id: 'stock', name: { ua: 'Пластикове крило', ru: 'Пластиковое крыло', en: 'Plastic fender' }, price: 0 },
      { id: 'flex', name: { ua: 'Гнучке крило (еластичне)', ru: 'Гибкое крыло (эластичное)', en: 'Flex fender (elastic)' }, price: 500, eff: { fcap: 1.35, fk: 0.75 } },
      { id: 'steel', name: { ua: 'Сталева дуга', ru: 'Стальная дуга', en: 'Steel loop' }, price: 1200, eff: { fcap: 1.9, fk: 1.5 } },
      { id: 'carbon', name: { ua: 'Карбонове, посилене', ru: 'Карбоновое, усиленное', en: 'Reinforced carbon' }, price: 2600, eff: { fcap: 2.6, fk: 1.2, mass: -2 } },
    ] },
    guards: { group: 'look', not: ['scooter'], items: [
      { id: 'none', name: { ua: 'Без захисту', ru: 'Без защиты', en: 'No guards' }, price: 0 },
      { id: 'hand', name: { ua: 'Захист рук', ru: 'Защита рук', en: 'Hand guards' }, price: 220 },
      { id: 'skid', name: { ua: 'Захист двигуна (щиток)', ru: 'Защита двигателя (щиток)', en: 'Skid plate' }, price: 380 },
      { id: 'both', name: { ua: 'Захист рук + двигуна', ru: 'Защита рук + двигателя', en: 'Hand guards + skid plate' }, price: 560 },
    ] },
    extras: { group: 'look', only: ['scooter'], items: [
      { id: 'none', name: { ua: 'Без обвісу', ru: 'Без обвеса', en: 'No extras' }, price: 0 },
      { id: 'screen', name: { ua: 'Вітрове скло', ru: 'Ветровое стекло', en: 'Windscreen' }, price: 260 },
      { id: 'case', name: { ua: 'Кофр', ru: 'Кофр', en: 'Top case' }, price: 340 },
      { id: 'both', name: { ua: 'Скло + кофр', ru: 'Стекло + кофр', en: 'Screen + top case' }, price: 540 },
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
    seat: { group: 'look', color: true, list: ['#232323', '#7a1a1a', '#1d3a8a', '#5a3a22', '#e8e8e8', '#e3262b', '#2ec4b6'], price: 150 },
    helmet: { group: 'look', color: true, list: ['#f4f4f4', '#1b1b1f', '#e3262b', '#ffd400', '#1f6bff', '#7cff4f', '#ff3ea5', '#9b30ff', '#ff8a00'], price: 150 },
  };
  const GROUPS = { engine: ['exhaust', 'intake', 'head', 'bore', 'ecu', 'battery', 'controller', 'variator', 'rollers', 'cspring', 'belt'], chassis: ['sprocket', 'clutch', 'flywheel', 'tires', 'weight', 'brakes', 'suspension', 'fendermat'], look: ['paint', 'paint2', 'stickers', 'plate', 'guards', 'extras', 'neon', 'light', 'seat', 'helmet'] };

  // ---------- двигуни (свап), карбюратори, кіти, дрібні деталі
  // eng: cc, T (момент), pk (пікові об/хв), idle, red, m (маса двигуна, кг), st (2-тактний), d (оптимальний карб, мм), snd
  const N = (ua, ru, en) => ({ ua, ru: ru || ua, en: en || ua });
  PARTS.engine = { group: 'engine', needMount: true, items: [
    { id: 'fmb50', fit: ['hor'], name: N('139FMB 50 см³'), price: 600, eng: { cc: 50, T: 6.5, pk: 7000, idle: 1700, red: 9000, m: 22, d: 16, snd: { cyl: 1, base: 0.72, rough: 0.75 } } },
    { id: 'fmd72', fit: ['hor'], name: N('1P47FMD 72 см³'), price: 850, eng: { cc: 72, T: 8, pk: 7000, idle: 1650, red: 9000, m: 23, d: 17, snd: { cyl: 1, base: 0.68, rough: 0.72 } } },
    { id: 'fmh110', fit: ['hor'], name: N('152FMH 110 см³'), price: 1200, eng: { cc: 110, T: 10.5, pk: 7000, idle: 1600, red: 9200, m: 25, d: 19, snd: { cyl: 1, base: 0.62, rough: 0.7 } } },
    { id: 'fmi125', fit: ['hor'], name: N('154FMI 125 см³'), price: 1600, eng: { cc: 125, T: 12, pk: 7500, idle: 1600, red: 9600, m: 26, d: 21, snd: { cyl: 1, base: 0.6, rough: 0.7 } } },
    { id: 'yx140', fit: ['hor'], name: N('YX 140 см³'), price: 2300, eng: { cc: 140, T: 16, pk: 7500, idle: 1700, red: 10000, m: 27, d: 26, snd: { cyl: 1, base: 0.55, rough: 0.75 } } },
    { id: 'yx160', fit: ['hor'], name: N('YX 160 см³ (2 клапани)'), price: 3100, eng: { cc: 160, T: 18, pk: 8000, idle: 1700, red: 10500, m: 28, d: 26, snd: { cyl: 1, base: 0.52, rough: 0.72 } } },
    { id: 'zs190', fit: ['hor'], name: N('Zongshen W190'), price: 4000, eng: { cc: 190, T: 20, pk: 8000, idle: 1600, red: 10500, m: 31, d: 28, snd: { cyl: 1, base: 0.48, rough: 0.7 } } },
    { id: 'dt190', fit: ['hor'], name: N('Daytona Anima 190 (4 клапани)'), price: 5600, eng: { cc: 190, T: 22, pk: 8800, idle: 1700, red: 12000, m: 31, d: 30, snd: { cyl: 1, base: 0.46, rough: 0.62 } } },
    { id: 'dt212', fit: ['hor'], name: N('Daytona Anima 212'), price: 6800, eng: { cc: 212, T: 24.5, pk: 8800, idle: 1700, red: 12000, m: 32, d: 32, snd: { cyl: 1, base: 0.44, rough: 0.62 } } },
    { id: 'mx250', fit: ['mx'], name: N('250 см³ 4Т (кросовий)', '250 см³ 4Т (кроссовый)', '250cc 4T (MX)'), price: 3600, eng: { cc: 250, T: 28, pk: 9000, idle: 1900, red: 13000, m: 30, d: 37, snd: { cyl: 1, base: 0.5, rough: 0.6 } } },
    { id: 'mx300', fit: ['mx'], name: N('300 см³ 2Т', '300 см³ 2Т', '300cc 2T'), price: 4800, eng: { cc: 300, T: 38, pk: 7500, idle: 1700, red: 10000, m: 27, d: 38, st: true, snd: { cyl: 1, base: 0.5, rough: 0.85, twoStroke: true } } },
    { id: 'mx450', fit: ['mx'], name: N('450 см³ 4Т'), price: 6200, eng: { cc: 450, T: 46, pk: 7800, idle: 1800, red: 11500, m: 34, d: 39, snd: { cyl: 1, base: 0.45, rough: 0.55 } } },
    { id: 'mx500', fit: ['mx'], name: N('500 см³ 2Т (монстр)', '500 см³ 2Т (монстр)', '500cc 2T (monster)'), price: 8800, eng: { cc: 500, T: 58, pk: 6500, idle: 1600, red: 8800, m: 33, d: 40, st: true, snd: { cyl: 1, base: 0.4, rough: 0.9, twoStroke: true } } },
    { id: 'j5', fit: ['izh'], name: N('ІЖ Юпітер-5, 350 см³ 2Т, 2 цил.', 'ИЖ Юпитер-5, 350 см³ 2Т, 2 цил.', 'IZh Jupiter-5, 350cc 2T twin'), price: 1500, eng: { cc: 350, T: 31, pk: 5300, idle: 1200, red: 6800, m: 40, d: 28, st: true, snd: { cyl: 2, base: 0.42, rough: 0.8, twoStroke: true, twin: true } } },
    { id: 'p5', fit: ['izh'], name: N('ІЖ Планета-5, 350 см³ 2Т', 'ИЖ Планета-5, 350 см³ 2Т', 'IZh Planeta-5, 350cc 2T'), price: 1400, eng: { cc: 350, T: 33, pk: 4800, idle: 1100, red: 6200, m: 38, d: 30, st: true, snd: { cyl: 1, base: 0.4, rough: 0.9, twoStroke: true } } },
    { id: 'j5s', fit: ['izh'], name: N('Юпітер-5 спорт (розточка, ступ. 4)', 'Юпитер-5 спорт (расточка)', 'Jupiter-5 sport (bored)'), price: 3400, eng: { cc: 380, T: 37, pk: 5900, idle: 1300, red: 7600, m: 40, d: 32, st: true, snd: { cyl: 2, base: 0.4, rough: 0.85, twoStroke: true, twin: true } } },
    { id: 'vt883', fit: ['vtw'], name: N('V-twin 883 см³'), price: 4200, eng: { cc: 883, T: 70, pk: 3500, idle: 900, red: 6000, m: 62, d: 40, snd: { cyl: 2, base: 0.26, rough: 0.95, twin: true } } },
    { id: 'vt1200', fit: ['vtw'], name: N('V-twin 1200 см³'), price: 6900, eng: { cc: 1200, T: 96, pk: 3300, idle: 850, red: 5800, m: 70, d: 42, snd: { cyl: 2, base: 0.22, rough: 1, twin: true } } },
  ] };
  // d — дифузор, мм; j0 — жиклер з коробки; flat — плоский золотник (швидший відгук)
  PARTS.carb = { group: 'engine', needCarb: true, items: [
    { id: 'pz16', name: N('PZ16'), price: 200, d: 16, j0: 70 },
    { id: 'sc17', name: N('Dell\'Orto 17.5 (скутер)', 'Dell\'Orto 17.5 (скутер)', 'Dell\'Orto 17.5 (scooter)'), price: 450, d: 17.5, j0: 72 },
    { id: 'pz19', name: N('PZ19'), price: 250, d: 19, j0: 85 },
    { id: 'vm22', name: N('Mikuni VM22'), price: 900, d: 22, j0: 98, q: 1 },
    { id: 'pz22', name: N('PZ22'), price: 320, d: 22, j0: 96 },
    { id: 'pz26', name: N('PZ26'), price: 420, d: 26, j0: 115 },
    { id: 'k62', name: N('К-62 (ІЖ)', 'К-62 (ИЖ)', 'K-62 (IZh)'), price: 350, d: 28, j0: 140 },
    { id: 'pe28', name: N('PE28'), price: 650, d: 28, j0: 125 },
    { id: 'pwk28', name: N('PWK 28'), price: 1100, d: 28, j0: 125, flat: true },
    { id: 'pwk30', name: N('PWK 30'), price: 1300, d: 30, j0: 132, flat: true },
    { id: 'pwk34', name: N('PWK 34'), price: 1700, d: 34, j0: 148, flat: true },
    { id: 'fcr37', name: N('FCR 37 (з прискорювачем)', 'FCR 37 (с ускорителем)', 'FCR 37 (accel pump)'), price: 2200, d: 37, j0: 168, flat: true, pump: true },
    { id: 'pwk38', name: N('PWK 38'), price: 2100, d: 38, j0: 165, flat: true },
    { id: 'fcr39', name: N('FCR 39 (з прискорювачем)', 'FCR 39 (с ускорителем)', 'FCR 39 (accel pump)'), price: 2600, d: 39, j0: 178, flat: true, pump: true },
    { id: 'pwk40', name: N('PWK 40'), price: 2500, d: 40, j0: 175, flat: true },
    { id: 'cv40', name: N('CV 40 (круізер)', 'CV 40 (круизер)', 'CV 40 (cruiser)'), price: 1400, d: 40, j0: 170 },
    { id: 'cv42', name: N('CV 42 (круізер)', 'CV 42 (круизер)', 'CV 42 (cruiser)'), price: 1900, d: 42, j0: 180 },
  ] };
  PARTS.kit = { group: 'chassis', onlyIds: [], items: [
    { id: 'stock', name: N('Стоковий вигляд', 'Стоковый вид', 'Stock look'), price: 0 },
    { id: 'cross', name: N('Кросовий кіт (зробити кросач)', 'Кроссовый кит (сделать кроссач)', 'Cross kit (make it a dirt bike)'), price: 2400, eff: { mass: -9, sus: 1.35, mu: 0.08, damp: 1.15, fcap: 1.15 } },
  ] };
  PARTS.cdi = { group: 'engine', needCarb: true, items: [
    { id: 'stock', name: N('Стокове запалювання', 'Стоковое зажигание', 'Stock ignition'), price: 0 },
    { id: 'race', name: N('Гоночний CDI (без обмежень)', 'Гоночный CDI (без ограничений)', 'Race CDI (no limiter)'), price: 650, eff: { red: 700 } },
  ] };
  PARTS.plug = { group: 'engine', needCarb: true, items: [
    { id: 'stock', name: N('Свічка стокова', 'Свеча стоковая', 'Stock plug'), price: 0 },
    { id: 'irid', name: N('Іридієва свічка', 'Иридиевая свеча', 'Iridium plug'), price: 160, eff: { power: 1.02 } },
  ] };
  PARTS.oil = { group: 'engine', noElectric: true, items: [
    { id: 'stock', name: N('Мінеральне масло', 'Минеральное масло', 'Mineral oil'), price: 0 },
    { id: 'semi', name: N('Напівсинтетика', 'Полусинтетика', 'Semi-synthetic'), price: 120 },
    { id: 'synth', name: N('Синтетика (менше гріється)', 'Синтетика (меньше греется)', 'Full synthetic (runs cooler)'), price: 260 },
  ] };
  PARTS.chain = { group: 'chassis', not: ['scooter', 'emoto', 'kick'], items: [
    { id: 'stock', name: N('Стоковий ланцюг', 'Стоковая цепь', 'Stock chain'), price: 0 },
    { id: 'oring', name: N('Ланцюг з сальниками', 'Цепь с сальниками', 'O-ring chain'), price: 300, eff: { power: 1.015 } },
    { id: 'gold', name: N('Золотий гоночний ланцюг', 'Золотая гоночная цепь', 'Gold race chain'), price: 650, eff: { power: 1.03, mass: -0.5 } },
  ] };
  PARTS.cage = { group: 'look', not: ['scooter'], items: [
    { id: 'none', name: N('Без клітки', 'Без клетки', 'No cage'), price: 0 },
    { id: 'cage', name: N('Стант-клітка (менше поломок)', 'Стант-клетка (меньше поломок)', 'Stunt cage (less damage)'), price: 750, eff: { mass: 4 } },
  ] };
  PARTS.bars = { group: 'look', items: [
    { id: 'stock', name: N('Стокове кермо', 'Стоковый руль', 'Stock bars'), price: 0 },
    { id: 'fat', name: N('Фетбар з перемичкою', 'Фэтбар с перемычкой', 'Fatbar with crossbar'), price: 280 },
  ] };
  PARTS.mirrors = { group: 'look', items: [
    { id: 'none', name: N('Без дзеркал', 'Без зеркал', 'No mirrors'), price: 0 },
    { id: 'round', name: N('Круглі дзеркала', 'Круглые зеркала', 'Round mirrors'), price: 90 },
  ] };
  PARTS.rack = { group: 'look', only: ['moped', 'moped2', 'izh', 'scooter'], items: [
    { id: 'none', name: N('Без багажника', 'Без багажника', 'No rack'), price: 0 },
    { id: 'rack', name: N('Хромований багажник', 'Хромированный багажник', 'Chrome rack'), price: 140, eff: { mass: 2 } },
  ] };
  GROUPS.engine.unshift('engine', 'carb'); GROUPS.engine.push('cdi', 'plug', 'oil');
  GROUPS.chassis.unshift('kit'); GROUPS.chassis.push('chain');
  GROUPS.look.push('cage', 'bars', 'mirrors', 'rack');
  const itemFits = (it, bike) => !it.fit || it.fit.includes(bike.mount);
  const ENG = id => PARTS.engine.items.find(i => i.id === id);
  const CARB = id => PARTS.carb.items.find(i => i.id === id);
  // моди впуску/випуску хочуть більший жиклер
  function jetMods(tune) { const e = tune.eq; return (e.intake === 'pod' ? 4 : e.intake === 'pod2' ? 8 : 0) + (e.exhaust === 'straight' || e.exhaust === 'carbon' ? 4 : e.exhaust === 'titan' ? 6 : 0) + (e.bore === 'big' ? 6 : 0) + (e.head === 'port2' ? 3 : 0); }
  function engOf(bike, tune) { return bike.mount ? ENG(tune.eq.engine) || ENG(bike.engine) : null; }
  function jetOpt(bike, tune, carbId) {
    const c = CARB(carbId || tune.eq.carb), e = engOf(bike, tune); if (!c) return 0;
    const cc = e ? e.eng.cc : (bike.type === 'scooter' ? 50 : 150), st = e ? e.eng.st : bike.sound && bike.sound.twoStroke;
    return Math.round((c.d * 4 + cc * 0.08 + jetMods(tune)) * (st ? 1.06 : 1) / 2) * 2;
  }
  function clipOpt(tune) { const m = jetMods(tune); return m >= 10 ? 4 : 3; }
  function ignOpt(tune) { return tune.eq.cdi === 'race' ? 2 : 0; }
  const carbSize = r => r < 1 ? 1 - 0.75 * Math.pow(1 - r, 1.3) : 1 + 0.35 * (r - 1) - 1.1 * (r - 1) * (r - 1);
  // пілотний жиклер (холості й до 1/4 газу)
  function pjOpt(bike, tune, carbId) {
    const c = CARB(carbId || tune.eq.carb), e = engOf(bike, tune); if (!c) return 0;
    const st = e ? e.eng.st : bike.sound && bike.sound.twoStroke;
    return Math.round((22 + c.d * 0.55 + (st ? 3 : 0) + (tune.eq.bore === 'big' ? 2 : 0)) / 2) * 2;
  }
  // розточка під поршень Big Bore: c — зазор поршень/циліндр, мм (норма 0.04–0.07), oval — овальність
  function boreCalc(bike, tune) {
    if (tune.eq.bore !== 'big') return null;
    const b = tune.boreS || {};
    if (!b.done) return { pf: 1, heat: 0, smoke: 0, startPen: 0, noStart: 'unbored', c: 0, oval: 0 };
    const c = b.c, oval = b.oval || 0;
    let pf = 1.22, heat = 0, smoke = 0, startPen = 0, noStart = null;
    if (c < 0.015) noStart = 'tight';
    else if (c < 0.035) { heat += (0.035 - c) * 45; pf *= 1 - (0.035 - c) * 4; }
    else if (c > 0.08) { const x = c - 0.08; pf *= Math.max(0.25, 1 - x * 3.2); smoke += x * 6; startPen += x * 3; if (c > 0.32) noStart = 'comp'; }
    pf *= 1 - oval * 0.8; smoke += oval * 2; startPen += oval * 1.5; heat += oval * 0.4;
    return { pf, heat, smoke, startPen, noStart, c, oval };
  }
  // повний розрахунок карбюратора: потужність, відгук, перегрів, «затуп», провали, заводиться / глохне / захлинається
  function carbCalc(bike, tune) {
    const c = CARB(tune.eq.carb);
    if (!bike.carb || !c) return null;
    const e = engOf(bike, tune), dO = e ? e.eng.d : (bike.type === 'scooter' ? 17.5 : 30), pk = e ? e.eng.pk : bike.phys.rpmPeak;
    const sStock = carbSize(CARB(bike.carb).d / (bike.mount ? ENG(bike.engine).eng.d : dO));
    const r = c.d / dO, ct = tune.ct || {};
    const jo = jetOpt(bike, tune), jet = ct.jet || jo, eJ = (jet - jo) / jo;
    const pjo = pjOpt(bike, tune), pj = ct.pj || pjo, as = ct.as != null ? ct.as : 1.5, idl = ct.idle || 5;
    const eLow = (pj - pjo) / pjo - (as - 1.5) * 0.12; // суміш на низах: пілот + гвинт якості (викрутив — біднішає)
    const dc = (ct.clip || 3) - clipOpt(tune), eMid = eJ + dc * 0.03 + eLow * 0.25;
    const dI = (ct.ign || 0) - ignOpt(tune);
    const oil = tune.eq.oil === 'synth' ? 0.6 : tune.eq.oil === 'semi' ? 0.8 : 1;
    const bore = boreCalc(bike, tune);
    let pf = carbSize(r) / sStock;
    pf *= 1 - 3.5 * eJ * eJ + (eJ < 0 ? Math.min(0.02, -0.15 * eJ) : 0);
    pf *= 1 - 0.025 * Math.abs(dc);
    pf *= 1 - 0.6 * eLow * eLow;
    pf *= 1 - 0.006 * dI * dI + (dI > 0 && dI <= 2 ? 0.006 * dI : 0);
    if (tune.carbClog) pf *= 0.72;
    if (bore) pf *= bore.pf;
    const heat = (Math.max(0, -eMid - 0.05) * 8 + Math.max(0, dI - 3) * 0.15 + (dI < -4 ? 0.1 : 0) + (bore ? bore.heat : 0)) * oil;
    const bog = Math.max(0, eMid - 0.08) * 4 + Math.max(0, r - 1.2) * 1.5 + Math.max(0, eLow - 0.1) * 3;
    const hic = Math.max(0, -eMid - 0.06) * 3 + (tune.carbClog ? 0.4 : 0) / (tune.eq.plug === 'irid' ? 1.6 : 1);
    const lag = Math.max(0.015, 0.035 + 0.07 * Math.max(0, r - 1) + (c.flat ? -0.012 : 0.008) + (c.pump ? -0.008 : 0) + Math.max(0, -dI) * 0.003);
    // запуск: бідні холості не схоплюють, багаті — заливають свічку, збите запалювання — віддає в ногу
    const startQ = Math.max(0, Math.min(0.97, 0.95 - Math.max(0, -eLow - 0.12) * 3.2 - Math.max(0, eLow - 0.18) * 2.6 - Math.max(0, Math.abs(dI) - 6) * 0.13 - (tune.carbClog ? 0.15 : 0) - (bore ? bore.startPen : 0) - (idl <= 2 ? 0.2 : 0)));
    const noStart = bore && bore.noStart ? bore.noStart : startQ < 0.06 ? (Math.abs(dI) >= 11 ? 'ign' : eLow < 0 ? 'lean' : 'flood') : null;
    const stallIdle = Math.max(0, -eLow - 0.06) * 4 + (idl <= 3 ? (4 - idl) * 0.7 : 0);
    const flood = Math.max(0, eJ - 0.16) * 5 + Math.max(0, eLow - 0.3) * 2;
    return { pf: Math.max(0.2, pf), rpmShift: Math.max(-0.12, Math.min(0.12, (r - 1) * 0.15)) * pk, lag, heat, bog, hic, jo, jet, eJ, eMid, dc, dI, r,
      smoke: Math.max(0, eMid - 0.06) * 5 + Math.max(0, eLow - 0.15) * 2 + (bore ? bore.smoke : 0),
      pjo, pj, as, eLow, idle: idl, idleK: 1 + (idl - 5) * 0.07, startQ, noStart, stallIdle, flood, bore };
  }

  // фото-мотоцикли: вигляд не змінюємо — без наклейок, обвісу, перефарбовки рами
  const PHOTO_SKIP = ['paint2', 'stickers', 'seat', 'kit', 'guards', 'extras', 'cage', 'bars', 'mirrors', 'rack'];
  function catFits(cat, bike) {
    const c = PARTS[cat];
    if (c.noElectric && bike.electric) return false;
    if (c.onlyElectric && !bike.electric) return false;
    if (c.onlyElectric && bike.pedal) return false;
    if (c.only && !c.only.includes(bike.type)) return false;
    if (c.not && c.not.includes(bike.type)) return false;
    if (c.needMount && !bike.mount) return false;
    if (c.needCarb && !bike.carb) return false;
    if (c.onlyIds && !c.onlyIds.includes(bike.id)) return false;
    if (bike.photo && PHOTO_SKIP.includes(cat)) return false;
    if (cat === 'paint' && bike.photo && !bike.paintable) return false;
    return true;
  }

  function defaultTune(bike) {
    const t = { owned: {}, eq: {}, text: 'NIGHT', num: '77', led: { under: true }, wear: 0, hp: { frame: 1, arm: 1, fork: 1, tire: 1 }, brk: { force: 1, soft: 0.65, tip: 0.8 } };
    for (const cat in PARTS) {
      const c = PARTS[cat];
      if (c.color) {
        const def = cat === 'paint' ? bike.color : c.list[0];
        t.eq[cat] = def; t.owned[cat] = [def];
      } else { t.eq[cat] = c.items[0].id; t.owned[cat] = [c.items[0].id]; }
    }
    if (bike.engine) { t.eq.engine = bike.engine; t.owned.engine = [bike.engine]; }
    if (bike.carb) { t.eq.carb = bike.carb; t.owned.carb = [bike.carb]; }
    t.ct = { jet: bike.carb ? jetOpt(bike, t) : 0, clip: 3, ign: 0, pj: bike.carb ? pjOpt(bike, t) : 0, as: 1.5, idle: 5 }; t.ew = {}; t.dirt = 0; t.carbClog = false;
    return t;
  }

  const SETTINGS_DEFAULT = {
    lang: 'ua', quality: 'high', rain: false, particles: true, fps: false, zoom: 1, res: 1, shake: true, traffic: true,
    btnSize: 1, btnAlpha: 0.85, thrMode: 'slider', thrReturn: true, clRet: true, clRetTime: 0.2, map: 'city', stuntBtn: true, clMode: 'clutch', mirror: false, gearbox: 'manual',
    volume: 0.8, engVol: 0.8, sfxVol: 0.8, mute: false, units: 'kmh', showAngle: true, hints: true,
    layout: null,
  };
  const ADMIN_DEFAULT = { unlocked: false, power: 1, grip: 1, clutch: 1, god: false };

  function newSave() {
    const s = { v: 3, money: 300, bikes: { bicycle: defaultTune(BIKES[0]) }, ownedBikes: ['bicycle'], current: 'bicycle', best: 0, settings: Object.assign({}, SETTINGS_DEFAULT), admin: Object.assign({}, ADMIN_DEFAULT) };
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
        // перехід на мультяшні мотоцикли (v3): старі моделі прибрано, за них — компенсація 60% ціни
        if (!s.v || s.v < 3) {
          let refund = 0; const own = [];
          for (const id of s.ownedBikes || []) {
            if (BIKES.some(b => b.id === id)) { if (!own.includes(id)) own.push(id); continue; }
            refund += Math.round((OLD_BIKES[id] || 0) * 0.6);
          }
          if (!own.includes('bicycle')) own.unshift('bicycle');
          for (const id in s.bikes) if (!own.includes(id)) delete s.bikes[id];
          s.ownedBikes = own; s.money = (s.money || 0) + refund; s.refund = (s.refund || 0) + refund;
          if (!own.includes(s.current)) s.current = 'bicycle';
          s.v = 3;
        }
        s.ownedBikes = s.ownedBikes.filter(id => BIKES.some(b => b.id === id)); if (!s.ownedBikes.length) s.ownedBikes = ['bicycle'];
        if (!s.ownedBikes.includes(s.current)) s.current = s.ownedBikes[0];
        s.bikes = s.bikes || {};
        for (const b of BIKES) if (s.bikes[b.id]) {
          const d = defaultTune(b), t = s.bikes[b.id];
          for (const cat in PARTS) { if (!(cat in t.eq)) t.eq[cat] = d.eq[cat]; if (!t.owned[cat]) t.owned[cat] = d.owned[cat]; }
          if (!t.led) t.led = { under: true }; if (typeof t.wear !== 'number') t.wear = 0; if (!t.hp) t.hp = { frame: 1, arm: 1, fork: 1, tire: 1 }; t.brk = Object.assign({ force: 1, soft: 0.65, tip: 0.8 }, t.brk || {});
          if (b.engine && !ENG(t.eq.engine)) { t.eq.engine = b.engine; t.owned.engine = [b.engine]; }
          if (b.carb && !CARB(t.eq.carb)) { t.eq.carb = b.carb; t.owned.carb = [b.carb]; }
          if (!t.ct) t.ct = { jet: b.carb ? jetOpt(b, t) : 0, clip: 3, ign: 0 }; if (b.carb && !t.ct.pj) Object.assign(t.ct, { pj: pjOpt(b, t), as: 1.5, idle: 5 }); if (!t.ew) t.ew = {}; if (typeof t.dirt !== 'number') t.dirt = 0;
        }
        return s;
      }
    } catch (e) { /* немає localStorage */ }
    return newSave();
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }

  // Зібрати фізичні параметри з урахуванням тюнінгу та адмінки
  function buildSpec(bike, tune, admin, map) {
    const p = bike.phys;
    let sus = 1, bsoft = 0, damp = 1, fcap = 1, fk = 1, brake = 1, power = 1, mass = 0, mu = 0, gear = 1, clutch = 1, Je = 1, red = 0;
    for (const cat in PARTS) {
      const c = PARTS[cat];
      if (c.color || !catFits(cat, bike)) continue;
      const it = c.items.find(i => i.id === tune.eq[cat]);
      if (!it || !it.eff) continue;
      const e = it.eff;
      if (e.brake) brake *= e.brake; if (e.bsoft) bsoft += e.bsoft; if (e.sus) sus *= e.sus; if (e.damp) damp *= e.damp; if (e.fcap) fcap *= e.fcap; if (e.fk) fk *= e.fk; if (e.power) power *= e.power; if (e.mass) mass += e.mass; if (e.mu) mu += e.mu;
      if (e.gear) gear *= e.gear; if (e.clutch) clutch *= e.clutch; if (e.Je) Je *= e.Je; if (e.red) red += e.red;
    }
    // двигун (свап), карбюратор, знос двигуна, бруд
    const e = engOf(bike, tune), e0 = bike.mount ? ENG(bike.engine) : null;
    let T0 = p.Tmax, pk = p.rpmPeak, idle = p.rpmIdle, rr = p.rpmRed;
    if (e) { T0 = e.eng.T; pk = e.eng.pk; idle = e.eng.idle; rr = e.eng.red; mass += e.eng.m - e0.eng.m; }
    const cc = carbCalc(bike, tune), bc = cc ? cc.bore : (bike.electric ? null : boreCalc(bike, tune));
    if (cc) { power *= cc.pf; pk += cc.rpmShift; idle *= cc.idleK; } else if (bc) power *= bc.pf;
    const ew = e ? ((tune.ew || {})[e.id] || 0) : (tune.ew && tune.ew._ || 0);
    const dirt = tune.dirt || 0;
    power *= (1 - 0.45 * ew) * (1 - 0.05 * dirt); mass += 3 * dirt;
    const pw = power * (admin.power || 1);
    const R = bike.R / 300;
    const m = p.mass + mass;
    const Tmax = T0 * pw * (ew >= 1 ? 0.05 : 1);
    return {
      mass: m, b: p.b, h: p.h, k: p.k, R, Rf: (bike.Rf || bike.R) / 300, wb: bike.wb / 300,
      thrLag: cc ? cc.lag : 0.02, heat: cc ? cc.heat : 0, bog: cc ? cc.bog : 0, hic: cc ? cc.hic : 0, smoke: cc ? cc.smoke : 0, engWear: ew, engId: e ? e.id : '_',
      snd: e ? e.eng.snd : bike.sound, cage: tune.eq.cage === 'cage',
      startQ: cc ? cc.startQ : bc ? Math.max(0.1, 0.96 - bc.startPen) : 0.97, noStart: cc ? cc.noStart : bc ? bc.noStart : null, stallIdle: cc ? cc.stallIdle : 0, flood: cc ? cc.flood : 0,
      Tmax, rpmPeak: pk, rpmIdle: idle, rpmRed: rr + (bike.electric ? 0 : red),
      gears: p.gears.map(g => g * gear), cvt: !!p.cvt, cvtSpeed: p.cvtSpeed,
      Je: p.Je * Je, Iw: p.Iw, mu: (p.mu + mu) * (admin.grip || 1),
      clutchCap: Tmax * p.clutchK * clutch * (admin.clutch || 1), cdA: p.cdA, eta: 0.92,
      brakeT: m * 9.81 * R * 0.9 * brake * ((tune.brk && tune.brk.force) || 1), brakeSoft: Math.min(1.2, (tune.brk && tune.brk.soft != null ? tune.brk.soft : 0.65) + bsoft), brakeTip: ((tune.brk && tune.brk.tip != null) ? tune.brk.tip : 1) * (0.8 + 0.2 * brake) * ((tune.brk && tune.brk.force) || 1), crashAngle: p.crash * Math.PI / 180, pitchDamp: 0.5 * damp, fcap, landSafe: 7 * sus, hp: Object.assign({ frame: 1, arm: 1, fork: 1, tire: 1 }, tune.hp || {}), terrain: !!map && map !== 'city',
      electric: !!p.electric, god: !!admin.god, wear: tune.wear || 0, fenderK: 55 * fk,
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

  window.GameData = { L, BIKES, PARTS, GROUPS, COLORS, catFits, itemFits, carbCalc, boreCalc, jetOpt, pjOpt, clipOpt, ignOpt, engOf, ENG, CARB, defaultTune, load, save, newSave, buildSpec, hpOf, SETTINGS_DEFAULT, ADMIN_DEFAULT, KEY };
})();
