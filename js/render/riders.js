"use strict";
// Курьер и соперник в кадре

// Draws a frame at one fixed scale, anchored by its wheels; hw is the head width for the hat
// Листы курьеров хранятся распакованными, иначе браузер распаковывает картинку прямо во время езды
const bitmaps = new WeakMap();
function unpacked(img){
  let b = bitmaps.get(img);
  if(!b || b.src!==img.src){
    if(!img.complete || !img.naturalWidth || !window.createImageBitmap) return img;
    b = { src:img.src, bmp:null }; bitmaps.set(img, b); const own = b;
    createImageBitmap(img).then(x => { own.bmp = x; }).catch(()=>{});
  }
  return b.bmp || img;
}
function drawCharacter(img, sx, sy, sw, sh, k, m, hw){
  const left=-m[0]*k, top=1-m[1]*k;
  ctx.drawImage(unpacked(img), sx, sy, sw, sh, left, top, sw*k, sh*k);
  if(curMap==='xmas') santaHat(left+m[2]*k, top+m[3]*k+hw*.27, hw);
}

// Шаг и галоп: кадр зависит от пройденного пути, поэтому копыта не скользят. Стоит: 0 и 1, шаг: 12–15, галоп: 2–7
let gait = 0, hoofAt = -1;
function horsePose(){
  const spd = Math.abs(P.vx); if(spd<15){ hoofAt = -1; return Math.floor(P.animT/1.4)%3===2 ? 1 : 0; }
  gait += spd*drawDt; const run = spd>150, i = run ? 2+Math.floor(gait/27)%6 : 12+Math.floor(gait/20)%4;
  if(i!==hoofAt){ hoofAt = i; if(running && !paused && P.onGround && (run ? i===3 || i===4 || i===7 : i%2===0)) sfx.hoof(run ? 1 : .6); }
  return i;
}
let pose = 0, poseNow = 0;                               // poseNow = кадр листа, его видит соперник в онлайне
// В воздухе скутер остаётся на ровном кадре езды (2), нос плавно поднимает и опускает только поворот. На кадрах 8 и 9 колёса уже наклонены, а на кадре 10 нарисована пыль из-под колеса.
// У коня кадры прыжка разные: там двигаются ноги. Номер по скорости уходит и сопернику в онлайне
const airPose = vy => vy<-180 ? 8 : vy<180 ? 9 : 10;
function airTilt(who, horse, ground, vy){
  const v = Math.max(-1, Math.min(1, vy/650)), a = ease('tilt', who, ground ? 0 : horse ? v*.08 : v<0 ? v*.15 : v*.09, ground ? 15 : 6.5);
  if(a){ ctx.translate(0,-28); ctx.rotate(a); ctx.translate(0,28); }
}
function drawRider(){
  drawGroundShadow();
  drawBoost(); spawnK = Math.min(1, spawnK+drawDt/.45);
  const face = turn(P, P.facing, ride().v);
  if(VEHICLES[ride().v]?.lamp) drawRoadLight(P, P.x, P.y, face, lampX(ride().v), spawnK);
  ctx.save(); ctx.translate(P.x,P.y); ctx.scale(face,1); ctx.globalAlpha = spawnK*(P.freezeT>0 ? (.6+.4*Math.cos(P.freezeT*Math.PI*4)) : 1);
  const sheet = rideSheet();
  if(sheet.complete && sheet.naturalWidth){
    // На каждую скорость одна поза, а не мелькание кадров: стоит 0, едет 2, пригнулся 4. Границы с запасом, чтобы поза не прыгала туда-сюда
    const spd = Math.abs(P.vx); pose = spd<15 ? 0 : pose===4 ? (spd<180 ? 2 : 4) : spd>230 ? 4 : 2;
    const i = !P.onGround ? airPose(P.vy) : P.landT>0 ? 11 : vehicle().horse ? horsePose() : pose; poseNow = i;
    const { r, v } = ride(), press = P.onGround && P.landT>0 ? Math.sin(Math.PI*P.landT/.24)*.05 : 0;
    airTilt(P, vehicle().horse, P.onGround, P.vy);
    if(P.onGround) ctx.scale(1+press*.6, 1-press+.006*Math.sin(P.animT*9));          // приземлился: рессоры сжались и выпрямились; в пути лёгкая тряска, колёса на месте
    drawNeon(P, canTune(v) && lookOf(v).n, v, P.onGround);
    drawPose(sheet, i, r, v);
    drawTailLight(v);
  }
  ctx.restore();
}
function drawEnemy(){
  if(!enemy.active) return;
  drawRoadLight('enemy', enemy.x, enemy.y, enemy.facing, RIVAL_LAMP_X);
  ctx.save(); ctx.translate(enemy.x,enemy.y); ctx.scale(enemy.facing,1);
  if(enemy.freezeT>0) ctx.globalAlpha = (.6+.4*Math.cos(enemy.freezeT*Math.PI*4));
  if(isBiker() && bikerSheet.complete && bikerSheet.naturalWidth){
    const B=BIKER_FRAMES, W0=bikerSheet.width, H0=bikerSheet.height;
    const f = enemy.stunT>0 ? B.idle[0] : !enemy.onGround ? B.jump[1] : enemy.dashT>0 ? B.fast[Math.floor(enemy.animT*10)%4] : Math.abs(enemy.vx)>15 ? B.cruise[Math.floor(enemy.animT*7)%2] : B.idle[0];
    drawCharacter(bikerSheet, f.x*W0, f.y*H0, f.w*W0, f.h*H0, 110/(H0*.245), f.m, 22);
  } else if(enemySheetReady && enemySheet){
    const f = enemy.stunT>0 ? ENEMY_FRAMES.idle[0] : enemy.attackT>0 ? ENEMY_FRAMES.attack[Math.floor(enemy.animT*12)%3] : (!enemy.onGround ? ENEMY_FRAMES.jump[1] : ENEMY_FRAMES.move[Math.floor(enemy.animT*12)%4]);
    drawCharacter(enemySheet, f.x, f.y, f.w, f.h, 112/146, f.m, 21);
  } else { ctx.fillStyle='#8d6e63'; ctx.fillRect(-26,-76,52,76); }
  drawRivalTail('enemy', enemy.x, enemy.onGround); drawRivalHeadlight();
  ctx.restore();
}
// [ground-shadow] Hidden while the courier is above a platform; eased so it never pops
function drawGroundShadow(){
  const above = collisionSurfaces.some(s => !s.ground && P.x+20>=s.x && P.x-20<=s.x+s.w && P.y<=s.y+1);
  const a = ease('shadow', P, above ? 0 : 1, 10, above ? 0 : 1);
  if(!grounds.some(g => P.x>g.x && P.x<g.x+g.w)){ eases.shadow.set(P, 0); return; }
  if(!a) return;
  const k = Math.max(.35, 1-(GROUND_Y-P.y)/260);
  ctx.fillStyle = `rgba(0,0,0,${.22*a})`; ctx.beginPath(); ctx.ellipse(P.x, GROUND_Y+1, 40*k, 6*k, 0, 0, 7); ctx.fill();
}
