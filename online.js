"use strict";
/* Онлайн. «1 на 1»: гонка с живым соперником. «2 на 2» (mode:'duo'): два игрока против двух ботов, счёт команды общий.
   Столкнуться с другим игроком нельзя, но заказы общие: кто первый приехал, тот и забрал. Боту можно прыгнуть на голову.
   Сервер: Firebase Realtime Database, доступ описан в database.rules.json.
   Игра (index.html) вызывает методы объекта online только в режимах с live:true (GAME_MODES.online и duo).
   ONLINE_VER повышать, когда меняются карты, физика или порядок заказов: разные версии не встречаются в одной гонке. */
{
const FB_CONFIG = {
  apiKey: 'AIzaSyC9KowLU-nyvIwN3ZrA7k4KXI4TOhXtJKY', authDomain: 'globorush.firebaseapp.com',
  databaseURL: 'https://globorush-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'globorush',
  storageBucket: 'globorush.firebasestorage.app', messagingSenderId: '639957826931', appId: '1:639957826931:web:452ff78178af0879319906'
};
const ONLINE_VER = 6, GOAL = 10, TEAM_GOAL = 20, RACE_MS = 300e3, TEAM_MS = 480e3, SEND_MS = 125, HOLD_MS = 300, GONE_MS = 10e3, FAR = 200, ASK_MS = 60e3;      // ASK_MS = сколько живёт приглашение

const TX = {
  ru:{ playOn:'Играть онлайн', m1:'1 на 1', m2:'2 на 2', fast:'Быстрая игра', fast1:'Соперника и карту подберёт игра', fast2:'Напарника и карту подберёт игра', pick:'Выбрать игрока', pickD:'Кто сейчас ищет игру', list:'Список', friends:'Друзья', friendsD:'Позовите друга и выберите карту', openF:'Открыть', inNet:'В сети', streak:'Серия побед', bonus:'награда больше на',
    rating:'Рейтинг', byAvg:'Кто больше получает за один заказ', avgF:'за заказ', ordersF:'заказов', noOrders:'нет заказов', rateAlone:'Добавьте друзей, и они появятся в рейтинге', howTo:'Как играть онлайн',
    info:[['🏁','1 на 1','Гонка с живым соперником до 10 заказов. Заказы общие: кто первый приехал, тот и забрал.'], ['🤝','2 на 2','Вы с напарником против двух ботов, до 20 заказов на команду. Прыгните боту на голову, и он уронит заказ. За серию побед награда растёт.'], ['⚖️','Силы равны','Транспорт в онлайне у всех едет одинаково. Карту подбирает игра, а в комнате с другом её выбираете вы.'], ['🟢','Друзья','Добавьте друга по коду из 6 цифр. Кружок рядом с именем:'], ['📊','Рейтинг','Вы и друзья по средней оплате за заказ. Чем быстрее доставка, тем больше чаевые.']],
    pickM:'Выберите напарника', searchM:'Ищем напарника...', aloneM:'Пока никого нет. Можно подождать, позвать друга или взять напарника-бота', botM:'Взять напарника-бота', foundM:'Напарник найден!', leftM:'Напарник вышел', noAnsM:'Напарник не ответил', to20:'до 20 заказов на команду',
    duoT:'2 на 2 против ботов', raceT:'Гонка 1 на 1', anyMap:'Случайная карта', start:'Начать', hostStarts:'Карту и старт выбирает', roomQ:'Код комнаты', out:'← Выйти', friendIn:'готов', sent:'Приглашение отправлено:', declined:'сейчас не может играть', myCode:'Мой код:', addF:'+ Добавить', byCode:'Позвать по коду', call:'Позвать', off:'не в сети', on:'в сети', busyF:'в игре', between:'между вами', noFriends:'Друзей пока нет. Обменяйтесь кодами или добавьте соперника после гонки', codeAny:'Код комнаты (5 цифр) или друга (6 цифр)', noPlayer:'Игрок с таким кодом не найден', asked:'Запрос отправлен', wants:'хочет дружить', accept:'Принять', later:'Не сейчас', invites:'зовёт вас в игру', toF:'+ В друзья', del:'Удалить?', selfCode:'Это ваш собственный код', botN:'Бот', power:'Сила', team:'Ваша команда', bots:'Боты', ally:'Напарник вышел, за него едет бот', knock:'Заказ выпал!', 
    auto:'Авто', pickQ:'Выберите соперника', play:'Играть', busy:'Этот игрок уже в гонке. Выберите другого', empty:'Пока никого нет. Как только кто-то появится, он будет в списке', late:'Заказ перехватили!', title:'Онлайн', desc:'Борьба за заказы с живым соперником', wins:'Побед:', quick:'Быстрая гонка', quickD:'Игра подберёт соперника сама, или выберите его из списка', find:'Найти соперника', friend:'С другом', friendD:'Создайте код и отправьте его другу или введите его код',
    make:'Создать код', enter:'Ввести код', back:'← Назад', cancel:'Отмена', connect:'Подключаемся...', search:'Ищем соперника...', here:'Сейчас в онлайне:', alone:'Пока никого нет. Можно подождать, позвать друга или сыграть с ботом', bot:'Играть с ботом',
    code:'Ваш код', wait:'Отправьте код другу. Гонка начнётся, когда он его введёт', share:'Отправить код', copied:'Код скопирован', shareTx:'Погнали в Globo Rush! Онлайн → Ввести код:', codeQ:'Введите код друга', join:'Поехали',
    noRoom:'Такой код не найден. Проверьте цифры', oldVer:'У вас разные версии игры. Обновите игру на обоих телефонах', noNet:'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз', noAns:'Соперник не ответил', found:'Соперник найден!', rank:'Ранг', to10:'до 10 заказов',
    lost:'нет связи', left:'Соперник вышел', again:'Реванш', waitAgain:'Ждём ответа...', wantsAgain:'Реванш? Соперник ждёт', surrender:'Выйти', runs:'Гонка идёт!', me:'Вы' },
  uk:{ playOn:'Грати онлайн', m1:'1 на 1', m2:'2 на 2', fast:'Швидка гра', fast1:'Суперника й карту підбере гра', fast2:'Напарника й карту підбере гра', pick:'Обрати гравця', pickD:'Хто зараз шукає гру', list:'Список', friends:'Друзі', friendsD:'Покличте друга та оберіть карту', openF:'Відкрити', inNet:'У мережі', streak:'Серія перемог', bonus:'нагорода більша на',
    rating:'Рейтинг', byAvg:'Хто більше отримує за одне замовлення', avgF:'за замовлення', ordersF:'замовлень', noOrders:'немає замовлень', rateAlone:'Додайте друзів, і вони з’являться в рейтингу', howTo:'Як грати онлайн',
    info:[['🏁','1 на 1','Перегони з живим суперником до 10 замовлень. Замовлення спільні: хто перший приїхав, той і забрав.'], ['🤝','2 на 2','Ви з напарником проти двох ботів, до 20 замовлень на команду. Стрибніть боту на голову, і він упустить замовлення. За серію перемог нагорода зростає.'], ['⚖️','Сили рівні','Транспорт в онлайні в усіх їде однаково. Карту підбирає гра, а в кімнаті з другом її обираєте ви.'], ['🟢','Друзі','Додайте друга за кодом із 6 цифр. Кружечок біля імені:'], ['📊','Рейтинг','Ви та друзі за середньою оплатою за замовлення. Що швидша доставка, то більші чайові.']],
    pickM:'Оберіть напарника', searchM:'Шукаємо напарника...', aloneM:'Поки нікого немає. Можна зачекати, покликати друга або взяти напарника-бота', botM:'Взяти напарника-бота', foundM:'Напарника знайдено!', leftM:'Напарник вийшов', noAnsM:'Напарник не відповів', to20:'до 20 замовлень на команду',
    duoT:'2 на 2 проти ботів', raceT:'Перегони 1 на 1', anyMap:'Випадкова карта', start:'Почати', hostStarts:'Карту й старт обирає', roomQ:'Код кімнати', out:'← Вийти', friendIn:'готовий', sent:'Запрошення надіслано:', declined:'зараз не може грати', myCode:'Мій код:', addF:'+ Додати', byCode:'Покликати за кодом', call:'Покликати', off:'не в мережі', on:'у мережі', busyF:'у грі', between:'між вами', noFriends:'Друзів поки немає. Обміняйтеся кодами або додайте суперника після перегонів', codeAny:'Код кімнати (5 цифр) або друга (6 цифр)', noPlayer:'Гравця з таким кодом не знайдено', asked:'Запит надіслано', wants:'хоче дружити', accept:'Прийняти', later:'Не зараз', invites:'кличе вас у гру', toF:'+ У друзі', del:'Видалити?', selfCode:'Це ваш власний код', botN:'Бот', power:'Сила', team:'Ваша команда', bots:'Боти', ally:'Напарник вийшов, замість нього їде бот', knock:'Замовлення випало!', 
    auto:'Авто', pickQ:'Оберіть суперника', play:'Грати', busy:'Цей гравець уже в перегонах. Оберіть іншого', empty:'Поки нікого немає. Щойно хтось з’явиться, він буде у списку', late:'Замовлення перехопили!', title:'Онлайн', desc:'Боротьба за замовлення з живим суперником', wins:'Перемог:', quick:'Швидкі перегони', quickD:'Гра підбере суперника сама, або оберіть його зі списку', find:'Знайти суперника', friend:'З другом', friendD:'Створіть код і надішліть його другові або введіть його код',
    make:'Створити код', enter:'Ввести код', back:'← Назад', cancel:'Скасувати', connect:'Підключаємося...', search:'Шукаємо суперника...', here:'Зараз в онлайні:', alone:'Поки нікого немає. Можна зачекати, покликати друга або зіграти з ботом', bot:'Грати з ботом',
    code:'Ваш код', wait:'Надішліть код другові. Перегони почнуться, коли він його введе', share:'Надіслати код', copied:'Код скопійовано', shareTx:'Погнали в Globo Rush! Онлайн → Ввести код:', codeQ:'Введіть код друга', join:'Поїхали',
    noRoom:'Такий код не знайдено. Перевірте цифри', oldVer:'У вас різні версії гри. Оновіть гру на обох телефонах', noNet:'Немає зв’язку із сервером. Перевірте інтернет і спробуйте ще раз', noAns:'Суперник не відповів', found:'Суперника знайдено!', rank:'Ранг', to10:'до 10 замовлень',
    lost:'немає зв’язку', left:'Суперник вийшов', again:'Реванш', waitAgain:'Чекаємо відповіді...', wantsAgain:'Реванш? Суперник чекає', surrender:'Вийти', runs:'Перегони тривають!', me:'Ви' },
  pl:{ playOn:'Graj online', m1:'1 na 1', m2:'2 na 2', fast:'Szybka gra', fast1:'Gra dobierze rywala i mapę', fast2:'Gra dobierze partnera i mapę', pick:'Wybierz gracza', pickD:'Kto teraz szuka gry', list:'Lista', friends:'Znajomi', friendsD:'Zaproś znajomego i wybierz mapę', openF:'Otwórz', inNet:'Online', streak:'Seria wygranych', bonus:'nagroda większa o',
    rating:'Ranking', byAvg:'Kto dostaje więcej za jedno zamówienie', avgF:'za zamówienie', ordersF:'zamówień', noOrders:'brak zamówień', rateAlone:'Dodaj znajomych, a pojawią się w rankingu', howTo:'Jak grać online',
    info:[['🏁','1 na 1','Wyścig z żywym rywalem do 10 zamówień. Zamówienia są wspólne: kto pierwszy, ten zabiera.'], ['🤝','2 na 2','Ty i partner kontra dwa boty, do 20 zamówień na drużynę. Skocz botowi na głowę, a upuści zamówienie. Za serię wygranych nagroda rośnie.'], ['⚖️','Równe szanse','Online wszystkie pojazdy jadą tak samo. Mapę dobiera gra, a w pokoju ze znajomym wybierasz ją ty.'], ['🟢','Znajomi','Dodaj znajomego kodem z 6 cyfr. Kółko obok imienia:'], ['📊','Ranking','Ty i znajomi według średniej zapłaty za zamówienie. Im szybsza dostawa, tym większy napiwek.']],
    pickM:'Wybierz partnera', searchM:'Szukamy partnera...', aloneM:'Na razie nikogo nie ma. Możesz poczekać, zaprosić znajomego albo wziąć bota', botM:'Weź bota do drużyny', foundM:'Partner znaleziony!', leftM:'Partner wyszedł', noAnsM:'Partner nie odpowiedział', to20:'do 20 zamówień na drużynę',
    duoT:'2 na 2 z botami', raceT:'Wyścig 1 na 1', anyMap:'Losowa mapa', start:'Start', hostStarts:'Mapę i start wybiera', roomQ:'Kod pokoju', out:'← Wyjdź', friendIn:'gotowy', sent:'Zaproszenie wysłane:', declined:'nie może teraz grać', myCode:'Mój kod:', addF:'+ Dodaj', byCode:'Zaproś kodem', call:'Zaproś', off:'offline', on:'online', busyF:'w grze', between:'między wami', noFriends:'Nie masz jeszcze znajomych. Wymieńcie się kodami albo dodaj rywala po wyścigu', codeAny:'Kod pokoju (5 cyfr) lub znajomego (6 cyfr)', noPlayer:'Nie ma gracza z takim kodem', asked:'Prośba wysłana', wants:'chce cię dodać', accept:'Przyjmij', later:'Nie teraz', invites:'zaprasza cię do gry', toF:'+ Do znajomych', del:'Usunąć?', selfCode:'To twój własny kod', botN:'Bot', power:'Siła', team:'Twoja drużyna', bots:'Boty', ally:'Partner wyszedł, zastępuje go bot', knock:'Zamówienie wypadło!', 
    auto:'Auto', pickQ:'Wybierz rywala', play:'Graj', busy:'Ten gracz już się ściga. Wybierz innego', empty:'Na razie nikogo nie ma. Gdy ktoś się pojawi, zobaczysz go na liście', late:'Zamówienie przejęte!', title:'Online', desc:'Walka o zamówienia z żywym rywalem', wins:'Wygrane:', quick:'Szybki wyścig', quickD:'Gra sama dobierze rywala albo wybierz go z listy', find:'Znajdź rywala', friend:'Ze znajomym', friendD:'Utwórz kod i wyślij go znajomemu albo wpisz jego kod',
    make:'Utwórz kod', enter:'Wpisz kod', back:'← Wstecz', cancel:'Anuluj', connect:'Łączymy...', search:'Szukamy rywala...', here:'Teraz online:', alone:'Na razie nikogo nie ma. Możesz poczekać, zaprosić znajomego albo zagrać z botem', bot:'Graj z botem',
    code:'Twój kod', wait:'Wyślij kod znajomemu. Wyścig ruszy, gdy go wpisze', share:'Wyślij kod', copied:'Kod skopiowany', shareTx:'Jedziemy w Globo Rush! Online → Wpisz kod:', codeQ:'Wpisz kod znajomego', join:'Jedziemy',
    noRoom:'Nie ma takiego kodu. Sprawdź cyfry', oldVer:'Macie różne wersje gry. Zaktualizujcie grę na obu telefonach', noNet:'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie', noAns:'Rywal nie odpowiedział', found:'Rywal znaleziony!', rank:'Ranga', to10:'do 10 zamówień',
    lost:'brak połączenia', left:'Rywal wyszedł', again:'Rewanż', waitAgain:'Czekamy na odpowiedź...', wantsAgain:'Rewanż? Rywal czeka', surrender:'Wyjdź', runs:'Wyścig trwa!', me:'Ty' },
  en:{ playOn:'Play online', m1:'1 vs 1', m2:'2 vs 2', fast:'Quick game', fast1:'The game picks the rival and the map', fast2:'The game picks the teammate and the map', pick:'Pick a player', pickD:'Who is looking for a game now', list:'List', friends:'Friends', friendsD:'Invite a friend and choose the map', openF:'Open', inNet:'Online', streak:'Win streak', bonus:'reward up by',
    rating:'Rating', byAvg:'Who earns more per order', avgF:'per order', ordersF:'orders', noOrders:'no orders', rateAlone:'Add friends and they will show up here', howTo:'How online works',
    info:[['🏁','1 vs 1','A race against a live rival to 10 orders. Orders are shared: whoever gets there first takes it.'], ['🤝','2 vs 2','You and a teammate against two bots, to 20 orders per team. Jump on a bot’s head and it drops the order. A win streak raises the reward.'], ['⚖️','Equal rides','Online every vehicle rides the same. The game picks the map; in a room with a friend you choose it.'], ['🟢','Friends','Add a friend with their 6-digit code. The dot next to a name:'], ['📊','Rating','You and your friends by average pay per order. Faster deliveries bring bigger tips.']],
    pickM:'Pick a teammate', searchM:'Looking for a teammate...', aloneM:'Nobody is here yet. You can wait, invite a friend or take a bot teammate', botM:'Take a bot teammate', foundM:'Teammate found!', leftM:'Your teammate left', noAnsM:'Your teammate did not answer', to20:'to 20 orders per team',
    duoT:'2 vs 2 against bots', raceT:'1 vs 1 race', anyMap:'Random map', start:'Start', hostStarts:'Map and start are up to', roomQ:'Room code', out:'← Leave', friendIn:'ready', sent:'Invitation sent:', declined:'cannot play right now', myCode:'My code:', addF:'+ Add', byCode:'Invite by code', call:'Invite', off:'offline', on:'online', busyF:'in game', between:'head to head', noFriends:'No friends yet. Swap codes or add a rival after a race', codeAny:'Room code (5 digits) or friend code (6 digits)', noPlayer:'No player with this code', asked:'Request sent', wants:'wants to be friends', accept:'Accept', later:'Not now', invites:'invites you to play', toF:'+ Add friend', del:'Remove?', selfCode:'This is your own code', botN:'Bot', power:'Power', team:'Your team', bots:'Bots', ally:'Your teammate left, a bot takes over', knock:'Order dropped!', 
    auto:'Auto', pickQ:'Pick a rival', play:'Play', busy:'This player is already racing. Pick another', empty:'Nobody here yet. Players show up in this list', late:'Order snatched!', title:'Online', desc:'Fight a live rival for orders', wins:'Wins:', quick:'Quick race', quickD:'Let the game find a rival or pick one from the list', find:'Find a rival', friend:'With a friend', friendD:'Create a code and send it to a friend, or enter their code',
    make:'Create code', enter:'Enter code', back:'← Back', cancel:'Cancel', connect:'Connecting...', search:'Looking for a rival...', here:'Online now:', alone:'Nobody is here yet. You can wait, invite a friend or play a bot', bot:'Play a bot',
    code:'Your code', wait:'Send the code to a friend. The race starts when they enter it', share:'Send code', copied:'Code copied', shareTx:'Race me in Globo Rush! Online → Enter code:', codeQ:'Enter your friend’s code', join:'Go',
    noRoom:'No such code. Check the digits', oldVer:'You have different game versions. Update the game on both phones', noNet:'Cannot reach the server. Check your internet and try again', noAns:'The rival did not answer', found:'Rival found!', rank:'Rank', to10:'to 10 orders',
    lost:'no connection', left:'The rival left', again:'Rematch', waitAgain:'Waiting for an answer...', wantsAgain:'Rematch? Rival is waiting', surrender:'Leave', runs:'The race is on!', me:'You' }
};
const tx = () => TX[saveData.settings.lang] || TX.en;
const el = (tag, cls, text) => { const e = document.createElement(tag); if(cls) e.className = cls; if(text!==undefined) e.textContent = text; return e; };   // имена соперников только через textContent
const btn = (text, fn, cls='') => { const b = el('button', cls, text); b.onclick = fn; return b; };
const lehmer = seed => { let s = (Math.abs(Math.floor(seed))%2147483646)+1; for(let i=0;i<4;i++) s = s*16807%2147483647; return () => (s = s*16807%2147483647)/2147483647; };

/* ---------- Связь ---------- */
let db = null, uid = null, offset = 0, linked = false, loading = null, wanted = false;
const at = path => FB.ref(db, path), srvNow = () => Date.now()+offset;
const later = (ms, fn) => new Promise((_, no) => setTimeout(() => { fn?.(); no(new Error('timeout')); }, ms));
function load(){
  return loading ||= (async () => {
    if(!window.FB) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'firebase.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load')); }; document.head.append(s); });
    const app = FB.initializeApp(FB_CONFIG);
    const auth = FB.initializeAuth(app, { persistence:[FB.indexedDBLocalPersistence, FB.browserLocalPersistence, FB.inMemoryPersistence] });
    db = FB.getDatabase(app); FB.goOffline(db);
    FB.onValue(at('.info/serverTimeOffset'), s => { offset = s.val() || 0; });
    FB.onValue(at('.info/connected'), s => { linked = !!s.val(); if(linked && wanted) relink(); else { hereOk = false; seen(); } });
    return auth;
  })().catch(e => { loading = null; throw e; });
}
async function connect(){
  wanted = true;
  await Promise.race([later(12e3), (async () => {
    const auth = await load(); await auth.authStateReady();
    if(!auth.currentUser) await FB.signInAnonymously(auth);
    uid = auth.currentUser.uid; if(!wanted) throw new Error('left');
    FB.goOnline(db); while(!linked && wanted) await new Promise(r => setTimeout(r, 60));
  })()]);
}
// После каждого (пере)подключения: отметка «в онлайне» и что сделать серверу, если связь оборвётся
function relink(){
  if(!uid) return;
  FB.onDisconnect(at('online/'+uid)).remove(); mark(); social();
  if(room){ FB.onDisconnect(at(`rooms/${room.id}/gone/${room.side}`)).set(FB.serverTimestamp()); FB.remove(at(`rooms/${room.id}/gone/${room.side}`)).catch(()=>{}); }
}
// Отметка для друзей: true = в сети, 'race' = в игре (гонка или обычная смена)
function mark(){ if(uid && linked && wanted) return FB.set(at('online/'+uid), room?.data?.start || inGame && curScreen!=='endScreen' ? 'race' : true).then(() => true, () => false); }
function disconnect(){
  stopCount?.(); stopCount = null; if(stay()) return;            // есть друзья или включён «Онлайн»: остаёмся на связи, чтобы приходили приглашения
  sleep();
}
function sleep(){
  wanted = false; if(!db) return;
  if(uid && linked) FB.remove(at('online/'+uid)).catch(()=>{});
  setTimeout(() => { if(!wanted) FB.goOffline(db); }, 400);         // дать последним записям уйти
}

