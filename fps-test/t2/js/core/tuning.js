"use strict";
// Множители из меню разработчика

/* Настройки из меню разработчика. Середина ползунка = множитель ровно 1, край = число из TUNE. Гонка в онлайне всегда идёт без них */
const TUNE = { rival:1.5, patience:.5, wear:2, gap:2, pay:2, gain:2, price:2, fix:2, res:2 };
const tune = k => TUNE[k]**((saveData.dev.t[k] || 0)/10), shiftTune = k => live() ? 1 : tune(k);
const gain = v => Math.max(1, Math.round(v*tune('gain')));                                // награды: вход, ранги, челленджи
const devRain = () => live() ? 0 : saveData.dev.rain || 0;                                 // 1 = осадки, -1 = ясно, 0 = погода сама
const today = () => Math.floor(Date.now()/864e5 - new Date().getTimezoneOffset()/1440);      // номер дня по времени телефона
const xpShown = () => saveData.dev.rank ? RANK_XP[12-saveData.dev.rank] : saveData.xp, rankShown = () => rankAt(xpShown());      // награды и онлайн смотрят на настоящий ранг
