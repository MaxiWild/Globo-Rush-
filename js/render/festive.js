"use strict";
// Гирлянды, шапки, Санта

const BULBS = document.createElement('canvas'); { BULBS.width = 128; BULBS.height = 32; const g = BULBS.getContext('2d'); ['#ff4d4d','#ffd54f','#4dd0ff','#7CFC90'].forEach((c,i) => { g.fillStyle = c; g.beginPath(); g.arc(i*32+16,16,12,0,7); g.fill(); }); }   // лампочки гирлянд
function garland(g,x1,x2,y1,y2=y1){
  const n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/14)), tick=Math.floor(performance.now()/450);
  g.strokeStyle='#1f4d2b'; g.lineWidth=2; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
  for(let i=0;i<=n;i++)g.drawImage(BULBS, (i+tick)%4*32, 0, 32, 32, x1+(x2-x1)*i/n-4, y1+(y2-y1)*i/n, 8, 8);
}
// Hat sized to the head: (x,y) is the middle of the brim, w its width; the tip hangs behind
let hatGrad = null;
function santaHat(x,y,w){
  ctx.save(); ctx.translate(x,y); ctx.rotate(-.1); ctx.scale(w/24,w/24);
  ctx.lineJoin='round'; ctx.strokeStyle='#2a1414'; ctx.lineWidth=1.6;
  if(!hatGrad){ hatGrad=ctx.createLinearGradient(0,-17,0,0); hatGrad.addColorStop(0,'#ef3b3b'); hatGrad.addColorStop(1,'#a81820'); }
  ctx.fillStyle=hatGrad; ctx.beginPath(); ctx.moveTo(-11,0); ctx.bezierCurveTo(-10,-13,3,-20,10,-2);
  ctx.lineTo(-7,-2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1,-15); ctx.bezierCurveTo(-9,-19,-18,-13,-18,-3); ctx.bezierCurveTo(-13,-9,-9,-10,-6,-8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-18,-2,4.2,0,7); ctx.fill(); ctx.stroke();
  rr(-13,-3,26,7,3.5); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Santa flies across the background every 25-40 s of a shift
let santaStart = 6, santaRang = false;
function drawSanta(){
  if(curMap!=='xmas') return;
  if(santaStart > shiftT+45){ santaStart = 6; santaRang = false; }   // new shift
  const age = shiftT - santaStart;
  if(age<0) return;
  if(age>7){ santaStart = shiftT+25+Math.random()*15; santaRang = false; return; }
  if(!santaRang && running && !paused){ santaRang = true; sfx.santa(); }
  const x=-160+(W+320)*age/7, y=78+Math.sin(age*3)*10;
  ctx.save(); ctx.translate(x,y);
  ctx.strokeStyle='#e8c46a'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(10,6); ctx.lineTo(95,4); ctx.stroke();
  for(const dx of [55,95]){ ctx.fillStyle='#8d5a34'; ctx.beginPath(); ctx.ellipse(dx,4,14,7,0,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(dx+15,-4,5,0,7); ctx.fill(); ctx.fillRect(dx-9,8,3,11); ctx.fillRect(dx+7,8,3,11); }
  ctx.fillStyle='#b3202a'; ctx.fillRect(-32,0,44,16); ctx.fillStyle='#e8c46a'; ctx.fillRect(-38,18,56,3);
  ctx.fillStyle='#d62828'; ctx.beginPath(); ctx.arc(-6,-4,11,0,7); ctx.fill();
  ctx.fillStyle='#ffd9b8'; ctx.beginPath(); ctx.arc(-4,-18,7,0,7); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-2,-13,6,0,7); ctx.fill();
  santaHat(-4,-22,16);
  ctx.restore();
}
