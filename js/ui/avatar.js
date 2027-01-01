"use strict";
// Аватар в профиле

/* Аватар в профиле. profile.avatar: нет = выбранный сейчас курьер, 'r_dan' = портрет, 'e3' = рисунок, 'own' = своё фото (лежит отдельно от сохранения) */
const AVATAR_KEY = 'globo_rush_avatar', AVATAR_SIZE = 384;
const AVATAR_BG = ['#ffcf4a,#e07b12','#6fd3ff,#2466c9','#8be08a,#1f8a5b','#ff9a8a,#c0304f','#c9a4ff,#5a3cc0','#9fb0c8,#3a465c'];
const AVATAR_EMOJI = ['😎','🦊','🐱','🐼','🤖','👑'];
const AVATAR_TX = {
  ru:{ name:'Имя', title:'Аватар', own:'Своё фото', now:'Мой курьер', bad:'Это фото не открылось. Попробуй другое.' }, uk:{ name:'Ім’я', title:'Аватар', own:'Своє фото', now:'Мій кур’єр', bad:'Це фото не відкрилося. Спробуй інше.' },
  pl:{ name:'Imię', title:'Awatar', own:'Własne zdjęcie', now:'Mój kurier', bad:'Nie udało się otworzyć zdjęcia. Wybierz inne.' }, en:{ name:'Name', title:'Avatar', own:'My photo', now:'My courier', bad:'This photo could not be opened. Try another one.' }
};
const avatarTx = () => AVATAR_TX[saveData.settings.lang] || AVATAR_TX.en;
function ownPhoto(){ try { const p = localStorage.getItem(AVATAR_KEY); return p?.startsWith('data:image/') ? p : ''; } catch(e){ return ''; } }
function avatarOf(id){                                    // готовая разметка; пустая строка = показать курьера в полный рост
  if(id==='own'){ const p = ownPhoto(); return p && `<i class="av" style="background-image:url(${p})"></i>`; }
  const key = String(id || ''), n = +key.slice(1), r = key.startsWith('r_') && RIDERS[key.slice(2)];
  if(r) return `<i class="av" style="background-image:linear-gradient(160deg,${AVATAR_BG[Object.keys(RIDERS).indexOf(key.slice(2))]})"><b style="${thumbStyle(r)}"></b></i>`;
  return key[0]==='e' && AVATAR_EMOJI[n] ? `<i class="av" style="background-image:linear-gradient(160deg,${AVATAR_BG[n]})">${AVATAR_EMOJI[n]}</i>` : '';
}
function setAvatar(id){ saveData.profile.avatar = id; persistSave(); renderProfile(); }
function pickAvatar(){
  const tx = avatarTx(), now = saveData.profile.avatar || '', ids = ['', ...Object.keys(RIDERS).map(k => 'r_'+k), ...AVATAR_EMOJI.map((_, i) => 'e'+i)];
  const known = ids.includes(now) || now==='own';
  openAsk(t('profile'), [[`📷 ${tx.own}`, () => gid('avatarFile').click(), now==='own'], ...ids.map(id => [id ? '' : tx.now, () => setAvatar(id), id===now || !id && !known])], 'avatars');
  [...gid('askBtns').children].slice(2).forEach((b, i) => { b.innerHTML = avatarOf(ids[i+1]); b.setAttribute('aria-label', ids[i+1].startsWith('r_') ? RIDERS[ids[i+1].slice(2)].name : AVATAR_EMOJI[i-Object.keys(RIDERS).length]); });
  const [name] = askFields([[tx.name, saveData.profile.name || 'Courier']], false), save = () => { gid('playerNameInput').value = name.value; gid('playerNameInput').oninput(); };
  name.inputMode = 'text'; name.maxLength = 20; name.oninput = save; name.onkeydown = e => { if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); name.blur(); } };
}
gid('avatarBtn').onclick = pickAvatar;
gid('avatarFile').onchange = e => {                       // фото обрезается до квадрата и остаётся на телефоне. После входа через Google копия хранится в сохранении игрока, другие её не видят
  const file = e.target.files[0]; e.target.value = ''; if(!file) return;
  const img = new Image(), url = URL.createObjectURL(file), fail = () => { URL.revokeObjectURL(url); openAsk(avatarTx().bad, [['OK', null, true]]); };
  img.onerror = fail;
  img.onload = () => {
    try {
      const c = document.createElement('canvas'), side = Math.min(img.naturalWidth, img.naturalHeight), g = c.getContext('2d'); c.width = c.height = AVATAR_SIZE;
      g.fillStyle = '#2a2226'; g.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE); g.imageSmoothingQuality = 'high';
      g.drawImage(img, (img.naturalWidth-side)/2, (img.naturalHeight-side)/2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
      localStorage.setItem(AVATAR_KEY, c.toDataURL('image/jpeg', .85)); URL.revokeObjectURL(url); setAvatar('own');
    } catch(err){ fail(); }
  };
  img.src = url;
};
