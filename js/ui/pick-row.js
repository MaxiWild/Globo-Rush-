"use strict";
// Лента карточек в гараже и «Курьере»

// Лента карточек: между кнопками снизу целиком видны ROW_CARDS карточек, остальные пролистываются. now = экран только открыли или повернули
const ROW_CARDS = 5, ROW_GAP = 7, ROW_SIDE = 20;             // отступы те же, что у .pick-row в стилях
const ARROW_ROOM = 32;                                  // [pick-arrows]
function fitRow(k, now){
  const el = gid(k+'Screen'), row = el.querySelector('.pick-row'), back = gid(k+'BackBtn'), fix = gid(k+'FixBtn'); if(!el.clientWidth) return;
  const side = innerWidth>innerHeight;                       // вертикально карточки стоят над кнопками
  const from = (side ? back.offsetLeft+back.offsetWidth+4 : 0)+ARROW_ROOM, to = (side ? fix.offsetLeft-4 : el.clientWidth)-ARROW_ROOM;
  const shown = Math.max(3, Math.min(ROW_CARDS, Math.floor((to-from-2*ROW_SIDE+ROW_GAP)/(48+ROW_GAP))));   // fewer cards on narrow screens
  const extra = 2*ROW_SIDE+(shown-1)*ROW_GAP, card = Math.min(78, Math.floor((to-from-extra)/shown)), w = card*shown+extra;
  row.style.setProperty('--cw', card+'px'); const strip = row.parentElement;                            // [pick-strip] the row and arrows move as one
  strip.style.left = Math.round(from+(to-from-w)/2-30)+'px'; row.style.width = w+'px'; strip.classList.add('fitted');
  const b = row.querySelector('.selected');
  if(b && (now || row.dataset.at!==b.dataset.id)){           // при открытии видны первые пять; лента сдвигается, только если выбранная карточка дальше
    const l = b.offsetLeft-ROW_SIDE, r = b.offsetLeft+card+ROW_SIDE-w;
    if(now) row.scrollLeft = Math.max(0, r); else if(row.scrollLeft>l) row.scrollLeft = l; else if(row.scrollLeft<r) row.scrollLeft = r;
    row.dataset.at = b.dataset.id;
  }
  rowEdges(row);
}
function rowEdges(row){
  const max = row.scrollWidth-row.clientWidth;
  row.classList.toggle('more-l', max>2 && row.scrollLeft>4); row.classList.toggle('more-r', max>2 && row.scrollLeft<max-4);
}
for(const k in PICKS){
  const row = gid(k+'Screen').querySelector('.pick-row'), watch = new ResizeObserver(() => fitRow(k, true));      // поворот экрана, вырез, другая ширина кнопок
  watch.observe(gid(k+'Screen'));
  row.addEventListener('scroll', () => rowEdges(row), { passive:true });
  let wheelAt = 0; row.addEventListener('wheel', e => { if(e.deltaX || e.timeStamp-wheelAt<90) return; wheelAt = e.timeStamp; row.scrollLeft += Math.sign(e.deltaY)*(row.lastElementChild.offsetWidth+ROW_GAP); }, { passive:true });
}
