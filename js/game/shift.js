"use strict";
// Начало и конец смены, итоги, износ, деньги

// «Завершить смену» раньше времени: заработок остаётся минус штраф, но бонусов, рекорда и победы нет
const EARLY_FINE = 20;
const earlyFine = () => freeRide() || earningsPLN<EARLY_FINE ? 0 : EARLY_FINE;
const EARLY_TX = {
  ru:{ fine:'штраф', label:'СМЕНА ЗАКОНЧЕНА РАНЬШЕ' }, uk:{ fine:'штраф', label:'ЗМІНУ ЗАВЕРШЕНО РАНІШЕ' },
  pl:{ fine:'kara', label:'ZMIANA ZAKOŃCZONA WCZEŚNIEJ' }, en:{ fine:'fine', label:'SHIFT ENDED EARLY' }
};
const earlyTx = () => EARLY_TX[saveData.settings.lang] || EARLY_TX.en;
function renderPause(){
  const dev = gid('pauseDevBtn'); dev.hidden = !devOpen || live(); dev.lastElementChild.textContent = devTx()[4];
  const fine = earlyFine();
  gid('pauseFine').textContent = fine ? `−${fine} ${CUR}` : ''; gid('pauseLost').textContent = freeRide() || live() || earningsPLN<.5 ? '' : `−${Math.round(earningsPLN)} ${CUR}`;
}
function endShiftNow(){
  if(freeRide()) return finishShift();
  const fine = earlyFine(); earningsPLN = +(earningsPLN-fine).toFixed(2); finishShift(true, fine);
}
// Рекорды у каждой карты свои, лучший из всех карт остаётся в профиле. Возвращает true, если на этой карте новый рекорд
function bookRecord(early){
  const st = saveData.stats, m = mapStats();
  if(currentMode.id==='classic' && delivered>=currentMode.goalDeliveries){
    if(st.bestClassicTime===null || shiftT<st.bestClassicTime) st.bestClassicTime = shiftT;
    if(m.classic && shiftT>=m.classic) return false;
    m.classic = shiftT; return true;
  }
  if(currentMode.id==='rush' && !early){
    if(earningsPLN>st.bestRushEarned) st.bestRushEarned = earningsPLN;
    if(earningsPLN<=m.rush) return false;
    m.rush = earningsPLN; return true;
  }
  return false;
}
function finishShift(early=false, fine=0){
  running=false; paused=false; enemy.active=false; clearTouchButtons(); muteScooterSound();
  const twice = !freeRide() && delivered>0 && freshLeft()>0, k = twice ? 2 : 1;
  if(twice) saveData.fresh = { day:today(), n:FRESH_SHIFTS-freshLeft()+1 };
  bookShift(true, k);
  const st = saveData.stats, clean = fallsThisShift===0 && delivered>0;
  if(!early) st.shifts = (st.shifts||0) + 1;
  if(clean && !early) st.cleanShifts = (st.cleanShifts||0)+1;
  if(delivered>=5 && !early){ track('shift',1); if(clean) track('clean',1); if(!freeRide()) addXp(k*(XP.shift+(clean ? XP.clean : 0))); }
  if(currentMode.id==='rush' && !early) track('rush', earningsPLN);
  if(currentMode.id==='classic' && delivered>=currentMode.goalDeliveries) track('classic', shiftT);
  let compRes = null;
  if(currentMode.rival || live()){
    compRes = live() ? online.result() : early ? 'lose' : delivered>rivalDelivered ? 'win' : (delivered===rivalDelivered ? 'draw' : 'lose');
    if(compRes==='win' && (!live() || delivered>=3)){ st.compWins=(st.compWins||0)+1; track('win',1); addXp(k*XP.win); }
  }
  const newRecord = bookRecord(early); if(compRes==='win' && currentMode.id==='competition') mapStats().wins++;
  persistSave(); updateSaveUI(); renderChallenges();

  gid('endTimeLabel').textContent = compRes ? live() ? online.endLabel() : `${saveData.profile.name} : ${t('rivalLabel')}` : currentMode.id==='rush' ? t('rushResultLabel') : currentMode.id==='free_roam' ? t('freeResultLabel') : early ? earlyTx().label : t('timeToComplete');
  gid('completionTime').textContent = compRes ? live() ? online.score().slice(0,2).join(' : ') : `${delivered} : ${rivalDelivered}` : currentMode.id==='rush' ? formatPLN(earningsPLN) : formatTime(shiftT);
  gid('endTitle').textContent = compRes ? (compRes==='win'?'🏆 ':compRes==='draw'?'🤝 ':'😞 ') + t(compRes==='win'?'youWin':compRes==='draw'?'drawRes':'youLose') : t('shiftComplete');
  { const h = gid('endTitle'), [flag] = h.textContent.split(' '); h.textContent += ' '+flag; }      // такой же значок и после текста
  const won = [shiftBonus && `+${shiftBonus} ${CUR}`, shiftGems && `+${shiftGems} 💎`].filter(Boolean).join(' ');
  const rk = rankNow(), up = rk<rankAt(shiftXp0), opened = up ? rankItems(rk, rankAt(shiftXp0)-1).map(i => i.name).join(', ') : '';
  gid('endTiles').innerHTML = [['📦', delivered+(currentMode.goalDeliveries && !(live() && online.timed()) ? '/'+currentMode.goalDeliveries : ''), t('delivered')], ['💰', formatPLN(earningsPLN), t('totalEarnedEnd')],
    fine ? ['💸', `−${fine} ${CUR}`, earlyTx().fine] : ['📊', formatPLN(earningsPLN/Math.max(1,delivered)), t('avgEarnedEnd')], won && ['🏅', won, t('challenges').replace('🏅 ','')],
    up ? ['🎖️', fill(rankTx().up, { r:rk }), `${rankTx().open} ${opened}`, 'rank-up'] : ['⭐', `+${saveData.xp-shiftXp0}`, `${twice ? rankTx().twice : rankTx().got}, ${rankLabel(rk).toLowerCase().replace(" ", "\u00a0")}`]]
    .filter(Boolean).map(([icon, v, label, cls='']) => `<div class="tile ${cls}"><i>${icon}</i><b>${v}</b><span>${label.replace(':','')}</span></div>`).join('');
  gid('rainLayer').style.display = 'none'; rainShown = '';      // под экраном итогов ничего не рисуется
  blurGame(); showScreen('endScreen'); fitTiles(); if(live()) online.ended(); online.mark?.(); online.publish?.();
  sfx.finish(); updateHUD();
  if(newRecord) celebrate(true); else clearRecord();
  if(up || stepAt(saveData.xp)>saveData.stepSeen) setTimeout(nextGift, newRecord ? 2200 : 900);
}
// Число, которое не помещается в плитку, уменьшается до её ширины
function fitTiles(){
  for(const b of document.querySelectorAll('#endTiles b')){ b.style.fontSize = ''; const w = b.parentElement.clientWidth-10; if(b.scrollWidth>w || b.offsetWidth>w) b.style.fontSize = Math.max(9, parseFloat(getComputedStyle(b).fontSize)*w/Math.max(b.scrollWidth, b.offsetWidth))+'px'; }
}
// Последний кадр смены, размытый один раз: дальше это обычная картинка, она не нагружает телефон
function blurGame(){
  const src = gid('c'), out = gid('endBlur'), g = out.getContext('2d');
  out.width = 320; out.height = Math.max(1, Math.round(320*src.height/src.width));
  const w = out.width, h = out.height, tiny = document.createElement('canvas'), q = tiny.getContext('2d');
  g.drawImage(src, 0, 0, w, h);
  for(const k of [2, 4, 8, 6]){                          // уменьшить и растянуть: размывает и там, где нет ctx.filter
    tiny.width = Math.ceil(w/k); tiny.height = Math.ceil(h/k); q.imageSmoothingQuality = g.imageSmoothingQuality = 'high';
    q.drawImage(out, 0, 0, tiny.width, tiny.height); g.drawImage(tiny, 0, 0, w, h);
  }
  g.fillStyle = 'rgba(8,11,17,.38)'; g.fillRect(0, 0, w, h);
}
let recordTimers = [];
function clearRecord(){
  recordTimers.forEach(clearTimeout); recordTimers = [];
  gid('recordStamp').classList.remove('show');
  gid('confetti').replaceChildren();
}
function celebrate(record){
  const stamp = gid('recordStamp'), kept = !record && stamp.classList.contains('show');
  clearRecord(); if(kept) stamp.classList.add('show');      // поздравление с рангом не стирает печать рекорда
  const later = (ms, fn) => recordTimers.push(setTimeout(fn, ms));
  later(700, () => {
    if(record) gid('recordStamp').classList.add('show');
    [523,659,784,1047].forEach((f,i) => later(i*110, () => tone(f,.22,'triangle',.13)));
    const colors = ['#ff4d4d','#ffd044','#4dd0ff','#7CFC90','#c77dff','#fff'], box = gid('confetti');
    for(let i=0;i<90;i++){
      const c = document.createElement('i');
      c.style.cssText = `left:${Math.random()*100}%;background:${colors[i%colors.length]};--dx:${(Math.random()-.5)*160}px;--rot:${360+Math.random()*900}deg;animation-duration:${1.8+Math.random()*1.6}s;animation-delay:${Math.random()*.7}s`;
      box.appendChild(c);
    }
    later(4500, () => box.replaceChildren());
  });
}

