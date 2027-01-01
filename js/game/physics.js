"use strict";
// Шаг физики курьера

// Зона пришвидшення: найбільша максимальна швидкість транспорту в грі + 10 %
const BOOST_SPEED = MAX_SPD*1.6*Math.max(...Object.values(VEHICLES).map(v => v.speed))*1.1;
function update(dt){
  if(live() && online.tick(dt)) return;
  shiftT += dt; wearTick(dt);
  if(currentMode.timeLimit && shiftT >= currentMode.timeLimit){ shiftT = currentMode.timeLimit; finishShift(); return; }
  updateRain(dt); updateFeatures(dt, P.onGround && !P.standOn && Math.abs(P.y-GROUND_Y)<1);
  const onStreet = P.onGround && !P.standOn && Math.abs(P.y-GROUND_Y)<1;
  const icy = T.ice && hotT<=0 && onStreet && !hardy() && T.ice.some(([x,w])=>P.x>x && P.x<x+w);
  const frozen = P.freezeT>0; if(frozen){ P.freezeT -= dt; P.vx = 0; P.jumpBuf = 0; }
  const dir = frozen ? 0 : (right()?1:0) - (left()?1:0);
  P.accelerating = dir !== 0;
  const maxSpd = MAX_SPD*courier().speed*(rainActive ? rainK() : 1), pw = throttle(), over = pw<1 && P.boostT<=0 && P.vx*dir > maxSpd*1.6*pw;      // ползунок сдвинут слегка: слабый разгон и невысокая скорость
  if(dir !== 0 && !over){ P.facing = dir; P.vx += dir*pw*(P.onGround?ACCEL*courier().accel*(icy?.5:1):AIR_ACCEL)*dt; if(Math.sign(P.vx)!==dir && P.onGround) P.vx += dir*BRAKE*courier().brake*(courier().turn || 1)*(icy?.25:1)*dt; }
  else if(P.onGround){ const f = FRICTION*(icy?.1:1)*dt; P.vx = Math.abs(P.vx)<=f ? 0 : P.vx - Math.sign(P.vx)*f; }
  const cap = P.boostT>0 ? BOOST_SPEED : maxSpd*1.6;
  P.vx = Math.max(-cap, Math.min(cap, P.vx));
  if(onStreet && hotT<=0 && !hardy() && driftList().some(x=>Math.abs(P.x-x)<30)) P.vx = Math.max(-MAX_SPD*DRIFT_SLOW, Math.min(MAX_SPD*DRIFT_SLOW, P.vx));
  if(P.boostT>0) P.boostT = Math.max(0, P.boostT-dt);
  for(const pad of pads){                                  // только с дороги: с платформы над ускорителем он уносил прямо в овраг
    const ins = onStreet && P.x>pad.x && P.x<pad.x+pad.w;
    if(ins && !pad.wasInside){ P.boostT=BOOST_TIME*courier().boost; const md=Math.sign(P.vx)||P.facing; P.vx=md*Math.max(Math.abs(P.vx), BOOST_SPEED); sfx.boost(); track('boost',1); }
    pad.wasInside = ins;
  }
  if(P.jumpBuf>0 && (P.onGround || P.coyote>0)){          // one press, one jump
    const high = P.onGround && P.y===GROUND_Y && springAt(P.x);           // с трамплина прыжок вдвое выше
    P.vy=-JUMP_V*(high ? 1.42 : 1); if(high) tone(320,.35,'triangle',.14,520); P.jumpBuf=0; P.coyote=0; P.onGround=false; P.standOn=null; sfx.jump(); track('jump',1);
    for(let i=0;i<5;i++) spawnParticle(P.x, P.y, '#c9b18a', 80);
  }
  if(P.jumpBuf>0) P.jumpBuf = Math.max(0, P.jumpBuf-dt);
  P.prevY = P.y; P.vy = Math.min(950, P.vy+GRAV*courier().jump*dt); P.x = Math.max(30, Math.min(WORLD_W-30, P.x+P.vx*dt)); P.y += P.vy*dt;
  const oldMX = mover.x; mover.x = mover.baseX + Math.sin(shiftT*mover.speed)*mover.range; mover.dx = mover.x - oldMX;
  const wasG = P.onGround; P.onGround=false; P.standOn=null;
  for(const s of collisionSurfaces){
    if(P.x+20<s.x || P.x-20>s.x+s.w) continue;             // без выхода по порядку: трамвай проезжает мимо соседних платформ
    if(P.vy>=0 && P.prevY<=s.y+6 && P.y>=s.y){ P.y=s.y; if(!wasG) landPuff(P.x, P.y, P.vy, P.vx); P.vy=0; P.onGround=true; P.standOn=(s===mover)?mover:null; break; }
  }
  if(P.standOn) P.x += P.standOn.dx;
  if(P.onGround) P.floorY = P.y;
  if(wasG && !P.onGround && P.vy>=0) P.coyote=COYOTE; else if(P.onGround) P.coyote=0; else if(P.coyote>0) P.coyote=Math.max(0,P.coyote-dt);
  if(!wasG && P.onGround){ P.landT=0.24; sfx.land(); }
  if(P.landT>0) P.landT-=dt;
  if(P.onGround && !P.standOn && Math.abs(P.y-GROUND_Y)<0.5) cp={x:P.x, y:P.y};
  if(P.y > H+200){
    sfx.fall(); fallsThisShift++; rowCount = 0; rowKm = 0; damage(.5); hurt(2.5);
    // край тієї самої ями з боку, звідки прийшов
    const fromLeft = cp.x <= P.x;
    const edge = fromLeft
      ? grounds.filter(g => g.x+g.w <= P.x+20).sort((a,b) => (b.x+b.w)-(a.x+a.w))[0]
      : grounds.filter(g => g.x >= P.x-20).sort((a,b) => a.x-b.x)[0];
    const backX = !edge ? cp.x : fromLeft ? Math.max(edge.x+20, edge.x+edge.w-160) : Math.min(edge.x+edge.w-20, edge.x+160);
    P.x=backX; cp={x:backX, y:GROUND_Y}; P.freezeT=FALL_FREEZE; P.facing=fromLeft ? 1 : -1; P.y=GROUND_Y; P.vx=0; P.vy=0; P.onGround=true; P.standOn=null; P.prevY=P.y; P.coyote=0; P.jumpBuf=0; P.boostT=0; spawnK=0;
    const lost = Math.min(earningsPLN, FALL_PENALTY_PLN); earningsPLN = Math.max(0, +(earningsPLN-FALL_PENALTY_PLN).toFixed(2));
    if(lost>0) popups.push({x:P.x, y:P.y-100, txt:`-${lost.toFixed(2)} ${CUR}`, t:1.4, c:'#ff6b6b'});
  }
  const sr = Math.abs(P.vx)/MAX_SPD; if((soundTick = (soundTick+1)%8) === 0) updateScooterSound(sr, P.onGround); P.animT += dt*(1+sr*1.6);
  exhaustTimer -= dt;
  if(exhaustTimer<=0 && P.onGround && !vehicle().range){ exhaustTimer = dir!==0 ? 0.1 : 0.35; if(!vehicle().horse) spawnParticle(P.x-45*P.facing, P.y-14, 'rgba(90,90,95,0.45)', 30, true); else if(Math.abs(P.vx)>120) spawnParticle(P.x-34*P.facing, P.y-3, 'rgba(201,177,138,.7)', 50); }
  if(hasEnemy()){ updateEnemy(dt); if(!running) return; }      // соперник мог только что закончить смену
  updateOrders(dt); if(!running) return;
  updateParticles(dt); if(soundTick===0) updateHUD();
  camX += (Math.max(0, Math.min(Math.max(0, WORLD_W-W), P.x - W*0.42)) - camX) * Math.min(1, 8*dt);
}
