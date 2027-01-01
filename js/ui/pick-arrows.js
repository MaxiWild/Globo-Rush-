"use strict";
// [pick-arrows] Стрелки «<» и «>» по бокам любой ленты карточек: гараж, тюнинг, «Курьер», экипировка, список соперников

const ARROW_WORDS = { en:['Previous','Next'], uk:['Попередній','Наступний'], pl:['Poprzedni','Następny'], ru:['Предыдущий','Следующий'] };
const arrowWord = dir => (ARROW_WORDS[saveData.settings.lang] || ARROW_WORDS.en)[dir<0 ? 0 : 1];
function arrowBtn(dir, tap){
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'pick-arrow ' + (dir<0 ? 'prev' : 'next'); b.innerHTML = `<svg viewBox="0 0 24 52"><path d="${dir<0 ? 'M19 5 5 26l14 21' : 'M5 5l14 21L5 47'}"/></svg>`;
  b.setAttribute('aria-label', arrowWord(dir)); b.onclick = tap;
  return b;
}
{
  const sync = k => {
    gid(k+'Screen').querySelectorAll('.pick-arrow').forEach((b, i) => b.setAttribute('aria-label', arrowWord(i || -1)));
  };
  const step = (k, dir) => {
    const cards = [...gid(k+'Screen').querySelector('.pick-row').children];
    const at = cards.findIndex(c => c.classList.contains('selected'));
    if(at>=0) cards[(at+dir+cards.length)%cards.length].onclick();
  };
  for(const k in PICKS){
    const screen = gid(k+'Screen');
    const [prev, next] = [-1, 1].map(dir => arrowBtn(dir, () => step(k, dir)));
    const row = screen.querySelector('.pick-row'), strip = document.createElement('div');
    strip.className = 'pick-strip';
    row.replaceWith(strip);
    strip.append(prev, row, next);                    // [pick-strip]
  }
  const render = renderPick;
  renderPick = k => { render(k); sync(k); };

  const shown = () => Object.keys(PICKS).find(k => curScreen===k+'Screen');
  let frame = 0;
  const settle = () => {
    const k = shown(); if(!k) return;
    fitRow(k, true);                                  // the screen is displayed by now: measure at once
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { if(shown()===k) fitRow(k, false); });
  };
  const show = showScreen;
  showScreen = (...args) => { show(...args); settle(); };
  addEventListener('resize', settle);
  addEventListener('orientationchange', settle);
  if(document.fonts) document.fonts.ready.then(settle);
  // Back / Repair / Eat change width with their text, which moves the free space
  const watch = new ResizeObserver(() => { const k = shown(); if(k) fitRow(k, false); });
  for(const k in PICKS) [k+'BackBtn', k+'FixBtn'].forEach(id => watch.observe(gid(id)));
}
