"use strict";
// Перекраска транспорта и неон

/* tuning/ride_<курьер>_<транспорт>.webp: верхняя половина кузов, нижняя диски, серые с прозрачностью, цвет умножает gloveOn. Готовы кадры 0, 2, 4, 11.
   tuning/art_<транспорт>.webp: то же для гаража, клетка 512. tuning/parts.webp: девять рисунков по 160 */
const GLOW_FRAMES = [0,2,4,11];
function paintOn(c, mask, l){ gloveOn(c, mask, [TUNING.c.list[l.c], TUNING.r.list[l.r]]); }
// Неон под колёсами: светлое пятно ложится позади уже нарисованного транспорта
function glowOn(c, col, r, v){
  const k = v==='furia' ? 'kissbi' : v;
  c.save(); c.globalCompositeOperation = 'destination-over';
  for(const i of GLOW_FRAMES){
    const x = i%4*256+128+(RIDE_DX[r][k][POSES.indexOf(i)] || 0), y = Math.floor(i/4)*256+243;
    c.save(); c.translate(x, y); c.scale(92, 12); const g = c.createRadialGradient(0,0,0,0,0,1); g.addColorStop(0, col); g.addColorStop(.35, col+'d0'); g.addColorStop(1, col+'00');
    c.fillStyle = g; c.fillRect(-1,-1,2,2); c.restore();
  }
  c.restore();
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