/* ---------- Подбор пары ---------- */
let room = null, step = 0, stopQueue = null, stopCount = null, timers = [];      // step меняется при каждом новом действии: ответы на старое игнорируются
const after = (ms, fn) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const card = () => ({ uid, name:(saveData.profile.name || 'Courier').slice(0,20), rank:rankNow(), r:ride().r, v:horseOut('online') ? spare() : ride().v, maps:Object.keys(MAP_SHOP).filter(m => MAPS[m] && owns(m)).join() });
const isDuo = () => room?.data?.mode==='duo', modeNow = () => saveData.settings.onlineMode==='duo' ? 'duo' : 'race';
const streak = () => saveData.stats.duoStreak || 0, bonus = n => Math.min(5, n)*10;      // серия побед 2 на 2: +10% к заработку за каждую, не больше 50%
const fresh = (quick, more) => ({ host:card(), map:saveData.settings.onlineMap || '-', seed:Math.floor(Math.random()*2147483646), t:FB.serverTimestamp(), ver:ONLINE_VER, quick, mode:modeNow(), lvl:Math.min(10, 1+streak()), ...more });
function leaveRoom(){
  if(!room) return; const { id, side, off, data, over } = room; off?.(); room = null;
  const path = 'rooms/'+id; FB.onDisconnect(at(`${path}/gone/${side}`)).cancel();
  const other = side==='host' ? 'guest' : 'host';
  if(data?.start && !over && !data.win){ if(data[other] && !data.gone?.[other]) duel(false);                            // вышел из гонки: победа соперника, а в команде конец своей серии
    if(data.mode!=='duo') FB.set(at(path+'/win'), other).catch(()=>{}); else { saveData.stats.duoStreak = 0; persistSave(); }
  }
  if(!data?.[other] || data.gone?.[other]) FB.remove(at(path)).catch(()=>{}); else FB.set(at(`${path}/gone/${side}`), FB.serverTimestamp()).catch(()=>{});
  mark();
}
function stopSearch(){
  step++; clearTimers(); stopQueue?.(); stopQueue = null;
  if(db && uid && linked) FB.remove(at('queue/'+uid)).catch(()=>{});
  callOff();
  leaveRoom();
}
function enter(id, side){
  room = { id, side, data:null, tracks:{}, over:false };
  relink(); const mine = room;
  room.off = FB.onValue(at('rooms/'+id), s => { if(room===mine) roomChanged(s.val()); }, () => {});
}
async function begin(fn){
  stopSearch(); const my = step; initAudio(); showWait(tx().connect);
  try { await connect(); if(my!==step) return; await fn(my); }
  catch { if(my===step){ stopSearch(); showMenu(tx().noNet); } }
}
// Карта: выбранная хозяином комнаты (d.pick) или случайная из тех, что открыты хотя бы у одного, кроме прошлой карты хозяина комнаты (d.map). Считается из общего зерна, поэтому у обоих одна
function roomMaps(){
  const own = c => String(c?.maps || '').split(','), both = [...own(room.data.host), ...own(room.data.guest)];
  return Object.keys(MAPS).filter(m => m==='city' || both.includes(m)).sort();
}
function raceMap(){
  const d = room.data, all = roomMaps(); if(all.includes(d.pick)) return d.pick;
  const other = all.filter(m => m!==d.map), pool = other.length ? other : all;
  return pool[Math.floor(lehmer(d.seed+31)()*pool.length)];
}
const auto = () => saveData.settings.onlineAuto!==false;
let queue = {}, taking = false, missed = null;            // очередь ищущих, идёт ли вызов, к кому не успели
const queueCard = id => ({ room:id, t:FB.serverTimestamp(), ver:ONLINE_VER, name:card().name, rank:card().rank, auto:auto(), mode:modeNow() });
const quick = () => begin(async my => {
  const id = FB.push(at('rooms')).key;
  await FB.set(at('rooms/'+id), fresh(true)); if(my!==step) return FB.remove(at('rooms/'+id));
  await FB.onDisconnect(at('queue/'+uid)).remove();
  enter(id, 'host');
  alone = false; await FB.set(at('queue/'+uid), queueCard(id)); if(my!==step) return FB.remove(at('queue/'+uid));
  queue = {}; taking = false; missed = new Set(); hosts = {}; showSearch();
  after(15e3, () => { alone = true; if(curPart==='wait') showSearch(); });
  stopQueue = FB.onValue(at('queue'), s => { queue = s.val() || {}; if(my!==step) return; if(auto()) autoPick(); else if(curPart==='wait') showSearch(); });
});
// Занять соперника можно только один раз, за этим следит сервер. Своя комната при этом закрывается
async function challenge(host){
  const q = queue[host], old = room, my = step; if(!q || taking || !old || old.data?.guest) return; taking = true;
  try {
    await FB.update(at('/'), { [`rooms/${q.room}/guest`]:card(), ['queue/'+host]:null, ['queue/'+uid]:null });
    if(my!==step){ FB.set(at(`rooms/${q.room}/gone/guest`), FB.serverTimestamp()).catch(()=>{}); return; }
    stopQueue?.(); stopQueue = null; clearTimers(); old.off?.(); FB.onDisconnect(at(`rooms/${old.id}/gone/host`)).cancel(); FB.remove(at('rooms/'+old.id)).catch(()=>{});
    enter(q.room, 'guest');
  } catch(e){
    if(my!==step) return; missed.add(q.room); taking = false;
    const s = await FB.get(at('queue')).catch(()=>null); if(s && my===step) queue = s.val() || {};
    if(my===step && !room?.data?.guest) auto() ? autoPick() : showSearch(tx().busy);
  }
}
const rivals = () => Object.entries(queue).filter(([k,q]) => k!==uid && q.ver===ONLINE_VER && (q.mode||'race')===modeNow() && !missed.has(q.room)).sort((a,b) => a[1].t-b[1].t || (a[0]<b[0] ? -1 : 1));
// «Авто»: самый ранний ждёт, остальные приходят к тем, кто раньше. Кто снял галочку, выбирает сам, к нему автоматически не приходят
function autoPick(){
  const me = queue[uid]; if(!me) return;
  const first = rivals().find(([k,q]) => q.auto!==false && (q.t<me.t || (q.t===me.t && k<uid))); if(first) challenge(first[0]);
}
function setAuto(on){
  saveData.settings.onlineAuto = on; persistSave(); if(!room || room.data?.guest) return;
  FB.set(at('queue/'+uid), queueCard(room.id)).catch(()=>{}); showSearch();
}
// Комната для своих: код из пяти цифр, карту и старт выбирает хозяин
const openRoom = (friend, msg) => begin(async my => {
  for(let i=0;i<6;i++){
    const code = String(10000+Math.floor(Math.random()*90000));
    try { await FB.set(at('rooms/'+code), fresh(false, { lobby:true, pick:'-' })); } catch(e){ if(i<5) continue; throw e; }       // код занят: берём другой
    if(my!==step) return FB.remove(at('rooms/'+code));
    enter(code, 'host'); room.msg = msg || ''; if(friend) invite(friend, code); return;
  }
});
const joinCode = code => begin(async my => {
  const s = await FB.get(at('rooms/'+code)), r = s.val(); if(my!==step) return;
  if(!r || !r.host || r.guest || r.ally || r.quick || r.gone?.host || srvNow()-r.t>3600e3) return showEnter(tx().noRoom, code);
  if(r.ver!==ONLINE_VER) return showEnter(tx().oldVer, code);
  try { await FB.set(at(`rooms/${code}/guest`), card()); } catch(e){ if(my===step) showEnter(tx().noRoom, code); return; }
  if(my!==step){ FB.set(at(`rooms/${code}/gone/guest`), FB.serverTimestamp()).catch(()=>{}); return; }
  enter(code, 'guest');
});

