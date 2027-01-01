"use strict";
// Экипировка курьера: шлемы, сумки и перчатки, цены, небольшие бонусы, что на ком надето

// h = шлем, b = сумка, g = перчатки (tint = цвет перчатки и манжеты). col = столбец в assets/images/gear/gear.webp, short = подпись на карточке.
// Цены ниже, чем у транспорта: бонус маленький, и вещь не должна надолго откладывать покупку скутера. rank = с какого ранга продаётся
// Бонусы намеренно маленькие: push = сила чужих толчков, tire = как быстро уходят силы, luck = прибавка к шансу чаевых, wear = износ скутера, pay = прибавка к оплате, patience = терпение клиентов, boost = длина ускорения, brake = тормоза, accel = разгон, rain = сколько скорости возвращают в дождь
const GEAR = {
  g_neon: { kind:'h', col:0, name:'Neon Arcade',  short:'Neon',    tire:.9, zl:1200, rank:10 },
  g_cyber:{ kind:'h', col:1, name:'Cyber Outlaw', short:'Cyber',   push:.9, gems:15, rank:8 },
  g_scrap:{ kind:'h', col:2, name:'Scavenger',    short:'Scrap',   tire:.9, luck:.05, zl:2500, rank:7 },
  g_mech: { kind:'h', col:3, name:'Orbital',      short:'Orbital', push:.9, wear:.9, gems:40, rank:1 },
  g_globo:{ kind:'b', col:0, bag:'globo', name:'Globo', short:'Globo' },
  g_balt: { kind:'b', col:1, bag:'balt',  name:'Balt',  short:'Balt', pay:.02, zl:800, rank:11 },
  g_walt: { kind:'b', col:2, bag:'walt',  name:'Walt',  short:'Walt', patience:1.05, zl:3000, rank:7 },
  g_sami: { kind:'b', col:3, bag:'sami',  name:'Sami',  short:'Sami', boost:1.1, gems:25, rank:5 },
  g_hornet: { kind:'g', col:0, tint:['#fac428','#2e2e34'], name:'Hornet',  short:'Hornet',  brake:1.05, zl:1000, rank:10 },
  g_viper:  { kind:'g', col:1, tint:['#48ac4e','#22543a'], name:'Viper',   short:'Viper',   accel:1.05, zl:2000, rank:8 },
  g_glacier:{ kind:'g', col:2, tint:['#34a0d0','#2c3e62'], name:'Glacier', short:'Glacier', rain:.05, zl:3500, rank:6 },
  g_redline:{ kind:'g', col:3, tint:['#4a4a52','#d62c28'], name:'Redline', short:'Redline', accel:1.05, brake:1.05, gems:30, rank:3 }
};
const ownBag = r => 'g_'+(RIDERS[r].bag || 'globo');      // с этой сумкой курьер нарисован, она у него сразу
const hasGear = (id, r) => !id || id===ownBag(r) || owns(id);
// Что надето: { h, b, g }. Пустой g = без купленных перчаток. Пустой h = курьер как нарисован, в своём шлеме, кепке или без них
const gearMemo = {};                                      // shared, read-only
function gearOf(r){
  const g = saveData.gear[r];
  const h = g && GEAR[g.h]?.kind==='h' && hasGear(g.h, r) ? g.h : '';
  const b = g && GEAR[g.b]?.kind==='b' && hasGear(g.b, r) ? g.b : ownBag(r);
  const k = g && GEAR[g.g]?.kind==='g' && hasGear(g.g, r) ? g.g : '';
  const m = gearMemo[r];
  return m && m.h===h && m.b===b && m.g===k ? m : (gearMemo[r] = { h, b, g:k });
}
function wear(r, id, kind){ saveData.gear[r] = { ...gearOf(r), [kind]:id }; RS = null; persistSave(); }
// Купленный шлем только для скутеров: на Beer и электротранспорте курьер едет, как нарисован, и бонуса шлема нет
const helmetFits = v => !VEHICLES[v].range && !VEHICLES[v].horse;
// Бонус надетого, 0 = нет. Своя сумка бонуса не даёт: у EVG терпение клиентов уже в его числах
const gearPlus = (r, k) => { const g = gearOf(r); return (helmetFits(ride().v) && GEAR[g.h]?.[k]) || (g.b!==ownBag(r) && GEAR[g.b][k]) || GEAR[g.g]?.[k] || 0; };
const gearK = (r, k) => gearPlus(r, k) || 1;
// Соперник в онлайне видит экипировку: она едет в поле maps карточки игрока, чтобы не менять правила сервера. Старые версии лишнее слово пропускают
const gearTag = r => { const g = gearOf(r); return `gear:${g.h.slice(2)}:${g.b.slice(2)}:${g.g.slice(2)}`; };
function gearFrom(c, r){
  const [, h, b, k] = String(c?.maps || '').split(',').find(s => s.startsWith('gear:'))?.split(':') || [];
  return { h:GEAR['g_'+h]?.kind==='h' ? 'g_'+h : '', b:GEAR['g_'+b]?.kind==='b' ? 'g_'+b : ownBag(r), g:GEAR['g_'+k]?.kind==='g' ? 'g_'+k : '' };
}
