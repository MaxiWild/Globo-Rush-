"use strict";
// Экипировка курьера: шлемы и сумки, цены, небольшие бонусы, что на ком надето

// h = шлем, b = сумка. col = столбец в assets/images/gear/gear.webp, short = подпись на карточке.
// Бонусы намеренно маленькие: push = сила чужих толчков, tire = как быстро уходят силы, pay = прибавка к оплате, patience = терпение клиентов, boost = длина ускорения
const GEAR = {
  g_s1:{ kind:'h', col:0, name:'Sprint Red',    short:'Red',    push:.9, zl:4000 },
  g_s2:{ kind:'h', col:1, name:'Sprint Blue',   short:'Blue',   push:.9, zl:5000 },
  g_s3:{ kind:'h', col:2, name:'Sprint Neon',   short:'Neon',   push:.9, gems:25 },
  g_c1:{ kind:'h', col:3, name:'Cross Orange',  short:'Orange', tire:.9, zl:6000 },
  g_c2:{ kind:'h', col:4, name:'Cross Violet',  short:'Violet', tire:.9, zl:7000 },
  g_c3:{ kind:'h', col:5, name:'Cross Green',   short:'Green',  tire:.9, gems:35 },
  g_globo:{ kind:'b', col:0, bag:'globo', name:'Globo', short:'Globo' },
  g_balt: { kind:'b', col:1, bag:'balt',  name:'Balt',  short:'Balt', pay:.02, zl:4000 },
  g_walt: { kind:'b', col:2, bag:'walt',  name:'Walt',  short:'Walt', patience:1.05, zl:6000 },
  g_sami: { kind:'b', col:3, bag:'sami',  name:'Sami',  short:'Sami', boost:1.1, gems:30 }
};
const ownBag = r => 'g_'+(RIDERS[r].bag || 'globo');      // с этой сумкой курьер нарисован, она у него сразу
const hasGear = (id, r) => !id || id===ownBag(r) || owns(id);
// Что надето: { h, b }. Пустой h = курьер как нарисован, в своём шлеме, кепке или без них
function gearOf(r){
  const g = saveData.gear[r] || {}, ok = (id, kind) => GEAR[id]?.kind===kind && hasGear(id, r);
  return { h:ok(g.h,'h') ? g.h : '', b:ok(g.b,'b') ? g.b : ownBag(r) };
}
function wear(r, id, kind){ saveData.gear[r] = { ...gearOf(r), [kind]:id }; RS = null; persistSave(); }
// Бонус надетого, 0 = нет. Своя сумка бонуса не даёт: у EVG терпение клиентов уже в его числах
const gearPlus = (r, k) => { const g = gearOf(r); return GEAR[g.h]?.[k] || (g.b!==ownBag(r) && GEAR[g.b][k]) || 0; };
const gearK = (r, k) => gearPlus(r, k) || 1;
// Соперник в онлайне видит экипировку: она едет в поле maps карточки игрока, чтобы не менять правила сервера. Старые версии лишнее слово пропускают
const gearTag = r => { const g = gearOf(r); return `gear:${g.h.slice(2)}:${g.b.slice(2)}`; };
function gearFrom(c, r){
  const [, h, b] = String(c?.maps || '').split(',').find(s => s.startsWith('gear:'))?.split(':') || [];
  return { h:GEAR['g_'+h]?.kind==='h' ? 'g_'+h : '', b:GEAR['g_'+b]?.kind==='b' ? 'g_'+b : ownBag(r) };
}
