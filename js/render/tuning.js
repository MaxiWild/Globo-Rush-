"use strict";
// Перекраска транспорта и неон

/* tuning/ride_<курьер>_<транспорт>.webp: верхняя половина кузов, нижняя диски, серые с прозрачностью, цвет умножает gloveOn. Готовы кадры 0, 2, 4, 11.
   tuning/art_<транспорт>.webp: то же для гаража, клетка 512. tuning/parts.webp: девять рисунков по 160 */
function paintOn(c, mask, l){ gloveOn(c, mask, [TUNING.c.list[l.c], TUNING.r.list[l.r]]); }
// Неон под колёсами: в игре горит только ночью. В прыжке пятно сжимается, тускнеет, а края расплываются. Рисуется перед транспортом, в его координатах
function drawNeon(key, n, v, ground){
  const col = TUNING.n.list[n]; if(!T.night || !col) return;
  const air = ease('neon', key, ground ? 0 : 1, ground ? 12 : 7), a = ctx.globalAlpha, mode = ctx.globalCompositeOperation, mid = (x, y) => x+(y-x)*air;
  // на дороге широкий мягкий отсвет по линии колёс, выходит за них; в воздухе маленькое пятно под дном
  ctx.save(); ctx.translate(0, mid(0,-4)); const k = RIDE_K[v] || 1; ctx.scale(k*mid(1.45,.6), k*mid(1,.75)); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*mid(.5,.3);
  stamp('neon'+n, 0, 11, 90, 22, g => { g.translate(0,-11); g.scale(45,11); const q = g.createRadialGradient(0,0,0,0,0,1); for(let i=0;i<=10;i++) q.addColorStop(i/10, col+Math.round(255*(.5+.5*Math.cos(Math.PI*i/10))**1.5).toString(16).padStart(2,'0')); g.fillStyle = q; g.fillRect(-1,-1,2,2); });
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
