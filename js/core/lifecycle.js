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

let lastSize = '';
function refit(){                                          // Android fires resize without a real change, and a turn fires both events
  if(document.activeElement?.matches('#askForm input:not([type=range])')) return;      // размер изменила клавиатура: холст не трогаем, проверим после ввода
  fillScreen();
  const size = `${innerWidth}x${innerHeight + screenGap}`;
  if(size !== lastSize){ lastSize = size; fitCanvas(); }
}
addEventListener('resize', () => setTimeout(refit, 100));
addEventListener('orientationchange', () => setTimeout(refit, 120));
if(navigator.standalone) for(const ms of [300,900,1800,3500]) setTimeout(refit, ms);      // iPhone уточняет размер окна уже после запуска
applyMap(saveData.settings.map);
refit(); applyTranslations();
gid('mapBtn').onclick = () => { renderMaps(); showScreen('mapScreen','flex','fwd'); gid('mapGrid').querySelector('.selected').scrollIntoView({ block:'nearest' }); };
gid('mapBackBtn').onclick = () => showScreen('modeScreen','flex','back');
