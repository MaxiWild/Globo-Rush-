"use strict";
// Деньги и время текстом

function formatPLN(v){ return `${v.toFixed(2)} ${CUR}`; }
function formatTime(sec){ const c = Math.max(0, sec); return `${Math.floor(c/60)}:${Math.floor(c%60).toString().padStart(2,'0')}`; }
