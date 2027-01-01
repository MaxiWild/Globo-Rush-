"use strict";
// Касания: кнопки и ползунок

const btnLeftEl = gid('btnLeft'), btnRightEl = gid('btnRight'), btnJumpEl = gid('btnJump');
const activePointers = new Map();
let btnRects = null;
function refreshBtnRects(){
  btnRects = {
    left: btnLeftEl?.getBoundingClientRect() || null,
    right: btnRightEl?.getBoundingClientRect() || null,
    jump: btnJumpEl?.getBoundingClientRect() || null
  };
}
function distToRect(r, x, y){ return r ? Math.hypot(Math.max(r.left-x,0,x-r.right), Math.max(r.top-y,0,y-r.bottom)) : Infinity; }
// Touch control taken from the second project: one entry per finger (pointerId),
// the nearest button wins, the current one gets a small bonus so the thumb does not flicker
const TOUCH_PAD = { jump:150, left:70, right:70 }, HIT_HYSTERESIS = 18;
let rectsAt = 0;
function hitTestButton(x, y, held){
  if(!btnRects || performance.now()-rectsAt > 250){ rectsAt = performance.now(); refreshBtnRects(); }
  let best = null, bestD = Infinity;
  for(const name of ['left','right','jump']){
    let d = distToRect(btnRects[name], x, y);
    if(d > TOUCH_PAD[name]) continue;
    if(name === held) d = Math.max(0, d-HIT_HYSTERESIS);
    if(d < bestD){ best = name; bestD = d; }
  }
  return best;
}
const sliderEl = gid('slider'), knobEl = gid('knob'), sliderOn = () => saveData.settings.control==='slider', DEAD_ZONE = .12;
let sliderRect = null;
// Сторона экрана выбирается в момент касания, дальше палец может уезжать куда угодно
function sliderTouch(ptr, down){
  if(!sliderRect || performance.now()-rectsAt > 250){ rectsAt = performance.now(); sliderRect = sliderEl.getBoundingClientRect(); refreshBtnRects(); }
  if(!ptr.btn){                                          // ползунок можно переставить и вправо: прыжок тогда на другой половине, а сама кнопка прыжка работает везде
    const mid = innerWidth/2, own = (ptr.x>mid) === (sliderRect.left+sliderRect.width/2>mid);
    ptr.btn = !own || distToRect(btnRects.jump, ptr.x, ptr.y)<distToRect(sliderRect, ptr.x, ptr.y) && distToRect(btnRects.jump, ptr.x, ptr.y)<12 ? 'jump' : 'slide';
  }
  if(ptr.btn==='jump'){ down.jump = true; return; }
  down.axis = Math.max(-1, Math.min(1, (ptr.x-sliderRect.left-sliderRect.width/2)/((sliderRect.width-sliderRect.height)/2)));
  down.held = true; down.left = down.axis < -DEAD_ZONE; down.right = down.axis > DEAD_ZONE;
}
function moveKnob(axis, held){ if(sliderRect) knobEl.style.transform = `translateX(${axis*(sliderEl.offsetWidth-sliderEl.offsetHeight)/2}px)`; sliderEl.classList.toggle('held', held); }
// Сила разгона: у кнопок всегда полная, у ползунка зависит от отклонения
function throttle(){
  if(!sliderOn() || !touchState.axis) return 1;
  return .2+.8*Math.max(0, Math.abs(touchState.axis)-DEAD_ZONE)/(1-DEAD_ZONE);
}
function recomputeTouchState(){
  const prevJ = touchState.jump, down = { left:false, right:false, jump:false, axis:0 };
  for(const ptr of activePointers.values()){
    if(sliderOn()){ sliderTouch(ptr, down); continue; }
    ptr.btn = hitTestButton(ptr.x, ptr.y, ptr.btn);
    if(ptr.btn) down[ptr.btn] = true;
  }
  if(down.jump && !prevJ && P) P.jumpBuf = JUMP_BUFFER;
  if(!down.jump && prevJ && P && P.vy < 0) P.vy *= 0.45;
  if(sliderOn()) moveKnob(down.axis, !!down.held);
  touchState.left = down.left; touchState.right = down.right; touchState.jump = down.jump; touchState.axis = down.axis;
  btnLeftEl?.classList.toggle('active', down.left); btnRightEl?.classList.toggle('active', down.right);
  if(down.jump && !prevJ) flashJump();
}

