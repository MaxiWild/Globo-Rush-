"use strict";
/* Онлайн: гонка с живым соперником. Столкнуться с соперником нельзя, но заказы общие: кто первый приехал, тот и забрал.
   Сервер: Firebase Realtime Database, доступ описан в database.rules.json.
   Игра (index.html) вызывает методы объекта online только в режиме GAME_MODES.online.
   ONLINE_VER повышать, когда меняются карты, физика или порядок заказов: разные версии не встречаются в одной гонке. */
{
const FB_CONFIG = {
  apiKey: 'AIzaSyC9KowLU-nyvIwN3ZrA7k4KXI4TOhXtJKY', authDomain: 'globorush.firebaseapp.com',
  databaseURL: 'https://globorush-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'globorush',
  storageBucket: 'globorush.firebasestorage.app', messagingSenderId: '639957826931', appId: '1:639957826931:web:452ff78178af0879319906'
};
const ONLINE_VER = 4, OPEN = 1, GOAL = 10, RACE_MS = 300e3, SEND_MS = 125, HOLD_MS = 300, GONE_MS = 10e3, FAR = 200;         // OPEN = сколько заказов ждёт на карте одновременно

const TX = {
  ru:{ auto:'Авто', pickQ:'Выберите соперника', play:'Играть', busy:'Этот игрок уже в гонке. Выберите другого', empty:'Пока никого нет. Как только кто-то появится, он будет в списке', late:'Заказ перехватили!', title:'Онлайн', desc:'Борьба за заказы с живым соперником', wins:'Побед:', quick:'Быстрая гонка', quickD:'Игра подберёт соперника сама, или выберите его из списка', find:'Найти соперника', friend:'С другом', friendD:'Создайте код и отправьте его другу или введите его код',
    make:'Создать код', enter:'Ввести код', back:'← Назад', cancel:'Отмена', connect:'Подключаемся...', search:'Ищем соперника...', here:'Сейчас в онлайне:', alone:'Пока никого нет. Можно подождать, позвать друга или сыграть с ботом', bot:'Играть с ботом',
    code:'Ваш код', wait:'Отправьте код другу. Гонка начнётся, когда он его введёт', share:'Отправить код', copied:'Код скопирован', shareTx:'Погнали в Globo Rush! Онлайн → С другом → Ввести код:', codeQ:'Введите код друга', join:'Поехали',
    noRoom:'Такой код не найден. Проверьте цифры', oldVer:'У вас разные версии игры. Обновите игру на обоих телефонах', noNet:'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз', noAns:'Соперник не ответил', found:'Соперник найден!', rank:'Ранг', to10:'до 10 заказов', equal:'Транспорт едет одинаково у обоих',
    lost:'нет связи', left:'Соперник вышел', again:'Реванш', waitAgain:'Ждём ответа...', wantsAgain:'Реванш? Соперник ждёт', surrender:'Выйти', runs:'Гонка идёт!', me:'Вы' },
  uk:{ auto:'Авто', pickQ:'Оберіть суперника', play:'Грати', busy:'Цей гравець уже в перегонах. Оберіть іншого', empty:'Поки нікого немає. Щойно хтось з’явиться, він буде у списку', late:'Замовлення перехопили!', title:'Онлайн', desc:'Боротьба за замовлення з живим суперником', wins:'Перемог:', quick:'Швидкі перегони', quickD:'Гра підбере суперника сама, або оберіть його зі списку', find:'Знайти суперника', friend:'З другом', friendD:'Створіть код і надішліть його другові або введіть його код',
    make:'Створити код', enter:'Ввести код', back:'← Назад', cancel:'Скасувати', connect:'Підключаємося...', search:'Шукаємо суперника...', here:'Зараз в онлайні:', alone:'Поки нікого немає. Можна зачекати, покликати друга або зіграти з ботом', bot:'Грати з ботом',
    code:'Ваш код', wait:'Надішліть код другові. Перегони почнуться, коли він його введе', share:'Надіслати код', copied:'Код скопійовано', shareTx:'Погнали в Globo Rush! Онлайн → З другом → Ввести код:', codeQ:'Введіть код друга', join:'Поїхали',
    noRoom:'Такий код не знайдено. Перевірте цифри', oldVer:'У вас різні версії гри. Оновіть гру на обох телефонах', noNet:'Немає зв’язку із сервером. Перевірте інтернет і спробуйте ще раз', noAns:'Суперник не відповів', found:'Суперника знайдено!', rank:'Ранг', to10:'до 10 замовлень', equal:'Транспорт їде однаково в обох',
    lost:'немає зв’язку', left:'Суперник вийшов', again:'Реванш', waitAgain:'Чекаємо відповіді...', wantsAgain:'Реванш? Суперник чекає', surrender:'Вийти', runs:'Перегони тривають!', me:'Ви' },
  pl:{ auto:'Auto', pickQ:'Wybierz rywala', play:'Graj', busy:'Ten gracz już się ściga. Wybierz innego', empty:'Na razie nikogo nie ma. Gdy ktoś się pojawi, zobaczysz go na liście', late:'Zamówienie przejęte!', title:'Online', desc:'Walka o zamówienia z żywym rywalem', wins:'Wygrane:', quick:'Szybki wyścig', quickD:'Gra sama dobierze rywala albo wybierz go z listy', find:'Znajdź rywala', friend:'Ze znajomym', friendD:'Utwórz kod i wyślij go znajomemu albo wpisz jego kod',
    make:'Utwórz kod', enter:'Wpisz kod', back:'← Wstecz', cancel:'Anuluj', connect:'Łączymy...', search:'Szukamy rywala...', here:'Teraz online:', alone:'Na razie nikogo nie ma. Możesz poczekać, zaprosić znajomego albo zagrać z botem', bot:'Graj z botem',
    code:'Twój kod', wait:'Wyślij kod znajomemu. Wyścig ruszy, gdy go wpisze', share:'Wyślij kod', copied:'Kod skopiowany', shareTx:'Jedziemy w Globo Rush! Online → Ze znajomym → Wpisz kod:', codeQ:'Wpisz kod znajomego', join:'Jedziemy',
    noRoom:'Nie ma takiego kodu. Sprawdź cyfry', oldVer:'Macie różne wersje gry. Zaktualizujcie grę na obu telefonach', noNet:'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie', noAns:'Rywal nie odpowiedział', found:'Rywal znaleziony!', rank:'Ranga', to10:'do 10 zamówień', equal:'Pojazdy obu graczy jadą tak samo',
    lost:'brak połączenia', left:'Rywal wyszedł', again:'Rewanż', waitAgain:'Czekamy na odpowiedź...', wantsAgain:'Rewanż? Rywal czeka', surrender:'Wyjdź', runs:'Wyścig trwa!', me:'Ty' },
  en:{ auto:'Auto', pickQ:'Pick a rival', play:'Play', busy:'This player is already racing. Pick another', empty:'Nobody here yet. Players show up in this list', late:'Order snatched!', title:'Online', desc:'Fight a live rival for orders', wins:'Wins:', quick:'Quick race', quickD:'Let the game find a rival or pick one from the list', find:'Find a rival', friend:'With a friend', friendD:'Create a code and send it to a friend, or enter their code',
    make:'Create code', enter:'Enter code', back:'← Back', cancel:'Cancel', connect:'Connecting...', search:'Looking for a rival...', here:'Online now:', alone:'Nobody is here yet. You can wait, invite a friend or play a bot', bot:'Play a bot',
    code:'Your code', wait:'Send the code to a friend. The race starts when they enter it', share:'Send code', copied:'Code copied', shareTx:'Race me in Globo Rush! Online → With a friend → Enter code:', codeQ:'Enter your friend’s code', join:'Go',
    noRoom:'No such code. Check the digits', oldVer:'You have different game versions. Update the game on both phones', noNet:'Cannot reach the server. Check your internet and try again', noAns:'The rival did not answer', found:'Rival found!', rank:'Rank', to10:'to 10 orders', equal:'Both vehicles ride the same',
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
    FB.onValue(at('.info/connected'), s => { linked = !!s.val(); if(linked && wanted) relink(); });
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
  FB.onDisconnect(at('online/'+uid)).remove(); FB.set(at('online/'+uid), true).catch(()=>{});
  if(room){ FB.onDisconnect(at(`rooms/${room.id}/gone/${room.side}`)).set(FB.serverTimestamp()); FB.remove(at(`rooms/${room.id}/gone/${room.side}`)).catch(()=>{}); }
}
function disconnect(){
  wanted = false; stopCount?.(); stopCount = null; if(!db) return;
  if(uid && linked) FB.remove(at('online/'+uid)).catch(()=>{});
  setTimeout(() => { if(!wanted) FB.goOffline(db); }, 400);         // дать последним записям уйти
}

/* ---------- Подбор пары ---------- */
let room = null, step = 0, stopQueue = null, stopCount = null, timers = [];      // step меняется при каждом новом действии: ответы на старое игнорируются
const after = (ms, fn) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const card = () => ({ uid, name:(saveData.profile.name || 'Courier').slice(0,20), rank:rankNow(), r:ride().r, v:ride().v, maps:Object.keys(MAP_SHOP).filter(m => MAPS[m] && owns(m)).join() });
const fresh = quick => ({ host:card(), map:saveData.settings.onlineMap || '-', seed:Math.floor(Math.random()*2147483646), t:FB.serverTimestamp(), ver:ONLINE_VER, quick });
function leaveRoom(){
  if(!room) return; const { id, side, off, data, over } = room; off?.(); room = null;
  const path = 'rooms/'+id; FB.onDisconnect(at(`${path}/gone/${side}`)).cancel();
  const other = side==='host' ? 'guest' : 'host';
  if(data?.start && !over && !data.win) FB.set(at(path+'/win'), other).catch(()=>{});            // вышел из гонки: победа соперника
  if(!data?.[other] || data.gone?.[other]) FB.remove(at(path)).catch(()=>{}); else FB.set(at(`${path}/gone/${side}`), FB.serverTimestamp()).catch(()=>{});
}
function stopSearch(){
  step++; clearTimers(); stopQueue?.(); stopQueue = null;
  if(db && uid && linked) FB.remove(at('queue/'+uid)).catch(()=>{});
  leaveRoom();
}
function enter(id, side){
  room = { id, side, data:null, samples:[], over:false };
  relink(); const mine = room;
  room.off = FB.onValue(at('rooms/'+id), s => { if(room===mine) roomChanged(s.val()); }, () => {});
}
async function begin(fn){
  stopSearch(); const my = step; initAudio(); showWait(tx().connect);
  try { await connect(); if(my!==step) return; await fn(my); }
  catch { if(my===step){ stopSearch(); showMenu(tx().noNet); } }
}
// Карта: случайная из тех, что открыты хотя бы у одного, кроме прошлой карты хозяина комнаты (d.map). Считается из общего зерна, поэтому у обоих одна
function raceMap(){
  const d = room.data, own = c => String(c?.maps || '').split(','), both = [...own(d.host), ...own(d.guest)], all = Object.keys(MAPS).filter(m => m==='city' || both.includes(m)).sort(), other = all.filter(m => m!==d.map), pool = other.length ? other : all;
  return pool[Math.floor(lehmer(d.seed+31)()*pool.length)];
}
const auto = () => saveData.settings.onlineAuto!==false;
let queue = {}, taking = false, missed = null;            // очередь ищущих, идёт ли вызов, к кому не успели
const queueCard = id => ({ room:id, t:FB.serverTimestamp(), ver:ONLINE_VER, name:card().name, rank:card().rank, auto:auto() });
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
const rivals = () => Object.entries(queue).filter(([k,q]) => k!==uid && q.ver===ONLINE_VER && !missed.has(q.room)).sort((a,b) => a[1].t-b[1].t || (a[0]<b[0] ? -1 : 1));
// «Авто»: самый ранний ждёт, остальные приходят к тем, кто раньше. Кто снял галочку, выбирает сам, к нему автоматически не приходят
function autoPick(){
  const me = queue[uid]; if(!me) return;
  const first = rivals().find(([k,q]) => q.auto!==false && (q.t<me.t || (q.t===me.t && k<uid))); if(first) challenge(first[0]);
}
function setAuto(on){
  saveData.settings.onlineAuto = on; persistSave(); if(!room || room.data?.guest) return;
  FB.set(at('queue/'+uid), queueCard(room.id)).catch(()=>{}); showSearch();
}
const makeCode = () => begin(async my => {
  for(let i=0;i<6;i++){
    const code = String(10000+Math.floor(Math.random()*90000));
    try { await FB.set(at('rooms/'+code), fresh(false)); } catch(e){ if(i<5) continue; throw e; }       // код занят: берём другой
    if(my!==step) return FB.remove(at('rooms/'+code));
    enter(code, 'host'); showCode(code); return;
  }
});
const joinCode = code => begin(async my => {
  const s = await FB.get(at('rooms/'+code)), r = s.val(); if(my!==step) return;
  if(!r || !r.host || r.guest || r.quick || r.gone?.host || srvNow()-r.t>3600e3) return showEnter(tx().noRoom, code);
  if(r.ver!==ONLINE_VER) return showEnter(tx().oldVer, code);
  try { await FB.set(at(`rooms/${code}/guest`), card()); } catch(e){ if(my===step) showEnter(tx().noRoom, code); return; }
  if(my!==step){ FB.set(at(`rooms/${code}/gone/guest`), FB.serverTimestamp()).catch(()=>{}); return; }
  enter(code, 'guest');
});

/* ---------- Комната ---------- */
const ghostImg = new Image();
const foe = () => room?.data?.[room.side==='host' ? 'guest' : 'host'];
const foeSide = () => room.side==='host' ? 'guest' : 'host';
const foeName = () => String(foe()?.name || t('rivalLabel')).slice(0,20);
function roomChanged(d){
  const R = room, was = R.data;
  if(!d){ if(!was) return; d = { ...was, gone:{ ...was.gone, [foeSide()]:1 } }; }               // соперник вышел последним и убрал комнату
  R.data = d; const o = foeSide();
  if(!d.host || !d.guest) return;
  if(!was?.guest || !was?.host){                                      // пара собралась
    stopQueue?.(); stopQueue = null; clearTimers(); if(linked) FB.onDisconnect(at('queue/'+uid)).cancel();
    const f = foe(), r = RIDERS[f.r] ? f.r : 'dan', v = VEHICLES[f.v] ? f.v : 'kissbi'; R.look = { r, v };
    ghostImg.src = `ride_${r}_${v}.webp`; showFound(); vibrate(60,.5); [659,880,1175].forEach((f,i) => setTimeout(() => tone(f,.16,'triangle',.14), i*110));
    const ready = () => { if(room===R) FB.set(at(`rooms/${R.id}/ready/${R.side}`), true).catch(()=>{}); };
    Promise.race([ghostImg.decode().catch(()=>{}), new Promise(ok => setTimeout(ok, 3e3))]).then(ready);
    after(12e3, () => { if(room===R && !R.data.start) failed(tx().noAns); });
  }
  if(!d.start){
    if(d.gone?.[o]) return failed(tx().left);
    if(R.side==='host' && d.ready?.host && d.ready?.guest && !R.starting){ R.starting = true; FB.set(at(`rooms/${R.id}/start`), Math.round(srvNow())+7000).catch(()=>{ R.starting = false; }); }
    return;
  }
  if(!was?.start){ R.start = d.start; clearTimers(); after(Math.max(0, d.start-srvNow()-4100), () => { if(room===R) launch(); }); }
  if(d.got && currentMode.live && inGame && !R.over){
    for(const k in d.got) if(d.got[k]===o && !was?.got?.[k]){ const s = shopsRT[orderAt(+k.slice(1)).shop]; popups.push({ x:s.x, y:GROUND_Y-165, txt:`🍔 ${foeName()}`, t:1.4, c:'#ff9d5c' }); if(Math.abs(s.x-P.x)<400) sfx.steal(); }
    syncOrders();
  }
  const pos = d.pos?.[o]; if(pos && pos!==was?.pos?.[o]) takePos(pos);
  const n = d.n?.[o] || 0; if(n!==rivalDelivered && currentMode.live && inGame && !R.over){
    if(n>rivalDelivered && R.at) popups.push({ x:R.at.x, y:R.at.y-165, txt:`${foeName()} +1`, t:1.4, c:'#4dd0ff' });
    rivalDelivered = n;
  }
  if(d.gone?.[o]) R.goneAt ||= srvNow(); else R.goneAt = 0;
  if(d.win && !R.claiming && !R.over && running) finish(d.win===R.side ? 'win' : 'lose');
  if(R.over) rematchChanged();
}
function toMenu(){ if(inGame){ inGame = false; RS = null; document.body.classList.remove('in-game'); clearRecord(); } }
function failed(msg){ const inRace = inGame; stopSearch(); if(!inRace) showMenu(msg); }
function launch(){
  currentMode = GAME_MODES.online; saveData.settings.onlineMap = raceMap(); applyMap(saveData.settings.onlineMap);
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
// На карте всегда ждут OPEN заказов: взяли один, тут же появился следующий
function syncOrders(){
  const got = room.data.got || {}, last = OPEN+Object.keys(got).length; for(const s of shopsRT) s.pending = [];
  for(let n=0;n<last;n++) if(!got['o'+n]){ const o = orderAt(n); shopsRT[o.shop].pending.push(o); }
  recalcPendingCount();
}
let sentAt = 0, sentPos = '';
function finish(res){
  if(!room || room.over) return; room.over = true; room.res = res; paused = false;
  if(res==='win' && delivered>=3){ saveData.stats.onlineWins = (saveData.stats.onlineWins||0)+1; }
  dismissScreen('pauseScreen'); finishShift();
}
function claim(){                                         // первым записал победу на сервер: он и победил
  const R = room; if(R.claimed) return; R.claimed = R.claiming = true;      // пока сервер не ответил, своя запись видна только нам
  FB.set(at(`rooms/${R.id}/win`), R.side).then(() => { R.claiming = false; if(room===R) finish('win'); }, () => { R.claiming = false; setTimeout(() => { R.claimed = false; }, 1000); });
}
/* Ход соперника. Пакеты приходят неровно, поэтому он показан с небольшой задержкой по своим часам play:
   задержка подстраивается под связь, часы ускоряются или отстают не больше чем на 6%, и рывков скорости не видно. */
const raceNow = () => performance.now()-room.t0;            // часы гонки: поправка времени от сервера посреди гонки их не сдвигает
function takePos(str){
  const [ms, x, up, face, i, bag, vx, vy] = String(str).split(',').map(Number), R = room; if([ms,x,up,face,i,bag,vx,vy].some(v => !Number.isFinite(v))) return;
  const S = R.samples, prev = S.at(-1); if(prev && ms<=prev.ms) return;
  R.late.push(raceNow()-ms); if(R.late.length>32) R.late.shift();
  const was = prev && R.play>prev.ms ? ghostAt(R.play) : null;               // показывали наугад: разницу с правдой сгладим
  if(prev && ms-prev.ms>SEND_MS*2 && !prev.vx && !prev.vy) S.push({ ...prev, ms:ms-SEND_MS });      // стоял на месте и ничего не слал
  S.push({ ms, x, up, face, i:Math.max(0, Math.min(11, i|0)), bag:Math.max(0, Math.min(2, bag|0)), vx, vy }); if(S.length>24) S.splice(0, S.length-24);
  if(was){ const now = ghostAt(R.play), dx = was.x+R.ex-now.x, dy = was.up+R.ey-now.up; if(Math.abs(dx)<160 && Math.abs(dy)<160){ R.ex = dx; R.ey = dy; } else R.ex = R.ey = 0; }
}
// Где соперник был в миг ms: между пакетами плавная кривая по скорости, после последнего пакета катится дальше не больше HOLD_MS
function ghostAt(ms){
  const S = room.samples; let k = S.length-1; while(k>0 && S[k].ms>ms) k--;
  const a = S[k], b = S[k+1], T = b ? (b.ms-a.ms)/1000 : 0; if(ms<=a.ms) return a;
  if(!b){ const t = Math.min(ms-a.ms, HOLD_MS)/1000, s = t-t*t/(HOLD_MS/500); return { ...a, x:a.x+a.vx*s, up:a.up ? Math.max(0, a.up+a.vy*s) : 0 }; }
  if(Math.abs(b.x-a.x)>900*T+60 || b.up-a.up>900*T+60) return a;              // упал в овраг и вернулся: без плавного переезда
  const f = (ms-a.ms)/1000/T, g = f*f*(3-2*f), p = f*(1-f)*(1-f)*T, q = f*f*(f-1)*T;
  return { ...a, x:a.x+(b.x-a.x)*g+a.vx*p+b.vx*q, up:Math.max(0, a.up+(b.up-a.up)*g+a.vy*p+b.vy*q) };
}
// Один раз за кадр
function ghostNow(){
  const R = room; if(!R.samples.length) return { x:150, up:0, face:1, i:0, bag:0 };
  const now = raceNow(), dt = Math.min(250, now-R.seen); R.seen = now;
  const late = [...R.late].sort((a,b) => a-b), aim = now-late[Math.floor((late.length-1)*.97)]-SEND_MS-20, off = aim-R.play;      // почти все пакеты к этому мигу уже здесь
  if(Math.abs(off)>1200) R.play = aim; else R.play += dt*(1+Math.max(-.06, Math.min(.06, off/2000)));
  const k = Math.exp(-dt/300); R.ex *= k; R.ey *= k; const g = ghostAt(R.play); return { ...g, x:g.x+R.ex, up:Math.max(0, g.up+R.ey) };
}
Object.assign(online, {
  // Одинаковые ходовые качества у обоих: Kissbi и DAN без износа и усталости
  stats: () => ({ capacity:VEHICLES.kissbi.cap, jump:1, speed:1, accel:1, brake:1, push:1, pay:RIDERS.dan.pay, patience:1, boost:1, miss:0 }),
  reset(){
    if(!room?.data) return; const seed = room.data.seed;
    rndOrder = lehmer(seed); online.rnd = lehmer(seed+7919); lastShops = []; lastHomes = []; list = []; asking = 0; sentAt = 0; sentPos = ''; Object.assign(room, { samples:[], late:[], play:-1e9, seen:0, ex:0, ey:0, at:null, t0:performance.now()-(srvNow()-room.start) });
  },
  // Заказ достаётся тому, чью запись сервер принял первой
  take(shop){
    const R = room, o = shop.pending[0]; if(!R || !linked || orders.length+asking>=courier().capacity || delivered>=GOAL) return; asking++;
    FB.set(at(`rooms/${R.id}/got/o${o.n}`), R.side).then(() => true, () => false).then(ok => {
      if(room!==R) return; asking--; if(R.over || !running) return;
      if(!ok){ popups.push({ x:shop.x, y:GROUND_Y-145, txt:tx().late, t:1.4, c:'#ff6b6b' }); return; }
      orders.push({ target:customers[o.to], takenAt:shiftT, color:ORDER_COLORS[0] }); if(orders.length>1) track('pair',1);
      recalcTargetedCustomers(); recalcCustomerOrdersMap(); sfx.pickup();
      popups.push({ x:shop.x, y:GROUND_Y-145, txt:`${pickTx().order} (${orders.length}/${courier().capacity})`, t:1.3, c:'#FFC107' });
    });
  },
  sync(){ if(room?.data) syncOrders(); },
  go(start){                                              // оба стартуют в одну и ту же секунду
    const R = room; if(!R) return; const wait = R.start-srvNow();
    if(wait>20) setTimeout(() => { if(room===R && inGame) start(); }, Math.min(wait, 8000)); else start();
  },
  left: () => room ? Math.max(0, Math.min(RACE_MS, room.start+RACE_MS-srvNow()))/1000 : 0,
  tick(){                                                 // true: гонка закончилась
    const R = room; if(!R) return true;
    const now = srvNow();
    if(R.data.win && !R.claiming){ finish(R.data.win===R.side ? 'win' : 'lose'); return true; }
    if(now>R.start+RACE_MS+800){ finish(delivered>rivalDelivered ? 'win' : delivered<rivalDelivered ? 'lose' : 'draw'); return true; }
    if(now>R.start+RACE_MS) return true;                  // время вышло: ждём последние доставки соперника
    if(R.goneAt && now-R.goneAt>GONE_MS && linked) claim();
    if(delivered>=GOAL && !R.claimed) claim();
    if(now-sentAt>=SEND_MS && linked){
      const pos = [Math.round(P.x), Math.round(GROUND_Y-P.y), P.facing, poseNow, Math.min(2, orders.length), Math.round(P.vx+(P.standOn ? P.standOn.dx*120 : 0)), P.onGround ? 0 : Math.round(-P.vy)].join();
      if(pos!==sentPos){ sentPos = pos; sentAt = now; FB.set(at(`rooms/${R.id}/pos/${R.side}`), Math.round(raceNow())+','+pos).catch(()=>{}); }
    }
    return false;
  },
  delivered(n){ const R = room; if(R) FB.set(at(`rooms/${R.id}/n/${R.side}`), Math.min(GOAL, n)).then(() => { if(n>=GOAL && room===R) claim(); }).catch(()=>{}); },
  draw(){
    if(!room || !room.look) return; const g = ghostNow(), { r, v } = room.look, y = GROUND_Y-g.up, k = v==='furia' ? 'kissbi' : v; room.at = { x:g.x, y, bag:g.bag };
    if(g.x<camX-120 || g.x>camX+W+120) return;
    const head = HEADS[r][k], dx = RIDE_DX[r][k][POSES.indexOf(g.i)] || 0;
    ctx.save(); ctx.globalAlpha = room.goneAt ? .4 : 1; ctx.translate(g.x, y); ctx.scale(g.face<0 ? -1 : 1, 1);
    if(ghostImg.complete && ghostImg.naturalWidth) drawCharacter(ghostImg, g.i%4*256, Math.floor(g.i/4)*256, 256, 256, 104/216, [128+dx,252,head[g.i*2],head[g.i*2+1]], HAT_W[r]);
    ctx.restore();
  },
  marks(){
    if(!room?.at) return; const g = room.at, name = room.goneAt ? `${foeName()}: ${tx().lost}` : foeName();
    if(g.x>camX-120 && g.x<camX+W+120){
      ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center'; const w = ctx.measureText(name).width+20, y = g.y-128;
      rr(g.x-w/2, y-15, w, 22, 11); ctx.fillStyle = 'rgba(12,20,32,.8)'; ctx.fill(); ctx.strokeStyle = '#4dd0ff'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#4dd0ff'; ctx.fillText(name, g.x, y+1);
      drawSlots(g.x, y-34, g.bag, '#4dd0ff', 2);
    }
    if(Math.abs(g.x-P.x)>=FAR){
      const dir = Math.sign(g.x-P.x), ax = P.x+dir*FAR, ay = P.y-115;
      ctx.fillStyle = '#4dd0ff'; ctx.beginPath(); ctx.moveTo(ax+dir*14,ay); ctx.lineTo(ax-dir*6,ay-9); ctx.lineTo(ax-dir*6,ay+9); ctx.fill();
    }
  },
  result: () => room?.res || 'lose',
  rivalName: foeName,
  ended(){ rematchChanged(); },
  again(){
    const R = room; if(!R || R.data.gone?.[foeSide()]){ stopSearch(); online.open(); return; }
    if(R.asked) return; R.asked = true; FB.set(at(`rooms/${R.id}/again/${R.side}`), true).catch(()=>{ R.asked = false; }); rematchChanged();
  },
  leave(){                                                // домой: из гонки, с итогов или из меню
    stopSearch(); disconnect(); if(currentMode.live) currentMode = GAME_MODES.classic;
    if(curMap!==saveData.settings.map) applyMap(saveData.settings.map);
    gid('playAgainBtn').textContent = t('playAgain'); gid('playAgainBtn').disabled = false; gid('restartBtn').style.display = '';
  },
  open(){ toMenu(); showMenu(); showScreen('onlineScreen','flex','fwd'); connect().then(countOnline).catch(()=>{}); },
  translate(){
    gid('modeOnlineTitle').textContent = tx().title; gid('modeOnlineDesc').textContent = tx().desc; gid('onlineBackBtn').textContent = tx().back;
    if(curPart==='menu') showMenu();
  },
  wins: n => n>0 ? `${tx().wins} ${n}` : ''
});
function lonely(){ leaveRoom(); const b = gid('playAgainBtn'); b.textContent = tx().title; b.disabled = false; }      // соперник ушёл: кнопка ведёт в «Онлайн»
function rematchChanged(){
  const R = room, b = gid('playAgainBtn'); if(!R || !R.over || curScreen!=='endScreen') return; const d = R.data, o = foeSide();
  if(d.next && !R.moving){                                // оба согласны: новая комната, те же игроки
    R.moving = true; R.off?.(); FB.onDisconnect(at(`rooms/${R.id}/gone/${R.side}`)).cancel();
    if(R.side==='host'){ enter(d.next, 'host'); after(10e3, () => { if(room && !room.data?.guest) lonely(); }); }
    else FB.set(at(`rooms/${d.next}/guest`), card()).then(() => { if(room!==R) return; FB.remove(at('rooms/'+R.id)).catch(()=>{}); enter(d.next, 'guest'); }).catch(lonely);
    return;
  }
  if(d.gone?.[o]){ b.textContent = tx().title; b.disabled = false; return; }
  b.textContent = R.asked ? tx().waitAgain : d.again?.[o] ? tx().wantsAgain : tx().again; b.disabled = !!R.asked;
  if(R.side==='host' && d.again?.host && d.again?.guest && !R.making){
    R.making = true; const id = FB.push(at('rooms')).key;
    FB.set(at('rooms/'+id), fresh(false)).then(() => FB.set(at(`rooms/${R.id}/next`), id)).catch(()=>{ R.making = false; });
  }
}

/* ---------- Экран «Онлайн» ---------- */
let curPart = 'menu';
function part(name, title, ...nodes){ curPart = name; gid('onlineScreen').dataset.part = name; gid('onlineTitle').textContent = title; gid('onlineBody').replaceChildren(...nodes.filter(Boolean)); gid('onlineBackBtn').hidden = name==='found' || name==='wait'; }
const note = text => text ? el('p', 'on-note', text) : null;
const row = (...b) => { const r = el('div', 'on-row'); r.append(...b); return r; };
let hereN = 0;
const hereText = () => hereN>1 ? `${tx().here} ${hereN}` : '';
function countOnline(){ stopCount?.(); stopCount = FB.onValue(at('online'), s => { hereN = s.size; const e = gid('onlineHere'); if(e) e.textContent = hereText(); }, ()=>{}); }
function showMenu(msg){
  const X = tx(), box = (icon, title, desc, ...b) => { const c = el('div', 'tile on-card'); c.append(el('div','mode-icon',icon), el('div','mode-title',title), el('div','mode-desc',desc), row(...b)); return c; };
  const grid = el('div', 'on-grid'); grid.append(box('⚡', X.quick, X.quickD, btn(X.find, quick, 'primary')), box('🤝', X.friend, X.friendD, btn(X.make, makeCode), btn(X.enter, () => showEnter())));
  const here = el('p', 'on-here', hereText()); here.id = 'onlineHere';
  part('menu', '🌐 '+X.title, grid, note(msg), here);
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
  d.append(el('b', '', String(c.name || t('rivalLabel')).slice(0,20)), el('small', '', `${tx().rank} ${+c.rank||12} · ${v.name}`), ...more); return d;
}
function versus(a, b){ const vs = el('div', 'on-vs'); vs.append(a, el('em', '', 'VS'), b); return vs; }
// Кто на чём ездит, записано в комнате соперника. Читаем один раз на комнату
let hosts = {};
function hostOf(q){
  if(hosts[q.room]===undefined){ hosts[q.room] = null; FB.get(at(`rooms/${q.room}/host`)).then(s => { hosts[q.room] = s.val(); if(curPart==='wait' && !auto() && !taking) showSearch(); }).catch(()=>{}); }
  return hosts[q.room] || { name:q.name, rank:q.rank };
}
let alone = false;
function showSearch(msg){
  const X = tx(), box = el('label', 'on-auto'), tick = el('input'); tick.type = 'checkbox'; tick.checked = auto(); tick.onchange = () => setAuto(tick.checked); box.append(tick, el('span', '', X.auto));
  const bot = btn(X.bot, playBot), pair = () => versus(playerCard(card(), 'me'), playerCard(null, 'foe wait'));
  if(auto()){ part('wait', X.search, box, pair(), alone && note(X.alone), cancel(alone && bot)); return; }
  const found = rivals(), was = gid('onlineList')?.scrollLeft || 0, ul = el('div', 'on-list'); ul.id = 'onlineList';
  for(const [k,q] of found) ul.append(playerCard(hostOf(q), 'foe', btn(X.play, () => challenge(k), 'primary')));
  part('wait', X.pickQ, box, found.length ? ul : pair(), note(msg || (found.length ? '' : X.empty)), cancel(!found.length && bot)); ul.scrollLeft = was;
}
function showCode(code){
  const text = `${tx().shareTx} ${code}`, b = btn(tx().share, () => {
    if(navigator.share) navigator.share({ text }).catch(()=>{});
    else navigator.clipboard?.writeText(text).then(() => { b.textContent = tx().copied; }).catch(()=>{});
  }, 'primary');
  part('code', tx().code, el('div', 'on-code', code), note(tx().wait), row(b));
}
function showEnter(msg, was=''){
  const i = el('input', 'on-code'); i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = 5; i.autocomplete = 'off'; i.placeholder = '·····'; i.value = was;
  const go = () => { if(/^\d{5}$/.test(i.value)){ i.blur(); joinCode(i.value); } else i.focus(); };
  i.oninput = () => { i.value = i.value.replace(/\D/g,''); }; i.onkeydown = e => { if(e.key==='Enter') go(); };
  part('enter', tx().codeQ, i, note(msg), row(btn(tx().join, go, 'primary'))); if(!msg) i.focus();
}
function showFound(){
  toMenu();
  const X = tx(), vs = versus(playerCard(room.data[room.side], 'me'), playerCard(foe(), 'foe'));
  const m = raceMap();
  part('found', X.found, vs, note(`${THEMES[m].icon} ${mapTx(m)[0]} · ${X.to10} · ${X.equal}`));
  if(curScreen!=='onlineScreen') showScreen('onlineScreen','flex','fade');
}

gid('modeOnlineCard').onclick = () => online.open();
gid('onlineBackBtn').onclick = () => {
  if(curPart!=='menu'){ stopSearch(); showMenu(); return; }
  online.leave(); updateSaveUI(); showScreen('modeScreen','flex','back');
};
document.addEventListener('visibilitychange', () => { if(document.hidden && !inGame && curPart==='wait' && curScreen==='onlineScreen'){ stopSearch(); showMenu(); } });      // свернул во время поиска: не держим чужое место
online.translate(); updateSaveUI();
}
