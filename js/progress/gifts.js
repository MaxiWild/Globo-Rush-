"use strict";
// Подарки: новый ранг и бонус за вход

/* Поздравление с рангом и бонус за вход: один экран, показывается по очереди */
const RANK_GEMS = r => r>8 ? 1 : r>5 ? 2 : r>2 ? 3 : 5;            // алмазы за новый ранг
const LOGIN_ZL = [30, 40, 50, 60, 80, 100], LOGIN_GEMS = 5;          // шесть дней злотые, на седьмой алмазы
const GIFT_TX = {
  ru:{ tip:'Чаевые', take:'Забрать', day:'День', login:'Бонус за вход', note:'Заходи каждый день. Пропустишь день, и серия начнётся заново.', opened:'Теперь можно купить' },
  uk:{ tip:'Чайові', take:'Забрати', day:'День', login:'Бонус за вхід', note:'Заходь щодня. Пропустиш день, і серія почнеться заново.', opened:'Тепер можна купити' },
  pl:{ tip:'Napiwek', take:'Odbierz', day:'Dzień', login:'Bonus za wejście', note:'Wchodź codziennie. Jeśli opuścisz dzień, seria zacznie się od nowa.', opened:'Teraz możesz kupić' },
  en:{ tip:'Tip', take:'Collect', day:'Day', login:'Daily bonus', note:'Come back every day. Miss a day and the streak starts over.', opened:'Now on sale' }
};
const giftTx = () => GIFT_TX[saveData.settings.lang] || GIFT_TX.en;
const today = () => Math.floor(Date.now()/864e5 - new Date().getTimezoneOffset()/1440);      // номер дня по времени телефона
let giftTake = null;
function nextGift(){
  if(giftTake || running || !['startScreen','modeScreen','endScreen'].includes(curScreen)) return;
  if(busy){ setTimeout(nextGift, 300); return; }               // шторка закрывает экран: окно не должно всплыть поверх новой смены
  const tx = giftTx(), r = rankNow(), was = saveData.rankSeen, { day, n } = saveData.login; let html;
  if(r<was){
    let gems = 0; for(let i=r;i<was;i++) gems += gain(RANK_GEMS(i));
    html = `<i class="medal big m${Math.ceil(r/3)}">${r}</i><h1>${fill(rankTx().up, { r })}</h1><b class="gift-name">${rankTx().names[12-r]}</b>
      <span>${tx.opened}</span><div class="rank-items">${rankItems(r, was-1).map(o => `<span>${o.pic}${o.name}</span>`).join('')}</div><b class="gift-prize">+${gems} 💎</b>`;
    giftTake = () => { saveData.rankSeen = r; saveData.gems += gems; };
    celebrate(false);
  } else if(curScreen==='startScreen' && today()>day){
    const d = today()-day===1 ? n%7+1 : 1;
    html = `<h1>${tx.login}</h1><div class="gift-days">${[...LOGIN_ZL.map(v => `${gain(v)} ${CUR}`), `${gain(LOGIN_GEMS)} 💎`].map((v, i) => `<div class="tile${i+1===d ? ' now' : i+1<d ? ' got' : ''}"><span>${tx.day} ${i+1}</span><i>${i+1<d ? '✅' : i<6 ? '💰' : '💎'}</i><b>${v}</b></div>`).join('')}</div><span>${tx.note}</span>`;
    giftTake = () => { saveData.login = { day:today(), n:d }; d<7 ? addMoney(gain(LOGIN_ZL[d-1])) : saveData.gems += gain(LOGIN_GEMS); };
  } else return;
  gid('giftBody').innerHTML = html; gid('giftBtn').textContent = tx.take; gid('gift').hidden = false;
}
function takeGift(){
  if(!giftTake) return;
  giftTake(); giftTake = null; persistSave(); gid('gift').hidden = true; updatePurse(true); vibrate(40,.4);
  [784,988,1319].forEach((f,i) => setTimeout(() => tone(f,.14,'triangle',.13), i*80));
  setTimeout(nextGift, 350);
}
