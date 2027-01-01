"use strict";
// Свои места и размеры кнопок управления: открывается шестернёй в настройках и из меню разработчика

// saveData.settings.pad[режим][кнопка] = [x, y, размер]: середина в процентах экрана, размер 1 = обычный. У кнопок и у ползунка они свои
const PAD_KEYS = { buttons:['btnLeft','btnRight','btnJump'], slider:['slider','btnJump'] }, padMode = () => sliderOn() ? 'slider' : 'buttons';
const PAD_MIN = .6, PAD_MAX = 1.6, PAD_STEP = .1;
const PAD_TX = {
  ru:{ open:'Настроить кнопки', note:'Перетащи кнопки туда, где удобно. Нажми на кнопку и меняй её размер знаками «−» и «+»', near:'Рядом другая кнопка. Сначала отодвинь её', less:'Меньше', more:'Больше', reset:'Сбросить', done:'Готово' },
  uk:{ open:'Налаштувати кнопки', note:'Перетягни кнопки туди, де зручно. Натисни на кнопку й змінюй її розмір знаками «−» і «+»', near:'Поруч інша кнопка. Спочатку відсунь її', less:'Менше', more:'Більше', reset:'Скинути', done:'Готово' },
  pl:{ open:'Ustaw przyciski', note:'Przeciągnij przyciski tam, gdzie ci wygodnie. Dotknij przycisku i zmień jego rozmiar znakami „−” i „+”', near:'Obok jest inny przycisk. Najpierw go odsuń', less:'Mniejszy', more:'Większy', reset:'Resetuj', done:'Gotowe' },
  en:{ open:'Adjust buttons', note:'Drag the buttons wherever they feel right. Tap a button, then resize it with “−” and “+”', near:'Another button is in the way. Move it first', less:'Smaller', more:'Bigger', reset:'Reset', done:'Done' }
};
const padTx = () => PAD_TX[saveData.settings.lang] || PAD_TX.en;
const padNow = () => saveData.settings.pad?.[padMode()], padScale = id => padNow()?.[id]?.[2] || 1;
function applyPad(){
  const pad = padNow(); gid('touchControls').classList.toggle('free', !!pad);
  if(pad) for(const id of PAD_KEYS[padMode()]){ const st = gid(id).style; st.setProperty('--px', pad[id][0]); st.setProperty('--py', pad[id][1]); st.setProperty('--s', padScale(id)); }
  rectsAt = 0; btnRects = sliderRect = null;
}
const padShot = () => Object.fromEntries(PAD_KEYS[padMode()].map(id => {
  const b = gid(id).getBoundingClientRect(), a = gid('touchControls').getBoundingClientRect();
  return [id, [...[(b.left+b.width/2-a.left)/a.width*100, (b.top+b.height/2-a.top)/a.height*100].map(v => +v.toFixed(1)), padScale(id)]];
}));
const setPad = pad => { (saveData.settings.pad ??= {})[padMode()] = pad; applyPad(); };
const padClash = id => { const r = gid(id).getBoundingClientRect(); return PAD_KEYS[padMode()].some(k => { const q = gid(k).getBoundingClientRect(); return k!==id && r.left<q.right && r.right>q.left && r.top<q.bottom && r.bottom>q.top; }); };

