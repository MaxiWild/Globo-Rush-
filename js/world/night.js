"use strict";
// День и ночь: когда наступает ночь, ночные цвета карт, свет фонарей и окон

/* Время берётся по часам телефона, закат и рассвет по месяцам как в Польше. Вид выбирается перед сменой и до её конца не меняется.
   ALWAYS = карты, где ночь всегда, и насколько темнее их обычный вид: [небо, дома, тень улицы]. Остальные карты днём дневные, ночью берут DARK */
const SUNRISE = [7.6,7,6,6,5,4.3,4.6,5.4,6.2,7,6.8,7.5], SUNSET = [16.1,17,17.9,19.7,20.6,21.1,20.9,20.1,18.9,17.7,16,15.5];
const ALWAYS = { xmas:[.5,.48,.5], warszawa:[.48,.42,.5], katowice:[.74,.5,.55] }, DARK = [.88,.69,.6];
const isDark = (d = new Date()) => { const h = d.getHours()+d.getMinutes()/60, m = d.getMonth(); return h<SUNRISE[m] || h>=SUNSET[m]; };
const nightNow = id => !!ALWAYS[id] || (DEV_MENU && saveData.dev.time ? saveData.dev.time>0 : isDark());

const NAVY = [9,14,38];
function navyMix(hex, k){ const n = parseInt(hex.slice(1),16); return '#'+[n>>16,n>>8&255,n&255].map((c,i) => Math.round(c+(NAVY[i]-c)*k).toString(16).padStart(2,'0')).join(''); }
const nightThemes = {};
function nightTheme(id){
  if(nightThemes[id]) return nightThemes[id];
  const D = THEMES[id], own = ALWAYS[id], [sky, wall, shade] = own || DARK, dim = a => a.map(c => navyMix(c, wall)), layer = a => [...a.slice(0,4), dim(a[4])];
  return nightThemes[id] = { ...D, night:true, lit:true, gulls:false, pigeons:null, shade, wall2:wall, sky:D.sky.map(([p,c]) => [p, navyMix(c, sky)]), far:layer(D.far), near:layer(D.near), haze:dim(D.haze), ...(D.roof && { roof:navyMix(D.roof, wall) }),
    ...(!own && { dots:!D.wind, sun:['206,218,255','150,170,235','#e9eefc'], cloud:'rgba(92,106,152,.28)' }), moon:true, ...(id==='xmas' && { cloud:'rgba(150,168,212,.26)', sun:['255,244,210','255,226,160','#fff3cf'] }), ...(id==='katowice' && { sun:['190,188,205','150,145,170','#a9a7b8'], cloud:'rgba(34,36,52,.75)' }) };
}
const themeFor = id => nightNow(id) ? nightTheme(id) : THEMES[id];
const nt = c => T.night ? navyMix(c, T.wall2) : c;              // цвет дальних деревьев и снега на крышах
// Меняет только картинку: заказы, рестораны и клиенты остаются на месте
function setScene(){
  T = themeFor(curMap);
  bldFar = genLayer(...T.far); bldNear = T.row ? genRow(T.near) : genLayer(...T.near);
  shopSprites.clear(); skyGrad = null; if(curDpr) buildLayers(curDpr);
}
function checkTime(){ if(T!==themeFor(curMap)) setScene(); }

