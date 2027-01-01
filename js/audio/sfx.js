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

// Бензиновые скутеры. В motors-3.mp3 подряд лежат петли пяти моторов: на месте, накатом и под газом [начало, конец, обороты].
// Петли собирает скрипт вне игры; у каждой есть запас по краям, поэтому сдвиг mp3 в начале файла стыка не портит. Новой сборке давать новое имя: телефон помнит старый файл
const ENGINES = {
  soft: [[0.075, 2.475, 1750], [2.775, 5.175, 3400], [5.475, 7.875, 6100]],
  two: [[8.175, 10.575, 1900], [10.875, 13.275, 4000], [13.575, 15.975, 7400]],
  deep: [[16.275, 18.675, 1650], [18.975, 21.375, 3200], [21.675, 24.075, 5700]],
  sport: [[24.375, 26.775, 1700], [27.075, 29.475, 3700], [29.775, 32.175, 7000]],
  small: [[32.475, 34.8576, 2065], [35.1576, 37.5504, 4012], [37.8504, 40.251, 7198]]
};
// Какой мотор у скутера и насколько он выше или ниже тоном; третье число = громкость, если не обычная
const PETROL = { kissbi:['small',.95], furia:['two',.95], rs:['small',1.05], mk:['soft',1], zxr:['sport',1.1], rocket:['sport',1], pcr:['deep',.88,.4] };
const motorsMp3 = clip(AUDIO+'motors-3.mp3');
let petrol = null;
function initPetrol(){                                     // петли меняются только вместе со скутером
  const P0 = PETROL[ride().v]; if(!P0 || !AC || !motorsMp3.buf) return null;
  if(petrol?.kind === P0[0]) return petrol;
  try {
    const old = petrol, master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
    const loops = ENGINES[P0[0]].map(([from, to, rpm]) => {
      const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = motorsMp3.buf; src.loop = true; src.loopStart = from; src.loopEnd = to;
      g.gain.value = 0; src.connect(g).connect(master); src.start(0, from); return { src, g, rpm };
    });
    petrol = { kind:P0[0], master, loops };
    if(old){ old.loops.forEach(l => l.src.stop()); old.master.disconnect(); }
  } catch(e){}
  return petrol;
}
// Вариатор: под газом обороты сразу поднимаются и держатся, к полному ходу растут до предела, накатом падают вместе со скоростью
function updatePetrol(spd, onGround){
  const m = initPetrol(); if(!m) return;
  const t = AC.currentTime, [idle,, load] = m.loops, x = spd/1.6, gas = P.accelerating ? 1 : 0, lim = (k, a, b) => Math.max(a, Math.min(b, k));
  const rpm = gas ? load.rpm*(.82 + .18*lim(x*3, 0, 1) + .2*lim((x-.45)/.55, 0, 1.2)) : idle.rpm + (load.rpm*.72-idle.rpm)*lim((x-.12)/.7, 0, 1);
  const roll = lim((rpm/idle.rpm-1.25)/.5, 0, 1), mix = [(1-gas)*(1-roll), (1-gas)*roll, gas], [, tone0, vol = .36] = PETROL[ride().v];
  m.loops.forEach((l, i) => { l.src.playbackRate.setTargetAtTime(lim(rpm/l.rpm, .5, 2)*tone0, t, .1); l.g.gain.setTargetAtTime(mix[i], t, .07); });
  m.master.gain.setTargetAtTime(vol*(.5 + .5*Math.max(gas, Math.min(1, x)*.75))*(onGround ? 1 : .85), t, .08);
}

// Электротранспорт: гудение из двух генераторов
let scooterSound = null;
function initScooterSound(){
  if(scooterSound || !AC) return scooterSound;
  try {
    const master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
    const filter = AC.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 600; filter.connect(master);
    const engine = AC.createOscillator(); engine.type = 'triangle'; engine.frequency.value = 40; engine.connect(filter); engine.start();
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
  const spd = Math.min(1.6, Math.abs(ratio)), t = AC.currentTime, E = MOTOR[ride().v];
  if(!E){ hush(scooterSound); updatePetrol(spd, onGround); return; }
  hush(petrol); const s = initScooterSound(); if(!s) return;
  const flat = wearOf(ride().v).e<=0;
  s.engine.frequency.setTargetAtTime(E.base + spd*E.rise, t, 0.12);
  s.whine.frequency.setTargetAtTime((E.base + spd*E.rise)*E.ratio, t, 0.12);
  s.whineGain.gain.setTargetAtTime(.3, t, 0.1);
  s.filter.frequency.setTargetAtTime(700 + spd*1800, t, 0.08);
  s.master.gain.setTargetAtTime(flat ? 0 : Math.min(1, spd*3)*(E.vol + spd*.02)*.9, t, 0.1);      // электромотор на месте молчит
}
// Приложение свёрнуто: звуковой движок спит и не тратит батарею
function sleepAudio(){
  if(!AC) return;
  for(const s of [scooterSound, petrol]) if(s){ const g = s.master.gain; g.cancelScheduledValues(AC.currentTime); g.setValueAtTime(0, AC.currentTime); }
  AC.suspend().catch(()=>{});
}
function hush(s){ if(s && AC) s.master.gain.setTargetAtTime(0, AC.currentTime, 0.05); }
function muteScooterSound(){ hush(scooterSound); hush(petrol); }
