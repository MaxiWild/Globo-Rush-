"use strict";
// Онлайн: гонка, эти методы вызывает игра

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
    if(res!=='draw') st.duoStreak = win ? streak()+1 : 0;      // ничья серию побед не обрывает
    if(win) st.duoWins = (st.duoWins||0)+1; st.duoBest = Math.max(st.duoBest||0, st.duoStreak);
  }
  if(win && (isDuo() || delivered>=3)) st.onlineWins = (st.onlineWins||0)+1;
  if(f?.uid && res!=='draw') duel(win, delivered>=3);
  if(f?.uid && res!=='draw'){ const all = saveData.settings.vs ||= {}, v = all[f.uid] ||= { w:0, l:0, d:0 }; isDuo() ? v.d++ : win ? v.w++ : v.l++; }
  if(win && f?.uid && delivered>=3) weekWin(room.id);
  dismissScreen('pauseScreen'); finishShift(); publish();
}
function claim(who){                                      // первым записал победу на сервер: он и победил
  const R = room; if(R.claimed) return; R.claimed = R.claiming = true;      // пока сервер не ответил, своя запись видна только нам
  FB.set(at(`rooms/${R.id}/win`), who).then(() => { R.claiming = false; if(room===R) finish(resOf(who)); }, () => { R.claiming = false; setTimeout(() => { R.claimed = false; }, 1000); });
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
  timed: () => timed(),
  title: () => [isDuo() ? tx().m2 : tx().m1, goalText()],      // для шторки перед стартом
  go(start){                                              // оба стартуют в одну и ту же секунду
    const R = room; if(!R) return; const wait = R.start-srvNow();
    if(wait>20) setTimeout(() => { if(room===R && inGame) start(); }, Math.min(wait, 8000)); else start();
  },
  left: () => room ? Math.max(0, Math.min(raceMs(), room.start+raceMs()-srvNow()))/1000 : 0,
  tick(dt){                                               // true: гонка закончилась
    const R = room; if(!R) return true;
    const now = srvNow(), t = raceNow()/1000; if(Math.abs(t-shiftT)>.6) shiftT = t;      // после сворачивания погода и платформы снова идут вместе с соперником
    if(R.data.win && !R.claiming){ finish(resOf(R.data.win)); return true; }
    const [a, b] = total();
    const over = now-R.start-raceMs(), res = a>b ? 'win' : a<b ? 'lose' : 'draw';
    if(timed() && over>1500 && over<6000){ if(linked && !R.claimed) claim(res==='draw' ? res : isDuo() ? (a>b ? 'team' : 'bots') : a>b ? R.side : foeSide()); return true; }      // итог по времени сверяет сервер, поэтому у обоих он один
    if(over>(timed() ? 6000 : 800)){ finish(res); return true; }
    if(now>R.start+raceMs()) return true;                  // время вышло: ждём последние доставки соперника
    if(isDuo()){
      runBots(dt, now); stomp();
      if(!timed() && !R.claimed && linked && (a>=TEAM_GOAL || b>=TEAM_GOAL)) claim(a>=TEAM_GOAL ? 'team' : 'bots');
      if(R.goneAt && now-R.goneAt>GONE_MS && linked && !R.data.ally && !R.askAlly){ R.askAlly = true; FB.set(at(`rooms/${R.id}/ally`), true).catch(()=>{ R.askAlly = false; }); }      // напарник не вернулся: за него бот
      if(P.onGround && Math.abs(P.y-GROUND_Y)<42) for(const f of fallen()) if(Math.abs(P.x-f.x)<46 && canTake() && !(R.picking ||= {})[f.n]){
        R.picking[f.n] = true; asking++;
        FB.set(at(`rooms/${R.id}/lift/o${f.n}`), R.side).then(() => true, () => false).then(ok => { if(room!==R) return; asking--; if(ok && !R.over && running) bagIt(f.n, f.x); });
      }
    } else {
      if(R.goneAt && now-R.goneAt>GONE_MS && linked) claim(R.side);
      if(!timed() && delivered>=GOAL && !R.claimed) claim(R.side);
    }
    if(now-sentAt>=SEND_MS && linked){
      const pos = [Math.round(P.x), Math.round(GROUND_Y-P.y), P.facing, poseNow, Math.min(2, orders.length), Math.round(P.vx+(P.standOn ? P.standOn.dx*120 : 0)), P.onGround ? 0 : Math.round(-P.vy)].join();
      if(pos!==sentPos){ sentPos = pos; sentAt = now; FB.set(at(`rooms/${R.id}/pos/${R.side}`), Math.round(raceNow())+','+pos).catch(()=>{}); }
    }
    return false;
  },
  delivered(n){ const R = room; if(R) FB.set(at(`rooms/${R.id}/n/${R.side}`), Math.min(goal(), n)).then(() => { if(n>=GOAL && room===R && !isDuo() && !timed()) claim(R.side); }).catch(()=>{}); },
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
      const face = turn(id, g.face<0 ? -1 : 1, T.v);
      if(VEHICLES[T.v]?.lamp) drawRoadLight(id, g.x, y, face, lampX(T.v), away ? .4 : 1);
      ctx.save(); ctx.globalAlpha = b?.blink>0 ? (.6+.4*Math.cos(b.blink*Math.PI*4)) : away ? .4 : 1; ctx.translate(g.x, y); ctx.scale(face, 1);
      const up0 = T.up0 ?? g.up; T.up0 = g.up; if(drawDt) T.vyS = (T.vyS||0)+((up0-g.up)/drawDt-(T.vyS||0))*Math.min(1, drawDt*14);      // скорость по высоте: наклон в прыжке как у себя
      if(g.i===11 && T.wasI!==11) landPuff(g.x, y, 600); T.wasI = g.i;
      airTilt(id, false, g.i<8 || g.i===11, T.vyS||0);
      if(T.img.complete && T.img.naturalWidth) { drawNeon(id, T.neon, T.v, g.i<8 || g.i===11); drawPose(T.img, g.i, T.r, T.v); drawRivalTail(id, g.x, g.i<8 || g.i===11, T.v); }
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
        const dir = Math.sign(g.x-P.x); arrow(T, dir, edgeY(g.y, far[dir]++), T.color, 0, 1, true, rivalDim(g.x-P.x), 0, rivalNear(g.x-P.x));
      }
    }
  },
  score: () => [...total(), timed() ? null : goal()],
  result: () => room?.res || 'lose',
  endLabel: () => (isDuo() ? `${tx().team} : ${tx().bots}${room.res==='win' && streak() ? ` · 🔥 ${streak()}${room.bonus ? ` · +${room.bonus}%` : ''}` : ''}` : `${saveData.profile.name} : ${foeName()}`)+(room.data.set ? ` · ${tx().series} ${series().join(' : ')}` : ''),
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
    const X = tx(); gid('onlineBackBtn').textContent = X.back; window.drawCloud?.(); gid('onRateBtn').setAttribute('aria-label', X.rating); gid('onInfoBtn').setAttribute('aria-label', X.howTo); homeMode();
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
  const next = goesOn(); b.textContent = R.asked ? tx().waitAgain : d.again?.[o] ? (next ? tx().readyNext : tx().wantsAgain) : next ? tx().nextRace : tx().again; b.disabled = !!R.asked;
  if(R.side==='host' && d.again?.host && (d.again?.guest || !d.guest) && !R.making){
    R.making = true; const id = FB.push(at('rooms')).key;
    FB.set(at('rooms/'+id), fresh(false, { mode:d.mode || 'race', ...(timed() ? { time:true } : { time:null }), ...(d.set && { set:true, ...(goesOn() && { sa:series()[0], sb:series()[1] }) }), ...(d.guest ? {} : { ally:true }) })).then(() => FB.set(at(`rooms/${R.id}/next`), id)).catch(()=>{ R.making = false; });
  }
}