/* Дома и рестораны ночью: рисунок темнеет, а окна, которые он записал в panes, загораются поверх */
let panes = null;
const lightUp = (x,y,w,h) => { if(panes) panes.push([x,y,w,h]); };
function paintNight(g, paint, over){
  if(!T.night) return paint(g);
  const list = panes = []; paint(g); panes = null;
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(7,11,32,${T.shade})`; g.fillRect(-400,-600,800,700); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  for(const [x,y,w,h] of list){ const cx = x+w/2, cy = y+h/2, r = Math.max(w,h)*1.25, q = g.createRadialGradient(cx,cy,2,cx,cy,r); q.addColorStop(0,'rgba(255,186,90,.42)'); q.addColorStop(1,'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(cx-r,cy-r,2*r,2*r); }
  g.restore();
  for(const [x,y,w,h] of list){
    const q = g.createLinearGradient(0,y,0,y+h); q.addColorStop(0,'#fff3c4'); q.addColorStop(1,'#ffc25e'); g.lineWidth = 2; box(g,x,y,w,h,q);
    if(w>11 && h>13){ g.fillStyle = 'rgba(70,40,24,.75)'; g.fillRect(x+w/2-.9,y+1,1.8,h-2); g.fillRect(x+1,y+h*.42,w-2,1.8); }
  }
  g.lineWidth = 2.5; over?.(g);
}

/* Свет фонаря: ореол у лампы и мягкий конус до земли. Считается один раз по точкам, поэтому краёв не видно */
let lampImg = null;
function lampSprite(){
  if(lampImg) return lampImg;
  lampImg = document.createElement('canvas'); lampImg.width = 230; lampImg.height = 210;
  const g = lampImg.getContext('2d'), img = g.createImageData(230,210);
  for(let y=0;y<210;y++) for(let x=0;x<230;x++){
    const dx = x-115, dy = y-40, half = 9+dy*.56, e = dy>0 ? 1-Math.abs(dx)/half : 0, cone = e>0 ? Math.min(1,e*1.6)**2*.34*(1-dy/185)**1.2 : 0, r = Math.hypot(dx,dy), halo = Math.max(0,1-r/40)**2*.85;
    const a = Math.min(1, (dy<170 ? cone||0 : 0)+halo); if(a>0) img.data.set([255,200,112,a*255], (y*230+x)*4);
  }
  g.putImageData(img,0,0); return lampImg;
}
let warmImg = null;
function warmPool(){                                       // тёплое пятно на асфальте
  if(warmImg) return warmImg;
  warmImg = document.createElement('canvas'); warmImg.width = warmImg.height = 128; const g = warmImg.getContext('2d'), q = g.createRadialGradient(64,64,0,64,64,64);
  for(let i=0;i<=12;i++) q.addColorStop(i/12,`rgba(255,196,110,${(.9*(.5+.5*Math.cos(Math.PI*i/12))**1.3).toFixed(3)})`); g.fillStyle = q; g.fillRect(0,0,128,128); return warmImg;
}
// Улица темнеет, сверху ложится свет. Вызывается, когда дорога и платформы уже нарисованы, а рестораны и клиенты ещё нет
let shadeGrad = null, shadeKey = '';
function drawNight(){
  const key = `${T.shade}:${GROUND_Y}:${H}`;
  if(key!==shadeKey){ shadeKey = key; const d = GROUND_Y+26, at = y => (y-GROUND_Y+330)/(H-GROUND_Y+330); shadeGrad = ctx.createLinearGradient(0,GROUND_Y-330,0,H);
    for(const [q,a] of [[0,0],[at(GROUND_Y-60),T.shade],[at(d),T.shade],[at(d)+.001,T.shade+.16],[1,T.shade+.28]]) shadeGrad.addColorStop(q,`rgba(6,10,30,${a.toFixed(2)})`); }
  ctx.fillStyle = shadeGrad; ctx.fillRect(camX-2,-camY,W+4,H+2);
  if(T.hall) drawHall();
  const y = GROUND_Y, seen = (x,r) => x>camX-r && x<camX+W+r, lamps = decor.filter(d => d.kind==='lamp' && seen(d.x,130));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(const d of lamps) ctx.drawImage(lampSprite(), d.x+20-115, y-14-147-40);
  for(const d of decor) if(d.kind==='xstall' && seen(d.x,90)){ ctx.globalAlpha = .5; ctx.drawImage(poolSprite(), d.x-62, y-14-112, 124, 100); }
  ctx.beginPath(); for(const g of grounds) if(g.x<camX+W && g.x+g.w>camX) ctx.rect(g.x,y-19,g.w,45); ctx.clip();      // отблеск только на дороге, не над ямой
  const pool = (x, rx, ry, a) => { ctx.globalAlpha = a; ctx.drawImage(warmPool(), x-rx, y-1-ry, rx*2, ry*2); };
  for(const d of lamps){ pool(d.x+20, 118, 18, .46); if(!lite) pool(d.x+20, 58, 14, .26); }
  for(const s of shopsRT) if(seen(s.x,130)){ pool(s.x-42, 46, 15, .38); pool(s.x+42, 46, 15, .38); }
  for(const c of customers) if(!c.dy && seen(c.x,100)) pool(c.x, 56, 14, .36);
  ctx.restore();
}
