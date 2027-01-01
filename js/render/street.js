"use strict";
// Рестораны, дома, предметы улицы

const shopSign = g => { box(g,-46,-146,92,28,'#ffc629'); g.fillStyle = '#181a20'; g.font = '900 18px Arial'; g.textAlign = 'center'; g.fillText('GLOBO',0,-125); };      // ночью светится
function paintShop(g, wn){
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-80,-3,160,6);
  box(g,-70,-150,140,150,T.wall||'#c0563b'); bricks(g,-70,-150,140,150);
  g.fillStyle = 'rgba(40,10,20,.2)'; g.fillRect(54,-149,15,148);
  box(g,-77,-162,154,14,T.trim||'#8a3a27'); if(wn) snowCap(g,-79,-162,158);
  shopSign(g);
  pane(g,-60,-74,36,42,lit()); pane(g,24,-74,36,42,lit());
  box(g,-62,-30,40,9,'#7a4a30'); box(g,22,-30,40,9,'#7a4a30');
  for(const x of [-55,-42,-29,29,42,55]) disc(g,x,-33,5,wn ? '#eef4f8' : '#6fae4e');
  box(g,-17,-72,34,72,'#5a3324'); pane(g,-11,-64,22,26,lit()); disc(g,11,-30,2.2,'#ffd54f',false);
  awning(g,-74,-112,148,18,8,'#ffc629'); if(wn) snowCap(g,-72,-112,144);
}
function paintHouse(g, col, wn){
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-46,-3,92,6);
  if(T.house==='arcade'){                                 // домик будника со Старого рынка: аркада внизу, снег на крыше
    box(g,-38,-92,76,92,col); g.fillStyle = 'rgba(30,10,30,.16)'; g.fillRect(27,-91,10,90); shape(g,[[-44,-90],[-30,-118],[30,-118],[44,-90]],'#8a4636');
    g.beginPath(); g.moveTo(-46,-89); g.lineTo(-31,-122); g.lineTo(31,-122); g.lineTo(46,-89); g.quadraticCurveTo(36,-98,24,-95); g.quadraticCurveTo(8,-104,-6,-96); g.quadraticCurveTo(-24,-103,-46,-89); g.closePath(); g.fillStyle = '#f6f9fc'; g.fill(); g.lineWidth = 1.5; g.stroke(); g.lineWidth = 2.5;
    for(const x of [-31,-8,15]) pane(g,x,-82,16,22,true); g.fillStyle = '#fff6e6'; g.fillRect(-37,-55,74,4);
    for(const x of [-34,-10,14]){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,-32); g.arc(x+10,-32,10,Math.PI,0); g.lineTo(x+20,0); g.closePath(); g.fillStyle = '#4a3040'; g.fill(); g.stroke(); }
    box(g,-7,-32,14,32,'#8a5636'); disc(g,3,-15,1.8,'#ffd54f',false); box(g,-15,-4,30,5,'#aebccb'); return;
  }
  if(T.house==='gable'){                                  // узкий портовый дом со ступенчатым фронтоном
    shape(g,[[-36,0],[-36,-88],[-26,-88],[-26,-100],[-16,-100],[-16,-111],[-7,-111],[-7,-121],[7,-121],[7,-111],[16,-111],[16,-100],[26,-100],[26,-88],[36,-88],[36,0]],col);
    g.fillStyle = '#fff6e6'; g.fillRect(-34,-87,68,3); g.fillRect(-34,-50,68,3);
    disc(g,0,-104,5,'#ffe39a'); for(const x of [-28,-8,12]) pane(g,x,-80,16,24,true); pane(g,-29,-42,17,24,true); pane(g,12,-42,17,24,true); box(g,-10,-44,20,44,'#4a3226'); disc(g,6,-20,2,'#ffd54f',false); box(g,-15,-4,30,5,'#8f8790'); return;
  }
  if(T.house==='hut'){                                    // гуральская хата: брёвна и крутая крыша
    box(g,-42,-56,84,56,col); g.strokeStyle = 'rgba(40,20,10,.45)'; g.lineWidth = 2; for(let y=-46;y<0;y+=10){ g.beginPath(); g.moveTo(-41,y); g.lineTo(41,y); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 2.5;
    shape(g,[[-56,-50],[0,-122],[56,-50]],'#5a3a26'); shape(g,[[-26,-54],[0,-92],[26,-54]],col); pane(g,-9,-76,18,18,true);
    g.beginPath(); g.moveTo(-59,-47); g.lineTo(0,-125); g.lineTo(59,-47); g.lineTo(46,-52); g.lineTo(0,-108); g.lineTo(-46,-52); g.closePath(); g.fillStyle = '#f6f9fc'; g.fill(); g.lineWidth = 1.5; g.stroke(); g.lineWidth = 2.5;
    pane(g,-35,-42,18,20,true); pane(g,17,-42,18,20,true); box(g,-11,-42,22,42,'#4a2c1c'); disc(g,6,-20,2,'#ffd54f',false); box(g,-16,-4,32,5,'#8f8790'); return;
  }
  box(g,20,-114,12,24,'#8a5a48');
  box(g,-40,-84,80,84,col); g.fillStyle = 'rgba(30,10,30,.16)'; g.fillRect(27,-83,12,82);
  shape(g,[[-50,-82],[0,-114],[50,-82]],'#4a4458'); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-38,-85); g.lineTo(0,-109); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5;
  if(wn){ g.beginPath(); g.moveTo(-53,-81); g.lineTo(0,-118); g.lineTo(53,-81); g.lineTo(40,-82); g.quadraticCurveTo(20,-88,0,-101); g.quadraticCurveTo(-20,-88,-40,-82); g.closePath(); g.fillStyle = '#f6f9fc'; g.fill(); g.lineWidth = 1.5; g.stroke(); g.lineWidth = 2.5; }
  pane(g,-34,-75,20,20,lit()); pane(g,14,-75,20,20,lit());
  box(g,-12,-47,24,47,'#6b3f2a'); box(g,-7,-41,14,14,lit() ? '#ffe39a' : '#a9d8ee'); disc(g,7,-20,2,'#ffd54f',false); if(lit()) lightUp(-7,-41,14,14);
  box(g,-16,-4,32,5,'#8f8790');
  for(const x of [-31,-23,24,32]) disc(g,x,-5,6,wn ? '#eef4f8' : '#6fae4e');
}
const DECOR = {
  lamp: [150,210,(g,wn) => {
    if(lit()){ const l=g.createRadialGradient(20,-146,4,20,-146,54); l.addColorStop(0,'rgba(255,226,140,.75)'); l.addColorStop(1,'rgba(255,226,140,0)'); g.fillStyle=l; g.fillRect(-40,-202,116,112); }
    g.lineWidth=7; g.beginPath(); g.moveTo(-8,0); g.lineTo(-8,-140); g.quadraticCurveTo(-8,-158,12,-156); g.stroke(); g.strokeStyle='#5b6472'; g.lineWidth=3; g.stroke(); g.strokeStyle=INK; g.lineWidth=2.5;
    box(g,-13,-16,10,16,'#5b6472'); shape(g,[[8,-160],[32,-156],[34,-149],[6,-150]],'#5b6472'); box(g,11,-150,18,5,'#ffe9a8'); if(wn) snowCap(g,6,-159,28); }],
  tree: [110,150,(g,wn) => {
    box(g,-6,-58,12,58,'#7a4f33');
    if(curMap==='xmas'){ for(const [y,w] of [[-30,42],[-62,34],[-92,25]]) shape(g,[[-w,y],[0,y-44],[w,y]],'#2f7a4d'); ['#ff4d4d','#ffd54f','#4dd0ff','#ff9f43','#ffd54f','#ff4d4d','#4dd0ff'].forEach((c,i) => disc(g,[-26,4,24,-14,16,-8,8][i],[-36,-42,-35,-68,-66,-98,-108][i],3.4,c)); disc(g,0,-136,5,'#ffd54f'); return; }
    if(wn){ g.lineWidth=6; for(const [x,y] of [[-30,-104],[28,-110],[-14,-126],[14,-96]]){ g.beginPath(); g.moveTo(0,-54); g.lineTo(x,y); g.stroke(); } g.strokeStyle='#7a4f33'; g.lineWidth=3; for(const [x,y] of [[-30,-104],[28,-110],[-14,-126],[14,-96]]){ g.beginPath(); g.moveTo(0,-54); g.lineTo(x,y); g.stroke(); } g.strokeStyle=INK; g.lineWidth=2; for(const [x,y,r] of [[-30,-106,9],[28,-112,10],[-14,-128,8],[14,-98,8],[0,-62,8]]) disc(g,x,y,r,'#f6f9fc'); return; }
    const p=[[-24,-74,20],[24,-76,20],[-14,-100,22],[16,-104,20],[0,-82,26],[0,-120,17]]; for(const [x,y,r] of p) disc(g,x,y,r+1.5,INK,false); for(const [x,y,r] of p) disc(g,x,y,r-1,T.leaf ? T.leaf[0] : '#5f9e46',false); for(const [x,y,r] of p) disc(g,x-r*.25,y-r*.3,r*.55,T.leaf ? T.leaf[1] : '#7dbb5a',false); }],
  hydrant: [40,44,(g,wn) => { box(g,-8,-26,16,26,'#d8402f'); box(g,-12,-20,24,7,'#ea5745'); box(g,-10,-4,20,5,'#a82d20'); g.beginPath(); g.arc(0,-26,9,Math.PI,0); g.closePath(); g.fillStyle='#ea5745'; g.fill(); g.stroke(); if(wn) snowCap(g,-10,-33,20); }],
  bench: [80,50,(g,wn) => { for(const x of [-26,22]) box(g,x,-16,5,16,'#4c5563'); box(g,-34,-20,68,6,'#b9743f'); box(g,-34,-32,68,5,'#c98a4d'); box(g,-34,-40,68,5,'#c98a4d'); if(wn) snowCap(g,-34,-40,68); }],
  bush: [80,46,(g,wn) => { for(const [x,r] of [[-20,12],[0,16],[20,12]]) disc(g,x,-22,r,wn ? '#e8f0f6' : '#6fae4e'); box(g,-34,-16,68,16,'#9a5b3c'); g.fillStyle='rgba(255,255,255,.2)'; g.fillRect(-32,-14,64,3); }],
  bin: [40,48,(g,wn) => { shape(g,[[-11,-28],[11,-28],[9,0],[-9,0]],'#3f8f6d'); box(g,-13,-33,26,6,'#56ab86'); if(wn) snowCap(g,-13,-33,26); }],
  // Рождество: снеговик, подарки, ярмарочный домик
  snowman: [70,100,g => { disc(g,0,-17,18,'#f6f9fc'); disc(g,0,-44,13,'#f6f9fc'); disc(g,0,-65,10,'#f6f9fc'); g.lineWidth=2; g.beginPath(); g.moveTo(-12,-46); g.lineTo(-28,-58); g.moveTo(12,-46); g.lineTo(28,-56); g.stroke(); g.lineWidth=2.5;
    box(g,-11,-58,22,5,'#d8342c'); box(g,4,-55,6,14,'#d8342c'); shape(g,[[1,-66],[14,-63],[1,-62]],'#ff9f43'); for(const x of [-4,4]) disc(g,x,-68,1.4,INK,false); for(const y of [-48,-40]) disc(g,0,y,1.6,INK,false); box(g,-12,-76,24,3,'#3a3f4c'); box(g,-8,-90,16,14,'#3a3f4c'); }],
  gifts: [90,60,g => { for(const [x,w,h,c,q] of [[-30,30,26,'#d8342c','#ffd54f'],[4,26,18,'#2f8f5a','#fff'],[-14,24,20,'#3f7fd0','#ffd54f']]){ const y = q==='#ffd54f' && c!=='#d8342c' ? -46 : -h; box(g,x,y,w,h,c); g.fillStyle=q; g.fillRect(x+w/2-2,y+1,4,h-2); g.fillRect(x+1,y+h/2-2,w-2,4); disc(g,x+w/2-5,y-3,4,q); disc(g,x+w/2+5,y-3,4,q); } }],
  xstall: [130,130,g => { box(g,-46,-44,92,44,'#8a5a3a'); g.fillStyle='rgba(0,0,0,.18)'; for(let x=-34;x<46;x+=12) g.fillRect(x,-43,2,42); box(g,-40,-84,80,40,'#ffe39a'); for(const x of [-28,-10,8,26]){ disc(g,x,-54,6,'#b9743f'); disc(g,x-2,-55,1.2,'#fff',false); disc(g,x+2,-53,1.2,'#fff',false); }
    box(g,-48,-86,6,42,'#6b4630'); box(g,42,-86,6,42,'#6b4630'); shape(g,[[-58,-84],[0,-118],[58,-84]],'#c03a32'); snowCap(g,-44,-94,88); box(g,-34,-38,68,16,'#2f6a4a'); g.fillStyle='#fff'; g.font='900 11px Arial'; g.textAlign='center'; g.fillText('PIERNIKI',0,-26); }],
  // приметы городов
  rogale: [120,124,g => { for(const x of [-30,30]) disc(g,x,-9,9,'#4a3a34'); box(g,-44,-48,88,34,'#7a2f3a'); g.fillStyle='#fff'; g.font='900 14px Arial'; g.textAlign='center'; g.fillText('ROGALE',0,-26); for(const x of [-40,37]) box(g,x,-94,4,46,'#8f8790');
    for(const x of [-24,0,24]){ g.save(); g.translate(x,-48); g.scale(.55,.55); croissant(g); g.restore(); } awning(g,-52,-110,104,16,7,'#efb845'); snowCap(g,-49,-110,98); }],
  goats: [100,90,g => { box(g,-38,-20,76,20,'#9aa3ad'); box(g,-42,-25,84,7,'#b4bcc5'); for(const d of [-1,1]){ g.save(); g.translate(d*18,-25); g.scale(-d*1.25,1.25); goat(g); g.restore(); } g.lineWidth=2.5; snowCap(g,-40,-24,22); snowCap(g,18,-24,22); }],
  stop: [70,130,g => { box(g,-3,-112,6,112,'#5b6472'); box(g,-22,-122,44,30,'#ffc629'); g.fillStyle='#d8342c'; g.fillRect(-15,-114,30,14); g.fillStyle='#fff'; g.fillRect(-11,-111,8,6); g.fillRect(3,-111,8,6); box(g,-17,-78,34,26,'#e8ecf4'); g.fillStyle='#8a90a0'; for(const y of [-72,-66,-60]) g.fillRect(-12,y,24,2); }],
  stall: [110,120,g => { for(const x of [-30,30]) disc(g,x,-9,9,'#4a3a34'); box(g,-42,-46,84,32,'#2f6fb0'); g.fillStyle='#fff'; g.font='900 11px Arial'; g.textAlign='center'; g.fillText('OBWARZANKI',0,-25); for(const x of [-38,35]) box(g,x,-92,4,46,'#8f8790'); awning(g,-50,-108,100,16,7,'#d8402f'); g.lineWidth=4; for(let x=-28;x<=28;x+=14){ g.strokeStyle='#b9743f'; g.beginPath(); g.arc(x,-54,5.5,0,7); g.stroke(); } g.lineWidth=2.5; g.strokeStyle=INK; }],
  bollard: [80,66,g => { g.lineWidth=7; g.beginPath(); g.moveTo(0,-52); g.lineTo(0,-8); g.moveTo(-14,-42); g.lineTo(14,-42); g.stroke(); g.beginPath(); g.arc(0,-28,22,.3,Math.PI-.3); g.stroke(); g.strokeStyle='#5f7f95'; g.lineWidth=3; g.beginPath(); g.moveTo(0,-52); g.lineTo(0,-8); g.moveTo(-14,-42); g.lineTo(14,-42); g.stroke(); g.beginPath(); g.arc(0,-28,22,.3,Math.PI-.3); g.stroke(); g.strokeStyle=INK; g.lineWidth=2.5; disc(g,0,-56,5,'#5f7f95'); }],
  pine: [110,150,g => { box(g,-5,-24,10,24,'#6b4630'); for(const [y,w] of [[-18,42],[-52,33],[-84,24]]){ shape(g,[[-w,y],[0,y-52],[w,y]],'#2f6a5a'); g.fillStyle='#f6f9fc'; g.beginPath(); g.moveTo(-w*.5,y-26); g.lineTo(0,y-50); g.lineTo(w*.5,y-26); g.lineTo(w*.2,y-31); g.lineTo(0,y-24); g.lineTo(-w*.2,y-31); g.fill(); } }],
  cart: [90,70,g => { g.fillStyle='#2a272c'; g.beginPath(); g.moveTo(-32,-44); g.lineTo(-16,-60); g.lineTo(2,-54); g.lineTo(18,-62); g.lineTo(32,-44); g.fill(); g.stroke(); shape(g,[[-38,-46],[38,-46],[28,-14],[-28,-14]],'#7d8794'); g.fillStyle='rgba(255,255,255,.25)'; g.fillRect(-32,-42,64,3); for(const x of [-18,18]) disc(g,x,-9,9,'#4a3a34'); }],
  barrel: [60,60,g => { for(const x of [-12,12]){ box(g,x-11,-34,22,34,x<0?'#d8812f':'#3f7fa8'); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(x-10,-25,20,3); g.fillRect(x-10,-13,20,3); } }]
};
// Место, которое предмет занимает на самом деле: [влево, вправо, вверх]
const DECOR_SIZE = { lamp:[14,34,169], tree:[45,44,142], pine:[43,42,137], hydrant:[13,12,42], bench:[35,34,49], bush:[35,34,46], bin:[14,13,42], snowman:[28,27,91], gifts:[31,30,54], xstall:[59,58,119],
  rogale:[52,51,119], goats:[43,42,60], stop:[23,22,123], stall:[50,49,109], bollard:[24,23,62], cart:[39,38,63], barrel:[24,23,35] };
