"use strict";
// Онлайн: поиск соперника и комнаты

let room = null, step = 0, stopQueue = null, stopCount = null, timers = [];      // step меняется при каждом новом действии: ответы на старое игнорируются
const after = (ms, fn) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const card = () => ({ uid, name:(saveData.profile.name || 'Courier').slice(0,20), rank:rankNow(), r:ride().r, v:horseOut('online') ? spare() : ride().v, maps:Object.keys(MAP_SHOP).filter(m => MAPS[m] && owns(m)).concat(gearTag(ride().r), lookTag(horseOut('online') ? spare() : ride().v)).join() });
const isDuo = () => room?.data?.mode==='duo', modeNow = () => saveData.settings.onlineMode==='duo' ? 'duo' : 'race';
// Поля комнаты: time = гонка на время, set = серия до двух побед, sa и sb = счёт серии (хозяин или команда : гость или боты). Поля нет = обычная гонка
const timed = () => !!room?.data?.time;
const goalText = (duo=isDuo(), on=timed()) => on ? duo ? tx().min3 : tx().min2 : duo ? tx().to20 : tx().to10;
const streak = () => saveData.stats.duoStreak || 0, bonus = n => Math.min(5, n)*10;      // серия побед 2 на 2: +10% к заработку за каждую, не больше 50%
const fresh = (quick, more) => ({ host:card(), map:saveData.settings.onlineMap || '-', seed:Math.floor(Math.random()*2147483646), t:FB.serverTimestamp(), ver:ONLINE_VER, quick, mode:modeNow(), lvl:Math.min(10, 1+streak()), ...(saveData.settings.onlineTimed && { time:true }), ...more });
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
const queueCard = id => ({ room:id, t:FB.serverTimestamp(), ver:ONLINE_VER, name:card().name, rank:card().rank, auto:auto(), mode:modeNow(), ...(saveData.settings.onlineTimed && { time:true }) });
const quickRace = () => begin(async my => {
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
  const wait = rivals().filter(([k,q]) => q.auto!==false && (q.t<me.t || (q.t===me.t && k<uid))), first = wait.find(([,q]) => !!q.time===!!me.time) || wait[0]; if(first) challenge(first[0]);      // сначала тот, кто выбрал такую же гонку, иначе гонка того, кто ждёт дольше
}
function setAuto(on){
  saveData.settings.onlineAuto = on; persistSave(); if(!room || room.data?.guest) return;
  FB.set(at('queue/'+uid), queueCard(room.id)).catch(()=>{}); showSearch();
}
// Комната для своих: код из пяти цифр, карту и старт выбирает хозяин
const openRoom = (friend, msg) => begin(async my => {
  for(let i=0;i<6;i++){
    const code = String(10000+Math.floor(Math.random()*90000));
    try { await FB.set(at('rooms/'+code), fresh(false, { lobby:true, pick:'-', ...(saveData.settings.onlineSet && { set:true }) })); } catch(e){ if(i<5) continue; throw e; }       // код занят: берём другой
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
