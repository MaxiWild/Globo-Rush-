"use strict";
// Меню разработчика

/* Меню разработчика: «Об игре», нажатие на версию. Репозиторий открытый: пароль защищает от случайных нажатий, а не от того, кто читает код */
const DEV_PIN = '1601', DEV_MAX = 9999999;
// Меню есть только на сайте ветки dev (…/dev/). На основном сайте и в APK входа нет, хотя код один и тот же
const DEV_MENU = /\/dev\//.test(location.pathname);
let devOpen = false;
// заголовок, пароль, открыть, готово, коротко, сложность, деньги, по умолчанию, ранг, свой ранг, погода [сама, ясно, осадки], открыть всё, новый день, скопировать, готово после нажатия, разрешение само, расположение кнопок, подсказка к нему, заголовки: баланс, экран, погода, прогресс; показ FPS
const DEV_TX = {
  ru:['Меню разработчика','Пароль','Открыть','Готово','Настройки','Сложность: вправо сложнее','Деньги: вправо больше','По умолчанию','Ранг','свой',['Погода сама','Ясно','Осадки'],'Открыть всё','Новый день','Скопировать настройки','Новый день начат','Скопировано','авто','Расположение кнопок','Перетащите кнопки','Баланс','Экран и управление','Погода','Прогресс','Показывать FPS',['Время само','День','Ночь']],
  uk:['Меню розробника','Пароль','Відкрити','Готово','Налаштування','Складність: праворуч складніше','Гроші: праворуч більше','За замовчуванням','Ранг','свій',['Погода сама','Ясно','Опади'],'Відкрити все','Новий день','Скопіювати налаштування','Новий день почався','Скопійовано','авто','Розташування кнопок','Перетягніть кнопки','Баланс','Екран і керування','Погода','Прогрес','Показувати FPS',['Час сам','День','Ніч']],
  pl:['Menu dewelopera','Hasło','Otwórz','Gotowe','Ustawienia','Trudność: w prawo trudniej','Pieniądze: w prawo więcej','Domyślne','Ranga','własna',['Pogoda sama','Pogodnie','Opady'],'Odblokuj wszystko','Nowy dzień','Kopiuj ustawienia','Zaczął się nowy dzień','Skopiowano','auto','Układ przycisków','Przeciągnij przyciski','Saldo','Ekran i sterowanie','Pogoda','Postęp','Pokazuj FPS',['Czas sam','Dzień','Noc']],
  en:['Developer menu','Password','Open','Done','Settings','Difficulty: right is harder','Money: right is more','Defaults','Rank','own',['Auto weather','Clear','Rain or snow'],'Unlock everything','New day','Copy settings','New day started','Copied','auto','Button layout','Drag the buttons','Balance','Screen and controls','Weather','Progress','Show FPS',['Auto time','Day','Night']]
};
const DEV_ROWS = {
  ru:{ rival:'Скорость соперника', patience:'Терпение клиентов', wear:'Усталость и износ', gap:'Пауза между заказами', pay:'Оплата за заказ', gain:'Награды', price:'Цены покупок', fix:'Ремонт и еда', res:'Разрешение' },
  uk:{ rival:'Швидкість суперника', patience:'Терпіння клієнтів', wear:'Втома і знос', gap:'Пауза між замовленнями', pay:'Оплата за замовлення', gain:'Нагороди', price:'Ціни покупок', fix:'Ремонт і їжа', res:'Роздільність' },
  pl:{ rival:'Prędkość rywala', patience:'Cierpliwość klientów', wear:'Zmęczenie i zużycie', gap:'Przerwa między zamówieniami', pay:'Zapłata za zamówienie', gain:'Nagrody', price:'Ceny zakupów', fix:'Naprawa i jedzenie', res:'Rozdzielczość' },
  en:{ rival:'Rival speed', patience:'Customer patience', wear:'Fatigue and wear', gap:'Gap between orders', pay:'Pay per order', gain:'Rewards', price:'Shop prices', fix:'Repair and food', res:'Resolution' }
};
const devTx = () => DEV_TX[saveData.settings.lang] || DEV_TX.en, devRows = () => DEV_ROWS[saveData.settings.lang] || DEV_ROWS.en;
const tunePct = k => Math.round(tune(k)*100)+'%';
function askFields(fields, focus=true){                               // поля ввода в окне: [подпись, значение, тип]
  gid('askForm').replaceChildren(...fields.map(([label, value, type]) => {
    const l = document.createElement('label'), i = document.createElement('input');
    i.type = type || 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.maxLength = 10; i.value = value; i.onblur = () => setTimeout(refit, 600); l.append(label, i); return l;
  }));
  const all = [...gid('askForm').querySelectorAll('input')]; if(focus) all[0].focus({ preventScroll:true }); return all;
}
function openDev(wrong){
  if(!DEV_MENU) return;
  const [title, pass, open, save] = devTx(); let f;
  if(!devOpen){
    openAsk('🔒 '+title, [[askTx().no], [open, () => { devOpen = f[0].value.trim()===DEV_PIN; openDev(!devOpen); }, true]]);
    f = askFields([[pass, '', 'password']]);
    gid('askForm').classList.toggle('nope', wrong===true); if(wrong===true) vibrate(40,.4);
    return;
  }
  const tx = devTx(), rows = devRows(), dev = saveData.dev, form = gid('askForm'), box = document.querySelector('.ask-box'), changed = () => { persistSave(); vibrate(10,.15); };
  openAsk('🔓 '+title, [[tx[7]], [save, null, true]]);
  gid('askBtns').firstChild.onclick = () => { saveData.dev = { ...dev, t:{}, rank:0, rain:0, time:0 }; checkTime(); if(dev.t.res) applyRes(); unlockAll(false); updateSaveUI(); openDev(); vibrate(30,.3); };      // окно остаётся открытым: видно, что всё в середине
  box.classList.add('dev'); form.classList.remove('nope');
  const money = askFields([['💰 '+CUR, saveData.wallet], ['💎', saveData.gems]], false), purse = [...form.children]; money[0].inputMode = 'decimal';      // без фокуса: клавиатура не выскакивает
  money.forEach((i, n) => i.onchange = () => {
    const v = Math.min(DEV_MAX, parseFloat(i.value.replace(',','.')));
    if(v>=0) n ? saveData.gems = Math.floor(v) : saveData.wallet = Math.round(v*100)/100;
    i.value = n ? saveData.gems : saveData.wallet; persistSave(); updatePurse(true);
  });
  const slider = (label, min, max, value, text, set, done=changed) => {
    const l = document.createElement('label'), name = document.createElement('span'), i = document.createElement('input'), out = document.createElement('b');
    l.className = 'dev-row'; name.textContent = label; i.type = 'range'; i.min = min; i.max = max; i.value = value; out.textContent = text();
    i.oninput = () => { set(+i.value); out.textContent = text(); }; i.onchange = done;
    let was; i.onpointerdown = () => { was = i.value; }; i.onpointercancel = () => setTimeout(() => { i.value = was; i.oninput(); done(); });      // палец прокручивал окно, а не двигал ползунок
    l.append(name, out, i); return l;
  };
  const head = text => { const h = document.createElement('h4'); h.textContent = text; return h; };
  const button = (text, act) => { const b = document.createElement('button'); b.className = 'ghost'; b.textContent = text; b.onclick = () => act(b); return b; };
  const group = (...items) => { const d = document.createElement('div'); d.className = 'dev-group'; d.append(...items); return d; };      // раздел: заголовок и всё, что к нему относится
  const line = (...items) => { const d = group(...items); d.className = 'dev-line'; return d; };                                     // кнопки в один ряд
  const wide = d => { d.classList.add('wide'); return d; };
  const column = (title, keys) => group(head(title), ...keys.map(k => slider(rows[k], -10, 10, dev.t[k] || 0, () => tunePct(k), v => { dev.t[k] = v; })));
  const weather = line(...[0,-1,1].map((v, i) => button(tx[10][i], () => { dev.rain = v; if(v>0) paintRain(); mark(); changed(); })));
  const time = line(...[0,-1,1].map((v, i) => button(tx[24][i], () => { dev.time = v; checkTime(); redraw = true; mark(); changed(); })));
  const mark = () => [0,-1,1].forEach((v, i) => { weather.children[i].setAttribute('aria-pressed', (dev.rain || 0)===v); time.children[i].setAttribute('aria-pressed', (dev.time || 0)===v); }); mark();
  const fps = document.createElement('div'), fpsName = document.createElement('span'), fpsBtn = document.createElement('button');
  const showFps = () => { fpsBtn.textContent = dev.fps ? t('on') : t('off'); fpsBtn.className = 'toggle-btn'+(dev.fps ? ' on' : ''); fpsBtn.setAttribute('aria-pressed', !!dev.fps); };
  fps.className = 'dev-switch'; fpsName.textContent = '📈 '+tx[23]; fpsBtn.setAttribute('aria-label', tx[23]); fpsBtn.onclick = () => { dev.fps = !dev.fps; showFps(); changed(); }; showFps(); fps.append(fpsName, fpsBtn);
  const res = slider('🖥️ '+rows.res, -10, 10, dev.t.res || 0, () => dev.t.res ? tune('res').toFixed(2)+'×' : tx[16], v => { dev.t.res = v; }, () => { applyRes(); changed(); });
  form.replaceChildren(wide(group(head(tx[19]), line(...purse))),
    wide(group(head(tx[20]), fps, res, line(button('🕹️ '+tx[17], () => { closeAsk(); openPad(openDev); })))),
    column(tx[5], ['rival','patience','wear','gap']), column(tx[6], ['pay','gain','price','fix']), wide(group(head(tx[21]), weather, time)));
  if(!inGame){                                            // посреди смены карту, курьера и задания не меняем
    const all = button('🔓 '+tx[11], () => { unlockAll(!dev.all); all.setAttribute('aria-pressed', !!dev.all); vibrate(30,.3); }); all.setAttribute('aria-pressed', !!dev.all);
    const rank = slider('🎖️ '+tx[8], 0, 12, dev.rank ? 13-dev.rank : 0, () => dev.rank || tx[9], v => { dev.rank = v && 13-v; updateSaveUI(); }); rank.classList.add('from-left');
    form.append(wide(group(head(tx[22]), rank, line(all, button('📅 '+tx[12], b => { newDay(); b.textContent = '✅ '+tx[14]; vibrate(30,.3); })))));
  }
  form.append(wide(line(button('📋 '+tx[13], async b => { if(await copyText(devReport())) b.textContent = '✅ '+tx[15]; }))));
  box.scrollTop = 0;
}
// «Открыть всё»: покупки не трогаем, а выбранные вещи помним, чтобы вернуть их при выключении
function unlockAll(on){
  const dev = saveData.dev, st = saveData.settings, keys = ['courier','vehicle','map','spare'];
  if(on===!!dev.all) return persistSave();
  if(on) dev.was = Object.fromEntries(keys.map(k => [k, st[k]]));
  else for(const k of keys) if(st[k] && !bought(st[k])) st[k] = dev.was?.[k];
  dev.all = on; if(!on) delete dev.was;
  dropLocked(); if(!inGame) applyMap(st.map);
  updateMapBtn(); updateSaveUI(); persistSave();
}
function newDay(){                                       // новые челленджи сейчас, бонус за вход на главном экране
  saveData.daily = null; ensureDaily(); if(saveData.rent){ saveData.rent.t -= 864e5; rentTick(); } saveData.login.day = Math.min(saveData.login.day, today()-1); saveData.dove.day = saveData.fresh.day = 0; renderChallenges(); persistSave();
}
const devReport = () => { const rows = devRows(); return [`Globo Rush ${BUILD_VERSION}`, ...Object.keys(TUNE).map(k => `${rows[k]}: ${tunePct(k)} (${k} ${saveData.dev.t[k] || 0})`),
  ...Object.entries(saveData.settings.pad || {}).map(([m, p]) => `${devTx()[17]} (${m}): ${Object.entries(p).map(([id, v]) => `${id} ${v.join('/')}`).join(', ')}`)].join('\n'); };
