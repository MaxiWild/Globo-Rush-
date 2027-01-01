"use strict";
// Шлем и сумка поверх листов курьера

/* Сумки: gear/ride_<курьер>_<транспорт>_<сумка>.webp и hero_<курьер>_<сумка>.webp, прозрачные накладки того же размера, что лист. Готовы кадры 0, 2, 4, 11
   (других drawPose не показывает) и все кадры Beer. Шлемы: gear.webp, клетка 256: ряд 0 в рост, ряд 1 в езде, ряд 2 значки сумок */
const GEAR_CELL = 256, gearFiles = {};
function gearFile(name){
  return gearFiles[name] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete gearFiles[name]; no(new Error(name)); }; i.src = IMG+name; });
}
const plain = (r, g) => !g.h && g.b===ownBag(r);            // курьер такой, каким нарисован
// Посадка шлема, как у своего шлема DAN: [сдвиг от макушки вбок, вниз, наклон вперёд]. Шея и лицо под ним закрыты тёмным подшлемником gear/neck_...
const SEAT = { dan:[0,2,.2], witt:[0,1,.2], evg:[-1,3,.2], x:[0,0,.2], alex:[-1,3,.2] };
const HERO_SEAT = { dan:[0,-2,.05], witt:[0,-2,.05], evg:[-5,12,.05], x:[-5,4,.05], alex:[-5,12,.05] };
// Где голова у курьера в рост: середина и макушка на кадре 640
const HERO_HEAD = { dan:[350,50], witt:[350,50], evg:[362,32], x:[348,55], alex:[362,32] };
// Шлем в клетке 256: оболочка начинается в точке [30,12], шириной 180. Козырёк и антенна выходят за неё
function helmetOn(c, atlas, col, row, x, y, w, turn){       // наклон вокруг середины оболочки
  const k = w/180; c.save(); c.translate(x, y+100*k); c.rotate(turn); c.drawImage(atlas, col*GEAR_CELL, row*GEAR_CELL, GEAR_CELL, GEAR_CELL, -(30+90)*k, -(12+100)*k, GEAR_CELL*k, GEAR_CELL*k); c.restore();
}
function newCanvas(w, h){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; return [cv, c]; }
// Лист езды с экипировкой. Ведёт себя как Image: complete, naturalWidth, событие load. Если накладка не загрузилась, остаётся обычный лист
function wearSheet(r, v, g){
  if(!helmetFits(v)) g = { ...g, h:'' };
  const src = `${IMG}rides/ride_${r}_${v}.webp`, base = new Image();
  if(plain(r, g)){ base.src = src; return base; }
  const [cv, c] = newCanvas(1, 1); cv.complete = false; cv.naturalWidth = 0; cv.src = [r, v, g.h, g.b].join('_');
  const art = { furia:'kissbi', rs:'rocket', pcr:'rocket' }[v] || v, up = v==='pcr' ? -PCR_UP : 0;      // у этих пар седок один и тот же
  const none = () => null, bag = g.b!==ownBag(r) && gearFile(`gear/ride_${r}_${art}_${GEAR[g.b].bag}.webp`).catch(none), atlas = g.h && gearFile('gear/gear.webp').catch(none), neck = g.h && gearFile(`gear/neck_${r}_${art}.webp`).catch(none);
  base.onload = async () => {
    const [b, a, n] = await Promise.all([bag, atlas, neck]);
    cv.width = base.naturalWidth; cv.height = base.naturalHeight; c.imageSmoothingQuality = 'high'; c.drawImage(base, 0, 0); if(b) c.drawImage(b, 0, up);
    if(a){
      if(n) c.drawImage(n, 0, up);
      const at = HEADS[r][v==='furia' ? 'kissbi' : v], cell = 256; cv.helmet = g.h;
      for(let i=0;i<at.length/2;i++){
        const x0 = i%4*cell, y0 = Math.floor(i/4)*cell, x = x0+at[i*2], y = y0+at[i*2+1];
        c.save(); c.beginPath(); c.rect(x0, y0, cell, cell); c.clip();
        c.clearRect(x-30, y-8, 38, 24); c.clearRect(x+7, y-8, 48, 56);      // свой шлем, волосы и козырёк не должны выглядывать
        helmetOn(c, a, GEAR[g.h].col, 1, x+SEAT[r][0], y+SEAT[r][1], 43, SEAT[r][2]); c.restore();
      }
    }
    cv.naturalWidth = cv.width; cv.complete = true; cv.dispatchEvent(new Event('load'));
  };
  base.src = src; return cv;
}
// Курьер в рост с экипировкой, холст 640
async function wearHero(r, g){
  const [cv, c] = newCanvas(640, 640), none = () => null;
  const [base, b, a, n] = await Promise.all([gearFile(`couriers/${RIDERS[r].file}.webp`), g.b!==ownBag(r) && gearFile(`gear/hero_${r}_${GEAR[g.b].bag}.webp`).catch(none), g.h && gearFile('gear/gear.webp').catch(none), g.h && gearFile(`gear/neck_${r}.webp`).catch(none)]);
  c.drawImage(base, 0, 0, 640, 640, 0, 0, 640, 640); if(b) c.drawImage(b, 0, 0);
  if(a){ if(n) c.drawImage(n, 0, 0); const [x, y] = HERO_HEAD[r]; c.clearRect(x-70, y-14, 90, 54); c.clearRect(x-72, y-14, 22, 106); c.clearRect(x+14, y-14, 80, 76); helmetOn(c, a, GEAR[g.h].col, 0, x+HERO_SEAT[r][0], y+HERO_SEAT[r][1], 101, HERO_SEAT[r][2]); }
  return cv;
}
// Та же картинка адресом для стилей, на месте первого кадра листа 2560×640
const gearUrls = {};
function gearArt(r, g){
  const key = [r, g.h, g.b].join('_');
  return gearUrls[key] ||= wearHero(r, g).then(h => new Promise((ok, no) => { const [cv, c] = newCanvas(2560, 640); c.drawImage(h, 0, 0); cv.toBlob(x => x ? ok(URL.createObjectURL(x)) : no(new Error(key))); })).catch(e => { delete gearUrls[key]; throw e; });
}
function dressPic(el, r, g){                                // сразу обычный рисунок, через миг в экипировке
  el.style.backgroundImage = `url(${artFile(RIDERS[r])})`; if(plain(r, g)) return;
  const key = el.dataset.gear = [r, g.h, g.b].join('_'); gearArt(r, g).then(u => { if(el.dataset.gear===key) el.style.backgroundImage = `url(${u})`; }).catch(()=>{});
}
