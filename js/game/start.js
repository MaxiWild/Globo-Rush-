"use strict";
// Старт смены: выезд и светофор

let countdownInterval = null;
function clearShiftTimers(){
  if(countdownInterval){ clearInterval(countdownInterval); countdownInterval=null; }
  gid('light').className = ''; cvs.classList.remove('cam');
}
// Шторка выезда: выбранный курьер на своём транспорте, режим и город
function paintDash(){
  const id = currentMode.id, [name, goal] = live() ? online.title() : { classic:['classic','classicDesc'], rush:['rush','rushDesc'], free_roam:['freeRoam','freeRoamDesc'], competition:['compTitle','compDesc'] }[id].map(t);
  gid('dashMode').textContent = name; gid('dashCity').textContent = mapTx(curMap)[0]; gid('dashGoal').textContent = goal;
  swap = horseOut(id) ? spare() : null;                   // тот же транспорт, что будет в смене
  // Силуэт города с его достопримечательностью: тот же дальний слой, что на улице
  const tw = gid('dashTown'), tg = tw.getContext('2d'), k = layerFar.width/2200, kh = layerFar.height/(H-layerFar.top0), top = GROUND_Y-H*.7;
  tw.width = Math.round(W+H*.6)/2; tw.height = Math.round(H*.35);
  tg.drawImage(layerFar, 0, (top-layerFar.top0)*kh, tw.width*2*k, H*.7*kh, 0, 0, tw.width, tw.height);
  tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(62,78,112,.82)'; tg.fillRect(0, 0, tw.width, tw.height);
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
  paintDash(); curtain(beginShift, 'dash');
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
  cvs.style.transformOrigin = `${P.x/W*100}% ${(GROUND_Y-50)/H*100}%`; cvs.classList.add('cam');
  playMp3(Math.random() < 0.5 ? startMp3 : startMp3Alt);
  countdownInterval = setInterval(() => {
    sec--;
    if(sec > 0){ tick(); return; }
    clearInterval(countdownInterval); countdownInterval = null;
    const run = () => { tick(); light.classList.add('go'); cvs.classList.remove('cam'); setTimeout(() => { if(light.classList.contains('go')) light.className = ''; }, 700); startRun(); gatePause(); const go = gid('goFlash'); go.classList.remove('run'); void go.offsetWidth; go.classList.add('run'); };
    live() ? online.go(run) : run();
  }, 1000);
}
gid('restartBtn').onclick = startGameCountdown;
gid('playAgainBtn').onclick = () => live() ? online.again() : startGameCountdown();