let jumpFlash = 0;
function flashJump(){
  btnJumpEl?.classList.add('active'); clearTimeout(jumpFlash);
  jumpFlash = setTimeout(() => btnJumpEl?.classList.remove('active'), 140);
}
function onPointerDown(e){
  if(e.pointerType === 'mouse' || e.target.closest?.('button,select,input,.screen')) return;
  e.preventDefault();
  const ptr = { x:e.clientX, y:e.clientY, btn:null };
  activePointers.set(e.pointerId, ptr);
  recomputeTouchState();
  if(ptr.btn === 'jump' && P){ P.jumpBuf = JUMP_BUFFER; flashJump(); }
}
function onPointerMove(e){
  let ptr = activePointers.get(e.pointerId);
  if(!ptr){                                                      // палец на экране, но был потерян: подхватить его снова
    if(!running || paused || e.pointerType==='mouse' || !e.buttons || e.target.closest?.('button,select,input,.screen')) return;
    activePointers.set(e.pointerId, ptr = { btn:null });
  }
  ptr.x = e.clientX; ptr.y = e.clientY; recomputeTouchState();
}
function onPointerUp(e){ if(activePointers.delete(e.pointerId)) recomputeTouchState(); }
addEventListener('pointerdown', onPointerDown, { passive:false });
addEventListener('pointermove', onPointerMove, { passive:true });
addEventListener('pointerup', onPointerUp, { passive:true });
addEventListener('pointercancel', onPointerUp, { passive:true });
// Safety net: if a lift was lost, drop every finger that the screen no longer reports.
// Each real touch can confirm only one stored finger.
function reconcile(e){
  const free = Array.from(e.touches);
  let changed = false;
  for(const [id, p] of activePointers){
    let best = -1, bestD = 80;
    free.forEach((t,i) => { const d = Math.hypot(t.clientX-p.x, t.clientY-p.y); if(d < bestD){ best = i; bestD = d; } });
    if(best < 0){ activePointers.delete(id); changed = true; } else free.splice(best,1);
  }
  if(changed) recomputeTouchState();
}
// no scrolling or zooming under the thumbs, otherwise the browser cancels the pointer
for(const type of ['touchstart','touchmove']) addEventListener(type, e => {
  if(inGame && e.cancelable && !e.target.closest?.(type==='touchstart' ? 'button,select,input,.screen,#ask' : '.screen,#ask')) e.preventDefault();
  reconcile(e);
}, { passive:false });
addEventListener('touchend', e => {
  if(inGame && e.cancelable && !e.target.closest?.('button,select,input,.screen,#ask')) e.preventDefault();   // stops double-tap
  reconcile(e);
}, { passive:false });
addEventListener('touchcancel', reconcile, { passive:true });
addEventListener('dblclick', e => e.preventDefault());
addEventListener('contextmenu', e => { if(inGame) e.preventDefault(); });
const laterRects = () => setTimeout(refreshBtnRects, 250);
for(const type of ['resize','orientationchange']) addEventListener(type, laterRects, { passive:true });
document.addEventListener('fullscreenchange', laterRects);
function clearTouchButtons(){ activePointers.clear(); touchState.left=touchState.right=touchState.jump=false; touchState.axis=0; moveKnob(0, false); btnLeftEl?.classList.remove('active'); btnRightEl?.classList.remove('active'); btnJumpEl?.classList.remove('active'); }

const left  = () => keys['a'] || keys['arrowleft'] || touchState.left || gpState.left;
const right = () => keys['d'] || keys['arrowright'] || touchState.right || gpState.right;
