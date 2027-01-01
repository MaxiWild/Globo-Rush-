"use strict";
// Небо и дальние дома

function genLayer(seed, count, minH, maxH, colors){
  let s = seed, arr = []; const rnd = () => (s = (s*16807)%2147483647)/2147483647;
  for(let i=0;i<count;i++) arr.push({x:rnd()*2200, w:70+rnd()*90, h:minH+rnd()*(maxH-minH), c:colors[(rnd()*colors.length)|0], win:rnd()>0.3});
  return arr.sort((a,b)=>a.x-b.x);
}
// Дома вплотную, с редкими переулками: ряд старого города
function genRow([seed,,minH,maxH,colors]){
  let s = seed, x = 0, k = 0, arr = []; const rnd = () => (s = (s*16807)%2147483647)/2147483647;
  while(x<2130){ const w = Math.min(2200-x, 74+rnd()*42); arr.push({ x, w, h:minH+rnd()*(maxH-minH), c:colors[(k+=1+(rnd()*2|0))%colors.length], win:true }); x += w+(rnd()>.8 ? 34 : 2); }
  return arr;
}
let bldFar = genLayer(1234, 16, 120, 260, ['#7fa8c9','#8fb4d2','#749dc0']);
let bldNear = genLayer(9876, 14, 160, 330, ['#5d7f9e','#6b8aa8','#527492','#75939f']);

