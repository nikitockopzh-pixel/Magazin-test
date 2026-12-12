// Магазини у вигляді сайтів (мотосалон, запчастини, барахолка), мийка з губкою, налаштування карбюратора.
(function () {
  let A = null; // API з game.js
  const T = {
    ua: {
      city: 'МІСТО', cityT: 'Куди поїдемо?', salon: 'Мотосалон', parts: 'Запчастини', flea: 'Барахолка', wash: 'Мийка',
      salonSub: 'Нові мотоцикли з гарантією', partsSub: 'Двигуни, карби, тюнінг', fleaSub: 'Б/у мотоцикли від людей', washSub: 'Губка, піна, блиск',
      cats: 'Категорії', hideCats: 'Сховати категорії', all: 'Усі', moped: 'Мопеди', cross: 'Крос / ендуро', scooter: 'Скутери', sport: 'Спорт', classic: 'Класика', electric: 'Електро', pit: 'Піт-байки', moto: 'Супермото',
      buy: 'Купити', inGarage: 'У гаражі ✓', choose: 'Вибрати', selected: 'Обраний', price: 'Ціна', specs: 'Характеристики', back: 'Назад',
      engine: 'Двигун', volume: 'Об\'єм', power: 'Потужність', mass: 'Маса', carb: 'Карбюратор', gears: 'Передач', topSpeed: 'Макс. швидкість', wheels: 'Колеса',
      hero: 'Нові надходження', heroT: 'Нова лінійка: від мопеда Альфа до BMW M 1000 RR — вже в салоні', balance: 'Баланс',
      forBike: 'Для мотоцикла', search: 'Пошук деталей…', fits: '✓ Підходить', notFits: '✕ Не підходить', install: 'Встановити', installed: 'Встановлено', owned: 'Куплено',
      boughtCarb: 'Карбюратор куплено. Налаштуй жиклери у гаражі → Двигун', boughtBore: 'Поршнева куплена. Розточи циліндр у гаражі → Двигун', boughtEng: 'Двигун встановлено. Перевір карбюратор і суміш!',
      fleaT: 'Оголошення: мотоцикли', refresh: 'Оновити', sell: 'Продати свій', sellT: 'Продати мотоцикл', sellBtn: 'Продати за', km: 'км', year: 'р.', haveIt: 'Вже маєш таку', lastBike: 'Не можна продати останній мотоцикл',
      issFrame: 'Тріснута рама', issArm: 'Тріснутий маятник', issFork: 'Погнута вилка', issTire: 'Пробита шина', issEng: 'Низька компресія', issCarb: 'Забитий карбюратор', issDirt: 'Дуже брудний', issFender: 'Стерте крило', issOk: 'У доброму стані',
      bonusParts: 'Є тюнінг', bargain: 'Торг', sold: 'Продано!', boughtUsed: 'Куплено! Відремонтуй поломки в гаражі',
      washT: 'Мийка «Блиск»', washStart: 'Помити', washRinse: 'Змити водою', washClean: 'Чистота', washDone: 'Мотоцикл блищить!', washAlready: 'Мотоцикл і так чистий', washHint: 'Три губкою по брудних місцях', washDirt: 'Бруд',
      carbT: 'Налаштування карбюратора', jet: 'Головний жиклер', clip: 'Голка (кліпса)', ign: 'Запалювання', mix: 'Суміш', lean: 'бідна', rich: 'багата', ok: 'норма', veryLean: 'дуже бідна!', veryRich: 'дуже багата',
      warnHeat: 'Перегрів! Двигун зношується і може заклинити', warnBog: 'Затуп при різкому газі', warnHic: 'Провали і постріли', warnSmoke: 'Чорний дим', recJet: 'Підказка майстра', resetCarb: 'Скинути на рекомендоване (+$40 майстру)',
      engState: 'Стан двигуна', overhaul: 'Капремонт', cleanCarb: 'Почистити карбюратор', carbClog: 'Карбюратор забитий: −28% потужності', carbSize: 'Розмір карба для двигуна', small: 'замалий', big: 'завеликий', good: 'добре',
      pj: 'Пілотний жиклер', pjHint: 'холості й до ¼ газу', asLbl: 'Гвинт якості', asHint: 'викрутив — біднішає', turns: 'об.', idleS: 'Гвинт холостих', idleHint: 'замало — глохне', clipHint: 'середній газ: вище — багатше', jetHint: 'повний газ', ignLbl: 'Кут випередження', ignHint: 'рано — детонація, пізно — тупить',
      lowCirc: 'Холості та низи', highCirc: 'Середній і повний газ', mixLow: 'Суміш на низах', mixHigh: 'Суміш на повному газі', startLbl: 'Запуск', warnStall: 'Глохне, коли скидаєш газ', warnFlood: 'Захлинається на повному газі, може заглухнути',
      boreT: 'Розточка циліндра (Big Bore)', borePiston: 'Поршень', boreStock: 'Сток', boreGot: 'Циліндр', boreGap: 'Зазор', boreOval: 'Овальність', boreState: 'Стан', boreHint: 'Норма зазору 0.035–0.080 мм. Замало — поршень заклинить, забагато — нема компресії.',
      boreNone: 'не розточено', boreTight: 'Затісно — поршень заклинить!', boreSnug: 'Тугувато: гріється, можна дорозточити', boreGood: 'Ідеально — поршень ходить як треба', boreLoose: 'Завеликий зазор: менше потужності, дим', boreScrap: 'Циліндр запоротий — нема компресії',
      boreGo: 'Розточити циліндр', boreMore: 'Дорозточити', boreNew: 'Новий циліндр', boreOn: 'Поставити Big Bore', boreOff: 'Повернути стоковий циліндр', boreIns: 'Вставити розточну головку', boreDone: 'Готово', boreCircle: 'Веди пальцем по колу',
      boreStep1: 'Встав розточну головку в циліндр', boreStep2: 'Крути пальцем по колу. Швидко — знімає більше, але б\'є в овал. Біля цілі — повільно!',
      advance: 'раннє', retard: 'пізнє', seized: 'Двигун заклинило — потрібен капремонт або новий двигун',
    },
    ru: {
      city: 'ГОРОД', cityT: 'Куда поедем?', salon: 'Мотосалон', parts: 'Запчасти', flea: 'Барахолка', wash: 'Мойка',
      salonSub: 'Новые мотоциклы с гарантией', partsSub: 'Двигатели, карбы, тюнинг', fleaSub: 'Б/у мотоциклы от людей', washSub: 'Губка, пена, блеск',
      cats: 'Категории', hideCats: 'Скрыть категории', all: 'Все', moped: 'Мопеды', cross: 'Кросс / эндуро', scooter: 'Скутеры', sport: 'Спорт', classic: 'Классика', electric: 'Электро', pit: 'Питбайки', moto: 'Супермото',
      buy: 'Купить', inGarage: 'В гараже ✓', choose: 'Выбрать', selected: 'Выбран', price: 'Цена', specs: 'Характеристики', back: 'Назад',
      engine: 'Двигатель', volume: 'Объём', power: 'Мощность', mass: 'Масса', carb: 'Карбюратор', gears: 'Передач', topSpeed: 'Макс. скорость', wheels: 'Колёса',
      hero: 'Новые поступления', heroT: 'Новая линейка: от мопеда Альфа до BMW M 1000 RR — уже в салоне', balance: 'Баланс',
      forBike: 'Для мотоцикла', search: 'Поиск деталей…', fits: '✓ Подходит', notFits: '✕ Не подходит', install: 'Установить', installed: 'Установлено', owned: 'Куплено',
      boughtCarb: 'Карбюратор куплен. Настрой жиклёры в гараже → Двигатель', boughtBore: 'Поршневая куплена. Расточи цилиндр в гараже → Двигатель', boughtEng: 'Двигатель установлен. Проверь карбюратор и смесь!',
      fleaT: 'Объявления: мотоциклы', refresh: 'Обновить', sell: 'Продать свой', sellT: 'Продать мотоцикл', sellBtn: 'Продать за', km: 'км', year: 'г.', haveIt: 'Уже есть такой', lastBike: 'Нельзя продать последний мотоцикл',
      issFrame: 'Треснутая рама', issArm: 'Треснутый маятник', issFork: 'Погнутая вилка', issTire: 'Пробитая шина', issEng: 'Низкая компрессия', issCarb: 'Забитый карбюратор', issDirt: 'Очень грязный', issFender: 'Стёртое крыло', issOk: 'В хорошем состоянии',
      bonusParts: 'Есть тюнинг', bargain: 'Торг', sold: 'Продано!', boughtUsed: 'Куплено! Отремонтируй поломки в гараже',
      washT: 'Мойка «Блеск»', washStart: 'Помыть', washRinse: 'Смыть водой', washClean: 'Чистота', washDone: 'Мотоцикл блестит!', washAlready: 'Мотоцикл и так чистый', washHint: 'Три губкой по грязным местам', washDirt: 'Грязь',
      carbT: 'Настройка карбюратора', jet: 'Главный жиклёр', clip: 'Игла (клипса)', ign: 'Зажигание', mix: 'Смесь', lean: 'бедная', rich: 'богатая', ok: 'норма', veryLean: 'очень бедная!', veryRich: 'очень богатая',
      warnHeat: 'Перегрев! Двигатель изнашивается и может заклинить', warnBog: 'Тупит при резком газе', warnHic: 'Провалы и выстрелы', warnSmoke: 'Чёрный дым', recJet: 'Подсказка мастера', resetCarb: 'Сбросить на рекомендованное (+$40 мастеру)',
      engState: 'Состояние двигателя', overhaul: 'Капремонт', cleanCarb: 'Почистить карбюратор', carbClog: 'Карбюратор забит: −28% мощности', carbSize: 'Размер карба для двигателя', small: 'маловат', big: 'великоват', good: 'хорошо',
      pj: 'Пилотный жиклёр', pjHint: 'холостой и до ¼ газа', asLbl: 'Винт качества', asHint: 'выкрутил — беднеет', turns: 'об.', idleS: 'Винт холостых', idleHint: 'мало — глохнет', clipHint: 'средний газ: выше — богаче', jetHint: 'полный газ', ignLbl: 'Угол опережения', ignHint: 'рано — детонация, поздно — тупит',
      lowCirc: 'Холостой и низы', highCirc: 'Средний и полный газ', mixLow: 'Смесь на низах', mixHigh: 'Смесь на полном газу', startLbl: 'Запуск', warnStall: 'Глохнет, когда сбрасываешь газ', warnFlood: 'Захлёбывается на полном газу, может заглохнуть',
      boreT: 'Расточка цилиндра (Big Bore)', borePiston: 'Поршень', boreStock: 'Сток', boreGot: 'Цилиндр', boreGap: 'Зазор', boreOval: 'Овальность', boreState: 'Состояние', boreHint: 'Норма зазора 0.035–0.080 мм. Мало — поршень заклинит, много — нет компрессии.',
      boreNone: 'не расточен', boreTight: 'Тесно — поршень заклинит!', boreSnug: 'Туговато: греется, можно дорасточить', boreGood: 'Идеально — поршень ходит как надо', boreLoose: 'Большой зазор: меньше мощности, дым', boreScrap: 'Цилиндр запорот — нет компрессии',
      boreGo: 'Расточить цилиндр', boreMore: 'Дорасточить', boreNew: 'Новый цилиндр', boreOn: 'Поставить Big Bore', boreOff: 'Вернуть стоковый цилиндр', boreIns: 'Вставить расточную головку', boreDone: 'Готово', boreCircle: 'Веди пальцем по кругу',
      boreStep1: 'Вставь расточную головку в цилиндр', boreStep2: 'Крути пальцем по кругу. Быстро — снимает больше, но бьёт в овал. У цели — медленно!',
      advance: 'раннее', retard: 'позднее', seized: 'Двигатель заклинило — нужен капремонт или новый двигатель',
    },
  };
  const t = k => { const L = T[A.lang()] || T.ua; return L[k] != null ? L[k] : T.ua[k] != null ? T.ua[k] : k; };
  const $ = id => document.getElementById(id);
  const CAT = { moped: 'moped', moped2: 'moped', dirt: 'cross', pit: 'pit', moto: 'moto', scooter: 'scooter', sport: 'sport', naked: 'sport', izh: 'classic', emoto: 'electric' };
  const CC = { scooter: 50, emoto: 0, sport: 1000, naked: 1000, moto: 690 };
  const DESC = {
    alpha: ['Народний мопед Motoland Alpha RX: 110 см³, 4 передачі, невибагливий і дешевий у ремонті. Ідеальна база для станту і свапу двигуна.', 'Народный мопед Motoland Alpha RX: 110 см³, 4 передачи, неприхотливый и дешёвый в ремонте. Идеальная база для станта и свапа двигателя.'],
    delta: ['Дельта з багажником і кошиком, стоковий 50 см³. Повільна, але на ній вчиться кожен. Під свап — аж до Daytona 190.', 'Дельта с багажником и корзиной, стоковый 50 см³. Медленная, но на ней учится каждый. Под свап — вплоть до Daytona 190.'],
    jog: ['Yamaha Jog: легкий двотактний скутер з варіатором. Козел ставиться газом з місця, але задній бризковик чиркає рано.', 'Yamaha Jog: лёгкий двухтактный скутер с вариатором. Козёл ставится газом с места, но задний брызговик чиркает рано.'],
    ycf125: ['YCF Start 125: французький піт-байк, легкий і слухняний. Колеса 14/12, 4 передачі.', 'YCF Start 125: французский питбайк, лёгкий и послушный. Колёса 14/12, 4 передачи.'],
    regul: ['Regulmoto Seven 140: піт-байк з колесами 17/14 і довгою підвіскою — стабільний на козлі.', 'Regulmoto Seven 140: питбайк с колёсами 17/14 и длинным ходом подвески — стабильный на козле.'],
    talaria: ['Talaria Sting R: електро-ендуро. Миттєвий момент з нуля, тиша, зчеплення віртуальне.', 'Talaria Sting R: электро-эндуро. Мгновенный момент с нуля, тишина, сцепление виртуальное.'],
    crf450: ['Honda CRF450R: кросач 450 4Т, 5 передач. Легкий перед, злий низ — козел від одного кидка зчеплення.', 'Honda CRF450R: кроссач 450 4Т, 5 передач. Лёгкий перед, злой низ — козёл с одного броска сцепления.'],
    yz450: ['Yamaha YZ450F: 450 4Т з перевернутою головою циліндра, рівна тяга по всьому діапазону.', 'Yamaha YZ450F: 450 4Т с перевёрнутой головкой цилиндра, ровная тяга по всему диапазону.'],
    ktm450: ['KTM 450 EXC-F: ендуро з фарою і 6 передачами — тягне і на козлі, і на трасі.', 'KTM 450 EXC-F: эндуро с фарой и 6 передачами — тянет и на козле, и на трассе.'],
    smc690: ['KTM 690 SMC R: супермото, одноциліндровий 690 і дорожня гума. Багато моменту, тримає кут.', 'KTM 690 SMC R: супермото, одноцилиндровый 690 и дорожная резина. Много момента, держит угол.'],
    cbr1000: ['Honda CBR1000RR-R Fireblade: 1000 кубів, 4 циліндри, 14500 об/хв. Хвіст низько — на 12 годин не постав.', 'Honda CBR1000RR-R Fireblade: литр, 4 цилиндра, 14500 об/мин. Хвост низко — на 12 часов не поставишь.'],
    m1000rr: ['BMW M 1000 RR: найдорожчий у салоні. Карбонові диски, 15100 об/хв, тяга як у літака.', 'BMW M 1000 RR: самый дорогой в салоне. Карбоновые диски, 15100 об/мин, тяга как у самолёта.'],
  };

  const money = n => A.fmtMoney(n);
  const esc = s => A.esc(s);
  const nm = o => A.nameOf(o);
  let page = null, hist = [];
  const NAV = { salonOff: false };

  // ---------- мініатюра мотоцикла
  function thumb(c, bike, tune, opt) {
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    const k = c.width / ((bike.wb + 340) * 1.0);
    x.save(); x.translate(c.width * 0.2, c.height * 0.76); x.scale(k, k); x.translate(0, -bike.R);
    A.DB.drawBike(x, bike, tune, { theta: 0, wheelAngle: 0, frontAngle: 0, sr: 0.2, sf: 0.1 }, Object.assign({ rider: false, res: 0.6 }, opt || {}));
    x.restore();
  }
  function specOf(bike, tune) {
    const D = A.D, sp = D.buildSpec(bike, tune, { power: 1, grip: 1, clutch: 1 });
    const e = D.engOf(bike, tune), c = bike.carb ? D.CARB(tune.eq.carb) : null;
    const g = sp.gears[sp.gears.length - 1], vmax = sp.rpmRed / 9.549 / g * sp.R * 3.6;
    return { hp: D.hpOf(sp), mass: Math.round(sp.mass - 75), cc: e ? e.eng.cc : CC[bike.type] != null ? CC[bike.type] : 250, eng: e ? nm(e) : bike.electric ? 'Electric' : '—', carb: c ? nm(c) : bike.electric ? '—' : 'Inj.', gears: sp.cvt ? 'CVT' : sp.gears.length, vmax: Math.round(vmax) };
  }

  // ---------- браузер
  function open(site, arg) { hist = []; go(site, arg); A.show('site'); }
  function go(site, arg, noHist) {
    if (page && !noHist) hist.push(page);
    page = { site, arg };
    const P = $('w-page'); P.scrollTop = 0;
    P.className = 'bpage s-' + site;
    const url = { salon: 'motodrive.ua/', parts: 'zapchasti.pro/', flea: 'baraholka.com.ua/moto', bike: 'motodrive.ua/bike/' }[site] + (arg && typeof arg === 'string' ? arg : '');
    $('w-url').textContent = 'https://' + url;
    ({ salon: salonPage, bike: bikePage, parts: partsPage, flea: fleaPage })[site](P, arg);
  }
  function back() { if (hist.length) { const p = hist.pop(); page = null; go(p.site, p.arg, true); } else A.show('city'); }

  // ---------- МОТОСАЛОН
  function salonPage(P, cat) {
    cat = cat || 'all';
    const save = A.save(), D = A.D;
    const cats = ['all', 'moped', 'scooter', 'pit', 'cross', 'moto', 'sport', 'electric'];
    const list = D.BIKES.filter(b => cat === 'all' || CAT[b.type] === cat).sort((a, b) => a.price - b.price);
    P.innerHTML = `<header class="sh"><div class="logo">MOTO<span>▲</span>DRIVE</div><button class="navtg" id="s-nav">${NAV.salonOff ? '☰ ' + esc(t('cats')) + (cat !== 'all' ? ': ' + esc(t(cat)) : '') : '✕'}</button>${NAV.salonOff ? '' : `<nav>${cats.map(c => `<button class="nv${c === cat ? ' on' : ''}" data-cat="${c}">${esc(t(c))}</button>`).join('')}</nav>`}<div class="bal">${esc(t('balance'))}: <b>${money(save.money)}</b></div></header>
      ${cat === 'all' ? `<div class="hero"><div><small>${esc(t('hero'))}</small><h2>${esc(t('heroT'))}</h2></div><canvas width="360" height="180" id="hero-c"></canvas></div>` : ''}
      <div class="grid">${list.map(b => {
        const own = save.ownedBikes.includes(b.id), sp = specOf(b, A.tuneOf(b.id, true));
        return `<article class="pc" data-b="${b.id}"><canvas width="300" height="170"></canvas>${b.price >= 30000 ? '<i class="badge">TOP</i>' : ''}<h3>${esc(nm(b))}</h3>
          <ul class="tags"><li>${sp.cc ? sp.cc + ' см³' : '⚡'}</li><li>${sp.hp.toFixed(0)} к.с.</li><li>${sp.mass} кг</li><li>${sp.vmax} км/год</li></ul>
          <div class="pr">${b.price ? money(b.price) : '$0'}</div><button class="bb${own ? ' own' : ''}" data-buy="${b.id}">${esc(own ? (save.current === b.id ? t('selected') : t('choose')) : t('buy'))}</button></article>`;
      }).join('')}</div><footer class="sf">© MotoDrive · Доставка по всій країні · Гарантія 12 міс.</footer>`;
    P.querySelectorAll('.nv').forEach(b => b.onclick = () => { A.click(); go('salon', b.dataset.cat === 'all' ? '' : b.dataset.cat); });
    $('s-nav').onclick = () => { A.click(); NAV.salonOff = !NAV.salonOff; go('salon', cat === 'all' ? '' : cat, true); };
    P.querySelectorAll('.pc').forEach(el => { const b = A.BIKE(el.dataset.b); thumb(el.querySelector('canvas'), b, A.tuneOf(b.id, true)); el.onclick = e => { if (e.target.dataset.buy) return; A.click(); go('bike', b.id); }; });
    P.querySelectorAll('[data-buy]').forEach(el => el.onclick = () => buyBike(el.dataset.buy));
    const hc = $('hero-c'); if (hc) { const b = A.BIKE('m1000rr'); thumb(hc, b, A.tuneOf('m1000rr', true)); }
  }
  function buyBike(id) {
    const save = A.save(), b = A.BIKE(id);
    if (save.ownedBikes.includes(id)) { save.current = id; A.persist(); A.ensureDemo(); A.toast(nm(b)); go(page.site, page.arg, true); return; }
    A.confirm(`${t('buy')} ${nm(b)} — ${money(b.price)}?`, () => {
      if (save.money < b.price) { A.toast(A.tr('notEnough')); return; }
      save.money -= b.price; save.ownedBikes.push(id); A.tuneOf(id); save.current = id; A.persist(); A.cash(); A.updMoney(); A.ensureDemo(); A.toast(A.tr('bought'));
      go(page.site, page.arg, true);
    });
  }
  function bikePage(P, id) {
    const b = A.BIKE(id), save = A.save(), own = save.ownedBikes.includes(id), tn = A.tuneOf(id, true), sp = specOf(b, tn);
    const L = A.lang() === 'ru' ? 1 : 0;
    P.innerHTML = `<header class="sh"><div class="logo">MOTO<span>▲</span>DRIVE</div><div class="crumbs">${esc(t('salon'))} › ${esc(t(CAT[b.type]))} › ${esc(nm(b))}</div><div class="bal">${esc(t('balance'))}: <b>${money(save.money)}</b></div></header>
      <div class="pd"><div class="pimg"><canvas width="640" height="360"></canvas></div><div class="pinfo"><h1>${esc(nm(b))}</h1><p>${esc((DESC[id] || ['', ''])[L])}</p>
      <div class="pr big">${money(b.price)}</div><button class="bb" data-buy="${id}">${esc(own ? (save.current === id ? t('selected') : t('choose')) : t('buy'))}</button>
      <h3>${esc(t('specs'))}</h3><table class="spec">${[[t('engine'), sp.eng], [t('volume'), sp.cc ? sp.cc + ' см³' : '—'], [t('power'), sp.hp.toFixed(1) + ' к.с.'], [t('mass'), sp.mass + ' кг'], [t('carb'), sp.carb], [t('gears'), sp.gears], [t('topSpeed'), '≈ ' + sp.vmax + ' км/год']].map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></div></div>`;
    thumb(P.querySelector('canvas'), b, tn, { res: 1 });
    P.querySelector('[data-buy]').onclick = () => buyBike(id);
  }

  // ---------- ЗАПЧАСТИНИ
  const ICON_COL = { engine: '#9aa0aa', carb: '#c9a24a', exhaust: '#c9ccd4', intake: '#e3262b', tires: '#34353b', sprocket: '#ff8a00', chain: '#d9b45a', brakes: '#b9bcc4', suspension: '#ffcc00', clutch: '#1f6bff', plug: '#e8e9ee', oil: '#ffb000', cdi: '#2d6cff', kit: '#e3262b', cage: '#2a2b30' };
  function icon(c, cat) {
    const x = c.getContext('2d'), W = c.width, H = c.height, col = ICON_COL[cat] || '#8e929e';
    x.clearRect(0, 0, W, H); x.save(); x.translate(W / 2, H / 2); x.scale(W / 130, W / 130); x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = '#1b1c22'; x.lineWidth = 3;
    const R = (w, h, f) => { x.fillStyle = f || col; x.beginPath(); x.roundRect ? x.roundRect(-w / 2, -h / 2, w, h, 6) : x.rect(-w / 2, -h / 2, w, h); x.fill(); x.stroke(); };
    const C = (cx, cy, r, f) => { x.fillStyle = f || col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke(); };
    if (cat === 'engine') { R(70, 46, '#a4a9b2'); x.save(); x.translate(18, -30); R(34, 30, '#b8bcc5'); for (let i = -10; i < 14; i += 6) { x.beginPath(); x.moveTo(-22, i); x.lineTo(22, i); x.stroke(); } x.restore(); C(-14, 4, 14, '#cfd2d9'); }
    else if (cat === 'carb') { x.fillStyle = '#9aa0aa'; x.fillRect(-48, -8, 18, 16); x.strokeRect(-48, -8, 18, 16); R(56, 40); x.fillStyle = '#1b1c22'; x.beginPath(); x.arc(0, 0, 11, 0, 7); x.fill(); x.save(); x.translate(4, -30); R(22, 20, '#d9dbe0'); x.restore(); x.save(); x.translate(0, 30); R(40, 20, '#b0b3ba'); x.restore(); x.fillStyle = '#9aa0aa'; x.fillRect(28, -8, 18, 16); x.strokeRect(28, -8, 18, 16); }
    else if (cat === 'exhaust') { x.rotate(-0.25); R(86, 28); x.fillStyle = '#111'; x.beginPath(); x.ellipse(43, 0, 6, 12, 0, 0, 7); x.fill(); }
    else if (cat === 'intake') { x.fillStyle = col; x.beginPath(); x.moveTo(20, -14); x.lineTo(-34, -26); x.quadraticCurveTo(-46, 0, -34, 26); x.lineTo(20, 14); x.closePath(); x.fill(); x.stroke(); }
    else if (cat === 'tires') { C(0, 0, 40, '#34353b'); C(0, 0, 26, '#c9ccd4'); C(0, 0, 8, '#55585f'); }
    else if (cat === 'sprocket' || cat === 'chain') { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20, r = i % 2 ? 38 : 32; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke(); C(0, 0, 12, '#d9dbe0'); }
    else if (cat === 'brakes') { C(0, 0, 38, '#b9bcc4'); C(0, 0, 16, '#5c5f68'); x.fillStyle = '#e3262b'; x.fillRect(16, -26, 22, 30); x.strokeRect(16, -26, 22, 30); }
    else if (cat === 'suspension') { x.strokeStyle = col; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 12; i++) x.lineTo(i % 2 ? 14 : -14, -36 + i * 6); x.stroke(); }
    else if (cat === 'plug') { R(14, 40, '#f2f2f2'); x.translate(0, 26); R(22, 16, '#c9ccd4'); }
    else if (cat === 'oil') { R(46, 60); x.fillStyle = '#fff'; x.font = '900 14px sans-serif'; x.textAlign = 'center'; x.fillText('OIL', 0, 6); }
    else if (cat === 'cdi') { R(56, 38); x.fillStyle = '#39ff14'; x.fillRect(10, -8, 8, 6); }
    else { R(60, 44); }
    x.restore();
  }
  function shadeC(h) { return h; }
  function partsPage(P, arg) {
    const D = A.D, save = A.save(), L = D.L[A.lang()] || D.L.ua;
    const st = page.state || (page.state = { bike: save.current, cat: arg || 'engine', q: '' });
    if (!save.ownedBikes.includes(st.bike)) st.bike = save.current;
    const bike = A.BIKE(st.bike), tune = A.tuneOf(bike.id);
    const cats = D.GROUPS.engine.concat(D.GROUPS.chassis, D.GROUPS.look);
    const fitsCat = c => D.catFits(c, bike);
    let items = [];
    const q = st.q.trim().toLowerCase();
    const colorCat = !q && D.PARTS[st.cat].color;
    for (const c of (q ? cats : [st.cat])) for (const it of (D.PARTS[c].items || [])) {
      if (it.price === 0 && !(c === 'engine' || c === 'carb')) continue;
      if (q && !nm(it).toLowerCase().includes(q)) continue;
      items.push([c, it]);
    }
    P.innerHTML = `<header class="sh"><div class="logo">ZAP<span>⚙</span>CHASTI.PRO</div><input class="srch" id="p-q" placeholder="${esc(t('search'))}" value="${esc(st.q)}"><div class="bal">${esc(t('balance'))}: <b>${money(save.money)}</b></div></header>
      <div class="pbar">${esc(t('forBike'))}: <select id="p-bike">${save.ownedBikes.map(id => `<option value="${id}"${id === st.bike ? ' selected' : ''}>${esc(nm(A.BIKE(id)))}</option>`).join('')}</select></div>
      <div class="pl${st.navOff ? ' navoff' : ''}"><button class="navtg" id="p-nav">${st.navOff ? '☰ ' + esc(t('cats')) : '✕ ' + esc(t('hideCats'))}</button><aside>${cats.map(c => `<button class="sc${c === st.cat && !q ? ' on' : ''}${fitsCat(c) ? '' : ' no'}" data-c="${c}">${esc(L.cats[c] || c)}</button>`).join('')}</aside>
      <div class="grid">${colorCat ? colorGrid(bike, tune, st.cat) : ''}${items.map(([c, it]) => {
        const fit = fitsCat(c) && D.itemFits(it, bike), own = tune.owned[c] && tune.owned[c].includes(it.id), eq = tune.eq[c] === it.id;
        const extra = c === 'engine' ? `${it.eng.cc} см³ · ${(it.eng.T * it.eng.pk / 7023).toFixed(0)} к.с.` : c === 'carb' ? `Ø ${it.d} мм${it.flat ? ' · flat slide' : ''}` : A.effText(it).replace(/^ · /, '');
        return `<article class="pc pp"><canvas width="260" height="190"></canvas><h3>${esc(nm(it))}</h3><div class="ex">${extra}</div><div class="fit ${fit ? 'y' : 'n'}">${esc(fit ? t('fits') : t('notFits'))}</div>
          <div class="pr">${money(it.price)}</div><button class="bb${own ? ' own' : ''}" data-c="${c}" data-i="${it.id}" ${fit && !eq ? '' : 'disabled'}>${esc(eq ? t('installed') : own ? t('install') : t('buy'))}</button></article>`;
      }).join('')}</div></div><footer class="sf">© Zapchasti.PRO · Відправка в день замовлення</footer>`;
    P.querySelectorAll('.pp canvas').forEach((c, i) => icon(c, items[i][0]));
    P.querySelectorAll('.sc').forEach(b => b.onclick = () => { A.click(); st.cat = b.dataset.c; st.q = ''; partsPage(P); });
    $('p-bike').onchange = e => { st.bike = e.target.value; partsPage(P); };
    const qi = $('p-q'); qi.oninput = () => { st.q = qi.value; clearTimeout(qi._t); qi._t = setTimeout(() => { partsPage(P); const n = $('p-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 350); };
    P.querySelectorAll('.bb[data-c]').forEach(b => b.onclick = () => buyPart(bike, tune, b.dataset.c, b.dataset.i, () => partsPage(P)));
    P.querySelectorAll('.bb[data-col]').forEach(b => b.onclick = () => buyColor(bike, tune, st.cat, b.dataset.col, () => partsPage(P)));
    $('p-nav').onclick = () => { A.click(); st.navOff = !st.navOff; partsPage(P); };
  }
  // фарба / шолом — кольори в магазині
  function colorGrid(bike, tune, cat) {
    const c = A.D.PARTS[cat];
    if (!A.D.catFits(cat, bike)) return `<div class="ex" style="grid-column:1/-1">${esc(t('notFits'))}</div>`;
    return c.list.map(col => { const own = tune.owned[cat].includes(col), eq = tune.eq[cat] === col;
      return `<article class="pc pp col"><div class="swb" style="background:${col}"></div><h3>${esc(col.toUpperCase())}</h3><div class="pr">${own ? '' : money(c.price)}</div><button class="bb${own ? ' own' : ''}" data-col="${col}" ${eq ? 'disabled' : ''}>${esc(eq ? t('installed') : own ? t('install') : t('buy'))}</button></article>`; }).join('');
  }
  function buyColor(bike, tune, cat, col, done) {
    const c = A.D.PARTS[cat], save = A.save();
    const apply = () => { tune.eq[cat] = col; A.persist(); A.refreshSpec(); A.ensureDemo(); A.toast(A.tr('bought')); done && done(); };
    if (tune.owned[cat].includes(col)) { A.click(); apply(); return; }
    A.confirm(`${t('buy')}: ${col.toUpperCase()} — ${money(c.price)}?`, () => {
      if (save.money < c.price) { A.toast(A.tr('notEnough')); return; }
      save.money -= c.price; tune.owned[cat].push(col); A.cash(); A.updMoney(); apply();
    });
  }
  function buyPart(bike, tune, cat, id, done) {
    const D = A.D, save = A.save(), it = D.PARTS[cat].items.find(i => i.id === id);
    const apply = () => {
      if (cat === 'bore' && id === 'big' && !(tune.boreS && tune.boreS.done)) { A.toast(t('boughtBore')); A.persist(); A.refreshSpec(); done && done(); return; }
      tune.eq[cat] = id;
      if (cat === 'carb') { tune.ct = Object.assign({ clip: 3, ign: 0, as: 1.5, idle: 5 }, tune.ct, { jet: it.j0, pj: Math.round((22 + it.d * 0.55) / 2) * 2 }); tune.carbClog = false; A.toast(t('boughtCarb')); }
      else if (cat === 'engine') { tune.ew = tune.ew || {}; A.toast(t('boughtEng')); }
      else A.toast(A.tr('bought'));
      A.persist(); A.refreshSpec(); A.ensureDemo(); done && done();
    };
    if (tune.owned[cat].includes(id)) { A.click(); apply(); return; }
    A.confirm(`${t('buy')}: ${nm(it)} — ${money(it.price)}?`, () => {
      if (save.money < it.price) { A.toast(A.tr('notEnough')); return; }
      save.money -= it.price; tune.owned[cat].push(id); if (cat === 'engine') { tune.ew = tune.ew || {}; tune.ew[id] = 0; } A.cash(); A.updMoney(); apply();
    });
  }

  // ---------- БАРАХОЛКА
  const CITIES = ['Київ', 'Львів', 'Харків', 'Одеса', 'Дніпро', 'Вінниця', 'Полтава', 'Житомир', 'Черкаси', 'Рівне', 'Суми', 'Чернігів'];
  const NAMES = ['Сергій', 'Олег', 'Діма', 'Андрій', 'Макс', 'Вова', 'Саня', 'Ігор', 'Женя', 'Роман', 'Петро', 'Юра'];
  function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  function genFlea(seed) {
    const D = A.D, r = rng(seed), pool = D.BIKES.filter(b => b.price > 0), out = [];
    for (let i = 0; i < 9; i++) {
      const b = pool[(r() * pool.length) | 0], L = {};
      L.id = b.id; L.key = seed + '_' + i;
      L.hp = { frame: 1, arm: 1, fork: 1, tire: 1 }; L.iss = []; let pen = 0;
      const roll = p => r() < p;
      if (roll(0.2)) { L.hp.frame = 0.3 + r() * 0.35; L.iss.push('issFrame'); pen += 0.18; }
      if (roll(0.2)) { L.hp.arm = 0.3 + r() * 0.35; L.iss.push('issArm'); pen += 0.1; }
      if (roll(0.28)) { L.hp.fork = 0.25 + r() * 0.45; L.iss.push('issFork'); pen += 0.12; }
      if (roll(0.25)) { L.hp.tire = 0.15; L.iss.push('issTire'); pen += 0.04; }
      if (!b.electric && roll(0.35)) { L.ew = 0.45 + r() * 0.45; L.iss.push('issEng'); pen += 0.22; }
      if (b.carb && roll(0.3)) { L.clog = true; L.iss.push('issCarb'); pen += 0.06; }
      if (roll(0.3)) { L.wear = 0.3 + r() * 0.6; L.iss.push('issFender'); pen += 0.03; }
      L.dirt = roll(0.7) ? 0.5 + r() * 0.5 : r() * 0.3; if (L.dirt > 0.7) L.iss.push('issDirt');
      L.mods = {};
      if (roll(0.3)) { const ex = ['straight', 'carbon', 'titan'][(r() * 3) | 0]; if (!b.electric) L.mods.exhaust = ex; }
      if (roll(0.25)) L.mods.tires = 'sport';
      if (roll(0.2) && !b.electric && !b.photo) L.mods.guards = 'both';
      if (b.mount === 'hor' && roll(0.25)) { L.mods.carb = 'pz26'; L.jet = 108; }
      L.km = Math.round((3 + r() * 70) * 1000 / 100) * 100;
      L.year = b.id === 'izh' ? 1984 + ((r() * 8) | 0) : 2010 + ((r() * 14) | 0);
      L.city = CITIES[(r() * CITIES.length) | 0]; L.seller = NAMES[(r() * NAMES.length) | 0];
      L.price = Math.max(150, Math.round(b.price * (0.42 + r() * 0.2) * (1 - Math.min(0.6, pen)) / 10) * 10);
      L.paint = r() < 0.35 ? D.COLORS[(r() * D.COLORS.length) | 0] : null;
      out.push(L);
    }
    return out;
  }
  function fleaTune(L) {
    const D = A.D, b = A.BIKE(L.id), tn = D.defaultTune(b);
    tn.hp = Object.assign({}, L.hp); tn.dirt = L.dirt; tn.wear = L.wear || 0; tn.carbClog = !!L.clog;
    if (L.ew && b.engine) tn.ew[b.engine] = L.ew; else if (L.ew) tn.ew._ = L.ew;
    for (const c in L.mods) { if (D.PARTS[c] && D.catFits(c, b)) { if (!tn.owned[c].includes(L.mods[c])) tn.owned[c].push(L.mods[c]); tn.eq[c] = L.mods[c]; } }
    if (L.jet) tn.ct.jet = L.jet;
    if (L.paint) { tn.eq.paint = L.paint; tn.owned.paint.push(L.paint); }
    return tn;
  }
  function fleaPage(P, arg) {
    const save = A.save();
    const slot = Math.floor(Date.now() / 600000);
    if (!save.flea || (save.flea.slot !== slot && !save.flea.manual)) save.flea = { slot, seed: slot * 7 + 13, gone: [] };
    const list = genFlea(save.flea.seed).filter(L => !save.flea.gone.includes(L.key));
    if (arg === 'sell') return sellPage(P);
    P.innerHTML = `<header class="sh"><div class="logo">baraholka</div><div class="bal">${esc(t('balance'))}: <b>${money(save.money)}</b></div><button class="hb" id="f-sell">${esc(t('sell'))}</button><button class="hb" id="f-ref">↻ ${esc(t('refresh'))}</button></header>
      <h2 class="fh">${esc(t('fleaT'))} · ${list.length}</h2><div class="fl">${list.map(L => {
        const b = A.BIKE(L.id), have = save.ownedBikes.includes(L.id);
        return `<article class="ad" data-k="${L.key}"><canvas width="260" height="150"></canvas><div class="ai"><h3>${esc(nm(b))}, ${L.year} ${esc(t('year'))} <small>${esc(t('bargain'))}</small></h3>
          <div class="meta">${L.km.toLocaleString('uk-UA')} ${esc(t('km'))} · ${esc(L.city)} · ${esc(L.seller)}</div>
          <div class="iss">${L.iss.length ? L.iss.map(k => `<span class="bad">${esc(t(k))}</span>`).join('') : `<span class="ok">${esc(t('issOk'))}</span>`}${Object.keys(L.mods).length ? `<span class="mod">${esc(t('bonusParts'))}</span>` : ''}</div></div>
          <div class="ap"><div class="pr">${money(L.price)}</div><button class="bb" data-k="${L.key}" ${have ? 'disabled' : ''}>${esc(have ? t('haveIt') : t('buy'))}</button></div></article>`;
      }).join('')}</div>`;
    P.querySelectorAll('.ad').forEach((el, i) => { const L = list[i]; thumb(el.querySelector('canvas'), A.BIKE(L.id), fleaTune(L), { hp: L.hp, wear: L.wear || 0, dirt: L.dirt }); });
    $('f-ref').onclick = () => { A.click(); save.flea = { slot, seed: (Date.now() / 1000 | 0) % 100000 + 17, gone: [], manual: true }; A.persist(); fleaPage(P); };
    $('f-sell').onclick = () => { A.click(); go('flea', 'sell'); };
    P.querySelectorAll('.bb[data-k]').forEach(b => b.onclick = () => {
      const L = list.find(x => x.key === b.dataset.k), bike = A.BIKE(L.id);
      A.confirm(`${t('buy')} ${nm(bike)} (${L.year}) — ${money(L.price)}?`, () => {
        if (save.money < L.price) { A.toast(A.tr('notEnough')); return; }
        save.money -= L.price; save.ownedBikes.push(L.id); save.bikes[L.id] = fleaTune(L); save.current = L.id; save.flea.gone.push(L.key);
        A.persist(); A.cash(); A.updMoney(); A.ensureDemo(); A.toast(t('boughtUsed')); fleaPage(P);
      });
    });
  }
  function bikeValue(id) {
    const D = A.D, b = A.BIKE(id), tn = A.tuneOf(id);
    let parts = 0; for (const c in D.PARTS) { const P = D.PARTS[c]; if (P.color) continue; for (const pid of tn.owned[c] || []) { const it = P.items.find(i => i.id === pid); if (it) parts += it.price; } }
    const e = D.engOf(b, tn), hp = tn.hp || {}, cond = ((hp.frame || 1) + (hp.arm || 1) + (hp.fork || 1) + (hp.tire || 1)) / 4 * (1 - 0.5 * (e ? (tn.ew || {})[e.id] || 0 : 0)) * (1 - 0.2 * (tn.dirt || 0));
    return Math.max(50, Math.round((b.price * 0.5 + parts * 0.3) * cond / 10) * 10);
  }
  function sellPage(P) {
    const save = A.save();
    P.innerHTML = `<header class="sh"><div class="logo">baraholka</div><div class="bal">${esc(t('balance'))}: <b>${money(save.money)}</b></div></header>
      <h2 class="fh">${esc(t('sellT'))}</h2><div class="fl">${save.ownedBikes.map(id => `<article class="ad"><canvas width="260" height="150" data-id="${id}"></canvas><div class="ai"><h3>${esc(nm(A.BIKE(id)))}</h3></div><div class="ap"><button class="bb" data-s="${id}" ${save.ownedBikes.length < 2 ? 'disabled' : ''}>${esc(t('sellBtn'))} ${money(bikeValue(id))}</button></div></article>`).join('')}</div>`;
    P.querySelectorAll('canvas[data-id]').forEach(c => thumb(c, A.BIKE(c.dataset.id), A.tuneOf(c.dataset.id)));
    P.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const id = b.dataset.s;
      if (save.ownedBikes.length < 2) { A.toast(t('lastBike')); return; }
      const v = bikeValue(id);
      A.confirm(`${t('sellBtn')} ${money(v)}?`, () => {
        save.money += v; save.ownedBikes = save.ownedBikes.filter(x => x !== id); delete save.bikes[id];
        if (save.current === id) save.current = save.ownedBikes[0];
        A.persist(); A.cash(); A.updMoney(); A.ensureDemo(); A.toast(t('sold')); sellPage(P);
      });
    });
  }

  // ---------- МИЙКА
  const GW = 72, GH = 46;
  const W = { on: false, mask: null, wgt: null, foam: [], d0: 0, paid: false, rinse: 0, ptr: null, done: false };
  function openWash() {
    A.show('wash');
    const tune = A.tuneOf(A.save().current);
    W.on = true; W.d0 = tune.dirt || 0; W.paid = false; W.done = false; W.rinse = 0; W.foam = []; W.ptr = null;
    W.mask = new Float32Array(GW * GH).fill(1); W.wgt = null; W.spr = null;
    $('wash-go').textContent = t('washStart') + ' — $15'; $('wash-go').disabled = W.d0 < 0.03; $('wash-rinse').disabled = true;
    $('wash-t').textContent = t('washT'); $('wash-h').textContent = W.d0 < 0.03 ? t('washAlready') : t('washHint');
    updWash();
    requestAnimationFrame(washLoop);
  }
  function washLayout() {
    const c = $('wcv'), r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const bike = A.BIKE(A.save().current), DB = A.DB;
    const k = Math.min(w / (DB.SP.w * 1.1), h / (DB.SP.h * 1.5));
    return { c, w, h, k, ox: w / 2 - (DB.SP.x0 + DB.SP.w / 2) * k, oy: h * 0.5 - (DB.SP.y0 + DB.SP.h / 2) * k + bike.R * k * 0.2, bike };
  }
  function cleanness() {
    if (!W.wgt) return 0;
    let a = 0, b = 0; for (let i = 0; i < W.mask.length; i++) { a += W.mask[i] * W.wgt[i]; b += W.wgt[i]; }
    return 1 - a / Math.max(1e-6, b);
  }
  function updWash() {
    const cl = W.d0 < 0.03 ? 1 : cleanness();
    $('wash-p').style.width = Math.round(cl * 100) + '%';
    $('wash-pt').textContent = `${t('washClean')}: ${Math.round(cl * 100)}%`;
    if (W.paid && !W.done && cl > 0.95) $('wash-rinse').disabled = false;
  }
  function washLoop(ts) {
    if (!W.on) return;
    const L = washLayout(), x = L.c.getContext('2d'), DB = A.DB, save = A.save(), tune = A.tuneOf(save.current), bike = L.bike;
    drawBay(x, L, ts);
    // мотоцикл
    const res = Math.min(2, L.k * 1.4);
    const spr = DB.getSprite(bike, tune, res); if (!spr) { requestAnimationFrame(washLoop); return; }
    if (W.spr !== spr) { W.spr = spr; W.wgt = sampleWeights(spr); W.tmp = document.createElement('canvas'); W.tmp.width = spr.c.width; W.tmp.height = spr.c.height; W.mc = document.createElement('canvas'); W.mc.width = GW; W.mc.height = GH; }
    x.save(); x.translate(L.ox, L.oy); x.scale(L.k, L.k);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.ellipse(bike.wb / 2, bike.R, bike.wb * 0.75, 18, 0, 0, 7); x.fill();
    x.translate(0, 0);
    DB.drawBike(x, bike, tune, { theta: 0, wheelAngle: 0, frontAngle: 0, sr: 0.2, sf: 0.1 }, { rider: false, res, dirt: 0 });
    // бруд × маска
    if (W.d0 > 0.02) {
      const mx = W.mc.getContext('2d'), id = mx.createImageData(GW, GH);
      for (let i = 0; i < W.mask.length; i++) { id.data[i * 4 + 3] = Math.round(W.mask[i] * 255); }
      mx.putImageData(id, 0, 0);
      const tx = W.tmp.getContext('2d'); tx.globalCompositeOperation = 'copy'; tx.drawImage(DB.dirtLayer(spr), 0, 0);
      tx.globalCompositeOperation = 'destination-in'; tx.imageSmoothingEnabled = true; tx.drawImage(W.mc, 0, 0, W.tmp.width, W.tmp.height); tx.globalCompositeOperation = 'source-over';
      x.globalAlpha = Math.min(1, W.d0 * 1.1); x.drawImage(W.tmp, DB.SP.x0, DB.SP.y0, DB.SP.w, DB.SP.h); x.globalAlpha = 1;
    }
    // піна
    const dt = 1 / 60;
    for (const f of W.foam) { f.life -= dt * (W.rinse > 0 ? 3 : 0.05); }
    W.foam = W.foam.filter(f => f.life > 0);
    for (const f of W.foam) {
      x.fillStyle = `rgba(255,255,255,${Math.min(0.85, f.life)})`; x.beginPath(); x.arc(f.x, f.y + (W.rinse > 0 ? (1 - f.life) * 60 : 0), f.r, 0, 7); x.fill();
      x.strokeStyle = `rgba(170,200,230,${Math.min(0.6, f.life)})`; x.lineWidth = 2; x.stroke();
    }
    x.restore();
    // струмінь води
    if (W.rinse > 0) {
      W.rinse -= dt;
      const sx = L.w * (1.1 - (1.2 - W.rinse) / 1.2 * 1.2);
      x.strokeStyle = 'rgba(180,225,255,0.55)'; x.lineWidth = 14 * (L.k + 0.5);
      for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(L.w * 0.5 + i * 40, -10); x.quadraticCurveTo(sx, L.h * 0.2, sx + i * 30 - 40, L.h * 0.8); x.stroke(); }
      if (W.rinse <= 0) finishWash();
    }
    // губка
    if (W.ptr && W.paid && !W.done) {
      x.save(); x.translate(W.ptr[0], W.ptr[1]); x.rotate(-0.15);
      const sw = 90 * Math.max(0.6, L.k * 1.4), sh = sw * 0.6;
      x.fillStyle = '#ffd23a'; x.strokeStyle = '#7a5a00'; x.lineWidth = 3; x.beginPath(); x.roundRect ? x.roundRect(-sw / 2, -sh / 2, sw, sh, 12) : x.rect(-sw / 2, -sh / 2, sw, sh); x.fill(); x.stroke();
      x.fillStyle = '#3aa84a'; x.fillRect(-sw / 2, -sh / 2, sw, sh * 0.22);
      x.fillStyle = 'rgba(160,120,0,0.5)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(-sw / 2 + ((i * 37) % sw), -sh * 0.15 + ((i * 23) % (sh * 0.6)), 3, 0, 7); x.fill(); }
      x.restore();
    }
    requestAnimationFrame(washLoop);
  }
  // бокс мийки самообслуговування: вид зсередини (задня стіна, бокові стіни в перспективі, стеля з лампами, мокра підлога з трапом)
  function drawBay(x, L, ts) {
    const w = L.w, h = L.h, gy = L.oy + L.bike.R * L.k;
    const bx0 = w * 0.17, bx1 = w * 0.83, by0 = h * 0.1, by1 = Math.min(h * 0.86, gy - h * 0.07);
    const quad = (pts, fill) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.closePath(); x.fillStyle = fill; x.fill(); };
    // задня стіна: кахель
    let g = x.createLinearGradient(0, by0, 0, by1); g.addColorStop(0, '#c9d3da'); g.addColorStop(1, '#9fb0bc');
    quad([[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]], g);
    const tz = (by1 - by0) / 9;
    x.strokeStyle = 'rgba(70,90,105,0.35)'; x.lineWidth = Math.max(1, tz * 0.06);
    for (let y = by0 + tz; y < by1; y += tz) { x.beginPath(); x.moveTo(bx0, y); x.lineTo(bx1, y); x.stroke(); }
    for (let xx = bx0 + tz; xx < bx1; xx += tz) { x.beginPath(); x.moveTo(xx, by0); x.lineTo(xx, by1); x.stroke(); }
    // синя смуга кахлю
    x.fillStyle = '#2f6e9c'; x.fillRect(bx0, by0 + tz * 5, bx1 - bx0, tz);
    // вивіска
    const sw = (bx1 - bx0) * 0.36, sh = tz * 1.5, sx = (w - sw) / 2, sy = by0 + tz * 0.9;
    x.fillStyle = '#123049'; x.fillRect(sx, sy, sw, sh);
    x.fillStyle = '#ffd23a'; x.font = `800 ${Math.round(sh * 0.48)}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(t('washT').toUpperCase(), w / 2, sy + sh * 0.42);
    x.fillStyle = '#9ec6e6'; x.font = `600 ${Math.round(sh * 0.2)}px Rubik, sans-serif`; x.fillText('24/7 · SELF SERVICE · №3', w / 2, sy + sh * 0.8);
    x.textBaseline = 'alphabetic';
    // мийний апарат на стіні: корпус, табло, кнопки, шланг
    const ax = bx1 - tz * 3.1, ay = by0 + tz * 1.2, aw = tz * 2.1, ah = tz * 3.3;
    x.fillStyle = '#d8dde1'; x.fillRect(ax, ay, aw, ah); x.fillStyle = '#1e4f78'; x.fillRect(ax, ay, aw, ah * 0.18);
    x.fillStyle = '#0a1a10'; x.fillRect(ax + aw * 0.12, ay + ah * 0.25, aw * 0.76, ah * 0.17);
    x.fillStyle = '#6dff8a'; x.font = `700 ${Math.round(ah * 0.1)}px monospace`; x.fillText(W.paid ? '$15' : '0:00', ax + aw / 2, ay + ah * 0.38);
    const bc = ['#e24a3b', '#f2b33d', '#4aa3df', '#5ac46a'];
    for (let i = 0; i < 4; i++) { x.fillStyle = bc[i]; x.beginPath(); x.arc(ax + aw * (0.22 + (i % 2) * 0.56), ay + ah * (0.56 + (i >> 1) * 0.18), aw * 0.1, 0, 7); x.fill(); }
    x.strokeStyle = '#1b1d22'; x.lineWidth = Math.max(3, tz * 0.16); x.lineCap = 'round';
    x.beginPath(); x.moveTo(ax + aw * 0.5, ay + ah); x.bezierCurveTo(ax + aw * 0.5, by1 + tz * 0.6, ax - aw * 1.5, by1 + tz * 0.2, ax - aw * 1.1, by1 - tz * 1.6); x.stroke();
    x.fillStyle = '#2a2d33'; x.fillRect(ax - aw * 1.25, by1 - tz * 2.6, tz * 0.35, tz * 1.1); // пістолет на гачку
    // бокові стіни: профнастил у перспективі
    g = x.createLinearGradient(0, 0, bx0, 0); g.addColorStop(0, '#3d4b57'); g.addColorStop(1, '#5d6e7b');
    quad([[0, 0], [bx0, by0], [bx0, by1], [0, h]], g);
    g = x.createLinearGradient(w, 0, bx1, 0); g.addColorStop(0, '#34414c'); g.addColorStop(1, '#566673');
    quad([[w, 0], [bx1, by0], [bx1, by1], [w, h]], g);
    x.lineWidth = 1.5;
    for (let i = 1; i < 9; i++) {
      const f = i / 9, ff = 1 - Math.pow(1 - f, 1.6);
      for (const [ex, side] of [[0, bx0], [w, bx1]]) {
        const xx = ex + (side - ex) * ff, yt = by0 * ff, yb = h + (by1 - h) * ff;
        x.strokeStyle = 'rgba(0,0,0,0.22)'; x.beginPath(); x.moveTo(xx, yt); x.lineTo(xx, yb); x.stroke();
        x.strokeStyle = 'rgba(255,255,255,0.07)'; x.beginPath(); x.moveTo(xx + 2, yt); x.lineTo(xx + 2, yb); x.stroke();
      }
    }
    // стеля і дві лампи-трубки
    quad([[0, 0], [w, 0], [bx1, by0], [bx0, by0]], '#1a1f25');
    for (const f of [0.36, 0.64]) {
      const x0 = w * (f < 0.5 ? f - 0.12 : f + 0.12), x1 = bx0 + (bx1 - bx0) * f;
      x.strokeStyle = 'rgba(230,245,255,0.95)'; x.lineWidth = Math.max(4, h * 0.012);
      x.beginPath(); x.moveTo(x0, -2); x.lineTo(x1, by0 * 0.85); x.stroke();
      const lg = x.createRadialGradient(x1, by0 * 0.5, 0, x1, by0 * 0.5, h * 0.45); lg.addColorStop(0, 'rgba(220,240,255,0.18)'); lg.addColorStop(1, 'rgba(220,240,255,0)');
      x.fillStyle = lg; x.fillRect(0, 0, w, h);
    }
    // мокра бетонна підлога з трапом
    g = x.createLinearGradient(0, by1, 0, h); g.addColorStop(0, '#59636b'); g.addColorStop(1, '#2d3339');
    quad([[0, h], [bx0, by1], [bx1, by1], [w, h]], g);
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { const f = Math.pow(i / 6, 1.7), y = by1 + (h - by1) * f, xl = bx0 * (1 - f), xr = bx1 + (w - bx1) * f; x.beginPath(); x.moveTo(xl, y); x.lineTo(xr, y); x.stroke(); }
    // трап по центру
    const dy = by1 + (h - by1) * 0.55, dw = (bx1 - bx0) * 0.9 + (w - (bx1 - bx0)) * 0.3, dh = Math.max(8, (h - by1) * 0.09);
    x.fillStyle = '#1c2024'; x.fillRect(w / 2 - dw / 2, dy, dw, dh);
    x.strokeStyle = '#4a5259'; x.lineWidth = 2; for (let xx = w / 2 - dw / 2 + 6; xx < w / 2 + dw / 2; xx += 9) { x.beginPath(); x.moveTo(xx, dy + 1); x.lineTo(xx, dy + dh - 1); x.stroke(); }
    // калюжі-відблиски ламп
    x.fillStyle = 'rgba(200,225,245,0.08)'; for (const [fx, fy, r] of [[0.3, 0.3, 0.09], [0.72, 0.62, 0.12], [0.5, 0.85, 0.16]]) { x.beginPath(); x.ellipse(w * fx, by1 + (h - by1) * fy, w * r, (h - by1) * r * 0.5, 0, 0, 7); x.fill(); }
    // рама входу в бокс (жовто-чорні стовпи) — ми стоїмо всередині, на краю кадру
    const pw = w * 0.025;
    for (const px of [0, w - pw]) { x.fillStyle = '#1b1c20'; x.fillRect(px, 0, pw, h); x.save(); x.beginPath(); x.rect(px, 0, pw, h); x.clip(); x.fillStyle = '#e8b923'; for (let y = -pw; y < h; y += pw * 2.4) { x.beginPath(); x.moveTo(px, y); x.lineTo(px + pw, y - pw); x.lineTo(px + pw, y + pw * 0.2); x.lineTo(px, y + pw * 1.2); x.fill(); } x.restore(); }
    x.fillStyle = '#23262c'; x.fillRect(0, 0, w, h * 0.035);
    // краплі зі стелі
    x.fillStyle = 'rgba(190,225,255,0.55)';
    for (let i = 0; i < 7; i++) { const px = bx0 + ((i * 211) % 1000) / 1000 * (bx1 - bx0), ph = ((ts * 0.0005 + i * 0.37) % 1); x.fillRect(px, by0 + ph * (by1 - by0), 2, 7); }
  }
  function sampleWeights(spr) {
    const c = document.createElement('canvas'); c.width = GW; c.height = GH;
    const x = c.getContext('2d'); x.drawImage(spr.c, 0, 0, GW, GH);
    const d = x.getImageData(0, 0, GW, GH).data, w = new Float32Array(GW * GH);
    for (let i = 0; i < w.length; i++) w[i] = d[i * 4 + 3] > 40 ? 1 : 0;
    return w;
  }
  function scrub(px, py, dist) {
    const L = washLayout(), DB = A.DB, dpr = L.c.width / L.c.getBoundingClientRect().width;
    const sx = px * dpr, sy = py * dpr; W.ptr = [sx, sy];
    if (!W.paid || W.done) return;
    const lx = (sx - L.ox) / L.k, ly = (sy - L.oy) / L.k;
    const gx = (lx - DB.SP.x0) / DB.SP.w * GW, gy = (ly - DB.SP.y0) / DB.SP.h * GH;
    const rad = 3.2, amt = Math.min(0.5, 0.05 + dist * 0.012);
    for (let j = Math.floor(gy - rad); j <= gy + rad; j++) for (let i = Math.floor(gx - rad); i <= gx + rad; i++) {
      if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
      const d = Math.hypot(i + 0.5 - gx, j + 0.5 - gy); if (d > rad) continue;
      const k = j * GW + i; W.mask[k] = Math.max(0, W.mask[k] - amt * (1 - d / rad * 0.6));
    }
    if (W.foam.length < 400 && Math.random() < 0.8) for (let n = 0; n < 2; n++) W.foam.push({ x: lx + (Math.random() - 0.5) * 70, y: ly + (Math.random() - 0.5) * 40, r: 5 + Math.random() * 12, life: 1 });
    if (Math.random() < 0.15) A.click();
    updWash();
  }
  function finishWash() {
    const save = A.save(), tune = A.tuneOf(save.current);
    tune.dirt = 0; W.done = true; W.foam = []; W.mask.fill(0); W.d0 = 0;
    A.persist(); A.refreshSpec(); A.ensureDemo(); A.toast(t('washDone')); A.cash();
    $('wash-rinse').disabled = true; $('wash-h').textContent = '✨ ' + t('washDone'); updWash();
  }
  function bindWash() {
    const c = $('wcv'); let last = null;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); last = [e.offsetX, e.offsetY]; scrub(e.offsetX, e.offsetY, 0); });
    c.addEventListener('pointermove', e => { const d = last ? Math.hypot(e.offsetX - last[0], e.offsetY - last[1]) : 0; if (e.buttons || e.pointerType === 'touch') { if (last) scrub(e.offsetX, e.offsetY, d); } else W.ptr = [e.offsetX * (c.width / c.getBoundingClientRect().width), e.offsetY * (c.height / c.getBoundingClientRect().height)]; last = [e.offsetX, e.offsetY]; });
    c.addEventListener('pointerup', () => { last = null; });
    $('wash-go').onclick = () => {
      const save = A.save();
      if (save.money < 15) { A.toast(A.tr('notEnough')); return; }
      save.money -= 15; A.updMoney(); A.cash(); A.persist(); W.paid = true; $('wash-go').disabled = true; $('wash-h').textContent = t('washHint');
    };
    $('wash-rinse').onclick = () => { A.click(); W.rinse = 1.2; $('wash-rinse').disabled = true; };
    $('wash-back').onclick = () => { W.on = false; A.click(); A.show('city'); };
  }

  // ---------- налаштування карбюратора (гараж → двигун)
  function carbPanel(list, bike, tune, rebuild) {
    const D = A.D;
    if (!bike.carb && !bike.mount) return;
    const e = D.engOf(bike, tune), ewv = e ? ((tune.ew || {})[e.id] || 0) : ((tune.ew || {})._ || 0);
    let html = '';
    if (!bike.electric) {
      const cost = Math.round(((e ? e.price : bike.price * 0.15) * 0.45 * ewv + 40) / 10) * 10;
      html += `<div class="cat"><h3>${esc(t('engState'))}: ${Math.round((1 - ewv) * 100)}%</h3>${ewv >= 1 ? `<div class="note warn">${esc(t('seized'))}</div>` : ''}${ewv > 0.02 ? `<button class="act" id="eng-oh">${esc(t('overhaul'))} — ${money(cost)}</button>` : ''}</div>`;
      list.insertAdjacentHTML('beforeend', html);
      const ob = $('eng-oh'); if (ob) ob.onclick = () => { const s = A.save(); if (s.money < cost) { A.toast(A.tr('notEnough')); return; } s.money -= cost; tune.ew = tune.ew || {}; tune.ew[e ? e.id : '_'] = 0; A.persist(); A.updMoney(); A.cash(); A.refreshSpec(); A.toast(A.tr('repaired')); rebuild(); };
    }
    borePanel(list, bike, tune, rebuild);
    if (!bike.carb) return;
    const cc = D.carbCalc(bike, tune), ct = tune.ct || (tune.ct = { jet: cc.jo, clip: 3, ign: 0 });
    if (!ct.pj) Object.assign(ct, { pj: cc.pjo, as: 1.5, idle: 5 });
    const mixW = (e, okW) => e < -0.1 ? ['veryLean', 'bad'] : e < -okW ? ['lean', 'meh'] : e > 0.12 ? ['veryRich', 'bad'] : e > okW ? ['rich', 'meh'] : ['ok', 'good'];
    const [lowT, lowC] = mixW(cc.eLow, 0.05), [hiT, hiC] = mixW(cc.eJ, 0.04);
    const sz = cc.r < 0.85 ? t('small') : cc.r > 1.25 ? t('big') : t('good');
    const warns = [];
    if (cc.noStart) warns.push(A.tr('ns_' + cc.noStart));
    if (cc.stallIdle > 0.05) warns.push(t('warnStall')); if (cc.flood > 0.05) warns.push(t('warnFlood'));
    if (cc.heat > 0.05) warns.push(t('warnHeat')); if (cc.bog > 0.05) warns.push(t('warnBog')); if (cc.hic > 0.05) warns.push(t('warnHic')); if (cc.smoke > 0.05) warns.push(t('warnSmoke'));
    if (tune.carbClog) warns.unshift(t('carbClog'));
    const jetMin = Math.max(40, Math.round(cc.jo * 0.6 / 2) * 2), jetMax = Math.round(cc.jo * 1.45 / 2) * 2;
    const pjMin = Math.max(15, Math.round(cc.pjo * 0.6 / 2) * 2), pjMax = Math.round(cc.pjo * 1.5 / 2) * 2;
    const fmt = { jet: v => '#' + v, pj: v => '#' + v, clip: v => v, as: v => (+v).toFixed(2) + ' ' + t('turns'), idle: v => v + '/9', ign: v => (v > 0 ? '+' : '') + v + '°' };
    const row = (k, lbl, min, max, step, v, hint) => `<div class="row"><label>${esc(t(lbl))}${hint ? `<small>${esc(t(hint))}</small>` : ''}</label><input type="range" data-ct="${k}" min="${min}" max="${max}" step="${step}" value="${v}"><span class="rv">${fmt[k](v)}</span></div>`;
    const sq = Math.round(cc.startQ * 100);
    list.insertAdjacentHTML('beforeend', `<div class="cat carbp"><h3>${esc(t('carbT'))}: ${esc(nm(D.CARB(tune.eq.carb)))}</h3>
      <div class="note">${esc(t('carbSize'))}: <b>${esc(sz)}</b> (Ø${D.CARB(tune.eq.carb).d} / ${e ? e.eng.d : '—'} мм) · ${esc(A.tr('power'))}: <b>${Math.round(cc.pf * 100)}%</b> · ${esc(t('startLbl'))}: <b class="mx ${sq > 80 ? 'good' : sq > 35 ? 'meh' : 'bad'}">${cc.noStart ? '✕' : sq + '%'}</b></div>
      <h4>${esc(t('lowCirc'))}</h4>
      ${row('pj', 'pj', pjMin, pjMax, 2, ct.pj, 'pjHint')}
      ${row('as', 'asLbl', 0.5, 4, 0.25, ct.as != null ? ct.as : 1.5, 'asHint')}
      ${row('idle', 'idleS', 1, 9, 1, ct.idle || 5, 'idleHint')}
      <div class="note">${esc(t('mixLow'))}: <b class="mx ${lowC}">${esc(t(lowT))}</b></div>
      <h4>${esc(t('highCirc'))}</h4>
      ${row('clip', 'clip', 1, 5, 1, ct.clip || 3, 'clipHint')}
      ${row('jet', 'jet', jetMin, jetMax, 2, ct.jet, 'jetHint')}
      <div class="note">${esc(t('mixHigh'))}: <b class="mx ${hiC}">${esc(t(hiT))}</b></div>
      <h4>${esc(t('ign'))}</h4>
      ${row('ign', 'ignLbl', -15, 15, 1, ct.ign || 0, 'ignHint')}
      ${warns.map(w => `<div class="note warn">⚠ ${esc(w)}</div>`).join('')}
      <div class="note">${esc(t('recJet'))}: ${esc(t('pj'))} #${cc.pjo} · ${esc(t('jet'))} #${cc.jo - 4}…#${cc.jo + 4}</div>
      ${tune.carbClog ? `<button class="act" id="carb-clean">${esc(t('cleanCarb'))} — $60</button>` : ''}
      <button class="act alt" id="carb-rec">${esc(t('resetCarb'))}</button></div>`);
    list.querySelectorAll('[data-ct]').forEach(inp => inp.onchange = inp.oninput = ev => {
      ct[inp.dataset.ct] = +inp.value; A.persist(); A.refreshSpec();
      if (ev.type === 'change') rebuild(); else inp.nextElementSibling.textContent = fmt[inp.dataset.ct](+inp.value);
    });
    const cb = $('carb-clean'); if (cb) cb.onclick = () => { const s = A.save(); if (s.money < 60) { A.toast(A.tr('notEnough')); return; } s.money -= 60; tune.carbClog = false; A.persist(); A.updMoney(); A.cash(); A.refreshSpec(); rebuild(); };
    $('carb-rec').onclick = () => { const s = A.save(); if (s.money < 40) { A.toast(A.tr('notEnough')); return; } s.money -= 40; tune.ct = { jet: cc.jo, clip: D.clipOpt(tune), ign: D.ignOpt(tune), pj: cc.pjo, as: 1.5, idle: 5 }; A.persist(); A.updMoney(); A.refreshSpec(); rebuild(); };
  }

  // ---------- розточка циліндра під поршень Big Bore (міні-гра)
  function boreInfo(bike, tune) {
    const e = A.D.engOf(bike, tune), cc = e ? e.eng.cc : bike.type === 'scooter' ? 50 : bike.type === 'sport' ? 1000 : 690;
    const d0 = Math.round(Math.cbrt(cc / (bike.type === 'sport' ? 4 : 1) * 1000 / 0.785 / 0.95) * 10) / 10; // діаметр стоку, мм (хід ≈ 0.95 діаметра)
    const pist = Math.round(d0 * 1.08 * 100) / 100;
    return { d0, pist };
  }
  function borePanel(list, bike, tune, rebuild) {
    if (bike.electric || !(tune.owned.bore || []).includes('big')) return;
    const bi = boreInfo(bike, tune), bs = tune.boreS || {};
    const st = !bs.done ? t('boreNone') : bs.c < 0.015 ? t('boreTight') : bs.c < 0.035 ? t('boreSnug') : bs.c <= 0.08 ? t('boreGood') : bs.c <= 0.32 ? t('boreLoose') : t('boreScrap');
    const cls = !bs.done ? 'meh' : bs.c >= 0.035 && bs.c <= 0.08 && (bs.oval || 0) < 0.15 ? 'good' : bs.c < 0.015 || bs.c > 0.32 ? 'bad' : 'meh';
    const scrap = bs.done && (bs.c > 0.32 || bs.c < 0.015);
    list.insertAdjacentHTML('beforeend', `<div class="cat borep"><h3>${esc(t('boreT'))}</h3>
      <div class="note">${esc(t('borePiston'))}: <b>Ø${bi.pist.toFixed(2)} мм</b> · ${esc(t('boreStock'))}: Ø${bi.d0.toFixed(2)} мм</div>
      ${bs.done ? `<div class="note">${esc(t('boreGot'))}: <b>Ø${bs.d.toFixed(3)} мм</b> · ${esc(t('boreGap'))}: <b>${bs.c.toFixed(3)} мм</b> · ${esc(t('boreOval'))}: <b>${Math.round((bs.oval || 0) * 100)}%</b></div>` : ''}
      <div class="note">${esc(t('boreState'))}: <b class="mx ${cls}">${esc(st)}</b></div>
      <div class="note">${esc(t('boreHint'))}</div>
      ${!bs.done ? `<button class="act" id="bore-go">${esc(t('boreGo'))}</button>` : scrap ? `<button class="act" id="bore-new">${esc(t('boreNew'))} — $900</button>` : bs.c < 0.035 ? `<button class="act" id="bore-go">${esc(t('boreMore'))}</button>` : ''}
      ${tune.eq.bore === 'big' ? `<button class="act alt" id="bore-off">${esc(t('boreOff'))}</button>` : bs.done && !scrap ? `<button class="act" id="bore-on">${esc(t('boreOn'))}</button>` : ''}</div>`);
    const go = $('bore-go'); if (go) go.onclick = () => openBore(bike, tune, rebuild);
    const nw = $('bore-new'); if (nw) nw.onclick = () => { const s = A.save(); if (s.money < 900) { A.toast(A.tr('notEnough')); return; } s.money -= 900; tune.boreS = { done: false }; tune.eq.bore = 'stock'; A.persist(); A.updMoney(); A.cash(); A.refreshSpec(); rebuild(); };
    const on = $('bore-on'); if (on) on.onclick = () => { tune.eq.bore = 'big'; A.persist(); A.refreshSpec(); rebuild(); };
    const off = $('bore-off'); if (off) off.onclick = () => { tune.eq.bore = 'stock'; A.persist(); A.refreshSpec(); rebuild(); };
  }
  const BR = { on: false };
  function openBore(bike, tune, rebuild) {
    const bi = boreInfo(bike, tune), bs = tune.boreS && tune.boreS.done ? tune.boreS : null;
    Object.assign(BR, { on: true, bike, tune, rebuild, d0: bi.d0, pist: bi.pist, d: bs ? bs.d : bi.d0, oval: bs ? bs.oval || 0 : 0, inserted: !!bs, ang: null, last: 0, spd: 0, chips: [], heat: 0 });
    $('bore').classList.add('on'); $('bore-t').textContent = t('boreT');
    $('bore-ins').textContent = t('boreIns'); $('bore-done').textContent = t('boreDone'); $('bore-back').textContent = '←';
    $('bore-ins').style.display = BR.inserted ? 'none' : '';
    boreTxt(); requestAnimationFrame(boreLoop);
  }
  function boreTxt() {
    const gap = BR.d - BR.pist;
    $('bore-d').innerHTML = `${esc(t('boreGot'))}: <b>Ø${BR.d.toFixed(3)}</b> · ${esc(t('borePiston'))}: Ø${BR.pist.toFixed(2)} · ${esc(t('boreGap'))}: <b class="${gap >= 0.035 && gap <= 0.08 ? 'ok' : gap > 0.08 ? 'bad' : ''}">${gap.toFixed(3)}</b>`;
    $('bore-hint').textContent = !BR.inserted ? t('boreStep1') : t('boreStep2');
  }
  function boreLoop() {
    if (!BR.on) return;
    const c = $('bore-c'), r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const x = c.getContext('2d'), cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
    x.clearRect(0, 0, w, h);
    // циліндр зверху: ребра охолодження, гільза, дзеркало
    x.fillStyle = '#3a3d45'; x.beginPath(); x.arc(cx, cy, R * 1.32, 0, 7); x.fill();
    x.strokeStyle = '#555a65'; x.lineWidth = 3 * dpr; for (let i = 1; i <= 4; i++) { x.beginPath(); x.arc(cx, cy, R * (1.05 + i * 0.06), 0, 7); x.stroke(); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; x.fillStyle = '#22242a'; x.beginPath(); x.arc(cx + Math.cos(a) * R * 1.2, cy + Math.sin(a) * R * 1.2, R * 0.07, 0, 7); x.fill(); }
    const k = (BR.d - BR.d0) / (BR.pist * 1.02 - BR.d0); // наскільки розточено
    const rr = R * (0.86 + 0.14 * Math.min(1.3, Math.max(0, k)));
    const g = x.createRadialGradient(cx - rr * 0.3, cy - rr * 0.3, rr * 0.1, cx, cy, rr);
    g.addColorStop(0, '#d9dce3'); g.addColorStop(0.7, '#9aa0ab'); g.addColorStop(1, '#5c616c');
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rr * (1 + BR.oval * 0.12), rr * (1 - BR.oval * 0.12), 0.6, 0, 7); x.fill();
    // хон-сітка
    x.strokeStyle = 'rgba(60,64,72,.25)'; x.lineWidth = 1 * dpr; for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(cx + i * rr * 0.16 - rr, cy - rr); x.lineTo(cx + i * rr * 0.16 + rr, cy + rr); x.stroke(); }
    // ціль — діаметр поршня + зазор
    const rt = R * (0.86 + 0.14 * ((BR.pist + 0.055 - BR.d0) / (BR.pist * 1.02 - BR.d0)));
    x.setLineDash([8 * dpr, 6 * dpr]); x.strokeStyle = '#3ee07a'; x.lineWidth = 2 * dpr; x.beginPath(); x.arc(cx, cy, rt, 0, 7); x.stroke(); x.setLineDash([]);
    if (BR.inserted) { // розточна головка
      const a = BR.ang == null ? 0 : BR.ang, hx = cx + Math.cos(a) * rr * 0.92, hy = cy + Math.sin(a) * rr * 0.92;
      x.strokeStyle = '#c99a2e'; x.lineWidth = R * 0.14; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(hx, hy); x.stroke();
      x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(cx, cy, R * 0.16, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(hx, hy, R * 0.06, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `${12 * dpr}px sans-serif`; x.textAlign = 'center'; x.fillText(t('boreCircle'), cx, cy + R * 1.5);
    } else { // поршень лежить збоку — вставити
      x.fillStyle = '#c3c7cf'; x.beginPath(); x.arc(cx + R * 1.75, cy, R * 0.42, 0, 7); x.fill(); x.strokeStyle = '#7a808c'; x.lineWidth = 3 * dpr; x.stroke();
    }
    for (const p of BR.chips) { p.x += p.vx; p.y += p.vy; p.vy += 0.3 * dpr; p.l -= 1; x.fillStyle = `rgba(230,200,120,${p.l / 40})`; x.fillRect(p.x, p.y, 3 * dpr, 2 * dpr); }
    BR.chips = BR.chips.filter(p => p.l > 0);
    BR.spd *= 0.9;
    requestAnimationFrame(boreLoop);
  }
  function boreMove(ev) {
    if (!BR.on || !BR.inserted || !(ev.buttons & 1) && ev.pointerType === 'mouse') return;
    const c = $('bore-c'), r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const px = (ev.clientX - r.left) - r.width / 2, py = (ev.clientY - r.top) - r.height / 2, rad = Math.hypot(px, py), R = Math.min(r.width, r.height) * 0.36;
    const a = Math.atan2(py, px), now = performance.now();
    if (BR.ang != null && rad > R * 0.25) {
      let da = a - BR.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      const dt = Math.max(8, now - BR.last) / 1000, om = Math.abs(da) / dt;
      if (Math.abs(da) < 1.2) {
        // знімаємо метал: що швидше крутиш — то більше знімає, але різець «гуляє» (овал); палець далеко від кола — теж овал
        // глибина різу зменшується до кінця (чистові проходи), але зупинитися вчасно — твоя справа
        const tot = BR.pist + 0.055 - BR.d0, rem = BR.pist + 0.055 - BR.d, prog = Math.max(0.05, Math.min(1, rem / tot * 1.6));
        const rate = 0.05 * Math.min(2.2, om / 5) * prog;
        BR.d += Math.abs(da) * rate;
        // овал: швидко й нерівно крутиш — різець б'є; повільні рівні проходи вирівнюють
        const wl = Math.min(0.6, Math.max(0, om - 12) * 0.025 + Math.abs(rad / (R * 0.92) - 1) * 0.6), kk = Math.min(1, 0.04 * Math.abs(da));
        BR.oval += (wl - BR.oval) * kk;
        if (Math.random() < 0.6) BR.chips.push({ x: (r.width / 2 + Math.cos(a) * R * 0.9) * dpr, y: (r.height / 2 + Math.sin(a) * R * 0.9) * dpr, vx: (Math.random() - 0.5) * 4 * dpr, vy: -Math.random() * 3 * dpr, l: 40 });
        if (A.S && A.S.blip) A.S.blip(); boreTxt();
      }
    }
    BR.ang = a; BR.last = now;
  }
  function finishBore() {
    const tn = BR.tune;
    if (BR.inserted) {
      const c = Math.round((BR.d - BR.pist) * 1000) / 1000;
      tn.boreS = { done: true, d: BR.d, c, oval: Math.round(BR.oval * 1000) / 1000 };
      if (c >= 0.015 && c <= 0.32) tn.eq.bore = 'big';
      A.toast(c < 0.015 ? t('boreTight') : c < 0.035 ? t('boreSnug') : c <= 0.08 ? t('boreGood') : c <= 0.32 ? t('boreLoose') : t('boreScrap'));
      A.persist(); A.refreshSpec();
    }
    BR.on = false; $('bore').classList.remove('on'); BR.rebuild && BR.rebuild();
  }
  function bindBore() {
    const c = $('bore-c'); if (!c) return;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); BR.ang = null; boreMove(e); });
    c.addEventListener('pointermove', boreMove);
    c.addEventListener('pointerup', () => { BR.ang = null; });
    $('bore-ins').onclick = () => { A.click(); BR.inserted = true; $('bore-ins').style.display = 'none'; boreTxt(); };
    $('bore-done').onclick = () => { A.click(); finishBore(); };
    $('bore-back').onclick = () => { A.click(); BR.on = false; $('bore').classList.remove('on'); };
  }

  // ---------- хаб «Місто»
  function bindCity() {
    $('c-salon').onclick = () => { A.click(); open('salon'); };
    $('c-parts').onclick = () => { A.click(); open('parts'); };
    $('c-flea').onclick = () => { A.click(); open('flea'); };
    $('c-wash').onclick = () => { A.click(); openWash(); };
    $('c-back').onclick = () => { A.click(); A.show('menu'); };
    $('w-back').onclick = () => { A.click(); back(); };
    $('w-close').onclick = () => { A.click(); A.show('city'); };
  }
  function applyLang() {
    for (const [id, k] of [['c-title', 'cityT'], ['c-salon-t', 'salon'], ['c-parts-t', 'parts'], ['c-flea-t', 'flea'], ['c-wash-t', 'wash'], ['c-salon-s', 'salonSub'], ['c-parts-s', 'partsSub'], ['c-flea-s', 'fleaSub'], ['c-wash-s', 'washSub'], ['b-city-t', 'city'], ['wash-rinse', 'washRinse']]) { const el = $(id); if (el) el.textContent = t(k); }
    const d = A.save().bikes[A.save().current]; const el = $('c-wash-d'); if (el && d) el.textContent = `${t('washDirt')}: ${Math.round((d.dirt || 0) * 100)}%`;
  }
  window.Shop = {
    init(api) { A = api; bindCity(); bindWash(); bindBore(); applyLang(); },
    applyLang, carbPanel, open, openWash, t, stopWash() { W.on = false; },
  };
})();
