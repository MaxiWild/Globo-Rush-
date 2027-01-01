"use strict";
// Фары и стоп-сигналы: свой транспорт и соперники

// [night-headlight] steady lamp on night maps (starry or city-glow sky)
let beamImg = null, poolImg = null;
// конус: фара в точці (10,10), дорога на висоті y=90
function beamSprite(){
  if(beamImg) return beamImg;
  beamImg = document.createElement('canvas'); beamImg.width = 200; beamImg.height = 130;
  const g = beamImg.getContext('2d'), img = g.createImageData(200,130);
  // кожен піксель рахується окремо: яскравість плавно спадає і до країв конуса, і з відстанню, тому рівних зрізів немає
  for(let y=0;y<130;y++) for(let x=0;x<200;x++){
    const dx = x-10, dy = y-20, r = Math.hypot(dx,dy), side = Math.abs(Math.atan2(dy,dx)*180/Math.PI-18)/18;   // вісь 13° вниз, півширина 18°
    if(side>=1 || r>=188) continue;
    const e = Math.min(1,(1-side)/.6), far = 1-r/188, i = (y*200+x)*4;
    img.data.set([255,238,200, 150*e*e*(3-2*e)*Math.pow(far,1.4)], i);
  }
  g.putImageData(img,0,0);
  const halo = g.createRadialGradient(10,20,0, 10,20,10);
  halo.addColorStop(0,'#fffdf2'); halo.addColorStop(.35,'rgba(255,240,200,.8)'); halo.addColorStop(1,'rgba(255,230,170,0)');
  g.fillStyle = halo; g.fillRect(0,10,20,20);
  return beamImg;
}
let tailPoolImg = null;
// червона пляма від стоп-сигналу
function tailPoolSprite(){
  if(tailPoolImg) return tailPoolImg;
  tailPoolImg = document.createElement('canvas'); tailPoolImg.width = 200; tailPoolImg.height = 200;
  const g = tailPoolImg.getContext('2d'), q = g.createRadialGradient(100,100,0, 100,100,100);
  q.addColorStop(0,'rgba(255,60,50,1)'); q.addColorStop(.4,'rgba(255,30,30,.7)'); q.addColorStop(.75,'rgba(255,20,20,.2)'); q.addColorStop(1,'rgba(255,20,20,0)');
  g.fillStyle = q; g.fillRect(0,0,200,200);
  return tailPoolImg;
}
// пляма світла на асфальті
function poolSprite(){
  if(poolImg) return poolImg;
  poolImg = document.createElement('canvas'); poolImg.width = 200; poolImg.height = 200;
  const g = poolImg.getContext('2d'), q = g.createRadialGradient(100,100,0, 100,100,100);
  q.addColorStop(0,'rgba(255,249,230,.95)'); q.addColorStop(.3,'rgba(255,238,200,.7)'); q.addColorStop(.65,'rgba(255,226,170,.25)'); q.addColorStop(1,'rgba(255,220,160,0)');
  g.fillStyle = q; g.fillRect(0,0,200,200);
  return poolImg;
}
// промінь від фари (x,y) вниз до лінії коліс, у координатах транспорту
const BEAM_UP = 7;                                            // на скільки пікселів підняти промінь
function drawBeam(x, y){
  y -= BEAM_UP;
  const mode = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(beamSprite(), x-10, y-20);
  ctx.globalCompositeOperation = mode;
}
// відблиск тільки на дорозі: над платформою гасне, над ямою обрізається
const POOL_AHEAD = 120, POOL_RX = 92, POOL_RY = 11;            // зсув уперед від фари та розмір плями
function drawRoadLight(key, x, y, face, lampX, alpha=1){
  if(!nightMap()) return;
  const above = collisionSurfaces.some(s => !s.ground && x+20>=s.x && x-20<=s.x+s.w && y<=s.y+1);
  const a = ease('road', key, above ? 0 : 1, 10, above ? 0 : 1)*alpha*Math.max(0, 1-(GROUND_Y-y)/60);
  if(a<.01) return;
  const cx = x+face*(lampX+POOL_AHEAD), rx = POOL_RX*(.35+.65*Math.abs(face));
  ctx.save(); ctx.beginPath();
  for(const g of grounds) ctx.rect(g.x, GROUND_Y-9, g.w, 21);       // тільки асфальт
  ctx.clip(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a;
  ctx.drawImage(poolSprite(), cx-rx, GROUND_Y+1-POOL_RY, rx*2, POOL_RY*2);
  // стоп-сигнал: під час їзди ледь видно, під час гальмування яскраво
  const own = key===P, v = own ? ride().v : key==='enemy' ? undefined : room?.tracks[key]?.v;
  const power = (own ? eases.tail?.get(P) : eases.rtail?.get(key)) ?? .25;
  const tx = x+face*(tailSpot(v)[0]-22), trx = 48*(.35+.65*Math.abs(face));
  ctx.globalAlpha = a*Math.min(1, power*1.25);
  ctx.drawImage(tailPoolSprite(), tx-trx, GROUND_Y+1-9, trx*2, 18);
  ctx.restore();
}
// де фара по горизонталі на кадрі їзди
// beam = где фара на листе езды от опоры колёс
const lampX = v => VEHICLES[v].beam[0]*104/216, lampY = v => 1+VEHICLES[v].beam[1]*104/216;
// [tail-light] задній ліхтар: у всіх гравців: під час їзди 25%, під час гальмування плавно 75%
const TAIL_X = -42, TAIL_Y = -34;                            // положення на скутері: x назад, y вгору
function tailSpot(v){
  const t = VEHICLES[v]?.tail, s = RIDE_K[v] || 1, k = 104/216*s;
  return t ? [t[0]*k, 1+t[1]*k] : [TAIL_X*s, TAIL_Y*s];      // без v: суперник гри
}
function tailGlow(v, power){                               // пятно света стоп-сигнала: своё и у соперников
  const [tx, ty] = tailSpot(v), alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha*power;
  stamp('tail', tx, ty+18, 36, 36, g => {
    const q = g.createRadialGradient(0,-18,0, 0,-18,18);
    q.addColorStop(0,'#ffd0d0'); q.addColorStop(.2,'rgba(255,35,35,.95)'); q.addColorStop(.5,'rgba(255,20,20,.4)'); q.addColorStop(1,'rgba(255,20,20,0)');
    g.fillStyle = q; g.fillRect(-18,-36,36,36);
  });
  ctx.globalAlpha = alpha;
}
function drawTailLight(v){
  if(vehicle().horse) return;
  const dir = (right()?1:0) - (left()?1:0);
  const braking = P.onGround && Math.abs(P.vx)>15 && dir!==Math.sign(P.vx);   // ще котиться, а газ відпущено або тиснуть назад
  const power = ease('tail', P, braking ? .75 : .25, 10, .25);
  tailGlow(v, power);
}
function drawHeadlight(v){
  const lamp = VEHICLES[v] && VEHICLES[v].lamp;
  if(!nightMap() || !lamp) return;
  drawBeam(lampX(v), lampY(v));
}

// [rival-lights] фара суперників на нічних мапах, стоп-сигнал на всіх мапах
const RIVAL_LAMP_X = 34, RIVAL_LAMP_Y = -43;                 // положення фари суперника гри (+x вперед, -y вгору)
const rivalMoves = new Map();
const nightMap = () => !!T.night;
function drawRivalHeadlight(){
  if(!nightMap()) return;
  drawBeam(RIVAL_LAMP_X, RIVAL_LAMP_Y);
}
function drawRivalTail(key, x, ground, v){
  if(VEHICLES[v]?.horse) return;
  let m = rivalMoves.get(key);
  if(!m || Math.abs(x-m.x)>120) rivalMoves.set(key, m = { x, spd:0, hold:0 });
  if(drawDt>0){
    const was = Math.abs(m.spd);
    m.spd += ((x-m.x)/drawDt-m.spd)*Math.min(1, drawDt*12); m.x = x;
    const braking = ground && Math.abs(m.spd)>15 && (was-Math.abs(m.spd))/drawDt>120;
    m.hold = braking ? .2 : Math.max(0, m.hold-drawDt);
  }
  tailGlow(v, ease('rtail', key, m.hold>0 ? .75 : .25, 10, .25));
}
