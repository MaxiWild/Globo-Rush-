"use strict";
// Музыка меню

// Menu music (menu_music.mp3): plays from app start until shift begins, fades out smoothly on shift start
const MENU_MUSIC_VOL = 0.5;
const menuMusic = new Audio(AUDIO+'music/menu_music.mp3');
menuMusic.loop = true;
menuMusic.preload = 'auto';
menuMusic.volume = MENU_MUSIC_VOL;
let menuFadeTimer = null;
let musicAllowed = false; // начнётся после заставки студии; menu music may play only while a menu screen is shown, never during a shift

function startMusic(){
  if(!saveData.settings.sound || !saveData.settings.music || running || !musicAllowed) return;
  if(menuFadeTimer){ clearInterval(menuFadeTimer); menuFadeTimer = null; }
  menuMusic.volume = MENU_MUSIC_VOL;
  const p = menuMusic.play();
  if(p && p.catch) p.catch(()=>{});
}
function fadeOutMenuMusic(durationMs = 1500){
  if(menuFadeTimer){ clearInterval(menuFadeTimer); menuFadeTimer = null; }
  if(menuMusic.paused) return;
  const startVol = menuMusic.volume;
  const stepMs = 50;
  const steps = Math.max(1, Math.round(durationMs / stepMs));
  let cur = 0;
  menuFadeTimer = setInterval(() => {
    cur++;
    const nextVol = startVol * (1 - cur / steps);
    if(cur >= steps || nextVol <= 0.01){
      clearInterval(menuFadeTimer);
      menuFadeTimer = null;
      menuMusic.pause();
      menuMusic.volume = MENU_MUSIC_VOL;
    } else {
      menuMusic.volume = nextVol;
    }
  }, stepMs);
}
function stopMusic(){
  if(menuFadeTimer){ clearInterval(menuFadeTimer); menuFadeTimer = null; }
  try { menuMusic.pause(); menuMusic.volume = MENU_MUSIC_VOL; } catch(e){}
}

// [sound-gate] Any playback start, including one from OS media controls, obeys the settings
menuMusic.addEventListener('play', () => {
  if(!saveData.settings.sound || !saveData.settings.music || running || !musicAllowed) stopMusic();
});
