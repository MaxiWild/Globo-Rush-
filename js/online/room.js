"use strict";
// Онлайн: ход комнаты

const foeSide = () => room.side==='host' ? 'guest' : 'host';
const foe = () => room?.data?.[foeSide()];
const foeName = () => String(foe()?.name || (isDuo() ? botCard('b2').name : t('rivalLabel'))).slice(0,20);
const goal = () => timed() ? TIMED_MAX : isDuo() ? TEAM_GOAL : GOAL, raceMs = () => timed() ? isDuo() ? TEAM_SHORT : RACE_SHORT : isDuo() ? TEAM_MS : RACE_MS, mine = () => isDuo() ? 'team' : room.side, resOf = win => win==='draw' ? 'draw' : win===mine() ? 'win' : 'lose';
// Серия до двух побед: [мои победы, их победы] вместе с этой гонкой
const series = () => { const { sa=0, sb=0 } = room.data, a = isDuo() || room.side==='host', won = room.over ? room.res : ''; return [(a ? sa : sb)+(won==='win'), (a ? sb : sa)+(won==='lose')]; };
const goesOn = () => !!room.data.set && Math.max(...series())<SET_WINS;
// Боты: b0 и b1 против нас, b2 заменяет напарника. Кто на чём едет, решает зерно комнаты
const BOT_NAMES = [['Рома','Roma'], ['Женя','Zhenya'], ['Оля','Ola'], ['Юра','Yura'], ['Аня','Ania']];
function botCard(id){
  const i = +id[1], rnd = lehmer(room.data.seed+57), a = Math.floor(rnd()*4), b = Math.floor(rnd()*5), rs = Object.keys(RIDERS), vs = Object.keys(VEHICLES).filter(v => !VEHICLES[v].with);
  const taken = [room.data.host, room.data.guest].map(c => String(c?.name || '').trim().toLowerCase()), free = BOT_NAMES.filter(n => !n.some(x => taken.includes(x.toLowerCase())));      // бот не тёзка игрока
  return { bot:true, r:rs[(a+i)%rs.length], v:vs[(b+i*2)%vs.length], name:`${tx().botN} ${free[i][['ru','uk'].includes(saveData.settings.lang) ? 0 : 1]}`, lvl:room.data.lvl || 1 };
}
const newTrack = (c, color) => {
  const r = RIDERS[c.r] ? c.r : 'dan', v = VEHICLES[c.v] && !VEHICLES[c.v].with ? c.v : 'kissbi', img = wearSheet(r, v, gearFrom(c, r), lookFrom(c));
  return { r, v, img, neon:lookFrom(c).n, color, name:String(c.name || t('rivalLabel')).slice(0,20), samples:[], late:[], play:-1e9, seen:0, ex:0, ey:0, at:null, stun:0, carry:[] };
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
    after(Math.max(0, d.start-srvNow()-DASH_MS-3200), () => { if(room===R) launch(); });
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
  if(d.win && !R.claiming && !R.over && running) finish(resOf(d.win));
  if(R.over) rematchChanged();
}
function setStart(){ const R = room; if(R.starting) return; R.starting = true; FB.set(at(`rooms/${R.id}/start`), Math.round(srvNow())+8000).catch(()=>{ R.starting = false; }); }
function toMenu(){ if(inGame){ inGame = false; RS = null; document.body.classList.remove('in-game'); clearRecord(); mark(); } }
function failed(msg){ const inRace = inGame; stopSearch(); if(!inRace) showMenu(msg); }
function launch(){
  currentMode = isDuo() ? GAME_MODES.duo : GAME_MODES.online; saveData.settings.onlineMap = raceMap(); applyMap(saveData.settings.onlineMap);
  startGameCountdown(true);
}