/* ---------- Комната ---------- */
const foeSide = () => room.side==='host' ? 'guest' : 'host';
const foe = () => room?.data?.[foeSide()];
const foeName = () => String(foe()?.name || (isDuo() ? botCard('b2').name : t('rivalLabel'))).slice(0,20);
const goal = () => isDuo() ? TEAM_GOAL : GOAL, raceMs = () => isDuo() ? TEAM_MS : RACE_MS, mine = () => isDuo() ? 'team' : room.side;
// Боты: b0 и b1 против нас, b2 заменяет напарника. Кто на чём едет, решает зерно комнаты
const BOT_NAMES = [['Рома','Roma'], ['Женя','Zhenya'], ['Оля','Ola'], ['Юра','Yura'], ['Аня','Ania']];
function botCard(id){
  const i = +id[1], rnd = lehmer(room.data.seed+57), a = Math.floor(rnd()*4), b = Math.floor(rnd()*5), rs = Object.keys(RIDERS), vs = Object.keys(VEHICLES).filter(v => !VEHICLES[v].with);
  const taken = [room.data.host, room.data.guest].map(c => String(c?.name || '').trim().toLowerCase()), free = BOT_NAMES.filter(n => !n.some(x => taken.includes(x.toLowerCase())));      // бот не тёзка игрока
  return { bot:true, r:rs[(a+i)%rs.length], v:vs[(b+i*2)%vs.length], name:`${tx().botN} ${free[i][['ru','uk'].includes(saveData.settings.lang) ? 0 : 1]}`, lvl:room.data.lvl || 1 };
}
const newTrack = (c, color) => {
  const r = RIDERS[c.r] ? c.r : 'dan', v = VEHICLES[c.v] && !VEHICLES[c.v].with ? c.v : 'kissbi', img = new Image(); img.src = `ride_${r}_${v}.webp`;
  return { r, v, img, color, name:String(c.name || t('rivalLabel')).slice(0,20), samples:[], late:[], play:-1e9, seen:0, ex:0, ey:0, at:null, stun:0, carry:[] };
};
function makeTracks(){
  const R = room, d = R.data, T = R.tracks; if(foe()) T[foeSide()] ||= newTrack(foe(), '#4dd0ff');
  if(isDuo()){ T.b0 ||= newTrack(botCard('b0'), '#ff8a80'); T.b1 ||= newTrack(botCard('b1'), '#ff8a80'); if(d.ally) T.b2 ||= newTrack(botCard('b2'), '#4dd0ff'); }
}
const whoName = s => s==='host' || s==='guest' ? String(room.data[s]?.name || '').slice(0,20) : botCard(s).name;
const total = () => { if(!room) return [delivered, rivalDelivered]; const n = room?.data?.n || {}; return isDuo() ? [delivered+(n[foeSide()]||0)+(n.ally||0), n.bots||0] : [delivered, n[foeSide()]||0]; };
function roomChanged(d){
  const R = room, was = R.data;
  if(!d){ if(!was) return; d = { ...was, gone:{ ...was.gone, [foeSide()]:1 } }; }               // соперник вышел последним и убрал комнату
  R.data = d; const o = foeSide(), full = x => !!(x?.host && (x.guest || x.ally));
  if(d.lobby && !d.start){
    if(d.guest && !was?.guest){ callOff(true); vibrate(60,.5); [659,880].forEach((f,i) => setTimeout(() => tone(f,.16,'triangle',.14), i*110)); makeTracks(); }
    if(d.gone?.[o] && d[o]){ const msg = isDuo() ? tx().leftM : tx().left; if(R.side==='host') openRoom(null, msg); else failed(msg); return; }
    if(!d.ally) return showLobby();
  }
  if(!full(d)) return;
  if(!full(was) && !d.lobby || d.ally && !was?.ally && !d.start){       // пара собралась
    stopQueue?.(); stopQueue = null; clearTimers(); callOff(true); if(linked) FB.onDisconnect(at('queue/'+uid)).cancel();
    makeTracks(); showFound(); vibrate(60,.5); [659,880,1175].forEach((f,i) => setTimeout(() => tone(f,.16,'triangle',.14), i*110));
    const ready = () => { if(room===R) FB.set(at(`rooms/${R.id}/ready/${R.side}`), true).catch(()=>{}); };
    Promise.race([Promise.all(Object.values(R.tracks).map(T => T.img.decode().catch(()=>{}))), new Promise(ok => setTimeout(ok, 3e3))]).then(ready);
    after(12e3, () => { if(room===R && !R.data.start) failed(isDuo() ? tx().noAnsM : tx().noAns); });
  }
  if(!d.start){
    if(d.gone?.[o] && d[o]) return failed(isDuo() ? tx().leftM : tx().left);
    if(R.side==='host' && !d.lobby && d.ready?.host && (d.ready?.guest || !d.guest) || R.side==='host' && d.lobby && d.ally && d.ready?.host) setStart();
    return;
  }
  makeTracks();
  if(!was?.start){
    R.start = d.start; clearTimers(); if(d.lobby) showFound(); mark();
    after(Math.max(0, d.start-srvNow()-4100), () => { if(room===R) launch(); });
  }
  const run = currentMode.live && inGame && !R.over;
  if(run){
    for(const k in d.got) if(d.got[k]!==R.side && !was?.got?.[k]){
      const s = shopsRT[orderAt(+k.slice(1)).shop], T = R.tracks[d.got[k]]; popups.push({ x:s.x, y:GROUND_Y-165, txt:`🍔 ${whoName(d.got[k])}`, t:1.4, c:T?.color==='#ff8a80' || !isDuo() ? '#ff9d5c' : '#4dd0ff' }); if(Math.abs(s.x-P.x)<400) sfx.steal();
    }
    syncOrders();
  }
  const T = R.tracks[o], pos = d.pos?.[o]; if(T && pos && pos!==was?.pos?.[o] && R.t0) takePos(T, pos);
  if(d.bots && d.bots!==was?.bots && R.t0){ R.botsAt = performance.now(); if(!R.sim) takeBots(d.bots); }
  if(R.sim && !boss()) R.sim = null;                      // ботов подхватил напарник
  if(R.sim) for(const b in d.hit) if(d.hit[b]!==was?.hit?.[b]) knock(b);
  if(run){
    for(const [k, s] of [[o,o],['ally','b2'],['bots','']]) if((d.n?.[k]||0)>(was?.n?.[k]||0)){
      const at0 = s ? R.tracks[s]?.at : R.lastDrop; if(at0) popups.push({ x:at0.x, y:at0.y-165, txt:`${s ? whoName(s) : tx().bots} +1`, t:1.4, c:s ? '#4dd0ff' : '#ff8a80' });
    }
    if(d.ally && !was?.ally && d.guest) popups.push({ x:P.x, y:P.y-190, txt:tx().ally, t:3, c:'#4dd0ff' });
    rivalDelivered = total()[1];
  }
  if(d.gone?.[o]) R.goneAt ||= srvNow(); else R.goneAt = 0;
  if(d.win && !R.claiming && !R.over && running) finish(d.win===mine() ? 'win' : 'lose');
  if(R.over) rematchChanged();
}
function setStart(){ const R = room; if(R.starting) return; R.starting = true; FB.set(at(`rooms/${R.id}/start`), Math.round(srvNow())+7000).catch(()=>{ R.starting = false; }); }
function toMenu(){ if(inGame){ inGame = false; RS = null; document.body.classList.remove('in-game'); clearRecord(); mark(); } }
function failed(msg){ const inRace = inGame; stopSearch(); if(!inRace) showMenu(msg); }
function launch(){
  currentMode = isDuo() ? GAME_MODES.duo : GAME_MODES.online; saveData.settings.onlineMap = raceMap(); applyMap(saveData.settings.onlineMap);
  startGameCountdown(true);
}

