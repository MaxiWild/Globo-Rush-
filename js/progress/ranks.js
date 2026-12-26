"use strict";
// Ранги: названия, уровни Bronze...Diamond, открытие предметов, начисление опыта

const RANK_TX = {
  ru:{ title:'Ранги', rank:'Ранг', xp:'опыта', left:'До ранга {r} осталось {n} опыта', top:'Высший ранг. Ты король улиц!', up:'Новый ранг {r}!', open:'Открыто', got:'Опыт', short:'Не хватает',
    how:'Заказ +10, в свободной езде +5. Смена от 5 заказов +20, без падений ещё +20. Победа над соперником +40. Челленджи от +15 до +60.',
    names:['Новичок','Стажёр','Курьер','Знаток улиц','Гонщик','Профи','Мастер','Эксперт','Ас','Чемпион','Легенда','Король улиц'] },
  uk:{ title:'Ранги', rank:'Ранг', xp:'досвіду', left:'До рангу {r} залишилося {n} досвіду', top:'Найвищий ранг. Ти король вулиць!', up:'Новий ранг {r}!', open:'Відкрито', got:'Досвід', short:'Не вистачає',
    how:'Замовлення +10, у вільній їзді +5. Зміна від 5 замовлень +20, без падінь ще +20. Перемога над суперником +40. Челенджі від +15 до +60.',
    names:['Новачок','Стажер','Кур’єр','Знавець вулиць','Гонщик','Профі','Майстер','Експерт','Ас','Чемпіон','Легенда','Король вулиць'] },
  pl:{ title:'Rangi', rank:'Ranga', xp:'dośw.', left:'Do rangi {r} brakuje {n} dośw.', top:'Najwyższa ranga. Jesteś królem ulic!', up:'Nowa ranga {r}!', open:'Odblokowano', got:'Dośw.', short:'Brakuje',
    how:'Zamówienie +10, w swobodnej jeździe +5. Zmiana od 5 zamówień +20, bez upadku jeszcze +20. Wygrana z rywalem +40. Wyzwania od +15 do +60.',
    names:['Nowicjusz','Stażysta','Kurier','Znawca ulic','Rajdowiec','Zawodowiec','Mistrz fachu','Ekspert','As','Czempion','Legenda','Król ulic'] },
  en:{ title:'Ranks', rank:'Rank', xp:'XP', left:'{n} XP left to rank {r}', top:'Top rank. You are the king of the streets!', up:'New rank {r}!', open:'Unlocked', got:'XP', short:'Missing',
    how:'Order +10, in free roam +5. A shift with 5+ orders +20, with no falls another +20. Beating the rival +40. Challenges +15 to +60.',
    names:['Rookie','Trainee','Courier','Street expert','Racer','Pro','Master','Expert','Ace','Champion','Legend','King of the streets'] }
};
const rankTx = () => RANK_TX[saveData.settings.lang] || RANK_TX.en;
const rankAt = xp => 13 - RANK_XP.filter(n => xp>=n).length;
const rankNow = () => rankAt(saveData.xp);

saveData.rankSeen ??= rankNow();                          // старое сохранение: за ранги прошлых смен не награждаем
const unlocked = o => rankShown() <= (o.rank || 12);
const RANK_TIER = ['Diamond','Gold','Silver','Bronze'], tierOf = r => Math.ceil(r/3), tierName = r => RANK_TIER[tierOf(r)-1];      // уровень на три ранга: 12-10 Bronze ... 3-1 Diamond, одинаково на всех языках
const rankLabel = r => `${rankTx().rank} ${r}`;
let shiftXp0 = 0;                                        // опыт в начале смены
function addXp(n){
  const was = rankNow(); saveData.xp += n;
  if(running && rankNow()<was) popups.push({ x:P.x, y:P.y-215, txt:'🎖️ '+fill(rankTx().up, { r:rankNow() }), t:3, c:'#ffd54f' });
}
