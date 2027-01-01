"use strict";
// Состояние смены и числа физики

const STEP = 1/120, GRAV = 1500, JUMP_V = 650, MAX_SPD = 340, BOOST_MULT = 1.725, BOOST_TIME = 1.5,
      ACCEL = 900, BRAKE = 1500, FRICTION = 650, AIR_ACCEL = 520,
      COYOTE = 0.15, JUMP_BUFFER = 0.20, CAPACITY = 3, PATIENCE = 90,
      BASE_PAY_PLN = 12, MAX_TIP_PLN = 8, TIP_CHANCE = .4, FALL_PENALTY_PLN = 5,
      FALL_FREEZE = 1;                                     // сколько секунд после ямы нельзя ехать, у игрока и у соперника

const P = { x:150, y:GROUND_Y, vx:0, vy:0, facing:1, onGround:true, standOn:null, animT:0, coyote:0, jumpBuf:0, landT:0, prevY:GROUND_Y, accelerating:false, boostT:0 };
let shopsRT = shops.map(s => ({x:s.x, pending:[]}));
let orders = [], particles = [], popups = [];
let earningsPLN = 0, delivered = 0, fallsThisShift = 0, shiftT = 0, camX = 0, running = false, paused = false;
let orderTimer = 8, exhaustTimer = 0, cp = {x:150, y:GROUND_Y};
let rainActive = false, rainNextAt = 0, rainEndAt = 0, rainTransition = 0, rainTransitionDir = 0;
// Сугроб: до какой доли MAX_SPD падает скорость. Голуби: какая доля скорости остаётся
const DRIFT_SLOW = .79, FLOCK_SLOW = .575;
const ENEMY_SPD = 320, RACE_SPD = 260, RACE_SPD_LVL = 12;
const hasEnemy = () => currentMode.id==='rush' || !!currentMode.rival;   // none in classic and free ride
const enemy = { active:false, x:0, y:0, vx:0, vy:0, facing:-1, onGround:true, animT:0, nextSpawnAt:25, pushCooldown:0, attackT:0, stealTimer:0, carried:[], stunT:0, stunImm:0 };
let rivalDelivered = 0;
let totalPendingCount = 0, targetedCustomers = new Set(), customerOrdersMap = new Map();
