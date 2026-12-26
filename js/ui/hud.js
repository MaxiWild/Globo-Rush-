"use strict";
// Верхняя строка смены

const hudCache = {};
let hudPLN = 0, hudN = [0,0];
const calm = matchMedia('(prefers-reduced-motion:reduce)');      // в телефоне включено «меньше движения»
const move = (el, frames, ms, easing='cubic-bezier(.22,1,.36,1)') => { if(el && !calm.matches) el.animate?.(frames, { duration:ms, easing }); };
const bump = (el, k=1.32) => move(el, [{ transform:'none' }, { transform:`scale(${k})`, offset:.35 }, { transform:'none' }], 340, 'ease-out');
function setTxt(id, v){ if(hudCache[id] !== v){ hudCache[id] = v; gid(id).textContent = v; } }
function setVital(id, icon, v){
  const html = v===null ? '' : `<i>${icon}</i>${Math.ceil(v)}%`; if(hudCache[id] !== html){ hudCache[id] = html; gid(id).innerHTML = html; }
  const low = v!==null && v<30; if(hudCache[id+'L'] !== low){ hudCache[id+'L'] = low; gid(id).classList.toggle('low', low); }
}
function updateHUD(){
  hudPLN = running && Math.abs(earningsPLN-hudPLN)>.1 ? hudPLN+(earningsPLN-hudPLN)*.35 : earningsPLN;      // сумма добегает, а не перескакивает
  setTxt('earnings', formatPLN(hudPLN));
  const duel = live() ? online.score() : [delivered, rivalDelivered, currentMode.goalDeliveries];
  const short = live() && online.timed(), of = n => duel[2] ? `${n}/${duel[2]}` : String(n);
  setTxt('delivered', live() ? of(duel[0]) : currentMode.goalDeliveries ? `${delivered}/${currentMode.goalDeliveries}` : `${delivered}`);
  if(duel[0]>hudN[0]) bump(gid('delivered')); if(duel[1]>hudN[1] && (currentMode.rival || live())) bump(gid('shiftTime')); hudN = [duel[0], duel[1]];
  const left = live() ? online.left() : currentMode.timeLimit ? currentMode.timeLimit-shiftT : null, hurry = left!==null && left<=10;
  const r = !!currentMode.rival || live();                 // в гонке важен счёт, время видно только в последние секунды, а в гонке на время всегда, между счётом
  setTxt('shiftTime', r && (short || !hurry) ? of(duel[1]) : formatTime(left ?? shiftT)); if(short) setTxt('raceTime', formatTime(left));
  if(hudCache.short !== short){ hudCache.short = short; gid('raceTime').hidden = !short; }
  if(hudCache.hurry !== hurry){ hudCache.hurry = hurry; gid('score').classList.toggle('hurry', hurry); }
  if(hudCache.rv !== r){ hudCache.rv = r; gid('score').classList.toggle('versus', r); }
  gid('score').classList.toggle('bots', currentMode.id==='duo');
  const id = ride(), c = wearOf(id.v).c, h = healthOf(id.r), e = vehicle().range ? wearOf(id.v).e : null;
  setVital('vCond',vehicle().horse ? '🥕' : '🔧',c); const en = energyOf(id.r); en>0 ? setVital('vHp','🥤',en) : setVital('vHp','❤️',h); setVital('vCharge','🔋',e);
}
