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
