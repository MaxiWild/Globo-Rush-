"use strict";
// Челленджи дня

/* Челленджи дня: каждый день в 16:00 выпадают 15 новых. Лёгкие платят злотыми, остальные алмазами */
const DAILY_HOUR = 16, DAILY_COUNT = 16, EASY_COUNT = 6, REROLL_PRICE = 35, EASY_PAY = 70, HARD_GEMS = 5;         // обновление стоит алмазы
// задача: ступени [цель, сложность]: 1 = лёгкая, платит EASY_PAY злотых, 2 платит 2 алмаза, 3 платит HARD_GEMS. REROLL_PRICE не меньше, чем все алмазы одного списка (до 35), иначе обновлять было бы выгодно. По умолчанию прогресс копится; best = лучший результат за смену, time = уложиться в секунды
const DAILY_POOL = {
  deliver:[[8,1],[20,2],[40,3]], earn:[[130,1],[310,2],[730,3]], shift:[[2,1],[4,2],[7,3]], clean:[[1,1],[3,2],[5,3]],
  km:[[15,1],[40,2],[90,3]], ekm:[[12,1],[30,2]], boost:[[4,1],[12,2]], jump:[[40,1],[120,2]], rain:[[2,1],[6,2]],
  fast:[[3,1],[8,2],[15,3]], high:[[5,1],[15,2]], stun:[[2,1],[5,2]], pit:[[5,3]], efree:[[430,2],[600,3]], win:[[1,2],[3,3]], spend:[[20,1],[60,2]],
  g_classic:[[8,1],[20,2]], g_rush:[[8,1],[20,2]], g_free:[[10,1],[25,2],[40,3]], g_competition:[[6,1],[15,2]],
  pair:[[4,1],[12,2]], kmrow:[[3,1],[6,2],[10,3]],
  rush:[[100,1],[170,2],[260,3]], row:[[6,1],[10,2],[18,3]], classic:[[150,1],[110,2],[80,3]],
  m_city:[[8,1],[18,2]], m_winter:[[8,1],[18,2]], m_xmas:[[8,1],[18,2]],
  m_warszawa:[[8,1],[18,2]], m_krakow:[[8,1],[18,2]], m_gdansk:[[8,1],[18,2]], m_zakopane:[[8,1],[18,2]], m_wroclaw:[[8,1],[18,2]], m_katowice:[[8,1],[18,2]],
  r_dan:[[6,1],[15,2]], r_witt:[[6,1],[15,2]], r_evg:[[6,1],[15,2]], r_mahmud:[[6,1],[15,2]], r_x:[[6,1],[15,2]], r_alex:[[6,1],[15,2]],
  v_kissbi:[[6,1],[15,2]], v_furia:[[6,1],[15,2]], v_rs:[[6,1],[15,2]], v_mk:[[6,1],[15,2]], v_zxr:[[6,1],[15,2]], v_rocket:[[6,1],[15,2]], v_pcr:[[6,1],[15,2]], v_kor4:[[6,1],[15,2]], v_reaktor:[[6,1],[15,2]], v_samic:[[6,1],[15,2]]
};
const DAILY_BEST = ['rush','row','kmrow'], DAILY_TIME = ['classic'];
const DAILY_TX = {
  ru:{ deliver:'Доставить заказов: {n}', earn:'Заработать {n} '+CUR, shift:'Закончить смены с 5+ заказами: {n}', clean:'Смены с 5+ заказами без падений: {n}', km:'Проехать {n} км', ekm:'Проехать {n} км на электротранспорте', boost:'Проехать по ускорителям: {n}', jump:'Прыгнуть раз: {n}', rain:'Доставить под дождём: {n}', fast:'Доставить быстрее 12 секунд: {n}', high:'Доставить на высокие платформы: {n}', stun:'Оглушить соперника прыжком: {n}', pit:'Столкнуть оглушённого соперника в овраг: {n}', efree:'Заработать {n} '+CUR+' в свободной езде', win:'Выиграть соревнований: {n}', spend:'Потратить {n} '+CUR+' на ремонт и еду', rush:'Заработать {n} '+CUR+' за один «Час пик»', row:'Доставить за смену без падений: {n}', classic:'Пройти «Классику» быстрее {t}', mode:'Доставить в режиме «{x}»: {n}', pair:'Забрать заказ, пока везёшь другой: {n}', kmrow:'Проехать {n} км за смену без падений', map:'Доставить на карте «{x}»: {n}', who:'Доставить за {x}: {n}', on:'Доставить на {x}: {n}',
    refresh:'🔄 Обновить', ask:'Заменить все 16 челленджей на новые за {n}? Прогресс невыполненных пропадёт.', gems:'за челленджи',
    info:'Каждый день в 16:00 появляются 16 новых челленджей. За лёгкие ты сразу получаешь {z} '+CUR+', за остальные алмазы 💎. Невыполненные сгорают.', next:'Новые появятся через {h} ч {m} мин.', price:'Кнопка «Обновить» сразу заменит все 16 за {p} 💎.' },
  uk:{ deliver:'Доставити замовлень: {n}', earn:'Заробити {n} '+CUR, shift:'Завершити зміни з 5+ замовленнями: {n}', clean:'Зміни з 5+ замовленнями без падінь: {n}', km:'Проїхати {n} км', ekm:'Проїхати {n} км на електротранспорті', boost:'Проїхати по прискорювачах: {n}', jump:'Стрибнути разів: {n}', rain:'Доставити під дощем: {n}', fast:'Доставити швидше 12 секунд: {n}', high:'Доставити на високі платформи: {n}', stun:'Оглушити суперника стрибком: {n}', pit:'Зіштовхнути оглушеного суперника в яр: {n}', efree:'Заробити {n} '+CUR+' у вільній їзді', win:'Виграти змагань: {n}', spend:'Витратити {n} '+CUR+' на ремонт і їжу', rush:'Заробити {n} '+CUR+' за одну «Годину пік»', row:'Доставити за зміну без падінь: {n}', classic:'Пройти «Класику» швидше {t}', mode:'Доставити в режимі «{x}»: {n}', pair:'Забрати замовлення, поки везеш інше: {n}', kmrow:'Проїхати {n} км за зміну без падінь', map:'Доставити на карті «{x}»: {n}', who:'Доставити за {x}: {n}', on:'Доставити на {x}: {n}',
    refresh:'🔄 Оновити', ask:'Замінити всі 16 челенджів на нові за {n}? Прогрес невиконаних зникне.', gems:'за челенджі',
    info:'Щодня о 16:00 з’являються 16 нових челенджів. За легкі ти одразу отримуєш {z} '+CUR+', за решту алмази 💎. Невиконані згорають.', next:'Нові з’являться через {h} год {m} хв.', price:'Кнопка «Оновити» одразу замінить усі 16 за {p} 💎.' },
  pl:{ deliver:'Dostarcz zamówienia: {n}', earn:'Zarób {n} '+CUR, shift:'Ukończ zmiany z 5+ zamówieniami: {n}', clean:'Zmiany z 5+ zamówieniami bez upadku: {n}', km:'Przejedź {n} km', ekm:'Przejedź {n} km pojazdem elektrycznym', boost:'Przejedź po przyspieszaczach: {n}', jump:'Skocz razy: {n}', rain:'Dostarcz w deszczu: {n}', fast:'Dostarcz szybciej niż w 12 sekund: {n}', high:'Dostarcz na wysokie platformy: {n}', stun:'Ogłusz rywala skokiem: {n}', pit:'Zepchnij ogłuszonego rywala do rowu: {n}', efree:'Zarób {n} '+CUR+' w swobodnej jeździe', win:'Wygraj zawody: {n}', spend:'Wydaj {n} '+CUR+' na naprawy i jedzenie', rush:'Zarób {n} '+CUR+' w jednej „Godzinie szczytu”', row:'Dostarcz w jednej zmianie bez upadku: {n}', classic:'Ukończ „Klasykę” szybciej niż {t}', mode:'Dostarcz w trybie „{x}”: {n}', pair:'Odbierz zamówienie, wioząc inne: {n}', kmrow:'Przejedź {n} km w jednej zmianie bez upadku', map:'Dostarcz na mapie „{x}”: {n}', who:'Dostarcz jako {x}: {n}', on:'Dostarcz na {x}: {n}',
    refresh:'🔄 Odśwież', ask:'Wymienić wszystkie 16 wyzwań na nowe za {n}? Postęp nieukończonych przepadnie.', gems:'za wyzwania',
    info:'Codziennie o 16:00 pojawia się 16 nowych wyzwań. Za łatwe od razu dostajesz {z} '+CUR+', za pozostałe diamenty 💎. Nieukończone przepadają.', next:'Nowe pojawią się za {h} godz. {m} min.', price:'Przycisk „Odśwież” od razu wymienia wszystkie 16 za {p} 💎.' },
  en:{ deliver:'Deliver orders: {n}', earn:'Earn {n} '+CUR, shift:'Finish shifts with 5+ orders: {n}', clean:'Shifts with 5+ orders and no falls: {n}', km:'Ride {n} km', ekm:'Ride {n} km on an electric ride', boost:'Ride over boost pads: {n}', jump:'Jump times: {n}', rain:'Deliver in the rain: {n}', fast:'Deliver in under 12 seconds: {n}', high:'Deliver to high platforms: {n}', stun:'Stun the rival with a jump: {n}', pit:'Push the stunned rival into a gap: {n}', efree:'Earn {n} '+CUR+' in Free Roam', win:'Win competitions: {n}', spend:'Spend {n} '+CUR+' on repairs and food', rush:'Earn {n} '+CUR+' in one Rush Hour', row:'Deliver in one shift without falling: {n}', classic:'Finish Classic faster than {t}', mode:'Deliver in {x} mode: {n}', pair:'Pick up an order while carrying another: {n}', kmrow:'Ride {n} km in one shift without falling', map:'Deliver on the {x} map: {n}', who:'Deliver as {x}: {n}', on:'Deliver on {x}: {n}',
    refresh:'🔄 Refresh', ask:'Replace all 16 challenges with new ones for {n}? Unfinished progress will be lost.', gems:'from challenges',
    info:'16 new challenges appear every day at 16:00. Easy ones pay {z} '+CUR+' right away, the rest pay diamonds 💎. Unfinished ones expire.', next:'New ones appear in {h} h {m} min.', price:'Refresh replaces all 16 at once for {p} 💎.' }
};
const dailyTx = () => DAILY_TX[saveData.settings.lang] || DAILY_TX.en;
const fill = (str, o) => str.replace(/\{(\w)\}/g, (_, k) => o[k]);
function dailyText({ m, n }){
  const tx = dailyTx(), [kind, id] = m.split('_');
  if(!id) return fill(tx[m], { n, t:formatTime(n) });
  if(kind==='g') return fill(tx.mode, { n, x:t({classic:'classic',rush:'rush',free:'freeRoam',competition:'compTitle'}[id]) });
  return kind==='m' ? fill(tx.map, { n, x:mapTx(id)[0] }) : fill(kind==='r' ? tx.who : tx.on, { n, x:(kind==='r' ? RIDERS : VEHICLES)[id].name });
}
// Игровой день начинается в 16:00 по времени телефона
function dailyDay(){ const d = new Date(Date.now() - DAILY_HOUR*3600e3); return d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate(); }
function minutesToDaily(){ const now = new Date(), next = new Date(now); next.setHours(DAILY_HOUR,0,0,0); if(next<=now) next.setDate(next.getDate()+1); return Math.ceil((next-now)/60e3); }
// Задачи на то, что ещё не куплено, не выпадают
function canDo(m){
  const [kind, id] = m.split('_');
  if(m==='ekm') return ['kor4', 'reaktor', 'samic'].some(bought);
  if(kind==='m') return !!MAPS[id] && bought(id);
  return kind==='r' || kind==='v' ? bought(id) : true;
}
function rollDaily(skip=[]){
  const mix = a => { for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const all = Object.keys(DAILY_POOL).filter(canDo), pool = [...mix(all.filter(m => !skip.includes(m))), ...mix(all.filter(m => skip.includes(m)))];      // у новичка задач мало: недостающие берутся из прошлых
  for(let i=0, k=EASY_COUNT;i<EASY_COUNT;i++) if(DAILY_POOL[pool[i]][0][1]>1){      // у задачи нет лёгкой ступени: меняем её с той, у которой есть
    while(k<pool.length-1 && DAILY_POOL[pool[k]][0][1]>1) k++;
    [pool[i],pool[k]] = [pool[k],pool[i]]; k++;
  }
  return pool.slice(0,DAILY_COUNT).map((m,i) => {              // 6 простых, 6 средних, 4 трудных
    const tiers = DAILY_POOL[m], want = i<EASY_COUNT ? 1 : i<12 ? 2 : 3, [n,g] = tiers.filter(t => t[1]<=want).at(-1) || tiers[0];
    return { m, n, g, v:0, d:false };
  }).sort((a,b) => a.g-b.g);
}
function ensureDaily(){
  const day = dailyDay();                                       // перевод часов назад новых челленджей не даёт
  if(!saveData.daily || day>saveData.daily.day){ saveData.daily = { day, list:rollDaily() }; persistSave(); }
  const d = saveData.daily, short = d.list.length===DAILY_COUNT-1 && rollDaily(d.list.map(c => c.m)).find(c => c.g===1);
  if(short){ d.list.push(short); d.list.sort((a,b) => a.g-b.g); persistSave(); }      // список из прошлой версии был на один короче
  const stuck = c => !c.d && !canDo(c.m);
  if(d.list.some(stuck)){
    const fresh = rollDaily(d.list.map(c => c.m));
    d.list = d.list.map(c => stuck(c) ? fresh.splice(Math.max(0, fresh.findIndex(f => f.g===c.g)), 1)[0] : c); persistSave();
  }
  return saveData.daily;
}
let shiftGems = 0, shiftBonus = 0;                       // награды за челленджи в этой смене
const DAILY_ICON = { deliver:'📦', earn:'💰', shift:'🏁', clean:'✨', km:'🛣️', ekm:'🔋', boost:'🚀', jump:'🦘', rain:'🌧️', fast:'⏱️', high:'🏢', stun:'💫', pit:'🕳️', efree:'💵', win:'🏆', spend:'🔧', pair:'🎒', kmrow:'🛡️', rush:'⚡', row:'🔥', classic:'⏱️', g:'🎮', m:'🗺️', r:'🧢', v:'🛵' };
const easy = c => c.g===1, gemsFor = c => gain(c.g===3 ? HARD_GEMS : c.g), easyPay = () => gain(EASY_PAY), prize = c => easy(c) ? `💰 ${easyPay()} ${CUR}` : `💎 ${gemsFor(c)}`;
function track(m, v){
  for(const c of saveData.daily?.list || []){
    if(c.m!==m || c.d) continue;
    if(DAILY_TIME.includes(m)){ c.v = c.v ? Math.min(c.v,v) : v; c.d = v<=c.n; }
    else { c.v = DAILY_BEST.includes(m) ? Math.max(c.v,v) : c.v+v; c.d = c.v>=c.n; }
    if(!c.d) continue;
    if(easy(c)){ addMoney(easyPay()); shiftBonus += easyPay(); } else { saveData.gems += gemsFor(c); shiftGems += gemsFor(c); }
    addXp(easy(c) ? XP.easy : c.g*XP.gem);
    persistSave(); updatePurse();
    [988,1319,1568].forEach((f,i) => setTimeout(() => tone(f,.14,'triangle',.13), i*90));
    if(running) popups.push({ x:P.x, y:P.y-190, txt:`${prize(c)}!`, t:2.2, c:easy(c) ? '#ffd54f' : '#8fe3ff' });
  }
}
function rerollDaily(){
  const d = ensureDaily(), price = REROLL_PRICE;
  if(saveData.gems<price) return;
  ask(fill(dailyTx().ask, { n:price+' 💎' }), askTx().reroll, () => {
    const now = ensureDaily();
    if(now.day!==d.day){ renderChallenges(); return; }     // пока окно было открыто, наступило 16:00: новые уже выпали бесплатно
    saveData.gems -= price; now.list = rollDaily(now.list.map(c => c.m)); persistSave(); renderChallenges(); updatePurse(true);
    gid('challengeList').scrollTop = 0;
  });
}
function renderChallenges(){
  const d = ensureDaily(), tx = dailyTx(), left = minutesToDaily(), num = v => Math.floor(v*10)/10;
  gid('challengeList').innerHTML = [...d.list].sort((a,b) => a.d-b.d).map(c => {
    const time = DAILY_TIME.includes(c.m), pct = c.d ? 100 : time ? 0 : Math.min(100, c.v/c.n*100);
    const state = c.d ? t('done') : time ? (c.v ? formatTime(c.v) : '—') : `${num(c.v)}/${c.n}`;
    return `<div class="ch-item${c.d ? ' done' : ''}"><div class="ch-head"><span>${c.d ? '✅' : DAILY_ICON[c.m] || DAILY_ICON[c.m[0]]} ${dailyText(c)}</span><span class="ch-side">${state}<b${easy(c) ? ' class="zl"' : ''}>${prize(c)}</b></span></div><div class="ch-bar"><div style="width:${pct}%"></div></div></div>`;
  }).join('');
  gid('chInfoText').textContent = `${fill(tx.info, { z:easyPay() })} ${fill(tx.next, { h:Math.floor(left/60), m:left%60 })} ${fill(tx.price, { p:REROLL_PRICE })}`;
  const btn = gid('chRefreshBtn'), price = REROLL_PRICE;
  btn.firstChild.textContent = tx.refresh; btn.disabled = saveData.gems<price; btn.lastChild.textContent = `${btn.disabled ? saveData.gems+' / ' : ''}${price} 💎`;
}
