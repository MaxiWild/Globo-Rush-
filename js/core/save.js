"use strict";
// Сохранение игрока: поля по умолчанию, загрузка, запись. Ключ STORAGE_KEY менять нельзя: пропадёт прогресс

const STORAGE_KEY = 'globo_rush_save_v2';

const defaultSave = () => ({
  profile: { name: 'Courier' },
  settings: { lang: detectDeviceLanguage(), sound: true, music: true, vibration: true, highHz: true, map: 'city', control: 'buttons' },
  stats: { totalEarned: 0, totalDelivered: 0, bestClassicTime: null, bestRushEarned: 0, freeDelivered: 0, cleanShifts: 0, compWins: 0, shifts: 0,
    maps: {} },       // по картам: { classic: лучшее время, rush: лучший заработок, wins: победы в «Соревновании», free: заказы в свободной езде }
  wallet: 0,          // злотые на ремонт и еду
  gems: 0,            // алмазы: покупки и обновление челленджей
  daily: null,        // челленджи дня: { day, list:[{ m: задача, n: цель, g: алмазы, v: прогресс, d: выполнено }] }
  wear: {},           // транспорт: { c: состояние %, e: заряд или топливо %, t: когда записан заряд }
  health: {},         // курьеры: здоровье %
  energy: {},         // курьеры: запас сил от Monstr %, тратится раньше здоровья
  owned: {},          // купленные курьеры и транспорт
  rent: null,         // транспорт в аренде: { id, t: когда начислено в последний раз, due: сколько ждёт игрока }
  gearPrice: 4,       // цены: 2 = экипировка с v2.27.39, 3 = Kissbi RS с v2.27.45, 4 = перчатки с v2.27.71
  gear: {},           // экипировка: курьер → { h: шлем, b: сумка }
  tune: {},           // тюнинг: транспорт → { c, r, n: цвет кузова, дисков, неона, own: купленные цвета, e, b, t, s: ступени деталей }
  xp: 0,              // опыт: по нему считается ранг
  xpScale: 3,         // по каким порогам записан опыт
  rankSeen: 12,       // ранг, за который уже поздравили и наградили
  stepSeen: 0,        // шаг пути (ранг или половина), за который уже дан подарок
  fresh: { day:0, n:0 },   // смены с двойным опытом: день и сколько уже прошло
  login: { day:0, n:0 },   // бонус за вход: последний день и место в серии из 7
  guided: false,      // обучение уже показано
  dove: { day:0, n:0 },    // голубь в меню: день и сколько раз за него заплачено
  dev: { t:{} }       // меню разработчика: t = сдвиг ползунков от -10 до 10, rank, all, rain, was, fps = показ FPS
});

let saveData = defaultSave();
function loadSave(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return;
    const parsed = JSON.parse(raw);
    if(parsed.profile) saveData.profile = { ...saveData.profile, ...parsed.profile };
    if(parsed.settings){
      saveData.settings = { ...saveData.settings, ...parsed.settings };
      if(!SUPPORTED_LANGS.includes(saveData.settings.lang)) saveData.settings.lang = detectDeviceLanguage();
    }
    if(parsed.stats) saveData.stats = { ...saveData.stats, ...parsed.stats };
    saveData.wallet = parsed.wallet ?? saveData.stats.totalEarned;   // раньше деньги было не на что тратить: всё заработанное остаётся
    saveData.gems = parsed.gems || 0; saveData.daily = parsed.daily || null;
    saveData.wear = parsed.wear || {}; saveData.health = parsed.health || {}; saveData.energy = parsed.energy || {}; saveData.owned = parsed.owned || {}; saveData.gear = parsed.gear || {}; saveData.tune = parsed.tune || {};
    // шлемы из v2.27.35 заменены новыми: деньги за купленные возвращаются
    for(const [id, zl, gems] of [['g_s1',4000,0],['g_s2',5000,0],['g_s3',0,25],['g_c1',6000,0],['g_c2',7000,0],['g_c3',0,35]]) if(saveData.owned[id]){ delete saveData.owned[id]; saveData.wallet += zl; saveData.gems += gems; }
    // v2.27.39: экипировка подешевела, купившим раньше возвращается разница
    if(!(parsed.gearPrice>=2)) for(const [id, zl, gems] of [['g_neon',2800,0],['g_balt',3200,0],['g_scrap',3500,0],['g_walt',3000,0],['g_cyber',0,10],['g_sami',0,5]]) if(saveData.owned[id]){ saveData.wallet += zl; saveData.gems += gems; }
    if(!(parsed.gearPrice>=3)) for(const [id, zl] of [['rs',1500]]) if(saveData.owned[id]) saveData.wallet += zl;
    if(!(parsed.gearPrice>=4)) for(const [id, zl, gems] of [['g_hornet',200,0],['g_viper',400,0],['g_glacier',700,0],['g_redline',0,5]]) if(saveData.owned[id]){ saveData.wallet += zl; saveData.gems += gems; }
    const st = saveData.stats;                                       // до рангов опыт не записывался: он считается по прошлым сменам
    saveData.xp = parsed.xp ?? (st.totalDelivered*XP.order + st.shifts*XP.shift + st.cleanShifts*XP.clean + st.compWins*XP.win)/1.38;      // за прошлые смены по прежней мерке
    if(parsed.xpScale!==3) saveData.xp = rescaleXp(saveData.xp, parsed.xpScale);
    saveData.rankSeen = parsed.rankSeen; saveData.stepSeen = parsed.stepSeen; saveData.fresh = parsed.fresh || saveData.fresh; saveData.rent = parsed.rent || null; saveData.login = parsed.login || saveData.login; saveData.dove = parsed.dove || saveData.dove;
    if(parsed.dev) saveData.dev = { ...parsed.dev, t:parsed.dev.t || {} };
    if(saveData.dev.pad){ saveData.settings.pad ??= saveData.dev.pad; delete saveData.dev.pad; }      // до v2.27.81 места кнопок менялись только в меню разработчика
    saveData.guided = parsed.guided ?? !!(saveData.stats.shifts || saveData.stats.totalDelivered);
  } catch(e){}
}
let saveLocked = false, onSave = null;                     // locked: сохранение сменили, игра сейчас откроется заново. onSave: сообщить облаку
function persistSave(){ if(saveLocked) return; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData)); } catch(e){} onSave?.(); }
loadSave();
