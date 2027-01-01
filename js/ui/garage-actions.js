"use strict";
// Покупки в гараже и «Курьере»: ремонт, еда, топливо, зарядка, Monstr, новый транспорт

let looking = null;                                     // запертый товар, который сейчас рассматривают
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
