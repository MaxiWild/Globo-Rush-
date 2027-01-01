"use strict";
// Соперник: поведение и движение

function spawnEnemy(){
  // competition: the rival starts in the middle of the map; after a fall he respawns at the far end
  const re = currentMode.rival ? shopsRT[shopsRT.length>>1].x + 150 : WORLD_W-60; let sx = re;
  for(const g of grounds) if(g.x<re && g.x+g.w>re){ sx=Math.max(g.x+40,Math.min(g.x+g.w-40,re)); break; }
  Object.assign(enemy, {active:true, x:sx, y:GROUND_Y, vx:0, vy:0, facing:-1, onGround:true, animT:0, pushCooldown:0, attackT:0, stealTimer:0, carried:[], freezeT:0, stunT:0, stunImm:0, busyT:0, goal:null, dashT:0, dashWait:5, dropT:0, shovedAt:-9, nextSpawnAt:shiftT+20});
}
function pickEnemyTarget(sx){
  const ok = c => !targetedCustomers.has(c) && !enemy.carried.some(o => o.target===c) && Math.abs(c.x-sx)>=500 && Math.abs(c.x-sx)<=2400;
  let pool = customers.filter(ok);
  if(!pool.length) pool = customers;
  return pool[(Math.random()*pool.length)|0];
}
// Соперник сильнее, если у игрока транспорт выше уровнем: в гонке это скорость, в «Часе пик» прибавка к ней
const foeLvl = () => vehicle().foe || vehicle().lvl;      // foe = сила соперника, когда она не равна уровню на карточке
const rivalSpeed = () => (RACE_SPD + RACE_SPD_LVL*(foeLvl()-1))*shiftTune('rival'), rivalJump = () => Math.max(RACE_SPD, rivalSpeed());      // прыжок не слабее обычного, иначе не долетит через овраг
const rushK = () => (1+.03*(foeLvl()-1))*shiftTune('rival');
const roadAt = x => grounds.some(g => x>g.x+10 && x<g.x+g.w-10);
// Куда ехать в гонке: ближайший из ресторанов с заказом и своих клиентов. Выбранного держится, пока рядом не появится цель заметно ближе
const goalNow = { at:null, x:0, y:0, d:0 };              // один объект на всю игру: 120 раз в секунду мусор не нужен
function aim(at, y, d){ if(at===enemy.goal) d -= 250; if(d<goalNow.d){ goalNow.at = at; goalNow.x = at.x; goalNow.y = y; goalNow.d = d; } }
function rivalGoal(){
  const e = enemy, room = e.carried.length<CAPACITY, mine = orders.length<courier().capacity; goalNow.at = null; goalNow.d = Infinity;
  for(const o of e.carried) aim(o.target, o.target.y, Math.abs(o.target.x-e.x));
  if(room) for(const s of shopsRT) if(s.pending.length){
    const d = Math.abs(s.x-e.x), lost = mine && s.pending.length<2 && Math.abs(P.x-s.x)<d*.6;      // игрок заберёт его раньше
    aim(s, GROUND_Y, d + (e.carried.length ? 150 : 0) + (lost ? 1500 : 0));
  }
  if(!goalNow.at) for(const s of shopsRT) aim(s, GROUND_Y, Math.abs(s.x-e.x) + (Math.abs(s.x-P.x)>700 ? 0 : 9000));      // заказов нет: ждёт у ближайшего ресторана, где игрока нет рядом
  e.goal = goalNow.at; return goalNow;
}
function updateEnemy(dt){
  if(!enemy.active){ if(shiftT>=enemy.nextSpawnAt) spawnEnemy(); return; }
  if(enemy.freezeT>0){ enemy.freezeT -= dt; return; }
  enemy.animT+=dt; enemy.pushCooldown=Math.max(0,enemy.pushCooldown-dt); enemy.stealTimer=Math.max(0,enemy.stealTimer-dt);
  if(enemy.attackT>0) enemy.attackT-=dt;
  if(enemy.stunImm>0) enemy.stunImm-=dt;
  if(enemy.stunT>0){ enemy.stunT-=dt; if(enemy.stunT<=0) enemy.stunImm=1.5; }
  const stunned = enemy.stunT>0, carried = enemy.carried;
  enemy.busyT = Math.max(0, (enemy.busyT||0)-dt);   // in the race he stops to hand parcels over
  // stomp: land on his head -> he is stunned for 3 s, the player bounces
  if(!stunned && enemy.stunImm<=0 && !(isBiker() && currentMode.id==='classic') && P.vy>0 && Math.abs(P.x-enemy.x)<56 && P.y>enemy.y-100 && P.y<enemy.y-30){
    enemy.stunT=isBiker()?2:3; enemy.vx=0; enemy.attackT=0;
    P.vy=-JUMP_V*0.8; P.y=Math.min(P.y,enemy.y-100); P.onGround=false; P.standOn=null;
    track('stun',1);
    sfx.bump(); popups.push({x:enemy.x, y:enemy.y-165, txt:'STUN!', t:1.2, c:'#ffd54f'});
    for(let i=0;i<8;i++) spawnParticle(enemy.x, enemy.y-95, '#ffd54f', 160);
    return;
  }
  // in the race he works: shops and customers. In rush hour he only gets in the way
  const racing = !!currentMode.rival, goal = racing ? rivalGoal() : null;
  const floorH = GROUND_Y - (P.floorY ?? GROUND_Y);
  const biker = isBiker();
  const hunt = racing ? false : biker ? floorH>60 && Math.abs(P.x-enemy.x)<700 : floorH>60 && floorH<=130 && Math.abs(P.x-enemy.x)<450;
  const tx = goal ? goal.x : P.x;
  const tdx = tx - enemy.x;
  if(!stunned && Math.abs(tdx)>10 && !(racing && !enemy.onGround && !roadAt(enemy.x))) enemy.facing = Math.sign(tdx);      // над оврагом не разворачивается
  const pace = racing ? (enemy.onGround ? Math.min(rivalSpeed(), Math.abs(tdx)*6) : rivalJump()) : (biker ? (enemy.dashT>0 ? 540 : 380) : ENEMY_SPD)*rushK();      // к цели притормаживает, чтобы не проскочить
  enemy.vx += (((!stunned && !(racing && enemy.onGround && enemy.busyT>0) && Math.abs(tdx)>14) ? enemy.facing*pace : 0) - enemy.vx)*Math.min(1, (stunned?10:7)*dt);
  // оглушённого можно толкать колесом, пока едешь на него: так он попадает в овраг
  const side = Math.sign(enemy.x-P.x);
  if(stunned && Math.abs(enemy.x-P.x)<50 && Math.abs(enemy.y-P.y)<40 && P.vx*side>60){
    if(shiftT-enemy.shovedAt>.4){ sfx.bump(); vibrate(25,.3); }
    enemy.vx = P.vx; enemy.shovedAt = shiftT;
  }
  if(!stunned && enemy.onGround && !collisionSurfaces.some(c => c.y>=enemy.y-6 && c.y<=(enemy.y<GROUND_Y-6 ? GROUND_Y : enemy.y+6) && (enemy.x+enemy.facing*35)>c.x && (enemy.x+enemy.facing*35)<c.x+c.w) && Math.abs(enemy.vx)>30){
    enemy.vy=-JUMP_V; enemy.onGround=false; if(racing) enemy.vx = enemy.facing*Math.max(rivalJump(), Math.abs(enemy.vx));      // через овраг только с разгона
  }
  // с платформы прямо в овраг: перепрыгивает его
  if(racing && !stunned && enemy.onGround && enemy.y<GROUND_Y-6 && Math.abs(enemy.vx)>30 && !collisionSurfaces.some(c => Math.abs(c.y-enemy.y)<6 && enemy.x+enemy.facing*25>c.x-20 && enemy.x+enemy.facing*25<c.x+c.w+20)
    && !roadAt(enemy.x+enemy.facing*(25+rivalJump()*Math.sqrt(2*(GROUND_Y-enemy.y)/GRAV)))){ enemy.vy=-JUMP_V; enemy.onGround=false; enemy.vx=enemy.facing*rivalJump(); }
  if(!biker && !stunned && hunt && enemy.onGround && enemy.y>=GROUND_Y-6 && collisionSurfaces.some(c => Math.abs(c.y-P.floorY)<2 && P.x>c.x-20 && P.x<c.x+c.w+20 && enemy.x>c.x-30 && enemy.x<c.x+c.w+30)){
    enemy.vy=-JUMP_V; enemy.onGround=false;
  }
  if(biker || racing){
    const gy = goal ? goal.y : (P.floorY ?? GROUND_Y);
    enemy.dropT = Math.max(0, (enemy.dropT||0)-dt);
    enemy.dashT = Math.max(0, (enemy.dashT||0)-dt);
    enemy.dashWait = (enemy.dashWait ?? 5) - dt;
    if(!stunned && enemy.onGround){
      // long jump straight to any platform
      if(enemy.y-gy>40 && collisionSurfaces.some(c => Math.abs(c.y-gy)<3 && tx>c.x-20 && tx<c.x+c.w+20 && enemy.x>c.x-40 && enemy.x<c.x+c.w+40)){
        enemy.vy=-Math.sqrt(2*GRAV*(enemy.y-gy+35)); enemy.onGround=false;
      } else if(gy-enemy.y>40 && enemy.y<GROUND_Y-6 && Math.abs(tx-enemy.x)<60) enemy.dropT=.3;
    }
    // sprint attack: rings the bell, then rushes the player
    if(!racing && !stunned && enemy.dashWait<=0 && Math.abs(P.x-enemy.x)<450 && Math.abs(P.y-enemy.y)<60){
      enemy.dashWait=7; enemy.dashT=1.3; enemy.facing=Math.sign(P.x-enemy.x)||1;
      tone(1800,.12,'triangle',.14); setTimeout(()=>tone(1800,.2,'triangle',.14),140);
      popups.push({x:enemy.x, y:enemy.y-165, txt:'DRIN! DRIN!', t:1, c:'#4dd0ff'});
    }
  }
  const street = enemy.onGround && Math.abs(enemy.y-GROUND_Y)<1;
  for(const x of driftList()){
    const ahead = (x-enemy.x)*enemy.facing;
    if(enemy.driftSeen===x && Math.abs(x-enemy.x)>170) enemy.driftSeen=null;
    if(street && !stunned && enemy.driftSeen!==x && ahead>40 && ahead<90 && Math.abs(enemy.vx)>100){
      enemy.driftSeen=x;                                       // one decision per approach
      if(Math.random()<(racing ? .9 : .7) && (!racing || roadAt(enemy.x+enemy.facing*Math.abs(enemy.vx)*1.4*JUMP_V/GRAV))){ enemy.vy=-JUMP_V*.7; enemy.onGround=false; }
    }
    if(street && enemy.onGround && Math.abs(x-enemy.x)<30) enemy.vx = Math.max(-ENEMY_SPD*.55, Math.min(ENEMY_SPD*.55, enemy.vx));
  }
  enemy.prevY=enemy.y; enemy.vy=Math.min(950, enemy.vy+GRAV*dt); enemy.x=Math.max(40,Math.min(WORLD_W-40,enemy.x+enemy.vx*dt)); enemy.y+=enemy.vy*dt;
  enemy.onGround=false;
  if(enemy.vy>=0) for(const c of collisionSurfaces){ if(enemy.x+20<c.x||enemy.x-20>c.x+c.w || (enemy.dropT>0 && !c.ground)) continue; if(enemy.prevY<=c.y+6 && enemy.y>=c.y){ enemy.y=c.y; if(enemy.vy>250) landPuff(enemy.x, enemy.y, enemy.vy, enemy.vx); enemy.vy=0; enemy.onGround=true; break; } }
  if(enemy.y>H+200){
    if(enemy.stunT>0 || shiftT-enemy.shovedAt<1.5){ track('pit',1); popups.push({ x:enemy.x, y:GROUND_Y-90, txt:'🕳️ 💥', t:1.4, c:'#ffd54f' }); }
    const kept = racing && shiftT-enemy.shovedAt>=1.5 && enemy.stunT<=0 ? { carried } : null;
    spawnEnemy(); enemy.freezeT = FALL_FREEZE; if(kept) Object.assign(enemy, kept);      // сорвался сам: возвращается на край с заказами, как игрок
    return;
  }
  if(enemy.onGround && enemy.y===GROUND_Y) enemy.safeX = enemy.x;
  if(stunned) return;
  // pick up an order (he really takes it with him now)
  if(racing && enemy.onGround && enemy.stealTimer<=0 && carried.length<CAPACITY) for(const sh of shopsRT) if(sh.pending.length && Math.abs(enemy.x-sh.x)<58){
    const o = sh.pending.shift(); totalPendingCount=Math.max(0,totalPendingCount-1);
    o.target = pickEnemyTarget(sh.x); carried.push(o); enemy.stealTimer=.4; enemy.attackT=0.45; enemy.busyT=.4; sfx.steal(); break;
  }
  // deliver
  if(enemy.onGround) for(let i=carried.length-1;i>=0;i--){
    const tg = carried[i].target;
    if(Math.abs(enemy.x-tg.x)<58 && Math.abs(enemy.y-tg.y)<48){
      carried.splice(i,1);
      if(currentMode.rival){
        enemy.busyT=.6;
        rivalDelivered++; popups.push({x:tg.x, y:tg.y-145, txt:`${t('rivalLabel')} +1`, t:1.4, c:'#ff6b6b'});
        if(rivalDelivered>=currentMode.goalDeliveries){ finishShift(); return; }
      }
    }
  }
  // bump the player
  if(!racing && !(P.freezeT>0) && Math.abs(P.x-enemy.x)<58 && Math.abs(P.y-enemy.y)<85 && enemy.pushCooldown<=0 && !(P.vy>0 && P.y<enemy.y-30)){
    const pd = Math.sign(P.x-enemy.x)||enemy.facing; P.vx=pd*520*courier().push*(saveData.settings.courier==='witt'?1.25:1); P.vy=Math.min(P.vy,-320*courier().push); P.onGround=false; P.standOn=null; enemy.vx=-pd*160; enemy.pushCooldown=1; damage(.06); hurt(.8); sfx.bump();
  }
}