/* ---------- Гонка: эти методы вызывает игра ---------- */
let rndOrder = Math.random, lastShops = [], lastHomes = [], list = [], asking = 0;
// Общий список заказов из зерна комнаты: заказ номер N у обоих в одном ресторане и по одному адресу
function orderAt(n){
  while(list.length<=n){
    const pick = a => a[Math.floor(rndOrder()*a.length)], S = shops.map((s,i) => i).filter(i => !lastShops.includes(i)), si = pick(S.length ? S : [0]);
    const far = i => Math.abs(customers[i].x-shops[si].x), free = customers.map((c,i) => i).filter(i => !lastHomes.includes(i)), good = free.filter(i => far(i)>=600 && far(i)<=2700);
    const ci = good.length ? pick(good) : free.sort((a,b) => far(b)-far(a))[0];
    lastShops = [...lastShops, si].slice(-2); lastHomes = [...lastHomes, ci].slice(-3); list.push({ n:list.length, shop:si, to:ci });
  }
  return list[n];
}
// Вдвоём за каждый заказ борются: на карте ждёт один. В команде ездят четверо, поэтому ждут два
function syncOrders(){
  const got = room.data.got || {}, last = (isDuo() ? 2 : 1)+Object.keys(got).length; for(const s of shopsRT) s.pending = [];
  for(let n=0;n<last;n++) if(!got['o'+n]){ const o = orderAt(n); shopsRT[o.shop].pending.push(o); }
  recalcPendingCount();
}
let sentAt = 0, sentPos = '';
function finish(res){
  if(!room || room.over) return; room.over = true; room.res = res; room.sim = null; paused = false; rivalDelivered = total()[1];
  const st = saveData.stats, win = res==='win', f = foe();
  if(isDuo()){
    room.bonus = win ? bonus(streak()) : 0; if(room.bonus) earningsPLN = +(earningsPLN*(1+room.bonus/100)).toFixed(2);
    st.duoStreak = win ? streak()+1 : 0; if(win) st.duoWins = (st.duoWins||0)+1; st.duoBest = Math.max(st.duoBest||0, st.duoStreak);
  }
  if(win && (isDuo() || delivered>=3)) st.onlineWins = (st.onlineWins||0)+1;
  if(f?.uid && res!=='draw') duel(win, delivered>=3);
  if(f?.uid && res!=='draw'){ const all = saveData.settings.vs ||= {}, v = all[f.uid] ||= { w:0, l:0, d:0 }; isDuo() ? v.d++ : win ? v.w++ : v.l++; }
  dismissScreen('pauseScreen'); finishShift(); publish();
}
function claim(who){                                      // первым записал победу на сервер: он и победил
  const R = room; if(R.claimed) return; R.claimed = R.claiming = true;      // пока сервер не ответил, своя запись видна только нам
  FB.set(at(`rooms/${R.id}/win`), who).then(() => { R.claiming = false; if(room===R) finish(who===mine() ? 'win' : 'lose'); }, () => { R.claiming = false; setTimeout(() => { R.claimed = false; }, 1000); });
}
// Взял заказ номер n: он в сумке
function bagIt(n, x){
  orders.push({ n, target:customers[orderAt(n).to], takenAt:shiftT, color:ORDER_COLORS[0] }); if(orders.length>1) track('pair',1);
  recalcTargetedCustomers(); recalcCustomerOrdersMap(); sfx.pickup();
  fly(x, GROUND_Y-46, toBag); popups.push({ x, y:GROUND_Y-145, txt:`${pickTx().order} (${orders.length}/${courier().capacity})`, t:1.3, c:'#FFC107' });
}
const canTake = () => linked && orders.length+asking<courier().capacity && total()[0]<goal();
// Заказы, которые бот уронил: их поднимает любой игрок
const fallen = () => Object.entries(room.data.fall || {}).filter(([k]) => !room.data.lift?.[k]).map(([k,x]) => ({ n:+k.slice(1), x }));

/* ---------- Боты в «2 на 2» ----------
   Ими управляет один телефон: хозяин комнаты, а если он пропал, напарник (поле ctl). Остальные видят их так же, как живого игрока.
   Бот едет по тем же правилам, что и игрок: газ, тормоз, обычный прыжок. Уровень меняет только скорость и паузы. */
const boss = () => (room.data.ctl || 'host')===room.side;
const newBot = (id, x, up=0, carry=[]) => ({ id, x, y:GROUND_Y-up, vx:0, vy:0, prevY:GROUND_Y-up, face:1, ground:!up, carry, rest:.4+Math.random()*.6, stun:0, imm:0, cpX:x, goal:null, wait:0, think:0, landT:0, asking:false });
function wakeBots(){
  const R = room; R.sim = {}; const start = { b0:WORLD_W*.55, b1:WORLD_W*.75, b2:260 };
  for(const id of ['b0','b1','b2']) if(R.tracks[id]){ const T = R.tracks[id], a = T.at; R.sim[id] = newBot(id, a ? a.x : solid(start[id]), a ? Math.max(0, GROUND_Y-a.y) : 0, T.carry.slice()); }
}
const solid = x => { const g = grounds.reduce((a,b) => gapTo(b,x)<gapTo(a,x) ? b : a); return Math.max(g.x+50, Math.min(g.x+g.w-50, Math.max(40, Math.min(WORLD_W-40, x)))); };
const gapTo = (s, x) => Math.max(0, s.x-x, x-s.x-s.w), RISE = 130, LEAP = 275;                  // на сколько вверх и вдаль хватает обычного прыжка
// Поверхности снизу вверх, по которым забираются к дому
function ladder(g){
  const S = plats, top = S.find(s => Math.abs(s.y-g.y)<8 && gapTo(s, g.x)<30); if(!top) return [];
  const path = [top]; let c = top;
  for(let i=0;i<4 && GROUND_Y-c.y>RISE;i++){
    const n = S.filter(s => !path.includes(s) && s.y-c.y<=RISE && s.y>c.y+10).map(s => [Math.max(0, s.x-c.x-c.w, c.x-s.x-s.w), s]).filter(q => q[0]<LEAP).sort((a,b) => a[0]-b[0])[0]; if(!n) break;
    c = n[1]; path.unshift(c);
  }
  return path;
}
function pickGoal(b){
  const others = Object.values(room.sim).filter(q => q!==b && (q.id==='b2')===(b.id==='b2')), list = b.carry.map(n => { const c = customers[orderAt(n).to]; return { x:c.x, y:c.y, n }; });
  if(b.carry.length<2) for(const s of shopsRT) for(const o of s.pending) if(!others.some(q => q.goal?.shop && q.goal.n===o.n && Math.abs(q.x-s.x)<Math.abs(b.x-s.x))) list.push({ x:s.x, y:GROUND_Y, shop:s, n:o.n });
  list.sort((p,q) => Math.abs(p.x-b.x)-Math.abs(q.x-b.x));
  return list[0] || { x:shops[(b.id.charCodeAt(1)+Math.floor(shiftT/9))%shops.length].x, y:GROUND_Y, idle:true };
}
function steer(b, dt){                                    // [куда, сила прыжка]
  if((b.think -= dt)<=0 || !b.goal){ b.think = .25; const g = pickGoal(b); if(!b.goal || g.n!==b.goal.n || !!g.shop!==!!b.goal.shop) b.wait = 0; b.goal = g; }
  const g = b.goal; b.wait += dt; let tx = g.x, up = null; if(g.idle && Math.abs(g.x-b.x)<120) return [0,0];
  const here = b.ground ? plats.find(s => Math.abs(s.y-b.y)<4 && gapTo(s, b.x)<20) : null;
  if(g.y<GROUND_Y-10 && b.y>g.y+10){
    if(b.wait>7 && b.ground && Math.abs(g.x-b.x)<60) return [0, Math.sqrt(2*GRAV*(b.y-g.y+35))];            // застрял под домом: один высокий прыжок, чтобы гонка не встала
    if(b.wait<=7){
      const path = ladder(g); for(const s of path) if(b.y-s.y<=RISE && s.y<b.y-4 && gapTo(s, b.x)<LEAP-45) up = s;
      if(here && path.includes(here)) up = path[path.indexOf(here)+1] || up; up ||= path[0] || null; if(!b.ground && b.aim) up = b.aim;
      if(up) tx = Math.max(up.x+30, Math.min(up.x+up.w-30, b.x));
    }
  } else if(!b.ground) b.aim = null;
  const gap = here && up && up!==here ? Math.max(up.x-here.x-here.w, here.x-up.x-up.w) : 0;
  if(gap>40){                                             // прыжок с края: разбег ровно такой, чтобы долететь
    const d = Math.sign(up.x-here.x), left = ((d>0 ? here.x+here.w : here.x)-b.x)*d, need = Math.min(500, (gap+25)/((JUMP_V+Math.sqrt(Math.max(0, JUMP_V*JUMP_V-2*GRAV*(here.y-up.y))))/GRAV));
    if(left<Math.max(8, Math.abs(b.vx)*.03)){ if(b.vx*d>=need){ b.aim = up; b.back = false; return [d, JUMP_V]; } b.back = true; }
    if(left>Math.min(here.w-12, need*need/1800+25)) b.back = false; return [b.back ? -d : d, 0];
  }
  const dx = tx-b.x, stop = b.vx*Math.abs(b.vx)/2/(b.ground ? 1300 : AIR_ACCEL); let dir = Math.abs(dx)<22 ? 0 : Math.sign(dx-stop*.9) || 0;
  if(!dir && Math.abs(b.vx)>60 && b.ground) dir = -Math.sign(b.vx);
  if(!b.ground) return [dir, 0];
  const go = Math.sign(b.vx) || 1, ahead = b.x+go*(35+Math.abs(b.vx)*.1);
  if(b.y>=GROUND_Y-2 && !grounds.some(q => ahead>q.x && ahead<q.x+q.w) && Math.abs(b.vx)>60) return [dir, JUMP_V];
  if(up && Math.abs(dx)<Math.max(25, Math.abs(b.vx)*.35)){ b.aim = up; return [dir, JUMP_V]; }
  return [dir, 0];
}
function stepBot(b, dt){
  if(b.stun>0){ b.stun -= dt; if(b.stun<=0) b.imm = 1.5; } else b.imm = Math.max(0, b.imm-dt);
  b.rest = Math.max(0, b.rest-dt); b.landT = Math.max(0, b.landT-dt);
  const [dir, jump] = b.stun>0 || b.rest>0 ? [0,0] : steer(b, dt), cap = MAX_SPD*1.6*(b.id==='b2' ? .92 : Math.min(1, .82+.03*(room.data.lvl||1)));
  if(dir){ b.face = dir; b.vx += dir*(b.ground ? ACCEL : AIR_ACCEL)*dt; if(b.ground && Math.sign(b.vx)!==dir) b.vx += dir*BRAKE*dt; }
  else if(b.ground){ const f = FRICTION*(b.rest>0 || b.stun>0 ? 2 : 1)*dt; b.vx = Math.abs(b.vx)<=f ? 0 : b.vx-Math.sign(b.vx)*f; }
  b.vx = Math.max(-cap, Math.min(cap, b.vx)); if(jump && b.ground){ b.vy = -jump; b.ground = false; }
  const air = !b.ground; b.prevY = b.y; b.vy = Math.min(950, b.vy+GRAV*dt); b.x = Math.max(30, Math.min(WORLD_W-30, b.x+b.vx*dt)); b.y += b.vy*dt; b.ground = false;
  if(b.vy>=0) for(const s of collisionSurfaces) if(s!==mover && b.x+20>=s.x && b.x-20<=s.x+s.w && b.prevY<=s.y+6 && b.y>=s.y){ b.y = s.y; b.vy = 0; b.ground = true; if(air) b.landT = .24; break; }
  if(b.ground && b.y===GROUND_Y) b.cpX = b.x;
  if(b.y>H+200){ b.x = solid(b.cpX); b.y = GROUND_Y; b.vx = b.vy = 0; b.ground = true; b.rest = 1; }
  if(b.stun>0 || !b.ground) return;
  if(b.carry.length<2 && !b.asking && b.rest<=0 && b.y===GROUND_Y) for(const s of shopsRT) if(s.pending.length && Math.abs(s.x-b.x)<58){ botTake(b, s.pending[0].n); break; }
  for(let i=b.carry.length-1;i>=0;i--){
    const c = customers[orderAt(b.carry[i]).to]; if(Math.abs(b.x-c.x)>=58 || Math.abs(b.y-c.y)>=48) continue;
    b.carry.splice(i,1); b.goal = null; b.think = 0; b.rest = pauseOf(); const k = b.id==='b2' ? 'ally' : 'bots'; room.lastDrop = { x:c.x, y:c.y };
    room.botN ||= { bots:room.data.n?.bots||0, ally:room.data.n?.ally||0 }; if(room.botN[k]<TEAM_GOAL) FB.set(at(`rooms/${room.id}/n/${k}`), ++room.botN[k]).catch(()=>{});
  }
}
const pauseOf = () => Math.max(.12, .75-.08*(room.data.lvl||1))*(.7+Math.random()*.6);
function botTake(b, n){
  const R = room; b.asking = true;
  FB.set(at(`rooms/${R.id}/got/o${n}`), b.id).then(() => { if(room===R){ b.asking = false; b.carry.push(n); b.goal = null; b.think = 0; b.rest = pauseOf(); } }, () => { b.asking = false; });
}
// На бота прыгнули: он стоит оглушённый, заказы падают на дорогу
function knock(id){
  const b = room.sim?.[id]; if(!b || b.stun>0 || b.imm>0) return; b.stun = 2.6; b.vx = 0; b.goal = null;
  if(!b.carry.length) return; const x = Math.round(solid(b.x)), up = {}; b.carry.forEach((n,i) => { up[`fall/o${n}`] = Math.round(solid(x+i*46)); }); b.carry = [];
  FB.update(at('rooms/'+room.id), up).catch(()=>{});
}
function stomp(){
  if(!isDuo() || P.vy<=0 || P.onGround) return;
  for(const id of ['b0','b1']){
    const T = room.tracks[id], a = T?.at; if(!a || a.stun || performance.now()<(T.noHit||0) || Math.abs(P.x-a.x)>=56 || P.y<=a.y-100 || P.y>=a.y-30) continue;
    T.noHit = performance.now()+4100; P.vy = -JUMP_V*.8; P.y = Math.min(P.y, a.y-100); P.onGround = false; P.standOn = null; track('stun',1); sfx.bump();
    popups.push({ x:a.x, y:a.y-165, txt:a.bag ? tx().knock : 'STUN!', t:1.3, c:'#ffd54f' }); for(let i=0;i<8;i++) spawnParticle(a.x, a.y-95, '#ffd54f', 160);
    FB.set(at(`rooms/${room.id}/hit/${id}`), Math.round(raceNow())).catch(()=>{}); return;
  }
}
const botPose = b => !b.ground ? 8+(b.vy<-180 ? 0 : b.vy<180 ? 1 : 2) : b.landT>0 ? 11 : Math.abs(b.vx)<15 ? 0 : Math.abs(b.vx)>230 ? 4 : 2;
function runBots(dt, now){
  const R = room; if(!R.sim){
    if(boss()) return wakeBots();
    if(linked && (R.goneAt && now-R.goneAt>1500 || performance.now()-R.botsAt>5000) && !R.askBoss){ R.askBoss = true; FB.set(at(`rooms/${R.id}/ctl`), R.side).then(() => { R.askBoss = false; }, () => { R.askBoss = false; }); }      // телефон с ботами пропал
    return;
  }
  if(R.tracks.b2 && !R.sim.b2){ const a = R.tracks[foeSide()]?.at; R.sim.b2 = newBot('b2', solid(a ? a.x : 260)); }
  for(const id in R.sim) stepBot(R.sim[id], dt);
  if(linked && now-(R.botSent||0)>=SEND_MS*1.2){
    R.botSent = now; const ms = Math.round(raceNow());
    FB.set(at(`rooms/${R.id}/bots`), Object.values(R.sim).map(b => [b.id, ms, Math.round(b.x), Math.round(GROUND_Y-b.y), b.face, botPose(b), b.carry.length, Math.round(b.vx), b.ground ? 0 : Math.round(-b.vy), b.stun>0 ? 1 : 0, b.carry.join('.')].join()).join(';')).catch(()=>{});
  }
}
function takeBots(str){
  for(const one of String(str).split(';')){
    const f = one.split(','), T = room.tracks[f[0]]; if(!T) continue;
    T.stun = +f[9] ? 1 : 0; T.carry = (f[10] || '').split('.').filter(Boolean).map(Number); takePos(T, f.slice(1,9).join());
  }
}

