"use strict";
// Плавность: повороты, стрелки, полёт заказа

/* ---------- Плавность на улице ----------
   Рисование идёт к новому значению понемногу, сама игра (скорость, столкновения, онлайн) об этом не знает */
let camY = 0;                                             // [follow-cam] world shift down, px
let drawDt = 0, spawnK = 1, flies = [];                    // drawDt = секунд с прошлого кадра, на паузе 0
const eases = {}, arrows = new Map();
function ease(kind, key, to, speed=10, from=0){
  const m = eases[kind] ||= new Map(); let v = m.get(key) ?? from;
  v += (to-v)*(1-Math.exp(-speed*drawDt)); if(Math.abs(to-v)<.005) v = to;
  m.set(key, v); return v;
}
function calmStreet(){ camY = 0; drawDt = 0; spawnK = 1; flies = []; arrows.clear(); for(const k in eases) eases[k].clear(); }
// Плавный разворот есть только у Broiller 747, остальные разворачиваются сразу
function turn(who, dir, v0){ if(!VEHICLES[v0]?.turn) return dir; const v = ease('turn', who, dir, 24, dir); return Math.abs(v)<.1 ? (v<0 ? -.1 : .1) : v; }
// Всегда рисуется ровно один кадр: два полупрозрачных кадра вместе двоят ноги, голову и сумку
const HELMET_HAT = { g_neon:[20.5,0,-4], g_cyber:[20.5,0,-4], g_scrap:[20,-3,-7], g_mech:[20.5,0,-4] };      // новогодняя шапка на шлеме из экипировки: ширина и сдвиг. На кроссовом она выше, чтобы был виден козырёк
const RIDE_K = { rs:1.055 };                             // на листе Kissbi RS курьер и колёса мельче, чем у Kissbi: выравнивается здесь
function drawPose(sheet, i, r, v){
  if(i>7 && i<11 && v!=='beer') i = 2;
  const k = v==='furia' ? 'kissbi' : v, head = HEADS[r][k], big = v==='beer', c = big ? 320 : 256, hk = big ? .82 : 1, on = HELMET_HAT[sheet.helmet];      // конь крупнее скутеров, кадр у него 320
  drawCharacter(sheet, i%4*c, Math.floor(i/4)*c, c, c, 104/216*(RIDE_K[v] || 1), [big ? 163 : 128+(RIDE_DX[r][k][POSES.indexOf(i)] || 0), big ? 312 : 252,head[i*2]+(on ? on[1]*hk : 0),head[i*2+1]+(on ? on[2]*hk : 0)], on ? on[0]*hk : HAT_W[r]);
  drawHeadlight(v);
}
// Светящаяся рамка у ресторана или клиента: k от 0 (нет) до 1
function zone(k, x, y, w, h, rgb, a){
  if(!k) return; const d = (1-k)*14; if(k<1) ctx.globalAlpha = k;
  ctx.fillStyle = `rgba(${rgb},${a})`; ctx.fillRect(x+d, y+d, w-2*d, h-2*d); ctx.strokeStyle = `rgb(${rgb})`; ctx.lineWidth = 3; ctx.strokeRect(x+d, y+d, w-2*d, h-2*d); ctx.globalAlpha = 1;
}
// up: угол наклона вверх в радианах, когда клиент выше курьера. near: 0..1, соперник близко, стрелка отходит от края экрана
// Стрелки вокруг курьера: arrow() заказывает стрелку на этот кадр, drawArrows() плавно ведёт её на место, проявляет и гасит
const ARROW_ROW = 25;                                    // шаг между стрелками друг над другом
// Opponent arrow height: body centre, kept on screen; row stacks several opponents
const edgeY = (y, row=0) => Math.max(16-camY, Math.min(H-16-camY-ARROW_ROW*row, y-60)) + ARROW_ROW*row;
function arrow(key, dx, y, col, dist=72, n=1, edge=false, dim=1, up=0, near=0){            // n>1: рядом подпись «2×»
  const dir = Math.sign(dx) || 1; let a = arrows.get(key); if(a?.on) return false;
  if(!a) arrows.set(key, a = { s:dir, y, k:0 }); a.dir = dir; a.to = y; a.col = col; a.dist = dist; a.n = n; a.edge = edge; a.dim = dim; a.up = up; a.near = near; return a.on = true;
}
const rivalNear = dx => Math.max(0, Math.min(1, 1-(Math.abs(dx)-200)/900)), EDGE_IN = 56;      // EDGE_IN: сколько точек экрана до края, когда соперник рядом, чуть меньше сантиметра
const rivalDim = dx => 1 - .5*Math.max(0, Math.min(1, (Math.abs(dx)-400)/1200));
function drawArrows(){
  const f = 1-Math.exp(-15*drawDt);
  for(const [key,a] of arrows){
    a.k = Math.max(0, Math.min(1, a.k+(a.on ? 1 : -1)*drawDt/.18)); a.s += (a.dir-a.s)*f; a.y += (a.to-a.y)*f; a.o = (a.o ?? a.dim) + (a.dim-(a.o ?? a.dim))*f;
    a.u = (a.u ?? a.up)+(a.up-(a.u ?? a.up))*f*.6; a.n0 = (a.n0 ?? a.near)+(a.near-(a.n0 ?? a.near))*f*.6;
    if(!a.on && !a.k){ arrows.delete(key); continue; } a.on = false;
    if(a.edge) a.s = a.dir; const x = a.edge ? camX+W/2+a.s*(W/2-22-Math.max(0, EDGE_IN*W/innerWidth-22)*a.n0) : P.x+a.s*a.dist, y = a.edge ? a.y : P.y+a.y; ctx.globalAlpha = a.k*a.o; ctx.fillStyle = a.col; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.save(); ctx.translate(x+a.s*3,y-a.u*9); ctx.rotate(-a.s*a.u);
    const v = Math.min(1, a.u*2.5);      // равносторонний треугольник под наклоном не поймёшь, куда смотрит: наклонённый вытянут и с вырезом сзади
    ctx.beginPath(); ctx.moveTo(a.s*(11+6*v),0); ctx.lineTo(-a.s*(9+v),-9); ctx.lineTo(-a.s*(9-6*v),0); ctx.lineTo(-a.s*(9+v),9); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
    if(a.n>1){ ctx.font = '900 17px Arial'; ctx.textAlign = 'center'; const label = a.n+'×'; ctx.strokeText(label, x+a.s*33, y+6); ctx.fillText(label, x+a.s*33, y+6); }
  }
  ctx.globalAlpha = 1; ctx.lineJoin = 'miter';
}
// Пакет с заказом перелетает из ресторана в сумку и из сумки к клиенту. to() = где конец пути сейчас
function fly(x, y, to){ flies.push({ x, y, to, t:0 }); }
const taller = () => vehicle().horse ? 24 : 0;            // на коне курьер сидит выше
const toBag = () => [P.x, P.y-131-taller()];
function drawFlies(){
  for(let i=flies.length-1;i>=0;i--){
    const f = flies[i]; f.t += drawDt/.38; if(f.t>=1){ flies.splice(i,1); continue; }
    const [x1,y1] = f.to(), k = f.t*f.t*(3-2*f.t), x = f.x+(x1-f.x)*k, y = f.y+(y1-f.y)*k-Math.sin(Math.PI*k)*34;
    ctx.strokeStyle = '#6b4a00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y-9, 5, Math.PI, 0); ctx.stroke();
    rr(x-9, y-9, 18, 18, 4); ctx.fillStyle = '#ffc629'; ctx.fill(); ctx.stroke();
  }
}
function drawBoost(){                                      // полосы ветра за курьером на ускорении
  const k = ease('boost', P, P.boostT>0 ? 1 : 0, 9); if(!k) return; const dir = Math.sign(P.vx) || P.facing;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for(let i=0;i<3;i++){ const q = (P.animT*1.7+i*.37)%1, x = P.x-dir*(42+q*38), y = P.y-22-i*28; ctx.globalAlpha = k*.28*Math.sin(Math.PI*q); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-dir*(16+i%2*8),y); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.lineCap = 'butt';
}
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
function drawTailLight(v){
  if(vehicle().horse) return;
  const dir = (right()?1:0) - (left()?1:0);
  const braking = P.onGround && Math.abs(P.vx)>15 && dir!==Math.sign(P.vx);   // ще котиться, а газ відпущено або тиснуть назад
  const power = ease('tail', P, braking ? .75 : .25, 10, .25);
  const [tx, ty] = tailSpot(v), alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha*power;
  stamp('tail', tx, ty+18, 36, 36, g => {
    const q = g.createRadialGradient(0,-18,0, 0,-18,18);
    q.addColorStop(0,'#ffd0d0'); q.addColorStop(.2,'rgba(255,35,35,.95)'); q.addColorStop(.5,'rgba(255,20,20,.4)'); q.addColorStop(1,'rgba(255,20,20,0)');
    g.fillStyle = q; g.fillRect(-18,-36,36,36);
  });
  ctx.globalAlpha = alpha;
}
function drawHeadlight(v){
  const lamp = VEHICLES[v] && VEHICLES[v].lamp;
  if(!nightMap() || !lamp) return;
  drawBeam(lampX(v), lampY(v));
}

// [rival-lights] фара суперників на нічних мапах, стоп-сигнал на всіх мапах
const RIVAL_LAMP_X = 34, RIVAL_LAMP_Y = -43;                 // положення фари суперника гри (+x вперед, -y вгору)
const rivalMoves = new Map();
const nightMap = () => !!(T.night);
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
  const [tx, ty] = tailSpot(v), alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha*ease('rtail', key, m.hold>0 ? .75 : .25, 10, .25);
  stamp('tail', tx, ty+18, 36, 36, g => {
    const q = g.createRadialGradient(0,-18,0, 0,-18,18);
    q.addColorStop(0,'#ffd0d0'); q.addColorStop(.2,'rgba(255,35,35,.95)'); q.addColorStop(.5,'rgba(255,20,20,.4)'); q.addColorStop(1,'rgba(255,20,20,0)');
    g.fillStyle = q; g.fillRect(-18,-36,36,36);
  });
  ctx.globalAlpha = alpha;
}
