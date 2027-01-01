"use strict";
// Дождь, снег, туман, ветер

/* Погода поверх улицы: туман, листья, ветер, молнии */
let fogTile = null; const airBits = [];
function drawWeather(tm){
  if(T.fog){
    if(!fogTile){ fogTile = document.createElement('canvas'); fogTile.width = 640; fogTile.height = 160; const g = fogTile.getContext('2d');
      for(let i=0;i<46;i++){ const x = (i*197)%640, y = 40+(i*53)%90, r = 40+(i*31)%46; for(const o of [-640,0,640]){ const q = g.createRadialGradient(x+o,y,4,x+o,y,r); q.addColorStop(0,'rgba(240,232,215,.34)'); q.addColorStop(1,'rgba(240,232,215,0)'); g.fillStyle = q; g.fillRect(x+o-r,y-r,2*r,2*r); } } }
    ctx.globalAlpha = (.35+.25*Math.sin(shiftT*.16-1))*(T.night ? .4 : 1);              // гуще .6 не делать: за туманом пропадают курьер и ускорители
    for(const [v,y,h,p] of [[14,GROUND_Y-290,300,.5],[-22,GROUND_Y-150,240,.9]].slice(lite ? 1 : 0)){ const w = 1100; let x = -(((camX*p-tm*v)%w)+w)%w; for(;x<W;x+=w) ctx.drawImage(fogTile,x,y,w,h); }
    ctx.globalAlpha = 1;
  }
  const n = T.leaves ? (T.night ? (lite ? 6 : 10) : lite ? 20 : 34) : T.wind ? (lite ? 18 : 30) : 0; if(!n) return;
  while(airBits.length<n) airBits.push({ x:Math.random(), y:Math.random(), v:.5+Math.random(), p:Math.random()*6.28 });
  if(T.leaves) for(let i=0;i<n;i++){ const b = airBits[i], y = ((b.y+tm*.05*b.v)%1)*(H-60), x = (((b.x*W+tm*26*b.v+Math.sin(tm*1.6+b.p)*26-camX*.6)%(W+40))+W+40)%(W+40)-20;
    ctx.save(); ctx.translate(x,y); ctx.rotate(tm*1.2+b.p); ctx.scale(1,.55+Math.abs(Math.sin(tm*2+b.p))*.5);
    stamp('leaf'+i%3, 0, 6, 16, 12, g => { g.translate(0,-6); g.fillStyle = ['#d9782c','#f0ae42','#b5482c'][i%3]; g.beginPath(); g.ellipse(0,0,6,4,0,0,7); g.fill(); }); ctx.restore(); }
  else if(windK>.05){ ctx.strokeStyle = `rgba(255,255,255,${.55*windK})`; ctx.lineWidth = 2; ctx.beginPath();
    for(let i=0;i<n;i++){ const b = airBits[i], x = (((b.x*W+windDir*shiftT*620*b.v)%(W+160))+W+160)%(W+160)-80, y = b.y*(H-90)+Math.sin(tm*2+b.p)*5, l = 34+b.v*30; ctx.moveTo(x,y); ctx.quadraticCurveTo(x+windDir*l*.5,y-5,x+windDir*l,y); } ctx.stroke(); }
}
function drawBackWeather(tm, dt){                         // между домами на горизонте и улицей
  if(T.gulls){ ctx.strokeStyle = '#f7fafb'; ctx.lineWidth = 2.5; ctx.beginPath(); for(let i=0;i<5;i++){ const x = (((i*263+tm*(26+i*5)-camX*.2)%(W+80))+W+80)%(W+80)-40, y = 70+i*24+Math.sin(tm+i)*10, f = 5+Math.sin(tm*6+i*2)*5; ctx.moveTo(x-13,y-f); ctx.quadraticCurveTo(x-5,y-4,x,y); ctx.quadraticCurveTo(x+5,y-4,x+13,y-f); } ctx.stroke(); }
  if(!T.storm || !rainActive || rainTransition<.5){ boltT = 0; return; }
  if(shiftT>=boltAt){ if(boltAt && shiftT-boltAt<1){ boltT = .45; boltX = W*(.15+Math.random()*.7); setTimeout(() => { if(running && !paused) tone(70,1.1,'sawtooth',.14,-38); }, 500); } boltAt = shiftT+5+Math.random()*6; }
  if(boltT<=0) return; boltT -= dt; const a = Math.max(0,boltT/.45);
  ctx.fillStyle = `rgba(225,228,255,${.26*a})`; ctx.fillRect(0,0,W,H); ctx.strokeStyle = `rgba(255,250,220,${a})`; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(boltX,0);
  for(let k=1;k<7;k++) ctx.lineTo(boltX+((k*47)%5-2)*17,k*44); ctx.stroke();
}

