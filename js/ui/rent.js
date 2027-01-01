"use strict";
// Кнопка аренды и оповещения в гараже: «В аренду» → «Получить» → «Вернуть»

let rentTimer = 0;
// Оповещение: пока плата ждёт, висит она; остальное показывается на несколько секунд
function rentNote(text){
  clearTimeout(rentTimer); const el = gid('rentNote'), r = saveData.rent, due = r?.due>0;
  el.textContent = text || (due ? '💰 '+fill(rentTx().paid, { x:VEHICLES[r.id].name, z:`${r.due} ${CUR}` }) : ''); el.hidden = !el.textContent; el.classList.toggle('due', !text && due);
  if(text) rentTimer = setTimeout(rentNote, 4000, '');
}
function rentDot(){ gid('openGarageBtn').classList.toggle('due', saveData.rent?.due>0); }
// Раз в несколько секунд и при входе в игру: не пришло ли 16:00
function rentTick(){
  if(accrueRent()){ persistSave(); if(curScreen==='garageScreen'){ rentNote(''); renderRent(); } }
  rentDot();
}
function renderRent(){
  if(tuneTab) return;
  const id = looking || saveData.settings.vehicle, btn = gid('rentBtn'), tx = rentTx(), r = saveData.rent;
  btn.hidden = !VEHICLES[id].rent || !bought(id); if(btn.hidden) return;
  const due = rented(id) && r.due>0;
  btn.textContent = due ? fill(tx.take, { z:`${r.due} ${CUR}` }) : rented(id) ? tx.back : tx.give;
  btn.classList.toggle('due', due); btn.classList.toggle('off', !rented(id) && (!!r || rentable().length<RENT_MIN));
}
function tapRent(){
  const id = looking || saveData.settings.vehicle, tx = rentTx(), x = VEHICLES[id].name; let text = '';
  rentTick(); vibrate(30,.3);
  const r = saveData.rent;
  if(rented(id) && r.due>0){
    addMoney(r.due); r.due = 0; [784,988,1319].forEach((f,i) => setTimeout(() => tone(f,.14,'triangle',.13), i*80));
  } else if(rented(id)){
    saveData.rent = null; looking = null; choose('vehicle', id); text = fill(tx.home, { x });
  } else if(r) text = fill(tx.busy, { x:VEHICLES[r.id].name });
  else if(rentable().length<RENT_MIN) text = tx.min;
  else {
    saveData.rent = { id, t:Date.now(), due:0 }; looking = id;      // карточка остаётся на экране, а ездить игрок будет на другом
    if(saveData.settings.vehicle===id) choose('vehicle', spare());
    text = fill(tx.gone, { x, z:rentPay(id) });
  }
  persistSave(); renderPick('garage'); rentNote(text); rentDot(); updatePurse(true);
}
gid('rentBtn').onclick = tapRent;
gid('rentNote').onclick = () => { if(saveData.rent?.due>0){ if(tuneTab) openTuneTab(''); looking = saveData.rent.id; renderPick('garage'); tapRent(); } };
document.addEventListener('visibilitychange', () => { if(!document.hidden) rentTick(); });
setInterval(rentTick, 30000);
rentTick();
