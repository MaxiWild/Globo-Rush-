"use strict";
// Чёткость под мощность телефона, размер холста

/* Чёткость под телефон: слабая видеокарта начинает с меньшего разрешения, остальные снижают его сами, если не успевают.
   Найденное значение хранится в телефоне, чтобы следующая смена сразу шла ровно. s = чёткость, cap = версия игры и день, когда 120 кадров оказались не по силам две смены подряд, тогда не больше 60, miss = сколько таких смен подряд, fast = экран умеет 120 Гц, top = выше не поднимать, good = ровных смен подряд */
function weakGpu(){
  try{
    const g = document.createElement('canvas').getContext('webgl'), i = g.getExtension('WEBGL_debug_renderer_info'), name = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER));
    g.getExtension('WEBGL_lose_context')?.loseContext(); return slowChip(name);
  }catch(e){ return false; }
}
function slowChip(name){                                   // Snapdragon 6xx и 7xx, Helio, младшие Dimensity и Exynos
  const a = +(/Adreno\D*(\d{3})/i.exec(name)||[])[1];
  if(a) return a<640 || (a>=642 && a<=644) || (a>=700 && a<=723) || (a>=800 && a<=819);
  return /Mali-(T|G[3-5]\d\b|G6[18]\b|G61[05])|PowerVR/i.test(name);
}
const GFX_KEY = 'globo_rush_gfx';
let gfx = null; try{ gfx = JSON.parse(localStorage.getItem(GFX_KEY)); }catch(e){}
if(!gfx || !(gfx.s>=.6 && gfx.s<=1)) gfx = { s: weakGpu() ? .8 : 1, cap:false, top:1, good:0 };
const CAP_NOW = `${BUILD_VERSION} ${new Date().toDateString()}`;
if(gfx.cap!==CAP_NOW) gfx.cap = false;                      // новая версия могла стать легче, а телефон вчера мог быть горячим: пробуем 120 ещё раз
// Слабая видеокарта: меню с тем же видом, но с меньшим числом слоёв и теней (css/lite.css). Чёткость текста и кнопок сайт понизить не может, её задаёт браузер
if(gfx.weak===undefined) gfx.weak = weakGpu();
const weak = gfx.weak || gfx.s<.9;
document.body.classList.toggle('lite', weak);
const saveGfx = () => { try{ localStorage.setItem(GFX_KEY, JSON.stringify(gfx)); }catch(e){} };

/* Частота экрана. Включить 120 можно, только если экран сейчас даёт такую частоту и телефон держит в игре не меньше 100 кадров.
   Экран меряем при запуске, при входе в настройки и при возврате в игру: Android поднимает частоту не сразу, а энергосбережение опускает её до 60.
   screenSlow = экран умеет 120, но сейчас не даёт. rest60 = эта смена до конца идёт в 60. powerSave ставит приложение для Android: там энергосбережение известно точно, браузер о нём не говорит */
