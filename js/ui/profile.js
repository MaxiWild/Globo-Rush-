"use strict";
// Профиль

// Профиль: пропуск курьера, показатели и купленное
const PROFILE_TX = {
  ru:['Заработано всего','Доставлено заказов','Классика: лучшее время','Час пик: рекорд','Заказов в свободной езде','Смен без падений','Побед над соперником','Закончено смен','Курьеры','Транспорт','Средняя за заказ','Профиль'],
  uk:['Зароблено всього','Доставлено замовлень','Класика: найкращий час','Година пік: рекорд','Замовлень у вільній їзді','Змін без падінь','Перемог над суперником','Завершено змін','Кур’єри','Транспорт','Середня за замовлення','Профіль'],
  pl:['Zarobiono łącznie','Dostarczone zamówienia','Klasyczny: najlepszy czas','Godzina szczytu: rekord','Zamówienia w swobodnej','Zmiany bez upadku','Wygrane z rywalem','Ukończone zmiany','Kurierzy','Pojazdy','Średnio za zamówienie','Profil'],
  en:['Total earned','Orders delivered','Classic: best time','Rush Hour: best','Free Roam orders','Shifts with no falls','Wins over the rival','Shifts finished','Couriers','Vehicles','Average per order','Profile']
};
const RANK_TIER = ['Diamond','Gold','Silver','Bronze'];      // одинаково на всех языках
// Значки показателей в профиле
const STAT_ICON = (() => {
  const box = '<path fill="#e0a868" d="M24 5 42 13v21L24 43 6 34V13Z"/><path fill="#c98d4e" d="M24 22v21L6 34V13Z"/><path fill="#a8703a" d="M24 22v21l18-9V13Z"/><path fill="#f4dcae" d="m14 9.4 18 8.3v7l-4 2v-7L10 11.2Z"/><path fill="none" stroke="#3d2614" stroke-width="2" stroke-linejoin="round" d="M24 5 42 13v21L24 43 6 34V13Zm0 17 18-9M24 22 6 13m18 9v21"/>';
  const coin = (x,y) => `<ellipse cx="${x}" cy="${y+3}" rx="10" ry="4.5" fill="#c67c10"/><ellipse cx="${x}" cy="${y}" rx="10" ry="4.5" fill="#ffd044" stroke="#7a4a05" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="5.5" ry="2.2" fill="#f0a81c"/>`;
  const face = (x,y,q) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#ffc62e" stroke="#7a4a05" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${q*.68}" fill="none" stroke="#c67c10" stroke-width="1.5"/><path fill="#8a5206" d="m${x} ${y-q*.48} ${q*.15} ${q*.33} ${q*.36} ${q*.04}-${q*.27} ${q*.25} ${q*.07} ${q*.36}-${q*.31}-${q*.17}-${q*.31} ${q*.17} ${q*.07}-${q*.36}-${q*.27}-${q*.25} ${q*.36}-${q*.04}Z"/>`;
  return {
    coins:[39,33,27].map(y => coin(14,y)).join('')+[39,33,27,21,15].map(y => coin(29,y-1)).join('')+face(36,34,9.5),
    box, avg:`<g transform="translate(-1 -3) scale(.84)">${box}</g>${face(34,33,12)}`,
    map:'<path fill="#8fd18a" d="m4 14 13-5v30L4 44Z"/><path fill="#f3e3b4" d="m17 9 14 5v30l-14-5Z"/><path fill="#7cc3ea" d="m31 14 13-5v30l-13 5Z"/><path fill="none" stroke="#ffb52e" stroke-width="3" stroke-dasharray="4 3" d="M9 36c8-8 12 2 18-8"/><path fill="none" stroke="#24323f" stroke-width="2" stroke-linejoin="round" d="m4 14 13-5 14 5 13-5v30l-13 5-14-5-13 5Z"/><path fill="#ff5a4d" stroke="#6d1610" stroke-width="1.8" d="M33 3a9 9 0 0 1 9 9c0 6-9 15-9 15s-9-9-9-15a9 9 0 0 1 9-9Z"/><circle cx="33" cy="12" r="3.5" fill="#fff"/>',
    shield:'<path fill="#dfe8f2" stroke="#26344a" stroke-width="2" stroke-linejoin="round" d="M24 3c6 4 12 5 18 5 0 17-4 29-18 37C10 37 6 25 6 8c6 0 12-1 18-5Z"/><path fill="#4d7fc4" d="M24 8c5 3 9 4 14 4-.5 13-4 22-14 28C14 34 10.5 25 10 12c5 0 9-1 14-4Z"/><path fill="#ffd044" d="m24 14 3 6.3 6.9.9-5 4.8 1.2 6.9L24 29.5l-6.1 3.4 1.2-6.9-5-4.8 6.9-.9Z"/>',
    watch:'<path fill="#f0a81c" stroke="#3a2a10" stroke-width="1.8" d="M20 2h8v7h-8Z"/><path stroke="#d8dee7" stroke-width="5" stroke-linecap="round" d="m38 12 2-2"/><circle cx="24" cy="27" r="17" fill="#d8dee7" stroke="#2b3442" stroke-width="2"/><circle cx="24" cy="27" r="12.5" fill="#fff"/><path fill="#ffb52e" d="M24 27V14.5A12.5 12.5 0 0 1 36.5 27Z"/><path stroke="#2b3442" stroke-width="2.5" stroke-linecap="round" d="m24 27 6-7"/><circle cx="24" cy="27" r="2.5" fill="#e2463a"/>',
    cup:'<path fill="none" stroke="#e09a14" stroke-width="4" d="M13 9H5c0 9 4 13 10 13M35 9h8c0 9-4 13-10 13"/><path fill="#ffc62e" stroke="#7a4a05" stroke-width="1.8" stroke-linejoin="round" d="M12 5h24c0 14-3 22-9 24v6h-6v-6c-6-2-9-10-9-24Z"/><path fill="#fff" opacity=".45" d="M16 8h4c0 8 1 13 3 17-5-2-7-8-7-17Z"/><path fill="#8a5a2c" stroke="#43280e" stroke-width="1.8" d="M14 35h20v8H14Z"/>',
    bolt:'<path fill="#ffc62e" stroke="#7a4a05" stroke-width="2" stroke-linejoin="round" d="M29 3 9 27h12l-5 18 23-27H26Z"/><path fill="#fff" opacity=".5" d="M26 8 14 24h5Z"/>',
    days:'<rect x="6" y="8" width="36" height="35" rx="5" fill="#f4f6fa" stroke="#2b3442" stroke-width="2"/><path fill="#e2463a" d="M7 13a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v6H7Z"/><path stroke="#2b3442" stroke-width="4" stroke-linecap="round" d="M16 5v7m16-7v7"/><path fill="none" stroke="#2fae58" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="m15 30 6.5 6.5L34 25"/>'
  };
})();

