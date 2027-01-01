"use strict";
// Гараж и «Курьер»

const PICK_TX = {
  ru:{min:'мин',chargeNow:'Зарядка',fuel:'Топливо',fuelNow:'Заправка',full:'полный бак',charged:'заряжен',repair:'Ремонт',empty:'Бак пуст: едет медленно. Заправь его',order:'ЗАКАЗ',cond:'Состояние',charge:'Заряд',hp:'Здоровье',km:'км',wallet:'Кошелёк',buy:'Купить',lvl:'ур.',askBuy:'Купить {x} за {n}?',eat:'🍔 Поесть',energy:'запас сил',fixed:'исправен',fed:'сыт',flat:'Батарея села: едет медленно. В гараже зарядится сама',tired:p=>`Устал: перк слабее, с шансом ${p}% не возьмёт или не отдаст заказ сразу`,missTake:'Не взял! Вернись',missGive:'Не отдал! Вернись',
    garage:'Гараж',courier:'Курьер',back:'← Назад',bars:['Заказы','Скорость','Разгон','Тормоза','Прыжок'],
    kissbi:'Надёжный стартовый скутер',furia:'Чуть быстрее, чем Kissbi',rs:'Улучшенный Kissbi: быстрее, резвее и лучше тормозит, берёт 3 заказа',mk:'Много места, но тяжёлый: медленный разгон и долгий тормозной путь',zxr:'Очень быстрый, с цепкими тормозами. Разгоняется не сразу',rocket:'Улучшенный ZX-R: самый быстрый, мгновенно разгоняется и цепко тормозит',pcr:'Тяжёлый и надёжный: толчки соперника сдвигают его на 30% слабее, изнашивается на 40% медленнее',kor4:'Электровелосипед с быстрым разворотом: почти не теряет времени, когда едет обратно. Лёгкий, от толчка отлетает дальше',reaktor:'Две батареи и самый большой запас хода. Резвый старт, толчки почти не сдвигают',samic:'Топовый электросамокат: 5 заказов и длинные прыжки',
    needs:'нужен {x}',feed:'🥕 Покормить',go:'Поехать',horseAsk:'{x} ездит только в свободной езде. Поехать на {v}?',beer:'Конь Alex: только для свободной езды. Резво стартует и высоко прыгает',
    alex:'Вездеход: +30% к оплате, погода не снижает скорость, силы уходят вдвое медленнее',
    dan:'Щедрые чаевые: +5% к оплате',witt:'Крепыш: +10% к оплате, толчки соперника вдвое слабее',evg:'Душа компании: +15% к оплате, клиенты ждут на 50% дольше',mahmud:'Золотые руки: +20% к оплате, транспорт изнашивается на 40% медленнее',x:'Форсаж: +25% к оплате, буст на 60% дольше'},
  uk:{min:'хв',chargeNow:'Зарядка',fuel:'Паливо',fuelNow:'Заправка',full:'повний бак',charged:'заряджений',repair:'Ремонт',empty:'Бак порожній: їде повільно. Заправ його',order:'ЗАМОВЛЕННЯ',cond:'Стан',charge:'Заряд',hp:'Здоров’я',km:'км',wallet:'Гаманець',buy:'Купити',lvl:'рів.',askBuy:'Купити {x} за {n}?',eat:'🍔 Поїсти',energy:'запас сил',fixed:'справний',fed:'ситий',flat:'Батарея сіла: їде повільно. У гаражі зарядиться сама',tired:p=>`Втомився: перк слабший, із шансом ${p}% не візьме чи не віддасть замовлення одразу`,missTake:'Не взяв! Повернись',missGive:'Не віддав! Повернись',
    garage:'Гараж',courier:'Кур’єр',back:'← Назад',bars:['Замовлення','Швидкість','Розгін','Гальма','Стрибок'],
    kissbi:'Надійний стартовий скутер',furia:'Трохи швидший за Kissbi',rs:'Покращений Kissbi: швидший, жвавіший і краще гальмує, бере 3 замовлення',mk:'Багато місця, але важкий: повільний розгін і довге гальмування',zxr:'Дуже швидкий, із чіпкими гальмами. Розганяється не одразу',rocket:'Покращений ZX-R: найшвидший, миттєво розганяється і чіпко гальмує',pcr:'Важкий і надійний: поштовхи суперника зсувають його на 30% слабше, зношується на 40% повільніше',kor4:'Електровелосипед із швидким розворотом: майже не втрачає часу, коли їде назад. Легкий, від поштовху летить далі',reaktor:'Дві батареї та найбільший запас ходу. Жвавий старт, поштовхи майже не зсувають',samic:'Топовий електросамокат: 5 замовлень і довгі стрибки',
    needs:'потрібен {x}',feed:'🥕 Погодувати',go:'Поїхати',horseAsk:'{x} їздить лише у вільній їзді. Поїхати на {v}?',beer:'Кінь Alex: лише для вільної їзди. Жваво стартує і високо стрибає',
    alex:'Всюдихід: +30% до оплати, погода не знижує швидкість, сили витрачаються вдвічі повільніше',
    dan:'Щедрі чайові: +5% до оплати',witt:'Міцний: +10% до оплати, поштовхи суперника вдвічі слабші',evg:'Душа компанії: +15% до оплати, клієнти чекають на 50% довше',mahmud:'Золоті руки: +20% до оплати, транспорт зношується на 40% повільніше',x:'Форсаж: +25% до оплати, буст на 60% довший'},
  pl:{min:'min',chargeNow:'Ładuj',fuel:'Paliwo',fuelNow:'Tankuj',full:'pełny bak',charged:'naładowany',repair:'Naprawa',empty:'Pusty bak: jedzie wolno. Zatankuj',order:'ZAMÓWIENIE',cond:'Stan',charge:'Bateria',hp:'Zdrowie',km:'km',wallet:'Portfel',buy:'Kup',lvl:'poz.',askBuy:'Kupić {x} za {n}?',eat:'🍔 Zjedz',energy:'zapas sił',fixed:'sprawny',fed:'najedzony',flat:'Bateria pusta: jedzie wolno. W garażu naładuje się sama',tired:p=>`Zmęczony: słabszy atut, ${p}% szans, że nie weźmie lub nie odda zamówienia od razu`,missTake:'Nie wziął! Wróć',missGive:'Nie oddał! Wróć',
    garage:'Garaż',courier:'Kurier',back:'← Wstecz',bars:['Zamówienia','Prędkość','Zryw','Hamulce','Skok'],
    kissbi:'Solidny skuter na start',furia:'Trochę szybsza niż Kissbi',rs:'Ulepszony Kissbi: szybszy, żwawszy i lepiej hamuje, zabiera 3 zamówienia',mk:'Dużo miejsca, ale ciężki: wolny zryw i długie hamowanie',zxr:'Bardzo szybki, z mocnymi hamulcami. Rozpędza się nie od razu',rocket:'Ulepszony ZX-R: najszybszy, błyskawicznie przyspiesza i mocno hamuje',pcr:'Ciężki i niezawodny: pchnięcia rywala przesuwają go o 30% słabiej, zużywa się o 40% wolniej',kor4:'Rower elektryczny z szybkim nawrotem: prawie nie traci czasu, gdy zawraca. Lekki, po pchnięciu leci dalej',reaktor:'Dwie baterie i największy zasięg. Żwawy start, pchnięcia prawie go nie ruszają',samic:'Topowa hulajnoga: 5 zamówień i długie skoki',
    needs:'wymaga: {x}',feed:'🥕 Nakarm',go:'Jedź',horseAsk:'{x} jeździ tylko w swobodnej jeździe. Pojechać na {v}?',beer:'Koń Alexa: tylko do swobodnej jazdy. Żwawo rusza i wysoko skacze',
    alex:'Na każdą pogodę: +30% do wypłaty, pogoda nie zmniejsza prędkości, siły ubywają dwa razy wolniej',
    dan:'Hojne napiwki: +5% do wypłaty',witt:'Twardziel: +10% do wypłaty, pchnięcia rywala o połowę słabsze',evg:'Urok osobisty: +15% do wypłaty, klienci czekają 50% dłużej',mahmud:'Złota rączka: +20% do wypłaty, pojazd zużywa się o 40% wolniej',x:'Dopalacz: +25% do wypłaty, boost trwa 60% dłużej'},
  en:{min:'min',chargeNow:'Charge',fuel:'Fuel',fuelNow:'Refuel',full:'full tank',charged:'charged',repair:'Repair',empty:'Tank empty: rides slowly. Refuel it',order:'ORDER',cond:'Condition',charge:'Battery',hp:'Health',km:'km',wallet:'Wallet',buy:'Buy',lvl:'lvl',askBuy:'Buy {x} for {n}?',eat:'🍔 Eat',energy:'energy left',fixed:'all good',fed:'full',flat:'Battery empty: rides slowly. It recharges in the garage',tired:p=>`Tired: weaker perk, ${p}% chance to miss a pickup or drop-off`,missTake:'Missed it! Come back',missGive:'Not delivered! Come back',
    garage:'Garage',courier:'Courier',back:'← Back',bars:['Orders','Speed','Acceleration','Brakes','Jump'],
    kissbi:'Dependable starter scooter',furia:'A bit faster than Kissbi',rs:'An upgraded Kissbi: faster, livelier, brakes better and carries 3 orders',mk:'Lots of room but heavy: slow to start and slow to stop',zxr:'Very fast, with strong brakes. Takes a while to pick up speed',rocket:'An upgraded ZX-R: the fastest, takes off instantly and brakes hard',pcr:'Heavy and reliable: rival pushes move it 30% less, wears out 40% slower',kor4:'E-bike with a quick turnaround: loses almost no time when heading back. Light, so pushes throw it further',reaktor:'Two batteries and the longest range. A lively start, pushes barely move it',samic:'Top e-scooter: 5 orders and longer jumps',
    needs:'needs {x}',feed:'🥕 Feed',go:'Ride',horseAsk:'{x} only goes out in Free Roam. Ride {v} instead?',beer:'Alex’s horse: Free Roam only. Quick off the mark and jumps high',
    alex:'All-weather: +30% pay, weather never slows him down, tires half as fast',
    dan:'Big tips: +5% pay',witt:'Tough: +10% pay, rival pushes are half as strong',evg:'Charmer: +15% pay, customers wait 50% longer',mahmud:'Handyman: +20% pay, the ride wears out 40% slower',x:'Afterburner: +25% pay, boost lasts 60% longer'}
};
const pickTx = () => PICK_TX[saveData.settings.lang] || PICK_TX.en;
const PICKS = { garage:{list:VEHICLES,key:'vehicle'}, courier:{list:RIDERS,key:'courier'} };
// Картинки меню грузятся заранее, чтобы экраны открывались сразу
const menuImgs = [IMG+'backgrounds/garage.webp', IMG+'backgrounds/garage2.webp', ...Object.values(PICKS).flatMap(p => Object.values(p.list).map(artFile))].map(f => { const i = new Image(); i.src = f; return i; });
const artBox = (o, cls='') => `<i class="art ${cls}" style="background-image:url(${artFile(o)});background-position:0 100%"></i>`;
function thumbStyle(o){
  const img = `background-image:url(${artFile(o)})`;
  if(o.horse) return `${img};background-size:360% auto;background-position:-1.9% 100%`;      // чуть мельче, чтобы уши вошли в карточку
  if(!o.bust) return img;
  const [x,y] = o.bust, s = 140;                       // курьер на карточке виден только по грудь
  return `${img};background-size:${128000/s}% ${32000/s}%;background-position:${x*100/(1280-s)}% ${y*100/(320-s)}%`;
}
function drawStage(k, stage, o){
  const r = k==='courier' && Object.keys(RIDERS).find(id => RIDERS[id]===o), g = r && wornNow(r), v = k==='garage' && Object.keys(VEHICLES).find(id => VEHICLES[id]===o), l = v && canTune(v) ? tuneNow(v) : null, key = g ? [o.file, g.h, g.b, g.g].join('_') : stock(l) ? o.file : o.file+lookKey(l);
  if(stage.dataset.art===key) return; stage.dataset.art = key;      // тот же товар: картинка стоит, как стояла
  const box = document.createElement('div'); box.className = 'stand';
  if(k==='garage'){
    const [x,y] = o.lamp || [];
    box.innerHTML = o.horse ? artBox(o,'horse') : artBox(o)+`<i class="lamp blink" style="left:${x/3.2}%;top:${(y-84)/2.36}%"></i>`;
    if(l?.n) box.insertAdjacentHTML('afterbegin', `<i class="glow" style="--c:${TUNING.n.list[l.n]}"></i>`);
    if(l && (l.c || l.r)){                                  // перекрашенный: прежний рисунок стоит, пока новый не готов
      tunedArt(v, l).then(u => { if(stage.dataset.art!==key) return; box.querySelector('.art').style.backgroundImage = `url(${u})`; stage.replaceChildren(box); }).catch(() => { if(stage.dataset.art===key) stage.replaceChildren(box); });
      return;
    }
  } else if(!plain(r, g)){                                  // шлем или сумка: рисунок собирается на холсте, прежний стоит, пока новый не готов
    wearHero(r, g).then(cv => {
      if(stage.dataset.art!==key) return;
      const hero = document.createElement('div'), [two, c] = newCanvas(640, 640); hero.className = 'hero'; c.drawImage(cv, 0, 0); two.className = 'art legs'; cv.className = 'art body';
      hero.append(two, cv); box.append(hero); stage.replaceChildren(box);
    }).catch(()=>{});
    return;
  } else {
    box.innerHTML = `<div class="hero">${artBox(o,'legs')}${artBox(o,'body')}</div>`;
  }
  stage.replaceChildren(box);      // смена сразу, без анимации: так просил Максим
}
// Конь бьёт копытом, когда его выбирают. Удары в кадрах 34% и 74%, см. @keyframes stomp
let stomps = [];
function hoofBeat(){
  const art = gid('garageScreen').querySelector('.stand:last-child .art'); if(!art || calm.matches) return;
  stomps.forEach(clearTimeout); art.classList.remove('stomp'); void art.offsetWidth; art.classList.add('stomp');
  stomps = [.34,.74].map(k => setTimeout(() => { if(curScreen==='garageScreen'){ sfx.hoof(1.4); vibrate(30,.5); } }, 200+1700*k));
}
function setLevel(b, v){ setBar(b, v); b.classList.toggle('ok', v>=FIT); b.classList.toggle('low', v<30); b.classList.toggle('mid', v>=30 && v<FIT); }
const setBar = (b, v) => { b.style.transform = `scaleX(${v/100})`; };      // сдвигом, а не шириной: страница не пересчитывается
function fixCost(k){
  const { r, v } = ride();
  const c = (k==='courier' ? (100-healthOf(r))*FOOD_PRICE : (100-wearOf(v).c)*vehicle().fix)*tune('fix');
  return Math.ceil(c*100-1e-6)/100;
}
// Платит за cost столько, на сколько хватает денег, и возвращает оплаченную часть
function payPart(cost){
  const part = Math.min(1, saveData.wallet/cost); if(cost<.01 || part<=0) return 0;
  addMoney(-cost*part); track('spend', cost*part); return part;
}
const upBy = (x, part) => part===1 ? 100 : x+(100-x)*part;
function fix(k){
  const part = payPart(fixCost(k)), { r, v } = ride(); if(!part) return;
  if(k==='courier') saveData.health[r] = upBy(healthOf(r), part); else { const w = wearOf(v); w.c = upBy(w.c, part); }
  persistSave(); vibrate(30,.3); renderPick(k); updatePurse(true);
}
const fuelCost = id => Math.ceil((100-chargeOf(id))/100*VEHICLES[id].fuel*tune('fix')*100-1e-6)/100;
function refuel(){
  const { v } = ride(), part = payPart(fuelCost(v)); if(!part) return;
  const w = wearOf(v); w.e = upBy(w.e, part); persistSave(); vibrate(30,.3);
  [330,392,494].forEach((f,i) => setTimeout(() => tone(f,.12,'triangle',.1), i*80));
  renderPick('garage'); updatePurse(true);
}
// Кнопка над ремонтом: бензиновому заправка, электрическому зарядка
function tapEnergy(){ if(looking) return; if(vehicle().range) chargeNow(); else if(vehicle().tank) refuel(); }
// Зарядка: сама за время стоянки или сразу за алмазы
function chargeNow(){
  const { v } = ride(); if(looking || !vehicle().range || chargeOf(v)>=99.5 || saveData.gems<CHARGE_GEMS) return;
  const w = wearOf(v); saveData.gems -= CHARGE_GEMS; w.e = 100; w.t = Date.now(); persistSave(); vibrate(40,.4);
  [523,784,1047].forEach((f,i) => setTimeout(() => tone(f,.13,'triangle',.12), i*70));
  renderPick('garage'); updatePurse(true);
}
const WRENCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/></svg>';
// Хватает только на часть: «есть / нужно». short = без копеек, для маленькой кнопки
const priceTag = (cost, short) => saveData.wallet<.01 || saveData.wallet>=cost ? formatPLN(cost) : short ? `${Math.floor(saveData.wallet)} / ${Math.ceil(cost)} ${CUR}` : `${saveData.wallet.toFixed(2)} / ${formatPLN(cost)}`;
function renderCharge(){
  if(tuneTab) return;
  const id = looking || saveData.settings.vehicle, o = VEHICLES[id], btn = gid('chargeBtn'), tx = pickTx(); btn.hidden = !spanOf(o) || !owns(id) || rented(id);
  if(!spanOf(o)) return;
  const e = chargeOf(id), el = gid('garageScreen'), ex = el.querySelector('.spec-extra'), note = btn.lastChild;
  setLevel(el.querySelector('.spec-bars').children[1].querySelector('b'), e); ex.classList.toggle('warn', e<1); btn.classList.toggle('buy', !!o.range); btn.setAttribute('aria-label', o.range ? tx.chargeNow : tx.fuelNow);
  if(o.tank){
    const cost = fuelCost(id), need = cost>=.01;
    ex.textContent = e<1 ? tx.empty : ''; note.textContent = need ? priceTag(cost, true) : tx.full; btn.disabled = !need || saveData.wallet<.01; return;
  }
  const short = saveData.gems<CHARGE_GEMS, full = e>=99.5;
  ex.textContent = (e<1 ? tx.flat+'. ' : `🔋 ${Math.floor(e)}% · ${Math.floor(e/100*o.range)} ${tx.km}`) + (full ? '' : `${e<1 ? '' : ' · '}⏳ ${Math.ceil((100-e)*CHARGE_MS/60e3)} ${tx.min}`);
  note.textContent = (full ? tx.charged : `${short ? saveData.gems+' / ' : ''}${CHARGE_GEMS} 💎`); btn.disabled = full || short;
}
setInterval(() => { if(curScreen==='garageScreen'){ renderCharge(); rentTick(); } }, 5000);
let looking = null;                                     // запертый товар, который сейчас рассматривают
function pay(id){
  const o = itemOf(id), { n } = costOf(o);
  if(o.zl) addMoney(-n); else saveData.gems -= n;
  saveData.owned[id] = true; persistSave(); vibrate(60,.5);
  [784,988,1175,1568].forEach((f,i) => setTimeout(() => tone(f,.16,'triangle',.13), i*90));
}
function buy(k, id){
  const { list, key } = PICKS[k], o = list[id];
  const cost = costOf(o);
  if(owns(id) || !unlocked(o) || cost.have<cost.n) return;
  ask(fill(pickTx().askBuy, { x:o.name, n:cost.txt }), pickTx().buy, () => {
    choose(key, id); looking = null; pay(id);
    renderPick(k); updatePurse(true);
  });
}
function statsWith(key, id){                            // характеристики товара, даже если он ещё не куплен
  const st = saveData.settings, own = st[key]; st[key] = id; RS = null;
  const S = courier(); st[key] = own; RS = null; return S;
}
// Долгое нажатие на «Поесть» меняет её на Monstr и обратно
let monstr = false;
function drinkMonstr(){
  const { r } = ride(); if(saveData.gems<MONSTR_PRICE || energyOf(r)>0) return;
  saveData.gems -= MONSTR_PRICE; saveData.health[r] = 100; saveData.energy[r] = 100; monstr = false; persistSave(); vibrate(60,.5);
  [392,587,784,1175].forEach((f,i) => setTimeout(() => tone(f,.14,'sawtooth',.07), i*70));
  renderPick('courier'); updatePurse(true);
}
// Лента карточек: между кнопками снизу целиком видны ROW_CARDS карточек, остальные пролистываются. now = экран только открыли или повернули
const ROW_CARDS = 5, ROW_GAP = 7, ROW_SIDE = 20;             // отступы те же, что у .pick-row в стилях
const ARROW_ROOM = 32;                                  // [pick-arrows]
function fitRow(k, now){
  const el = gid(k+'Screen'), row = el.querySelector('.pick-row'), back = gid(k+'BackBtn'), fix = gid(k+'FixBtn'); if(!el.clientWidth) return;
  const side = innerWidth>innerHeight;                       // вертикально карточки стоят над кнопками
  const from = (side ? back.offsetLeft+back.offsetWidth+4 : 0)+ARROW_ROOM, to = (side ? fix.offsetLeft-4 : el.clientWidth)-ARROW_ROOM;
  const shown = Math.max(3, Math.min(ROW_CARDS, Math.floor((to-from-2*ROW_SIDE+ROW_GAP)/(48+ROW_GAP))));   // fewer cards on narrow screens
  const extra = 2*ROW_SIDE+(shown-1)*ROW_GAP, card = Math.min(78, Math.floor((to-from-extra)/shown)), w = card*shown+extra;
  row.style.setProperty('--cw', card+'px'); const strip = row.parentElement;                            // [pick-strip] the row and arrows move as one
  strip.style.left = Math.round(from+(to-from-w)/2-30)+'px'; row.style.width = w+'px'; strip.classList.add('fitted');
  const b = row.querySelector('.selected');
  if(b && (now || row.dataset.at!==b.dataset.id)){           // при открытии видны первые пять; лента сдвигается, только если выбранная карточка дальше
    const l = b.offsetLeft-ROW_SIDE, r = b.offsetLeft+card+ROW_SIDE-w;
    if(now) row.scrollLeft = Math.max(0, r); else if(row.scrollLeft>l) row.scrollLeft = l; else if(row.scrollLeft<r) row.scrollLeft = r;
    row.dataset.at = b.dataset.id;
  }
  rowEdges(row);
}
function rowEdges(row){
  const max = row.scrollWidth-row.clientWidth;
  row.classList.toggle('more-l', max>2 && row.scrollLeft>4); row.classList.toggle('more-r', max>2 && row.scrollLeft<max-4);
}
for(const k in PICKS){
  const row = gid(k+'Screen').querySelector('.pick-row'), watch = new ResizeObserver(() => fitRow(k, true));      // поворот экрана, вырез, другая ширина кнопок
  watch.observe(gid(k+'Screen'));
  row.addEventListener('scroll', () => rowEdges(row), { passive:true });
  let wheelAt = 0; row.addEventListener('wheel', e => { if(e.deltaX || e.timeStamp-wheelAt<90) return; wheelAt = e.timeStamp; row.scrollLeft += Math.sign(e.deltaY)*(row.lastElementChild.offsetWidth+ROW_GAP); }, { passive:true });
}
function renderPick(k){ k==='courier' ? fillTabs() : fillTuneTabs(); k==='courier' && gearTab ? fillGear() : k==='garage' && tuneTab ? fillTune() : fillPick(k); fitRow(k); }
function fillPick(k){
  const tx = pickTx(), {list,key} = PICKS[k], id = looking || saveData.settings[key], locked = !owns(id);
  const el = gid(k+'Screen'), o = list[id], row = el.querySelector('.pick-row');
  gid(k+'Title').textContent = tx[k]; gid(k+'BackBtn').textContent = tx.back;
  if(!row.children.length) for(const n in list){
    const b = document.createElement('button'); b.className = 'mode-card'; b.dataset.id = n;
    b.innerHTML = `<i class="thumb" style="${thumbStyle(list[n])}"></i>${k==='garage' ? `<div class="mode-title">${list[n].short || list[n].name}</div>` : '<i class="hp"><b></b></i>'}`; b.setAttribute('aria-label', list[n].name);
    if(costOf(list[n]).n || list[n].with) b.insertAdjacentHTML('beforeend', `<span class="price${list[n].zl ? ' zl' : ''}"></span>`);
    b.onclick = () => { monstr = false; if(owns(n) && !rented(n)){ looking = null; choose(key, n); persistSave(); } else looking = n; vibrate(20,.3); delete row.dataset.at; renderPick(k); if(list[n].horse) hoofBeat(); };
    row.appendChild(b);
  }
  [...row.children].forEach(b => { if(k==='garage' && canTune(b.dataset.id)) skinThumb(b.firstChild, b.dataset.id); const it = list[b.dataset.id], tag = b.querySelector('.price'); if(tag && it.with){ tag.textContent = RIDERS[it.with].name; tag.classList.add('rank'); } else if(tag){ tag.textContent = unlocked(it) ? costOf(it).txt : rankLabel(it.rank); tag.classList.toggle('rank', !unlocked(it)); }
    b.classList.toggle('locked', !owns(b.dataset.id)); b.classList.toggle('rented', rented(b.dataset.id)); b.classList.toggle('selected', b.dataset.id===id); b.setAttribute('aria-pressed', b.dataset.id===id); if(k==='courier'){ const e = energyOf(b.dataset.id), hp = b.querySelector('.hp b'); setLevel(hp, e || healthOf(b.dataset.id)); hp.classList.toggle('energy', e>0); } });
  el.querySelector('.spec-name').innerHTML = o.name + (o.lvl ? ` <small>${tx.lvl} ${o.lvl}</small>` : '');
  const note = el.querySelector('.spec-note');
  if(k==='courier'){ const [a,b] = tx[id].split(': '); note.innerHTML = '<b class="perk"></b><span></span>'; note.firstChild.textContent = a; note.lastChild.textContent = b[0].toUpperCase()+b.slice(1); }
  else note.textContent = tx[id];
  if(!locked && !rented(id)) rideSheet();   // подгрузить лист езды заранее
  const S = statsWith(key, id), v = k==='garage' ? o : vehicle(), charge = k==='garage' && spanOf(v) ? chargeOf(id) : null, hp = k==='courier' ? healthOf(id) : 0;
  const rows = k==='courier' ? [[tx.hp, hp, 1], ['Monstr', energyOf(id) || null]] : [[o.horse ? tx.hp : tx.cond, wearOf(id).c, 1], [v.range ? tx.charge : tx.fuel, charge, 1], [tx.bars[0]], [tx.bars[1], S.speed/1.3*100], [tx.bars[2], S.accel/1.8*100], [tx.bars[3], S.brake/1.35*100], [tx.bars[4], .8/v.jump*100]];
  const bars = el.querySelector('.spec-bars');
  if(!bars.children.length) bars.innerHTML = rows.map(r => r.length>1 ? '<div class="bar"><span></span><i><b></b></i></div>' : '<div class="bar slots"><span></span><i>'+'<b></b>'.repeat(5)+'</i></div>').join('');
  rows.forEach(([label, val, level], i) => {
    const r = bars.children[i]; r.firstChild.textContent = label;
    if(val===undefined){ r.querySelectorAll('b').forEach((b,n) => b.classList.toggle('on', n<v.cap)); return; }
    r.style.display = val===null ? 'none' : '';
    const b = r.querySelector('b'); level ? setLevel(b, val||0) : setBar(b, Math.min(100, val));
  });
  const ex = el.querySelector('.spec-extra'); ex.textContent = k==='courier' && S.miss>=.01 ? tx.tired(Math.round(S.miss*100)) : ''; ex.classList.toggle('warn', k==='courier');
  if(k==='garage'){ renderCharge(); renderRent(); }
  drawStage(k, el.querySelector('.stage-box'), o);
  // одна кнопка: «Купить», а после покупки «Ремонт» / «Поесть»
  const btn = gid(k+'FixBtn'); btn.classList.toggle('buy', locked); btn.classList.remove('off','monstr','hold','mini'); btn.removeAttribute('aria-label');
  if(locked){
    if(o.with){ btn.firstChild.textContent = '🔒 '+o.name; btn.lastChild.textContent = fill(tx.needs, { x:RIDERS[o.with].name }); btn.disabled = true; return; }
    const cost = costOf(o), short = cost.have<cost.n;
    if(!unlocked(o)){ btn.firstChild.textContent = '🔒 '+rankLabel(o.rank); btn.lastChild.textContent = cost.txt; btn.disabled = true; return; }
    btn.firstChild.textContent = '🔓 '+tx.buy; btn.lastChild.textContent = `${short ? cost.have+' / ' : ''}${cost.txt}`;
    btn.disabled = short; return;
  }
  if(k==='garage' && rented(id)){ btn.firstChild.textContent = '🔑 '+rentTx().out; btn.lastChild.textContent = fill(rentTx().rate, { z:rentPay(id) }); btn.disabled = true; return; }
  const setOff = off => { if(k==='courier'){ btn.classList.toggle('off', off); btn.setAttribute('aria-disabled', off); } else btn.disabled = off; };      // «Поесть» всегда ловит долгое нажатие, даже если курьер сыт
  btn.disabled = false; btn.classList.toggle('monstr', k==='courier' && monstr); btn.classList.toggle('hold', k==='courier' && !monstr);
  if(k==='courier' && monstr){
    const e = energyOf(id), short = saveData.gems<MONSTR_PRICE;
    btn.firstChild.textContent = '🥤 Monstr'; btn.lastChild.textContent = e>0 ? `${tx.energy} ${Math.ceil(e)}%` : `${short ? saveData.gems+' / ' : ''}${MONSTR_PRICE} 💎`;
    setOff(short || e>0); return;
  }
  const cost = fixCost(k), need = cost>=.01;
  const mini = k==='garage' && !o.horse;                   // под кнопкой топлива такая же маленькая с ключом
  if(mini){ btn.classList.add('mini'); btn.setAttribute('aria-label', tx.repair); btn.firstChild.innerHTML = WRENCH; } else btn.firstChild.textContent = o.horse ? tx.feed : tx.eat;
  btn.lastChild.textContent = need ? priceTag(cost, mini) : mini ? tx.fixed : tx.fed;
  setOff(!need || saveData.wallet<.01);
}

