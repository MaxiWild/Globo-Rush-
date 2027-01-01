"use strict";
// Дорога, платформы, рестораны и клиенты в кадре

const CURB_LIFT = 14;                                 // houses stand on the far curb
const platGrads = new Map();
function platGrad(y){
  let g = platGrads.get(y);
  if(!g){ g = ctx.createLinearGradient(0,y,0,y+14); g.addColorStop(0,'#b99472'); g.addColorStop(1,'#7a5a40'); platGrads.set(y,g); }
  return g;
}
function drawWorld(){
  const tm=performance.now()/1000, wn=T.snowy, st=T.street;
  if(T.water){
    const y=GROUND_Y+30; ctx.fillStyle=T.water; ctx.fillRect(camX-2,y,W+4,H-y); ctx.fillStyle='rgba(255,255,255,.45)';
    for(let x=Math.floor((camX-20)/38)*38;x<camX+W+20;x+=38) for(let r=0;r<2;r++) ctx.fillRect(x+r*17+Math.sin(tm*1.8+x)*6,y+2+r*17+Math.sin(tm*2.4+x*.3)*2,20,2.5);
  }
  if(T.floes) for(let k=0;k<grounds.length-1;k++){          // льдины на Варте
    const a=grounds[k].x+grounds[k].w, w=grounds[k+1].x-a; if(a+w<camX || a>camX+W) continue;
    for(let q=0;q<3;q++){ const x=a+w*(.2+q*.3)+Math.sin(tm*.7+q*2+k)*9, y=GROUND_Y+(q%2?54:42)+Math.sin(tm*1.6+q)*2, r=18+q*5; ctx.fillStyle='#9fc6dc'; ctx.fillRect(x-r+2,y,2*r-4,7); ctx.fillStyle='#f3f8fc'; ctx.beginPath(); ctx.ellipse(x,y,r,5,0,0,7); ctx.fill(); }
  }
  for(let i=0;i<grounds.length;i++){
    const g=grounds[i];
    if(g.x+g.w<camX-260||g.x>camX+W+80) continue;
    const a=Math.max(g.x,camX-20), b=Math.min(g.x+g.w,camX+W+20), w=b-a; if(w<=0) continue;
    // [ground-style] far curb - road - near curb - dark ground; GROUND_Y is the riding line on the road
    const top=GROUND_Y-19, rt=GROUND_Y-9, low=GROUND_Y+12;
    ctx.fillStyle=wn ? st.walk : '#9e9d99'; ctx.fillRect(a,low+14,w,H-low-14);                      // темна земля під дорогою
    ctx.fillStyle=wn ? st.road : '#62666c'; ctx.fillRect(a,rt,w,low-rt);             // асфальт
    for(const [y,h] of [[top,10],[low,14]]){                                         // бордюри з плиток
      ctx.fillStyle=wn ? st.walk : '#c3c2bd'; ctx.fillRect(a,y,w,h);
      ctx.fillStyle=wn ? st.edge : '#e4e2dc'; ctx.fillRect(a,y,w,3);
      ctx.fillStyle='#4a4b50'; ctx.fillRect(a,y+h-1.5,w,1.5);
      for(let x=Math.ceil(a/78)*78;x<b;x+=78) ctx.fillRect(x,y,1.5,h);
    }
    ctx.fillStyle=wn ? st.dash : '#eeede8';                                          // переривчаста розмітка
    for(let x=Math.floor(a/80)*80;x<b;x+=80){ const l=Math.max(a,x), r=Math.min(b,x+42); if(r>l) ctx.fillRect(l,GROUND_Y,r-l,3); }
    ctx.fillStyle=INK; ctx.fillRect(a,top-1,w,1.5);
    for(const x of [g.x, g.x+g.w-3]) if(x>camX-20 && x<camX+W+20) ctx.fillRect(x,top-1,3,low+23-top);
    for(let q=0;q<2;q++){ const e=q ? g.x+g.w : g.x, d=q ? -1 : 1; if(e<=camX-20 || e>=camX+W+20) continue;               // край ямы
      ctx.fillStyle='rgba(0,0,0,.28)'; ctx.fillRect(d>0?e:e-12,GROUND_Y+20,12,H-GROUND_Y);
      ctx.fillStyle=INK; ctx.fillRect(d>0?e:e-3,GROUND_Y-1,3,H-GROUND_Y+1);
      for(let k=0;k<5;k++){ ctx.fillStyle=k%2?INK:'#ffc629'; ctx.fillRect(d>0?e+3:e-19,GROUND_Y-8.5+k*4,16,4); }
    }
    if(wn){
      const x0=Math.max(g.x,Math.floor((camX-60)/90)*90), x1=Math.min(g.x+g.w,camX+W+60);
      for(let x=x0;x<x1;x+=90){ const k=Math.abs(x*7)%5; stamp('mound'+k, x+k*6, GROUND_Y-14, 80, 13, g => { g.fillStyle='#f6f9fc'; g.beginPath(); g.ellipse(0,0,26+k*3,7+k,0,Math.PI,0); g.fill(); }); }
    }
  }
  ctx.save(); ctx.translate(0,-14);                    // decor stands at the back of the far curb
  if(T.hall && !T.night) drawHall();
  drawDecor();
  ctx.restore();
  for(let pi=0; pi<=plats.length; pi++){
    const s = pi<plats.length ? plats[pi] : mover;
    if(s===mover && (T.tram || T.mover)){ if(!T.night) drawMover(s, tm); continue; }
    if(s.x+s.w<camX-20 || s.x>camX+W+20) continue;
    const pg=platGrad(s.y);
    ctx.fillStyle='rgba(0,0,0,.14)'; ctx.fillRect(s.x+6,s.y+14,s.w-12,6);
    ctx.fillStyle=pg; ctx.fillRect(s.x,s.y,s.w,14);
    ctx.strokeStyle='rgba(60,40,26,.55)'; ctx.lineWidth=1; ctx.beginPath();
    for(let x=s.x+40;x<s.x+s.w-10;x+=40){ ctx.moveTo(x,s.y+1); ctx.lineTo(x,s.y+13); } ctx.stroke();
    ctx.strokeStyle=INK; ctx.lineWidth=2.5; ctx.strokeRect(s.x,s.y,s.w,14);
    ctx.fillStyle='rgba(255,255,255,.28)'; ctx.fillRect(s.x+2,s.y+2,s.w-4,2);
    if(wn){ ctx.fillStyle='#f6f9fc'; ctx.fillRect(s.x-3,s.y-6,s.w+6,7); ctx.beginPath(); ctx.ellipse(s.x+s.w*.3,s.y-6,s.w*.14,5,0,Math.PI,0); ctx.fill(); ctx.beginPath(); ctx.ellipse(s.x+s.w*.72,s.y-6,s.w*.1,4,0,Math.PI,0); ctx.fill(); }
    if(s===mover){ ctx.fillStyle='#FFC107'; for(let x=s.x+6;x<s.x+s.w-14;x+=22) ctx.fillRect(x,s.y+8,11,4); }
  }
  if(T.ice) for(const [x,w] of T.ice){ ctx.fillStyle='#8fd3f4'; ctx.fillRect(x,GROUND_Y-1,w,8); ctx.fillStyle='rgba(255,255,255,.8)'; for(let k=x+14;k<x+w-30;k+=55) ctx.fillRect(k,GROUND_Y+1,24,2); }
  for(const x of driftList()) if(x>camX-60 && x<camX+W+60) stamp('drift', x, GROUND_Y+14, 104, 48, paintDrift);
  drawFeatures(tm);
  if(T.night){ drawNight(); drawMover(mover, tm); }        // дальше всё светлое: окна, рамки, стрелки
  drawEdgeLamps(tm);
  if(curMap==='xmas'){
    for(const s of shopsRT){ garland(ctx,s.x-76,s.x+76,GROUND_Y-148-CURB_LIFT); garland(ctx,s.x-70,s.x+70,GROUND_Y-80-CURB_LIFT); }
  }
  for(const p of pads) drawSpeedPad(p, tm);
  shopsRT.forEach((s,i)=>{
    const open=ease('shop',s,s.pending.length && orders.length<courier().capacity ? 1 : 0), tag=ease('tag',s,s.pending.length ? 1 : 0); if(s.pending.length) s.shown=s.pending.length;
    if(s.x<camX-120 || s.x>camX+W+120) return;
    const x=s.x, y=GROUND_Y-CURB_LIFT;
    zone(open,x-92,y-168,184,170,'255,193,7',(.35+.25*Math.sin(tm*5))*.6);      // есть заказ и место для него: рамка как у клиента, но жёлтая
    stamp('shop', x, y, 190, 190, g => paintNight(g, g => paintShop(g, wn), shopSign));
    if(tag){
      const by=y-176+Math.sin(tm*3+i)*3+(1-tag)*12; ctx.globalAlpha=tag;
      stamp('tag'+s.shown, x, by+6, 60, 22, g => { g.fillStyle='rgba(20,22,30,.78)'; g.fillRect(-30,-22,60,22); g.fillStyle='#FFC107'; g.textAlign='center'; g.font='bold 14px Arial'; g.fillText(`🍔 x${s.shown}`,0,-6); });
      ctx.globalAlpha=1;
    }
  });
  customers.forEach((c,i)=>{
    const on=ease('home',c,customerOrdersMap.get(c)?.length ? 1 : 0), foe=ease('foe',c,enemy.active && enemy.carried.some(o=>o.target===c) ? 1 : 0);
    if(c.x<camX-120 || c.x>camX+W+120) return;
    const x=c.x, y=c.dy ? c.y : c.y-CURB_LIFT, col=(T.cust||CUST_COLORS)[i%6];
    if(on){
      const a=.35+.25*Math.sin(tm*5);
      const back=orders.some(o => o.target===c && o.miss);
      zone(on,x-58,y-122,116,124,back ? '255,176,46' : '124,252,144',a*.6);
    }
    if(foe){
      const a=.5+.5*Math.sin(tm*5+1); zone(foe,x-62,y-126,124,130,'255,77,77',.12+a*.12);
      const ry=y-140-26*on+Math.sin(tm*6+1)*4; ctx.globalAlpha=foe; ctx.fillStyle='#ff4d4d'; ctx.beginPath(); ctx.moveTo(x,ry+12); ctx.lineTo(x-10,ry-4); ctx.lineTo(x+10,ry-4); ctx.fill(); ctx.globalAlpha=1;
    }
    stamp('house'+i%6, x, y, 120, 140, g => paintNight(g, g => paintHouse(g, col, wn)));
    if(curMap==='xmas'){ garland(ctx,x-46,x,y-84,y-112); garland(ctx,x,x+46,y-112,y-84); garland(ctx,x-40,x+40,y-54); }
    if(on){ const by=y-140+Math.sin(tm*6)*4-(1-on)*16; ctx.globalAlpha=on; ctx.fillStyle='#7CFC90'; ctx.beginPath(); ctx.moveTo(x,by+12); ctx.lineTo(x-10,by-4); ctx.lineTo(x+10,by-4); ctx.fill(); ctx.globalAlpha=1; }
  });
  drawGnomes(tm);
}
// Красные лампочки по бокам полосатого бордюра у ямы: днём и ночью плавно моргают, неярко
function drawEdgeLamps(tm){
  const on = calm.matches ? .5 : Math.max(0, Math.sin(tm*3.4))**.7, y = GROUND_Y+1.5;
  for(const g of grounds) for(const [e,d] of [[g.x,1],[g.x+g.w,-1]]){
    if(e<camX-40 || e>camX+W+40) continue;
    for(const off of [3,19]){
      const x = e+d*off; stamp('edgeLamp', x, y+4, 8, 10, g => { g.translate(0,-4); g.lineWidth = 1.2; g.beginPath(); g.roundRect ? g.roundRect(-2.6,-3.6,5.2,7.2,2.2) : g.rect(-2.6,-3.6,5.2,7.2); g.fillStyle = '#6e1a1c'; g.fill(); g.stroke(); });
      ctx.globalAlpha = on*.6;
      stamp('edgeGlow', x, y+10, 20, 20, g => { g.translate(0,-10); const q = g.createRadialGradient(0,0,0,0,0,10); q.addColorStop(0,'#ff8a80'); q.addColorStop(.2,'rgba(255,58,48,.95)'); q.addColorStop(.42,'rgba(255,40,36,.3)'); q.addColorStop(1,'rgba(255,40,36,0)'); g.fillStyle = q; g.fillRect(-10,-10,20,20); });
      ctx.globalAlpha = 1;
    }
  }
}
// Сугроб лежит поперёк всей дороги: от дальнего бордюра до ближнего. y = 0 на 14 точек ниже линии колёс
function paintDrift(g){
  g.beginPath(); g.moveTo(-46,-2); g.quadraticCurveTo(-44,-12,-35,-15); g.quadraticCurveTo(-31,-25,-20,-26); g.quadraticCurveTo(-9,-36,4,-31); g.quadraticCurveTo(17,-33,23,-24); g.quadraticCurveTo(35,-22,37,-13); g.quadraticCurveTo(46,-10,46,-2); g.quadraticCurveTo(24,2,0,0); g.quadraticCurveTo(-26,2,-46,-2); g.closePath();
  const q = g.createLinearGradient(0,-34,0,0); q.addColorStop(0,'#ffffff'); q.addColorStop(.5,'#f3f8fc'); q.addColorStop(1,'#c3d6e6'); g.fillStyle = q; g.fill(); g.strokeStyle = '#8fa6bb'; g.lineWidth = 1.8; g.stroke();
  g.strokeStyle = 'rgba(140,168,192,.55)'; g.lineWidth = 1.6; for(const [x,y,w] of [[-26,-12,15],[2,-20,18],[16,-9,14],[-8,-6,12]]){ g.beginPath(); g.moveTo(x-w/2,y+2); g.quadraticCurveTo(x,y-3,x+w/2,y+2); g.stroke(); }
}
// [speed-pad] Разметка ускорителя: краска на асфальте во всю ширину дороги. Рамки нет, стрелки сильно сплющены, ближняя половина толще дальней, поэтому они лежат, а не стоят
function drawSpeedPad(p, tm){
  if(p.x+p.w<camX-40 || p.x>camX+W+40) return;
  const top = GROUND_Y-8, mid = GROUND_Y-.5, low = GROUND_Y+10.5, step = 31, dir = (Math.sign(P.vx) || P.facing)<0 ? -1 : 1, flow = calm.matches ? 0 : (tm*40)%step;
  stamp('padBase', p.x+p.w/2, GROUND_Y+12, p.w+40, 21, g => { const w = p.w/2+20, q = g.createLinearGradient(-w,0,w,0); for(const [k,a] of [[0,0],[.2,.2],[.8,.2],[1,0]]) q.addColorStop(k,`rgba(242,194,48,${a})`); g.fillStyle = q; g.fillRect(-w,-21,2*w,21); });
  ctx.fillStyle = T.night ? '#d9a928' : '#f2c230'; const a0 = ctx.globalAlpha;
  for(let i=-1;i<=Math.ceil(p.w/step)+1;i++){
    const c = i*step+flow, x = dir>0 ? p.x+c : p.x+p.w-c, a = Math.min(1, (c+8)/22, (p.w+8-c)/22); if(a<=0) continue;
    ctx.globalAlpha = a0*a*.9; ctx.beginPath();                                    // хвосты далеко позади острия: так видно плоскую стрелку сбоку
    ctx.moveTo(x+dir*13,mid); ctx.lineTo(x-dir*15,low); ctx.lineTo(x-dir*29,low); ctx.lineTo(x-dir*1,mid); ctx.lineTo(x-dir*20,top); ctx.lineTo(x-dir*9,top); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = a0;
}
