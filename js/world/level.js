"use strict";
// Холст и уровень: дорога, платформы, рестораны, клиенты

let cvsEl = gid('c'), cvs = cvsEl, ctx = cvs.getContext('2d', { alpha:false });   // cvsEl = элемент на странице, cvs = где рисуем: в Chrome на Android это разные вещи, см. js/render/clock.js
// alpha:false: небо закрывает весь кадр, прозрачность не нужна
const BASE_H = 540;
let W = 960, H = BASE_H, GROUND_Y = 460;
const WORLD_W = 6400;
const grounds = [{x:-200, w:1700}, {x:1650, w:1350}, {x:3150, w:1450}, {x:4750, w:1650}];
const pads = [{x:1188.00, w:93.98, wasInside:false}, {x:4188.00, w:93.98, wasInside:false}];
const shops = [280, 1950, 3550, 5050].map(x => ({x, pending:[]}));
const ORDER_COLORS = ['#e74c3c','#3498db','#9b59b6','#1abc9c','#e67e22','#f06292'];

const PLAT_SPECS = [
  {x:600, dy:110, w:170}, {x:900, dy:192, w:150}, {x:2050, dy:110, w:180}, {x:2300, dy:198, w:170},
  {x:3250, dy:116, w:180}, {x:3690, dy:208, w:160}, {x:5200, dy:110, w:180}, {x:5400, dy:198, w:170}
];
// Подвижная платформа (baseX ± range, плюс w) не должна доезжать до домов и ресторанов на дороге ближе 15 точек
const MOVER_SPEC = {x:2575, baseX:2575, dy:82, w:120, range:105, speed:0.9, dx:0, y:378};
const CUSTOMER_SPECS = [
  {x:975, dy:192}, {x:2385, dy:198}, {x:2880, dy:0}, {x:3770, dy:208}, {x:5485, dy:198}, {x:6150, dy:0}
];

let plats = [], collisionSurfaces = [], mover = { ...MOVER_SPEC };
let customers = CUSTOMER_SPECS.map(c => ({ x:c.x, y:GROUND_Y - c.dy, dy:c.dy }));
let skyGrad = null;
let curMap = 'city', curDpr = 0;

function rebuildLevelHeights(){
  GROUND_Y = H - 80;
  if(window.matchMedia?.('(pointer: coarse), (max-width: 820px)').matches){     // [raised-ground] sidewalk above the buttons
    const vh = Math.max(240, innerHeight), btn = Math.min(72, Math.max(50, .17*vh)), el = document.querySelector('.touch-right');
    const gap = (el && parseFloat(getComputedStyle(el).bottom)) || 8;
    GROUND_Y = H - Math.round(Math.max(80, Math.min(H*.36, (gap+btn+6)*H/vh + 34)));
  }
  plats = PLAT_SPECS.map(p => ({ x:p.x, y:GROUND_Y - p.dy, w:p.w }));
  mover.y = GROUND_Y - MOVER_SPEC.dy;
  collisionSurfaces = [...plats, mover, ...grounds.map(g => ({x:g.x, y:GROUND_Y, w:g.w, ground:true}))];
  collisionSurfaces.sort((a,b) => a.x - b.x);
  for(let i=0;i<customers.length;i++){ customers[i].x = CUSTOMER_SPECS[i].x; customers[i].y = GROUND_Y - CUSTOMER_SPECS[i].dy; }
}
