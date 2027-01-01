"use strict";
// Выбор и покупка карт

// Картинка для карточки: небо, дома и силуэты города в уменьшенном виде
function mapThumb(id){
  const own = T, c = document.createElement('canvas'), g = c.getContext('2d'), k = .62; T = THEMES[id]; c.width = 340; c.height = 170; g.scale(k,k);
  const w = c.width/k, sky = g.createLinearGradient(0,0,0,240); for(const [p,col] of T.sky) sky.addColorStop(p,col); g.fillStyle = sky; g.fillRect(0,0,w,274);
  g.fillStyle = T.sun[2]; g.beginPath(); g.arc(w*.86,44,20,0,7); g.fill();
  const row = (list, y, f, off) => { for(const b of list){ const x = b.x*f-off; if(x>w || x+b.w*f<0) continue; g.fillStyle = b.c; g.fillRect(x,y-b.h*f,b.w*f,b.h*f+60); if(T.roof && f<.5){ g.fillStyle = T.roof; g.beginPath(); g.moveTo(x-2,y-b.h*f+1); g.lineTo(x+b.w*f/2,y-b.h*f-12); g.lineTo(x+b.w*f+2,y-b.h*f+1); g.fill(); } } };
  if(T.land){ g.save(); g.translate(T.pines ? -430 : -260,0); g.scale(.72,.72); LANDMARKS[T.land](g,330); g.restore(); } else row(genLayer(...T.far),238,.7,120);
  row(T.row ? genRow(T.near) : genLayer(...T.near),240,.45,60);
  if(T.hall){ g.save(); g.translate(w/2,243); g.scale(.6,.6); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5; paintHall(g); g.restore(); }
  if(T.water && !T.hall){ g.fillStyle = T.water; g.fillRect(0,240,w,34); g.fillStyle = 'rgba(255,255,255,.5)'; for(let x=6;x<w;x+=46) g.fillRect(x,250+(x%3)*5,22,2.5); }
  else { g.fillStyle = T.street.walk; g.fillRect(0,234,w,40); g.fillStyle = T.street.road; g.fillRect(0,246,w,18); g.fillStyle = T.street.edge; g.fillRect(0,234,w,3); g.fillRect(0,246,w,2); g.fillRect(0,264,w,2); }
  if(T.snow){ g.fillStyle = '#fff'; for(let i=0;i<60;i++) g.fillRect((i*131)%w,(i*67)%230,3,3); }
  if(T.leaves){ g.fillStyle = '#d9782c'; for(let i=0;i<16;i++) g.fillRect((i*151)%w,(i*71)%220,7,4); }
  if(T.rain){ g.strokeStyle = 'rgba(210,232,255,.5)'; g.lineWidth = 1.6; g.beginPath(); for(let i=0;i<(T.storm ? 60 : 26);i++){ const x = (i*139)%w, y = (i*83)%220; g.moveTo(x,y); g.lineTo(x-4,y+16); } g.stroke(); }
  if(T.fog){ g.fillStyle = 'rgba(244,236,220,.42)'; for(const [y,h] of [[110,24],[160,34],[205,30]]) g.fillRect(0,y,w,h); }
  if(T.storm){ g.strokeStyle = '#fff3b0'; g.lineWidth = 4; g.beginPath(); g.moveTo(150,0); g.lineTo(136,40); g.lineTo(156,58); g.lineTo(138,104); g.stroke(); }
  T = own; return c;
}
function renderMaps(){
  const box = gid('mapGrid'); gid('mapTitle').textContent = {ru:'Выберите карту',uk:'Оберіть карту',pl:'Wybierz mapę',en:'Select a map'}[saveData.settings.lang] || 'Select a map'; gid('mapBackBtn').textContent = t('back');
  if(!box.children.length) for(const id of Object.keys(MAP_SHOP).filter(m => MAPS[m])){
    const b = document.createElement('button'); b.className = 'map-card'; b.dataset.id = id; b.append(mapThumb(id)); b.insertAdjacentHTML('beforeend','<b></b><small></small><span></span><em></em>');
    b.onclick = () => { const go = () => { saveData.settings.map = id; persistSave(); applyMap(id); updateMapBtn(); showScreen('modeScreen','flex','back'); }; owns(id) ? go() : buyMap(id, go); };
    box.append(b);
  }
  for(const b of box.children){ const [name,weather,extra] = mapTx(b.dataset.id); b.classList.toggle('selected', b.dataset.id===curMap); b.children[1].textContent = `${THEMES[b.dataset.id].icon} ${name}`; b.children[2].textContent = weather; b.children[3].textContent = extra;
    const o = MAP_SHOP[b.dataset.id], cost = costOf(o), free = unlocked(o), tag = b.children[4];
    b.classList.toggle('locked', !owns(b.dataset.id)); b.classList.toggle('far', !free);
    tag.textContent = `${free ? '🔓' : `🔒 ${rankLabel(o.rank)} ·`} ${cost.txt}`; tag.classList.toggle('gem', !o.zl);
  }
}
function buyMap(id, done){
  const o = MAP_SHOP[id], cost = costOf(o), card = gid('mapGrid').querySelector(`[data-id=${id}]`);
  if(!unlocked(o) || cost.have<cost.n){                 // рано или мало денег: карточка качает головой
    if(unlocked(o)) card.children[4].textContent = `${rankTx().short} ${cost.n-cost.have} ${o.zl ? CUR : '💎'}`;
    card.classList.remove('nope'); void card.offsetWidth; card.classList.add('nope'); vibrate(40,.4); return;
  }
  ask(fill(pickTx().askBuy, { x:mapTx(id)[0], n:cost.txt }), pickTx().buy, () => { pay(id); done(); });
}
function updateMapBtn(){
  const b = gid('mapBtn'); if(!b) return;
  b.textContent = `🗺️ ${mapTx(curMap)[0]}`; updateSaveUI();      // на карточках режимов рекорды этой карты
}
