"use strict";
// Список карт, их тексты и включение карты

const MAPS = {
  city: { grounds: grounds.map(g=>({x:g.x,w:g.w})), pads: pads.map(q=>({x:q.x,w:q.w})), shops: shops.map(q=>q.x),
          plats: PLAT_SPECS.map(q=>({...q})), mover: {...MOVER_SPEC}, customers: CUSTOMER_SPECS.map(q=>({...q})) },
  winter: {                                              // Познань: Старый рынок, Варта, Тумский остров
    grounds: [{x:-200,w:1300},{x:1270,w:1700},{x:3140,w:1150},{x:4480,w:900},{x:5530,w:950}],
    pads: [{x:488.00, w:93.98},{x:4698.00, w:93.98},{x:5838.00, w:93.98}],
    shops: [320,1480,3330,5670],
    plats: [{x:700,dy:112,w:170},{x:930,dy:198,w:150},{x:2140,dy:110,w:170},{x:2380,dy:198,w:160},{x:3560,dy:110,w:170},
            {x:3800,dy:200,w:170},{x:4850,dy:110,w:170},{x:5090,dy:200,w:160},{x:5990,dy:112,w:170}],
    mover: {x:4325,baseX:4325,dy:82,w:120,range:60,speed:1.1,dx:0,y:378},
    customers: [{x:1005,dy:198},{x:2460,dy:198},{x:2800,dy:0},{x:3885,dy:200},{x:4130,dy:0},{x:5170,dy:200},{x:6270,dy:0}]
  }
};
// Праздничная карта: false прячет её до следующих праздников
const XMAS_ON = true;
if(XMAS_ON) MAPS.xmas = MAPS.city;
// Магазин карт: rank = с какого ранга продаётся, zl = цена в злотых, gems = в алмазах, без цены карта своя сразу
const MAP_SHOP = {
  city:{}, xmas:{ zl:300 }, wroclaw:{ zl:400, rank:11 }, krakow:{ zl:550, rank:9 }, winter:{ zl:700, rank:7 }, gdansk:{ zl:850, rank:6 },
  katowice:{ zl:1000, rank:5 }, zakopane:{ zl:1200, rank:3 }, warszawa:{ gems:10, rank:2 }
};

