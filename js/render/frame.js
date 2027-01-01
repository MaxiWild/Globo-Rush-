"use strict";
// Порядок рисования кадра и прогрев

let lastDraw = 0;
let warmKey = '';
// малює всю карту один раз під шторкою: кожна картинка потрапляє в кеш до того, як з'явиться на екрані
function warmSprites(){
  warmKey = `${curMap}:${!!T.night}:${curDpr}`;
  const cam = camX, dt = drawDt; drawDt = 0;
  for(camX=0; camX<WORLD_W; camX+=W){ ctx.save(); ctx.translate(-camX,0); drawWorld(); ctx.restore(); }
  camX = cam; drawDt = dt;
}
function render(){
  if(warmKey!==`${curMap}:${!!T.night}:${curDpr}`) warmSprites();          // після зміни чіткості кеш порожній
  const tm = performance.now()/1000, fdt = Math.min(.1, tm-(lastDraw||tm)); lastDraw = tm; drawDt = paused ? 0 : fdt;
  const wantY = Math.max(0, H*.5-P.y);                     // follow the rider when high up
  camY += (wantY-camY)*(1-Math.exp(-9*drawDt)); if(!wantY && camY<.5) camY = 0;
  drawSky(); drawSanta();
  ctx.save(); ctx.translate(0,camY*.25); drawLayer(layerFar,0.15); ctx.translate(0,camY*.25); drawLayer(layerNear,0.4); ctx.restore(); drawBackWeather(tm, paused ? 0 : fdt);
  ctx.save(); ctx.translate(-camX, camY);
  drawWorld(); drawParticles(); if(live()) online.draw(); drawRider(); drawEnemy(); drawMarks(); if(live()) online.marks(); drawFlies(); drawPopups(); drawIndicator();
  ctx.restore(); drawWeather(tm); drawRain(); drawSnow();
}

// Первое появление надписи, листа соперника или дождя стоит дорого, поэтому всё один раз рисуется под шторкой
function warmUp(){
  const own = popups, tx = pickTx();
  popups = [`${tx.order} (0/5)`, `⚡ ${giftTx().tip} +-0123456789.,/() ${CUR}`, tx.missTake, tx.missGive, '🍔 x1x2'].flatMap((txt, i) => [0,.25,.5,.75].map(q => ({ txt, x:W/2+q, y:60+i*30, t:2, c:'#fff' })));
  drawPopups(); popups = own;
  warmSprites();
  unpacked(rideSheet()); if(hasEnemy()) unpacked(isBiker() ? bikerSheet : rawEnemySprite);
  if(T.rain || devRain()>0) paintRain();
  for(const type of ['square','triangle','sawtooth','sine']) tone(440, .02, type, .0002);      // неслышно: первый звук каждого вида браузер готовит дольше остальных
  if(saveData.settings.sound && AC){ initScooterSound(); initPetrol(); const g = AC.createGain(), src = AC.createBufferSource(); g.gain.value = 0; src.buffer = AC.createBuffer(1, 1, AC.sampleRate); src.connect(g).connect(AC.destination); src.start(); }
}
