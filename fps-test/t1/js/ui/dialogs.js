"use strict";
// Окно с вопросом

// Окно с вопросом: ask(вопрос, надпись на кнопке, что сделать после согласия). Нажатие мимо окна и «Назад» = отмена
const ASK_TX = {
  ru:{ no:'Отмена', swap:'Обменять', reroll:'Обновить', reset:'Сбросить' }, uk:{ no:'Скасувати', swap:'Обміняти', reroll:'Оновити', reset:'Скинути' },
  pl:{ no:'Anuluj', swap:'Wymień', reroll:'Odśwież', reset:'Resetuj' }, en:{ no:'Cancel', swap:'Exchange', reroll:'Refresh', reset:'Reset' }
};
const askTx = () => ASK_TX[saveData.settings.lang] || ASK_TX.en;
let askFrom = null;                                       // кнопка, открывшая окно: на неё вернётся выбор с клавиатуры
function openAsk(text, buttons, list){                    // buttons: [надпись, действие, главная ли]
  askFrom = document.activeElement;
  gid('askText').textContent = text;
  const box = gid('askBtns'); box.className = list===true ? 'list' : list || ''; gid('askForm').replaceChildren();
  box.replaceChildren(...buttons.map(([label, act, main]) => {
    const b = document.createElement('button'); b.className = main ? 'primary' : 'ghost'; b.textContent = label;
    b.onclick = () => { closeAsk(); act?.(); };
    return b;
  }));
  document.querySelector('.ask-box').classList.remove('dev'); gid('ask').hidden = false; (box.querySelector(list ? '.primary' : 'button') || box.firstChild).focus({ preventScroll:true });
}
function closeAsk(){ if(gid('ask').hidden) return; gid('ask').hidden = true; askFrom?.focus?.({ preventScroll:true }); askFrom = null; }
function ask(text, yes, act){ openAsk(text, [[askTx().no], [yes, act, true]]); }
