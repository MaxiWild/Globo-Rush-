"use strict";
// Гараж: вкладки тюнинга «Цвет», «Диски», «Неон» и «Детали»

const TUNE_TX = {
  ru:{ title:'Тюнинг', tabs:['Цвет','Диски','Неон','Детали'], own:'Свой', off:'Нет', ownName:['Заводской цвет','Заводские диски','Без неона'], ownNote:'Как с завода. Купленное можно вернуть в любой момент', what:['Цвет кузова','Цвет дисков','Подсветка'], note:['Остаётся на этом транспорте навсегда','Остаются на этом транспорте навсегда','Светит под колёсами в гараже и на дороге'], on:'Стоит', up:'🔧 Улучшить', max:'Максимум', of:(a,b) => `${a} из ${b}`, online:'В онлайне не действует',
    c:{ r:'Красный', b:'Синий', l:'Лайм', o:'Оранжевый', p:'Фиолетовый', k:'Графит' }, r:{ g:'Золото', r:'Красные', c:'Голубые', l:'Лайм', w:'Белые' }, n:{ c:'Голубой', r:'Красный', l:'Зелёный', g:'Янтарный', p:'Фиолетовый' },
    parts:{ e:['Двигатель','Скорость и разгон'], b:['Тормоза','Тормозной путь короче'], t:['Шины','Дождь тормозит слабее'], s:['Защита','Толчки и износ слабее'] }, motor:'Мотор' },
  uk:{ title:'Тюнінг', tabs:['Колір','Диски','Неон','Деталі'], own:'Свій', off:'Немає', ownName:['Заводський колір','Заводські диски','Без неону'], ownNote:'Як із заводу. Куплене можна повернути будь-коли', what:['Колір кузова','Колір дисків','Підсвітка'], note:['Залишається на цьому транспорті назавжди','Залишаються на цьому транспорті назавжди','Світить під колесами в гаражі та на дорозі'], on:'Стоїть', up:'🔧 Покращити', max:'Максимум', of:(a,b) => `${a} з ${b}`, online:'В онлайні не діє',
    c:{ r:'Червоний', b:'Синій', l:'Лайм', o:'Помаранчевий', p:'Фіолетовий', k:'Графіт' }, r:{ g:'Золото', r:'Червоні', c:'Блакитні', l:'Лайм', w:'Білі' }, n:{ c:'Блакитний', r:'Червоний', l:'Зелений', g:'Бурштиновий', p:'Фіолетовий' },
    parts:{ e:['Двигун','Швидкість і розгін'], b:['Гальма','Гальмівний шлях коротший'], t:['Шини','Дощ гальмує слабше'], s:['Захист','Поштовхи і знос слабші'] }, motor:'Мотор' },
  pl:{ title:'Tuning', tabs:['Kolor','Felgi','Neon','Części'], own:'Własny', off:'Brak', ownName:['Kolor fabryczny','Felgi fabryczne','Bez neonu'], ownNote:'Jak z fabryki. Do kupionego można wrócić w każdej chwili', what:['Kolor nadwozia','Kolor felg','Podświetlenie'], note:['Zostaje na tym pojeździe na zawsze','Zostają na tym pojeździe na zawsze','Świeci pod kołami w garażu i na drodze'], on:'Założone', up:'🔧 Ulepsz', max:'Maksimum', of:(a,b) => `${a} z ${b}`, online:'Nie działa online',
    c:{ r:'Czerwony', b:'Niebieski', l:'Limonka', o:'Pomarańczowy', p:'Fioletowy', k:'Grafit' }, r:{ g:'Złote', r:'Czerwone', c:'Błękitne', l:'Limonka', w:'Białe' }, n:{ c:'Błękitny', r:'Czerwony', l:'Zielony', g:'Bursztynowy', p:'Fioletowy' },
    parts:{ e:['Silnik','Prędkość i zryw'], b:['Hamulce','Krótsza droga hamowania'], t:['Opony','Deszcz spowalnia słabiej'], s:['Ochrona','Słabsze pchnięcia i zużycie'] }, motor:'Silnik' },
  en:{ title:'Tuning', tabs:['Color','Rims','Neon','Parts'], own:'Stock', off:'None', ownName:['Factory color','Factory rims','No neon'], ownNote:'Straight from the factory. Switch back to what you bought any time', what:['Body color','Rim color','Underglow'], note:['Stays on this ride for good','Stay on this ride for good','Glows under the wheels in the garage and on the road'], on:'Fitted', up:'🔧 Upgrade', max:'Maxed out', of:(a,b) => `${a} of ${b}`, online:'Not used online',
    c:{ r:'Red', b:'Blue', l:'Lime', o:'Orange', p:'Purple', k:'Graphite' }, r:{ g:'Gold', r:'Red', c:'Cyan', l:'Lime', w:'White' }, n:{ c:'Cyan', r:'Red', l:'Green', g:'Amber', p:'Purple' },
    parts:{ e:['Engine','Speed and acceleration'], b:['Brakes','Shorter stopping distance'], t:['Tyres','Rain slows you less'], s:['Guard','Weaker pushes and wear'] }, motor:'Motor' }
};
const tuneTx = () => TUNE_TX[saveData.settings.lang] || TUNE_TX.en;
const TUNE_TABS = ['c','r','n','p'], PART_STEP = { e:3, b:3, t:20, s:5 };
const TUNE_PIC = { e:0, m:1, b:2, t:3, s:4, c:5, r:6, n:7, p:8 }, tunePic = k => `background-image:url(${IMG}tuning/parts.webp);background-size:900% 100%;background-position:${TUNE_PIC[k]*12.5}% 0`;
let tuneTab = '', tuneTry = null, tunePart = 'e';           // tuneTab: '' список транспорта. tuneTry = цвет, который ещё не куплен
const tuneNow = v => { const l = lookOf(v); return tuneTry && v===saveData.settings.vehicle ? { ...l, [tuneTab]:tuneTry } : l; };
function openTuneTab(tab){
  tuneTab = tab; tuneTry = looking = null;
  const el = gid('garageScreen'), row = el.querySelector('.pick-row'); row.replaceChildren(); delete row.dataset.at; el.querySelector('.spec-bars').replaceChildren(); el.classList.toggle('tuning', !!tab);
  renderPick('garage'); fitRow('garage', true);
}
function fillTuneTabs(){
  const box = gid('tuneTabs'), btn = gid('tuneBtn'), tx = tuneTx(), id = looking || saveData.settings.vehicle;
  btn.hidden = !!tuneTab || !canTune(id) || !owns(id) || rented(id); btn.lastChild.textContent = tx.title; box.hidden = !tuneTab;
  if(!box.children.length) for(const tab of TUNE_TABS){
    const b = document.createElement('button'); b.className = 'mode-card'; b.innerHTML = `<i class="thumb" style="${tunePic(tab)}"></i><div class="mode-title"></div>`; b.onclick = () => { if(tuneTab!==tab){ vibrate(20,.3); openTuneTab(tab); } }; box.append(b);
  }
  [...box.children].forEach((b, i) => { const on = TUNE_TABS[i]===tuneTab; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); b.lastChild.textContent = tx.tabs[i]; });
}
const partName = (v, k) => k==='e' && VEHICLES[v].range ? tuneTx().motor : tuneTx().parts[k][0];
function fillTune(){
  const tx = tuneTx(), v = saveData.settings.vehicle, parts = tuneTab==='p', el = gid('garageScreen'), row = el.querySelector('.pick-row'), kind = TUNING[tuneTab], n = TUNE_TABS.indexOf(tuneTab);
  gid('garageTitle').textContent = tx.title; gid('garageBackBtn').textContent = pickTx().back; gid('chargeBtn').hidden = gid('rentBtn').hidden = true; el.querySelector('.fix-pair').classList.add('one');
  if(!row.children.length) for(const key of parts ? PARTS : ['', ...Object.keys(kind.list)]){
    const b = document.createElement('button'); b.className = 'mode-card gear-card'; b.dataset.id = key;
    if(parts) b.innerHTML = `<i class="thumb" style="${tunePic(key==='e' && VEHICLES[v].range ? 'm' : key)}"></i><div class="mode-title">${partName(v, key)}</div><div class="pips"><b></b><b></b><b></b></div>`;
    else b.innerHTML = key ? `<i class="swatch${tuneTab==='n' ? ' neon' : ''}" style="--c:${kind.list[key]}"></i><div class="mode-title">${tx[tuneTab][key]}</div><span class="price zl">${costOf(kind).txt}</span>` : `<i class="thumb" style="${thumbStyle(VEHICLES[v])}"></i><div class="mode-title">${tuneTab==='n' ? tx.off : tx.own}</div>`;
    b.setAttribute('aria-label', parts ? partName(v, key) : key ? tx[tuneTab][key] : tx.ownName[n]);
    b.onclick = () => { if(parts) tunePart = key; else if(lookOwned(v, tuneTab, key)){ tuneTry = null; setLook(v, tuneTab, key); } else tuneTry = key; vibrate(20,.3); delete row.dataset.at; renderPick('garage'); };
    row.append(b);
  }
  const id = parts ? tunePart : tuneTry ?? lookOf(v)[tuneTab], locked = !parts && !lookOwned(v, tuneTab, id);
  [...row.children].forEach(b => { const key = b.dataset.id; b.classList.toggle('selected', key===id); b.setAttribute('aria-pressed', key===id); b.classList.toggle('locked', !parts && !lookOwned(v, tuneTab, key)); if(parts) b.querySelectorAll('.pips b').forEach((p, i) => p.classList.toggle('on', i<partOf(v, key))); });
  const note = el.querySelector('.spec-note'), name = el.querySelector('.spec-name'), bars = el.querySelector('.spec-bars'), ex = el.querySelector('.spec-extra'), btn = gid('garageFixBtn');
  note.innerHTML = '<b class="perk"></b><span></span>'; ex.textContent = ''; ex.classList.remove('warn'); bars.replaceChildren(); btn.classList.remove('off','monstr','hold');
  drawStage('garage', el.querySelector('.stage-box'), VEHICLES[v]);
  const buyBtn = (text, zl) => { const cost = costOf({ zl }), short = cost.have<cost.n; btn.classList.add('buy'); btn.firstChild.textContent = text; btn.lastChild.textContent = `${short ? cost.have+' / ' : ''}${cost.txt}`; btn.disabled = short; };
  const done = text => { btn.classList.remove('buy'); btn.firstChild.textContent = '✓ '+text; btn.lastChild.textContent = ''; btn.disabled = true; };
  if(!parts){
    name.textContent = id ? tx[tuneTab][id] : tx.ownName[n]; note.firstChild.textContent = id ? tx.what[n] : VEHICLES[v].name; note.lastChild.textContent = id ? tx.note[n] : tx.ownNote;
    if(!locked) rideSheet();
    return locked ? buyBtn('🔓 '+pickTx().buy, kind.zl) : done(tx.on);
  }
  const lv = partOf(v, id), full = lv>=3, what = tx.parts[id][1], at = k => PART_STEP[id]*k+'%';
  name.innerHTML = ''; name.append(partName(v, id), Object.assign(document.createElement('small'), { textContent:' '+tx.of(lv, 3) }));
  note.firstChild.textContent = what; note.lastChild.textContent = `${at(lv)}${full ? '' : ' → '+at(lv+1)}. ${tx.online}`;
  const S = statsWith('vehicle', v), T = (() => { const was = saveData.tune[v]; if(!full) addPart(v, id); const s = statsWith('vehicle', v); if(was) saveData.tune[v] = was; else delete saveData.tune[v]; RS = null; return s; })();      // что будет после улучшения
  for(const [i, key, top] of id==='e' ? [[1,'speed',1.42],[2,'accel',1.95]] : id==='b' ? [[3,'brake',1.47]] : []){
    const r = document.createElement('div'); r.className = 'bar'; r.innerHTML = '<span></span><i class="grow"><b class="next"></b><b></b></i>'; r.firstChild.textContent = pickTx().bars[i];
    const [next, now] = r.querySelectorAll('b'); setBar(next, Math.min(100, T[key]/top*100)); setBar(now, Math.min(100, S[key]/top*100)); bars.append(r);
  }
  full ? done(tx.max) : buyBtn(tx.up, PART_ZL[lv]);
}
function buyTune(){
  const v = saveData.settings.vehicle, tx = tuneTx(), part = tuneTab==='p', key = part ? tunePart : tuneTry, lv = partOf(v, tunePart);
  if(part ? lv>=3 : !key || lookOwned(v, tuneTab, key)) return;
  const zl = part ? PART_ZL[lv] : TUNING[tuneTab].zl, cost = costOf({ zl }), kind = tuneTab; if(cost.have<cost.n) return;
  const x = part ? `${partName(v, key)} ${tx.of(lv+1, 3)}` : `${tx.tabs[TUNE_TABS.indexOf(kind)]}: ${tx[kind][key]}`;
  ask(fill(pickTx().askBuy, { x, n:cost.txt }), part ? tx.up : pickTx().buy, () => {
    if(saveData.wallet<cost.n) return;
    addMoney(-cost.n); track('spend', cost.n); part ? addPart(v, key) : addLook(v, kind, key); tuneTry = null; persistSave(); vibrate(60,.5);
    [784,988,1175,1568].forEach((f,i) => setTimeout(() => tone(f,.16,'triangle',.13), i*90)); renderPick('garage'); updatePurse(true);
  });
}
gid('tuneBtn').querySelector('i').style = tunePic('p');
gid('tuneBtn').onclick = () => { vibrate(20,.3); openTuneTab('c'); };
