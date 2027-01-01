"use strict";
// Обучение и режимы управления

const CONTROL_TX = {
  ru:['Управление',['Кнопки','Ползунок'],['Стрелки слева, кнопка прыжка справа','Слева газ и тормоз, прыжок на правой половине экрана']],
  uk:['Керування',['Кнопки','Повзунок'],['Стрілки ліворуч, кнопка стрибка праворуч','Ліворуч газ і гальмо, стрибок на правій половині екрана']],
  pl:['Sterowanie',['Przyciski','Suwak'],['Strzałki po lewej, przycisk skoku po prawej','Po lewej gaz i hamulec, skok na prawej połowie ekranu']],
  en:['Controls',['Buttons','Slider'],['Arrows on the left, jump button on the right','Throttle and brake on the left, jump on the right half']]
};
// Обучение: семь карточек перед первой сменой, потом их можно открыть в настройках
const GUIDE_TX = {
  ru:{ how:'Как играть', skip:'Пропустить', next:'Дальше', go:'Поехали!', done:'Понятно', way:'Режим: ', steps:[
    ['🎮','Управление',['Слева стрелки, справа прыжок.\nПерепрыгивай ямы и забирайся на платформы.','Слева ползунок: чем дальше, тем сильнее газ. Отпустишь, и скутер тормозит.\nПрыжок: нажми справа.']],
    ['📦','Заказы','Жёлтая стрелка и рамка ведут к ресторану, зелёные к клиенту. Иногда дают чаевые: чем быстрее привезёшь, тем больше.\nРаньше времени жми «Завершить смену»: штраф 20\u00a0'+CUR+'. Если выйти в меню, заработок пропадёт. В свободной езде он сохраняется всегда.'],
    ['🔧','Гараж','Транспорт изнашивается. Ниже 70% он едет хуже, тогда нажми «Ремонт». Бензин тоже кончается: в гараже есть «Заправка».\nBroiller 747, Reaktor и Samic работают от батареи, она сама заряжается в гараже за 30 минут или сразу за 5 💎. С тремя купленными один можно сдать в аренду: плата каждый день в 16:00.'],
    ['❤️','Здоровье','Курьер устаёт, и заказ может не отдаться сразу. Накорми его кнопкой «Поесть».\nЕсли подержать эту кнопку, появится Monstr: 100% здоровья и ещё запас сил.'],
    ['💎','Челленджи','Каждый день в 16:00 приходят 16 заданий. За них дают золотые и алмазы на курьеров и электротранспорт.\nНажми на свой кошелёк, чтобы обменять валюту.'],
    ['🎖️','Ранги','За заказы, смены и челленджи дают опыт. С каждым рангом открываются новые карты, курьеры и транспорт, потом их можно купить. Первые 5 смен за день дают двойной опыт.\nНажми на курьера в профиле, чтобы увидеть все 12 рангов.'],
    ['🌐','Онлайн','Смахни кнопку «Начать доставку» или нажми стрелку сбоку от неё: игра переключится на онлайн.\nТам есть гонка 1 на 1 и заезд 2 на 2 против ботов. Друга можно позвать к себе в команду.']] },
  uk:{ how:'Як грати', skip:'Пропустити', next:'Далі', go:'Поїхали!', done:'Зрозуміло', way:'Режим: ', steps:[
    ['🎮','Керування',['Ліворуч стрілки, праворуч стрибок.\nПерестрибуй ями й забирайся на платформи.','Ліворуч повзунок: що далі, то сильніший газ. Відпустиш, і скутер гальмує.\nСтрибок: натисни праворуч.']],
    ['📦','Замовлення','Жовта стрілка й рамка ведуть до ресторану, зелені до клієнта. Іноді дають чайові: що швидше привезеш, то більші.\nРаніше часу тисни «Завершити зміну»: штраф 20\u00a0'+CUR+'. Якщо вийти в меню, заробіток пропаде. У вільній їзді він зберігається завжди.'],
    ['🔧','Гараж','Транспорт зношується. Нижче 70% він їде гірше, тоді натисни «Ремонт». Бензин теж закінчується: у гаражі є «Заправка».\nBroiller 747, Reaktor і Samic працюють від батареї, вона сама заряджається в гаражі за 30 хвилин або одразу за 5 💎. Маючи три транспорти, один можна здати в оренду: плата щодня о 16:00.'],
    ['❤️','Здоров’я','Кур’єр втомлюється, і замовлення може не віддатися одразу. Нагодуй його кнопкою «Поїсти».\nЯкщо потримати цю кнопку, з’явиться Monstr: 100% здоров’я і ще запас сил.'],
    ['💎','Челенджі','Щодня о 16:00 приходять 16 завдань. За них дають золоті й алмази на кур’єрів та електротранспорт.\nНатисни на свій гаманець, щоб обміняти валюту.'],
    ['🎖️','Ранги','За замовлення, зміни й челенджі дають досвід. З кожним рангом відкриваються нові карти, кур’єри та транспорт, потім їх можна купити. Перші 5 змін за день дають подвійний досвід.\nНатисни на кур’єра в профілі, щоб побачити всі 12 рангів.'],
    ['🌐','Онлайн','Змахни кнопку «Почати доставку» або натисни стрілку збоку від неї: гра перемкнеться на онлайн.\nТам є перегони 1 на 1 і заїзд 2 на 2 проти ботів. Друга можна покликати до себе в команду.']] },
  pl:{ how:'Jak grać', skip:'Pomiń', next:'Dalej', go:'Jedziemy!', done:'Jasne', way:'Tryb: ', steps:[
    ['🎮','Sterowanie',['Strzałki po lewej, skok po prawej.\nPrzeskakuj dziury i wskakuj na platformy.','Suwak po lewej: im dalej, tym więcej gazu. Puść, a skuter hamuje.\nSkok: dotknij po prawej.']],
    ['📦','Zamówienia','Żółta strzałka i ramka prowadzą do restauracji, zielone do klienta. Czasem dostaniesz napiwek: im szybciej dowieziesz, tym większy.\nPrzed czasem naciśnij „Zakończ zmianę”: kara 20\u00a0'+CUR+'. Wyjście do menu kasuje zarobek. W swobodnej jeździe zostaje zawsze.'],
    ['🔧','Garaż','Pojazd się zużywa. Poniżej 70% jeździ gorzej, wtedy naciśnij „Naprawa”. Paliwo też się kończy: w garażu jest „Tankuj”.\nBroiller 747, Reaktor i Samic mają baterię: w garażu ładuje się sama w 30 minut albo od razu za 5 💎. Mając trzy pojazdy, jeden możesz wynająć: zapłata codziennie o 16:00.'],
    ['❤️','Zdrowie','Kurier się męczy i może nie oddać zamówienia od razu. Nakarm go przyciskiem „Zjedz”.\nPrzytrzymaj ten przycisk, a pojawi się Monstr: 100% zdrowia i dodatkowy zapas sił.'],
    ['💎','Wyzwania','Codziennie o 16:00 pojawia się 16 zadań. Dają złote i diamenty na kurierów i pojazdy elektryczne.\nNaciśnij swój portfel, żeby wymienić walutę.'],
    ['🎖️','Rangi','Za zamówienia, zmiany i wyzwania dostajesz doświadczenie. Każda ranga odblokowuje nowe mapy, kurierów i pojazdy, które potem można kupić. Pierwsze 5 zmian dnia daje podwójne doświadczenie.\nNaciśnij kuriera w profilu, żeby zobaczyć wszystkie 12 rang.'],
    ['🌐','Online','Przesuń przycisk „Rozpocznij dostawę” albo naciśnij strzałkę obok niego: gra przełączy się na online.\nJest tam wyścig 1 na 1 i jazda 2 na 2 z botami. Do drużyny możesz zaprosić znajomego.']] },
  en:{ how:'How to play', skip:'Skip', next:'Next', go:"Let's go!", done:'Got it', way:'Mode: ', steps:[
    ['🎮','Controls',['Arrows on the left, jump on the right.\nJump over gaps and climb the platforms.','Slider on the left: the further, the more throttle. Let go to brake.\nJump: tap on the right.']],
    ['📦','Orders','The yellow arrow and frame lead to a restaurant, the green ones to a customer. Sometimes you get a tip: the faster you deliver, the bigger it is.\nTo stop early, press Finish Shift: the fine is 20\u00a0'+CUR+'. Leaving to the menu loses the money. In free roam you always keep it.'],
    ['🔧','Garage','Your ride wears out. Below 70% it gets worse, so press Repair. Petrol runs out too: refuel in the garage.\nBroiller 747, Reaktor and Samic run on a battery: it recharges in the garage in 30 minutes, or right away for 5 💎. Once you own three rides, you can rent one out: paid every day at 16:00.'],
    ['❤️','Health','A tired courier may not hand over an order right away. Press Eat to feed them.\nHold that button and Monstr appears: 100% health plus extra energy.'],
    ['💎','Challenges','16 tasks arrive every day at 16:00. They pay gold and diamonds for couriers and electric rides.\nTap your wallet to exchange currency.'],
    ['🎖️','Ranks','Orders, shifts and challenges give XP. Each rank unlocks new maps, couriers and rides, which you can then buy. The first 5 shifts of the day give double XP.\nTap the courier in your profile to see all 12 ranks.'],
    ['🌐','Online','Swipe the “Start Delivery” button or tap an arrow next to it: the game switches to online.\nThere is a 1 vs 1 race and a 2 vs 2 run against bots. You can invite a friend to your team.']] }
};
const guideTx = () => GUIDE_TX[saveData.settings.lang] || GUIDE_TX.en;
let guideStep = 0, guideFirst = false;
function renderGuide(){
  const tx = guideTx(), [icon, title, text] = tx.steps[guideStep], ctl = sliderOn() ? 1 : 0, btn = gid('guideCtlBtn');
  gid('guideIcon').textContent = icon; gid('guideTitle').textContent = title;
  gid('guideText').replaceChildren(...(Array.isArray(text) ? text[ctl] : text).split('\n').map(line => { const s = document.createElement('span'); s.textContent = line; return s; }));
  btn.hidden = guideStep>0; btn.textContent = '⇄ '+tx.way+(CONTROL_TX[saveData.settings.lang] || CONTROL_TX.en)[1][ctl];
  gid('guideDots').innerHTML = tx.steps.map((_, i) => `<i${i===guideStep ? ' class="on"' : ''}></i>`).join('');
  gid('guideNextBtn').textContent = guideStep<tx.steps.length-1 ? tx.next : guideFirst ? tx.go : tx.done;
  gid('guideSkipBtn').hidden = !guideFirst;
}
function guideSlide(dir){ for(const id of ['guideTitle','guideCard']) move(gid(id), [{ opacity:0, transform:`translateX(${dir*44}px)` }, { opacity:1, transform:'none' }], 300); }
function openGuide(first){ guideStep = 0; guideFirst = first; renderGuide(); showScreen('guideScreen','flex','fwd'); }
function endGuide(){ saveData.guided = true; persistSave(); guideFirst ? showScreen('modeScreen','flex','fwd') : showScreen('settingsScreen','flex','back'); }