const skyCache = document.createElement('canvas');
let skyKey = '';
function paintSky(){
  if(skyCache.width!==cvs.width || skyCache.height!==cvs.height){ skyCache.width=cvs.width; skyCache.height=cvs.height; }
  const g=skyCache.getContext('2d'); g.setTransform(cvs.width/W,0,0,cvs.height/H,0,0);
  skyGrad=g.createLinearGradient(0,0,0,H); for(const [p,c] of T.sky) skyGrad.addColorStop(p,c);
  g.fillStyle=skyGrad; g.fillRect(0,0,W,H);
  if(T.glow){ g.fillStyle='rgba(255,255,255,.75)'; for(let i=0;i<60;i++) g.fillRect((i*397)%W,(i*83)%210,1.6,1.6); }
  if(T.stars) for(let i=0;i<70;i++){ g.fillStyle=`rgba(255,250,225,${.35+(i*37%60)/100})`; g.beginPath(); g.arc((i*197.3)%W,(i*61.7)%230,i%9?1:1.9,0,7); g.fill(); }
  if(T.dots) for(let i=0;i<80;i++){ g.fillStyle=`rgba(232,238,255,${.25+(i*37%60)/110})`; g.beginPath(); g.arc((i*197.3)%W,(i*61.7)%250,i%11?.8:1.6,0,7); g.fill(); }
  const [halo,ring,ball]=T.sun, sx=W*.78, sg=g.createRadialGradient(sx,84,10,sx,84,95);
  sg.addColorStop(0,`rgba(${halo},.9)`); sg.addColorStop(.35,`rgba(${ring},.4)`); sg.addColorStop(1,`rgba(${ring},0)`);
  g.fillStyle=sg; g.fillRect(sx-100,0,200,195); g.fillStyle=ball; g.beginPath(); g.arc(sx,84,T.moon ? 26 : 34,0,7); g.fill();
  if(T.moon){ g.fillStyle='rgba(150,165,205,.4)'; for(const [x,y,r] of [[-9,-7,6],[7,3,8],[-5,11,4],[11,-12,3]]){ g.beginPath(); g.arc(sx+x,84+y,r,0,7); g.fill(); } }
}
const CLOUDS = [[.12,70,60],[.38,120,40],[.62,55,70],[.85,110,50]];
function drawSky(){
  const key = `${curMap}:${!!T.night}:${cvs.width}x${cvs.height}`, dark = rainEase();
  if(!skyGrad || key!==skyKey){ paintSky(); skyKey=key; }
  const low = lowEdge(), pw = cvs.width, ph = Math.round(low*cvs.height/H);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(skyCache,0,0,pw,ph,0,0,pw,ph); ctx.restore();
  if(dark){ ctx.fillStyle = `rgba(15,25,45,${(.4*dark).toFixed(4)})`; ctx.fillRect(0,0,W,low); }      // темнеет каждый кадр понемногу, без ступенек
  const tm=performance.now()/1000;
  for(const [fx,y,r] of CLOUDS){
    const x=(((fx*W-camX*.05+tm*6)%(W+300))+W+300)%(W+300)-150;
    stamp('cloud'+r, x, y+r*.55, r*2, r*1.1, g => { g.translate(0,-r*.55); g.fillStyle = T.cloud; g.beginPath(); g.arc(0,0,r*.5,0,7); g.arc(r*.5,4,r*.4,0,7); g.arc(-r*.5,6,r*.35,0,7); g.fill(); });
  }
}
let farLights=null, layerFar=null, layerNear=null, layersKey='';
// Дом Старого рынка: цветной фасад, белые наличники, фронтон в снегу
function paintTenement(g,x,top,b,haze){
  const w = b.w, k = (b.x|0)%3, gr = g.createLinearGradient(0,top,0,H), up = Math.min(34,w*.36); gr.addColorStop(0,b.c); gr.addColorStop(1,haze);
  const crown = k===0 ? [[0,0],[w/2,-up],[w,0]] : k===1 ? [[0,0],[0,-6],[w*.18,-6],[w*.18,-up*.5],[w*.34,-up*.5],[w*.34,-up],[w*.66,-up],[w*.66,-up*.5],[w*.82,-up*.5],[w*.82,-6],[w,-6],[w,0]] : [[0,0],[0,-10],[w,-10],[w,0]];
  g.strokeStyle = 'rgba(24,30,52,.5)'; g.lineWidth = 2; g.fillStyle = gr; g.beginPath(); g.moveTo(x,H+4); for(const [a,q] of crown) g.lineTo(x+a,top+q); g.lineTo(x+w,H+4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(15,25,45,.13)'; g.fillRect(x+w-8,top,7,H-top); g.strokeStyle = '#f6f9fc'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath();
  if(k===0){ g.moveTo(x-1,top); g.lineTo(x+w/2,top-up); g.lineTo(x+w+1,top); } else for(let i=1;i<crown.length-1;i+=2){ g.moveTo(x+crown[i][0]-1,top+crown[i][1]-2); g.lineTo(x+crown[i+1][0]+1,top+crown[i+1][1]-2); } g.stroke();
  g.fillStyle = 'rgba(255,250,240,.75)'; g.fillRect(x+1,top+4,w-2,3); if(k<2){ g.beginPath(); g.arc(x+w/2,top-up*.42,4.5,0,7); g.fill(); }
  const n = Math.max(2,Math.round(w/26)), s = w/n;
  for(let y=top+16,r=0;y<GROUND_Y-50;y+=34,r++) for(let i=0;i<n;i++){ const a = x+i*s+s/2; g.fillStyle = 'rgba(255,250,240,.85)'; g.fillRect(a-7,y-2,14,22); g.fillStyle = ((b.x|0)+i*5+r*3)%4<2 ? '#ffd98a' : '#7f9bb5'; g.fillRect(a-5,y,10,18); g.fillStyle = 'rgba(255,250,240,.85)'; g.fillRect(a-.8,y,1.6,18); }
  if(T.night){                                            // ряд темнеет, окна горят
    g.save(); g.beginPath(); g.rect(x-3,top-up-4,w+6,H-top+up+8); g.clip(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(9,14,38,${T.wall2})`; g.fillRect(x-3,top-up-4,w+6,H); g.restore();
    for(let y=top+16,r=0;y<GROUND_Y-50;y+=34,r++) for(let i=0;i<n;i++) if(((b.x|0)+i*5+r*3)%4<2){ const a = x+i*s+s/2; g.fillStyle = '#ffcf70'; g.fillRect(a-5,y,4.2,18); g.fillRect(a+.8,y,4.2,18); }
  }
}
function mkLayer(layer, baseY, haze, win, sc, land){
  const c=document.createElement('canvas'), top0=Math.min(H-1, Math.floor(baseY-Math.max(land ? LAND_H : 0, ...layer.map(b=>b.h+(T.roof ? 46 : 0)))-32));   // no empty sky in the bitmap
  c.width=Math.round(2200*sc); c.height=Math.round((H-top0)*sc); c.top0=top0;
  const g=c.getContext('2d'); g.scale(sc,sc); g.translate(0,-top0);
  if(land){ farLights = T.night ? [] : null; LANDMARKS[land](g, baseY); if(farLights){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(9,14,38,${T.wall2})`; g.fillRect(0,0,2200,H+2); g.globalCompositeOperation = 'source-over'; const q = farLights; farLights = null; q.forEach(a => lights(g,...a)); } g.fillStyle = 'rgba(0,0,0,0)'; const q = g.createLinearGradient(0,baseY-150,0,baseY); q.addColorStop(0,'rgba(255,255,255,0)'); q.addColorStop(1,haze); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0,baseY-150,2200,150); g.globalCompositeOperation = 'source-over'; }
  if(win && T.pines) rect(g,0,H,2200,H-baseY-39,nt('#33555a'));
  if(win && T.pines) for(let x=8,k=0;x<2200;x+=31,k++) for(let q=0;q<3;q++){ const h = 70+(k*29)%60; tri(g,x-26+q*6,x+26-q*6,baseY+40-q*h*.28,h*.62,nt(k%3?'#33555a':'#3d6266')); if(k%2) tri(g,x-9+q*2,x+9-q*2,baseY+40-q*h*.28-h*.42,h*.2,nt('#f4f0fa')); }
  for(const ox of [0,-2200]) for(const b of layer){
    const x=b.x+ox, top=baseY-b.h, gr=g.createLinearGradient(0,top,0,H);
    if(win && T.row){ paintTenement(g,x,top,b,haze); continue; }
    gr.addColorStop(0,b.c); gr.addColorStop(1,haze);
    g.fillStyle=gr; g.fillRect(x,top,b.w,H-top);
    g.fillStyle='rgba(15,25,45,.16)'; g.fillRect(x+b.w-8,top,8,H-top);
    g.fillStyle='rgba(255,255,255,.2)'; g.fillRect(x,top,b.w,3);
    if(win){ g.strokeStyle='rgba(24,30,52,.45)'; g.lineWidth=2; g.strokeRect(x,top,b.w,H-top+4); }
    if(win && T.roof){ g.fillStyle=T.roof; g.beginPath(); g.moveTo(x-5,top+2); g.lineTo(x+b.w/2,top-20-b.w*.18); g.lineTo(x+b.w+5,top+2); g.fill(); g.stroke(); }
    if(T.ice || T.stars){ g.fillStyle=nt('#f6f9fc'); g.fillRect(x-2,top-4,b.w+4,7); g.fillRect(x+b.w*.12,top-8,b.w*.34,6); }
    if(curMap==='xmas') garland(g,x,x+b.w,top+3);
    if(b.win && win) for(let y=top+16;y<baseY-8;y+=20) for(let wx=x+10;wx<x+b.w-16;wx+=16){ g.fillStyle=(((wx*7+y*13)|0)%(T.glow?2:T.lit&&!T.garland?3:5)===0)?(T.night?'rgba(255,208,112,.95)':'rgba(255,226,140,.8)'):T.night?'rgba(150,170,220,.13)':'rgba(220,235,250,.3)'; g.fillRect(wx,y,8,11); }
    if(!(win && T.roof) && ((b.x|0)%3)===0){ g.fillStyle=b.c; g.fillRect(x+b.w*.4,top-10,b.w*.2,10); g.fillRect(x+b.w*.5-1,top-28,2,18); }
  }
  return c;
}
function buildLayers(dpr){ layersKey=`${curMap}:${!!T.night}:${dpr}:${H}:${GROUND_Y}`; const sc=Math.min(dpr,4096/2200); layerFar=mkLayer(bldFar,GROUND_Y-130,T.haze[0],false,sc,T.land); layerNear=mkLayer(bldNear,GROUND_Y-60,T.haze[1],true,sc); }
// Небо и дома ниже этой линии всё равно закроет дорога или вода, рисуем их только там, где видна яма
function lowEdge(){
  if(camY>.5) return H;                                    // camera moved: paint the whole background
  const px = cvs.height/H;                                 // ровно по пикселям, чтобы картинка копировалась без пересчёта
  if(T.water) return Math.ceil((GROUND_Y+31)*px)/px;
  return grounds.some(g => g.x<=camX && g.x+g.w>=camX+W) ? Math.ceil((GROUND_Y-18)*px)/px : H;
}
function drawLayer(cv,f){
  if(!cv) return;
  const k=cv.width/2200, off=(camX*f)%2200, low=lowEdge(), kh=cv.height/(H-cv.top0);
  for(const start of [-off, 2200-off]){
    const x0=Math.max(0,start), x1=Math.min(W,start+2200);
    if(x1>x0) ctx.drawImage(cv, (x0-start)*k, 0, (x1-x0)*k, (low-cv.top0)*kh, x0, cv.top0, x1-x0, low-cv.top0);
  }
}