function resetGame(preview){
  checkTime();
  tuneGfx();
  bookShift(); clearRecord(); ensureDaily(); shiftGems = shiftBonus = 0; shiftXp0 = saveData.xp; rowCount = 0; rowKm = 0;
  swap = horseOut(currentMode.id) ? spare() : null; gait = 0; hoofAt = -1;
  wearOf(ride().v).e = chargeOf(ride().v); RS = null; shiftBooked = false;
  rebuildLevelHeights(); clearTouchButtons();
  Object.assign(P, { floorY:GROUND_Y, x:150, y:GROUND_Y, vx:0, vy:0, facing:1, onGround:true, standOn:null, animT:0, coyote:0, jumpBuf:0, landT:0, prevY:GROUND_Y, accelerating:false, boostT:0, freezeT:0 });
  shopsRT = shops.map(s => ({x:s.x, pending:[]})); orders=[]; particles=[]; popups=[];
  earningsPLN=0; delivered=0; rivalDelivered=0; banked=0; fallsThisShift=0; shiftT=0; camX=0; orderTimer=8; exhaustTimer=0; cp={x:150, y:GROUND_Y};
  for(const p of pads) p.wasInside=false;
  if(live()) online.reset();
  noOrdersSoundPlayed=false; noOrdersTimer=0;
  rainActive=false; rainEndAt=0; rainNextAt=(20+rnd()*40)*(T.rain||1); rainTransition=0; rainTransitionDir=0;
  enemy.active=false; enemy.carried=[]; enemy.stunT=0; enemy.stunImm=0; enemy.vx=0; enemy.vy=0; enemy.facing=-1; enemy.nextSpawnAt=hasEnemy()?0:999999;
  resetFeatures(); if(T.land) popups.push({ x:270, y:GROUND_Y-215, txt:`${T.icon} ${mapTx(curMap)[1]}`, t:5, c:'#ffd54f', still:1 }, { x:270, y:GROUND_Y-190, txt:THEMES[curMap].pigeons && !T.pigeons ? '' : mapTx(curMap)[2], t:5, c:'#fff', still:1 });      // ночью голубей нет
  recalcPendingCount(); recalcTargetedCustomers(); recalcCustomerOrdersMap();
  spawnOrder(); spawnOrder(); calmStreet();
  for(camX=0; camX<WORLD_W; camX+=W) drawWorld();          // подготовить картинки улицы до старта, чтобы не дёргалось в пути
  camX=0; warmUp();
  paused=false; inGame=true; document.body.classList.add('in-game');
  if(!preview){ running=true; hideAllScreens(); online.mark?.(); }
  gid('restartBtn').style.display = live() ? 'none' : '';
  gid('pauseEndShiftBtn').style.display = live() ? 'none' : 'inline-flex';
  updateHUD();
}