let decor = [], decorKey = null;
function placeDecor(){
  decor = []; let n = 7; const rnd = () => (n = (n*16807)%2147483647)/2147483647, kinds = T.decor || ['lamp','tree','bench','lamp','bush','tree','hydrant','lamp','bin','tree'];
  const busy = [...shops.map(s => [s.x,125]), ...customers.filter(c => c.dy===0).map(c => [c.x,95]), ...pads.map(p => [p.x+p.w/2,p.w/2+45]), ...driftList().map(x => [x,60]), ...(T.hall ? [[T.hall,185]] : []), ...(T.springs||[]).map(x => [x,95]), ...(T.belts||[]).map(([x,w]) => [x+w/2,w/2+25]), ...(T.pigeons||[]).map(([x]) => [x,75])];
  // Высокий предмет не должен протыкать платформу над собой: сначала его чуть двигаем, если не помогло, ставим другой
  const roofs = PLAT_SPECS.map(p => [p.x,p.x+p.w,p.dy]); if(!T.tram) roofs.push([mover.baseX-mover.range, mover.baseX+mover.range+mover.w, MOVER_SPEC.dy]);
  const fits = (kind, x) => { const [l,r,h] = DECOR_SIZE[kind]; return !roofs.some(([a,b,dy]) => x+r+6>a && x-l-6<b && h>dy-18); };
  const free = x => !busy.some(([bx,r]) => Math.abs(bx-x)<r);
  let i = 0;
  for(const g of grounds) for(let x=Math.max(60,g.x+70); x<Math.min(WORLD_W-20,g.x+g.w-60); x+=120+rnd()*70){
    if(!free(x)) continue;
    const kind = kinds[i++%kinds.length], near = [0,15,-15,30,-30,45,-45].map(d => x+d).find(q => q>g.x+60 && q<g.x+g.w-60 && q-(decor.at(-1)?.x ?? -999)>95 && free(q) && fits(kind, q));
    if(near!==undefined) decor.push({ x:near, kind });
    else { const other = [...kinds.slice(i%kinds.length), ...kinds, 'bench'].find(k => fits(k, x)); if(other) decor.push({ x, kind:other }); }
  }
}
const NO_TREES = false;
function drawDecor(){
  if(decorKey!==curMap){ placeDecor(); decorKey = curMap; }
  for(const d of decor){ if(NO_TREES && (d.kind==='tree' || d.kind==='pine')) continue; if(d.x<camX-90 || d.x>camX+W+90) continue; const [w,h,paint] = DECOR[d.kind]; stamp(d.kind, d.x, GROUND_Y, w, h, g => paint(g, T.snowy)); }
}
const CUST_COLORS=['#d9895b','#e3b857','#8f7fc7','#58a68f','#d6708a','#6aa0d6'];