let screenHz = 60, probing = false, screenSlow = false, rest60 = false;
const can120 = () => !!gfx.fast && !gfx.cap && !screenSlow && !window.powerSave;
const want120 = () => saveData.settings.highHz && !gfx.cap && !rest60 && !screenSlow && !window.powerSave;
window.onPowerSave = () => showHz();
function showHz(){
  const b = gid('toggleHzBtn'), can = can120(), on = can && saveData.settings.highHz;
  b.setAttribute('aria-disabled', !can); b.classList.toggle('on', on); b.textContent = `${on ? 120 : can || gfx.cap || window.powerSave ? 60 : screenHz} Hz`;
}
function tooHeavy(){ rest60 = true; gfx.miss = (gfx.miss||0)+1; if(gfx.miss>1) gfx.cap = CAP_NOW; saveGfx(); }      // одна неудачная смена ещё не значит, что телефон не тянет
const whyNot120 = () => window.powerSave ? 'saver' : gfx.cap ? 'heavy' : 'screen';
function foundFast(){ screenSlow = false; if(!gfx.fast){ gfx.fast = true; saveGfx(); } showHz(); }
function probeScreen(ms){
  if(probing || inGame) return; probing = true;
  const gaps = [], end = performance.now()+ms; let prev = 0, best = 99;
  // пока на странице ничего не движется, телефон сам опускает частоту экрана, поэтому на время замера двигается невидимая точка
  const dot = document.createElement('i'); dot.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;background:#000;opacity:.01;pointer-events:none';
  document.body.append(dot); dot.animate?.([{ transform:'none' }, { transform:'translateX(40px)' }], { duration:500, iterations:Infinity, direction:'alternate' });
  const tick = now => {
    if(prev) gaps.push(now-prev); prev = now;
    if(gaps.length===20){ best = Math.min(best, gaps.sort((a,b) => a-b)[10]); gaps.length = 0; }      // середина из 20 кадров: отдельные рывки не мешают
    if(best>=9.5 && now<end) return requestAnimationFrame(tick);
    probing = false; dot.remove(); if(inGame) return;                     // в смене за частотой следит frame()
    if(best<9.5) foundFast(); else if(best<99){ screenHz = best<13 ? 90 : 60; screenSlow = !!gfx.fast; showHz(); }
  };
  requestAnimationFrame(tick);
}
const ownRes = () => !!saveData.dev.t.res, startScale = () => ownRes() ? tune('res') : gfx.s;      // разрешение из меню разработчика держится точно, в середине подбирается само
let renderScale = startScale(), baseScale = renderScale, lite = renderScale<.9;      // baseScale = чёткость домов и предметов, меняется только между сменами; lite = меньше снега, листьев и тумана
let tried = 0, dropped = false, playT = 0;
function tuneGfx(){                                        // перед сменой, под шторкой
  if(!ownRes() && playT>40 && !dropped && gfx.s<gfx.top && ++gfx.good>=5){ tried = gfx.s; gfx.s = Math.min(gfx.top, gfx.s/.85); gfx.good = 0; renderScale = gfx.s; }
  if(playT>20 && is120 && want120()) gfx.miss = 0;          // прошлая смена прошла в 120
  if(playT) saveGfx();
  rest60 = false;
  playT = 0; dropped = false; slowT = 0; paceWas = 0; if(!scaleLock) pace = 1/60; lite = renderScale<.9;
  if(baseScale!==renderScale){ baseScale = renderScale; fitCanvas(); }
}
function applyRes(){ if(renderScale===startScale() && baseScale===renderScale) return; renderScale = baseScale = startScale(); lite = renderScale<.9; tried = 0; slowT = 0; paceWas = 0; scaleLock = false; fitCanvas(); }
let redraw = false;                                       // холст очищен: нарисовать кадр, даже если улица под окном стоит
function fitCanvas(){
  redraw = true;
  const vw = Math.max(320, innerWidth), vh = Math.max(240, innerHeight), prevGround = GROUND_Y;
  const logicalH = vh > vw ? Math.min(720, Math.max(BASE_H, Math.round((vh/vw)*440))) : BASE_H;
  const logicalW = Math.max(480, Math.round((vw/vh)*logicalH));
  const dpr = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt((/Android/i.test(navigator.userAgent) ? 1.6e6 : 2.2e6)/(logicalW*logicalH)))*baseScale;
  const k = dpr*renderScale/baseScale;                               // домам и предметам хватает прежних картинок: перерисовка посреди смены заметна как рывок
  W = logicalW; H = logicalH;
  cvs.width = Math.round(W*k); cvs.height = Math.round(H*k);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  skyGrad = null; ctx.imageSmoothingQuality = 'low'; if(curDpr!==dpr) shopSprites.clear(); curDpr = dpr; rebuildLevelHeights(); if(layersKey!==`${curMap}:${dpr}:${H}:${GROUND_Y}`) buildLayers(dpr);
  if(typeof P !== 'undefined' && P.y !== undefined){
    P.y = P.onGround ? (P.standOn ? mover.y : (P.y === prevGround ? GROUND_Y : P.y + (GROUND_Y - prevGround))) : P.y + (GROUND_Y - prevGround);
    P.prevY = P.y; enemy.y += GROUND_Y - prevGround;
  }
  if(typeof cp !== 'undefined' && cp) cp.y = GROUND_Y;
  if(typeof refreshBtnRects === 'function') refreshBtnRects();
}
