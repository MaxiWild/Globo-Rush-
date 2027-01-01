"use strict";
// Смена экранов, пауза, кнопка «Назад», фон меню

const ALL_SCREENS = ['splashScreen','startScreen','modeScreen','mapScreen','profileScreen','ranksScreen','challengesScreen','settingsScreen','readmeScreen','guideScreen','onlineScreen','courierScreen','garageScreen','pauseScreen','endScreen','countdownScreen'];
const SCR_CLASSES = ['active','leaving','enter','in-fwd','in-back','out-fwd','out-back','in-card','out-card','out-fade','out-iris','out-over','out-under','in-under'];
let curScreen = 'splashScreen', scrTimers = {}, busy = false;
function hardHide(el){ clearTimeout(scrTimers[el.id]); el.classList.remove(...SCR_CLASSES); el.style.display='none'; }
function hideAllScreens(){ closeAsk(); closePad(); ALL_SCREENS.forEach(id => hardHide(gid(id))); curScreen = null; updatePurse(); doveCheck(); }
// anim: fwd | back | iris (с заставки) | fade
// Карточка курьера вылетает из значка профиля на главном экране и возвращается в него
const CARD_OF = { profileScreen:['.pass','openProfileBtn'], settingsScreen:['.settings-box','openSettingsBtn'],
  challengesScreen:['.settings-box','openChallengesBtn'] };      // экран: что вылетает и из какой кнопки. Гараж и курьер открываются по-старому, без вылета (просил Максим)