function renderProfile(){
  const num = v => String(Math.floor(v)).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), zl = v => v<100 ? formatPLN(v) : `${num(v)}\u00a0${CUR}`;      // длинная сумма с копейками не влезает в плитку
  const s = saveData.stats, tx = PROFILE_TX[saveData.settings.lang] || PROFILE_TX.en;
  const vals = [['coins',tx[0],zl(s.totalEarned)], ['box',tx[1],num(s.totalDelivered)], ['avg',tx[10],s.totalDelivered ? formatPLN(s.totalEarned/s.totalDelivered) : '—'],      // та же средняя, что в рейтинге друзей
    ['map',tx[4],num(s.freeDelivered)], ['shield',tx[5],num(s.cleanShifts || 0)], ['watch',tx[2],s.bestClassicTime!==null ? formatTime(s.bestClassicTime) : '—'],
    ['cup',tx[6],num(s.compWins || 0)], ['bolt',tx[3],s.bestRushEarned>0 ? zl(s.bestRushEarned) : '—'], ['days',tx[7],num(s.shifts || 0)]];
  gid('statTiles').innerHTML = vals.map(([icon, name, v], i) => `<div class="tile${i<3 ? ' big' : ''}" style="--n:${i}"><svg viewBox="0 0 48 48" aria-hidden="true">${STAT_ICON[icon]}</svg><div><span>${name}</span><b>${v}</b></div></div>`).join('');
  gid('profileTitle').textContent = tx[11];
  const own = avatarOf(saveData.profile.avatar), art = gid('profileScreen').querySelector('.pass-art');
  art.hidden = !!own; art.style.backgroundImage = `url(${artFile(rider())})`;
  gid('passPic').innerHTML = own; gid('avatarBtn').setAttribute('aria-label', avatarTx().title);
  const rank = rankShown(), xp = Math.floor(xpShown()), next = RANK_XP[13-rank], tier = Math.ceil(rank/3);
  gid('profileScreen').querySelector('.pass').className = 'pass tier'+tier; gid('rankTier').textContent = RANK_TIER[tier-1]; gid('rankText').textContent = `${rankLabel(rank)} · ${rankTx().names[12-rank]}`;
  const bar = gid('rankBtn').querySelector('.rank-xp'); bar.firstChild.style.width = (next ? xp/next*100 : 100)+'%'; bar.lastChild.textContent = next ? `${num(xp)} / ${num(next)} XP` : `${num(xp)} XP`;
  gid('ownedRow').style.setProperty('--cols', `${Object.keys(RIDERS).length}fr ${Object.keys(VEHICLES).length}fr`);
  gid('ownedRow').innerHTML = ['courier','garage'].map((k, i) => {
    const { list, key } = PICKS[k], ids = Object.keys(list);
    return `<button class="mode-card owned" data-open="${k}" style="--n:${9+i}"><span class="owned-head">${tx[8+i]} <b>${ids.filter(owns).length}/${ids.length}</b></span><span class="owned-list">${
      ids.map(id => `<i class="thumb${owns(id) ? '' : ' no'}${saveData.settings[key]===id ? ' now' : ''}" style="${thumbStyle(list[id])}"></i>`).join('')}</span></button>`;
  }).join('');
}
