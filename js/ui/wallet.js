"use strict";
// Кошелёк и обмен валют

// Злотые и алмазы видны там, где их тратят или получают; в главном меню и настройках их нет
const PURSE_ON = ['challengesScreen','courierScreen','garageScreen','mapScreen'];      // только там, где деньги тратят или получают
// Обмен валют: алмаз покупают дороже, чем продают, чтобы челленджи оставались выгоднее
const GEM_BUY = 300, GEM_SELL = 50;
const EX_TX = {
  ru:{ title:'Обмен валют', ask:'Обменять {a} на {b}?' }, uk:{ title:'Обмін валют', ask:'Обміняти {a} на {b}?' },
  pl:{ title:'Wymiana walut', ask:'Wymienić {a} na {b}?' }, en:{ title:'Currency exchange', ask:'Exchange {a} for {b}?' }
};
const exTx = () => EX_TX[saveData.settings.lang] || EX_TX.en;
function renderExchange(){
  gid('exTitle').textContent = exTx().title;
  gid('exchange').querySelectorAll('.ex-row').forEach(row => {
    const buying = row.dataset.way==='buy';
    row.firstElementChild.textContent = buying ? `💰 ${GEM_BUY} ${CUR} → 💎 1` : `💎 1 → 💰 ${GEM_SELL} ${CUR}`;
    row.querySelectorAll('button').forEach(b => { b.disabled = buying ? saveData.wallet < GEM_BUY*b.dataset.n : saveData.gems < +b.dataset.n; });
  });
}

function openExchange(open){ if(open) renderExchange(); gid('exchange').hidden = !open; gid('purse').setAttribute('aria-expanded', !!open); }
function exchange(way, n, sure){
  const buying = way==='buy', zl = n*(buying ? GEM_BUY : GEM_SELL);
  if(buying ? saveData.wallet<zl : saveData.gems<n) return;
  const a = `${zl} ${CUR}`, b = `${n} 💎`;
  if(n>1 && !sure){ ask(fill(exTx().ask, buying ? { a, b } : { a:b, b:a }), askTx().swap, () => exchange(way, n, true)); return; }
  addMoney(buying ? -zl : zl); saveData.gems += buying ? n : -n; persistSave(); vibrate(30,.3);
  [988,1319].forEach((f,i) => setTimeout(() => tone(f,.12,'triangle',.12), i*80));
  updatePurse(true); renderExchange();
  // цены и кнопки на открытом экране зависят от кошелька
  const pick = curScreen.replace('Screen',''); if(PICKS[pick]) renderPick(pick); else if(curScreen==='challengesScreen') renderChallenges(); else if(curScreen==='mapScreen') renderMaps();
}
function updatePurse(pop){
  const el = gid('purse'); if(el.dataset.at!==curScreen) openExchange(false); el.classList.toggle('on', PURSE_ON.includes(curScreen)); if(PURSE_ON.includes(curScreen)) el.dataset.at = curScreen;
  el.firstChild.textContent = '💰 '+formatPLN(saveData.wallet); el.lastChild.textContent = '💎 '+saveData.gems;
  if(pop===true){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
