"use strict";
// Онлайн «2 на 2»: боты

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
  b.rest = Math.max(0, b.rest-dt); b.blink = Math.max(0, (b.blink||0)-dt); b.landT = Math.max(0, b.landT-dt);
  const [dir, jump] = b.stun>0 || b.rest>0 ? [0,0] : steer(b, dt), cap = MAX_SPD*1.6*(b.id==='b2' ? .92 : Math.min(1, .82+.03*(room.data.lvl||1)));
  if(dir){ b.face = dir; b.vx += dir*(b.ground ? ACCEL : AIR_ACCEL)*dt; if(b.ground && Math.sign(b.vx)!==dir) b.vx += dir*BRAKE*dt; }
  else if(b.ground){ const f = FRICTION*(b.rest>0 || b.stun>0 ? 2 : 1)*dt; b.vx = Math.abs(b.vx)<=f ? 0 : b.vx-Math.sign(b.vx)*f; }
  b.vx = Math.max(-cap, Math.min(cap, b.vx)); if(jump && b.ground){ b.vy = -jump; b.ground = false; }
  const air = !b.ground; b.prevY = b.y; b.vy = Math.min(950, b.vy+GRAV*dt); b.x = Math.max(30, Math.min(WORLD_W-30, b.x+b.vx*dt)); b.y += b.vy*dt; b.ground = false;
  if(b.vy>=0) for(const s of collisionSurfaces) if(s!==mover && b.x+20>=s.x && b.x-20<=s.x+s.w && b.prevY<=s.y+6 && b.y>=s.y){ b.y = s.y; b.vy = 0; b.ground = true; if(air) b.landT = .24; break; }
  if(b.ground && b.y===GROUND_Y) b.cpX = b.x;
  if(b.y>H+200){ b.x = solid({ b0:WORLD_W*.55, b1:WORLD_W*.75, b2:260 }[b.id]); b.cpX = b.x; b.goal = null; b.y = GROUND_Y; b.vx = b.vy = 0; b.ground = true; b.rest = 2; b.blink = 2; }
  if(b.stun>0 || !b.ground) return;
  if(b.carry.length<2 && !b.asking && b.rest<=0 && b.y===GROUND_Y) for(const s of shopsRT) if(s.pending.length && Math.abs(s.x-b.x)<58){ botTake(b, s.pending[0].n); break; }
  for(let i=b.carry.length-1;i>=0;i--){
    const c = customers[orderAt(b.carry[i]).to]; if(Math.abs(b.x-c.x)>=58 || Math.abs(b.y-c.y)>=48) continue;
    b.carry.splice(i,1); b.goal = null; b.think = 0; b.rest = pauseOf(); const k = b.id==='b2' ? 'ally' : 'bots'; room.lastDrop = { x:c.x, y:c.y };
    room.botN ||= { bots:room.data.n?.bots||0, ally:room.data.n?.ally||0 }; if(room.botN[k]<goal()) FB.set(at(`rooms/${room.id}/n/${k}`), ++room.botN[k]).catch(()=>{});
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
