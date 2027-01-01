"use strict";
// Заказы: появление, взятие, доставка

function recalcPendingCount(){ let n=0; for(const s of shopsRT) n+=s.pending.length; totalPendingCount=n; }
function recalcTargetedCustomers(){ targetedCustomers.clear(); for(const o of orders) if(o.target) targetedCustomers.add(o.target); }
function recalcCustomerOrdersMap(){
  customerOrdersMap.clear();
  for(const o of orders){ if(!o.target) continue; let a = customerOrdersMap.get(o.target); if(!a){ a=[]; customerOrdersMap.set(o.target,a); } a.push(o); }
}

// Чем больше багажник, тем чаще приходят заказы: иначе дорогой транспорт ждёт работу и не окупается
const orderGap = () => Math.min(currentMode.rival || live() ? 5 : 8, 16/courier().capacity)*shiftTune('gap');
function spawnOrder(){
  if(live()){ online.sync(); return false; }                // заказы общие с соперником, список на сервере
  if(totalPendingCount + orders.length + enemy.carried.length >= courier().capacity+(currentMode.rival?5:2)) return false;
  const cand = shopsRT.filter(s => s.pending.length < 2); if(!cand.length) return false;
  cand[(Math.random()*cand.length)|0].pending.push({ born:shiftT, color:ORDER_COLORS[(Math.random()*ORDER_COLORS.length)|0] });
  totalPendingCount++; return true;
}
function pickCustomerForShop(sx){
  const far = c => Math.abs(c.x-sx), free = customers.filter(c => !targetedCustomers.has(c)), pool = free.filter(c => far(c)>=600 && far(c)<=2700);
  if(pool.length) return pool[(Math.random()*pool.length)|0];
  free.sort((a,b) => far(a)-far(b));                        // подходящие заняты: ближайший из дальних, иначе самый дальний из близких
  return free.find(c => far(c)>=600) || free.at(-1) || null;
}

// Уставший курьер может промахнуться: тогда надо отъехать и вернуться. С каждой попыткой шанс промаха вдвое меньше
const RETRY_DIST = 240;
function fumbled(o, x, y, msg){
  if(o.miss) return true;
  if(Math.random() >= courier().miss*.5**(o.tries||0)){ o.tries = 0; return false; }
  o.miss = true; o.tries = (o.tries||0)+1; tone(220,.2,'triangle',.14,-90); vibrate(40,.3);
  popups.push({ x, y:y-145, txt:pickTx()[msg], t:2, c:'#ffb02e' });
  return true;
}
function updateOrders(dt){
  for(const s of shopsRT) if(s.miss && Math.abs(P.x-s.x)>RETRY_DIST) s.miss = false;
  for(const o of orders) if(o.miss && Math.abs(P.x-o.target.x)>RETRY_DIST) o.miss = false;
  for(const s of shopsRT){
    if(Math.abs(P.x-s.x)<62 && Math.abs(P.y-GROUND_Y)<42 && orders.length<courier().capacity && s.pending.length){
      if(fumbled(s, s.x, GROUND_Y, 'missTake')) continue;
      if(live()){ online.take(s); continue; }
      const tg = pickCustomerForShop(s.x); if(!tg) continue;
      const o = s.pending.shift(); totalPendingCount--; o.target=tg; o.takenAt=shiftT; orders.push(o); if(orders.length>1) track('pair',1);
      recalcTargetedCustomers(); recalcCustomerOrdersMap(); orderTimer=orderGap(); sfx.pickup(); fly(s.x, GROUND_Y-46, toBag);
      popups.push({x:s.x, y:GROUND_Y-145, txt:`${pickTx().order} (${orders.length}/${courier().capacity})`, t:1.3, c:'#FFC107'});
    }
  }
  if(!live()) for(const s of shopsRT) for(let i=s.pending.length-1;i>=0;i--) if(shiftT-s.pending[i].born>=patience()){ s.pending.splice(i,1); totalPendingCount--; }
  if(!live() || online.timed() || delivered<currentMode.goalDeliveries) for(let i=orders.length-1;i>=0;i--){
    const o = orders[i], tg = o.target;
    if(Math.abs(P.x-tg.x)<62 && Math.abs(P.y-tg.y)<48){
      if(fumbled(o, tg.x, tg.y, 'missGive')) continue;
      // чаевые дают не все, шанс TIP_CHANCE. Они тают за половину терпения клиента: сразу 8 zł, через 45 секунд ничего
      const k = currentMode.payoutMult*courier().pay*shiftTune('pay'), tip = Math.random()>=TIP_CHANCE+(live() ? 0 : gearPlus(ride().r,'luck')) ? 0 : +(MAX_TIP_PLN*Math.max(0, 1-(shiftT-o.takenAt)/(patience()/2))*k).toFixed(2), pay = +(BASE_PAY_PLN*k+tip).toFixed(2);
      earningsPLN = +(earningsPLN + pay).toFixed(2); delivered++; hurt(.2);
      const id = ride();
      for(const m of ['deliver','m_'+curMap,'g_'+currentMode.id.split('_')[0],'r_'+id.r,'v_'+id.v]) track(m,1);
      track('row',++rowCount);
      if(rainActive) track('rain',1); if(shiftT-o.takenAt<12) track('fast',1); if(GROUND_Y-tg.y>50) track('high',1);
      popups.push({x:tg.x, y:tg.y-145, txt:`+${pay.toFixed(2)} ${CUR}`, t:1.6, c:'#7CFC90'});
      if(tip>=.01) popups.push({x:tg.x, y:tg.y-168, txt:`⚡ ${giftTx().tip} ${tip.toFixed(2)} ${CUR}`, t:1.6, c:'#ffd54f'});
      orders.splice(i,1); recalcTargetedCustomers(); recalcCustomerOrdersMap(); sfx.deliver(); fly(...toBag(), () => [tg.x, tg.y-44]);
      for(let n=0;n<9;n++) spawnParticle(tg.x, tg.y-60, n%3 ? '#7CFC90' : '#ffd54f', 190);
      if(live()){ online.delivered(delivered); if(!online.timed() && delivered>=currentMode.goalDeliveries) return; continue; }
      if(currentMode.goalDeliveries && delivered>=currentMode.goalDeliveries){ delivered=currentMode.goalDeliveries; finishShift(); return; }
    }
  }
  if(orders.length===0 && totalPendingCount===0){ if(!noOrdersSoundPlayed){ noOrdersTimer+=dt; if(noOrdersTimer>=3){ playMp3(noOrdersMp3); noOrdersSoundPlayed=true; } } }
  else { noOrdersTimer=0; noOrdersSoundPlayed=false; }
  orderTimer -= dt; if(orderTimer<=0) orderTimer = spawnOrder() ? orderGap() : 3;
}
