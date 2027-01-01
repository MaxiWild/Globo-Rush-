"use strict";
/* Челленджи дня: каждый день в 16:00 выпадают 16 новых. Лёгкие платят злотыми, остальные алмазами */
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
