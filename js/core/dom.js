"use strict";
// Короткий доступ к элементам страницы

const gid = id => document.getElementById(id);
const IMG = 'assets/images/', AUDIO = 'assets/audio/';
// Лист картинок курьера или транспорта из game/roster.js
const artFile = o => `${IMG}${o.cap ? 'vehicles' : 'couriers'}/${o.file}.webp`;
