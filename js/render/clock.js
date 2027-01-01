"use strict";
// Такт экрана: обход ограничения в 60 кадров у Chrome на Android

/* Chrome на Android даёт странице не больше 60 кадров в секунду даже на экране 120 Гц. Ограничены requestAnimationFrame страницы и обычный холст.
   Отдельный поток (worker) и холст после transferControlToOffscreen не ограничены. Поэтому там такт приходит из потока, а игра рисует, как раньше, в основном.
   Холст меняется, только если экран оказался быстрым. В APK, на iPhone и на компьютере всё по-старому. ?clock=page выключает обход, ?clock=worker включает везде */
const CLOCK = new URLSearchParams(location.search).get('clock'), UA = navigator.userAgent;
let ticker = null, tickId = 0, tickFn = null, tickDog = 0, tickMiss = 0;
if(CLOCK!=='page' && (CLOCK==='worker' || (/Android/.test(UA) && /Chrome\//.test(UA) && !/; wv\)/.test(UA) && !window.Capacitor)) && window.Worker && HTMLCanvasElement.prototype.transferControlToOffscreen) try{
  const url = URL.createObjectURL(new Blob(['onmessage=e=>requestAnimationFrame(t=>postMessage([e.data,performance.timeOrigin+t]))'], { type:'text/javascript' }));
  ticker = new Worker(url);
  ticker.onmessage = e => { if(e.data[0]===tickId && tickFn){ tickMiss = 0; runTick(e.data[1]-performance.timeOrigin); } };
  ticker.onerror = dropTicker;
}catch(e){ ticker = null; }
function runTick(now){ const f = tickFn; tickFn = null; clearTimeout(tickDog); f(now); }
function dropTicker(){ if(!ticker) return; ticker.terminate(); ticker = null; if(tickFn){ const f = tickFn; tickFn = null; clearTimeout(tickDog); requestAnimationFrame(f); } }
// Следующий такт экрана. Поток молчит дольше 200 мс: кадр даёт страница, после пяти таких раз подряд поток больше не нужен
function screenTick(f){
  if(!ticker || tickFn) return requestAnimationFrame(f);
  const id = ++tickId; tickFn = f; ticker.postMessage(id);
  tickDog = setTimeout(() => { if(id!==tickId || tickFn!==f) return; tickFn = null; tickId++; if(!document.hidden && ++tickMiss>=5) dropTicker(); requestAnimationFrame(f); }, 200);
}
// В смене такт из потока нужен только вместе с новым холстом: обычный всё равно показал бы 60
const gameTick = f => offscreen ? screenTick(f) : requestAnimationFrame(f);
let offscreen = false;
function freeCanvas(){                                     // между сменами: новый холст без ограничения вместо старого
  if(offscreen || !ticker || inGame) return;
  try{
    const el = cvsEl.cloneNode(false), off = el.transferControlToOffscreen(), g = off.getContext('2d', { alpha:false }); if(!g) return;
    cvsEl.replaceWith(el); cvsEl = el; cvs = off; ctx = g; offscreen = true;
    off.addEventListener('contextrestored', fitCanvas); fitCanvas();
  }catch(e){ dropTicker(); }
}
