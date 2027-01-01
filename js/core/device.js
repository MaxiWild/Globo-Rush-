"use strict";
// Геймпад, вибрация, полный экран

let padSeen = false;                                      // геймпад опрашивается, только если его подключали
addEventListener('gamepadconnected', () => { padSeen = true; });
function vibrate(ms=25, strong=0.35){
  if(!saveData.settings.vibration) return;
  try { if(navigator.vibrate) navigator.vibrate(ms); } catch(e){}
  if(!padSeen) return;
  try {
    const padsList = navigator.getGamepads ? navigator.getGamepads() : [];
    for(const gp of padsList){
      if(gp?.vibrationActuator?.playEffect){
        gp.vibrationActuator.playEffect('dual-rumble', { duration: Math.max(40, ms), strongMagnitude: strong, weakMagnitude: strong*0.6 }).catch(()=>{});
      }
    }
  } catch(e){}
}

function tryImmersiveFullscreen(){
  if(window.Capacitor) return;                                   // в приложении экран и так полный, а WebView на такой запрос обрывает касания
  try {
    const el = document.documentElement;
    if(!document.fullscreenElement && el.requestFullscreen){
      el.requestFullscreen({ navigationUI: 'hide' }).catch(()=>{});
    }
  } catch(e){}
  try {
    const so = screen.orientation; if(so && so.lock) so.lock('landscape').catch(()=>{});
  } catch(e){}
}

// iPhone, запуск с экрана «Домой»: Safari иногда считает окно ниже экрана, и внизу видна полоса, пока телефон не повернут.
// Просим пересчитать окно, как при повороте, а до тех пор дотягиваем фон и улицу до низа (--gap). Кнопки остаются на месте
let screenGap = 0, viewportKicks = 0;
function fillScreen(){
  if(navigator.standalone!==true) return;
  const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height), side = innerWidth>innerHeight;
  const miss = (side ? short : long) - innerHeight, whole = Math.abs(innerWidth - (side ? long : short))<2;      // окно iPad на часть экрана не трогаем
  screenGap = whole && miss>0 && miss<=100 ? miss : 0;
  document.documentElement.style.setProperty('--gap', screenGap+'px');
  if(!screenGap || viewportKicks>2) return;
  viewportKicks++;
  const meta = document.querySelector('meta[name=viewport]'), was = meta.content;
  if(!was.includes('viewport-fit=cover')) return;                 // прошлый пересчёт ещё идёт
  meta.content = was.replace('viewport-fit=cover', 'viewport-fit=auto');
  setTimeout(() => { meta.content = was; }, 60);
}
