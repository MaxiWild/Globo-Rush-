"use strict";
// Онлайн: друзья, K/D, приглашения

/* ---------- Друзья и приглашения ----------
   players/{я}: имя, ранг, победы, их видят друзья. codes/{код}: чей это код друга. asks/{кому}/{от кого}: просьба дружить.
   friends/{я}/{друг}: дружба, появляется у обоих, когда просьбу приняли. invites/{кому}/{от кого}: зовёт в комнату, пишет только друг. */
let faces = saveData.settings.pals ||= {}, friends = Object.fromEntries(Object.keys(faces).map(f => [f, true])), asks = {}, calls = {}, heard = false, invited = null, callT = 0;
const friendList = () => Object.keys(friends), stay = () => !!(saveData.settings.onlineHome || saveData.settings.social);
function publish(){
  if(!uid || !linked) return; const c = card(), s = saveData.stats;
  const base = { name:c.name, rank:c.rank, r:c.r, v:c.v, wins:packKd(), t:FB.serverTimestamp() };
  FB.update(at('players/'+uid), { ...base, n:s.totalDelivered||0, avg:average(), a:myAvatar()==='own' ? '' : myAvatar() }).catch(() => FB.update(at('players/'+uid), base)).catch(()=>{});      // со старыми правилами сервера уходят только прежние поля
}
const myAvatar = () => String(saveData.profile.avatar || '').slice(0,12);                  // своё фото ('own') на сервер не уходит
// K/D: победы и поражения онлайн против живых игроков (в 2 на 2 с живым напарником). До v2.27.21 поражения помнил только счёт по соперникам (vs), с него и начинаем
const kd = () => { const s = saveData.stats; if(s.onL===undefined){ const v = Object.values(saveData.settings.vs || {}); s.onW = v.reduce((n,x) => n+(x.w||0), 0); s.onL = v.reduce((n,x) => n+(x.l||0), 0); } return s; };
function duel(win, fair){ const s = kd(); if(!win) s.onL++; else if(fair) s.onW++; persistSave(); }
// На сервер оба числа уходят одним полем wins: победы + (поражения+1)/100000. Так правила сервера менять не нужно. Целое число = старая версия, поражения неизвестны
const packKd = () => { const s = kd(); return +(s.onW+Math.min(99998, s.onL+1)/1e5).toFixed(5); };
function kdText(w){ const n = Math.round((+w||0)*1e5), l = n%1e5-1, k = Math.floor(n/1e5); return l<0 || !k && !l ? '—' : (k/Math.max(1, l)).toFixed(2); }
const average = () => { const s = saveData.stats; return s.totalDelivered ? +(s.totalEarned/s.totalDelivered).toFixed(2) : 0; };
// Таблица недели: week/{неделя с понедельника}/{игрок}. Победа записывается по одной, и сервер сверяет её с комнатой, где она случилась. Считаются гонки с живым соперником или напарником
let week = null, weekBad = false;
const weekId = () => 'w'+Math.floor((srvNow()-345600e3)/604800e3);
async function weekWin(id){
  const path = `week/${weekId()}/${uid}`, c = card(), a = myAvatar();
  try { const was = (await FB.get(at(path))).val(); await FB.set(at(path), { name:c.name, rank:c.rank, r:c.r, a:a==='own' ? '' : a, w:(+was?.w||0)+1, room:id, t:FB.serverTimestamp() }); } catch(e){}
}
async function loadWeek(){
  try {
    await connect(); const path = 'week/'+weekId(), rows = [], s = await FB.get(FB.query(at(path), FB.orderByChild('w'), FB.limitToLast(20))); s.forEach(x => { rows.unshift({ uid:x.key, ...x.val() }); });
    rows.forEach((c, i) => { c.place = i+1; }); if(!rows.some(c => c.uid===uid)){ const me = (await FB.get(at(`${path}/${uid}`))).val(); if(me) rows.push({ uid, ...me }); }
    week = rows; weekBad = false;
  } catch(e){ weekBad = true; }
  if(curPart==='rating' && saveData.settings.rateAll) showWeek();
}
// Кружок у друга: зелёный = в сети, жёлтый = в игре, красный = не в сети, серый = ещё не подключились
const state = f => !hereOk ? '' : here[f]==='race' ? 'play' : here[f] ? 'on' : 'off', dot = f => el('i', 'on-dot '+state(f));
const palsSorted = () => friendList().sort((a,b) => (here[b] ? 1 : 0)-(here[a] ? 1 : 0) || (+faces[b]?.n||0)-(+faces[a]?.n||0));
function seen(){ if(curPart==='friends') showFriends(); else if(curPart==='rating') showRating(); else if(curPart==='menu') showPals(); }      // у друзей что-то изменилось
function social(){                                       // после каждого подключения
  publish(); if(heard) return; heard = true;
  const lost = () => { heard = false; };
  FB.onValue(at('friends/'+uid), s => {
    friends = s.val() || {}; const any = friendList().length>0; if(any!==!!saveData.settings.social){ saveData.settings.social = any; persistSave(); }
    for(const f in faces) if(!friends[f]) delete faces[f]; for(const f of friendList()) face(f); seen(); friendBtn();
  }, lost);
  FB.onValue(at('asks/'+uid), s => { asks = s.val() || {}; if(curPart==='friends') showFriends(); else if(curPart==='menu') showMenu(); }, lost);
  FB.onValue(at('invites/'+uid), s => { calls = s.val() || {}; showCall(); }, lost);
}
function face(f){ faces[f] ||= { name:'...' }; FB.get(at('players/'+f)).then(s => { if(s.val()){ const { t, ...c } = s.val(); if(JSON.stringify(c)===JSON.stringify(faces[f])) return; faces[f] = c; persistSave(); seen(); } }).catch(()=>{}); }
async function myCode(){
  if(saveData.settings.friendCode?.uid===uid) return saveData.settings.friendCode.code;
  for(let i=0;i<6;i++){
    const code = String(100000+Math.floor(Math.random()*900000));
    try { await FB.set(at('codes/'+code), uid); saveData.settings.friendCode = { uid, code }; persistSave(); return code; } catch(e){}
  }
  return '';
}
const askFriend = f => { const c = card(); return FB.set(at(`asks/${f}/${uid}`), { name:c.name, rank:c.rank, r:c.r, t:FB.serverTimestamp() }); };
async function addFriend(code){
  const my = ++step; showWait(tx().connect);
  try {
    await connect(); const f = (await FB.get(at('codes/'+code))).val(); if(my!==step) return;
    if(!f) return showEnter(tx().noPlayer, code); if(f===uid) return showEnter(tx().selfCode, code);
    if(!friends[f]) asks[f] ? await answer(f, true) : await askFriend(f);
    if(my===step) showFriends(tx().asked);
  } catch(e){ if(my===step) showMenu(tx().noNet); }
}
const answer = (f, yes) => FB.update(at('/'), yes ? { [`friends/${uid}/${f}`]:true, [`friends/${f}/${uid}`]:true, [`asks/${uid}/${f}`]:null } : { [`asks/${uid}/${f}`]:null });
const unfriend = f => FB.update(at('/'), { [`friends/${uid}/${f}`]:null, [`friends/${f}/${uid}`]:null });
// Кружок с аватаром, обводка в цвет ранга. Нет своего аватара: портрет курьера, на котором ездит игрок
const avatar = (c, on) => { const i = el('i', `on-av tier${Math.ceil(Math.max(1, Math.min(12, +c.rank||12))/3)}${on ? '' : ' off'}`);
  i.innerHTML = (typeof c.a==='string' && (c.me || c.a!=='own') && avatarOf(c.a)) || avatarOf('r_'+(RIDERS[c.r] ? c.r : 'dan')); return i; };