async function copyText(text){
  try { await navigator.clipboard.writeText(text); return true; } catch(e){}
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();      // старый WebView
  let ok = false; try { ok = document.execCommand('copy'); } catch(e){} t.remove(); return ok;
}
gid('pauseDevBtn').onclick = () => openDev();
gid('buildVersionBtn').onclick = () => openDev();
// Где меню нет, выключить его настройки уже нельзя, поэтому прежние сбрасываются. Покупки, деньги и места кнопок остаются
if(!DEV_MENU) addEventListener('DOMContentLoaded', () => {
  const dev = saveData.dev, res = dev.t.res;
  gid('buildVersionBtn').tabIndex = -1;
  if(!dev.all && !dev.rank && !dev.rain && !dev.fps && !Object.values(dev.t).some(Boolean)) return;
  Object.assign(dev, { t:{}, rank:0, rain:0, fps:false }); if(res) applyRes(); unlockAll(false);
});

// FPS в меню, пока включён показ FPS. В смене число показывает countFps() в js/core/loop.js
if(DEV_MENU){
  const box = document.createElement('div'); box.hidden = true;
  box.style.cssText = 'position:fixed;z-index:60;left:50%;bottom:3px;transform:translateX(-50%);padding:1px 8px;border-radius:8px;background:rgba(0,0,0,.6);color:#fff;font:700 11px/1.5 system-ui,sans-serif;pointer-events:none';
  document.body.append(box);
  let n = 0, since = 0;
  const tick = now => {
    if(inGame || !saveData.dev.fps){ box.hidden = true; since = 0; setTimeout(() => requestAnimationFrame(tick), 300); return; }
    requestAnimationFrame(tick);
    if(!since || now-since>2000){ since = now; n = 0; return; }
    n++; if(now-since<500) return;
    box.hidden = false; box.textContent = `${Math.round(n*1000/(now-since))} FPS`; n = 0; since = now;
  };
  requestAnimationFrame(tick);
}
