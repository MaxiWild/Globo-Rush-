"use strict";
// Вход через Google: сохранение, друзья и рейтинг в аккаунте

// В APK окно входа показывает сам Android (.github/android/GoogleLogin.java): страницу входа внутри приложения Google не открывает. client = веб-клиент Google из Firebase, не секрет
const GOOGLE_CLIENT = '639957826931-0k94njk1an1m597g5oo5nnjhs69dgn24.apps.googleusercontent.com';
const phoneLogin = (method, options = {}) => window.Capacitor.nativePromise('GoogleLogin', method, options);

/* ---------- Сохранение в аккаунте Google ----------
   Вход добавляет Google к тому же игроку (uid), поэтому друзья, код и таблица недели остаются. Само сохранение лежит в saves/{uid}:
   d = сохранение строкой, r = номер записи, v = версия игры, ph = своё фото. Сервер принимает только следующий номер r, поэтому два телефона не затрут друг друга.
   Ходим обычными запросами, а не через постоянную связь: бесплатно на сервере держатся только 100 связей сразу.
   globo_rush_cloud на телефоне: uid, mail, r = какую запись видели, h = её отпечаток, p = сколько было сыграно, ph = отпечаток фото, t = когда сохранено. */
const CLOUD_KEY = 'globo_rush_cloud', CLOUD_BACKUP = 'globo_rush_backup';
const PHONE_ONLY = ['sound','music','vibration','highHz','control','pad','lang','pals'];      // настройки, которые у каждого телефона свои
const CLOUD_TX = {
  ru:{ btn:'Войти через Google', why:'Прогресс, друзья и рейтинг сохранятся в аккаунте Google, и вы откроете их на другом телефоне. На сервер уйдут сохранение, имя и аватар.', as:'Вы вошли:', saved:'Сохранено:', wait:'Ещё не сохранено. Попробуем снова, когда будет связь.', out:'Выйти', outQ:'Выйти из аккаунта? Прогресс останется и в аккаунте, и на этом телефоне.', close:'Закрыть',
    pick:'Прогресс в аккаунте и на этом телефоне разный. С каким играть дальше?', cloud:'Из аккаунта', phone:'С этого телефона', orders:'заказов', off:'Вход через Google ещё не включён на сервере.', popup:'Браузер не открыл окно входа. Разрешите всплывающие окна и попробуйте ещё раз.', bad:'Не получилось войти. Проверьте интернет и попробуйте ещё раз.', old:'В аккаунте сохранение из новой версии игры. Обновите игру.', load:'Подключаемся...' },
  uk:{ btn:'Увійти через Google', why:'Прогрес, друзі та рейтинг збережуться в акаунті Google, і ви відкриєте їх на іншому телефоні. На сервер підуть збереження, ім’я та аватар.', as:'Ви увійшли:', saved:'Збережено:', wait:'Ще не збережено. Спробуємо знову, коли буде зв’язок.', out:'Вийти', outQ:'Вийти з акаунта? Прогрес залишиться і в акаунті, і на цьому телефоні.', close:'Закрити',
    pick:'Прогрес в акаунті та на цьому телефоні різний. З яким грати далі?', cloud:'З акаунта', phone:'З цього телефона', orders:'замовлень', off:'Вхід через Google ще не ввімкнено на сервері.', popup:'Браузер не відкрив вікно входу. Дозвольте спливні вікна та спробуйте ще раз.', bad:'Не вдалося увійти. Перевірте інтернет і спробуйте ще раз.', old:'В акаунті збереження з новішої версії гри. Оновіть гру.', load:'Підключаємося...' },
  pl:{ btn:'Zaloguj się przez Google', why:'Postęp, znajomi i ranking zapiszą się na koncie Google i otworzysz je na innym telefonie. Na serwer trafią zapis gry, imię i awatar.', as:'Konto:', saved:'Zapisano:', wait:'Jeszcze nie zapisano. Spróbujemy ponownie, gdy będzie połączenie.', out:'Wyloguj', outQ:'Wylogować się? Postęp zostanie na koncie i na tym telefonie.', close:'Zamknij',
    pick:'Postęp na koncie i na tym telefonie jest inny. Z którym grać dalej?', cloud:'Z konta', phone:'Z tego telefonu', orders:'zamówień', off:'Logowanie przez Google nie jest jeszcze włączone na serwerze.', popup:'Przeglądarka nie otworzyła okna logowania. Zezwól na wyskakujące okna i spróbuj ponownie.', bad:'Nie udało się zalogować. Sprawdź internet i spróbuj ponownie.', old:'Na koncie jest zapis z nowszej wersji gry. Zaktualizuj grę.', load:'Łączymy się...' },
  en:{ btn:'Sign in with Google', why:'Your progress, friends and ranking will be saved to your Google account, so you can open them on another phone. Your save, name and avatar are sent to the server.', as:'Signed in:', saved:'Saved:', wait:'Not saved yet. We will try again when there is a connection.', out:'Sign out', outQ:'Sign out? Your progress stays in the account and on this phone.', close:'Close',
    pick:'The progress in your account and on this phone is different. Which one do you want to keep playing?', cloud:'From the account', phone:'From this phone', orders:'orders', off:'Google sign-in is not enabled on the server yet.', popup:'The browser did not open the sign-in window. Allow pop-ups and try again.', bad:'Could not sign in. Check your internet and try again.', old:'The account has a save from a newer version of the game. Please update the game.', load:'Connecting...' }
};
const cloudTx = () => CLOUD_TX[saveData.settings.lang] || CLOUD_TX.en;
const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

