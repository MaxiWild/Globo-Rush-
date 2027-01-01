"use strict";
// Действия кнопок меню

gid('pauseBtn').onclick = () => { if(running) togglePause(); };
gid('resumeBtn').onclick = togglePause;
gid('pauseHomeBtn').onclick = exitShift;
gid('pauseEndShiftBtn').onclick = endShiftNow;
gid('endHomeBtn').onclick = exitShift;

gid('startBtn').onclick = () => { if(!saveData.guided) return openGuide(true); if(online.home?.()) return online.open(); updateSaveUI(); showScreen('modeScreen','flex','fwd'); };
gid('modeBackBtn').onclick = goHome;
document.querySelectorAll('.mode-card[data-mode]').forEach(b => b.onclick = () => {
  const go = () => { if(GAME_MODES[b.dataset.mode]) currentMode=GAME_MODES[b.dataset.mode]; startGameCountdown(true); }, tx = pickTx();
  if(horseOut(b.dataset.mode)) ask(fill(tx.horseAsk, { x:VEHICLES[saveData.settings.vehicle].name, v:VEHICLES[spare()].name }), tx.go, go); else go();
});

gid('openProfileBtn').onclick = () => { renderProfile(); showScreen('profileScreen','flex','card'); };
gid('profileBackBtn').onclick = () => goHome('card');
gid('playerNameInput').oninput = () => { saveData.profile.name = gid('playerNameInput').value.trim() || 'Courier'; persistSave(); };

gid('giftBtn').onclick = takeGift;
gid('chargeBtn').onclick = tapEnergy;
gid('rankBtn').onclick = () => { renderRanks(); showScreen('ranksScreen','flex','fwd'); const box = gid('rankGrid'), el = box.querySelector('.now'); box.scrollTop = el.offsetTop-4; };
gid('ranksBackBtn').onclick = () => { renderProfile(); showScreen('profileScreen','flex','back'); };
gid('ownedRow').onclick = e => { const b = e.target.closest('button'); if(b) openPick(b.dataset.open); };

gid('openChallengesBtn').onclick = () => { renderChallenges(); showScreen('challengesScreen','flex','card'); };
gid('challengesBackBtn').onclick = () => { gid('chInfo').hidden = true; goHome('card'); };
gid('chRefreshBtn').onclick = rerollDaily;
gid('purse').onclick = () => openExchange(gid('exchange').hidden);
gid('purse').onkeydown = e => { if(e.key==='Enter' || e.key===' '){ e.preventDefault(); openExchange(gid('exchange').hidden); } };
gid('exchange').onclick = e => {
  const b = e.target.closest('button'), r = gid('exchange').getBoundingClientRect();
  if(b) exchange(b.parentNode.dataset.way, +b.dataset.n);
  else if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) openExchange(false);
};
setInterval(() => { if(curScreen==='challengesScreen') renderChallenges(); }, 20000);      // время до 16:00 и сама смена челленджей
gid('chInfoBtn').onclick = () => { const b = gid('chInfo'); b.hidden = !b.hidden; };
gid('chInfo').onclick = e => { e.currentTarget.hidden = true; };

