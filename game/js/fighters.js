// Fighter roster and move data for Ember Clash.
// Each fighter is an original character with distinct reach, speed and damage,
// so the match-up rewards learning both sides.
export const STAGE = { floorY: 600, leftWall: 70, rightWall: 1210, gravity: 0.9 };

export const MOVES = {
  jab:   { name: 'Jab',        damage: 6,  range: 78,  startup: 4,  active: 3, recovery: 9,  pushback: 6,  hitstun: 12, spark: 'small' },
  heavy: { name: 'Heavy',      damage: 13, range: 104, startup: 10, active: 4, recovery: 18, pushback: 14, hitstun: 20, spark: 'big' },
  special: { name: 'Special',  damage: 10, range: 150, startup: 14, active: 5, recovery: 26, pushback: 10, hitstun: 16, spark: 'burst' },
};

export function makeFighterDef(kind) {
  if (kind === 'nyx') {
    return {
      kind: 'nyx',
      name: 'NYX',
      title: 'the Storm Rogue',
      color: '#37c8e8',
      dark: '#0e5f7a',
      accent: '#b8f4ff',
      height: 118,
      width: 52,
      walkSpeed: 5.4,
      jumpSpeed: -17.5,
      health: 100,
      moves: {
        jab: { ...MOVES.jab, damage: 5, range: 72, startup: 3, recovery: 7 },
        heavy: { ...MOVES.heavy, damage: 11, range: 96, startup: 8, recovery: 15 },
        special: { ...MOVES.special, name: 'Lightning Dash', damage: 9, range: 190, startup: 12, recovery: 22 },
      },
    };
  }
  return {
    kind: 'kael',
    name: 'KAEL',
    title: 'the Ember Knight',
    color: '#ff7a2a',
    dark: '#7a2d00',
    accent: '#ffd76a',
    height: 142,
    width: 62,
    walkSpeed: 4.2,
    jumpSpeed: -16.5,
    health: 100,
    moves: {
      jab: { ...MOVES.jab, name: 'Ember Jab' },
      heavy: { ...MOVES.heavy, name: 'Heavy Slash' },
      special: { ...MOVES.special, name: 'Fireball' },
    },
  };
}

export function createFighter(def, x, facing) {
  return {
    def,
    x,
    y: STAGE.floorY,
    vx: 0,
    vy: 0,
    facing, // 1 = right, -1 = left
    health: def.health,
    state: 'idle', // idle | walk | jump | block | attack | hit | ko
    stateFrame: 0,
    attackKey: null,
    attackHasHit: false,
    attackLunge: 0,
    blocking: false,
    roundsWon: 0,
    specialCooldown: 0,
    flash: 0,
    walkCycle: 0,
  };
}

export function fighterCenter(f) {
  return { x: f.x, y: f.y - f.def.height / 2 };
}

export function fightersOverlap(a, b) {
  const gap = Math.abs(a.x - b.x);
  return gap < (a.def.width + b.def.width) / 2 + 6;
}
