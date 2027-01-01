"use strict";
// Шлем, сумка и перчатки поверх листов курьера

/* Сумки: gear/ride_<курьер>_<транспорт>_<сумка>.webp и hero_<курьер>_<сумка>.webp, прозрачные накладки того же размера, что лист. Готовы кадры 0, 2, 4, 11
   (других drawPose не показывает) и все кадры Beer. Шлемы: gear.webp, клетка 256: ряд 0 в рост, ряд 1 в езде, ряд 2 значки сумок, ряд 3 перчаток.
   Перчатки: gear/hand_<курьер>_<транспорт>.webp и hand_<курьер>.webp, серые. Верхняя половина листа это перчатка, нижняя манжета, цвет из tint. У rs файла нет: руки закрыты щитками */
const GEAR_CELL = 256, gearFiles = {};
function gearFile(name){
  return gearFiles[name] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete gearFiles[name]; no(new Error(name)); }; i.src = IMG+name; });
}
const plain = (r, g) => !g.h && !g.g && g.b===ownBag(r);            // курьер такой, каким нарисован
// У этих пар седок тот же, что на другом листе: [лист, сдвиг вбок, вниз]. MAHMUD сидит как EVG, накладки сумок и подшлемники у них общие
const ART = { furia:['kissbi',0,0], rs:['rocket',0,0], pcr:['rocket',0,-PCR_UP], reaktor:['kor4',...REAKTOR_AT] };
const bagArt = (r, bag) => r!=='mahmud' ? r : bag==='walt' ? 'alex' : 'evg';
function gloveOn(c, im, tint){
  const w = im.naturalWidth, h = im.naturalHeight/2;
  tint.forEach((col, i) => {
    if(!col) return;
    const [cv, t] = newCanvas(w, h); t.drawImage(im, 0, -i*h); t.globalCompositeOperation = 'multiply'; t.fillStyle = col; t.fillRect(0, 0, w, h);
    t.globalCompositeOperation = 'destination-in'; t.drawImage(im, 0, -i*h); c.drawImage(cv, 0, 0);
  });
}
// Посадка шлема, как у своего шлема DAN: [сдвиг от макушки вбок, вниз, наклон вперёд]. Шея и лицо под ним закрыты тёмным подшлемником gear/neck_...
const SEAT = { dan:[0,2,.2], witt:[0,1,.2], evg:[-1,3,.2], mahmud:[-1,3,.2], x:[0,0,.2], alex:[-1,3,.2] };
const HERO_SEAT = { dan:[0,-2,.05], witt:[0,-2,.05], evg:[-5,12,.05], mahmud:[-5,12,.05], x:[-5,4,.05], alex:[-5,12,.05] };
// Где голова у курьера в рост: середина и макушка на кадре 640
const HERO_HEAD = { dan:[350,50], witt:[350,50], evg:[362,32], mahmud:[360,32], x:[348,55], alex:[362,32] };
// Шлем в клетке 256: оболочка начинается в точке [30,12], шириной 180. Козырёк и антенна выходят за неё
function helmetOn(c, atlas, col, row, x, y, w, turn){       // наклон вокруг середины оболочки
  const k = w/180; c.save(); c.translate(x, y+100*k); c.rotate(turn); c.drawImage(atlas, col*GEAR_CELL, row*GEAR_CELL, GEAR_CELL, GEAR_CELL, -(30+90)*k, -(12+100)*k, GEAR_CELL*k, GEAR_CELL*k); c.restore();
}
function newCanvas(w, h){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; return [cv, c]; }
// Лист езды с экипировкой. Ведёт себя как Image: complete, naturalWidth, событие load. Если накладка не загрузилась, остаётся обычный лист
function wearSheet(r, v, g, look){
  if(!helmetFits(v)) g = { ...g, h:'' };
  const src = `${IMG}rides/ride_${r}_${v}.webp`, base = new Image();
  if(!canTune(v) || stock(look)) look = null;
  if(plain(r, g) && !look){ base.src = src; return base; }
  const [cv, c] = newCanvas(1, 1); cv.complete = false; cv.naturalWidth = 0; cv.src = [r, v, g.h, g.b, g.g, look ? lookKey(look) : ''].join('_');
  const [art, dx, dy] = ART[v] || [v, 0, 0], br = GEAR[g.b].bag;
  const none = () => null, bag = g.b!==ownBag(r) && gearFile(`gear/ride_${bagArt(r, br)}_${art}_${br}.webp`).catch(none), atlas = g.h && gearFile('gear/gear.webp').catch(none), neck = g.h && gearFile(`gear/neck_${bagArt(r)}_${art}.webp`).catch(none);
  const hand = g.g && v!=='rs' && gearFile(`gear/hand_${r}_${v==='furia' ? 'kissbi' : v}.webp`).catch(none);
  const mask = look && (look.c || look.r) && tuneMask(r, v).catch(none);
  base.onload = async () => {
    const [b, a, n, p, m] = await Promise.all([bag, atlas, neck, hand, mask]);
    cv.width = base.naturalWidth; cv.height = base.naturalHeight; c.imageSmoothingQuality = 'high'; c.drawImage(base, 0, 0); if(m) paintOn(c, m, look); if(b) c.drawImage(b, dx, dy);
    if(a){
      if(n) c.drawImage(n, dx, dy);
      const at = HEADS[r][v==='furia' ? 'kissbi' : v], cell = 256; cv.helmet = g.h;
      for(let i=0;i<at.length/2;i++){
        const x0 = i%4*cell, y0 = Math.floor(i/4)*cell, x = x0+at[i*2], y = y0+at[i*2+1];
        c.save(); c.beginPath(); c.rect(x0, y0, cell, cell); c.clip();
        c.clearRect(x-30, y-8, 38, 24); c.clearRect(x+7, y-8, 48, 56);      // свой шлем, волосы и козырёк не должны выглядывать
        helmetOn(c, a, GEAR[g.h].col, 1, x+SEAT[r][0], y+SEAT[r][1], 43, SEAT[r][2]); c.restore();
      }
    }
    if(p) gloveOn(c, p, GEAR[g.g].tint);
    if(look?.n) glowOn(c, TUNING.n.list[look.n], r, v);
    cv.naturalWidth = cv.width; cv.complete = true; cv.dispatchEvent(new Event('load'));
  };
  base.src = src; return cv;
}
// Курьер в рост с экипировкой, холст 640
async function wearHero(r, g){
  const [cv, c] = newCanvas(640, 640), none = () => null;
  const [base, b, a, n, p] = await Promise.all([gearFile(`couriers/${RIDERS[r].file}.webp`), g.b!==ownBag(r) && gearFile(`gear/hero_${r}_${GEAR[g.b].bag}.webp`).catch(none), g.h && gearFile('gear/gear.webp').catch(none), g.h && gearFile(`gear/neck_${bagArt(r)}.webp`).catch(none), g.g && gearFile(`gear/hand_${r}.webp`).catch(none)]);
  c.drawImage(base, 0, 0, 640, 640, 0, 0, 640, 640); if(b) c.drawImage(b, 0, 0);
  if(a){ if(n) c.drawImage(n, 0, 0); const [x, y] = HERO_HEAD[r]; c.clearRect(x-70, y-14, 90, 54); c.clearRect(x-72, y-14, 22, 106); c.clearRect(x+14, y-14, 80, 76); helmetOn(c, a, GEAR[g.h].col, 0, x+HERO_SEAT[r][0], y+HERO_SEAT[r][1], 101, HERO_SEAT[r][2]); }
  if(p) gloveOn(c, p, GEAR[g.g].tint);
  return cv;
}
// Та же картинка адресом для стилей, на месте первого кадра листа 2560×640
const gearUrls = {};
function gearArt(r, g){
  const key = [r, g.h, g.b, g.g].join('_');
  return gearUrls[key] ||= wearHero(r, g).then(h => new Promise((ok, no) => { const [cv, c] = newCanvas(2560, 640); c.drawImage(h, 0, 0); cv.toBlob(x => x ? ok(URL.createObjectURL(x)) : no(new Error(key))); })).catch(e => { delete gearUrls[key]; throw e; });
}
function dressPic(el, r, g){                                // сразу обычный рисунок, через миг в экипировке
  el.style.backgroundImage = `url(${artFile(RIDERS[r])})`; if(plain(r, g)) return;
  const key = el.dataset.gear = [r, g.h, g.b, g.g].join('_'); gearArt(r, g).then(u => { if(el.dataset.gear===key) el.style.backgroundImage = `url(${u})`; }).catch(()=>{});
}