function showFriends(msg){
  const X = tx(), was = gid('onlineList')?.scrollTop || 0, ul = el('div', 'on-friends'), stat = (n, text) => { const s = el('span'); s.append(el('b', '', n), text); return s; }; ul.id = 'onlineList';
  if(curPart!=='friends') for(const f of friendList()) face(f);
  for(const f in asks) if(!friends[f]){
    const li = el('div', 'tile'), nm = el('div', 'nm'); nm.append(el('b', '', String(asks[f].name||'').slice(0,20)), el('i', '', X.wants));
    li.append(avatar(asks[f], true), nm, btn(X.accept, () => { faces[f] = asks[f]; answer(f, true).catch(()=>{}); }, 'primary'), btn('✕', () => answer(f, false).catch(()=>{}), 'mini')); ul.append(li);
  }
  for(const f of palsSorted()){
    const c = faces[f] || { name:'...' }, on = here[f], av = avatar(c, on), v = saveData.settings.vs?.[f] || { w:0, l:0 }, li = el('div', 'tile'+(on ? '' : ' off')), nm = el('div', 'nm'), st = el('div', 'st');
    nm.append(el('b', '', String(c.name||'').slice(0,20)), el('i', state(f), { play:X.busyF, on:X.on, off:X.off }[state(f)] || '...')); av.append(dot(f)); st.append(stat(+c.n||0, X.ordersF), stat(+c.rank||12, X.rank.toLowerCase()), stat(kdText(c.wins), 'K/D'), stat(`${v.w} : ${v.l}`, X.between));
    const call = btn(X.call, () => openRoom(f), on===true ? 'primary' : ''), del = btn('✕', () => { if(del.dataset.sure) unfriend(f).catch(()=>{}); else { del.dataset.sure = 1; del.textContent = X.del; } }, 'mini'); call.disabled = on!==true;
    li.append(av, nm, st, call, del); ul.append(li);
  }
  const code = el('p', 'on-here on-mine', X.myCode+' '), num = el('b', '', '······'); code.append(num); if(uid) myCode().then(c => { num.textContent = c || '—'; });
  part('friends', X.friends, ul.childElementCount ? ul : null, note(typeof msg==='string' ? msg : ul.childElementCount ? '' : X.noFriends), btn(X.byCode, () => openRoom(), 'ghost on-top'), code, btn(X.addF, () => showEnter(), 'ghost on-right')); ul.scrollTop = was;
}
// Зовём друга в комнату. Приглашение живёт минуту и пропадает, если мы вышли
function invite(f, code){
  const c = card(), path = `invites/${f}/${uid}`, name = faces[f]?.name || '', R = room; invited = { path }; R.msg = `${tx().sent} ${name}`;
  FB.onDisconnect(at(path)).remove(); FB.set(at(path), { room:code, name:c.name, r:c.r, mode:modeNow(), t:FB.serverTimestamp() }).then(() => {
    if(!invited || invited.path!==path) return; let seen = false;
    invited.off = FB.onValue(at(path), s => { if(s.val()){ seen = true; return; } if(!seen) return; setTimeout(() => { if(room!==R || R.data?.guest || invited?.path!==path) return; callOff(); R.msg = `${name} ${tx().declined}`; if(curPart==='lobby') showLobby(); }, 3000); }, ()=>{});
  }).catch(()=>{ if(room===R){ R.msg = tx().noNet; if(curPart==='lobby') showLobby(); } });
  setTimeout(() => { if(invited?.path===path) FB.remove(at(path)).catch(()=>{}); }, ASK_MS);
}
function callOff(joined){
  if(!invited) return; const { path, off } = invited; invited = null; off?.(); FB.onDisconnect(at(path)).cancel(); FB.remove(at(path)).catch(()=>{}); if(joined && room) room.msg = '';
}
// Приглашение видно в любом меню, но не во время смены: тогда оно подождёт конца, если ещё живо
function showCall(){
  clearTimeout(callT); const box = gid('onCall'), k = Object.keys(calls).find(f => friends[f] && srvNow()-calls[f].t<ASK_MS), c = calls[k];
  if(!c || inGame && curScreen!=='endScreen' || ['splashScreen','countdownScreen'].includes(curScreen)){ box.hidden = true; if(k) callT = setTimeout(showCall, 1000); return; }
  const X = tx(), txt = el('div', 'nm'), done = () => { box.hidden = true; delete calls[k]; FB.remove(at(`invites/${uid}/${k}`)).catch(()=>{}); };
  txt.append(el('b', '', `${String(c.name).slice(0,20)} ${X.invites}`), el('p', '', c.mode==='duo' ? X.duoT : X.raceT));
  if(box.dataset.room!==c.room || box.hidden){ box.dataset.room = c.room; vibrate(60,.5); [784,1047].forEach((f,i) => setTimeout(() => tone(f,.16,'triangle',.14), i*120)); }
  box.replaceChildren(avatar({ ...faces[k], ...c }, true), txt, btn(X.accept, () => {
    done(); if(curScreen!=='onlineScreen'){ if(live()) online.leave(); toMenu(); showMenu(); showScreen('onlineScreen','flex','fwd'); connect().then(countOnline).catch(()=>{}); } joinCode(c.room);
  }, 'primary'), btn(X.later, done, 'ghost')); box.hidden = false; callT = setTimeout(showCall, 1000);
}
// После гонки соперника или напарника можно позвать в друзья
function friendBtn(){
  const b = gid('onFriendBtn'), f = room?.over && foe(); if(!f || curScreen!=='endScreen'){ b.hidden = true; return; }
  b.hidden = !!friends[f.uid]; if(b.dataset.uid===f.uid) return; b.dataset.uid = f.uid; b.disabled = false; b.textContent = asks[f.uid] ? `${tx().accept} ⭐` : tx().toF;
  b.onclick = () => { b.disabled = true; b.textContent = tx().asked; (asks[f.uid] ? answer(f.uid, true) : askFriend(f.uid)).catch(()=>{ b.disabled = false; b.textContent = tx().toF; }); };
}
