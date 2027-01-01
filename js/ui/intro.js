"use strict";
// Заставка студии и загрузка

// Телефон вертикально: виден только экран «поверните», игра под ним ждёт
const gate = matchMedia('(orientation:portrait) and (max-width:768px), (orientation:portrait) and (pointer:coarse)');      // то же условие, что у #rotateWarning
const gatePause = () => { if(gate.matches && running && !paused && !live()) togglePause(); };

// Заставка студии, за ней экран загрузки. Касание пропускает заставку
const INTRO_OUT = 3.2, INTRO_HOLD = 1800, SPLASH_MS = 5000;      // на INTRO_OUT секунде готовая эмблема замирает на INTRO_HOLD мс, потом ролик гаснет сам и проявляется экран загрузки
let stage = '', spent = 0, silent = false;                 // stage: '' ждём поворота | tap ждём касания | video | hold | still | load; spent: сколько он уже длится
const intro = gid('intro'), introVideo = gid('introVideo');
const toStage = s => { stage = s; spent = 0; };
// Ролик идёт без звука: вместо него сразу главная мелодия. Если браузер не пускает и её, она начнётся с первым касанием
function introMusic(){ musicAllowed = true; startMusic(); silent = saveData.settings.sound && saveData.settings.music; }
function introStill(){ if(stage==='video'){ toStage('still'); introVideo.pause(); intro.classList.add('still'); introMusic(); } }
// Браузер не даёт звук до касания, поэтому на сайте заставка всегда ждёт касания. В приложении звук разрешён сразу
function askTap(){ toStage('tap'); intro.classList.add('tap'); }
function startIntro(){
  if(stage || gate.matches) return;
  if(window.Capacitor) playIntro(askTap); else askTap();
}
function playIntro(denied){
  toStage('video');
  if(calm.matches || introVideo.error) return introStill();
  introVideo.muted = !saveData.settings.sound;
  if(introVideo.muted) introMusic();
  introVideo.play().catch(e => {
    if(stage!=='video' || gate.matches) return;
    if(e.name==='NotAllowedError' && !introVideo.muted) denied(); else introStill();
  });
}
// iPhone даёт право на звук каждому плееру отдельно: load() в момент касания включает его и мелодии
function tapIntro(){ intro.classList.remove('tap'); menuMusic.load(); playIntro(introStill); }
function endIntro(){
  if(!stage || stage==='load') return;
  if(stage==='hold') introVideo.play().catch(() => {});
  toStage('load');
  document.body.classList.remove('intro'); intro.classList.add('out');
  setTimeout(() => { introVideo.pause(); introVideo.removeAttribute('src'); introVideo.load(); intro.remove(); }, 750);
  musicAllowed = true; if(!document.hidden) startMusic();
}
intro.onclick = () => { if(stage==='tap') tapIntro(); else if(silent) silent = false; else endIntro(); };      // без звука первое касание включает мелодию, следующее пропускает
addEventListener('keydown', () => { if(stage==='tap') tapIntro(); });
introVideo.onerror = introStill;
introVideo.addEventListener('playing', () => introVideo.classList.add('on'), { once:true });
gate.addEventListener('change', () => {
  gatePause();
  if(stage==='video'){ if(gate.matches) introVideo.pause(); else introVideo.play().catch(introStill); }
  startIntro();
});
document.addEventListener('visibilitychange', () => { if(document.hidden && stage!=='tap') endIntro(); });
let tickAt = performance.now();
const splashTick = setInterval(() => {
  const now = performance.now(), dt = now-tickAt; tickAt = now;
  if(!stage || stage==='tap' || gate.matches) return;
  spent += dt;
  if(stage==='still'){ if(spent > 3500) endIntro(); return; }
  if(stage==='hold'){ if(spent > INTRO_HOLD) endIntro(); return; }
  if(stage==='video'){
    if(introVideo.currentTime >= INTRO_OUT){ toStage('hold'); introVideo.pause(); }
    else if(spent > 8000) endIntro();
    else if(!introVideo.currentTime && spent > 2500) introStill();      // сеть медленная, ролик так и не пришёл
    return;
  }
  const pct = Math.min(100, Math.round(spent/SPLASH_MS*100));
  gid('loaderBar').style.transform = `scaleX(${pct/100})`;
  if(pct >= 100 && document.readyState!=='loading'){      // меню нужны и модули онлайна, они грузятся последними
    clearInterval(splashTick);
    goHome(DEV_MENU ? 'fade' : 'iris');
  }
}, 80);
// Игра открылась заново сама, с сохранением из аккаунта: сразу загрузка, без заставки
let resumed = false; try { resumed = !!sessionStorage.getItem('globo_rush_resume'); sessionStorage.removeItem('globo_rush_resume'); } catch(e){}
// На сайте ветки dev заставки и загрузки нет: сразу меню
if(DEV_MENU){ toStage('still'); endIntro(); spent = SPLASH_MS; intro.style.display = 'none'; }
else if(resumed){ toStage('still'); endIntro(); spent = SPLASH_MS-900; }
startIntro();