let cloud = null, syncing = false, syncT = 0, tooOld = false;
try { cloud = JSON.parse(localStorage.getItem(CLOUD_KEY)); } catch(e){}
const keepCloud = () => { try { cloud ? localStorage.setItem(CLOUD_KEY, JSON.stringify(cloud)) : localStorage.removeItem(CLOUD_KEY); } catch(e){} };
const print32 = s => { let h = 5381; for(let i=0;i<s.length;i++) h = (h*33 ^ s.charCodeAt(i))|0; return s.length+':'+h; };      // отпечаток строки
const packSave = (src = saveData) => { const { dev, settings, ...rest } = src, mine = { ...settings }; for(const k of PHONE_ONLY) delete mine[k]; return JSON.stringify({ ...rest, settings:mine }); };
const playedOf = s => JSON.stringify([s.stats?.totalDelivered||0, s.stats?.shifts||0, s.stats?.freeDelivered||0, s.owned||{}, s.tune||{}, s.gear||{}]);      // что жалко потерять. Бонус за вход и новые челленджи сюда не входят
const sameSave = (a, b) => playedOf(a)===playedOf(b) && a.wallet===b.wallet && a.gems===b.gems && a.xp===b.xp;
const newer = (a, b) => { const n = v => String(v||'').replace(/^v/,'').split('.').slice(0,3).reduce((s,x) => s*1000+(+x||0), 0); return n(a)>n(b); };
const calmNow = () => !running && !inGame && !room && !busy && stage==='load' && curScreen!=='splashScreen';      // менять сохранение можно только в меню