let snowFlakes=[], snowK=0, snowTarget=0, snowNextAt=0, snowEndAt=0, snowLast=0;
function drawSnow(){
  if(!T.snow) return;
  const now=performance.now()/1000, dt=Math.min(.1, now-(snowLast||now)); snowLast=now;
  if(!snowFlakes.length){
    for(let i=0;i<420;i++) snowFlakes.push({x:Math.random(), y:Math.random(), r:1+Math.random()*2.2, v:.5+Math.random()*.9, ph:Math.random()*6.28, a:.5+Math.random()*.45});
    snowNextAt=now+20+Math.random()*25;
  }
  const dev = devRain();
  if(dev>0){ snowTarget=1; snowEndAt=now; } else if(dev<0) snowTarget=0;
  else if(T.snow==='light'){ snowTarget=0; snowK=0; }   // light steady snow, no blizzard
  else if(snowTarget===0 && now>=snowNextAt){ snowTarget=1; snowEndAt=now+12+Math.random()*10; }
  else if(snowTarget===1 && now>=snowEndAt){ snowTarget=0; snowNextAt=now+30+Math.random()*40; }
  snowK += (snowTarget-snowK)*Math.min(1,dt*0.6);
  const n=T.snow==='light' ? (T.snowy ? 130 : 70) : Math.round(110+snowK*(lite ? 120 : 300)), wind=18+snowK*140, fall=45+snowK*150;
  ctx.save();
  if(snowK>0.02){ ctx.fillStyle=`rgba(225,236,248,${.2*snowK})`; ctx.fillRect(0,0,W,H); }
  ctx.fillStyle='#fff';
  for(let i=0;i<n;i++){
    const f=snowFlakes[i];
    f.y += fall*f.v*dt/H; f.x += (wind*f.v + Math.sin(now*1.3+f.ph)*14)*dt/W;
    if(f.y>1.02){ f.y=-.02; f.x=Math.random(); }
    if(f.x>1.02) f.x-=1.04; else if(f.x<-.02) f.x+=1.04;
    const sz=f.r*(1+snowK*.25); ctx.globalAlpha=f.a; ctx.fillRect(f.x*W, f.y*H, sz, sz);
  }
  ctx.restore();
}
function updateRain(dt){
  const dev = devRain(); if(!T.rain && !rainActive && !(dev>0 && !T.snow)) return;      // из меню разработчика дождь идёт и там, где его обычно нет
  if(dev>0 && rainTransitionDir===-1) rainTransitionDir = 1;
  if(rainTransitionDir===1){ rainTransition=Math.min(1,rainTransition+dt/RAIN_FADE); if(rainTransition>=1) rainTransitionDir=0; }
  if(!rainActive){
    if(dev>0 || !dev && shiftT>=rainNextAt){
      if(dev) rainNextAt = shiftT;
      rainActive=true; rainEndAt=rainNextAt+15+rnd()*25; rainTransition=0; rainTransitionDir=1;
            playMp3(Math.random()<0.5?rainMp3A:rainMp3B);
    }
    return;
  }
  if(dev ? dev<0 : shiftT>=rainEndAt && rainTransitionDir!==-1) rainTransitionDir=-1;
  if(rainTransitionDir===-1){ rainTransition=Math.max(0,rainTransition-dt/RAIN_FADE); if(rainTransition<=0){ rainActive=false; rainNextAt=rainEndAt+RAIN_FADE+(35+rnd()*70)*(T.rain||1); rainTransitionDir=0; return; } }
  
}
// The rain is a repeating picture moved by CSS on the GPU: it costs the game canvas nothing
const rainEase = () => { const k = Math.min(1, Math.max(0, rainTransition)); return k*k*(3-2*k); };      // плавно в начале и в конце
let rainShown = '';
function drawRain(){
  const k = Math.round(rainEase()*100)/100;
  const state = `${k}:${paused}`; if(state===rainShown) return; rainShown = state;
  const layer = gid('rainLayer'), drops = layer.firstElementChild;
  layer.style.display = k ? 'block' : 'none'; layer.style.opacity = k;
  drops.style.animationPlayState = paused ? 'paused' : 'running';
}
function paintRain(){                                      // рисунок дождя готовится до старта
  const drops = gid('rainLayer').firstElementChild;
  if(!drops.style.backgroundImage){
    const c=document.createElement('canvas'); c.width=128; c.height=800; const g=c.getContext('2d');   // 2x for sharpness
    g.strokeStyle='rgba(200,230,255,.75)'; g.lineWidth=2; g.beginPath();
    for(let i=0;i<22;i++){ const x=10+Math.random()*112, y=Math.random()*760, l=18+Math.random()*22; g.moveTo(x,y); g.lineTo(x-l*.16,y+l); }
    g.stroke(); drops.style.backgroundImage=`url(${c.toDataURL()})`;
  }
}