const mapTx = id => (MAP_TX[saveData.settings.lang] || MAP_TX.en)[id];        // [название, погода, фишка]
const MAP_TX = {
  ru:{ city:['Оструда','Солнце и ливни','Спокойные улицы, удобно начинать'], winter:['Познань','Мороз и метели','Горячий рогаль спасает ото льда'], xmas:['Рождество','Лёгкий снег','Гирлянды, Санта и сугробы'],
    warszawa:['Варшава','Ночь, дожди','Прокатись на крыше трамвая'], krakow:['Краков','Густой туман','Голуби взлетают из-под колёс'], gdansk:['Гданьск','Шторм с моря','Порывы ветра сносят в прыжке'],
    zakopane:['Закопане','Снег в горах','Прыгай с трамплина на высокие крыши'], wroclaw:['Вроцлав','Золотая осень','Собирай гномов: +2 '+CUR+' за каждого'], katowice:['Катовице','Гроза','Конвейеры несут вперёд или назад'] },
  uk:{ city:['Оструда','Сонце і зливи','Спокійні вулиці, зручно починати'], winter:['Познань','Мороз і хуртовини','Гарячий рогаль рятує від льоду'], xmas:['Різдво','Легкий сніг','Гірлянди, Санта і замети'],
    warszawa:['Варшава','Ніч, дощі','Прокотися на даху трамвая'], krakow:['Краків','Густий туман','Голуби злітають з-під коліс'], gdansk:['Гданськ','Шторм з моря','Пориви вітру зносять у стрибку'],
    zakopane:['Закопане','Сніг у горах','Стрибай з трампліна на високі дахи'], wroclaw:['Вроцлав','Золота осінь','Збирай гномів: +2 '+CUR+' за кожного'], katowice:['Катовіце','Гроза','Конвеєри несуть уперед або назад'] },
  pl:{ city:['Ostróda','Słońce i ulewy','Spokojne ulice, dobre na start'], winter:['Poznań','Mróz i zamiecie','Gorący rogal ratuje na lodzie'], xmas:['Święta','Lekki śnieg','Girlandy, Mikołaj i zaspy'],
    warszawa:['Warszawa','Noc, deszcze','Przejedź się na dachu tramwaju'], krakow:['Kraków','Gęsta mgła','Gołębie zrywają się spod kół'], gdansk:['Gdańsk','Sztorm od morza','Porywy wiatru znoszą w skoku'],
    zakopane:['Zakopane','Śnieg w górach','Skacz ze skoczni na wysokie dachy'], wroclaw:['Wrocław','Złota jesień','Zbieraj krasnale: +2 '+CUR+' za każdego'], katowice:['Katowice','Burza','Taśmociągi niosą w przód lub w tył'] },
  en:{ city:['Ostroda','Sun and showers','Calm streets, good for a start'], winter:['Poznan','Frost and blizzards','A hot croissant beats the ice'], xmas:['Christmas','Light snow','Garlands, Santa and snowdrifts'],
    warszawa:['Warsaw','Night, rain','Ride on the roof of a tram'], krakow:['Krakow','Thick fog','Pigeons fly up from under your wheels'], gdansk:['Gdansk','Sea storm','Gusts of wind push you in the air'],
    zakopane:['Zakopane','Mountain snow','Jump off ramps to reach high roofs'], wroclaw:['Wroclaw','Golden autumn','Collect gnomes: +2 '+CUR+' each'], katowice:['Katowice','Thunderstorm','Conveyor belts carry you along or back'] }
};
Object.assign(MAPS, {
  warszawa: { grounds:[{x:-200,w:1900},{x:1840,w:2000},{x:3980,w:1150},{x:5270,w:1300}], pads:[{x:468.00, w:93.98},{x:5498.00, w:93.98}], shops:[300,2050,4200,5900],
    plats:[{x:700,dy:110,w:170},{x:960,dy:196,w:160},{x:2480,dy:200,w:190},{x:3060,dy:200,w:190},{x:4480,dy:110,w:170},{x:4740,dy:198,w:180}],
    mover:{x:2750,baseX:2750,dy:92,w:240,range:520,speed:.5,dx:0,y:368},                  // трамвай
    customers:[{x:1040,dy:196},{x:1450,dy:0},{x:2575,dy:200},{x:3155,dy:200},{x:3660,dy:0},{x:4830,dy:198},{x:6220,dy:0}] },
  krakow: { grounds:[{x:-200,w:1500},{x:1445,w:1700},{x:3290,w:1500},{x:4935,w:1700}], pads:[{x:1888.00, w:93.98},{x:5908.00, w:93.98}], shops:[320,1680,3500,5150],
    plats:[{x:620,dy:110,w:170},{x:860,dy:196,w:160},{x:2230,dy:112,w:250},{x:2550,dy:200,w:170},{x:3740,dy:110,w:170},{x:3980,dy:198,w:170},{x:4230,dy:112,w:200},{x:5400,dy:110,w:180},{x:5650,dy:200,w:170}],
    mover:{x:3150,baseX:3150,dy:82,w:120,range:110,speed:.9,dx:0,y:378},
    customers:[{x:940,dy:196},{x:1160,dy:0},{x:2635,dy:200},{x:2950,dy:0},{x:4065,dy:198},{x:5735,dy:200},{x:6250,dy:0}] },
  gdansk: { grounds:[{x:-200,w:1350},{x:1275,w:1250},{x:2650,w:1200},{x:3975,w:1150},{x:5250,w:1400}], pads:[{x:2868.00, w:93.98},{x:5758.00, w:93.98}], shops:[300,1500,3050,5480],
    plats:[{x:560,dy:110,w:170},{x:790,dy:194,w:170},{x:1750,dy:110,w:170},{x:1990,dy:196,w:170},{x:3300,dy:112,w:170},{x:3530,dy:198,w:170},{x:4300,dy:110,w:180},{x:4550,dy:198,w:170}],
    mover:{x:2530,baseX:2530,dy:82,w:120,range:110,speed:.9,dx:0,y:378},
    customers:[{x:875,dy:194},{x:2075,dy:196},{x:2350,dy:0},{x:3615,dy:198},{x:4635,dy:198},{x:4960,dy:0},{x:6200,dy:0}] },
  zakopane: { grounds:[{x:-200,w:1700},{x:1645,w:1400},{x:3195,w:1600},{x:4940,w:1700}], pads:[{x:5858.00, w:93.98}], shops:[300,1850,3950,5120],
    plats:[{x:800,dy:250,w:190},{x:2300,dy:250,w:190},{x:2560,dy:130,w:160},{x:3440,dy:250,w:190},{x:4200,dy:110,w:170},{x:4430,dy:196,w:170},{x:5500,dy:250,w:190}],
    mover:{x:3060,baseX:3060,dy:82,w:120,range:120,speed:.8,dx:0,y:378},
    customers:[{x:895,dy:250},{x:1340,dy:0},{x:2395,dy:250},{x:2850,dy:0},{x:3535,dy:250},{x:4515,dy:196},{x:5595,dy:250},{x:6200,dy:0}] },
  wroclaw: { grounds:[{x:-200,w:1250},{x:1180,w:900},{x:2215,w:1000},{x:3350,w:950},{x:4435,w:900},{x:5470,w:1100}], pads:[{x:2868.00, w:93.98},{x:4658.00, w:93.98}], shops:[280,1380,3520,5700],
    plats:[{x:500,dy:110,w:170},{x:730,dy:196,w:160},{x:1640,dy:110,w:160},{x:1860,dy:196,w:160},{x:2440,dy:112,w:170},{x:2690,dy:200,w:170},{x:3780,dy:110,w:170},{x:4010,dy:198,w:160},{x:4700,dy:112,w:180},{x:4940,dy:198,w:170}],
    mover:{x:2090,baseX:2090,dy:82,w:120,range:90,speed:.9,dx:0,y:378},
    customers:[{x:810,dy:196},{x:1940,dy:196},{x:2775,dy:200},{x:3090,dy:0},{x:4090,dy:198},{x:5025,dy:198},{x:6220,dy:0}] },
  katowice: { grounds:[{x:-200,w:1800},{x:1745,w:1700},{x:3590,w:1450},{x:5185,w:1400}], pads:[{x:2808.00, w:93.98},{x:5668.00, w:93.98}], shops:[300,1950,3790,5400],
    plats:[{x:650,dy:112,w:180},{x:900,dy:198,w:170},{x:2250,dy:112,w:180},{x:2500,dy:200,w:180},{x:4150,dy:112,w:170},{x:4390,dy:200,w:170},{x:5800,dy:110,w:170},{x:6030,dy:196,w:170}],
    mover:{x:3450,baseX:3450,dy:82,w:120,range:120,speed:.9,dx:0,y:378},
    customers:[{x:985,dy:198},{x:1360,dy:0},{x:2590,dy:200},{x:3180,dy:0},{x:4475,dy:200},{x:4860,dy:0},{x:6115,dy:196}] }
});

