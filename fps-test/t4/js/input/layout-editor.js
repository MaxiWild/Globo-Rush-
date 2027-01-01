"use strict";
// Свои места кнопок управления (из меню разработчика)

// Свои места кнопок: saveData.dev.pad[режим][кнопка] = [x, y], середина в процентах экрана. У кнопок и у ползунка они свои
const PAD_KEYS = { buttons:['btnLeft','btnRight','btnJump'], slider:['slider','btnJump'] }, padMode = () => sliderOn() ? 'slider' : 'buttons';
function applyPad(){
  const pad = saveData.dev.pad?.[padMode()]; gid('touchControls').classList.toggle('free', !!pad);
  if(pad) for(const id of PAD_KEYS[padMode()]){ gid(id).style.setProperty('--px', pad[id][0]); gid(id).style.setProperty('--py', pad[id][1]); }
  rectsAt = 0; btnRects = sliderRect = null;
}
const padShot = () => Object.fromEntries(PAD_KEYS[padMode()].map(id => {
  const b = gid(id).getBoundingClientRect(), a = gid('touchControls').getBoundingClientRect();
  return [id, [(b.left+b.width/2-a.left)/a.width*100, (b.top+b.height/2-a.top)/a.height*100].map(v => +v.toFixed(1))];
}));
function openPad(){
  const tx = devTx(), box = gid('padEdit'), [hint, reset, done] = box.querySelector('.pad-bar').children;
  clearTouchButtons(); hint.textContent = tx[18]; reset.textContent = tx[7]; done.textContent = tx[3];
  box.append(gid('touchControls')); box.hidden = false; document.body.classList.add('pad-on'); applyPad();
  reset.onclick = () => { if(saveData.dev.pad) delete saveData.dev.pad[padMode()]; persistSave(); applyPad(); vibrate(30,.3); };
  done.onclick = () => { closePad(); openDev(); };
}
function closePad(){
  if(gid('padEdit').hidden) return false;
  gid('stage').append(gid('touchControls')); gid('padEdit').hidden = true; document.body.classList.remove('pad-on'); applyPad(); return true;
}
gid('padEdit').addEventListener('pointerdown', e => {
  e.stopPropagation(); const el = e.target.closest('.tbtn,#slider'), box = gid('padEdit'); if(!el || box.querySelector('.drag')) return;      // двигается одна кнопка за раз
  const dev = saveData.dev, m = padMode(), was = padShot(), b = el.getBoundingClientRect(), a = gid('touchControls').getBoundingClientRect(), dx = b.left+b.width/2-e.clientX, dy = b.top+b.height/2-e.clientY;
  (dev.pad ??= {})[m] = { ...was }; applyPad(); el.classList.add('drag'); let bad = false;
  const move = v => {
    if(v.pointerId!==e.pointerId) return;
    dev.pad[m][el.id] = [(v.clientX+dx-a.left)/a.width*100, (v.clientY+dy-a.top)/a.height*100]; applyPad();
    const r = el.getBoundingClientRect(); bad = PAD_KEYS[m].some(id => { const q = gid(id).getBoundingClientRect(); return id!==el.id && r.left<q.right && r.right>q.left && r.top<q.bottom && r.bottom>q.top; });
    el.classList.toggle('bad', bad);
  };
  const end = v => {
    if(v.pointerId!==e.pointerId) return;
    for(const [t, f] of [['pointermove',move],['pointerup',end],['pointercancel',end]]) removeEventListener(t, f, true);
    el.classList.remove('drag','bad'); if(dev.pad?.[m]) dev.pad[m] = bad ? was : padShot();      // на другую кнопку поставить нельзя: возвращается на место
    applyPad(); persistSave(); vibrate(bad ? 40 : 12, .3);
  };
  for(const [t, f] of [['pointermove',move],['pointerup',end],['pointercancel',end]]) addEventListener(t, f, true);
});
