"use strict";
// Звуки смены и мотор

const sfx = {
  santa:  () => { for(let i=0;i<10;i++) setTimeout(()=>{ tone(2093,.09,'triangle',.07); tone(2637,.07,'sine',.05); }, i*170); [0,330,660].forEach(d=>setTimeout(()=>tone(150,.24,'sawtooth',.09,-45), 1800+d)); },
  jump:   () => { tone(300,.18,'square',.10,+260); vibrate(15,0.15); },
  land:   () => { tone(120,.12,'triangle',.16,-60); vibrate(20,0.25); },
  pickup: () => { playMp3(pickupMp3); vibrate(30,0.3); },
  deliver:() => { tone(660,.1,'square',.11); setTimeout(()=>tone(880,.1,'square',.11),100); setTimeout(()=>tone(1100,.16,'square',.11),200); vibrate(45,0.45); },
  finish: () => { tone(523,.12,'triangle',.14); setTimeout(()=>tone(659,.12,'triangle',.14),120); setTimeout(()=>tone(784,.14,'triangle',.14),240); setTimeout(()=>tone(1046,.28,'triangle',.16),380); vibrate(80,0.6); },
  boost:  () => { tone(200,.3,'sawtooth',.08,+700); vibrate(40,0.4); },
  fall:   () => { playMp3(fallMp3); vibrate(90,0.8); },
  hoof:   k => { tone(520,.035,'triangle',.1*k,-300); tone(150,.05,'triangle',.16*k,-60); },
  bump:   () => { tone(90,.16,'triangle',.18,-30); vibrate(60,0.7); },
  steal:  () => { tone(300,.12,'square',.12,-120); setTimeout(()=>tone(200,.18,'sawtooth',.1,-80),110); }
};

let scooterSound = null;
function initScooterSound(){
  if(scooterSound || !AC) return scooterSound;
  try {
    const master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
    const filter = AC.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 600; filter.connect(master);
    const engine = AC.createOscillator(); engine.frequency.value = 40; engine.connect(filter); engine.start();
    const whine = AC.createOscillator(), whineGain = AC.createGain(); whine.type = 'sine'; whineGain.gain.value = 0;      // тонкий призвук электромотора
    whine.connect(whineGain).connect(filter); whine.start();
    scooterSound = { master, engine, filter, whine, whineGain };
  } catch(e){}
  return scooterSound;
}
// Электротранспорт: тихое гудение, которое поднимается с ходом. Broiller 747 ниже и мягче, Reaktor самый низкий, Samic выше и звонче
const MOTOR = { kor4:{ base:95, rise:210, ratio:3.02, vol:.022 }, reaktor:{ base:78, rise:230, ratio:2.02, vol:.026 }, samic:{ base:140, rise:330, ratio:2.51, vol:.026 } };
let soundTick = 0;
function updateScooterSound(ratio, onGround){
  if(!saveData.settings.sound || !AC || vehicle().horse){ muteScooterSound(); return; }
  const s = initScooterSound(); if(!s) return;
  const spd = Math.min(1.6, Math.abs(ratio)), t = AC.currentTime;
  const E = MOTOR[ride().v], flat = E && wearOf(ride().v).e<=0;
  s.engine.type = E ? 'triangle' : 'sawtooth';
  s.engine.frequency.setTargetAtTime(E ? E.base + spd*E.rise : 36 + spd*84, t, E ? 0.12 : 0.06);
  s.whine.frequency.setTargetAtTime(E ? (E.base + spd*E.rise)*E.ratio : 100, t, 0.12);
  s.whineGain.gain.setTargetAtTime(E ? .3 : 0, t, 0.1);
  s.filter.frequency.setTargetAtTime(E ? 700 + spd*1800 : 360 + spd*900, t, 0.08);
  s.master.gain.setTargetAtTime(E ? (flat ? 0 : Math.min(1, spd*3)*(E.vol + spd*.02)) : (0.02 + spd*0.06) * (onGround?1:0.85), t, 0.1);      // электромотор на месте молчит
}
// Приложение свёрнуто: звуковой движок спит и не тратит батарею
function sleepAudio(){
  if(!AC) return;
  if(scooterSound){ const g = scooterSound.master.gain; g.cancelScheduledValues(AC.currentTime); g.setValueAtTime(0, AC.currentTime); }
  AC.suspend().catch(()=>{});
}
function muteScooterSound(){ if(scooterSound && AC) scooterSound.master.gain.setTargetAtTime(0, AC.currentTime, 0.05); }
