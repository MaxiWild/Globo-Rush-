"use strict";
// Ранги: названия, уровни Bronze...Diamond, открытие предметов, начисление опыта

const RANK_TX = {
  ru:{ title:'Ранги', rank:'Ранг', xp:'опыта', left:'До ранга {r} осталось {n} опыта', top:'Высший ранг. Ты король улиц!', up:'Новый ранг {r}!', open:'Открыто', got:'Опыт', short:'Не хватает',
    fresh:'Первые 5 смен за день дают двойной опыт, сегодня осталось {n}.', half:'На полпути к рангу {r} подарок {z}.', twice:'Двойной опыт', mid:'Полпути к рангу {r}!',
    how:'Заказ +{o}, в свободной езде +{f}. Смена от 5 заказов +{s}, без падений ещё +{c}. Победа над соперником +{w}. Челленджи от +{e} до +{g}.',
    names:['Новичок','Стажёр','Курьер','Знаток улиц','Гонщик','Профи','Мастер','Эксперт','Ас','Чемпион','Легенда','Король улиц'] },
  uk:{ title:'Ранги', rank:'Ранг', xp:'досвіду', left:'До рангу {r} залишилося {n} досвіду', top:'Найвищий ранг. Ти король вулиць!', up:'Новий ранг {r}!', open:'Відкрито', got:'Досвід', short:'Не вистачає',
    fresh:'Перші 5 змін за день дають подвійний досвід, сьогодні лишилося {n}.', half:'На півдорозі до рангу {r} подарунок {z}.', twice:'Подвійний досвід', mid:'Півдороги до рангу {r}!',
    how:'Замовлення +{o}, у вільній їзді +{f}. Зміна від 5 замовлень +{s}, без падінь ще +{c}. Перемога над суперником +{w}. Челенджі від +{e} до +{g}.',
    names:['Новачок','Стажер','Кур’єр','Знавець вулиць','Гонщик','Профі','Майстер','Експерт','Ас','Чемпіон','Легенда','Король вулиць'] },
  pl:{ title:'Rangi', rank:'Ranga', xp:'dośw.', left:'Do rangi {r} brakuje {n} dośw.', top:'Najwyższa ranga. Jesteś królem ulic!', up:'Nowa ranga {r}!', open:'Odblokowano', got:'Dośw.', short:'Brakuje',
    fresh:'Pierwsze 5 zmian dnia daje podwójne dośw., dziś zostało {n}.', half:'W połowie drogi do rangi {r} prezent {z}.', twice:'Podwójne dośw.', mid:'Połowa drogi do rangi {r}!',
    how:'Zamówienie +{o}, w swobodnej jeździe +{f}. Zmiana od 5 zamówień +{s}, bez upadku jeszcze +{c}. Wygrana z rywalem +{w}. Wyzwania od +{e} do +{g}.',
    names:['Nowicjusz','Stażysta','Kurier','Znawca ulic','Rajdowiec','Zawodowiec','Mistrz fachu','Ekspert','As','Czempion','Legenda','Król ulic'] },
  en:{ title:'Ranks', rank:'Rank', xp:'XP', left:'{n} XP left to rank {r}', top:'Top rank. You are the king of the streets!', up:'New rank {r}!', open:'Unlocked', got:'XP', short:'Missing',
    fresh:'The first 5 shifts of the day give double XP, {n} left today.', half:'Halfway to rank {r} you get {z}.', twice:'Double XP', mid:'Halfway to rank {r}!',
    how:'Order +{o}, in free roam +{f}. A shift with 5+ orders +{s}, with no falls another +{c}. Beating the rival +{w}. Challenges +{e} to +{g}.',
    names:['Rookie','Trainee','Courier','Street expert','Racer','Pro','Master','Expert','Ace','Champion','Legend','King of the streets'] }
};
const rankTx = () => RANK_TX[saveData.settings.lang] || RANK_TX.en;
const rankAt = xp => 13 - RANK_XP.filter(n => xp>=n).length;
const rankNow = () => rankAt(saveData.xp);

saveData.rankSeen ??= rankNow();                          // старое сохранение: за ранги прошлых смен не награждаем
// Шаги пути: чётный = новый ранг, нечётный = половина пути до следующего
const stepAt = xp => { const i = 12-rankAt(xp), b = RANK_XP[i+1]; return i*2 + (b && xp>=(RANK_XP[i]+b)/2 ? 1 : 0); };
saveData.stepSeen ??= stepAt(saveData.xp);
const freshLeft = () => saveData.fresh.day===today() ? Math.max(0, FRESH_SHIFTS-saveData.fresh.n) : FRESH_SHIFTS;
const unlocked = o => rankShown() <= (o.rank || 12);
const RANK_TIER = ['Diamond','Gold','Silver','Bronze'], tierOf = r => Math.ceil(r/3), tierName = r => RANK_TIER[tierOf(r)-1];      // уровень на три ранга: 12-10 Bronze ... 3-1 Diamond, одинаково на всех языках
const rankLabel = r => `${rankTx().rank} ${r}`;
let shiftXp0 = 0;                                        // опыт в начале смены
function addXp(n){
  const was = rankNow(); saveData.xp += n;
  if(running && rankNow()<was) popups.push({ x:P.x, y:P.y-215, txt:'🎖️ '+fill(rankTx().up, { r:rankNow() }), t:3, c:'#ffd54f' });
}
