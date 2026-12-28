"use strict";
// Вид карт: небо, улица, погода, фишки городов

/* Вид карты: небо, застройка, цвета улицы, погода. Фишки: ice, drifts, rolls, tram, pigeons, wind, springs, gnomes, belts */
const STREET = { road:'#4a4c57', walk:'#a99f98', edge:'#cfc4ba', curb:'#7c7378', dash:'#f0e6cf' };
const SNOWY = { road:'#565c66', walk:'#dfe8f0', edge:'#ffffff', curb:'#aebccb', dash:'#d5dde3' };
const DAY_SKY = [[0,'#86bfe6'],[.5,'#cfe3ea'],[.8,'#ffdfb4'],[1,'#ffd3a0']];
const THEMES = {
  city: { icon:'🏙️', sky:DAY_SKY, sun:['255,244,200','255,236,170','#fff6d0'], cloud:'rgba(255,255,255,.55)', street:STREET, rain:1,
    far:[1234,16,120,260,['#7fa8c9','#8fb4d2','#749dc0']], near:[9876,14,160,330,['#5d7f9e','#6b8aa8','#527492','#75939f']], haze:['#efe0cf','#d9cfc6'] },
  winter: { icon:'🐐', sky:[[0,'#5b97c9'],[.5,'#b4d8ea'],[.8,'#ffe6c6'],[1,'#ffd2ac']], sun:['255,240,208','255,226,176','#fff6dc'], cloud:'rgba(255,255,255,.7)', street:SNOWY, lit:true, snowy:true, snow:'blizzard', water:'#2f6484', floes:true,
    far:[4321,14,40,95,['#9db6cc','#a9c0d3','#93adc5']], near:[6789,21,105,185,['#d9785f','#e3b45a','#6fa597','#d99a86','#7f9cc4','#c9675a','#e8cf9a']], haze:['#efe3da','#dfe6ee'], roof:'#f3f6fa', land:'poznan', row:'tenement', hall:1890,
    wall:'#b8584a', trim:'#6f3a34', house:'arcade', cust:['#e2654f','#efb845','#4fa08a','#e58f7c','#5f8fc9','#b86fa3'], decor:['lamp','rogale','tree','bench','lamp','goats','tree','bin','lamp','pine'],
    ice:[[2130,250],[3560,230],[4860,230],[5985,190]], drifts:[1690,2620,4010,5300], rolls:[[785,112],[1890,0],[2225,110],[3645,110],[4935,110],[6075,112]] },
  xmas: { icon:'🎄', sky:[[0,'#152447'],[.72,'#3d5484'],[1,'#8a86a8']], sun:['255,244,200','255,236,170','#fff6d0'], cloud:'rgba(190,205,235,.45)', street:SNOWY, lit:true, snowy:true, snow:'light', stars:true,
    far:[1234,16,120,260,['#4c6b8c','#56769a','#436180']], near:[9876,14,160,330,['#304660','#3a526d','#2a3f57','#425a72']], garland:true, haze:['#7d92ad','#647a95'], drifts:[2450,5600],
    decor:['tree','lamp','snowman','tree','xstall','lamp','gifts','tree','bench','lamp','snowman','gifts'] },
  warszawa: { icon:'🚋', sky:[[0,'#0f1230'],[.55,'#3a2a63'],[.85,'#a4507f'],[1,'#e98a6b']], sun:['226,232,255','200,210,255','#eef1ff'], cloud:'rgba(120,110,170,.4)', lit:true, rain:.7,
    street:{ road:'#2f3142', walk:'#6c6a80', edge:'#9a96b0', curb:'#4d4b60', dash:'#ffd54f' },
    far:[2468,15,70,150,['#3b3a6b','#474479','#34345f']], near:[1357,15,90,190,['#262848','#2e3054','#222440','#353760']], haze:['#8a4f7c','#4b3d66'], land:'warszawa', glow:true,
    wall:'#5b4a86', trim:'#3f3163', cust:['#7a5cc0','#c05c8f','#4f86c6','#c9824a','#4fa58f','#a35cc0'], decor:['lamp','stop','bench','lamp','bush','bin','lamp','tree'], tram:true },
  krakow: { icon:'🕊️', sky:[[0,'#c9b9a3'],[.55,'#e6d5b8'],[1,'#f2dcb4']], sun:['255,240,205','255,225,165','#fff3d4'], cloud:'rgba(255,250,238,.6)', fog:true,
    street:{ road:'#6b625c', walk:'#b8a890', edge:'#dccbb0', curb:'#8d7d69', dash:'#cbbba2' },
    far:[3141,16,60,130,['#c2a183','#b8957a','#cbae90']], near:[2718,17,90,170,['#a9785a','#b98a63','#97694f','#c49a6c']], haze:['#ead8ba','#d8c3a2'], roof:'#8f4636', land:'krakow',
    wall:'#c98f4e', trim:'#8f4636', cust:['#e0b45c','#d98f6a','#c9a77c','#b5765a','#d6c08a','#a88a6a'], decor:['lamp','stall','tree','bench','lamp','bush','stall','tree'], pigeons:[[1240,3],[2330,4],[3860,3],[4640,4],[5560,3]] },
  gdansk: { icon:'⚓', sky:[[0,'#5f7f95'],[.6,'#a9bfc9'],[1,'#d8dfdc']], sun:['240,246,248','225,236,240','#eef4f5'], cloud:'rgba(210,222,230,.85)', rain:.8, wind:true, gulls:true, water:'#2f6f8c',
    street:{ road:'#59606b', walk:'#a5a9a8', edge:'#d5d8d3', curb:'#747b80', dash:'#e8ecec' },
    far:[1618,15,60,130,['#8ea7b3','#9bb2bd','#839dab']], near:[1414,24,100,190,['#b5604a','#d1a04e','#5f8f86','#c98a72','#6f86a8','#8f5a4a']], haze:['#cfdadb','#b3bfc2'], roof:'#7a3b31', land:'gdansk',
    wall:'#b5523c', trim:'#7a3b31', house:'gable', cust:['#c9573f','#e0a93f','#4f9a8a','#d98a78','#5f86b8','#8f5aa0'], decor:['lamp','bollard','bench','lamp','bin','bollard'], mover:'crate' },
  zakopane: { icon:'🏔️', sky:[[0,'#5a6fb0'],[.5,'#c795b8'],[.8,'#ffc2a0'],[1,'#ffe0c2']], sun:['255,226,205','255,200,170','#ffeede'], cloud:'rgba(255,228,226,.6)', street:SNOWY, lit:true, snowy:true, snow:'light',
    far:[1111,1,10,20,['#8f9fc9']], near:[2222,13,70,125,['#6b4630','#7a5238','#5e3d2a']], haze:['#dcc7d6','#e6dbe3'], roof:'#f6f9fc', land:'zakopane', pines:true,
    wall:'#8a5a3a', trim:'#4f3220', house:'hut', cust:['#a86f42','#94603a','#b57d4e','#8a5636','#a06a48','#7d4e30'], decor:['pine','lamp','pine','bench','pine','lamp'], springs:[640,2140,3700,5340], drifts:[1130,4640], mover:'gondola' },
  wroclaw: { icon:'🧙', sky:[[0,'#6fa9d8'],[.5,'#f3dfb2'],[.8,'#ffc98a'],[1,'#ffb37a']], sun:['255,238,190','255,220,150','#fff1c4'], cloud:'rgba(255,248,232,.65)', leaves:true, water:'#3c7f86',
    street:{ road:'#5b5258', walk:'#b59b86', edge:'#dcc3a8', curb:'#86705f', dash:'#f3dcb8' },
    far:[5772,15,60,130,['#c9a08a','#d1ad8f','#bb9180']], near:[1732,20,95,180,['#d98a5a','#e0b060','#7fa08a','#c9705a','#8f8fb5','#d9a27a']], haze:['#f0d7b4','#e6c9a4'], roof:'#a14a32', land:'wroclaw',
    wall:'#cf7a45', trim:'#8f3f2a', cust:['#e08a4a','#e6bd55','#6fa88f','#cf6a5a','#8a8ac4','#d9a070'], leaf:['#cf7a2c','#f0ae42'], decor:['tree','lamp','bench','tree','bush','lamp','tree','hydrant'],
    gnomes:[[450,0],[790,196],[1560,0],[1720,110],[2620,0],[2750,200],[3720,0],[4060,198],[4640,0],[5200,0],[5960,0]] },
  katowice: { icon:'⚡', sky:[[0,'#3b3f52'],[.6,'#6f6a78'],[1,'#a8907f']], sun:['200,196,205','190,180,190','#cfc8cc'], cloud:'rgba(62,64,82,.75)', lit:true, rain:.25, storm:true,
    street:{ road:'#3c3a40', walk:'#7d7470', edge:'#a3978f', curb:'#564e4c', dash:'#e0a93f' },
    far:[1023,15,60,130,['#5f5866','#6a6270','#544e5c']], near:[2047,17,80,165,['#7a3f35','#8a4a3c','#693529','#5c4a4c']], haze:['#8f8084','#6d5f60'], land:'katowice',
    wall:'#8a3f33', trim:'#4a2a26', cust:['#a8574a','#c98a4a','#6a7f98','#8f6a5a','#5f8f86','#b56a4a'], decor:['lamp','cart','bin','lamp','barrel','cart','hydrant'], belts:[[700,400,190],[2300,400,-190],[4050,400,190]], mover:'crate' }
};
let T = THEMES.city;

const NO_DRIFTS = Object.freeze([]);
const driftList = () => T.drifts || NO_DRIFTS;
