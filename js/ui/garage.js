"use strict";
// Гараж и «Курьер»

const PICKS = { garage:{list:VEHICLES,key:'vehicle'}, courier:{list:RIDERS,key:'courier'} };
// Картинки меню грузятся заранее и остаются в памяти, чтобы экраны открывались сразу. Список нигде не читается, но нужен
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
