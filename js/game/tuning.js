"use strict";
// Тюнинг транспорта: цвет, диски, неон и детали. Покупается на каждый транспорт отдельно

// Вид: c = кузов, r = диски, n = неон. Ключ цвета в одну букву: он едет и в карточке игрока для онлайна
const TUNING = {
  c:{ zl:350, list:{ r:'#de2630', b:'#2478f0', l:'#8cdc32', o:'#ff821e', p:'#8c46dc', k:'#4a4e5c' } },
  r:{ zl:200, list:{ g:'#ffc846', r:'#f03c40', c:'#46d7fa', l:'#9ae63c', w:'#f4f6fa' } },
  n:{ zl:250, list:{ c:'#46dcff', r:'#ff3c3c', l:'#8cff3c', g:'#ffbe32', p:'#b464ff' } }
};
// Детали: три ступени, цена каждой в PART_ZL. Бонус за ступень: e = скорость и разгон +3%, b = тормоза +3%, t = дождь тормозит на 20% слабее, s = толчки и износ -5%
const PARTS = ['e','b','t','s'], PART_ZL = [300,600,900], NO_TUNE = {};
const tuned = v => saveData.tune[v] || NO_TUNE;
const canTune = v => !VEHICLES[v].horse;                    // Beer не красят
const lookOwned = (v, kind, key) => !key || !!saveData.dev.all || !!tuned(v).own?.includes(kind+key);
// Что стоит: { c, r, n }, пусто = как с завода
function lookOf(v){
  const t = tuned(v), pick = k => TUNING[k].list[t[k]] && lookOwned(v, k, t[k]) ? t[k] : '';
  return { c:pick('c'), r:pick('r'), n:pick('n') };
}
const lookKey = l => `${l.c}.${l.r}.${l.n}`, stock = l => !l || !(l.c || l.r || l.n);
const partOf = (v, k) => Math.min(3, tuned(v)[k] || 0);
const partK = (k, step) => 1+step*partOf(ride().v, k);      // в онлайне характеристики у всех равные, туда бонус не попадает (rideStats)
function setLook(v, kind, key){ saveData.tune[v] = { ...tuned(v), [kind]:key }; persistSave(); }
function addLook(v, kind, key){ const t = tuned(v); saveData.tune[v] = { ...t, own:[...(t.own || []), kind+key], [kind]:key }; }
function addPart(v, k){ saveData.tune[v] = { ...tuned(v), [k]:partOf(v, k)+1 }; RS = null; }
const lookTag = v => { const l = lookOf(v); return `tune:${l.c}:${l.r}:${l.n}`; };
function lookFrom(c){
  const [, a, b, n] = String(c?.maps || '').split(',').find(s => s.startsWith('tune:'))?.split(':') || [], ok = (k, x) => TUNING[k].list[x] ? x : '';
  return { c:ok('c', a), r:ok('r', b), n:ok('n', n) };
}
