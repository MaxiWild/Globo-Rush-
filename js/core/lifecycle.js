"use strict";
// Сворачивание, размер экрана, первая карта

function handleAppBackground(){
  stopMusic();
  stopAllMp3();
  muteScooterSound();
  clearTouchButtons(); dropKeys(); sleepAudio();
  if(running && !paused && !live()){
    paused = true; if(freeRide()) bank(); saveRide();
    showScreen('pauseScreen');
  }
}
document.addEventListener('visibilitychange', () => {
  if(document.hidden) handleAppBackground();
  else { if(AC) AC.resume().catch(()=>{}); if(!running && saveData.settings.music) startMusic(); }
});
window.addEventListener('pagehide', handleAppBackground);
window.addEventListener('blur', () => {
  dropKeys();                                              // отпускание клавиши в другом окне сюда не придёт
  if(document.hidden) handleAppBackground();
});

// Chrome на Android: холст, который однажды спрятали, дальше может идти в 60 кадров вместо 120 (так было в v2.27.63, когда его прятали в меню).
// Сворачивание тоже его прячет, поэтому после возврата холст новый. В APK и на других устройствах всё по-старому
function freshCanvas(){
  const el = cvs.cloneNode(false), g = el.getContext('2d', { alpha:false }); if(!g) return;
  const old = cvs; old.replaceWith(el); cvs = el; ctx = g; old.width = old.height = 0;      // память старого холста освобождается сразу
  fitCanvas();
}
let wasHidden = false;
if(/Android/.test(navigator.userAgent) && !window.Capacitor) document.addEventListener('visibilitychange', () => {
  if(document.hidden) wasHidden = true; else if(wasHidden){ wasHidden = false; freshCanvas(); }
});

let lastSize = `${innerWidth}x${innerHeight}`;
function refit(){                                          // Android fires resize without a real change, and a turn fires both events
  if(document.activeElement?.matches('#askForm input:not([type=range])')) return;      // размер изменила клавиатура: холст не трогаем, проверим после ввода
  const size = `${innerWidth}x${innerHeight}`;
  if(size !== lastSize){ lastSize = size; fitCanvas(); }
}
addEventListener('resize', () => setTimeout(refit, 100));
addEventListener('orientationchange', () => setTimeout(refit, 120));
applyMap(saveData.settings.map);
fitCanvas(); applyTranslations();
gid('mapBtn').onclick = () => { renderMaps(); showScreen('mapScreen','flex','fwd'); gid('mapGrid').querySelector('.selected').scrollIntoView({ block:'nearest' }); };
gid('mapBackBtn').onclick = () => showScreen('modeScreen','flex','back');