async function ask4(path, method = 'GET', body){           // один запрос к серверу от имени игрока
  const auth = await load(); await auth.authStateReady(); const me = auth.currentUser;
  if(!me || cloud && me.uid!==cloud.uid){ cloud = null; keepCloud(); drawCloud(); throw new Error('out'); }
  const url = new URL(FB_CONFIG.databaseURL); url.pathname = `/${path}.json`; url.searchParams.set('auth', await me.getIdToken());
  const text = body && JSON.stringify(body), r = await fetch(url, { method, body:text, keepalive:!!text && text.length<50000 }); if(!r.ok) throw new Error(r.status); return r.json();
}
const savePath = () => 'saves/'+cloud.uid;
async function pushSave(r){
  const d = packSave(), photo = ownPhoto(), ph = print32(photo), played = playedOf(saveData);
  await ask4(savePath(), 'PATCH', { d, r, v:BUILD_VERSION, t:{ '.sv':'timestamp' }, ...(ph!==cloud.ph && { ph:photo || null }) });
  Object.assign(cloud, { r, h:print32(d), p:played, ph, t:Date.now() }); keepCloud();
}
function restart(){ saveLocked = true; try { sessionStorage.setItem('globo_rush_resume', '1'); } catch(e){} location.reload(); }      // сохранение сменилось целиком: проще и надёжнее открыть игру заново, без заставки
function takeSave(c){
  const s = JSON.parse(c.d), mine = {}; for(const k of PHONE_ONLY) if(k in saveData.settings && k!=='pals') mine[k] = saveData.settings[k];
  localStorage.setItem(CLOUD_BACKUP, localStorage.getItem(STORAGE_KEY) || '');
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...s, settings:{ ...s.settings, ...mine }, dev:saveData.dev }));
  if(c.ph) localStorage.setItem(AVATAR_KEY, c.ph);
  Object.assign(cloud, { r:c.r, h:print32(c.d), p:playedOf(s), ph:print32(c.ph || ownPhoto()), t:Date.now() }); delete cloud.moved; keepCloud(); restart();
}
async function syncSave(){
  if(!cloud || syncing || saveLocked || tooOld) return; syncing = true; clearTimeout(syncT); syncT = 0;
  try {
    const r = await ask4(savePath()+'/r') || 0;
    if(r===cloud.r || !r){ if(!r || print32(packSave())!==cloud.h || print32(ownPhoto())!==cloud.ph) await pushSave(r+1); if(cloud.moved){ delete cloud.moved; keepCloud(); restart(); } }
    else if(calmNow()){
      const c = await ask4(savePath()); if(!calmNow()) return;
      if(newer(c.v, BUILD_VERSION)) tooOld = true;
      else { const s = JSON.parse(c.d); playedOf(saveData)===cloud.p || sameSave(s, saveData) ? takeSave(c) : chooseSave(c, s); }
    }
  } catch(e){} finally { syncing = false; }
}
// На обоих телефонах сыграно своё: решает игрок. Закрыл окно = спросим в следующий раз, до ответа ничего не записываем
function chooseSave(c, s){
  if(!gid('ask').hidden) return;
  const X = cloudTx(), line = v => `${rankLabel(rankAt(v.xp||0))} · ${v.stats?.totalDelivered||0} ${X.orders} · ${Math.floor(v.wallet||0)} ${CUR} · ${v.gems||0} 💎`;
  openAsk(X.pick, [['', () => takeSave(c), true], ['', async () => {
    try { localStorage.setItem(CLOUD_BACKUP, c.d); await pushSave(c.r+1); if(cloud.moved){ delete cloud.moved; keepCloud(); restart(); } } catch(e){}
  }]], 'cloud');
  [[X.cloud, s], [X.phone, saveData]].forEach(([name, v], i) => { const small = document.createElement('small'); small.textContent = line(v); gid('askBtns').children[i].append(name, small); });
}
function saveLater(){ if(cloud && !syncT) syncT = setTimeout(syncSave, 8000); }

