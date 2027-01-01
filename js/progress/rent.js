"use strict";
// Аренда: один транспорт можно сдать, плата приходит каждый день в DAILY_HOUR и ждёт игрока в гараже

const RENT_MIN = 3, RENT_DAYS = 7;                         // сколько транспорта нужно для аренды; за сколько дней копится плата, если не заходить
const RENT_TX = {
  ru:{ give:'В аренду', take:'Получить {z}', back:'Вернуть', out:'В аренде', rate:'{z} в день', min:'Аренда откроется, когда у тебя будет 3 транспорта', busy:'{x} уже в аренде. Сдать можно только один', gone:'{x} в аренде: до {z} каждый день в 16:00', home:'{x} снова в гараже', paid:'{x}: аренда принесла {z}' },
  uk:{ give:'В оренду', take:'Отримати {z}', back:'Повернути', out:'В оренді', rate:'{z} на день', min:'Оренда відкриється, коли матимеш 3 транспорти', busy:'{x} уже в оренді. Здати можна лише один', gone:'{x} в оренді: до {z} щодня о 16:00', home:'{x} знову в гаражі', paid:'{x}: оренда принесла {z}' },
  pl:{ give:'Wynajmij', take:'Odbierz {z}', back:'Zwróć', out:'Wynajęty', rate:'{z} dziennie', min:'Wynajem ruszy, gdy będziesz mieć 3 pojazdy', busy:'{x} jest już wynajęty. Można wynająć tylko jeden', gone:'{x} wynajęty: do {z} codziennie o 16:00', home:'{x} wrócił do garażu', paid:'{x}: wynajem przyniósł {z}' },
  en:{ give:'Rent out', take:'Collect {z}', back:'Return', out:'Rented out', rate:'{z} a day', min:'Renting opens once you have 3 rides', busy:'{x} is already rented out. Only one at a time', gone:'{x} rented out: up to {z} every day at 16:00', home:'{x} is back in the garage', paid:'{x}: rent brought {z}' }
};
const rentTx = () => RENT_TX[saveData.settings.lang] || RENT_TX.en;
const rentDay = id => gain(VEHICLES[id].rent), rentPay = id => `${rentDay(id)} ${CUR}`;
const rentable = () => Object.keys(VEHICLES).filter(id => VEHICLES[id].rent && bought(id));
// Начисляет плату за каждые прошедшие 16:00. За неполные сутки меньше: сдать в 15:59 и тут же вернуть не выгодно
function accrueRent(now=Date.now()){
  const r = saveData.rent; if(!r) return false;
  if(!VEHICLES[r.id]?.rent){ saveData.rent = null; return false; }
  if(r.t>now) r.t = now;                                   // часы телефона перевели назад
  const full = rentDay(r.id), at = new Date(r.t), was = r.due; at.setHours(DAILY_HOUR, 0, 0, 0); if(at<=r.t) at.setDate(at.getDate()+1);
  for(;at<=now;at.setDate(at.getDate()+1)){ r.due = Math.min(full*RENT_DAYS, r.due+Math.round(full*Math.min(1, (at-r.t)/828e5))); r.t = +at; }      // 23 часа уже полные сутки: так бывает при переводе часов
  return r.due>was;
}
