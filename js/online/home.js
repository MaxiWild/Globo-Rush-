"use strict";
// Онлайн: переключатель на главном экране и запуск

function homeMode(){ gid('startBtn').textContent = saveData.settings.onlineHome ? tx().playOn : t('startDelivery'); }
function flipHome(dir){                                                   // dir: куда уезжает кнопка
  const on = saveData.settings.onlineHome = !saveData.settings.onlineHome; persistSave(); homeMode(); vibrate(15,.2);
  gid('startBtn').animate([{ transform:`translateX(${-dir*70}px)`, opacity:.2 }, { transform:'none', opacity:1 }], { duration:220, easing:'ease-out' });
  if(on) connect().catch(()=>{}); else if(!stay()) disconnect();
}
{ let x0 = 0, dx = 0, slid = 0; const b = gid('startBtn');
  b.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; dx = 0; }, { passive:true });
  b.addEventListener('touchmove', e => { dx = e.touches[0].clientX-x0; b.style.transform = Math.abs(dx)>8 ? `translateX(${Math.max(-70, Math.min(70, dx))}px)` : ''; }, { passive:true });
  for(const type of ['touchend','touchcancel']) b.addEventListener(type, () => { b.style.transform = ''; if(Math.abs(dx)>8) slid = Date.now(); if(type==='touchend' && Math.abs(dx)>40) flipHome(Math.sign(dx)); });
  b.addEventListener('click', e => { if(Date.now()-slid<500) e.stopImmediatePropagation(); }, true);
  gid('homePrev').onclick = () => flipHome(1); gid('homeNext').onclick = () => flipHome(-1); }

gid('onRateBtn').onclick = () => { friendList().forEach(f => linked && face(f)); showRating(); if(saveData.settings.rateAll) loadWeek(); }; gid('onInfoBtn').onclick = showInfo;
gid('onlineBackBtn').onclick = () => {
  if(curPart!=='menu'){ const f = curPart==='lobby' || curPart==='enter'; stopSearch(); f && friendList().length ? showFriends() : showMenu(); return; }
  online.leave(); goHome();
};
document.addEventListener('visibilitychange', () => { if(document.hidden && !inGame && curPart==='wait' && curScreen==='onlineScreen'){ stopSearch(); showMenu(); } });      // свернул во время поиска: не держим чужое место
document.addEventListener('visibilitychange', () => {                 // свёрнутая игра не держит связь, если не ждёт друга в комнате
  if(!document.hidden) ping();                                        // связь снова меряется и у игрока без друзей
  if(!stay() || inGame || room) return; if(document.hidden){ if(uid && linked) FB.remove(at('online/'+uid)).catch(()=>{}); setTimeout(() => { if(document.hidden && !room) sleep(); }, 300); } else connect().then(() => { if(curScreen==='onlineScreen') countOnline(); }).catch(()=>{});
});
online.translate(); updateSaveUI(); if(stay()) setTimeout(() => connect().catch(()=>{}), 2500);