/* Ход соперника. Пакеты приходят неровно, поэтому он показан с небольшой задержкой по своим часам play:
   задержка подстраивается под связь, часы ускоряются или отстают не больше чем на 6%, и рывков скорости не видно. */
const raceNow = () => performance.now()-room.t0;            // часы гонки: поправка времени от сервера посреди гонки их не сдвигает
function takePos(R, str){
  const [ms, x, up, face, i, bag, vx, vy] = String(str).split(',').map(Number); if([ms,x,up,face,i,bag,vx,vy].some(v => !Number.isFinite(v))) return;
  const S = R.samples, prev = S.at(-1); if(prev && ms<=prev.ms) return;
  R.late.push(raceNow()-ms); if(R.late.length>32) R.late.shift();
  const was = prev && R.play>prev.ms ? ghostAt(R, R.play) : null;               // показывали наугад: разницу с правдой сгладим
  if(prev && ms-prev.ms>SEND_MS*2 && !prev.vx && !prev.vy) S.push({ ...prev, ms:ms-SEND_MS });      // стоял на месте и ничего не слал
  S.push({ ms, x, up, face, i:Math.max(0, Math.min(11, i|0)), bag:Math.max(0, Math.min(2, bag|0)), vx, vy }); if(S.length>24) S.splice(0, S.length-24);
  if(was){ const now = ghostAt(R, R.play), dx = was.x+R.ex-now.x, dy = was.up+R.ey-now.up; if(Math.abs(dx)<160 && Math.abs(dy)<160){ R.ex = dx; R.ey = dy; } else R.ex = R.ey = 0; }
}
// Где соперник был в миг ms: между пакетами плавная кривая по скорости, после последнего пакета катится дальше не больше HOLD_MS
function ghostAt(R, ms){
  const S = R.samples; let k = S.length-1; while(k>0 && S[k].ms>ms) k--;
  const a = S[k], b = S[k+1], T = b ? (b.ms-a.ms)/1000 : 0; if(ms<=a.ms) return a;
  if(!b){ const t = Math.min(ms-a.ms, HOLD_MS)/1000, s = t-t*t/(HOLD_MS/500); return { ...a, x:a.x+a.vx*s, up:a.up ? Math.max(0, a.up+a.vy*s) : 0 }; }
  if(Math.abs(b.x-a.x)>900*T+60 || b.up-a.up>900*T+60) return a;              // упал в овраг и вернулся: без плавного переезда
  const f = (ms-a.ms)/1000/T, g = f*f*(3-2*f), p = f*(1-f)*(1-f)*T, q = f*f*(f-1)*T;
  return { ...a, x:a.x+(b.x-a.x)*g+a.vx*p+b.vx*q, up:Math.max(0, a.up+(b.up-a.up)*g+a.vy*p+b.vy*q) };
}
// Один раз за кадр
function ghostNow(R){
  if(!R.samples.length) return { x:150, up:0, face:1, i:0, bag:0 };
  const now = raceNow(), dt = Math.min(250, now-R.seen); R.seen = now;
  const late = [...R.late].sort((a,b) => a-b), aim = now-late[Math.floor((late.length-1)*.97)]-SEND_MS-20, off = aim-R.play;      // почти все пакеты к этому мигу уже здесь
  if(Math.abs(off)>1200) R.play = aim; else R.play += dt*(1+Math.max(-.06, Math.min(.06, off/2000)));
  const k = Math.exp(-dt/300); R.ex *= k; R.ey *= k; const g = ghostAt(R, R.play); return { ...g, x:g.x+R.ex, up:Math.max(0, g.up+R.ey) };
}
Object.assign(online, {
  // Одинаковые ходовые качества у обоих: Kissbi и DAN без износа и усталости
  stats: () => ({ capacity:VEHICLES.kissbi.cap, jump:1, speed:1, accel:1, brake:1, push:1, pay:RIDERS.dan.pay, patience:1, boost:1, miss:0 }),
  reset(){
    if(!room?.data) return; const seed = room.data.seed;
    rndOrder = lehmer(seed); online.rnd = lehmer(seed+7919); lastShops = []; lastHomes = []; list = []; asking = 0; sentAt = 0; sentPos = ''; makeTracks(); for(const T of Object.values(room.tracks)) Object.assign(T, { samples:[], late:[], play:-1e9, seen:0, ex:0, ey:0, at:null });
    Object.assign(room, { sim:null, botN:null, botsAt:performance.now()+8000, t0:performance.now()-(srvNow()-room.start) });
  },
  // Заказ достаётся тому, чью запись сервер принял первой
  take(shop){
    const R = room, o = shop.pending[0]; if(!R || !canTake()) return; asking++;
    FB.set(at(`rooms/${R.id}/got/o${o.n}`), R.side).then(() => true, () => false).then(ok => {
      if(room!==R) return; asking--; if(R.over || !running) return;
      if(ok) bagIt(o.n, shop.x); else popups.push({ x:shop.x, y:GROUND_Y-145, txt:tx().late, t:1.4, c:'#ff6b6b' });
    });
  },
  sync(){ if(room?.data) syncOrders(); },
  title: () => isDuo() ? [tx().m2, tx().to20] : [tx().m1, tx().to10],      // для шторки перед стартом
  go(start){                                              // оба стартуют в одну и ту же секунду
    const R = room; if(!R) return; const wait = R.start-srvNow();
    if(wait>20) setTimeout(() => { if(room===R && inGame) start(); }, Math.min(wait, 8000)); else start();
  },
  left: () => room ? Math.max(0, Math.min(raceMs(), room.start+raceMs()-srvNow()))/1000 : 0,
  tick(dt){                                               // true: гонка закончилась
    const R = room; if(!R) return true;
    const now = srvNow(), t = raceNow()/1000; if(Math.abs(t-shiftT)>.6) shiftT = t;      // после сворачивания погода и платформы снова идут вместе с соперником
    if(R.data.win && !R.claiming){ finish(R.data.win===mine() ? 'win' : 'lose'); return true; }
    const [a, b] = total();
    if(now>R.start+raceMs()+800){ finish(a>b ? 'win' : a<b ? 'lose' : 'draw'); return true; }
    if(now>R.start+raceMs()) return true;                  // время вышло: ждём последние доставки соперника
    if(isDuo()){
      runBots(dt, now); stomp();
      if(!R.claimed && linked && (a>=TEAM_GOAL || b>=TEAM_GOAL)) claim(a>=TEAM_GOAL ? 'team' : 'bots');
      if(R.goneAt && now-R.goneAt>GONE_MS && linked && !R.data.ally && !R.askAlly){ R.askAlly = true; FB.set(at(`rooms/${R.id}/ally`), true).catch(()=>{ R.askAlly = false; }); }      // напарник не вернулся: за него бот
      if(P.onGround && Math.abs(P.y-GROUND_Y)<42) for(const f of fallen()) if(Math.abs(P.x-f.x)<46 && canTake() && !(R.picking ||= {})[f.n]){
        R.picking[f.n] = true; asking++;
        FB.set(at(`rooms/${R.id}/lift/o${f.n}`), R.side).then(() => true, () => false).then(ok => { if(room!==R) return; asking--; if(ok && !R.over && running) bagIt(f.n, f.x); });
      }
    } else {
      if(R.goneAt && now-R.goneAt>GONE_MS && linked) claim(R.side);
      if(delivered>=GOAL && !R.claimed) claim(R.side);
    }
    if(now-sentAt>=SEND_MS && linked){
      const pos = [Math.round(P.x), Math.round(GROUND_Y-P.y), P.facing, poseNow, Math.min(2, orders.length), Math.round(P.vx+(P.standOn ? P.standOn.dx*120 : 0)), P.onGround ? 0 : Math.round(-P.vy)].join();
      if(pos!==sentPos){ sentPos = pos; sentAt = now; FB.set(at(`rooms/${R.id}/pos/${R.side}`), Math.round(raceNow())+','+pos).catch(()=>{}); }
    }
    return false;
  },
  delivered(n){ const R = room; if(R) FB.set(at(`rooms/${R.id}/n/${R.side}`), Math.min(goal(), n)).then(() => { if(n>=GOAL && room===R && !isDuo()) claim(R.side); }).catch(()=>{}); },
  draw(){
    if(!room) return;
    for(const f of fallen()) if(f.x>camX-60 && f.x<camX+W+60){                    // выпавший заказ на дороге
      const y = GROUND_Y-20-Math.abs(Math.sin(shiftT*4))*7; ctx.fillStyle = 'rgba(255,198,41,.28)'; ctx.beginPath(); ctx.arc(f.x, y, 27, 0, 7); ctx.fill();
      rr(f.x-16, y-14, 32, 28, 5); ctx.fillStyle = '#ffc629'; ctx.fill(); ctx.strokeStyle = '#6b4a00'; ctx.lineWidth = 2; ctx.stroke(); ctx.font = '17px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText('🍔', f.x, y+6);
    }
    for(const id in room.tracks){
      const T = room.tracks[id], b = room.sim?.[id], g = b ? { x:b.x, up:GROUND_Y-b.y, face:b.face, i:botPose(b), bag:b.carry.length } : ghostNow(T), y = GROUND_Y-g.up, away = id===foeSide() && room.goneAt;
      T.at = { x:g.x, y, bag:g.bag, stun:b ? b.stun>0 : T.stun }; if(away && room.data.ally){ T.at = null; continue; }
      if(g.x<camX-120 || g.x>camX+W+120) continue;
      ctx.save(); ctx.globalAlpha = away ? .4 : 1; ctx.translate(g.x, y); ctx.scale(turn(id, g.face<0 ? -1 : 1, T.v), 1);
      const up0 = T.up0 ?? g.up; T.up0 = g.up; if(drawDt) T.vyS = (T.vyS||0)+((up0-g.up)/drawDt-(T.vyS||0))*Math.min(1, drawDt*14);      // скорость по высоте: наклон в прыжке как у себя
      if(g.i===11 && T.wasI!==11) landPuff(g.x, y, 600); T.wasI = g.i;
      airTilt(id, false, g.i<8 || g.i===11, T.vyS||0);
      if(T.img.complete && T.img.naturalWidth) drawPose(T.img, g.i, T.r, T.v);
      ctx.restore();
    }
  },
  marks(){
    if(!room) return; const far = { '-1':0, 1:0 };
    for(const id in room.tracks){
      const T = room.tracks[id], g = T.at, live = id===foeSide(), name = live && room.goneAt ? `${T.name}: ${tx().lost}` : T.name; if(!g) continue;
      if(g.x>camX-120 && g.x<camX+W+120){
        ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center'; const w = ctx.measureText(name).width+20, y = g.y-128;
        rr(g.x-w/2, y-15, w, 22, 11); ctx.fillStyle = 'rgba(12,20,32,.8)'; ctx.fill(); ctx.strokeStyle = T.color; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = T.color; ctx.fillText(name, g.x, y+1);
        drawSlots(g.x, y-34, g.bag, T.color, 2, id);
        if(g.stun) for(let k=0;k<3;k++){ const a = shiftT*5+k*2.094; drawStar(g.x+Math.cos(a)*24, g.y-112+Math.sin(a)*7, 6); }
      }
      if(Math.abs(g.x-P.x)>=FAR){                         // стрелка на каждого, в одну сторону они встают друг под другом
        const dir = Math.sign(g.x-P.x); arrow(T, dir, -115+22*far[dir]++, T.color, FAR);
      }
    }
  },
  score: () => [...total(), goal()],
  result: () => room?.res || 'lose',
  endLabel: () => isDuo() ? `${tx().team} : ${tx().bots}${room.res==='win' && streak() ? ` · 🔥 ${streak()}${room.bonus ? ` · +${room.bonus}%` : ''}` : ''}` : `${saveData.profile.name} : ${foeName()}`,
  ended(){ rematchChanged(); friendBtn(); },
  again(){
    const R = room; if(!R || foe() && R.data.gone?.[foeSide()]){ stopSearch(); online.open(); return; }
    if(R.asked) return; R.asked = true; FB.set(at(`rooms/${R.id}/again/${R.side}`), true).catch(()=>{ R.asked = false; }); rematchChanged();
  },
  leave(stay){                                                // из гонки, с итогов или из меню. stay: возвращаемся в «Онлайн», связь ещё нужна
    stopSearch(); if(!stay) disconnect(); if(currentMode.live) currentMode = GAME_MODES.classic;
    if(curMap!==saveData.settings.map) applyMap(saveData.settings.map);
    gid('onFriendBtn').hidden = true;
    gid('playAgainBtn').textContent = t('playAgain'); gid('playAgainBtn').disabled = false; gid('restartBtn').style.display = '';
  },
  open(anim='fwd'){ toMenu(); showMenu(); showScreen('onlineScreen','flex',anim); connect().then(() => { countOnline(); friendList().forEach(face); }).catch(()=>{}); },
  translate(){
    const X = tx(); gid('onlineBackBtn').textContent = X.back; gid('onRateBtn').setAttribute('aria-label', X.rating); gid('onInfoBtn').setAttribute('aria-label', X.howTo); homeMode();
    if(curPart==='menu') showMenu();
  },
  home: () => !!saveData.settings.onlineHome,
  mark, publish
});
function lonely(){ leaveRoom(); const b = gid('playAgainBtn'); b.textContent = tx().title; b.disabled = false; }      // соперник ушёл: кнопка ведёт в «Онлайн»
function rematchChanged(){
  const R = room, b = gid('playAgainBtn'); if(!R || !R.over || curScreen!=='endScreen') return; const d = R.data, o = foeSide();
  if(d.next && !R.moving){                                // оба согласны: новая комната, те же игроки
    R.moving = true; R.off?.(); FB.onDisconnect(at(`rooms/${R.id}/gone/${R.side}`)).cancel();
    if(R.side==='host'){ enter(d.next, 'host'); after(10e3, () => { if(room && !room.data?.guest && !room.data?.ally) lonely(); }); }
    else FB.set(at(`rooms/${d.next}/guest`), card()).then(() => { if(room!==R) return; FB.remove(at('rooms/'+R.id)).catch(()=>{}); enter(d.next, 'guest'); }).catch(lonely);
    return;
  }
  if(d[o] && d.gone?.[o]){ b.textContent = tx().title; b.disabled = false; return; }
  b.textContent = R.asked ? tx().waitAgain : d.again?.[o] ? tx().wantsAgain : tx().again; b.disabled = !!R.asked;
  if(R.side==='host' && d.again?.host && (d.again?.guest || !d.guest) && !R.making){
    R.making = true; const id = FB.push(at('rooms')).key;
    FB.set(at('rooms/'+id), fresh(false, { mode:d.mode || 'race', ...(d.guest ? {} : { ally:true }) })).then(() => FB.set(at(`rooms/${R.id}/next`), id)).catch(()=>{ R.making = false; });
  }
}

