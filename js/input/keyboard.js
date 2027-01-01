"use strict";
// Клавиатура и геймпад

const keys = {};
const touchState = { left:false, right:false, jump:false, axis:0 };          // axis: отклонение ползунка от -1 до 1
const gpState = { left:false, right:false, jump:false, prevJump:false, prevPause:false, prevRestart:false };

function pollGamepad(){
  if(!padSeen) return;
  const padsList = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null; for(const p of padsList) if(p && p.connected){ gp = p; break; }
  if(!gp){ gpState.left=gpState.right=gpState.jump=gpState.prevJump=gpState.prevPause=gpState.prevRestart=false; return; }
  const ax = gp.axes[0] || 0;
  gpState.left = ax < -0.35 || !!gp.buttons[14]?.pressed;
  gpState.right = ax > 0.35 || !!gp.buttons[15]?.pressed;
  const jd = !!(gp.buttons[0]?.pressed || gp.buttons[1]?.pressed || gp.buttons[12]?.pressed);
  if(jd && !gpState.prevJump && P) P.jumpBuf = JUMP_BUFFER;
  if(!jd && gpState.prevJump && P && P.vy < 0) P.vy *= 0.45;
  gpState.jump = gpState.prevJump = jd;
  const pd = !!gp.buttons[9]?.pressed; if(pd && !gpState.prevPause && running) togglePause(); gpState.prevPause = pd;
  const rd = !!gp.buttons[8]?.pressed; if(rd && !gpState.prevRestart && running && !live()) startGameCountdown(); gpState.prevRestart = rd;
}

for(const type of ['pointerdown','pointerup','click']) addEventListener(type, initAudio, { passive:true });      // палец даёт право на звук, только когда его отпустили
addEventListener('click', () => { if(!inGame) tryImmersiveFullscreen(); });          // во время смены нельзя: переход в полный экран отменяет касания под пальцами
const KEY_BY_CODE = { KeyA:'a', KeyD:'d', KeyW:'w', KeyR:'r', KeyP:'p' };
const keyName = e => KEY_BY_CODE[e.code] || (e.key||'').toLowerCase();
function dropKeys(){ for(const k in keys) keys[k] = false; }
addEventListener('keydown', e => {
  if(e.target.closest?.('input,select')) return;           // в имени курьера нужны пробел и стрелки
  const k = keyName(e);
  const isJump = k==='w'||k==='arrowup'||k===' '||e.code==='ArrowUp'||e.code==='KeyW'||e.code==='Space';
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k) && (running && !paused || curScreen==='countdownScreen')) e.preventDefault();      // в меню пробел нажимает выбранную кнопку
  if(!keys[k] && isJump && P) P.jumpBuf = JUMP_BUFFER;
  keys[k] = true;
  if(e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if(k==='r' && running && !live()) startGameCountdown();      // гонку с живым соперником заново не начать
  if(k==='p' && running) togglePause();
});
addEventListener('keyup', e => {
  const k = keyName(e); keys[k] = false;
  if((k==='w'||k==='arrowup'||k===' '||e.code==='Space') && P && P.vy < 0) P.vy *= 0.45;
});
