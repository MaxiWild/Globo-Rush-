"use strict";
// Онлайн: плавное движение соперника по пакетам

/* Ход соперника. Пакеты приходят неровно, поэтому он показан с небольшой задержкой по своим часам play:
   задержка подстраивается под связь, часы ускоряются или отстают не больше чем на 6%, и рывков скорости не видно. */
const raceNow = () => performance.now()-room.t0;            // часы гонки: поправка времени от сервера посреди гонки их не сдвигает
function takePos(R, str){
  const [ms, x, up, face, i, bag, vx, vy] = String(str).split(',').map(Number); if([ms,x,up,face,i,bag,vx,vy].some(v => !Number.isFinite(v))) return;
  const S = R.samples, prev = S.at(-1); if(prev && ms<=prev.ms) return;
  R.late.push(raceNow()-ms); if(R.late.length>32) R.late.shift();
  const was = prev && R.play>prev.ms ? ghostAt(R, R.play) : null;               // показывали наугад: разницу с правдой сгладим
  if(prev && ms-prev.ms>SEND_MS*2 && !prev.vx && !prev.vy) S.push({ ...prev, ms:ms-SEND_MS });      // стоял на месте и ничего не слал
  S.push({ ms, x, up, face, i:Math.max(0, Math.min(11, i|0)), bag:Math.max(0, Math.min(2, bag|0)), vx, vy }); if(S.length>24) S.splice(0, S.length-24);
  if(was){ const now = ghostAt(R, R.play), dx = was.x+R.ex-now.x, dy = was.up+R.ey-now.up; if(Math.abs(dx)<160 && Math.abs(dy)<160){ R.ex = dx; R.ey = dy; } else R.ex = R.ey = 0; }
}
// Где соперник был в миг ms: между пакетами плавная кривая по скорости, после последнего пакета катится дальше не больше HOLD_MS
function ghostAt(R, ms){
  const S = R.samples; let k = S.length-1; while(k>0 && S[k].ms>ms) k--;
  const a = S[k], b = S[k+1], T = b ? (b.ms-a.ms)/1000 : 0; if(ms<=a.ms) return a;
  if(!b){ const t = Math.min(ms-a.ms, HOLD_MS)/1000, s = t-t*t/(HOLD_MS/500); return { ...a, x:a.x+a.vx*s, up:a.up ? Math.max(0, a.up+a.vy*s) : 0 }; }
  if(Math.abs(b.x-a.x)>900*T+60 || b.up-a.up>900*T+60) return a;              // упал в овраг и вернулся: без плавного переезда
  const f = (ms-a.ms)/1000/T, g = f*f*(3-2*f), p = f*(1-f)*(1-f)*T, q = f*f*(f-1)*T;
  return { ...a, x:a.x+(b.x-a.x)*g+a.vx*p+b.vx*q, up:Math.max(0, a.up+(b.up-a.up)*g+a.vy*p+b.vy*q) };
}
// Один раз за кадр
function ghostNow(R){
  if(!R.samples.length) return { x:150, up:0, face:1, i:0, bag:0 };
  const now = raceNow(), dt = Math.min(250, now-R.seen); R.seen = now;
  const late = [...R.late].sort((a,b) => a-b), aim = now-late[Math.floor((late.length-1)*.97)]-SEND_MS-20, off = aim-R.play;      // почти все пакеты к этому мигу уже здесь
  if(Math.abs(off)>1200) R.play = aim; else R.play += dt*(1+Math.max(-.06, Math.min(.06, off/2000)));
  const k = Math.exp(-dt/300); R.ex *= k; R.ey *= k; const g = ghostAt(R, R.play); return { ...g, x:g.x+R.ex, up:Math.max(0, g.up+R.ey) };
}
