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
