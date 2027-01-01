"use strict";
// Простые фигуры и кэш рисунков улицы

/* Предметы улицы рисуются один раз в маленькие картинки, в кадре они только копируются */
const INK = '#221a22', shopSprites = new Map();
function stamp(key, x, y, w, h, paint){                                  // x = середина, y = земля
  let c = shopSprites.get(key);
  if(!c){
    const k = Math.min(3, curDpr||1); c = document.createElement('canvas'); c.width = Math.ceil(w*k); c.height = Math.ceil((h+8)*k);
    const g = c.getContext('2d'); g.scale(k,k); g.translate(w/2,h); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5;
    paint(g); shopSprites.set(key,c);
  }
  ctx.drawImage(c, x-w/2, y-h, w, h+8);
}
const box = (g,x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h); g.strokeRect(x,y,w,h); };
const shape = (g,p,c) => { g.beginPath(); p.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
const disc = (g,x,y,r,c,line=true) => { g.beginPath(); g.arc(x,y,r,0,7); g.fillStyle = c; g.fill(); if(line) g.stroke(); };
function bricks(g,x,y,w,h){ g.fillStyle = 'rgba(70,20,16,.28)'; for(let r=0;r*9<h;r++) for(let k=(r%2)*9;k<w-6;k+=18) if((k*7+r*13)%5<3) g.fillRect(x+k+2,y+r*9+3,12,1.6); }
function awning(g,x,y,w,h,n,c){                                          // полосатый навес с круглыми фестонами
  const s = w/n;
  for(let i=0;i<n;i++){ g.beginPath(); g.moveTo(x+4+i*(w-8)/n,y); g.lineTo(x+4+(i+1)*(w-8)/n,y); g.lineTo(x+(i+1)*s,y+h); g.arc(x+(i+.5)*s,y+h,s/2,0,Math.PI); g.closePath(); g.fillStyle = i%2 ? '#fff6e6' : c; g.fill(); g.lineWidth = 1.6; g.stroke(); }
  g.lineWidth = 2.5;
}
function pane(g,x,y,w,h,lit){ box(g,x,y,w,h,lit ? '#ffe39a' : '#a9d8ee'); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x+3,y+h-4); g.lineTo(x+w*.55,y+3); g.lineTo(x+w*.8,y+3); g.lineTo(x+w*.25,y+h-4); g.fill(); if(lit) lightUp(x,y,w,h); }
const snowCap = (g,x,y,w) => { g.beginPath(); g.moveTo(x,y+3); g.quadraticCurveTo(x+w*.1,y-9,x+w*.35,y-6); g.quadraticCurveTo(x+w*.6,y-12,x+w*.8,y-6); g.quadraticCurveTo(x+w,y-7,x+w,y+3); g.closePath(); g.fillStyle = '#f6f9fc'; g.fill(); g.lineWidth = 1.5; g.stroke(); g.lineWidth = 2.5; };
const lit = () => !!T.lit;