/* ---------- Экран «Онлайн» ---------- */
let curPart = 'menu';
function part(name, title, ...nodes){ const b = gid('onlineBody'); b.classList.remove('swap'); if(name!==curPart && curScreen==='onlineScreen'){ void b.offsetWidth; b.classList.add('swap'); move(gid('onlineTitle'), [{ opacity:0 }, { opacity:1 }], 260); } curPart = name; gid('onlineScreen').dataset.part = name; gid('onlineTitle').textContent = title; gid('onlineBody').replaceChildren(...nodes.filter(Boolean)); gid('onlineBackBtn').hidden = name==='found' || name==='wait'; backName(); }
const note = text => text ? el('p', 'on-note', text) : null;
const chips = (...list) => { const d = el('div', 'on-chips'); d.append(...list.map(x => el('span', '', x))); return d; };
const row = (...b) => { const r = el('div', 'on-row'); r.append(...b); return r; };
let hereN = 0, here = {}, hereOk = false;
const hereText = () => hereN>1 ? `${tx().here} ${hereN}` : '';
// Связь с сервером: сколько миллисекунд идёт ответ на свою же отметку «в сети». До 150 три чёрточки, до 350 две, дольше одна
let pings = [], pingT = 0, pingBusy = 0;
const pingLevel = () => { if(!linked || !pings.length) return 0; const m = [...pings].sort((a,b) => a-b)[pings.length>>1]; return m<=150 ? 3 : m<=350 ? 2 : 1; };
const drawPing = () => { const e = gid('onlinePing'); if(e) e.dataset.n = pingLevel(); };
async function ping(){
  clearTimeout(pingT); if(curScreen!=='onlineScreen' || document.hidden){ pings = []; return; }
  pingT = setTimeout(ping, 4000);
  if(!linked){ pings = []; drawPing(); return; }
  if(pingBusy){ if(performance.now()-pingBusy>3000){ pings = [9999]; drawPing(); } return; }      // ответа всё нет
  const t = pingBusy = performance.now(), ok = await mark(); pingBusy = 0;
  if(ok){ pings = [...pings.slice(-2), performance.now()-t]; drawPing(); }
}
function countOnline(){ ping(); stopCount?.(); stopCount = FB.onValue(at('online'), s => { hereN = s.size; here = s.val() || {}; hereOk = true; seen(); const e = gid('onlineHere'); if(e) e.textContent = hereText(); }, ()=>{}); }
const backName = () => { gid('onlineBackBtn').textContent = curPart==='lobby' ? tx().out : tx().back; };
const seg = (cls, on, ...list) => { const d = el('div', 'seg '+cls); for(const [text, fn] of list){ const b = btn(text, fn); b.classList.toggle('on', on===d.childElementCount); d.append(b); } return d; };
const foot = (...n) => { const f = el('div', 'on-line'); f.append(...n.filter(Boolean)); return f; };
function showMenu(msg){
  const X = tx(), duo = modeNow()==='duo', box = (icon, title, desc, b) => { const c = el('div', 'tile on-card'); c.append(el('div','mode-icon',icon), el('div','mode-title',title), el('div','mode-desc',desc), row(b)); return c; };
  const setMode = m => { saveData.settings.onlineMode = m; persistSave(); showMenu(); }, search = on => { saveData.settings.onlineAuto = on; persistSave(); quick(); };
  const news = Object.keys(asks).length, pals = box('', X.friends, '', btn(news ? `🔔 ${news}` : X.openF, () => showFriends())), list = el('div', 'on-pals'); list.id = 'onPals'; list.onclick = () => showFriends();
  pals.classList.add('on-palbox'); pals.firstChild.remove(); pals.querySelector('.mode-desc').replaceWith(list);
  const grid = el('div', 'on-grid three'); grid.append(
    box('⚡', X.fast, duo ? X.fast2 : X.fast1, btn(X.play, () => search(true), 'primary')), box('👥', X.pick, X.pickD, btn(X.list, () => search(false))), pals);
  const hereP = el('div', 'on-here'), hereT = el('span', '', hereText()), bars = el('div', 'on-ping'); hereT.id = 'onlineHere'; bars.id = 'onlinePing'; bars.append(el('i'), el('i'), el('i')); bars.dataset.n = pingLevel(); hereP.append(hereT, bars);
  part('menu', X.title, seg('', duo ? 1 : 0, [X.m1, () => setMode('race')], [X.m2, () => setMode('duo')]), grid,
    note(msg || (duo && streak() ? `🔥 ${X.streak}: ${streak()} · ${X.bonus} ${bonus(streak())}%` : '')), hereP, btn(X.enter, () => showEnter(), 'ghost on-right'));
  showPals();
}
// Друзья в меню: видны всегда, до подключения из памяти телефона
function showPals(){
  const ul = gid('onPals'); if(!ul) return; const top = ul.scrollTop, fs = palsSorted(); ul.classList.toggle('empty', !fs.length);
  ul.replaceChildren(...(fs.length ? fs.map(f => { const c = faces[f] || {}, d = el('div'); d.append(dot(f), el('b', '', String(c.name||'...').slice(0,20)), el('span', '', `📦 ${+c.n||0}`), el('span', '', `🎖️ ${+c.rank||12}`)); return d; }) : [el('p', '', tx().friendsD)])); ul.scrollTop = top;
}
function showInfo(){
  const X = tx(), ul = el('div', 'on-friends on-info');
  for(const [icon, title, text] of X.info){
    const li = el('div', 'tile'), nm = el('div', 'nm'); nm.append(el('b', '', title), el('p', '', text)); li.append(el('em', '', icon), nm); ul.append(li);
    if(icon==='🟢'){ const k = el('p', 'on-key'); for(const [c, w] of [['on', X.on], ['play', X.busyF], ['off', X.off]]) k.append(el('i', 'on-dot '+c), w); nm.append(k); }
  }
  part('info', X.howTo, ul);
}
// Рейтинг: вы и друзья по средней оплате за заказ
function showRating(){
  const X = tx(), me = saveData.stats, ul = el('div', 'on-friends on-rate'), was = curPart==='rating' ? gid('onlineList')?.scrollTop : 0; ul.id = 'onlineList';
  const all = [{ ...card(), n:me.totalDelivered||0, avg:average(), wins:packKd(), a:myAvatar(), me:true }, ...friendList().map(f => ({ ...faces[f], f }))].map(c => ({ ...c, n:+c.n||0, avg:+c.n ? +c.avg||0 : -1 })).sort((a,b) => b.avg-a.avg || b.n-a.n);
  all.forEach((c, i) => {
    const li = el('div', 'tile'+(c.me ? ' me' : '')), nm = el('div', 'nm'), st = el('div', 'st'), s = el('span'), av = avatar(c, true); if(c.f) av.append(dot(c.f));
    nm.append(el('b', '', String(c.name||'...').slice(0,20)), el('i', '', `${X.rank} ${+c.rank||12} · 📦 ${c.n}`)); s.append(el('b', '', c.avg<0 ? '—' : formatPLN(c.avg)), c.avg<0 ? X.noOrders : X.avgF); const k = el('span', 'kd'); k.append(el('b', '', kdText(c.wins)), 'K/D'); st.append(k, s);
    li.append(el('em', '', c.avg<0 ? '—' : ['🥇','🥈','🥉'][i] || String(i+1)), av, nm, st); ul.append(li);
  });
  part('rating', X.rating, note(all.length>1 ? X.byAvg : X.rateAlone), ul); ul.scrollTop = was || 0;
}
const spin = () => el('div', 'on-spin');
const cancel = (...more) => { const f = row(...more.filter(Boolean), btn(tx().cancel, () => { stopSearch(); showMenu(); }, 'ghost on-cancel')); f.classList.add('on-foot'); return f; };
function showWait(text){ part('wait', text, spin(), cancel()); }
function playBot(){ stopSearch(); disconnect(); currentMode = GAME_MODES.competition; startGameCountdown(true); }
// Карточка игрока: курьер по пояс, имя, ранг и транспорт. Без данных это место для будущего соперника
function playerCard(c, cls, ...more){
  const d = el('div', 'on-player '+cls), pic = el('i', 'on-pic'); d.append(pic);
  if(!c){ pic.textContent = '?'; d.append(el('b', '', '...'), el('small', '', tx().rank+' ?')); return d; }
  const r = RIDERS[c.r] || RIDERS.dan, v = VEHICLES[c.v] || VEHICLES.kissbi;
  pic.style.backgroundImage = `url(${r.file}.webp)`;
  d.append(el('b', '', String(c.name || t('rivalLabel')).slice(0,20)), el('small', '', c.bot ? `${tx().power} ${c.lvl}` : `${tx().rank} ${+c.rank||12} · ${v.name}`), ...more); return d;
}
function versus(a, b){ const vs = el('div', 'on-vs'); vs.append(...[a].flat(), el('em', '', 'VS'), ...[b].flat()); if(vs.childElementCount>3) vs.classList.add('four'); return vs; }
// Пара или команда с ботами. Без напарника на его месте more или знак вопроса
const team = (me, mate) => isDuo() ? versus([me, mate], [playerCard(botCard('b0'), 'bot'), playerCard(botCard('b1'), 'bot')]) : versus(me, mate);
// Кто на чём ездит, записано в комнате соперника. Читаем один раз на комнату
let hosts = {};
function hostOf(q){
  if(hosts[q.room]===undefined){ hosts[q.room] = null; FB.get(at(`rooms/${q.room}/host`)).then(s => { hosts[q.room] = s.val(); if(curPart==='wait' && !auto() && !taking) showSearch(); }).catch(()=>{}); }
  return hosts[q.room] || { name:q.name, rank:q.rank };
}
let alone = false;
function showSearch(msg){
  const X = tx(), box = el('label', 'on-auto'), tick = el('input'); tick.type = 'checkbox'; tick.checked = auto(); tick.onchange = () => setAuto(tick.checked); box.append(tick, el('span', '', X.auto));
  const duo = modeNow()==='duo', bot = duo ? btn(X.botM, takeAlly) : btn(X.bot, playBot), pair = () => room?.data ? team(playerCard(card(), 'me'), playerCard(null, 'foe wait')) : versus(playerCard(card(), 'me'), playerCard(null, 'foe wait'));
  if(auto()){ part('wait', duo ? X.searchM : X.search, box, pair(), alone && note(duo ? X.aloneM : X.alone), cancel(alone && bot)); return; }
  const found = rivals(), was = gid('onlineList')?.scrollLeft || 0, ul = el('div', 'on-list'); ul.id = 'onlineList';
  for(const [k,q] of found) ul.append(playerCard(hostOf(q), 'foe', btn(X.play, () => challenge(k), 'primary')));
  part('wait', duo ? X.pickM : X.pickQ, box, found.length ? ul : pair(), note(msg || (found.length ? '' : X.empty)), cancel(!found.length && bot)); ul.scrollLeft = was;
}
// Напарник-бот вместо живого: из очереди выходим и сразу начинаем
function takeAlly(){
  const R = room; if(!R || R.data?.guest) return; FB.remove(at('queue/'+uid)).catch(()=>{});
  FB.set(at(`rooms/${R.id}/ally`), true).catch(() => { if(room===R) failed(tx().noNet); });
}
function shareBtn(code){
  const text = `${tx().shareTx} ${code}`, b = btn(tx().share, () => {
    if(navigator.share) navigator.share({ text }).catch(()=>{});
    else navigator.clipboard?.writeText(text).then(() => { b.textContent = tx().copied; }).catch(()=>{});
  });
  return b;
}
function showLobby(){
  const R = room, d = R.data, X = tx(), host = R.side==='host', duo = isDuo(), all = ['-', ...roomMaps()], now = all.includes(d.pick) ? d.pick : '-', name = m => m==='-' ? `🎲 ${X.anyMap}` : `${THEMES[m].icon} ${mapTx(m)[0]}`;
  const setMap = k => { FB.set(at(`rooms/${R.id}/pick`), all[(all.indexOf(now)+k+all.length)%all.length]).catch(()=>{}); };
  let mate; if(foe()) mate = playerCard(foe(), 'foe'); else { mate = el('div', 'on-player foe wait slot'); mate.append(el('small', '', X.roomQ), el('b', 'on-num', R.id), shareBtn(R.id)); }
  const map = el('div', 'on-map'); if(host) map.append(btn('‹', () => setMap(-1)), el('span', '', name(now)), btn('›', () => setMap(1))); else map.append(el('span', '', name(now)));
  const go = btn(X.start, () => { go.disabled = true; if(d.guest) setStart(); else takeAlly(); }, 'primary'); go.disabled = !d.guest && !duo;
  part('lobby', duo ? X.duoT : X.raceT, team(playerCard(card(), 'me'), mate), map, note(R.msg || (host ? (duo ? X.to20 : X.to10) : `${X.hostStarts} ${foeName()}`)), host && foot(go));
}
function showEnter(msg, was=''){
  const i = el('input', 'on-code'); i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = 6; i.autocomplete = 'off'; i.placeholder = '······'; i.value = was;
  const go = () => { if(/^\d{5,6}$/.test(i.value)){ i.blur(); i.value.length===5 ? joinCode(i.value) : addFriend(i.value); } else i.focus(); };
  i.oninput = () => { i.value = i.value.replace(/\D/g,''); }; i.onkeydown = e => { if(e.key==='Enter') go(); };
  part('enter', tx().codeAny, i, note(msg), row(btn(tx().join, go, 'primary'))); if(!msg) i.focus();
}
function showFound(){
  toMenu();
  const X = tx(), m = raceMap(), duo = isDuo();
  part('found', duo ? (foe() ? X.foundM : X.duoT) : X.found, team(playerCard(room.data[room.side], 'me'), playerCard(foe() || botCard('b2'), 'foe')), chips(`${THEMES[m].icon} ${mapTx(m)[0]}`, `📦 ${duo ? X.to20 : X.to10}`));
  if(curScreen!=='onlineScreen') showScreen('onlineScreen','flex','fade');
}

