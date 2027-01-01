"use strict";
// Игровой цикл: шаг физики, кадр, счётчик FPS

let last = performance.now(), acc = 0, lastRender = 0, slowT = 0, quick = 0, is120 = false, test = 0, testFast = 0, skipped = false;
let pace = 1/60, paceWas = 0, scaleWas = renderScale, scaleLock = false;      // средний кадр сейчас и до последнего снижения чёткости
const prevS = new Float64Array(6), curS = new Float64Array(6); let snapped = false;
const readPos = o => { o[0]=P.x; o[1]=P.y; o[2]=camX; o[3]=enemy.x; o[4]=enemy.y; o[5]=mover.x; };
const mix = (i, a) => Math.abs(curS[i]-prevS[i])>60 ? curS[i] : prevS[i]+(curS[i]-prevS[i])*a;   // no blending across respawns
const snapshot = () => { readPos(prevS); snapped = true; };
function renderSmooth(a){
  if(!snapped || a>=1){ render(); return; }
  readPos(curS);
  P.x=mix(0,a); P.y=mix(1,a); camX=mix(2,a); enemy.x=mix(3,a); enemy.y=mix(4,a); mover.x=mix(5,a);
  render();
  P.x=curS[0]; P.y=curS[1]; camX=curS[2]; enemy.x=curS[3]; enemy.y=curS[4]; mover.x=curS[5];
}
let fpsFrames = 0, fpsSince = 0;
function countFps(tnow, drawn){
  const box = gid('fpsBox'), on = !!saveData.dev.fps && inGame;
  if(box.hidden === on){ box.hidden = !on; fpsFrames = 0; fpsSince = tnow; }
  if(!on) return;
  if(drawn) fpsFrames++;
  if(tnow - fpsSince >= 500){ box.textContent = `${Math.round(fpsFrames*1000/(tnow-fpsSince))} FPS${renderScale!==1 ? ` · ${Math.round(renderScale*100)}%` : ''}`; fpsFrames = 0; fpsSince = tnow; }
}
document.addEventListener('visibilitychange', () => { last = performance.now(); acc = 0; redraw = true; if(!document.hidden) probeScreen(2000); });
function frame(tnow){
  if(inGame) gameTick(frame); else setTimeout(() => requestAnimationFrame(frame), 100);      // в меню рисовать нечего, процессор отдыхает
  pollGamepad();
  const fair = live(), ft = Math.min((tnow - last)/1000, fair ? .5 : .1); last = tnow;
  if(inGame && (!is120 || screenSlow)){ quick += ((ft<.0095)-quick)*.02; if(quick>.35){ is120 = true; foundFast(); } }      // в онлайне пропущенный кадр догоняем, иначе игрок с фризами едет медленнее соперника
  if(running && !paused){
    acc += ft; let steps = 0;
    while(acc >= STEP && running && steps < (fair ? 64 : 8)){ snapshot(); update(STEP); acc -= STEP; steps++; }
    if(acc >= STEP) acc = 0;
    // Если телефон не успевает: сначала 60 кадров вместо 120, потом меньше чёткость.
    // Перед этим проверка: 12 тактов рисуем через один. Пришёл такт раньше 9,5 мс, значит экран даёт 120, а не тянет телефон. Иначе частоту опустил сам экран (энергосбережение)
    if(test){ if(skipped && ft<.0095) testFast++; if(!--test){ if(testFast>2) tooHeavy(); else { screenSlow = true; screenHz = 60; quick = 0; } showHz(); } }
    // Если и на самой низкой кадры не ускорились (телефон держит 30 кадров ради батареи), чёткость возвращается
    pace += (Math.min(ft, .1)-pace)*.02; playT += ft; if(pace < .0175){ scaleLock = false; paceWas = 0; }
    const late = pace > .0185, hot = !!gfx.fast && want120() && pace > .01;      // меньше 100 кадров при выбранных 120
    slowT = playT<2 ? 0 : late || hot ? slowT+ft : Math.max(0, slowT-ft);      // первые 2 секунды смены всё догружается, рывки там не в счёт
    if(slowT > (late ? 1.5 : 4)){
      slowT = 0;
      if(hot){ if(!test){ test = 12; testFast = 0; } }
      else if(!scaleLock && !ownRes()){
        if(renderScale > .6){                              // вниз до ровных кадров: один шаг бывает не виден, потому что экран ждёт целый кадр
          if(!paceWas){ paceWas = pace; scaleWas = renderScale; }
          renderScale = tried || Math.max(.6, renderScale*(pace > .026 ? .7 : .8)); if(tried){ gfx.top = tried; tried = 0; }      // проба выше не удалась, возвращаемся
          lite = renderScale<.9; dropped = true; gfx.good = 0; fitCanvas();
        } else if(paceWas && pace > paceWas*.93){ renderScale = scaleWas; paceWas = 0; scaleLock = true; fitCanvas(); }
        gfx.s = renderScale; saveGfx();
      }
    }
  }
  else muteScooterSound();
  // Экран показывает кадр только в свой такт, поэтому берём ближайший такт к нужной частоте, а не следующий за ней:
  // на 90 Гц при 60 рисуем каждый такт, иначе выходило бы 45
  const gap = paused ? 66 : (want120() ? 1000/120 : 1000/60)*.58;
  skipped = test>0 && test%2===0;
  const drawn = !skipped && inGame && curScreen!=='endScreen' && tnow - lastRender >= gap && (redraw || !paused || gid('ask').hidden);      // на паузе под открытым окном улица стоит: телефон занят только окном
  if(drawn){ redraw = false; renderSmooth(running && !paused ? acc/STEP : 1); lastRender = tnow; }
  countFps(tnow, drawn);
}
requestAnimationFrame(frame);
probeScreen(6000);
