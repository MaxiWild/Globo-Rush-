"use strict";
// Экран рангов

// Что открывается на рангах от a до b (a выше). Доступное с начала здесь не пишется, кроме Kissbi. Конь приходит вместе со своим курьером
const openRank = o => o.with ? RIDERS[o.with].rank : o===VEHICLES.kissbi ? 12 : o.rank;
function rankItems(a, b=a){
  const pack = (list, name, pic) => Object.keys(list).filter(id => openRank(list[id])>=a && openRank(list[id])<=b).map(id => ({ id, name:name(id), pic:pic(id), named:list===MAP_SHOP || list===RIDERS }));
  const thumb = cls => id => `<i class="thumb ${cls}" style="${thumbStyle(itemOf(id))}"></i>`;
  return [...pack(MAP_SHOP, id => mapTx(id)[0], id => `<i class="thumb">${THEMES[id].icon}</i>`), ...pack(RIDERS, id => RIDERS[id].name, thumb('')), ...pack(VEHICLES, id => VEHICLES[id].name, thumb('ride')), ...pack(GEAR, id => GEAR[id].name, id => `<i class="thumb" style="${gearThumb(GEAR[id])}"></i>`)];
}
// Карточки открытого: подписаны только города и курьеры
const rankCards = items => `<div class="rank-cards">${items.map(o => o.named ? `<span>${o.pic}<em>${o.name}</em></span>` : `<span role="img" aria-label="${o.name}">${o.pic}</span>`).join('')}</div>`;
// Доля пути от нынешнего ранга к следующему, %
function rankPart(){ const i = 12-rankShown(), a = RANK_XP[i], b = RANK_XP[i+1]; return b ? (xpShown()-a)/(b-a)*100 : 100; }
function renderRanks(){
  const tx = rankTx(), now = rankShown(), next = RANK_XP[13-now];
  gid('ranksTitle').textContent = tx.title;
  gid('rankInfo').innerHTML = `<div class="rank-main"><i class="medal m${tierOf(now)}">${now}</i><div><b>${tx.names[12-now]}</b><div class="ch-bar"><div style="width:${rankPart()}%"></div></div><span>${next ? fill(tx.left, { r:now-1, n:next-xpShown() }) : tx.top}</span></div></div><span class="rank-how">${fill(tx.fresh, { n:freshLeft() })}${next && stepAt(xpShown())%2===0 ? ' '+fill(tx.half, { r:now-1, z:`${gain(HALF_ZL(12-now))} ${CUR}` }) : ''}</span>`;
  gid('rankGrid').innerHTML = RANK_XP.map((xp, i) => {
    const r = 12-i, items = rankItems(r);
    return `<div class="tile${r===now ? ' now' : r<now ? ' far' : ''}"><div class="rank-head"><i class="medal m${tierOf(r)}">${r}</i><div><b>${tx.names[i]}</b><span>${r>=now ? '✅ ' : ''}${xp} ${tx.xp}</span></div></div>
      ${rankCards(items)}</div>`;
  }).join('') + `<span class="rank-how">${fill(tx.how, { o:XP.order, f:XP.free, s:XP.shift, c:XP.clean, w:XP.win, e:XP.easy, g:3*XP.gem })}</span>`;
}
