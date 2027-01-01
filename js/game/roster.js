"use strict";
// Транспорт и курьеры: характеристики, цены, выбор

// Транспорт: вместимость и ходовые качества. wear = скорость износа, fix = цена ремонта за 1%, range = км на одном заряде (только электро), tank = км на полном баке, fuel = сколько żł стоит полный бак, rent = żł в день, пока сдан в аренду
const VEHICLES = {
  kissbi:{ name:'Kissbi', file:'Kissbi', lamp:[245,203], beam:[73,-71], tail:[-90,-88], cap:2, speed:.9,    accel:.9,   brake:.9,   jump:1,    push:1, wear:.8, lvl:1, fix:6, tank:80, fuel:40, rent:40 },
  furia: { name:'Furia',  file:'Furia',  lamp:[240,190], beam:[73,-71], tail:[-90,-88], cap:3, speed:1.03,  accel:1,   brake:1,   jump:1,    push:1, wear:1, lvl:2, fix:10, tank:90, fuel:60, rent:80, zl:6000, rank:10 },
  rs:    { name:'Kissbi RS', file:'KissbiRS', lamp:[247,203], beam:[65,-78], tail:[-90,-87], cap:3, speed:1.12, accel:1.1, brake:1.1, jump:1,   push:1, wear:.8, lvl:3, fix:8, tank:90, fuel:60, rent:100, zl:7500, rank:8 },
  mk:    { name:'MK',     file:'MK',     lamp:[256,193], beam:[64,-63], tail:[-81,-84], cap:4, speed:1,    accel:.85, brake:.8,  jump:1,    push:1, wear:.8, lvl:4, foe:3, fix:14, tank:100, fuel:80, rent:140, zl:12000, rank:7 },
  zxr:   { name:'ZX-R',   file:'ZXR',    lamp:[243,203], beam:[62,-64], tail:[-84,-76], cap:4, speed:1.25, accel:.95,  brake:1.3, jump:1,    push:1.1, wear:1, lvl:5, foe:4, fix:12, tank:100, fuel:90, rent:220, zl:25000, rank:5 },
  rocket:{ name:'Rocket 125', short:'Rocket',       file:'Rocket', lamp:[255,190], beam:[60,-76], tail:[-90,-87], cap:4, speed:1.3, accel:1.7, brake:1.35, jump:1,   push:1.05, wear:.9, lvl:6, foe:5, fix:20, tank:90, fuel:120, rent:300, zl:40000, rank:4 },
  pcr:   { name:'PCR',    file:'PCR',    lamp:[263,193], beam:[73,-74], tail:[-98,-98], cap:4, speed:1.2, accel:1.25, brake:1.3, jump:1,   push:.7, wear:.6, lvl:7, foe:5, fix:18, tank:110, fuel:110, rent:260, gems:100, rank:4 },
  kor4:  { name:'Broiller 747', short:'Broiller',   file:'Kor4',   lamp:[241,192], beam:[62,-78], tail:[-86,-82], cap:4, speed:1.05,  accel:1.3, turn:1.7, brake:1.1,   jump:1,    push:1.25, wear:1, lvl:8, foe:5, fix:22, rent:300, range:45, gems:120, rank:3 },
  reaktor:{ name:'Reaktor', file:'Reaktor', lamp:[237,179], beam:[53,-78], tail:[-92,-79], cap:4, speed:1.15, accel:1.45, turn:1.2, brake:1.15, jump:.9,  push:.85, wear:.9, lvl:9, foe:5, fix:24, rent:360, range:100, gems:180, rank:2 },
  samic: { name:'Samic',  file:'Samic',  lamp:[267,220], beam:[79,-56], tail:[-95,-63], cap:5, speed:1.2, accel:1.35,brake:1.2, jump:.8,   push:1, wear:1.1, lvl:10, foe:6, fix:25, rent:440, range:60, gems:240, rank:1 },  // jump = множитель гравитации в полёте, turn = во сколько раз быстрее гасит скорость при развороте
  beer:  { name:'Beer',   file:'Beer',   horse:true, with:'alex', only:'free_roam', cap:3, speed:1.05, accel:1.2, brake:1, jump:.85, push:.9, wear:.8, fix:4 }
};
// with = открывается вместе с этим курьером и ездит только с ним, only = единственный режим
// lamp = фара на кадре 320×320 листа, beam = фара на листе езды от опоры колёс, у всех своя: в гараже и в езде рисунки разные
// Курьеры: чем дороже, тем больше прибавка к оплате (pay), и ещё у каждого платного свой перк. bust = где на картинке голова и плечи для карточки
const RIDERS = {
  dan: { name:'DAN',        file:'Dan', bust:[79,10],       pay:1.05, push:1,  patience:1,   boost:1 },
  witt:{ name:'WITT',       file:'Witt', bust:[79,10],      pay:1.1,  push:.5, patience:1,   boost:1, gems:30, rank:9 },
  evg: { name:'EVG',        file:'Evg', bag:'walt', bust:[117,10],       pay:1.15, push:1,  patience:1.5, boost:1, gems:80, rank:6 },
  mahmud:{ name:'MAHMUD',   file:'Mahmud', bag:'balt', bust:[117,10], pay:1.2, push:1, patience:1, boost:1, wear:.6, gems:120, rank:5 },      // wear = как быстро изнашивается транспорт под ним
  x:   { name:'VLADIMIR X', file:'VladimirX', bust:[78,12], pay:1.25, push:1,  patience:1,   boost:1.6, gems:160, rank:4 },
  alex:{ name:'ALEX',       file:'Alex', bust:[78,12],      pay:1.3,  push:1,  patience:1,   boost:1, hardy:true, tire:.5, gems:200, rank:2 }      // hardy = погода не мешает ехать, tire = как быстро уходят силы
};
// bag = с какой сумкой курьер нарисован, без поля это Globo (сумки и шлемы: game/gear.js)
// gems = цена в алмазах, zl = в злотых, без цены доступен сразу. rank = с какого ранга продаётся. fix = цена ремонта за 1%, обычно растёт с уровнем, у RS и ZX-R ниже: иначе они не выгоднее соседей
const costOf = o => {
  const n = Math.round((o.zl || o.gems || 0)*tune('price'));
  return o.zl ? { n, txt:n+' '+CUR, have:Math.floor(saveData.wallet) } : { n, txt:n+' 💎', have:saveData.gems };
};
const itemOf = id => RIDERS[id] || VEHICLES[id] || MAP_SHOP[id] || GEAR[id];
const bought = id => itemOf(id).with ? bought(itemOf(id).with) : !!saveData.owned[id] || !costOf(itemOf(id)).n;        // купленное остаётся, даже если ранг ниже
const owns = id => !!saveData.dev.all || bought(id);           // «Открыть всё» покупок не записывает
const rented = id => saveData.rent?.id===id;               // сдан в аренду: ездить на нём нельзя (progress/rent.js)
function dropLocked(){                                   // выбранным может быть только своё
  const st = saveData.settings;
  if(!RIDERS[st.courier] || !owns(st.courier)) st.courier = 'dan';
  if(!VEHICLES[st.vehicle] || !owns(st.vehicle) || rented(st.vehicle)) st.vehicle = spare();
  if(!MAPS[st.map] || !owns(st.map)) st.map = 'city';
  if((VEHICLES[st.vehicle].with || st.courier)!==st.courier) st.vehicle = spare();
}
// Конь возит только своего курьера. spare = на чём ехать без коня: последний выбранный транспорт
const spare = () => { const v = saveData.settings.spare; return VEHICLES[v] && !VEHICLES[v].with && owns(v) && !rented(v) ? v : Object.keys(VEHICLES).filter(id => !VEHICLES[id].with && bought(id) && !rented(id)).at(-1) || 'kissbi'; };
function choose(key, id){
  const st = saveData.settings; st[key] = id;
  const own = VEHICLES[st.vehicle].with;
  if(!own) st.spare = st.vehicle; else if(key==='vehicle') st.courier = own; else if(own!==id) st.vehicle = spare();
}
dropLocked();
let swap = null;                                          // в этой смене коня заменяет другой транспорт
const horseOut = mode => { const o = VEHICLES[saveData.settings.vehicle]; return !!o?.only && o.only!==mode; };
const rider = () => RIDERS[saveData.settings.courier] || RIDERS.dan;
const vehicle = () => VEHICLES[swap || saveData.settings.vehicle] || VEHICLES.kissbi;
let rideMemo = { r:'', v:'' };                            // shared, read-only
const ride = () => {
  const st = saveData.settings, r = RIDERS[st.courier] ? st.courier : 'dan', v = swap || (VEHICLES[st.vehicle] ? st.vehicle : 'kissbi');
  if(rideMemo.r!==r || rideMemo.v!==v) rideMemo = { r, v };
  return rideMemo;
};
