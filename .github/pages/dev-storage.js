// Только для сайта /dev/: он на том же адресе, что и основная игра, поэтому браузер отдал бы ему те же сохранения.
// Приставка к именам отделяет прогресс, фото и вход в онлайн. В код игры не входит, вставляется при публикации.
(() => {
  const P = 'dev:', S = Storage.prototype, { getItem, setItem, removeItem } = S;
  S.getItem = function(k){ return getItem.call(this, P+k); };
  S.setItem = function(k, v){ return setItem.call(this, P+k, v); };
  S.removeItem = function(k){ return removeItem.call(this, P+k); };
  S.clear = function(){ Object.keys(this).filter(k => k.startsWith(P)).forEach(k => removeItem.call(this, k)); };
  if(!window.IDBFactory) return;
  const I = IDBFactory.prototype, { open, deleteDatabase } = I;
  I.open = function(name, ...v){ return open.call(this, P+name, ...v); };
  I.deleteDatabase = function(name){ return deleteDatabase.call(this, P+name); };
})();