let padPick = 'btnJump', padBack = null, padNoteT = 0;       // какую кнопку сейчас меняем; что открыть после редактора
function showPad(){
  const s = padScale(padPick);
  for(const id of ['btnLeft','btnRight','btnJump','slider']) gid(id).classList.toggle('picked', id===padPick);
  gid('padSize').textContent = Math.round(s*100)+'%'; gid('padLess').disabled = s<=PAD_MIN+.01; gid('padMore').disabled = s>=PAD_MAX-.01;
}
function padNote(text){
  clearTimeout(padNoteT); const n = gid('padNote'); n.textContent = text || padTx().note; n.classList.toggle('warn', !!text);
  if(text) padNoteT = setTimeout(padNote, 2500);
}
function resizePad(dir){
  const was = padShot(), old = padNow(), pad = { ...was }, [x, y, s] = was[padPick];
  pad[padPick] = [x, y, +Math.max(PAD_MIN, Math.min(PAD_MAX, s+dir*PAD_STEP)).toFixed(2)]; setPad(pad);
  if(dir>0 && padClash(padPick)){ if(old) setPad(was); else { delete saveData.settings.pad[padMode()]; applyPad(); } padNote(padTx().near); vibrate(40,.3); }      // на соседнюю кнопку не налезает
  else { setPad(padShot()); padNote(); vibrate(12,.3); }
  persistSave(); showPad();
}
function openPad(back=null){
  const tx = padTx(), box = gid('padEdit');
  clearTouchButtons(); padBack = back; padPick = 'btnJump';
  gid('padReset').textContent = tx.reset; gid('padDone').textContent = tx.done; gid('padLess').setAttribute('aria-label', tx.less); gid('padMore').setAttribute('aria-label', tx.more);
  box.append(gid('touchControls')); box.hidden = false; document.body.classList.add('pad-on'); applyPad(); padNote(); showPad();
}
function closePad(){
  if(gid('padEdit').hidden) return false;
  clearTimeout(padNoteT); gid('stage').append(gid('touchControls')); gid('padEdit').hidden = true; document.body.classList.remove('pad-on'); for(const e of document.querySelectorAll('.picked')) e.classList.remove('picked'); applyPad(); return true;
}
function leavePad(){ if(!closePad()) return false; padBack?.(); return true; }      // «Готово» и «Назад»: туда, откуда открыли
gid('padBtn').onclick = () => { vibrate(20,.3); openPad(); };
gid('padLess').onclick = () => resizePad(-1);
gid('padMore').onclick = () => resizePad(1);
gid('padReset').onclick = () => { if(saveData.settings.pad) delete saveData.settings.pad[padMode()]; persistSave(); applyPad(); padNote(); showPad(); vibrate(30,.3); };
gid('padDone').onclick = leavePad;
gid('padEdit').addEventListener('pointerdown', e => {
  e.stopPropagation(); const el = e.target.closest('.tbtn,#slider'), box = gid('padEdit'); if(!el || box.querySelector('.drag')) return;      // двигается одна кнопка за раз
  const was = padShot(), had = !!padNow(), b = el.getBoundingClientRect(), a = gid('touchControls').getBoundingClientRect(), dx = b.left+b.width/2-e.clientX, dy = b.top+b.height/2-e.clientY;
  padPick = el.id; showPad(); el.classList.add('drag'); let bad = false, moved = false;
  const move = v => {
    if(v.pointerId!==e.pointerId || !moved && Math.hypot(v.clientX-e.clientX, v.clientY-e.clientY)<5) return;      // просто выбрали кнопку: она стоит на месте
    moved = true; setPad({ ...was, [el.id]:[(v.clientX+dx-a.left)/a.width*100, (v.clientY+dy-a.top)/a.height*100, was[el.id][2]] });
    el.classList.toggle('bad', bad = padClash(el.id));
  };
  const end = v => {
    if(v.pointerId!==e.pointerId) return;
    for(const [t, f] of [['pointermove',move],['pointerup',end],['pointercancel',end]]) removeEventListener(t, f, true);
    el.classList.remove('drag','bad');
    if(moved){ if(!bad) setPad(padShot()); else if(had) setPad(was); else { delete saveData.settings.pad[padMode()]; applyPad(); } persistSave(); }      // на другую кнопку поставить нельзя: возвращается на место
    vibrate(bad ? 40 : 12, .3);
  };
  for(const [t, f] of [['pointermove',move],['pointerup',end],['pointercancel',end]]) addEventListener(t, f, true);
});
