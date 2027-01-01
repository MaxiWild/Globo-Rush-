"use strict";
// Метки над курьерами и указатель

function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function drawSlots(cx, y, n, col, max=CAPACITY, who=col){
  const w=14, g=4, x0=cx-(max*w+(max-1)*g)/2;
  for(let i=0;i<max;i++){
    const x = x0+i*(w+g), v = ease('slot', who+i, i<n ? 1 : 0, 11), h = w/2*Math.min(1.25, v+.45*Math.sin(Math.PI*v));      // заказ «впрыгивает» в ячейку
    if(v<1){ rr(x, y, w, w, 4); ctx.fillStyle = 'rgba(38,46,62,.85)'; ctx.fill(); }
    if(v){ rr(x+w/2-h, y+w/2-h, 2*h, 2*h, 4*h/7); ctx.fillStyle = col; ctx.fill(); }
    rr(x, y, w, w, 4); ctx.lineWidth=1.5; ctx.strokeStyle='rgba(0,0,0,.45)'; ctx.stroke();
  }
}
function drawStar(x,y,r){
  ctx.beginPath();
  for(let i=0;i<10;i++){ const rad=i%2?r*.45:r, a=-Math.PI/2+i*Math.PI/5; i?ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad):ctx.moveTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad); }
  ctx.closePath(); ctx.fillStyle='#ffd54f'; ctx.fill(); ctx.lineWidth=1; ctx.strokeStyle='#b8860b'; ctx.stroke();
}
function drawMarks(){
  if(hotT>0){                                             // сколько ещё греет рогаль
    const y = P.y-166-taller(), l = hotT/HOT_TIME; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(20,22,30,.55)'; ctx.beginPath(); ctx.arc(P.x,y,19,0,7); ctx.fill(); stamp('rollS', P.x, y+10, 36, 26, g => { g.scale(.68,.68); croissant(g); });
    ctx.strokeStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(P.x,y,19,-Math.PI/2,-Math.PI/2+l*2*Math.PI); ctx.stroke();
  }
  drawSlots(P.x, P.y-138-taller(), orders.length, '#7CFC90', courier().capacity);
  if(!enemy.active) return;
  if(currentMode.rival) drawSlots(enemy.x, enemy.y-142, enemy.carried.length, '#ff6b6b');
  if(enemy.stunT>0) for(let k=0;k<3;k++){ const a=enemy.animT*5+k*2.094; drawStar(enemy.x+Math.cos(a)*24, enemy.y-118+Math.sin(a)*7, 6); }
}
function drawIndicator(){
  // Одинаковые цели с одной стороны: одна стрелка и рядом, сколько их. Соперники всегда по отдельности
  const full = orders.length>=courier().capacity;
  // відстань до найближчого клієнта та ресторану з кожного боку
  const near = d => ({
    home: Math.min(...orders.map(o => o.target).filter(g => g && (g.x-P.x)*d>=150).map(g => Math.abs(g.x-P.x))),
    shop: full ? Infinity : Math.min(...shopsRT.filter(s => s.pending.length && (s.x>=P.x ? 1 : -1)===d).map(s => Math.abs(s.x-P.x))),
  });
  const gap = { '-1':near(-1), '1':near(1) };
  // ближайший клиент с этой стороны стоит выше дороги под курьером (прыжок не считается): угол, под которым его видно.
  // Издалека стрелка ровная, поднимается плавно, когда клиент вот-вот появится на экране
  const above = d => {
    let best = null; for(const o of orders){ const g = o.target; if(g && (g.x-P.x)*d>=150 && (!best || Math.abs(g.x-P.x)<Math.abs(best.x-P.x))) best = g; }
    if(!best) return 0;
    const far = Math.abs(best.x-P.x), h = (P.floorY ?? P.y)-best.y, close = Math.max(0, Math.min(1, (W*.6-far)/(W*.25)));
    return h<30 ? 0 : Math.min(1, Math.atan2(h, far)*1.2)*close;
  };
  for(const d of [-1,1]){
    let homes = 0, food = 0;
    for(let i=0;i<orders.length;i++){ const g = orders[i].target; if(g && (g.x-P.x)*d>=150 && orders.findIndex(o => o.target===g)===i) homes++; }
    if(!full) for(const s of shopsRT) if(s.pending.length && (s.x>=P.x ? 1 : -1)===d) food++;
    // жовта завжди ближче до персонажа, зелена над нею; дальша з двох однакових напівпрозора
    if(food) arrow('shop'+d, d, -115, '#FFC107', 72, food, false, gap[d].shop>gap[-d].shop ? .5 : 1);
    if(homes) arrow('home'+d, d, -115-(food ? ARROW_ROW : 0), '#7CFC90', 72, homes, false, gap[d].home>gap[-d].home ? .5 : 1, above(d));
  }
  if(enemy.active && Math.abs(enemy.x-P.x)>=200) arrow(enemy, enemy.x-P.x, edgeY(enemy.y), '#ff4d4d', 0, 1, true, rivalDim(enemy.x-P.x), 0, rivalNear(enemy.x-P.x));
  drawArrows();
}