function addMoney(v){ saveData.wallet = Math.max(0, +(saveData.wallet+v).toFixed(2)); }
let wearTicks = 0, kmPart = 0, rowCount = 0, rowKm = 0;           // row* = доставки и км без падений в этой смене
function wearTick(dt){
  const v = vehicle(), id = ride(), w = wearOf(id.v), px = Math.abs(P.vx)*dt;
  if(P.onGround) w.c = clamp100(w.c - px/1000*.07*v.wear*wearK());
  if(spanOf(v)) w.e = clamp100(w.e - px/KM/spanOf(v)*100);
  hurt((rainActive && !hardy() ? .04 : .025)*dt);          // под дождём силы уходят быстрее
  kmPart += px/KM;
  if(++wearTicks%8===0){ RS = rideStats(); track('km',kmPart); if(v.range) track('ekm',kmPart); track('kmrow', rowKm += kmPart); kmPart = 0; }
  if(wearTicks%600===0){ wearOf(ride().v).t = Date.now(); if(window.requestIdleCallback) requestIdleCallback(persistSave, { timeout:2000 }); else setTimeout(persistSave, 0); }
}
// Заряд в гараже растёт от времени последней записи
function saveRide(){ wearOf(ride().v).t = Date.now(); persistSave(); }
// Заработок получают за смену, доведённую до конца. В свободной езде концом считается и выход
let banked = 0, shiftBooked = true;
function bank(){                                         // в статистику и рейтинг друзей заработок идёт без ползунка оплаты
  const sum = +(earningsPLN-banked).toFixed(2); banked = earningsPLN; if(!sum) return;
  addMoney(sum); saveData.stats.totalEarned = Math.max(0, +(saveData.stats.totalEarned+sum/shiftTune('pay')).toFixed(2));
  if(sum>0){ track('earn', sum); if(freeRide()) track('efree', sum); }
}
const freeRide = () => currentMode.id==='free_roam';
function bookShift(done, k=1){
  if(shiftBooked) return; shiftBooked = true;
  if(done || freeRide()){ bank(); addXp(delivered*(freeRide() ? XP.free : k*XP.order)); }
  saveData.stats.totalDelivered += delivered; if(freeRide()){ saveData.stats.freeDelivered += delivered; mapStats().free += delivered; } saveRide();
}
