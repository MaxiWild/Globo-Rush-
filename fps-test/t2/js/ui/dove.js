"use strict";
// Голубь над меню

/* Голубь пролетает над меню раз в DOVE_GAP, за тап платит от 2 до 5. Оплат за день не больше DOVE_MAX, потом до завтра не прилетает */
const DOVE_MIN = 2, DOVE_TOP = 5, DOVE_MAX = 20, DOVE_GAP = 120e3, dove = gid('dove');
let doveTimer = null, doveNext = Date.now()+20e3;
const doveLeft = () => DOVE_MAX - (saveData.dove.day===today() ? saveData.dove.n : 0);
// Где он летает: все разделы меню, кроме профиля, смены с её экранами и поиска соперника
const doveOk = () => !!curScreen && !inGame && !['splashScreen','profileScreen','countdownScreen','pauseScreen','endScreen'].includes(curScreen) && !(curScreen==='onlineScreen' && ['wait','found'].includes(gid('onlineScreen').dataset.part));
function doveStop(){ clearTimeout(doveTimer); doveTimer = null; dove.hidden = true; }
function doveSoon(){ doveStop(); doveTimer = setTimeout(doveGo, Math.max(3e3+Math.random()*3e3, Math.min(DOVE_GAP, doveNext-Date.now()))); }
function doveCheck(){ if(!doveOk()) doveStop(); else if(!doveTimer && dove.hidden) doveSoon(); }      // из раздела в раздел он летит дальше
function doveGo(){
  doveTimer = null; if(!doveOk() || doveLeft()<=0) return;
  if(document.hidden || busy || giftTake || !gid('ask').hidden || document.body.classList.contains('intro')) return doveSoon();
  doveNext = Date.now()+DOVE_GAP;
  dove.querySelectorAll('em,u').forEach(e => e.remove());
  dove.style.transform = ''; dove.className = Math.random()<.5 ? 'rev' : ''; dove.style.setProperty('--at', `${15+Math.random()*50}vw`); dove.hidden = false;
}

dove.onanimationend = e => { if(e.target===dove) doveSoon(); };
addEventListener('pointerdown', e => {
  if(dove.hidden || dove.classList.contains('hit') || doveLeft()<=0 || !doveOk() || !gid('ask').hidden || !gid('gift').hidden) return;
  const { left:x, top:y } = dove.getBoundingClientRect(), dx = e.clientX-x, dy = e.clientY-y; if(dx<0 || dy<0 || dx>104 || dy>80) return;
  if(e.target.closest?.('.menu-corner-btn,#purse,#exchange,#onCall') || e.target.closest?.('button') && !(dx>14 && dx<90 && dy>4 && dy<63)) return;      // угловые кнопки важнее, остальные важнее его полей
  const eat = c => { c.preventDefault(); c.stopPropagation(); }; addEventListener('click', eat, { capture:true, once:true }); setTimeout(() => removeEventListener('click', eat, true), 450);      // кнопка под голубем не нажмётся
  const pay = gain(DOVE_MIN+Math.floor(Math.random()*(DOVE_TOP-DOVE_MIN+1)));
  dove.classList.add('hit'); dove.style.transform = `translate3d(${x}px,0,0)`;
  saveData.dove = { day:today(), n:DOVE_MAX-doveLeft()+1 }; addMoney(pay); persistSave(); updatePurse(true);
  if(!calm.matches) for(let i=0;i<7;i++){ const f = document.createElement('em'), a = i/7*6.28; f.style.cssText = `--x:${Math.cos(a)*(34+i*5)|0}px;--y:${Math.sin(a)*30+34|0}px;--r:${i*70-200}deg`; dove.append(f); }
  const u = document.createElement('u'); u.textContent = `+${pay} ${CUR}`; dove.append(u);
  tone(420,.14,'sine',.16,-160); [988,1319].forEach((f,i) => setTimeout(() => tone(f,.12,'triangle',.12), 110+i*80)); vibrate(30,.4);
  clearTimeout(doveTimer); doveTimer = setTimeout(doveSoon, 1350);
}, true);