/* ---------- Вход и выход ---------- */
function drawCloud(){ const b = gid('cloudBtn'), s = document.createElement('span'); s.textContent = cloud ? cloud.mail || 'Google' : cloudTx().btn; b.innerHTML = GOOGLE_G; b.append(s); }
function openCloud(){
  const X = cloudTx();
  if(cloud){
    syncSave(); const fresh = print32(packSave())===cloud.h, when = new Date(cloud.t||0).toLocaleString(saveData.settings.lang, { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' });
    return openAsk(`${X.as} ${cloud.mail}\n${tooOld ? X.old : cloud.t && (fresh || Date.now()-cloud.t<60e3) ? `${X.saved} ${when}` : X.wait}`, [[X.out, () => ask(X.outQ, X.out, signOutCloud)], [X.close, null, true]]);
  }
  openAsk(X.why, [[askTx().no], [X.load, null, true]], 'google'); const b = gid('askBtns').lastChild; b.disabled = true;
  load().then(async auth => {                              // окно входа браузер открывает только сразу после нажатия, поэтому всё загружаем заранее
    await auth.authStateReady(); if(!b.isConnected) return;
    b.innerHTML = GOOGLE_G; b.append(X.btn); b.disabled = false; b.onclick = () => { closeAsk(); signInCloud(auth); };
  }).catch(() => { if(b.isConnected) openAsk(X.bad, [['OK', null, true]]); });
}
async function signInCloud(auth){
  const X = cloudTx(), google = new FB.GoogleAuthProvider(), pals = friendList(), before = auth.currentUser?.uid; google.setCustomParameters({ prompt:'select_account' });
  try {
    let user; const token = window.Capacitor && FB.GoogleAuthProvider.credential((await phoneLogin('signIn', { client:GOOGLE_CLIENT })).idToken);
    try { const me = auth.currentUser; user = (await (token ? me ? FB.linkWithCredential(me, token) : FB.signInWithCredential(auth, token) : me ? FB.linkWithPopup(me, google) : FB.signInWithPopup(auth, google))).user; }
    catch(e){                                              // этот Google уже привязан к другому игроку: переходим к нему
      const known = e.code==='auth/credential-already-in-use' && (token || FB.GoogleAuthProvider.credentialFromError(e)); if(!known) throw e;
      if(uid && linked) await Promise.race([FB.remove(at('online/'+uid)).catch(()=>{}), new Promise(r => setTimeout(r, 1500))]);
      sleep(); user = (await FB.signInWithCredential(auth, known)).user;
    }
    const moved = !!before && user.uid!==before; cloud = { uid:user.uid, mail:user.email || user.providerData[0]?.email || '', r:-1, p:playedOf(defaultSave()), ...(moved && { moved }) }; uid = user.uid; keepCloud(); drawCloud();
    if(moved && pals.length) await callPals(pals);
    await syncSave(); if(cloud?.t && gid('ask').hidden && !saveLocked) openCloud();
  } catch(e){
    if(['auth/popup-closed-by-user','auth/cancelled-popup-request','auth/user-cancelled','cancel'].includes(e.code)) return;
    openAsk({ 'auth/operation-not-allowed':X.off, 'auth/unauthorized-domain':X.off, setup:X.off, 'auth/popup-blocked':X.popup }[e.code] || X.bad, [['OK', null, true]]);
  }
}
// Друзья прежнего игрока с этого телефона: новый игрок просит их дружить
async function callPals(pals){
  const c = card(), mine = await ask4('friends/'+cloud.uid).catch(()=>null) || {};
  await Promise.all(pals.filter(f => !mine[f] && f!==cloud.uid).map(f => ask4(`asks/${f}/${cloud.uid}`, 'PUT', { name:c.name, rank:c.rank, r:c.r, t:{ '.sv':'timestamp' } }).catch(()=>{})));
}
async function signOutCloud(){
  await syncSave(); if(saveLocked || !gid('ask').hidden) return;      // сначала дозаписать. Появился вопрос о прогрессе: выход подождёт
  try { const auth = await load(); if(uid && linked) await Promise.race([FB.remove(at('online/'+uid)).catch(()=>{}), new Promise(r => setTimeout(r, 1500))]); await FB.signOut(auth); if(window.Capacitor) await phoneLogin('signOut').catch(()=>{}); } catch(e){ return; }
  cloud = null; keepCloud(); const s = saveData.settings; s.pals = {}; delete s.friendCode; s.social = false; persistSave(); restart();
}
onSave = saveLater; online.sync = syncSave;
document.addEventListener('visibilitychange', () => { if(!document.hidden || syncT) syncSave(); });
gid('cloudBtn').onclick = openCloud; drawCloud();
if(cloud) setTimeout(syncSave, 1500);
