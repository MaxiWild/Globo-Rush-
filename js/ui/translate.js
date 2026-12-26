"use strict";
// Подстановка текстов на экраны

function applyTranslations(){
  document.documentElement.lang = saveData.settings.lang;
  gid('rotateWarning').setAttribute('aria-label', t('rotateMsg'));
  if(gid('introTapText')) gid('introTapText').textContent = t('tapStart');
  gid('startBtn').textContent = t('startDelivery');
  gid('openChallengesBtn').textContent = t('challenges');
  renderCouriers();
  gid('openProfileBtn').setAttribute('aria-label', t('profile'));
  gid('playerNameInput').setAttribute('aria-label', t('riderName'));
  gid('playerNameInput').value = saveData.profile.name || 'Courier';
  gid('challengesTitle').textContent = t('challenges').replace('🏅 ','');
  gid('modeTitle').textContent = t('selectMode');
  gid('modeClassicTitle').textContent = t('classic');
  gid('modeClassicDesc').textContent = t('classicDesc');
  gid('modeRushTitle').textContent = t('rush');
  gid('modeRushDesc').textContent = t('rushDesc');
  gid('modeFreeTitle').textContent = t('freeRoam');
  gid('modeFreeDesc').textContent = t('freeRoamDesc');
  gid('modeCompTitle').textContent = t('compTitle');
  gid('modeCompDesc').textContent = t('compDesc');
  updateMapBtn();
  gid('modeBackBtn').textContent = t('back');
  gid('settingsTitle').textContent = t('settings');
  gid('lblLang').textContent = t('language');
  gid('lblSound').textContent = t('sound');
  gid('lblMusic').textContent = t('music');
  gid('lblVibration').textContent = t('vibration');
  gid('lblHighHz').textContent = t('refreshRate');
  gid('settingsBackBtn').textContent = t('back');
  gid('profileBackBtn').textContent = t('back');
  gid('challengesBackBtn').textContent = t('back');
  gid('readmeBackBtn').textContent = gid('guideBackBtn').textContent = gid('ranksBackBtn').textContent = t('back');
  gid('howBtn').textContent = '❓ '+guideTx().how; gid('guideSkipBtn').textContent = guideTx().skip;
  gid('resetSaveBtn').textContent = t('resetProgress');
  gid('btnJump').textContent = t('jump');
  gid('countdownCaption').textContent = t('getReady');
  gid('lblResume').textContent = t('resume');
  gid('lblFinishShift').textContent = t('finishShift');
  gid('lblHome').textContent = t('home');
  gid('endTitle').textContent = t('shiftComplete');
  gid('playAgainBtn').textContent = t('playAgain'); online.translate?.();
  gid('endHomeBtn').textContent = t('home');
  gid('hint').innerHTML = t('hint');
  gid('buildVersionBtn').textContent = BUILD_VERSION;
  const sel = saveData.settings.lang;
  const about = {uk:'Про гру',en:'About',pl:'O grze',ru:'Об игре'}[sel] || 'About';
  gid('readmeTitle').textContent = about; gid('aboutBtn').setAttribute('aria-label', about);
  updatePurse();

  gid('langName').textContent = LANG_NAMES[saveData.settings.lang];
  const setToggle = (id, on, txt) => {
    const b = gid(id);
    b.textContent = txt || (on ? t('on') : t('off'));
    b.classList.toggle('on', on);
  };
  setToggle('toggleSoundBtn', saveData.settings.sound);
  setToggle('toggleMusicBtn', saveData.settings.music);
  setToggle('toggleVibBtn', saveData.settings.vibration);
  setToggle('toggleFpsBtn', saveData.settings.showFps);
  gid('lblFps').textContent = {ru:'Показывать FPS в игре',uk:'Показувати FPS у грі',pl:'Pokazuj FPS w grze',en:'Show FPS in game'}[saveData.settings.lang] || 'Show FPS in game';
  const [ctlName, ctlKinds, ctlHints] = CONTROL_TX[sel] || CONTROL_TX.en, ctl = sliderOn() ? 1 : 0;
  gid('lblControl').textContent = ctlName; gid('controlHint').textContent = ctlHints[ctl]; gid('toggleControlBtn').textContent = ctlKinds[ctl];
  document.body.classList.toggle('ctl-slider', sliderOn()); applyPad();
  setToggle('toggleHzBtn', saveData.settings.highHz, saveData.settings.highHz ? '120 Hz' : '60 Hz');
  updateSaveUI();
  renderChallenges();
}

function updateSaveUI(){
  const s = saveData.stats, best = (id, txt) => { const el = gid(id); el.textContent = txt || `${t('bestPrefix')} —`; el.classList.toggle('none', !txt); };
  best('modeClassicBest', s.bestClassicTime !== null ? `${t('bestPrefix')} ${formatTime(s.bestClassicTime)}` : '');
  best('modeRushBest', s.bestRushEarned > 0 ? `${t('bestPrefix')} ${formatPLN(s.bestRushEarned)}` : '');
  best('modeCompBest', (s.compWins||0) > 0 ? `${t('compWinsLbl')} ${s.compWins}` : '');
  best('modeFreeBest', s.freeDelivered > 0 ? `${t('delivered')} ${s.freeDelivered}` : '');
}
