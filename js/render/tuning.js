"use strict";
// Перекраска транспорта и неон

/* tuning/ride_<курьер>_<транспорт>.webp: верхняя половина кузов, нижняя диски, серые с прозрачностью, цвет умножает gloveOn. Готовы кадры 0, 2, 4, 11.
   tuning/art_<транспорт>.webp: то же для гаража, клетка 512. tuning/parts.webp: девять рисунков по 160 */
function paintOn(c, mask, l){ gloveOn(c, mask, [TUNING.c.list[l.c], TUNING.r.list[l.r]]); }
// Неон под колёсами: в игре горит только ночью. В прыжке пятно сжимается, тускнеет, а края расплываются. Рисуется перед транспортом, в его координатах
function drawNeon(key, n, v, ground){
  const col = TUNING.n.list[n]; if(!T.night || !col) return;
  const air = ease('neon', key, ground ? 0 : 1, ground ? 12 : 7), k = (RIDE_K[v] || 1)*(1-.4*air), a = ctx.globalAlpha, mode = ctx.globalCompositeOperation;
  const spot = (soft, w, h, stops) => stamp(`neon${n}${soft}`, 0, h/2, w, h, g => { g.translate(0,-h/2); g.scale(w/2, h/2); const q = g.createRadialGradient(0,0,0,0,0,1); for(const [p,o] of stops) q.addColorStop(p, col+Math.round(o*255).toString(16).padStart(2,'0')); g.fillStyle = q; g.fillRect(-1,-1,2,2); });
  ctx.save(); ctx.translate(0,-4); ctx.scale(k, k*(1+.25*air)); ctx.globalCompositeOperation = 'lighter';
  if(air<1){ ctx.globalAlpha = a*.5*(1-air); spot('', 90, 13, [[0,1],[.45,.75],[.8,.25],[1,0]]); }
  if(air>0){ ctx.globalAlpha = a*.3*air; spot('s', 90, 22, [[0,1],[.25,.6],[.5,.26],[.75,.07],[1,0]]); }
  ctx.restore(); ctx.globalAlpha = a; ctx.globalCompositeOperation = mode;
}
const tuneMask = (r, v) => gearFile(`tuning/ride_${r}_${v}.webp`);
// Рисунок для гаража адресом для стилей, на месте первого кадра листа 4×1
const tunedUrls = {};
function tunedArt(v, l){
  const key = `${v}_${l.c}_${l.r}`, size = 512;
  return tunedUrls[key] ||= Promise.all([gearFile(`vehicles/${VEHICLES[v].file}.webp`), gearFile(`tuning/art_${v}.webp`)]).then(([a, m]) => new Promise((ok, no) => {
    const [cv, c] = newCanvas(size*4, size); c.drawImage(a, 0, a.naturalHeight-a.naturalWidth/4, a.naturalWidth/4, a.naturalWidth/4, 0, 0, size, size); paintOn(c, m, l);
    cv.toBlob(x => x ? ok(URL.createObjectURL(x)) : no(new Error(key)));
  })).catch(e => { delete tunedUrls[key]; throw e; });
}
// Значок на карточке гаража: сразу обычный, через миг перекрашенный
function skinThumb(el, v){
  const l = lookOf(v), key = l.c || l.r ? `${v}_${l.c}_${l.r}` : ''; if((el.dataset.skin || '')===key) return; el.dataset.skin = key;
  if(!key){ el.style.backgroundImage = `url(${artFile(VEHICLES[v])})`; return; }
  tunedArt(v, l).then(u => { if(el.dataset.skin===key) el.style.backgroundImage = `url(${u})`; }).catch(()=>{});
}
