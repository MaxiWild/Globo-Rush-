"use strict";
// Износ, топливо и заряд, здоровье и характеристики пары курьер + транспорт

/* Износ, заряд и здоровье. До 70% всё работает в полную силу, ниже характеристики плавно падают */
const FIT = 70, KM = 2500, CHARGE_MS = 18000, FOOD_PRICE = .5, CHARGE_GEMS = 5;     // KM = пикселей в километре, CHARGE_MS = 1% заряда в гараже, полный за 30 минут; CHARGE_GEMS = зарядить сразу
const clamp100 = v => Math.max(0, Math.min(100, v));
const fitness = v => Math.min(1, v/FIT);
const wearOf = id => saveData.wear[id] ??= { c:100, e:100, t:0 };
const healthOf = id => saveData.health[id] ??= 100;
// e = заряд батареи или топливо в баке, %. Батарея в гараже заряжается сама, бак нужно заправлять
const spanOf = v => v.range || v.tank || 0;                // км на полном заряде или баке, у коня 0
const chargeOf = id => { const w = wearOf(id); return !VEHICLES[id].range || inGame && id===ride().v ? w.e : clamp100(w.e + Math.max(0, Date.now()-w.t)/CHARGE_MS); };
const MONSTR_PRICE = 3, energyOf = id => saveData.energy[id] || 0;                   // Monstr: здоровье 100% и ещё столько же сверху
function hurt(v){ v *= shiftTune('wear'); if(!live()) v *= (rider().tire || 1)*gearK(ride().r, 'tire'); const r = ride().r, e = energyOf(r), used = Math.min(e, v); if(used) saveData.energy[r] = e-used; saveData.health[r] = clamp100(healthOf(r)-v+used); }
const wearK = () => live() ? 1 : (rider().wear || 1)*gearK(ride().r, 'wear')*partK('s', -.05);      // Mahmud и шлем Orbital берегут транспорт
function damage(v){ const w = wearOf(ride().v); w.c = clamp100(w.c - v*vehicle().wear*wearK()*shiftTune('wear')); }
// Характеристики пары «курьер + транспорт» с учётом состояния. В смене пересчитываются 15 раз в секунду
function rideStats(){
  if(live()) return online.stats();
  const r = rider(), v = vehicle(), id = ride(), k = fitness(wearOf(id.v).c), h = fitness(healthOf(id.r)), flat = spanOf(v) && chargeOf(id.v)<=0;
  return {
    capacity: v.cap, jump: v.jump,
    speed: v.speed*partK('e', .03)*(.7+.3*k)*(flat ? .6 : 1), accel: v.accel*(.55+.45*k)*(flat ? .6 : 1)*gearK(id.r,'accel')*partK('e', .03), brake: v.brake*(.6+.4*k)*gearK(id.r,'brake')*partK('b', .03), turn: v.turn || 1,
    push: v.push*(1+(r.push-1)*h)*gearK(id.r,'push')*partK('s', -.05), pay: 1+(r.pay-1)*h+gearPlus(id.r,'pay'), patience: (1+(r.patience-1)*h)*gearK(id.r,'patience'), boost: (1+(r.boost-1)*h)*gearK(id.r,'boost'),
    miss: (1-h)*.6                                       // шанс уставшего курьера не взять или не отдать заказ с первого раза
  };
}
let RS = null, inGame = false;
const hardy = () => !live() && !!rider().hardy;             // Alex едет в дождь, ветер, снег и лёд как в ясный день
const rainK = () => hardy() ? 1 : live() ? RAIN_SPEED_FACTOR : Math.min(1, RAIN_SPEED_FACTOR+gearPlus(ride().r,'rain')+.02*partOf(ride().v, 't'));      // перчатки Glacier: дождь тормозит вдвое меньше
const courier = () => RS ||= rideStats();
const patience = () => PATIENCE*courier().patience*shiftTune('patience');
