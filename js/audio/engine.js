"use strict";
// Звуковой движок, короткие сигналы, звук кнопок

let AC = null;
function initAudio(){
  if(!AC){ try { AC = new (window.AudioContext || window.webkitAudioContext)(); loadClips(); } catch(e){} }
  if(AC && AC.state !== 'running') AC.resume().catch(()=>{});
  if(saveData.settings.music) startMusic();
}
const SFX_MASTER_VOL = 0.65;
function tone(freq, dur, type='square', vol=0.12, slide=0){
  if(!saveData.settings.sound || !AC || document.hidden) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq+slide), t+dur);
  const v = Math.min(0.25, vol * SFX_MASTER_VOL);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t+dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t+dur+0.02);
}

// Button sounds. They follow the "Sound" switch.
function uiSound(btn){
  const notes = /BackBtn|HomeBtn/i.test(btn.id) ? [[660,0],[440,55]]                  // going back
    : btn.matches('#startBtn,#playAgainBtn,.mode-card[data-mode]') ? [[523,0],[784,60],[1047,120]]   // let's ride
    : [[880,0],[1320,45]];                                                             // any other button
  for(const [f,d] of notes) setTimeout(() => tone(f, .09, 'square', .09), d);
}
document.addEventListener('click', e => {
  const btn = e.target.closest?.('button');
  if(btn){ initAudio(); uiSound(btn); }
});
