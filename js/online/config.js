"use strict";
// Онлайн: сервер и числа. ONLINE_VER повышать, когда меняются карты, физика или порядок заказов: разные версии не встречаются в одной гонке

/* Онлайн. «1 на 1»: гонка с живым соперником. «2 на 2» (mode:'duo'): два игрока против двух ботов, счёт команды общий.
   Столкнуться с другим игроком нельзя, но заказы общие: кто первый приехал, тот и забрал. Боту можно прыгнуть на голову.
   Сервер: Firebase Realtime Database, доступ описан в server/database.rules.json.
   Игра вызывает методы объекта online только в режимах с live:true (GAME_MODES.online и duo).
   ONLINE_VER повышать, когда меняются карты, физика или порядок заказов: разные версии не встречаются в одной гонке. */
const FB_CONFIG = {
  apiKey: 'AIzaSyC9KowLU-nyvIwN3ZrA7k4KXI4TOhXtJKY', authDomain: 'globorush.firebaseapp.com',
  databaseURL: 'https://globorush-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'globorush',
  storageBucket: 'globorush.firebasestorage.app', messagingSenderId: '639957826931', appId: '1:639957826931:web:452ff78178af0879319906'
};
const ONLINE_VER = 7, GOAL = 10, TEAM_GOAL = 20, RACE_MS = 300e3, TEAM_MS = 480e3, RACE_SHORT = 120e3, TEAM_SHORT = 180e3, SEND_MS = 125, HOLD_MS = 300, GONE_MS = 10e3, FAR = 200, ASK_MS = 60e3, TIMED_MAX = 99, SET_WINS = 2;      // ASK_MS = сколько живёт приглашение