/* ---------- Друзья и приглашения ----------
   players/{я}: имя, ранг, победы, их видят друзья. codes/{код}: чей это код друга. asks/{кому}/{от кого}: просьба дружить.
   friends/{я}/{друг}: дружба, появляется у обоих, когда просьбу приняли. invites/{кому}/{от кого}: зовёт в комнату, пишет только друг. */
let faces = saveData.settings.pals ||= {}, friends = Object.fromEntries(Object.keys(faces).map(f => [f, true])), asks = {}, calls = {}, heard = false, invited = null, callT = 0;
const friendList = () => Object.keys(friends), stay = () => !!(saveData.settings.onlineHome || saveData.settings.social);
function publish(){
  if(!uid || !linked) return; const c = card(), s = saveData.stats;
  const base = { name:c.name, rank:c.rank, r:c.r, v:c.v, wins:packKd(), t:FB.serverTimestamp() };
  FB.update(at('players/'+uid), { ...base, n:s.totalDelivered||0, avg:average(), a:myAvatar()==='own' ? '' : myAvatar() }).catch(() => FB.update(at('players/'+uid), base)).catch(()=>{});      // со старыми правилами сервера уходят только прежние поля
}
const myAvatar = () => String(saveData.profile.avatar || '').slice(0,12);                  // своё фото ('own') на сервер не уходит
// K/D: победы и поражения онлайн против живых игроков (в 2 на 2 с живым напарником). До v2.27.21 поражения помнил только счёт по соперникам (vs), с него и начинаем
const kd = () => { const s = saveData.stats; if(s.onL===undefined){ const v = Object.values(saveData.settings.vs || {}); s.onW = v.reduce((n,x) => n+(x.w||0), 0); s.onL = v.reduce((n,x) => n+(x.l||0), 0); } return s; };
function duel(win, fair){ const s = kd(); if(!win) s.onL++; else if(fair) s.onW++; persistSave(); }
// На сервер оба числа уходят одним полем wins: победы + (поражения+1)/100000. Так правила сервера менять не нужно. Целое число = старая версия, поражения неизвестны
const packKd = () => { const s = kd(); return +(s.onW+Math.min(99998, s.onL+1)/1e5).toFixed(5); };
function kdText(w){ const n = Math.round((+w||0)*1e5), l = n%1e5-1, k = Math.floor(n/1e5); return l<0 || !k && !l ? '—' : (k/Math.max(1, l)).toFixed(2); }
const average = () => { const s = saveData.stats; return s.totalDelivered ? +(s.totalEarned/s.totalDelivered).toFixed(2) : 0; };
// Кружок у друга: зелёный = в сети, жёлтый = в игре, красный = не в сети, серый = ещё не подключились
const state = f => !hereOk ? '' : here[f]==='race' ? 'play' : here[f] ? 'on' : 'off', dot = f => el('i', 'on-dot '+state(f));
const palsSorted = () => friendList().sort((a,b) => (here[b] ? 1 : 0)-(here[a] ? 1 : 0) || (+faces[b]?.n||0)-(+faces[a]?.n||0));
function seen(){ if(curPart==='friends') showFriends(); else if(curPart==='rating') showRating(); else if(curPart==='menu') showPals(); }      // у друзей что-то изменилось
function social(){                                       // после каждого подключения
  publish(); if(heard) return; heard = true;
  const lost = () => { heard = false; };
  FB.onValue(at('friends/'+uid), s => {
    friends = s.val() || {}; const any = friendList().length>0; if(any!==!!saveData.settings.social){ saveData.settings.social = any; persistSave(); }
    for(const f in faces) if(!friends[f]) delete faces[f]; for(const f of friendList()) face(f); seen(); friendBtn();
  }, lost);
  FB.onValue(at('asks/'+uid), s => { asks = s.val() || {}; if(curPart==='friends') showFriends(); else if(curPart==='menu') showMenu(); }, lost);
  FB.onValue(at('invites/'+uid), s => { calls = s.val() || {}; showCall(); }, lost);
}
function face(f){ faces[f] ||= { name:'...' }; FB.get(at('players/'+f)).then(s => { if(s.val()){ const { t, ...c } = s.val(); if(JSON.stringify(c)===JSON.stringify(faces[f])) return; faces[f] = c; persistSave(); seen(); } }).catch(()=>{}); }
async function myCode(){
  if(saveData.settings.friendCode?.uid===uid) return saveData.settings.friendCode.code;
  for(let i=0;i<6;i++){
    const code = String(100000+Math.floor(Math.random()*900000));
    try { await FB.set(at('codes/'+code), uid); saveData.settings.friendCode = { uid, code }; persistSave(); return code; } catch(e){}
  }
  return '';
}
const ask = f => { const c = card(); return FB.set(at(`asks/${f}/${uid}`), { name:c.name, rank:c.rank, r:c.r, t:FB.serverTimestamp() }); };
async function addFriend(code){
  const my = ++step; showWait(tx().connect);
  try {
    await connect(); const f = (await FB.get(at('codes/'+code))).val(); if(my!==step) return;
    if(!f) return showEnter(tx().noPlayer, code); if(f===uid) return showEnter(tx().selfCode, code);
    if(!friends[f]) asks[f] ? await answer(f, true) : await ask(f);
    if(my===step) showFriends(tx().asked);
  } catch(e){ if(my===step) showMenu(tx().noNet); }
}
const answer = (f, yes) => FB.update(at('/'), yes ? { [`friends/${uid}/${f}`]:true, [`friends/${f}/${uid}`]:true, [`asks/${uid}/${f}`]:null } : { [`asks/${uid}/${f}`]:null });
const unfriend = f => FB.update(at('/'), { [`friends/${uid}/${f}`]:null, [`friends/${f}/${uid}`]:null });
// Кружок с аватаром, обводка в цвет ранга. Нет своего аватара: портрет курьера, на котором ездит игрок
const avatar = (c, on) => { const i = el('i', `on-av tier${Math.ceil(Math.max(1, Math.min(12, +c.rank||12))/3)}${on ? '' : ' off'}`);
  i.innerHTML = (typeof c.a==='string' && (c.me || c.a!=='own') && avatarOf(c.a)) || avatarOf('r_'+(RIDERS[c.r] ? c.r : 'dan')); return i; };
