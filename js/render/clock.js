"use strict";
// Такт экрана: обход ограничения в 60 кадров у Chrome на Android

/* Chrome на Android даёт странице не больше 60 кадров в секунду даже на экране 120 Гц: ограничены requestAnimationFrame страницы и обычный холст,
   а отдельный поток (worker) и холст после transferControlToOffscreen нет. Поэтому в смене такт даёт поток, а страница только запасная:
   её такт идёт в дело, если поток молчит дольше 40 мс. Складывать оба нельзя: выйдут лишние кадры и ложный FPS.
   В APK, на iPhone и на компьютере потока нет. ?clock=page выключает обход, ?clock=worker включает везде */
const CLOCK = new URLSearchParams(location.search).get('clock'), UA = navigator.userAgent;
let offscreen = false, ticker = null, tickFn = null, lastWork = -99, pageWaits = false, workWaits = false, workShift = 1e15;
const ticks = { page:0, work:0 };                          // для счётчика FPS в меню разработчика
if(CLOCK!=='page' && (CLOCK==='worker' || (/Android/.test(UA) && /Chrome\//.test(UA) && !/; wv\)/.test(UA) && !window.Capacitor)) && window.Worker && HTMLCanvasElement.prototype.transferControlToOffscreen) try{
  ticker = new Worker(URL.createObjectURL(new Blob(['onmessage=()=>requestAnimationFrame(t=>postMessage(t))'], { type:'text/javascript' })));
  ticker.onmessage = e => { workWaits = false; ticks.work++; lastWork = performance.now(); workShift = Math.min(workShift, performance.now()-e.data); onTick(e.data+workShift); };      // у потока свои часы, сдвиг между ними = самый быстрый ответ
  ticker.onerror = () => { ticker = null; };
}catch(e){ ticker = null; }
function askTicks(){
  if(!pageWaits){ pageWaits = true; requestAnimationFrame(now => { pageWaits = false; ticks.page++; if(tickFn && performance.now()-lastWork<40) askTicks(); else onTick(now); }); }
  if(ticker && offscreen && !workWaits){ workWaits = true; ticker.postMessage(0); }
}
function onTick(now){
  if(!tickFn) return;
  const f = tickFn; tickFn = null; f(now);
}
function gameTick(f){ tickFn = f; askTicks(); }
function freeCanvas(){                                     // вне смены: холст без ограничения вместо обычного
  if(offscreen || !ticker || inGame) return;
  try{
    const el = cvsEl.cloneNode(false), off = el.transferControlToOffscreen(), g = off.getContext('2d', { alpha:false }); if(!g) return;
    cvsEl.replaceWith(el); cvsEl = el; cvs = off; ctx = g; offscreen = true;
    off.addEventListener('contextrestored', fitCanvas); fitCanvas();
  }catch(e){ ticker = null; }
}
