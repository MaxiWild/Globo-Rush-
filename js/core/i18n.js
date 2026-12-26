"use strict";
// Тексты на четырёх языках и функция t()

const SUPPORTED_LANGS = ['uk', 'en', 'pl', 'ru'], LANG_NAMES = { uk:'Українська', en:'English', pl:'Polski', ru:'Русский' };

const I18N = {
  uk: {
    loading: 'Завантаження...', tapStart: 'Торкніться, щоб почати', rotateMsg: 'Поверніть пристрій горизонтально',
    compTitle:'Змагання', compDesc:'Обжени суперника: 10 замовлень першим', rivalLabel:'Суперник', youWin:'Перемога!', youLose:'Поразка', drawRes:'Нічия', compWinsLbl:'Перемог:',
    startDelivery: 'Почати доставку', challenges: '🏅 Челенджі', profile: 'Профіль', riderName: 'Ім’я кур’єра',
    settings: 'Налаштування', selectMode: 'Оберіть режим', classic: 'Класика', classicDesc: '10 замовлень на швидкість',
    rush: 'Година пік', rushDesc: '120 секунд, бонус ×1.35', freeRoam: 'Вільна їзда', freeRoamDesc: 'Без таймера і ворога',
    back: '← Назад', language: 'Мова', sound: 'Звук', music: 'Музика', vibration: 'Вібрація', refreshRate: 'Частота',
    on: 'УВІМК', off: 'ВИМК',
   
    resetProgress: 'Скинути прогрес', resetConfirm: 'Скинути весь прогрес?',
    delivered: 'Доставлено:', jump: 'СТРИБОК',
    getReady: 'ПРИГОТУЙТЕСЬ!', resume: 'Продовжити', finishShift: 'Завершити зміну', home: 'У меню',
    shiftComplete: '🏁 ЗМІНУ ЗАВЕРШЕНО', timeToComplete: 'ЧАС 10 ЗАМОВЛЕНЬ', rushResultLabel: 'ЗАРОБІТОК ЗА 120 СЕК',
    freeResultLabel: 'ЧАС ВІЛЬНОЇ ЇЗДИ', totalEarnedEnd: 'Зароблено', avgEarnedEnd: 'За замовлення',
    playAgain: 'Грати знову', bestPrefix: 'Рекорд:', done: 'Виконано',
    hint: '<kbd>A</kbd>/<kbd>D</kbd> їзда &nbsp; <kbd>W</kbd>/<kbd>↑</kbd>/<kbd>Space</kbd> стрибок &nbsp; <kbd>R</kbd> рестарт &nbsp; <kbd>P</kbd> пауза'
  },
  en: {
    loading: 'Loading...', tapStart: 'Tap to start', rotateMsg: 'Please rotate your device to landscape mode to play',
    compTitle:'Competition', compDesc:'Beat a rival courier to 10 orders', rivalLabel:'Rival', youWin:'You win!', youLose:'You lose', drawRes:'Draw', compWinsLbl:'Wins:',
    startDelivery: 'Start Delivery', challenges: '🏅 Challenges', profile: 'Profile', riderName: 'Rider Name',
    settings: 'Settings', selectMode: 'Select Mode', classic: 'Classic', classicDesc: 'Deliver 10 orders as fast as you can',
    rush: 'Rush Hour', rushDesc: '120 seconds, ×1.35 payout bonus', freeRoam: 'Free Roam', freeRoamDesc: 'Relaxed riding, no timer or enemy',
    back: '← Back', language: 'Language', sound: 'Sound', music: 'Music', vibration: 'Vibration', refreshRate: 'Refresh Rate',
    on: 'ON', off: 'OFF',
   
    resetProgress: 'Reset Progress', resetConfirm: 'Reset all saved progress?',
    delivered: 'Delivered:', jump: 'JUMP',
    getReady: 'GET READY!', resume: 'Resume', finishShift: 'Finish Shift', home: 'Menu',
    shiftComplete: '🏁 SHIFT COMPLETE', timeToComplete: 'TIME TO COMPLETE 10 ORDERS', rushResultLabel: 'EARNED IN 120 SECONDS',
    freeResultLabel: 'FREE ROAM TIME', totalEarnedEnd: 'Earned', avgEarnedEnd: 'Per order',
    playAgain: 'Play Again', bestPrefix: 'Best:', done: 'Done',
    hint: '<kbd>A</kbd>/<kbd>D</kbd> ride &nbsp; <kbd>W</kbd>/<kbd>↑</kbd>/<kbd>Space</kbd> jump &nbsp; <kbd>R</kbd> restart &nbsp; <kbd>P</kbd> pause'
  },
  pl: {
    loading: 'Ładowanie...', tapStart: 'Dotknij, aby rozpocząć', rotateMsg: 'Obróć urządzenie poziomo, aby zagrać',
    compTitle:'Zawody', compDesc:'Wyprzedź rywala: 10 zamówień jako pierwszy', rivalLabel:'Rywal', youWin:'Wygrana!', youLose:'Porażka', drawRes:'Remis', compWinsLbl:'Wygrane:',
    startDelivery: 'Rozpocznij dostawę', challenges: '🏅 Wyzwania', profile: 'Profil', riderName: 'Imię kuriera',
    settings: 'Ustawienia', selectMode: 'Wybierz tryb', classic: 'Klasyczny', classicDesc: '10 zamówień na czas',
    rush: 'Godziny szczytu', rushDesc: '120 sekund, bonus ×1.35', freeRoam: 'Swobodna jazda', freeRoamDesc: 'Bez limitu czasu i wroga',
    back: '← Wstecz', language: 'Język', sound: 'Dźwięk', music: 'Muzyka', vibration: 'Wibracje', refreshRate: 'Odświeżanie',
    on: 'WŁ', off: 'WYŁ',
   
    resetProgress: 'Resetuj postęp', resetConfirm: 'Zresetować cały postęp?',
    delivered: 'Dostarczono:', jump: 'SKOK',
    getReady: 'GOTOWY!', resume: 'Wznów', finishShift: 'Zakończ zmianę', home: 'Do menu',
    shiftComplete: '🏁 ZMIANA ZAKOŃCZONA', timeToComplete: 'CZAS 10 ZAMÓWIEŃ', rushResultLabel: 'ZAROBEK W 120 SEKUND',
    freeResultLabel: 'CZAS SWOBODNEJ JAZDY', totalEarnedEnd: 'Zarobiono', avgEarnedEnd: 'Za zamówienie',
    playAgain: 'Zagraj ponownie', bestPrefix: 'Rekord:', done: 'Gotowe',
    hint: '<kbd>A</kbd>/<kbd>D</kbd> jazda &nbsp; <kbd>W</kbd>/<kbd>↑</kbd>/<kbd>Space</kbd> skok &nbsp; <kbd>R</kbd> restart &nbsp; <kbd>P</kbd> pauza'
  },
  ru: {
    loading: 'Загрузка...', tapStart: 'Коснитесь, чтобы начать', rotateMsg: 'Пожалуйста, поверните устройство горизонтально',
    compTitle:'Соревнование', compDesc:'Обгони соперника: 10 заказов первым', rivalLabel:'Соперник', youWin:'Победа!', youLose:'Поражение', drawRes:'Ничья', compWinsLbl:'Побед:',
    startDelivery: 'Начать доставку', challenges: '🏅 Челленджи', profile: 'Профиль', riderName: 'Имя курьера',
    settings: 'Настройки', selectMode: 'Выберите режим', classic: 'Классика', classicDesc: '10 заказов как можно быстрее',
    rush: 'Час пик', rushDesc: '120 секунд, бонус ×1.35 к оплате', freeRoam: 'Свободная езда', freeRoamDesc: 'Без таймера и врага',
    back: '← Назад', language: 'Язык', sound: 'Звук', music: 'Музыка', vibration: 'Вибрация', refreshRate: 'Частота экрана',
    on: 'ВКЛ', off: 'ВЫКЛ',
   
    resetProgress: 'Сбросить прогресс', resetConfirm: 'Сбросить весь сохранённый прогресс?',
    delivered: 'Доставлено:', jump: 'ПРЫЖОК',
    getReady: 'ПРИГОТОВЬТЕСЬ!', resume: 'Продолжить', finishShift: 'Завершить смену', home: 'В меню',
    shiftComplete: '🏁 СМЕНА ЗАВЕРШЕНА', timeToComplete: 'ВРЕМЯ ВЫПОЛНЕНИЯ 10 ЗАКАЗОВ', rushResultLabel: 'ЗАРАБОТАНО ЗА 120 СЕКУНД',
    freeResultLabel: 'ВРЕМЯ В СВОБОДНОЙ ЕЗДЕ', totalEarnedEnd: 'Заработано', avgEarnedEnd: 'За заказ',
    playAgain: 'Играть снова', bestPrefix: 'Рекорд:', done: 'Выполнено',
    hint: '<kbd>A</kbd>/<kbd>D</kbd> езда &nbsp; <kbd>W</kbd>/<kbd>↑</kbd>/<kbd>Space</kbd> прыжок &nbsp; <kbd>R</kbd> рестарт &nbsp; <kbd>P</kbd> пауза'
  }
};

function detectDeviceLanguage(){
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  for(const raw of list){
    if(!raw) continue;
    const base = raw.toLowerCase().split('-')[0];
    if(SUPPORTED_LANGS.includes(base)) return base;
  }
  return 'en';
}

function t(key){
  const dict = I18N[saveData.settings.lang] || I18N.en;
  return dict[key] !== undefined ? dict[key] : (I18N.en[key] ?? key);
}