function flyCard(id, from, back){
  const card = gid(id).querySelector(CARD_OF[id][0]), btn = gid(CARD_OF[id][1]), b = from || btn.getBoundingClientRect(), c = card.getBoundingClientRect();
  card.getAnimations?.().forEach(a => a.cancel()); if(calm.matches || !card.animate || !c.width || !b.width) return;
  const k = Math.min(b.width/c.width, b.height/c.height), small = `translate3d(${b.left+(b.width-c.width*k)/2-c.left}px,${b.top+(b.height-c.height*k)/2-c.top}px,0) scale(${k})`;
  card.style.transformOrigin = '0 0';
  if(!back){ card.animate([{ opacity:0, transform:small }, { opacity:1, offset:.22 }, { transform:'none' }], { duration:460, easing:'cubic-bezier(.2,.9,.25,1)' }); return; }
  const a = card.animate([{ transform:'none' }, { opacity:1, offset:.7 }, { opacity:0, transform:small }], { duration:330, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards' });
  setTimeout(() => { a.cancel(); if(curScreen==='startScreen') bump(btn, 1.16); }, 345);
}
function showScreen(id, displayMode='flex', anim='fade'){
  closePad();
  const cardFrom = anim==='card' && CARD_OF[id] ? gid(CARD_OF[id][1]).getBoundingClientRect() : null;
  if(id==='pauseScreen') renderPause();
  if(id==='modeScreen') for(const b of gid('modeScreen').querySelectorAll('.mode-card')) b.classList.toggle('no-horse', horseOut(b.dataset.mode));
  const el = gid(id), prev = (curScreen && curScreen!==id) ? gid(curScreen) : null;
  ALL_SCREENS.forEach(s => { const e = gid(s); if(e!==el && e!==prev) hardHide(e); });
  hardHide(el);
  const isPick = e => !!e && e.classList.contains('pick-screen'), over = isPick(prev) && anim==='back', under = isPick(el) && anim==='fwd';
  if(prev){
    prev.classList.add('leaving', over ? 'out-over' : under ? 'out-under' : anim==='fwd'?'out-fwd' : anim==='back'?'out-back' : anim==='iris'?'out-iris' : anim==='card' && id==='startScreen' ? 'out-card' : 'out-fade');
    clearTimeout(scrTimers[prev.id]); scrTimers[prev.id] = setTimeout(() => hardHide(prev), anim==='iris' ? 520 : anim==='card' ? 340 : over || under ? 300 : 220);
  }
  if(anim==='iris'){ [...el.children].forEach((c,i) => c.style.setProperty('--i', i)); el.classList.add('enter'); }
  else if(anim==='card'){ el.classList.add('in-card'); }
  else if(anim!=='fade') el.classList.add(over ? 'in-under' : 'in-'+anim);
  gid('menuBackdrop').classList.toggle('dim', id!=='startScreen' && id!=='splashScreen');
  el.style.display = displayMode; curScreen = id; updatePurse();
  if(anim==='card'){ const back = id==='startScreen', c = back ? prev?.id : id; if(CARD_OF[c]) flyCard(c, cardFrom, back); }
  if(id==='startScreen') menuArt(); if(id==='modeScreen') townSoon(); doveCheck();
  requestAnimationFrame(() => el.classList.add('active'));
  scrTimers[id] = setTimeout(() => el.classList.remove('in-fwd','in-back','in-card'), 1100);      // появление закончилось: обновление экрана его не повторит
}
// Фон меню по дате телефона: праздничный 20 декабря – 10 января, зимний до конца февраля, с марта обычный
// Адрес полный: переменную читает файл из папки css, и короткий адрес он искал бы в ней
function menuArt(now = new Date()){
  const d = (now.getMonth()+1)*100 + now.getDate(), f = d>=1220 || d<=110 ? 'background_holiday.webp' : d>=1201 || d<301 ? 'background_winter.webp' : 'background.jpeg', css = `url('${new URL(IMG+'backgrounds/'+f, document.baseURI)}')`, st = gid('menuBackdrop').style;
  if(st.getPropertyValue('--menu-art')!==css) st.setProperty('--menu-art', css);
}

menuArt();

function dismissScreen(id){
  const e = gid(id); e.classList.add('leaving','out-fade');
  clearTimeout(scrTimers[id]); scrTimers[id] = setTimeout(() => hardHide(e), 200);
  if(curScreen===id) curScreen = null;
}
// to: куда выйти. Пусто = главный экран, 'mode' = выбор режима, 'online' = меню «Онлайн»
function goHome(anim, to){ clearRecord();
  if(typeof anim!=='string') anim = 'back';
  clearShiftTimers(); bookShift();
  if(live()) online.leave(to==='online');
  running=false; paused=false; inGame=false; swap = null; RS = null; document.body.classList.remove('in-game');
  enemy.active=false; stopAllMp3(); muteScooterSound(); clearTouchButtons(); updateSaveUI();
  if(to==='online') online.open(anim); else if(to==='mode') showScreen('modeScreen','flex',anim); else showScreen('startScreen','grid',anim);
  online.mark?.(); online.publish?.(); online.sync?.();
  musicAllowed = true; startMusic();
  setTimeout(nextGift, 700);
}
function togglePause(){
  if(live()){ if(curScreen==='pauseScreen') dismissScreen('pauseScreen'); else { clearTouchButtons(); showScreen('pauseScreen'); } return; }      // живого соперника на паузу не поставить
  paused=!paused; if(paused) showScreen('pauseScreen'); else dismissScreen('pauseScreen');
}
// Shutter curtain: covers the screen, runs mid() unseen, then lifts. На смену выезжаем с другой шторкой, #dash
function curtain(mid, id = 'curtain', ms = 900){
  if(busy) return; busy = true;
  const c = gid(id); c.className = 'on cover';
  const open = () => { c.className = 'on reveal'; setTimeout(() => { c.className = ''; busy = false; }, 760); };
  setTimeout(() => { mid(); setTimeout(open, 40); }, ms);      // сначала готов кадр под шторкой, потом она уезжает: иначе её первый шаг пропадает
}
let fromOnline = false;                                   // смену начали из меню «Онлайн»: туда и вернёмся
function exitShift(){ if(busy) return; curtain(() => goHome('fade', fromOnline ? 'online' : 'mode')); }

// Кнопка и жест «Назад» в приложении: пауза в смене, в меню шаг назад, на главном экране приложение сворачивается
window.onAndroidBack = () => {
  if(closePad()){ openDev(); return ''; }
  if(busy || curScreen==='splashScreen' || curScreen==='countdownScreen') return '';
  if(running){ if(!paused) togglePause(); return ''; }
  if(!gid('ask').hidden){ closeAsk(); return ''; }
  if(giftTake){ takeGift(); return ''; }
  if(!gid('exchange').hidden){ openExchange(false); return ''; }
  if(curScreen==='endScreen'){ exitShift(); return ''; }
  if(curScreen==='startScreen') return 'exit';
  gid(curScreen)?.querySelector('[id$=BackBtn]')?.click(); return '';
};