function showFriends(msg){
  const X = tx(), was = gid('onlineList')?.scrollTop || 0, ul = el('div', 'on-friends'), stat = (n, text) => { const s = el('span'); s.append(el('b', '', n), text); return s; }; ul.id = 'onlineList';
  if(curPart!=='friends') for(const f of friendList()) face(f);
  for(const f in asks) if(!friends[f]){
    const li = el('div', 'tile'), nm = el('div', 'nm'); nm.append(el('b', '', String(asks[f].name||'').slice(0,20)), el('i', '', X.wants));
    li.append(avatar(asks[f], true), nm, btn(X.accept, () => { faces[f] = asks[f]; answer(f, true).catch(()=>{}); }, 'primary'), btn('✕', () => answer(f, false).catch(()=>{}), 'mini')); ul.append(li);
  }
  for(const f of palsSorted()){
    const c = faces[f] || { name:'...' }, on = here[f], av = avatar(c, on), v = saveData.settings.vs?.[f] || { w:0, l:0 }, li = el('div', 'tile'+(on ? '' : ' off')), nm = el('div', 'nm'), st = el('div', 'st');
    nm.append(el('b', '', String(c.name||'').slice(0,20)), el('i', state(f), { play:X.busyF, on:X.on, off:X.off }[state(f)] || '...')); av.append(dot(f)); st.append(stat(+c.n||0, X.ordersF), stat(+c.rank||12, X.rank.toLowerCase()), stat(kdText(c.wins), 'K/D'), stat(`${v.w} : ${v.l}`, X.between));
    const call = btn(X.call, () => openRoom(f), on===true ? 'primary' : ''), del = btn('✕', () => { if(del.dataset.sure) unfriend(f).catch(()=>{}); else { del.dataset.sure = 1; del.textContent = X.del; } }, 'mini'); call.disabled = on!==true;
    li.append(av, nm, st, call, del); ul.append(li);
  }
  const code = el('p', 'on-here on-mine', X.myCode+' '), num = el('b', '', '······'); code.append(num); if(uid) myCode().then(c => { num.textContent = c || '—'; });
  part('friends', X.friends, ul.childElementCount ? ul : null, note(typeof msg==='string' ? msg : ul.childElementCount ? '' : X.noFriends), btn(X.byCode, () => openRoom(), 'ghost on-top'), code, btn(X.addF, () => showEnter(), 'ghost on-right')); ul.scrollTop = was;
}
// Зовём друга в комнату. Приглашение живёт минуту и пропадает, если мы вышли
function invite(f, code){
  const c = card(), path = `invites/${f}/${uid}`, name = faces[f]?.name || '', R = room; invited = { path }; R.msg = `${tx().sent} ${name}`;
  FB.onDisconnect(at(path)).remove(); FB.set(at(path), { room:code, name:c.name, r:c.r, mode:modeNow(), t:FB.serverTimestamp() }).then(() => {
    if(!invited || invited.path!==path) return; let seen = false;
    invited.off = FB.onValue(at(path), s => { if(s.val()){ seen = true; return; } if(!seen) return; setTimeout(() => { if(room!==R || R.data?.guest || invited?.path!==path) return; callOff(); R.msg = `${name} ${tx().declined}`; if(curPart==='lobby') showLobby(); }, 3000); }, ()=>{});
  }).catch(()=>{ if(room===R){ R.msg = tx().noNet; if(curPart==='lobby') showLobby(); } });
  setTimeout(() => { if(invited?.path===path) FB.remove(at(path)).catch(()=>{}); }, ASK_MS);
}
function callOff(joined){
  if(!invited) return; const { path, off } = invited; invited = null; off?.(); FB.onDisconnect(at(path)).cancel(); FB.remove(at(path)).catch(()=>{}); if(joined && room) room.msg = '';
}
// Приглашение видно в любом меню, но не во время смены: тогда оно подождёт конца, если ещё живо
function showCall(){
  clearTimeout(callT); const box = gid('onCall'), k = Object.keys(calls).find(f => friends[f] && srvNow()-calls[f].t<ASK_MS), c = calls[k];
  if(!c || inGame && curScreen!=='endScreen' || ['splashScreen','countdownScreen'].includes(curScreen)){ box.hidden = true; if(k) callT = setTimeout(showCall, 1000); return; }
  const X = tx(), txt = el('div', 'nm'), done = () => { box.hidden = true; delete calls[k]; FB.remove(at(`invites/${uid}/${k}`)).catch(()=>{}); };
  txt.append(el('b', '', `${String(c.name).slice(0,20)} ${X.invites}`), el('p', '', c.mode==='duo' ? X.duoT : X.raceT));
  if(box.dataset.room!==c.room || box.hidden){ box.dataset.room = c.room; vibrate(60,.5); [784,1047].forEach((f,i) => setTimeout(() => tone(f,.16,'triangle',.14), i*120)); }
  box.replaceChildren(avatar({ ...faces[k], ...c }, true), txt, btn(X.accept, () => {
    done(); if(curScreen!=='onlineScreen'){ if(live()) online.leave(); toMenu(); showMenu(); showScreen('onlineScreen','flex','fwd'); connect().then(countOnline).catch(()=>{}); } joinCode(c.room);
  }, 'primary'), btn(X.later, done, 'ghost')); box.hidden = false; callT = setTimeout(showCall, 1000);
}
// После гонки соперника или напарника можно позвать в друзья
function friendBtn(){
  const b = gid('onFriendBtn'), f = room?.over && foe(); if(!f || curScreen!=='endScreen'){ b.hidden = true; return; }
  b.hidden = !!friends[f.uid]; if(b.dataset.uid===f.uid) return; b.dataset.uid = f.uid; b.disabled = false; b.textContent = asks[f.uid] ? `${tx().accept} ⭐` : tx().toF;
  b.onclick = () => { b.disabled = true; b.textContent = tx().asked; (asks[f.uid] ? answer(f.uid, true) : ask(f.uid)).catch(()=>{ b.disabled = false; b.textContent = tx().toF; }); };
}

/* ---------- Главный экран: кнопка старта переключается смахиванием или стрелками ---------- */
function homeMode(){ gid('startBtn').textContent = saveData.settings.onlineHome ? tx().playOn : t('startDelivery'); }
function flipHome(dir){                                                   // dir: куда уезжает кнопка
  const on = saveData.settings.onlineHome = !saveData.settings.onlineHome; persistSave(); homeMode(); vibrate(15,.2);
  gid('startBtn').animate([{ transform:`translateX(${-dir*70}px)`, opacity:.2 }, { transform:'none', opacity:1 }], { duration:220, easing:'ease-out' });
  if(on) connect().catch(()=>{}); else if(!stay()) disconnect();
}
{ let x0 = 0, dx = 0, slid = 0; const b = gid('startBtn');
  b.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; dx = 0; }, { passive:true });
  b.addEventListener('touchmove', e => { dx = e.touches[0].clientX-x0; b.style.transform = Math.abs(dx)>8 ? `translateX(${Math.max(-70, Math.min(70, dx))}px)` : ''; }, { passive:true });
  for(const type of ['touchend','touchcancel']) b.addEventListener(type, () => { b.style.transform = ''; if(Math.abs(dx)>8) slid = Date.now(); if(type==='touchend' && Math.abs(dx)>40) flipHome(Math.sign(dx)); });
  b.addEventListener('click', e => { if(Date.now()-slid<500) e.stopImmediatePropagation(); }, true);
  gid('homePrev').onclick = () => flipHome(1); gid('homeNext').onclick = () => flipHome(-1); }

gid('onRateBtn').onclick = () => { friendList().forEach(f => linked && face(f)); showRating(); }; gid('onInfoBtn').onclick = showInfo;
gid('onlineBackBtn').onclick = () => {
  if(curPart!=='menu'){ const f = curPart==='lobby' || curPart==='enter'; stopSearch(); f && friendList().length ? showFriends() : showMenu(); return; }
  online.leave(); goHome();
};
document.addEventListener('visibilitychange', () => { if(document.hidden && !inGame && curPart==='wait' && curScreen==='onlineScreen'){ stopSearch(); showMenu(); } });      // свернул во время поиска: не держим чужое место
document.addEventListener('visibilitychange', () => {                 // свёрнутая игра не держит связь, если не ждёт друга в комнате
  if(!stay() || inGame || room) return; if(document.hidden){ if(uid && linked) FB.remove(at('online/'+uid)).catch(()=>{}); setTimeout(() => { if(document.hidden && !room) sleep(); }, 300); } else connect().then(() => { if(curScreen==='onlineScreen') countOnline(); }).catch(()=>{});
});
online.translate(); updateSaveUI(); if(stay()) setTimeout(() => connect().catch(()=>{}), 2500);
}