gid('openSettingsBtn').onclick = () => { showScreen('settingsScreen','flex','card'); probeScreen(2000); };
gid('settingsBackBtn').onclick = () => goHome('card');
gid('ask').onclick = e => { if(e.target===e.currentTarget) closeAsk(); };
gid('ask').onkeydown = e => {
  if(e.key==='Escape'){ if(closePad()) openDev(); else closeAsk(); return; }
  if(e.key==='Enter' && e.target.matches('input')){ e.preventDefault(); gid('askBtns').querySelector('.primary').click(); return; }
  if(e.key!=='Tab') return;                               // выбор не уходит на кнопки под окном
  const all = [...gid('ask').querySelectorAll('input,button')], i = all.indexOf(document.activeElement);
  e.preventDefault(); all[(i+(e.shiftKey ? -1 : 1)+all.length)%all.length].focus();
};
gid('langBtn').onclick = () => openAsk(`🌐 ${t('language')}`, SUPPORTED_LANGS.map(k => [LANG_NAMES[k], () => { saveData.settings.lang = k; persistSave(); applyTranslations(); }, k===saveData.settings.lang]), true);
gid('toggleSoundBtn').onclick = () => { saveData.settings.sound=!saveData.settings.sound; if(!saveData.settings.sound){ stopMusic(); stopAllMp3(); muteScooterSound(); } else startMusic(); persistSave(); applyTranslations(); };
gid('toggleMusicBtn').onclick = () => { saveData.settings.music=!saveData.settings.music; if(saveData.settings.music) startMusic(); else stopMusic(); persistSave(); applyTranslations(); };
gid('toggleVibBtn').onclick = () => { saveData.settings.vibration=!saveData.settings.vibration; if(saveData.settings.vibration) vibrate(30,0.35); persistSave(); applyTranslations(); };
gid('toggleControlBtn').onclick = gid('guideCtlBtn').onclick = () => { saveData.settings.control = sliderOn() ? 'buttons' : 'slider'; clearTouchButtons(); persistSave(); applyTranslations(); renderGuide(); };
gid('guideNextBtn').onclick = () => { if(guideStep < guideTx().steps.length-1){ guideStep++; renderGuide(); guideSlide(1); } else endGuide(); };
gid('guideBackBtn').onclick = () => { if(guideStep){ guideStep--; renderGuide(); guideSlide(-1); } else if(guideFirst) goHome(); else showScreen('settingsScreen','flex','back'); };
gid('guideSkipBtn').onclick = endGuide;
gid('howBtn').onclick = () => openGuide(false);
const HZ_TX = {                                            // почему 120 сейчас нельзя включить
  ru:{ saver:'Включено энергосбережение, поэтому игра идёт в 60 Гц. Выключите его, и 120 Гц снова можно будет включить.', heavy:'Две смены подряд телефон не удержал 100 кадров в секунду, поэтому игра идёт в 60 Гц. Завтра она попробует 120 Гц снова.', screen:'Экран сейчас даёт {n} Гц. Если он умеет 120, включите высокую частоту в настройках телефона и выключите энергосбережение.' },
  uk:{ saver:'Увімкнено енергозбереження, тому гра йде в 60 Гц. Вимкніть його, і 120 Гц знову можна буде ввімкнути.', heavy:'Дві зміни поспіль телефон не втримав 100 кадрів за секунду, тому гра йде в 60 Гц. Завтра вона спробує 120 Гц знову.', screen:'Екран зараз дає {n} Гц. Якщо він уміє 120, увімкніть високу частоту в налаштуваннях телефона й вимкніть енергозбереження.' },
  pl:{ saver:'Oszczędzanie baterii jest włączone, więc gra działa w 60 Hz. Wyłącz je, a 120 Hz znów będzie można włączyć.', heavy:'Dwie zmiany z rzędu telefon nie utrzymał 100 klatek na sekundę, więc gra działa w 60 Hz. Jutro znów spróbuje 120 Hz.', screen:'Ekran daje teraz {n} Hz. Jeśli obsługuje 120, włącz wysoką częstotliwość w ustawieniach telefonu i wyłącz oszczędzanie baterii.' },
  en:{ saver:'Battery saver is on, so the game runs at 60 Hz. Turn it off and 120 Hz can be switched on again.', heavy:'The phone could not hold 100 frames per second for two shifts in a row, so the game runs at 60 Hz. It will try 120 Hz again tomorrow.', screen:'The screen now gives {n} Hz. If it can do 120, turn on the high refresh rate in the phone settings and turn battery saver off.' }
};
gid('toggleHzBtn').onclick = () => {
  if(!can120()){ openAsk((HZ_TX[saveData.settings.lang]||HZ_TX.en)[whyNot120()].replace('{n}', screenHz), [['OK', null, true]]); probeScreen(4000); return; }
  saveData.settings.highHz=!saveData.settings.highHz; persistSave(); showHz(); };

gid('aboutBtn').onclick = () => { renderReadme(); showScreen('readmeScreen','flex','fwd'); };
gid('readmeBackBtn').onclick = () => { showScreen('settingsScreen','flex','back'); };
gid('resetSaveBtn').onclick = () => { ask(t('resetConfirm'), askTx().reset, () => { const d=defaultSave(); saveData.stats=d.stats; saveData.wallet=d.wallet; saveData.gems=d.gems; saveData.daily=d.daily; saveData.wear=d.wear; saveData.health=d.health; saveData.energy=d.energy; saveData.owned=d.owned; saveData.gear=d.gear; saveData.tune=d.tune; saveData.rent=d.rent; saveData.xp=d.xp; saveData.rankSeen=d.rankSeen; saveData.stepSeen=d.stepSeen; saveData.fresh=d.fresh; saveData.guided=false; saveData.dove=d.dove; saveData.dev={ t:saveData.dev.t, fps:saveData.dev.fps }; dropLocked(); applyMap(saveData.settings.map); updateMapBtn(); persistSave(); updateSaveUI(); renderProfile(); renderChallenges(); updatePurse(); }); };
