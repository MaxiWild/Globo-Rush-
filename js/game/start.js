"use strict";
// Старт смены: выезд и светофор

let countdownInterval = null;
const DASH_MS = 1900;                                     // сколько видна шторка выезда. В онлайне от неё зависит, за сколько до старта начинать: DASH_MS+3200 в room.js
function clearShiftTimers(){
  if(countdownInterval){ clearInterval(countdownInterval); countdownInterval=null; }
  gid('light').className = ''; cvsEl.classList.remove('cam');
}
// Фон шторки: настоящая улица выбранной карты, два экрана в ширину. Место выбирается так, чтобы под курьером не было оврага, а рядом с надписью стоял ресторан
const DASH_ZOOM = 1.2;                                  // во сколько раз улица на шторке крупнее, чем в игре
let townKey = '';                                        // что уже нарисовано на #dashTown
function paintTown(){
  const key = `${curMap}:${cvs.width}x${cvs.height}`; if(key===townKey) return; townKey = key;
  const wide = Math.ceil(W+H*1.3), solid = (a, b) => grounds.some(g => g.x<=a && g.x+g.w>=b), left = H*.2;      // left = сколько улицы прячется за левым краем
  let x0 = 0, best = 9;
  for(const s of shops) for(let q=.5;q<.95;q+=.03){ const x = s.x-W*q; if(x>0 && x+wide<WORLD_W && solid(x+left, x+left+W*.36+H*.3) && Math.abs(q-.62)<best){ best = Math.abs(q-.62); x0 = x; } }
  const own = [camX, shopsRT, drawDt], kx = cvs.width/W, was = document.createElement('canvas'), out = gid('dashTown'), g = out.getContext('2d'), k = Math.min(1, (weak ? 480 : 720)/cvs.height);      // улица едет, полная чёткость ей не нужна
  was.width = cvs.width; was.height = cvs.height; was.getContext('2d').drawImage(cvs, 0, 0);      // при перезапуске под шторкой ещё видна прошлая смена
  shopsRT = shops.map(s => ({ x:s.x, pending:[] })); drawDt = 0;
  out.width = Math.round(wide*kx*k); out.height = Math.round(cvs.height*k);
  for(let i=0;i*W<wide;i++){
    camX = x0; drawSky(); ctx.save(); ctx.setTransform(1,0,0,1,0,0);
    if(i) ctx.drawImage(skyCache, 2, 0, 2, cvs.height, 0, 0, cvs.width, cvs.height); else ctx.drawImage(skyCache, 0, 0);      // одно солнце, без облаков
    ctx.restore();
    for(const [layer, f] of [[layerFar,.15],[layerNear,.4]]){ camX = (x0*f+i*W)/f; drawLayer(layer, f); }
    camX = x0+i*W; ctx.save(); ctx.translate(-camX, 0); drawWorld(); ctx.restore();
    g.drawImage(cvs, Math.round(i*cvs.width*k), 0, Math.ceil(cvs.width*k), out.height);
  }
  [camX, shopsRT, drawDt] = own; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(was, 0, 0); ctx.restore();
  // дорога улицы стоит там же, где колёса курьера
  out.style.height = `${100*DASH_ZOOM}vh`; out.style.width = `${100*DASH_ZOOM*wide/H}vh`; out.style.top = `${90-(GROUND_Y+12)/H*100*DASH_ZOOM}vh`;
}
// Рисуем улицу заранее, пока игрок выбирает режим: нажатие «играть» не ждёт рисования
let townTimer = 0;
function townSoon(){ clearTimeout(townTimer); townTimer = setTimeout(() => { if(curScreen==='modeScreen' && !busy && !inGame) paintTown(); }, 600); }
// Шторка выезда: выбранный курьер на своём транспорте, режим и город
function paintDash(){
  const id = currentMode.id, [name, goal] = live() ? online.title() : { classic:['classic','classicDesc'], rush:['rush','rushDesc'], free_roam:['freeRoam','freeRoamDesc'], competition:['compTitle','compDesc'] }[id].map(t);
  gid('dashMode').textContent = name; gid('dashCity').textContent = mapTx(curMap)[0]; gid('dashGoal').textContent = goal;
  swap = horseOut(id) ? spare() : null;                   // тот же транспорт, что будет в смене
  paintTown();
  const cv = gid('dashRider'), sheet = rideSheet(), c = vehicle().horse ? 320 : 256, foot = c===320 ? 312 : 252, vh = c===320 ? .235 : .27*(RIDE_K[ride().v] || 1);
  const draw = () => cv.getContext('2d').drawImage(sheet, 2*c, 0, c, c, 0, 0, c, c);
  cv.width = cv.height = c; cv.style.height = `${c*vh}vh`; cv.style.top = `${91-foot*vh}vh`;      // колёса стоят на дороге
  cv.parentElement.style.setProperty('--w', `${c*vh*.97}vh`);
  if(sheet.complete && sheet.naturalWidth) draw(); else sheet.addEventListener('load', draw, { once:true });
}
function startGameCountdown(fromMenu){
  if(busy) return;
  while(giftTake) takeGift();                 // онлайн стартует сам: незабранный подарок засчитывается, а не закрывает дорогу
  if(fromMenu===true) fromOnline = curScreen==='onlineScreen';
  musicAllowed = false;                       // menu music must never play during a shift
  fromMenu===true ? fadeOutMenuMusic(900) : stopMusic();
  initAudio(); tryImmersiveFullscreen();
  paintDash(); curtain(beginShift, 'dash', DASH_MS);
}
function beginShift(){
  clearShiftTimers();
  running=false; paused=false; enemy.active=false; clearTouchButtons(); hideAllScreens();
  stopMusic(); runCountdown();
}
function startRun(){ running=true; paused=false; hideAllScreens(); updateHUD(); if(document.hidden) handleAppBackground(); }      // свернули во время отсчёта: ждём на паузе
function runCountdown(){
  const light = gid('light'), [red, amber, green] = light.querySelectorAll('i'); let sec = 3;
  resetGame(true);                            // build the scene so it is visible during the countdown
  const tick = () => {
    const now = sec===1 ? amber : red;
    red.classList.toggle('lit', sec>0); amber.classList.toggle('lit', sec===1); green.classList.toggle('lit', !sec);
    for(const s of light.querySelectorAll('span')){ s.className = ''; s.textContent = ''; }
    if(sec){ const s = now.firstElementChild; s.textContent = sec; void s.offsetWidth; s.className = 'pop'; }
  };
  showScreen('countdownScreen','flex','fade'); light.className = 'on'; tick();
  cvsEl.style.transformOrigin = `${P.x/W*100}% ${(GROUND_Y-50)/H*100}%`; cvsEl.classList.add('cam');
  playMp3(Math.random() < 0.5 ? startMp3 : startMp3Alt);
  countdownInterval = setInterval(() => {
    sec--;
    if(sec > 0){ tick(); return; }
    clearInterval(countdownInterval); countdownInterval = null;
    const run = () => { tick(); light.classList.add('go'); cvsEl.classList.remove('cam'); setTimeout(() => { if(light.classList.contains('go')) light.className = ''; }, 700); startRun(); gatePause(); const go = gid('goFlash'); go.classList.remove('run'); void go.offsetWidth; go.classList.add('run'); };
    live() ? online.go(run) : run();
  }, 1000);
}
gid('restartBtn').onclick = startGameCountdown;
gid('playAgainBtn').onclick = () => live() ? online.again() : startGameCountdown();
