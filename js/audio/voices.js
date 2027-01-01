"use strict";
// Голосовые фразы

// Голоса распакованы в память заранее. Плеер <audio> на Android при каждом запуске останавливает кадр, поэтому он только запасной
const clips = [];
function clip(file, vol = .55){ const c = { file, vol, buf:null, src:null, el:null }; clips.push(c); return c; }
function loadClips(){
  for(const c of clips) fetch(c.file).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => AC.decodeAudioData(b)).then(b => { c.buf = b; }).catch(()=>{});
}
function stopClip(c){
  try { c.src?.stop(); } catch(e){} c.src = null;
  if(c.el && !c.el.paused) c.el.pause();
}
const pickupMp3 = clip(AUDIO+'voices/opa_zakaz.mp3');
const startMp3 = clip(AUDIO+'voices/do_pracy_wszystko.mp3');
const startMp3Alt = clip(AUDIO+'voices/glovo_sila.mp3');
const noOrdersMp3 = clip(AUDIO+'voices/nu_ego_nahuj.mp3');
const fallMp3 = clip(AUDIO+'fall.mp3', .5);
const rainMp3A = clip(AUDIO+'voices/jebany_doszcz.mp3');
const rainMp3B = clip(AUDIO+'voices/gospadi_szo_delaetsa.mp3');
const RAIN_SPEED_FACTOR = 0.9, RAIN_FADE = 4;      // за сколько секунд небо темнеет и светлеет
let noOrdersSoundPlayed = false, noOrdersTimer = 0, currentMp3 = null;
function stopAllMp3(){ if(currentMp3) stopClip(currentMp3); currentMp3 = null; }
function playMp3(c){
  if(!saveData.settings.sound) return;
  stopAllMp3(); currentMp3 = c;
  try {
    if(c.buf && AC){
      const src = c.src = AC.createBufferSource(), g = AC.createGain(); src.buffer = c.buf; g.gain.value = c.vol;
      src.connect(g).connect(AC.destination); src.start();
    } else {
      c.el ||= new Audio(c.file); c.el.volume = c.vol; c.el.currentTime = 0; c.el.play()?.catch(()=>{});
    }
  } catch(e){}
}
