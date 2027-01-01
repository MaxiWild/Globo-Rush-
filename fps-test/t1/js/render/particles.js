"use strict";
// Частицы и всплывающие надписи

function spawnParticle(x,y,c,spd,ex=false){ particles.push({x,y,vx:(Math.random()-0.5)*spd,vy:-Math.random()*spd*0.7-(ex?25:10),life:0.5+Math.random()*0.4,maxLife:0.9,color:c,r:ex?4+Math.random()*4:2+Math.random()*3,exhaust:ex}); }
// Клубы из-под колёс при приземлении: чем быстрее падал, тем больше, расходятся в обе стороны вдоль земли
function landPuff(x, y, v, vx=0){
  const k = Math.min(1, v/750), n = Math.round((lite ? 6 : 10)+k*(lite ? 4 : 8));
  for(let i=0;i<n;i++){
    const side = i%2 ? 1 : -1, life = .45+Math.random()*.35+k*.2;
    particles.push({ x:x+side*(14+Math.random()*30), y:y-3-Math.random()*5, vx:vx*.6+side*(30+Math.random()*130)*(.5+k*.5), vy:-Math.random()*26, life, maxLife:life*1.25, color:T.snow ? '#f7fafd' : i%3 ? '#e9e4da' : '#c9c0b2', r:4+Math.random()*5+k*4, exhaust:true, drag:3 });
  }
}
function updateParticles(dt){
  for(let i=particles.length-1;i>=0;i--){ const p=particles[i]; p.life-=dt; if(p.drag) p.vx -= p.vx*Math.min(1, p.drag*dt); p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.exhaust){ p.vy-=30*dt; p.r+=6*dt; } else p.vy+=300*dt; if(p.life<=0) particles.splice(i,1); }
  for(let i=popups.length-1;i>=0;i--){ const t=popups[i]; t.t-=dt; if(!t.still) t.y-=40*dt; if(t.t<=0) popups.splice(i,1); }
}

function drawParticles(){ for(const p of particles){ ctx.globalAlpha=Math.max(0,p.life/p.maxLife); ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill(); } ctx.globalAlpha=1; }
function drawPopups(){ ctx.textAlign='center'; ctx.font='bold 17px Arial'; ctx.lineWidth=4; ctx.strokeStyle='rgba(0,0,0,.55)'; ctx.lineJoin='round'; for(const p of popups){ p.t0??=p.t; const age=p.t0-p.t, y=p.y+16*(1-Math.min(1,age/.25))**3; ctx.globalAlpha=Math.max(0,Math.min(1,p.t/.6,.15+age/.12)); ctx.strokeText(p.txt,p.x,y); ctx.fillStyle=p.c; ctx.fillText(p.txt,p.x,y); } ctx.globalAlpha=1; }