function curbCustomers(M){
  const used = M.shops.map(x => ({x, r:95}));
  const free = x => x<6340 && M.grounds.some(g => x>g.x+70 && x<g.x+g.w-70) && used.every(u => Math.abs(u.x-x)>=u.r+60);
  for(const c of [...M.customers].sort((a,b) => a.dy-b.dy)){
    let x = c.x;
    for(let d=10; !free(x) && d<1500; d+=10) x = free(c.x+d) ? c.x+d : free(c.x-d) ? c.x-d : c.x;
    c.x = x; c.dy = 0; used.push({x, r:60});
  }
}
// new Set(Object.values(MAPS)).forEach(curbCustomers);

const mapStats = (id=curMap) => (saveData.stats.maps ||= {})[id] ||= { classic:0, rush:0, wins:0, free:0 };
function applyMap(id){
  if(!MAPS[id]) id = 'city';
  const M = MAPS[id]; curMap = id; T = THEMES[id];
  grounds.length=0; M.grounds.forEach(g => grounds.push({...g}));
  pads.length=0; M.pads.forEach(q => pads.push({...q, wasInside:false}));
  shops.length=0; M.shops.forEach(x => shops.push({x, pending:[]}));
  PLAT_SPECS.length=0; M.plats.forEach(q => PLAT_SPECS.push({...q}));
  CUSTOMER_SPECS.length=0; M.customers.forEach(c => CUSTOMER_SPECS.push({...c}));
  Object.assign(MOVER_SPEC, M.mover); Object.assign(mover, M.mover);
  customers.length=0; CUSTOMER_SPECS.forEach(c => customers.push({x:c.x, y:GROUND_Y-c.dy, dy:c.dy}));
  bldFar = genLayer(...T.far); bldNear = T.row ? genRow(T.near) : genLayer(...T.near);
  shopSprites.clear();
  skyGrad = null; rebuildLevelHeights(); if(curDpr) buildLayers(curDpr);
  if(typeof resetFeatures==='function') resetFeatures();
}
