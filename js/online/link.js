"use strict";
// Онлайн: связь с сервером

let db = null, uid = null, offset = 0, linked = false, loading = null, wanted = false;
const at = path => FB.ref(db, path), srvNow = () => Date.now()+offset;
const later = (ms, fn) => new Promise((_, no) => setTimeout(() => { fn?.(); no(new Error('timeout')); }, ms));
function load(){
  return loading ||= (async () => {
    if(!window.FB) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/firebase.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load')); }; document.head.append(s); });
    const app = FB.initializeApp(FB_CONFIG);
    const auth = FB.initializeAuth(app, { persistence:[FB.indexedDBLocalPersistence, FB.browserLocalPersistence, FB.inMemoryPersistence], ...(!window.Capacitor && { popupRedirectResolver:FB.browserPopupRedirectResolver }) });
    db = FB.getDatabase(app); FB.goOffline(db);
    FB.onValue(at('.info/serverTimeOffset'), s => { offset = s.val() || 0; });
    FB.onValue(at('.info/connected'), s => { linked = !!s.val(); if(linked && wanted) relink(); else { hereOk = false; seen(); } });
    return auth;
  })().catch(e => { loading = null; throw e; });
}
async function connect(){
  wanted = true;
  await Promise.race([later(12e3), (async () => {
    const auth = await load(); await auth.authStateReady();
    if(!auth.currentUser) await FB.signInAnonymously(auth);
    uid = auth.currentUser.uid; if(!wanted) throw new Error('left');
    FB.goOnline(db); while(!linked && wanted) await new Promise(r => setTimeout(r, 60));
  })()]);
}
// После каждого (пере)подключения: отметка «в онлайне» и что сделать серверу, если связь оборвётся
function relink(){
  if(!uid) return;
  FB.onDisconnect(at('online/'+uid)).remove(); mark(); social();
  if(room){ FB.onDisconnect(at(`rooms/${room.id}/gone/${room.side}`)).set(FB.serverTimestamp()); FB.remove(at(`rooms/${room.id}/gone/${room.side}`)).catch(()=>{}); }
}
// Отметка для друзей: true = в сети, 'race' = в игре (гонка или обычная смена)
function mark(){ if(uid && linked && wanted) return FB.set(at('online/'+uid), room?.data?.start || inGame && curScreen!=='endScreen' ? 'race' : true).then(() => true, () => false); }
function disconnect(){
  stopCount?.(); stopCount = null; if(stay()) return;            // есть друзья или включён «Онлайн»: остаёмся на связи, чтобы приходили приглашения
  sleep();
}
function sleep(){
  wanted = false; if(!db) return;
  if(uid && linked) FB.remove(at('online/'+uid)).catch(()=>{});
  setTimeout(() => { if(!wanted) FB.goOffline(db); }, 400);         // дать последним записям уйти
}
