// Combat resolution for Ember Clash: attacks, blocking, hit-stop, rounds and timer.
import { STAGE, fightersOverlap } from './fighters.js';

export const ROUND_TIME = 60; // seconds

export function startRound(fighters) {
  for (const f of fighters) {
    f.health = f.def.health;
    f.state = 'idle';
    f.stateFrame = 0;
    f.attackKey = null;
    f.blocking = false;
    f.vx = 0;
    f.vy = 0;
    f.flash = 0;
  }
  fighters[0].x = 420;
  fighters[1].x = 860;
  fighters[0].y = STAGE.floorY;
  fighters[1].y = STAGE.floorY;
  fighters[0].facing = 1;
  fighters[1].facing = -1;
  return { timeLeft: ROUND_TIME, hitStop: 0, shake: 0, roundOver: false, winner: null };
}

export function tryAttack(fighter, key) {
  if (fighter.state === 'attack' || fighter.state === 'hit' || fighter.state === 'ko') return false;
  if (fighter.y < STAGE.floorY) return false; // no air attacks
  const move = fighter.def.moves[key];
  if (!move) return false;
  if (key === 'special' && fighter.specialCooldown > 0) return false;
  fighter.state = 'attack';
  fighter.stateFrame = 0;
  fighter.attackKey = key;
  fighter.attackHasHit = false;
  fighter.attackLunge = key === 'special' ? 7 : 3;
  if (key === 'special') fighter.specialCooldown = 150;
  return true;
}

function attackHitBox(attacker) {
  const move = attacker.def.moves[attacker.attackKey];
  const reach = move.range;
  const front = attacker.x + attacker.facing * (attacker.def.width / 2);
  return {
    x1: attacker.facing === 1 ? front : front - reach,
    x2: attacker.facing === 1 ? front + reach : front,
    y1: attacker.y - attacker.def.height - 6,
    y2: attacker.y,
  };
}

function defenderBox(defender) {
  return {
    x1: defender.x - defender.def.width / 2,
    x2: defender.x + defender.def.width / 2,
    y1: defender.y - defender.def.height,
    y2: defender.y,
  };
}

export function resolveAttacks(attacker, defender, combat) {
  if (attacker.state !== 'attack' || attacker.attackHasHit) return null;
  const move = attacker.def.moves[attacker.attackKey];
  const frame = attacker.stateFrame;
  if (frame < move.startup || frame >= move.startup + move.active) return null;
  const hb = attackHitBox(attacker);
  const db = defenderBox(defender);
  const overlap = hb.x1 < db.x2 && hb.x2 > db.x1 && hb.y1 < db.y2 && hb.y2 > db.y1;
  if (!overlap) return null;
  attacker.attackHasHit = true;
  const blocked = defender.blocking && defender.state === 'block' && defender.y >= STAGE.floorY
    && Math.sign(defender.facing) === -Math.sign(attacker.facing);
  const damage = blocked ? Math.ceil(move.damage / 4) : move.damage;
  defender.health = Math.max(0, defender.health - damage);
  defender.state = blocked ? 'block' : 'hit';
  defender.stateFrame = 0;
  defender.flash = blocked ? 4 : 8;
  defender.vx = attacker.facing * (blocked ? move.pushback * 0.4 : move.pushback);
  combat.hitStop = move.spark === 'big' ? 7 : move.spark === 'burst' ? 6 : 4;
  combat.shake = move.spark === 'small' ? 3 : 9;
  if (defender.health <= 0) {
    defender.state = 'ko';
    defender.stateFrame = 0;
    combat.roundOver = true;
    combat.winner = attacker;
  }
  return {
    move,
    blocked,
    damage,
    x: (Math.max(hb.x1, db.x1) + Math.min(hb.x2, db.x2)) / 2,
    y: attacker.y - attacker.def.height * 0.62,
    spark: move.spark,
    ko: defender.health <= 0,
  };
}

export function updateFighterPhysics(f, opponent) {
  if (f.state === 'ko') {
    f.vx *= 0.9;
    f.x += f.vx;
    return;
  }
  // Face the opponent while standing on the ground.
  if (f.y >= STAGE.floorY && f.state !== 'attack') {
    f.facing = opponent.x >= f.x ? 1 : -1;
  }
  if (f.state === 'attack') {
    const move = f.def.moves[f.attackKey];
    if (f.stateFrame < move.startup + 2) f.x += f.facing * f.attackLunge * 0.3;
  }
  f.x += f.vx;
  f.vx *= 0.82;
  if (f.y < STAGE.floorY || f.vy !== 0) {
    f.vy += STAGE.gravity;
    f.y += f.vy;
    if (f.y >= STAGE.floorY) {
      f.y = STAGE.floorY;
      f.vy = 0;
      if (f.state === 'jump') { f.state = 'idle'; f.stateFrame = 0; }
    }
  }
  // Keep fighters inside the arena and stop them walking through each other.
  f.x = Math.max(STAGE.leftWall, Math.min(STAGE.rightWall, f.x));
  if (fightersOverlap(f, opponent) && f.y >= STAGE.floorY && opponent.y >= STAGE.floorY) {
    const push = ((f.def.width + opponent.def.width) / 2 + 6 - Math.abs(f.x - opponent.x)) / 2;
    f.x += f.x < opponent.x ? -push : push;
  }
  if (f.specialCooldown > 0) f.specialCooldown -= 1;
  if (f.flash > 0) f.flash -= 1;
}

export function advanceFighterState(f) {
  f.stateFrame += 1;
  if (f.state === 'attack') {
    const move = f.def.moves[f.attackKey];
    if (f.stateFrame >= move.startup + move.active + move.recovery) {
      f.state = 'idle';
      f.stateFrame = 0;
      f.attackKey = null;
    }
  } else if (f.state === 'hit') {
    if (f.stateFrame >= 14) { f.state = 'idle'; f.stateFrame = 0; }
  } else if (f.state === 'block') {
    // block persists while the key is held; main.js releases it
  }
}
