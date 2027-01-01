"use strict";
// Онлайн: экраны меню

let curPart = 'menu';
function part(name, title, ...nodes){ const b = gid('onlineBody'); b.classList.remove('swap'); if(name!==curPart && curScreen==='onlineScreen'){ void b.offsetWidth; b.classList.add('swap'); move(gid('onlineTitle'), [{ opacity:0 }, { opacity:1 }], 260); } curPart = name; gid('onlineScreen').dataset.part = name; gid('onlineTitle').textContent = title; gid('onlineBody').replaceChildren(...nodes.filter(Boolean)); gid('onlineBackBtn').hidden = name==='found' || name==='wait'; backName(); }
const note = text => text ? el('p', 'on-note', text) : null;
const chips = (...list) => { const d = el('div', 'on-chips'); d.append(...list.map(x => el('span', '', x))); return d; };
const row = (...b) => { const r = el('div', 'on-row'); r.append(...b); return r; };
let hereN = 0, here = {}, hereOk = false;
const hereText = () => hereN>1 ? `${tx().here} ${hereN}` : '';
// Связь с сервером: сколько миллисекунд идёт ответ на свою же отметку «в сети». До 150 три чёрточки, до 350 две, дольше одна
let pings = [], pingT = 0, pingBusy = 0;
const pingLevel = () => { if(!linked || !pings.length) return 0; const m = [...pings].sort((a,b) => a-b)[pings.length>>1]; return m<=150 ? 3 : m<=350 ? 2 : 1; };
const drawPing = () => { const e = gid('onlinePing'); if(e) e.dataset.n = pingLevel(); };
async function ping(){
  clearTimeout(pingT); if(curScreen!=='onlineScreen' || document.hidden){ pings = []; return; }
  pingT = setTimeout(ping, 4000);
  if(!linked){ pings = []; drawPing(); return; }
  if(pingBusy){ if(performance.now()-pingBusy>3000){ pings = [9999]; drawPing(); } return; }      // ответа всё нет
  const t = pingBusy = performance.now(), ok = await mark(); pingBusy = 0;
  if(ok){ pings = [...pings.slice(-2), performance.now()-t]; drawPing(); }
}
function countOnline(){ ping(); stopCount?.(); stopCount = FB.onValue(at('online'), s => { hereN = s.size; here = s.val() || {}; hereOk = true; seen(); const e = gid('onlineHere'); if(e) e.textContent = hereText(); }, ()=>{}); }
const backName = () => { gid('onlineBackBtn').textContent = curPart==='lobby' ? tx().out : tx().back; };
const seg = (cls, on, ...list) => { const d = el('div', 'seg '+cls); for(const [text, fn] of list){ const b = btn(text, fn); b.classList.toggle('on', on===d.childElementCount); d.append(b); } return d; };
const foot = (...n) => { const f = el('div', 'on-line'); f.append(...n.filter(Boolean)); return f; };
function showMenu(msg){
  const X = tx(), duo = modeNow()==='duo', box = (icon, title, desc, b) => { const c = el('div', 'tile on-card'); c.append(el('div','mode-icon',icon), el('div','mode-title',title), el('div','mode-desc',desc), row(b)); return c; };
  const setMode = m => { saveData.settings.onlineMode = m; persistSave(); showMenu(); }, search = on => { saveData.settings.onlineAuto = on; persistSave(); quickRace(); };
  const news = Object.keys(asks).length, pals = box('', X.friends, '', btn(news ? `🔔 ${news}` : X.openF, () => showFriends())), list = el('div', 'on-pals'); list.id = 'onPals'; list.onclick = () => showFriends();
  pals.classList.add('on-palbox'); pals.firstChild.remove(); pals.querySelector('.mode-desc').replaceWith(list);
  const grid = el('div', 'on-grid three'); grid.append(
    box('⚡', X.fast, duo ? X.fast2 : X.fast1, btn(X.play, () => search(true), 'primary')), box('👥', X.pick, X.pickD, btn(X.list, () => search(false))), pals);
  const hereP = el('div', 'on-here'), hereT = el('span', '', hereText()), bars = el('div', 'on-ping'); hereT.id = 'onlineHere'; bars.id = 'onlinePing'; bars.append(el('i'), el('i'), el('i')); bars.dataset.n = pingLevel(); hereP.append(hereT, bars);
  const setTime = on => { saveData.settings.onlineTimed = on; persistSave(); showMenu(); }, rules = el('div', 'on-rules');
  rules.append(seg('', duo ? 1 : 0, [X.m1, () => setMode('race')], [X.m2, () => setMode('duo')]), seg('', saveData.settings.onlineTimed ? 1 : 0, [goalText(duo, false), () => setTime(false)], [goalText(duo, true), () => setTime(true)]));
  part('menu', X.title, rules, grid,
    note(msg || (duo && streak() ? `🔥 ${X.streak}: ${streak()} · ${X.bonus} ${bonus(streak())}%` : '')), hereP, btn(X.enter, () => showEnter(), 'ghost on-right'));
  showPals();
}
// Друзья в меню: видны всегда, до подключения из памяти телефона
function showPals(){
  const ul = gid('onPals'); if(!ul) return; const top = ul.scrollTop, fs = palsSorted(); ul.classList.toggle('empty', !fs.length);
  ul.replaceChildren(...(fs.length ? fs.map(f => { const c = faces[f] || {}, d = el('div'); d.append(dot(f), el('b', '', String(c.name||'...').slice(0,20)), el('span', '', `📦 ${+c.n||0}`), el('span', '', `🎖️ ${+c.rank||12}`)); return d; }) : [el('p', '', tx().friendsD)])); ul.scrollTop = top;
}
function showInfo(){
  const X = tx(), ul = el('div', 'on-friends on-info');
  for(const [icon, title, text] of X.info){
    const li = el('div', 'tile'), nm = el('div', 'nm'); nm.append(el('b', '', title), el('p', '', text)); li.append(el('em', '', icon), nm); ul.append(li);
    if(icon==='🟢'){ const k = el('p', 'on-key'); for(const [c, w] of [['on', X.on], ['play', X.busyF], ['off', X.off]]) k.append(el('i', 'on-dot '+c), w); nm.append(k); }
  }
  part('info', X.howTo, ul);
}
// Рейтинг: «Друзья» по средней оплате за заказ или «Все» по победам онлайн за неделю
const rateSeg = () => { const X = tx(), go = all => () => { saveData.settings.rateAll = all; persistSave(); showRating(); if(all) loadWeek(); }; return seg('', saveData.settings.rateAll ? 1 : 0, [X.friends, go(false)], [X.all, go(true)]); };
function showWeek(){
  const X = tx(), ul = el('div', 'on-friends on-rate'), was = curPart==='rating' ? gid('onlineList')?.scrollTop : 0; ul.id = 'onlineList';
  for(const c of week || []){
    const me = c.uid===uid, li = el('div', 'tile'+(me ? ' me' : '')), nm = el('div', 'nm'), st = el('div', 'st'), s = el('span');
    nm.append(el('b', '', String(c.name||'').slice(0,20)), el('i', '', `${X.rank} ${+c.rank||12}`)); s.append(el('b', '', +c.w||0), X.weekWins); st.append(s);
    li.append(el('em', '', c.place ? ['🥇','🥈','🥉'][c.place-1] || String(c.place) : '—'), avatar(me ? { ...c, a:myAvatar(), me } : c, true), nm, st); ul.append(li);
  }
  part('rating', X.rating, rateSeg(), note(!week ? (weekBad ? X.noNet : X.connect) : week.length ? X.byWeek : X.weekNone), ul); ul.scrollTop = was || 0;
}
function showRating(){
  if(saveData.settings.rateAll) return showWeek();
  const X = tx(), me = saveData.stats, ul = el('div', 'on-friends on-rate'), was = curPart==='rating' ? gid('onlineList')?.scrollTop : 0; ul.id = 'onlineList';
  const all = [{ ...card(), n:me.totalDelivered||0, avg:average(), wins:packKd(), a:myAvatar(), me:true }, ...friendList().map(f => ({ ...faces[f], f }))].map(c => ({ ...c, n:+c.n||0, avg:+c.n ? +c.avg||0 : -1 })).sort((a,b) => b.avg-a.avg || b.n-a.n);
  all.forEach((c, i) => {
    const li = el('div', 'tile'+(c.me ? ' me' : '')), nm = el('div', 'nm'), st = el('div', 'st'), s = el('span'), av = avatar(c, true); if(c.f) av.append(dot(c.f));
    nm.append(el('b', '', String(c.name||'...').slice(0,20)), el('i', '', `${X.rank} ${+c.rank||12} · 📦 ${c.n}`)); s.append(el('b', '', c.avg<0 ? '—' : formatPLN(c.avg)), c.avg<0 ? X.noOrders : X.avgF); const k = el('span', 'kd'); k.append(el('b', '', kdText(c.wins)), 'K/D'); st.append(k, s);
    li.append(el('em', '', c.avg<0 ? '—' : ['🥇','🥈','🥉'][i] || String(i+1)), av, nm, st); ul.append(li);
  });
  part('rating', X.rating, rateSeg(), note(all.length>1 ? X.byAvg : X.rateAlone), ul); ul.scrollTop = was || 0;
}
const spin = () => el('div', 'on-spin');
const cancel = (...more) => { const f = row(...more.filter(Boolean), btn(tx().cancel, () => { stopSearch(); showMenu(); }, 'ghost on-cancel')); f.classList.add('on-foot'); return f; };
function showWait(text){ part('wait', text, spin(), cancel()); }
function playBot(){ stopSearch(); disconnect(); currentMode = GAME_MODES.competition; startGameCountdown(true); }
// Карточка игрока: курьер по пояс, имя, ранг и транспорт. Без данных это место для будущего соперника
function playerCard(c, cls, ...more){
  const d = el('div', 'on-player '+cls), pic = el('i', 'on-pic'); d.append(pic);
  if(!c){ pic.textContent = '?'; d.append(el('b', '', '...'), el('small', '', tx().rank+' ?')); return d; }
  const r = RIDERS[c.r] ? c.r : 'dan', v = VEHICLES[c.v] || VEHICLES.kissbi;
  dressPic(pic, r, gearFrom(c, r));
  d.append(el('b', '', String(c.name || t('rivalLabel')).slice(0,20)), el('small', '', c.bot ? `${tx().power} ${c.lvl}` : `${tx().rank} ${+c.rank||12} · ${c.tag || v.name}`), ...more); return d;
}
function versus(a, b){ const vs = el('div', 'on-vs'); vs.append(...[a].flat(), el('em', '', 'VS'), ...[b].flat()); if(vs.childElementCount>3) vs.classList.add('four'); return vs; }
// Пара или команда с ботами. Без напарника на его месте more или знак вопроса
const team = (me, mate) => isDuo() ? versus([me, mate], [playerCard(botCard('b0'), 'bot'), playerCard(botCard('b1'), 'bot')]) : versus(me, mate);
// Кто на чём ездит, записано в комнате соперника. Читаем один раз на комнату
let hosts = {};
function hostOf(q){
  if(hosts[q.room]===undefined){ hosts[q.room] = null; FB.get(at(`rooms/${q.room}/host`)).then(s => { hosts[q.room] = s.val(); if(curPart==='wait' && !auto() && !taking) showSearch(); }).catch(()=>{}); }
  return hosts[q.room] || { name:q.name, rank:q.rank };
}
let alone = false;
// Лента едет на одну карточку. Своими шагами: первый плавный сдвиг (behavior:smooth) Chrome пропускает
function rollTo(ul, dir){
  const step = (ul.firstChild?.offsetWidth || 0)+12, from = ul.scrollLeft, to = (Math.round(from/step)+dir)*step, t0 = performance.now(), run = ul.run = {};
  const tick = now => { const k = Math.min(1, Math.max(0, now-t0)/220); if(ul.run!==run) return; ul.scrollLeft = from+(to-from)*k*(2-k); if(k<1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function showSearch(msg){
  const X = tx(), box = el('label', 'on-auto'), tick = el('input'); tick.type = 'checkbox'; tick.checked = auto(); tick.onchange = () => setAuto(tick.checked); box.append(tick, el('span', '', X.auto));
  const duo = modeNow()==='duo', bot = duo ? btn(X.botM, takeAlly) : btn(X.bot, playBot), pair = () => room?.data ? team(playerCard(card(), 'me'), playerCard(null, 'foe wait')) : versus(playerCard(card(), 'me'), playerCard(null, 'foe wait'));
  if(auto()){ part('wait', duo ? X.searchM : X.search, box, pair(), alone && note(duo ? X.aloneM : X.alone), cancel(alone && bot)); return; }
  const found = rivals(), was = gid('onlineList')?.scrollLeft || 0, ul = el('div', 'on-list'); ul.id = 'onlineList';
  for(const [k,q] of found) ul.append(playerCard({ ...hostOf(q), tag:goalText(duo, !!q.time) }, 'foe', btn(X.play, () => challenge(k), 'primary')));
  const strip = el('div', 'on-strip'), roll = dir => rollTo(ul, dir);
  strip.append(arrowBtn(-1, () => roll(-1)), ul, arrowBtn(1, () => roll(1)));
  part('wait', duo ? X.pickM : X.pickQ, box, found.length ? strip : pair(), note(msg || (found.length ? '' : X.empty)), cancel(!found.length && bot)); ul.scrollLeft = was;
}
// Напарник-бот вместо живого: из очереди выходим и сразу начинаем
function takeAlly(){
  const R = room; if(!R || R.data?.guest) return; FB.remove(at('queue/'+uid)).catch(()=>{});
  FB.set(at(`rooms/${R.id}/ally`), true).catch(() => { if(room===R) failed(tx().noNet); });
}
function shareBtn(code){
  const text = `${tx().shareTx} ${code}`, b = btn(tx().share, () => {
    if(navigator.share) navigator.share({ text }).catch(()=>{});
    else navigator.clipboard?.writeText(text).then(() => { b.textContent = tx().copied; }).catch(()=>{});
  });
  return b;
}
function showLobby(){
  const R = room, d = R.data, X = tx(), host = R.side==='host', duo = isDuo(), all = ['-', ...roomMaps()], now = all.includes(d.pick) ? d.pick : '-', name = m => m==='-' ? `🎲 ${X.anyMap}` : `${THEMES[m].icon} ${mapTx(m)[0]}`;
  const put = (key, v) => FB.set(at(`rooms/${R.id}/${key}`), v).catch(()=>{}), setMap = k => put('pick', all[(all.indexOf(now)+k+all.length)%all.length]);
  const flip = (key, save) => on => () => { saveData.settings[save] = on; persistSave(); put(key, on); }, setTime = flip('time', 'onlineTimed'), setSet = flip('set', 'onlineSet');
  const rules = el('div', 'on-rules'); if(host) rules.append(seg('', timed() ? 1 : 0, [goalText(duo, false), setTime(false)], [goalText(duo, true), setTime(true)]), seg('', d.set ? 1 : 0, [X.oneRace, setSet(false)], [X.toTwo, setSet(true)]));
  else rules.append(note(`${goalText()} · ${d.set ? X.toTwo : X.oneRace}`));
  let mate; if(foe()) mate = playerCard(foe(), 'foe'); else { mate = el('div', 'on-player foe wait slot'); mate.append(el('small', '', X.roomQ), el('b', 'on-num', R.id), shareBtn(R.id)); }
  const map = el('div', 'on-map'); if(host) map.append(btn('‹', () => setMap(-1)), el('span', '', name(now)), btn('›', () => setMap(1))); else map.append(el('span', '', name(now)));
  const go = btn(X.start, () => { go.disabled = true; if(d.guest) setStart(); else takeAlly(); }, 'primary'); go.disabled = !d.guest && !duo;
  part('lobby', duo ? X.duoT : X.raceT, team(playerCard(card(), 'me'), mate), map, rules, host ? R.msg && el('p', 'on-msg', R.msg) : note(R.msg || `${X.hostStarts} ${foeName()}`), host && foot(go));
}
function showEnter(msg, was=''){
  const i = el('input', 'on-code'); i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = 6; i.autocomplete = 'off'; i.placeholder = '······'; i.value = was;
  const go = () => { if(/^\d{5,6}$/.test(i.value)){ i.blur(); i.value.length===5 ? joinCode(i.value) : addFriend(i.value); } else i.focus(); };
  i.oninput = () => { i.value = i.value.replace(/\D/g,''); }; i.onkeydown = e => { if(e.key==='Enter') go(); };
  part('enter', tx().codeAny, i, note(msg), row(btn(tx().join, go, 'primary'))); if(!msg) i.focus();
}
function showFound(){
  toMenu();
  const X = tx(), m = raceMap(), duo = isDuo();
  part('found', duo ? (foe() ? X.foundM : X.duoT) : X.found, team(playerCard(room.data[room.side], 'me'), playerCard(foe() || botCard('b2'), 'foe')), chips(`${THEMES[m].icon} ${mapTx(m)[0]}`, `${timed() ? '⏱️' : '📦'} ${goalText()}`, ...(room.data.set ? [`🏁 ${X.series} ${series().join(' : ')}`] : [])));
  if(curScreen!=='onlineScreen') showScreen('onlineScreen','flex','fade');
}
