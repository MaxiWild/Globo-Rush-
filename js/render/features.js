"use strict";
// Фишки городов: голуби, гномы, козлики, рогалики, трамвай

let windK = 0, windDir = 1, windOn = false, windAt = 6, flocks = [], gnomesLeft = [], hotT = 0, rollAt = [], butts = 0, boltT = 0, boltAt = 0, boltX = 0;
const springAt = x => (T.springs||[]).some(s => Math.abs(x-s)<55);
function resetFeatures(){ hotT = 0; butts = 0; rollAt = (T.rolls||[]).map(() => 0); windK = 0; windOn = false; windAt = 5; windDir = 1; flocks = (T.pigeons||[]).map(() => ({ up:-1, hit:false })); boltT = 0; boltAt = 0; gnomesLeft = T.gnomes ? T.gnomes.map((_,i) => i) : []; }
function updateFeatures(dt, onStreet){
  if(T.wind){                                            // порыв за порывом, в воздухе сносит сильнее
    if(shiftT>=windAt){ windOn = !windOn; windAt += (windOn ? 4+rnd()*2 : 6+rnd()*6); if(windOn) windDir = rnd()<.5 ? -1 : 1; }
    windK += ((windOn ? 1 : 0)-windK)*Math.min(1, dt*2);
    if(hardy()); else if(!P.onGround) P.vx += windDir*windK*240*dt; else if(Math.abs(P.vx)>20) P.vx += windDir*windK*110*dt;
  }
  if(T.belts && onStreet) for(const [x,w,v] of T.belts) if(P.x>x && P.x<x+w) P.x += v*dt;
  if(T.pigeons) T.pigeons.forEach(([x],i) => {             // стая взлетает перед колёсами; въехал на скорости по земле: притормозил, перепрыгнул: едешь дальше
    const f = flocks[i], d = Math.abs(P.x-x), v = Math.abs(P.vx); if(!f) return;
    if(f.up<0){ if(d<125 && P.y>GROUND_Y-90 && v>40){ f.up = 0; f.dir = Math.sign(P.vx)||1; f.hit = false; for(let k=0;k<4;k++) setTimeout(() => tone(620+k*90,.05,'triangle',.05), k*55); } return; }
    f.up += dt;
    if(!f.hit && f.up<.7 && d<40 && onStreet && v>170){ f.hit = true; P.vx *= FLOCK_SLOW; vibrate(25,.3); for(let k=0;k<6;k++) spawnParticle(P.x+P.facing*30, P.y-40, '#e8ecf2', 120); }
    if(f.up>8 && d>700) f.up = -1;                          // вернулись, пока игрок далеко
  });
  if(hotT>0){ hotT = Math.max(0, hotT-dt); if(onStreet && Math.abs(P.vx)>60 && driftList().some(x => Math.abs(P.x-x)<30)) spawnParticle(P.x, P.y-6, '#f6f9fc', 160); }
  if(T.rolls) T.rolls.forEach(([x,dy],i) => {                // горячий рогаль: HOT_TIME секунд лёд и сугробы не мешают
    if(shiftT<rollAt[i] || Math.abs(P.x-x)>42 || Math.abs(P.y-(GROUND_Y-dy))>50) return;
    rollAt[i] = shiftT+ROLL_BACK; hotT = HOT_TIME; [660,880,1100].forEach((f,k) => setTimeout(() => tone(f,.1,'triangle',.12), k*70)); vibrate(25,.3);
    popups.push({ x, y:P.y-130, txt:ROLL_TX[saveData.settings.lang]||ROLL_TX.en, t:1.6, c:'#ffd54f' });
  });
  if(T.hall){ const n = goatHits(); if(n>butts && Math.abs(P.x-T.hall)<520) tone(190,.07,'square',.05,-60); butts = n; }
  if(T.gnomes){
    for(const i of gnomesLeft){ const gn = T.gnomes?.[i]; if(!gn) continue; const [x,dy] = gn; if(Math.abs(P.x-x)>42 || Math.abs(P.y-(GROUND_Y-dy))>50) continue;
      gnomesLeft = gnomesLeft.filter(k => k!==i); earningsPLN = +(earningsPLN+2).toFixed(2); [880,1175].forEach((f,k) => setTimeout(() => tone(f,.1,'triangle',.12), k*70));
      popups.push({ x, y:P.y-130, txt:'+2.00 '+CUR, t:1.4, c:'#ffd54f' }); break; }
    if(!gnomesLeft.length) gnomesLeft = T.gnomes.map((_,i) => i).filter(i => Math.abs(T.gnomes[i][0]-P.x)>900);       // собраны все: появляются новые, но не под колёсами
  }
}
// Козлики на ратуше: каждые GOAT_EVERY секунд выходят над часами и бодаются 12 раз, как настоящие в полдень
const HOT_TIME = 8, ROLL_BACK = 25, GOAT_EVERY = 18, GOAT_HIT = .6;
const ROLL_TX = { ru:'Горячий рогаль! Лёд не страшен', uk:'Гарячий рогаль! Лід не страшний', pl:'Gorący rogal! Lód niestraszny', en:'Hot croissant! Ice is no problem' };
const goatT = () => shiftT%GOAT_EVERY-3;                   // меньше 0: ещё внутри, 0..1 выходят, затем удары
const goatHits = () => Math.max(0, Math.min(12, Math.floor((goatT()-1)/GOAT_HIT+.5)));
function goat(g){                                         // смотрит вправо, копыта на y = 0
  g.lineWidth = 1.6; for(const x of [-8,-4,4,7]) box(g,x,-7,2.6,7,'#e9e4da');
  shape(g,[[-11,-15],[6,-16],[10,-12],[8,-6],[-10,-6]],'#ffffff'); shape(g,[[-11,-15],[-15,-18],[-12,-11]],'#ffffff');
  shape(g,[[5,-14],[9,-22],[16,-19],[17,-14],[12,-12],[9,-9]],'#ffffff'); g.lineWidth = 2; g.strokeStyle = '#8a5a2c'; g.beginPath(); g.moveTo(10,-21); g.quadraticCurveTo(7,-29,1,-27); g.stroke(); g.strokeStyle = INK; disc(g,12,-18,1,INK,false);
}
function croissant(g){
  g.beginPath(); g.moveTo(-19,-4); g.quadraticCurveTo(-17,-27,0,-27); g.quadraticCurveTo(17,-27,19,-4); g.quadraticCurveTo(12,-3,9,-9); g.quadraticCurveTo(0,-16,-9,-9); g.quadraticCurveTo(-12,-3,-19,-4); g.closePath(); g.fillStyle = '#d98a35'; g.fill(); g.stroke();
  g.lineWidth = 1.6; g.beginPath(); for(const [a,b,c,d] of [[-8,-25,-6,-13],[8,-25,6,-13],[-16,-16,-10,-9],[16,-16,10,-9]]){ g.moveTo(a,b); g.lineTo(c,d); } g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#fffaf0'; g.beginPath(); g.moveTo(-12,-18); g.quadraticCurveTo(0,-26,12,-18); g.stroke(); g.strokeStyle = INK; for(const [x,y] of [[-8,-21],[-1,-23],[6,-21],[10,-18]]) disc(g,x,y,1.3,'#8a5a2c',false);
}
// Познанская ратуша: лоджии, аттик с башенками, часы и башня
function paintHall(g){
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-122,-3,244,6);
  box(g,-30,-318,60,130,'#efe6d6'); box(g,-34,-322,68,8,'#c9a878'); for(const x of [-20,8]) pane(g,x,-306,12,26,true);                     // башня за аттиком
  shape(g,[[-32,-322],[-22,-346],[22,-346],[32,-322]],'#5f9a86'); box(g,-11,-362,22,16,'#efe6d6'); shape(g,[[-14,-362],[0,-392],[14,-362]],'#5f9a86'); disc(g,0,-394,3,'#ffd54f');
  shape(g,[[-26,-331],[-20,-346],[20,-346],[26,-331],[10,-335],[0,-331],[-12,-336]],'#f6f9fc');
  box(g,-110,-168,220,168,'#ecd2a8'); g.fillStyle = 'rgba(120,60,30,.16)'; g.fillRect(92,-167,17,166);
  const arches = (y,h,n,top) => { const w = 204/n; for(let i=0;i<n;i++){ const x = -102+i*w+w*.17, a = w*.66; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-h+a/2); g.arc(x+a/2,y-h+a/2,a/2,Math.PI,0); g.lineTo(x+a,y); g.closePath(); g.fillStyle = top; g.fill(); g.lineWidth = 2; g.stroke(); if(top==='#ffdf94') lightUp(x+1,y-h+a*.35,a-2,h-a*.35); } g.lineWidth = 2.5; };
  arches(0,50,5,'#5a3a34'); arches(-64,42,5,'#ffdf94'); arches(-116,34,10,'#ffdf94');
  for(const y of [-62,-114]){ box(g,-113,y,226,7,'#c0694f'); g.fillStyle = '#fff6e6'; for(let x=-104;x<108;x+=13) g.fillRect(x,y+2,6,3); }
  for(let i=1;i<5;i++) box(g,-104.5+i*41.6,-50,5,50,'#d9b888');
  g.fillStyle = '#5a3a34'; g.fillRect(-9,-34,18,33);
  box(g,-114,-204,228,37,'#c0694f'); for(let i=0;i<9;i++) if(i!==4){ const x = -98+i*24.5; box(g,x-8,-198,16,25,['#5f8fc9','#efb845','#4fa08a'][i%3]); disc(g,x,-190,3.6,'#ffd9b8',false); shape(g,[[x-5,-174],[x-3,-186],[x+3,-186],[x+5,-174]],'#fff6e6'); }       // короли на аттике
  for(let x=-104;x<108;x+=16) if(Math.abs(x+5)>34 && Math.abs(x+5)<82) shape(g,[[x,-204],[x+5,-218],[x+10,-204]],'#ecd2a8');
  for(const x of [-97,97]){ box(g,x-13,-236,26,34,'#ecd2a8'); pane(g,x-5,-228,10,16,true); shape(g,[[x-16,-236],[x,-264],[x+16,-236]],'#5f9a86'); shape(g,[[x-8,-250],[x,-264],[x+8,-250],[x,-254]],'#f6f9fc'); }
  box(g,-27,-272,54,104,'#ecd2a8'); disc(g,0,-192,15,'#fffaf0'); disc(g,0,-192,11,'#23355c'); g.strokeStyle = '#ffd54f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0,-201); g.lineTo(0,-192); g.lineTo(0,-199); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;      // на часах полдень
  box(g,-22,-258,44,38,'#4a2f2a'); box(g,-40,-220,80,6,'#c9a878'); shape(g,[[-31,-272],[0,-300],[31,-272]],'#5f9a86'); shape(g,[[-15,-286],[0,-300],[15,-286],[5,-289],[-4,-285]],'#f6f9fc');
  snowCap(g,-114,-204,78); snowCap(g,36,-204,78);
}
function drawHall(){
  const x = T.hall, y = GROUND_Y; if(x<camX-140 || x>camX+W+140) return;
  stamp('hall', x, y, 256, 402, g => paintNight(g, paintHall));
  const a = goatT(), end = 1+12*GOAT_HIT; if(a<0 || a>end+1) return;
  const out = Math.min(1, a, end+1-a), beat = a>1 && a<end ? Math.pow(Math.abs(Math.cos(Math.PI*(a-1)/GOAT_HIT)),3) : 0;      // удар каждые GOAT_HIT
  for(const d of [-1,1]) { ctx.save(); ctx.translate(x+d*(8+out*(22-beat*5)), y-220); ctx.scale(-d*1.3,1.3); stamp('goat', 0, 0, 42, 34, goat); ctx.restore(); }
}
// Голубь смотрит вправо, wing: 0 сложено, 1 вверх, -1 вниз
function pigeon(g, wing){
  shape(g,[[-9,-9],[-21,-7],[-20,-12],[-8,-14]],'#7f8ca0');
  g.beginPath(); g.ellipse(0,-11,11,7,-.15,0,7); g.fillStyle = '#b4bfce'; g.fill(); g.stroke();
  if(!wing){ g.strokeStyle = '#e08a6a'; g.beginPath(); g.moveTo(-2,-4); g.lineTo(-2,0); g.moveTo(3,-4); g.lineTo(3,0); g.stroke(); g.strokeStyle = INK; }
  shape(g,[[6,-9],[8,-20],[14,-20],[12,-8]],'#5fb09f'); disc(g,12,-21,4.6,'#93a0b3'); shape(g,[[16,-22],[21,-20],[16,-19]],'#f0b04a'); disc(g,13,-22,1.2,'#ff8a2e',false);
  if(wing) shape(g,wing>0 ? [[-6,-13],[-14,-32],[-2,-30],[6,-14]] : [[-6,-11],[-15,4],[-3,3],[6,-10]],'#dfe6ee'); else shape(g,[[-13,-9],[-4,-16],[5,-13],[1,-7]],'#8f9bb0');
}
function gnome(g){ box(g,-9,-20,18,18,'#3f6fb0'); disc(g,0,-24,8,'#ffd9b8'); shape(g,[[-9,-22],[9,-22],[0,-6]],'#ffffff'); shape(g,[[-11,-28],[11,-28],[3,-52]],'#e0392f'); g.fillStyle = INK; g.fillRect(-9,-3,8,4); g.fillRect(1,-3,8,4); }
// гноми малюються окремо, щоб бути перед будинками
function drawGnomes(tm){
  for(const i of gnomesLeft){ const gn = T.gnomes?.[i]; if(!gn) continue; const [x,dy] = gn; if(x<camX-40 || x>camX+W+40) continue; const b = Math.abs(Math.sin(tm*3+i))*4; stamp('glowG', x, GROUND_Y-dy+4, 64, 60, g => { g.fillStyle = 'rgba(255,220,110,.28)'; g.beginPath(); g.arc(0,-30,30,0,7); g.fill(); }); stamp('gnome', x, GROUND_Y-dy-b, 40, 60, gnome); }
}
function drawFeatures(tm){
  const y = GROUND_Y, seen = (x,r) => x>camX-r && x<camX+W+r;
  for(const [x,w,v] of T.belts||[]){
    if(!seen(x+w/2,w)) continue;
    ctx.fillStyle = '#26262c'; ctx.fillRect(x,y-3,w,11); ctx.fillStyle = v>0 ? '#7CFC90' : '#ff8a5c';
    const off = ((shiftT*v)%34+34)%34; ctx.beginPath();
    for(let k=off;k<w-14;k+=34){ const a = x+k+(v>0?0:12), b = x+k+(v>0?12:0); ctx.moveTo(a,y-2); ctx.lineTo(b,y+2.5); ctx.lineTo(a,y+7); } ctx.fill();
    ctx.fillStyle = '#8f8790'; for(const e of [x,x+w]){ ctx.beginPath(); ctx.arc(e,y+3,7,0,7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  }
  for(const x of T.springs||[]) if(seen(x,80)) stamp('spring', x, y, 130, 40, g => {
    shape(g,[[-56,0],[-50,-12],[50,-12],[56,0]],'#8a5a3a'); g.lineWidth = 3; g.strokeStyle = '#cfd6de'; for(const a of [-28,0,28]){ g.beginPath(); g.moveTo(a-7,-12); g.lineTo(a+7,-15); g.lineTo(a-7,-18); g.lineTo(a+7,-21); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 2.5; box(g,-52,-28,104,7,'#e0392f'); g.fillStyle = '#fff'; for(const a of [-34,-6,22]){ g.beginPath(); g.moveTo(a,-22); g.lineTo(a+6,-27); g.lineTo(a+12,-22); g.fill(); } });
  (T.pigeons||[]).forEach(([x,n],i) => {
    if(!seen(x,900)) return; const up = flocks[i] ? flocks[i].up : -1; if(up>3) return;
    for(let k=0;k<n;k++){
      const flip = up<0 ? k%2 : flocks[i].dir<0, px = x+(k-(n-1)/2)*36;
      let bx = px, by = y, wing = 0;
      if(up>=0){ const a = Math.max(0,up-k*.05); bx += (flip?-1:1)*(330+k*45)*a; by -= (190+k*30)*a+60*a*a; wing = Math.floor(up*14+k)%2 ? 1 : -1; }
      else if(Math.sin(tm*2.2+k*2.4+i)>.72) by += 1.5+Math.sin(tm*16)*1.5;       // клюёт
      ctx.save(); ctx.translate(bx,by); if(flip) ctx.scale(-1,1); stamp('pigeon'+wing, 0, wing ? 14 : 0, 70, 70, g => { if(wing) g.translate(0,-14); g.scale(1.25,1.25); g.lineWidth = 1.8; pigeon(g, wing); }); ctx.restore();
    }
  });
  (T.rolls||[]).forEach(([x,dy],i) => { if(shiftT<rollAt[i] || !seen(x,40)) return; const b = Math.abs(Math.sin(tm*3+i))*4; stamp('glowR', x, y-dy, 60, 60, g => { g.fillStyle = 'rgba(255,205,110,.35)'; g.beginPath(); g.arc(0,-30,28,0,7); g.fill(); });
    stamp('roll', x, y-dy-12-b, 48, 36, croissant); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); for(const k of [-7,7]){ const q = Math.sin(tm*4+k)*3; ctx.moveTo(x+k,y-dy-46); ctx.quadraticCurveTo(x+k+q,y-dy-53,x+k,y-dy-60); } ctx.stroke(); });
}
// Трамвай, гондола и ящик вместо обычной подвижной платформы
function drawMover(s, tm){
  if(T.tram){
    const h = GROUND_Y-s.y, m = MOVER_SPEC;
    ctx.fillStyle = T.night ? '#62667a' : '#c9ccd6'; const a = Math.max(camX-20, m.baseX-m.range), b = Math.min(camX+W+20, m.baseX+m.range+s.w); if(b>a) ctx.fillRect(a, GROUND_Y+3, b-a, 3);  // [tram-rail]
    stamp('tram', s.x+s.w/2, GROUND_Y, s.w+16, h+8, g => paintNight(g, g => {
      const w = s.w, t = -h; box(g,-w/2,t,w,h-10,'#d8342c'); box(g,-w/2,t,w,10,'#f4ead0'); g.fillStyle = '#ffc629'; g.fillRect(-w/2+2,-36,w-4,10);
      for(let k=0;k<5;k++) pane(g,-w/2+12+k*45,t+18,34,26,true); g.fillStyle = '#fff6d0'; for(const x of [-w/2+5,w/2-11]) g.fillRect(x,-24,6,7);
      for(const x of [-78,-46,46,78]) disc(g,x,-9,9,'#3a3d48'); }));
    return true;
  }
  if(!T.mover) return false;
  if(s.x+s.w<camX-20 || s.x>camX+W+20) return true;
  const c = s.x+s.w/2; ctx.strokeStyle = 'rgba(40,40,52,.8)'; ctx.lineWidth = 3; ctx.beginPath();
  if(T.mover==='gondola'){ ctx.moveTo(c,s.y); ctx.lineTo(c,-camY); } else { ctx.moveTo(s.x+10,s.y); ctx.lineTo(c,s.y-90); ctx.lineTo(s.x+s.w-10,s.y); ctx.moveTo(c,s.y-90); ctx.lineTo(c,-camY); } ctx.stroke();
  stamp('mover'+T.mover, c, s.y+56, s.w+16, 64, g => paintNight(g, g => { const w = s.w;
    if(T.mover==='gondola'){ shape(g,[[-w/2,-56],[w/2,-56],[w/2-10,-4],[-w/2+10,-4]],'#e0392f'); for(const x of [-42,-14,14]) pane(g,x,-46,26,22,true); box(g,-w/2-3,-58,w+6,7,'#f6f9fc'); }
    else { box(g,-w/2,-56,w,52,'#3f7fa8'); g.lineWidth = 2; for(let x=-w/2+12;x<w/2;x+=14){ g.beginPath(); g.moveTo(x,-52); g.lineTo(x,-8); g.stroke(); } g.fillStyle = '#ffc629'; g.fillRect(-w/2+1,-54,w-2,5); } }));
  return true;
}
