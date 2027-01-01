"use strict";
// Экран «Курьер»: вкладки «Шлем», «Сумка» и «Перчатки»

const GEAR_TX = {
  ru:{ title:'Экипировка', who:'Курьер', h:'Шлем', b:'Сумка', g:'Перчатки', ownHands:'Свои руки', ownHandsNote:'Без купленных перчаток и без бонуса', brake:['Цепкие','тормоза сильнее на 5%'], accel:['Хваткие','разгон быстрее на 5%'], rain:['Непромокаемые','дождь тормозит вдвое слабее'], own:'Свой', ownName:'Свой стиль', ownNote:'Курьер едет в своём, без бонуса', only:'Только для скутеров: не для Beer и электротранспорта', std:'Стандарт', stdNote:'Обычная сумка, без бонуса', on:'Надето', push:['Защита','толчки соперника слабее на 10%'], tire:['Лёгкий','силы уходят на 10% медленнее'], luck:['Удача','шанс чаевых выше на 5%'], wear:['Прочность','скутер изнашивается на 10% медленнее'], pay:['Чаевые','+2% к оплате'], patience:['Термосумка','клиенты ждут на 5% дольше'], boost:['Обтекаемая','ускорение на 10% дольше'] },
  uk:{ title:'Екіпірування', who:'Кур’єр', h:'Шолом', b:'Сумка', g:'Рукавички', ownHands:'Свої руки', ownHandsNote:'Без куплених рукавичок і без бонусу', brake:['Чіпкі','гальма сильніші на 5%'], accel:['Хваткі','розгін швидший на 5%'], rain:['Непромокальні','дощ гальмує вдвічі слабше'], own:'Свій', ownName:'Свій стиль', ownNote:'Кур’єр їде у своєму, без бонусу', only:'Лише для скутерів: не для Beer та електротранспорту', std:'Стандарт', stdNote:'Звичайна сумка, без бонусу', on:'Вдягнено', push:['Захист','поштовхи суперника слабші на 10%'], tire:['Легкий','сили витрачаються на 10% повільніше'], luck:['Удача','шанс чайових вищий на 5%'], wear:['Міцність','скутер зношується на 10% повільніше'], pay:['Чайові','+2% до оплати'], patience:['Термосумка','клієнти чекають на 5% довше'], boost:['Обтічна','прискорення на 10% довше'] },
  pl:{ title:'Wyposażenie', who:'Kurier', h:'Kask', b:'Torba', g:'Rękawice', ownHands:'Własne dłonie', ownHandsNote:'Bez kupionych rękawic i bez bonusu', brake:['Przyczepne','hamulce mocniejsze o 5%'], accel:['Pewny chwyt','zryw szybszy o 5%'], rain:['Nieprzemakalne','deszcz spowalnia o połowę mniej'], own:'Własny', ownName:'Własny styl', ownNote:'Kurier jedzie po swojemu, bez bonusu', only:'Tylko na skutery: nie na Beer ani pojazdy elektryczne', std:'Standard', stdNote:'Zwykła torba, bez bonusu', on:'Założone', push:['Ochrona','pchnięcia rywala słabsze o 10%'], tire:['Lekki','siły ubywają o 10% wolniej'], luck:['Szczęście','szansa na napiwek większa o 5%'], wear:['Trwałość','skuter zużywa się o 10% wolniej'], pay:['Napiwki','+2% do wypłaty'], patience:['Termotorba','klienci czekają o 5% dłużej'], boost:['Opływowa','przyspieszenie trwa o 10% dłużej'] },
  en:{ title:'Gear', who:'Courier', h:'Helmet', b:'Bag', g:'Gloves', ownHands:'Bare hands', ownHandsNote:'No bought gloves, no bonus', brake:['Grippy','brakes are 5% stronger'], accel:['Firm grip','acceleration is 5% quicker'], rain:['Waterproof','rain slows you half as much'], own:'Own', ownName:'Own style', ownNote:'The courier rides in their own look, no bonus', only:'Scooters only: not for Beer or electric rides', std:'Standard', stdNote:'A regular bag, no bonus', on:'Equipped', push:['Protection','rival pushes are 10% weaker'], tire:['Lightweight','energy drains 10% slower'], luck:['Luck','tip chance is 5% higher'], wear:['Durability','the scooter wears out 10% slower'], pay:['Tips','+2% pay'], patience:['Thermal bag','customers wait 5% longer'], boost:['Streamlined','boost lasts 10% longer'] }
};
const gearTx = () => GEAR_TX[saveData.settings.lang] || GEAR_TX.en;
let gearTab = '', trying = null;                            // gearTab: '' курьеры, 'h' шлемы, 'b' сумки, 'g' перчатки. trying = товар, который ещё не куплен
const gearThumb = o => `background-image:url(${IMG}gear/gear.webp);background-size:400% 400%;background-position:${o.col*100/3}% ${{ h:0, b:200/3, g:100 }[o.kind]}%`;
const gearIds = kind => [...(kind==='b' ? [] : ['']), ...Object.keys(GEAR).filter(id => GEAR[id].kind===kind)];
const wornNow = r => { const g = gearOf(r); return trying ? { ...g, [gearTab]:trying } : g; };
function openGearTab(tab){
  gearTab = tab; trying = looking = null; monstr = false;
  const el = gid('courierScreen'), row = el.querySelector('.pick-row'); row.replaceChildren(); delete row.dataset.at; el.querySelector('.spec-bars').replaceChildren();
  renderPick('courier'); fitRow('courier', true);
}
function fillTabs(){
  const box = gid('gearTabs'), tx = gearTx(), r = ride().r, g = gearOf(r);
  if(!box.children.length) for(const tab of ['', 'h', 'b', 'g']){
    const b = document.createElement('button'); b.className = 'mode-card'; b.innerHTML = '<i class="thumb"></i><div class="mode-title"></div>'; b.onclick = () => { if(gearTab!==tab){ vibrate(20,.3); openGearTab(tab); } }; box.append(b);
  }
  const pics = [thumbStyle(RIDERS[r]), gearThumb(g.h ? GEAR[g.h] : GEAR.g_neon), gearThumb(GEAR[g.b]), gearThumb(GEAR[g.g || 'g_hornet'])], names = [tx.who, tx.h, tx.b, tx.g];
  [...box.children].forEach((b, i) => { const on = ['', 'h', 'b', 'g'][i]===gearTab; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); b.firstChild.style = pics[i]; b.lastChild.textContent = names[i]; });
}
function fillGear(){
  const tx = gearTx(), r = ride().r, worn = gearOf(r)[gearTab], id = trying ?? worn, o = GEAR[id], locked = !hasGear(id, r);
  const el = gid('courierScreen'), row = el.querySelector('.pick-row');
  gid('courierTitle').textContent = tx.title; gid('courierBackBtn').textContent = pickTx().back;
  if(!row.children.length) for(const n of gearIds(gearTab)){
    const it = GEAR[n], b = document.createElement('button'); b.className = 'mode-card gear-card'; b.dataset.id = n;
    b.innerHTML = `<i class="thumb" style="${it ? gearThumb(it) : thumbStyle(RIDERS[r])}"></i><div class="mode-title">${it ? it.short : tx.own}</div>${it && costOf(it).n ? `<span class="price${it.zl ? ' zl' : ''}${unlocked(it) ? '' : ' rank'}">${unlocked(it) ? costOf(it).txt : rankLabel(it.rank)}</span>` : ''}`; b.setAttribute('aria-label', it ? it.name : tx.ownName);
    b.onclick = () => { if(hasGear(n, r)){ trying = null; wear(r, n, gearTab); } else trying = n; vibrate(20,.3); delete row.dataset.at; renderPick('courier'); };
    row.append(b);
  }
  [...row.children].forEach(b => { b.classList.toggle('locked', !hasGear(b.dataset.id, r)); b.classList.toggle('selected', b.dataset.id===id); b.setAttribute('aria-pressed', b.dataset.id===id); });
  const perks = o && id!==ownBag(r) ? ['push','tire','luck','wear','pay','patience','boost','accel','brake','rain'].filter(k => o[k]).map(k => tx[k]) : [];
  const [a, b] = perks.length ? [0, 1].map(i => perks.map(p => p[i]).join(i ? ', ' : ' + ')) : [o ? tx.std : '', o ? tx.stdNote : gearTab==='g' ? tx.ownHandsNote : tx.ownNote];
  el.querySelector('.spec-name').textContent = o ? o.name : gearTab==='g' ? tx.ownHands : tx.ownName;
  const note = el.querySelector('.spec-note'); note.innerHTML = '<b class="perk"></b><span></span>'; note.firstChild.textContent = a; note.lastChild.textContent = b[0].toUpperCase()+b.slice(1);
  el.querySelector('.spec-extra').textContent = o?.kind==='h' ? tx.only : '';
  drawStage('courier', el.querySelector('.stage-box'), RIDERS[r]); if(!locked) rideSheet();
  const btn = gid('courierFixBtn'); btn.classList.remove('off','monstr','hold'); btn.removeAttribute('aria-disabled'); btn.classList.toggle('buy', locked);
  if(!locked){ btn.firstChild.textContent = '✓ '+tx.on; btn.lastChild.textContent = ''; btn.disabled = true; return; }
  const cost = costOf(o), short = cost.have<cost.n;
  if(!unlocked(o)){ btn.firstChild.textContent = '🔒 '+rankLabel(o.rank); btn.lastChild.textContent = cost.txt; btn.disabled = true; return; }
  btn.firstChild.textContent = '🔓 '+pickTx().buy; btn.lastChild.textContent = `${short ? cost.have+' / ' : ''}${cost.txt}`; btn.disabled = short;
}
function buyGear(){
  const id = trying, o = GEAR[id], cost = o && costOf(o); if(!o || owns(id) || !unlocked(o) || cost.have<cost.n) return;
  ask(fill(pickTx().askBuy, { x:o.name, n:cost.txt }), pickTx().buy, () => { pay(id); trying = null; wear(ride().r, id, o.kind); renderPick('courier'); updatePurse(true); });
}