function openPick(k){ if(k==='garage') rentNote(''); looking = trying = null; monstr = false; if(k==='courier' && gearTab) openGearTab(''); if(k==='garage' && tuneTab) openTuneTab(''); delete gid(k+'Screen').querySelector('.stage-box').dataset.art; renderPick(k); showScreen(k+'Screen','flex','fwd'); }
function renderCouriers(){
  const tx = pickTx();
  gid('openCourierBtn').textContent = '🧢 '+tx.courier; gid('openGarageBtn').textContent = '🔧 '+tx.garage;
}
rideSheet();
for(const k in PICKS){
  gid('open'+k[0].toUpperCase()+k.slice(1)+'Btn').onclick = () => openPick(k);
  gid(k+'BackBtn').onclick = () => k==='garage' && tuneTab ? openTuneTab('') : goHome();
  gid(k+'FixBtn').onclick = () => k==='courier' && gearTab ? buyGear() : k==='garage' && tuneTab ? buyTune() : looking ? buy(k, looking) : k==='courier' && monstr ? drinkMonstr() : fix(k);
}
{
  const btn = gid('courierFixBtn'); let timer = 0, held = false;
  const stop = () => clearTimeout(timer);
  btn.addEventListener('pointerdown', () => {
    held = false; stop(); if(looking || gearTab) return;
    timer = setTimeout(() => { held = true; monstr = !monstr; vibrate(40,.5); renderPick('courier'); }, 500);
  });
  ['pointerup','pointerleave','pointercancel'].forEach(n => btn.addEventListener(n, stop));
  btn.addEventListener('click', e => { if(held && e.detail){ held = false; e.stopImmediatePropagation(); } }, true);      // отпускание после долгого нажатия ничего не покупает
  btn.addEventListener('contextmenu', e => e.preventDefault());
}
