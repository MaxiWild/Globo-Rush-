"use strict";
// Режимы игры и заготовка объекта online (методы добавляет js/online/race.js)

const GAME_MODES = {
  classic: { id:'classic', goalDeliveries:10, timeLimit:null, payoutMult:1.0 },
  rush: { id:'rush', goalDeliveries:null, timeLimit:120, payoutMult:1.35 },
  free_roam: { id:'free_roam', goalDeliveries:null, timeLimit:null, payoutMult:0.75 },
  competition: { id:'competition', goalDeliveries:10, timeLimit:null, payoutMult:1.05, rival:true },
  online: { id:'online', goalDeliveries:10, timeLimit:null, payoutMult:1.05, live:true },      // живой соперник, правила гонки в online.js
  duo: { id:'duo', goalDeliveries:20, timeLimit:null, payoutMult:1.05, live:true }              // два игрока против двух ботов, 20 заказов на команду или 3 минуты
};
let currentMode = GAME_MODES.classic;
const online = { rnd:Math.random };                       // методы добавляет js/online/race.js
const live = () => !!currentMode.live, rnd = () => live() ? online.rnd() : Math.random();      // погода в онлайне одинакова у обоих
