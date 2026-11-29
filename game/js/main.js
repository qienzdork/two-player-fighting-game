// Ember Clash — game loop, match flow, demo AI and wiring for menu buttons.
import { makeFighterDef, createFighter, STAGE } from './fighters.js';
import { startRound, tryAttack, resolveAttacks, updateFighterPhysics, advanceFighterState, ROUND_TIME } from './combat.js';
import { drawBackground, drawFighter, drawSparks, drawProjectiles, drawHud } from './render.js';
import { createInputState, attachKeyboard, heldMove, consumeAttack, clearPressed, P1_KEYS, P2_KEYS } from './input.js';
import { createSoundBank } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const menuEl = document.getElementById('menu');
const endEl = document.getElementById('endcard');
const endTitle = document.getElementById('endTitle');
const endSub = document.getElementById('endSub');
const params = new URLSearchParams(location.search);
const demoAuto = params.get('demo') === '1' || params.get('autofight') === '1';

const sound = createSoundBank();
const input = createInputState();
attachKeyboard(input);

const fighters = [
  createFighter(makeFighterDef('kael'), 420, 1),
  createFighter(makeFighterDef('nyx'), 860, -1),
];
let combat = startRound(fighters);
let phase = 'menu'; // menu | intro | fight | roundEnd | matchEnd
let phaseFrame = 0;
let round = 1;
let sparks = [];
let projectiles = [];
let frame = 0;
let demoMode = false;
let lastTick = performance.now();
let accumulator = 0;
const STEP = 1000 / 60;

function showMenu() {
  phase = 'menu';
  menuEl.classList.remove('hidden');
  endEl.classList.add('hidden');
  combat = startRound(fighters);
  fighters[0].roundsWon = 0;
  fighters[1].roundsWon = 0;
  round = 1;
}

function beginMatch(demo) {
  demoMode = demo;
  menuEl.classList.add('hidden');
  endEl.classList.add('hidden');
  fighters[0].roundsWon = 0;
  fighters[1].roundsWon = 0;
  round = 1;
  startNewRound();
  sound.unlock();
}

function startNewRound() {
  combat = startRound(fighters);
  sparks = [];
  projectiles = [];
  phase = 'intro';
  phaseFrame = 0;
  sound.round();
}

function endRound() {
  const winner = combat.winner;
  if (winner) winner.roundsWon += 1;
  phase = 'roundEnd';
  phaseFrame = 0;
  if (winner) sound.ko();
  if (winner && winner.roundsWon >= 2) {
    setTimeout(() => showMatchEnd(winner), 1600);
  } else if (!winner) {
    setTimeout(() => startNewRound(), 1600);
  } else {
    setTimeout(() => { round += 1; startNewRound(); }, 1600);
  }
}

function showMatchEnd(winner) {
  phase = 'matchEnd';
  endTitle.textContent = `${winner.def.name} WINS THE MATCH`;
  endTitle.style.color = winner.def.color;
  endSub.textContent = `${winner.roundsWon} – ${fighters[1 - fighters.indexOf(winner)].roundsWon} · ${winner.def.title} takes the crown`;
  endEl.classList.remove('hidden');
  sound.win();
}

// Simple demo AI: walks toward the foe, attacks in range, blocks sometimes, jumps rarely.
function demoBrain(self, foe, seed) {
  const dist = Math.abs(self.x - foe.x);
  const r = Math.random();
  const mv = { dir: 0, jump: false, block: false };
  if (self.state === 'hit' || self.state === 'attack' || self.state === 'ko') return mv;
  if (foe.state === 'attack' && dist < 190 && r < 0.35) { mv.block = true; return mv; }
  if (dist > 110) mv.dir = self.x < foe.x ? 1 : -1;
  else if (r < 0.55) return mv; // in range: strike
  if (r < 0.04) mv.jump = true;
  return mv;
}

function demoAttack(self, foe) {
  if (self.state !== 'idle' && self.state !== 'walk') return;
  const dist = Math.abs(self.x - foe.x);
  const r = Math.random();
  if (dist < 200 && r < 0.5) {
    const pick = r < 0.25 ? 'jab' : r < 0.4 ? 'heavy' : 'special';
    if (tryAttack(self, pick)) sound.swing();
  }
}

function applyPlayerControls(f, keys, foe, isDemo) {
  if (f.state === 'ko' || phase !== 'fight') return;
  let mv;
  if (isDemo) {
    mv = demoBrain(f, foe, frame);
    demoAttack(f, foe);
  } else {
    mv = heldMove(input, keys);
    const atk = consumeAttack(input, keys);
    if (atk && tryAttack(f, atk)) sound.swing();
  }
  if (f.state === 'attack' || f.state === 'hit') return;
  f.blocking = false;
  if (f.y >= STAGE.floorY && mv.block && !mv.dir) {
    f.state = 'block';
    f.stateFrame = 0;
    f.blocking = true;
    return;
  }
  if (f.state === 'block') { f.state = 'idle'; f.stateFrame = 0; }
  if (mv.jump && f.y >= STAGE.floorY) {
    f.vy = f.def.jumpSpeed;
    f.state = 'jump';
    f.stateFrame = 0;
    sound.jump();
  }
  if (mv.dir !== 0 && f.y >= STAGE.floorY) {
    f.x += mv.dir * f.def.walkSpeed;
    f.state = 'walk';
    f.walkCycle += 0.35;
  } else if (f.y >= STAGE.floorY && f.state === 'walk') {
    f.state = 'idle';
    f.stateFrame = 0;
  }
}

function spawnProjectile(attacker) {
  const kind = attacker.def.kind === 'kael' ? 'fireball' : 'bolt';
  projectiles.push({
    kind,
    x: attacker.x + attacker.facing * 60,
    y: attacker.y - attacker.def.height * 0.6,
    vx: attacker.facing * 11,
    owner: attacker,
    life: 70,
  });
}

function updateProjectiles() {
  for (const p of projectiles) {
    p.x += p.vx;
    p.life -= 1;
    const foe = p.owner === fighters[0] ? fighters[1] : fighters[0];
    const hit = Math.abs(p.x - foe.x) < foe.def.width / 2 + 10
      && p.y > foe.y - foe.def.height && p.y < foe.y && foe.state !== 'ko';
    if (hit) {
      const blocked = foe.blocking;
      foe.health = Math.max(0, foe.health - (blocked ? 2 : 8));
      foe.flash = 6;
      foe.vx = p.vx > 0 ? 6 : -6;
      sparks.push({ x: p.x, y: p.y, kind: 'burst', life: 14, maxLife: 14, seed: Math.random() * 6 });
      if (foe.health <= 0) {
        foe.state = 'ko';
        combat.roundOver = true;
        combat.winner = p.owner;
      } else if (!blocked) {
        foe.state = 'hit';
        foe.stateFrame = 0;
      }
      sound.hitBurst();
      p.life = 0;
    }
    if (p.x < 20 || p.x > 1260) p.life = 0;
  }
  projectiles = projectiles.filter((p) => p.life > 0);
}

function tick() {
  frame += 1;
  if (phase === 'fight' && combat.hitStop > 0) {
    combat.hitStop -= 1;
    return; // hit-stop: freeze the action for a few frames
  }
  if (phase === 'intro') {
    phaseFrame += 1;
    if (phaseFrame > 90) { phase = 'fight'; phaseFrame = 0; }
  } else if (phase === 'fight') {
    combat.timeLeft -= 1 / 60;
    if (combat.timeLeft <= 0) {
      combat.timeLeft = 0;
      combat.roundOver = true;
      combat.winner = fighters[0].health === fighters[1].health ? null
        : fighters[0].health > fighters[1].health ? fighters[0] : fighters[1];
      endRound();
    }
  } else if (phase === 'roundEnd' || phase === 'matchEnd') {
    phaseFrame += 1;
  }
  // Controls (live in fight, and demo AI also idles on the menu screen)
  const live = phase === 'fight' || phase === 'menu' || phase === 'intro';
  if (live) {
    applyPlayerControls(fighters[0], P1_KEYS, fighters[1], demoMode || phase === 'menu');
    applyPlayerControls(fighters[1], P2_KEYS, fighters[0], demoMode || phase === 'menu');
  }
  if (phase === 'fight') {
    for (const [a, d] of [[fighters[0], fighters[1]], [fighters[1], fighters[0]]]) {
      if (a.state === 'attack' && a.attackKey === 'special'
        && a.stateFrame === a.def.moves.special.startup && !a.attackHasHit) {
        spawnProjectile(a);
        a.attackHasHit = true;
      }
      const hit = resolveAttacks(a, d, combat);
      if (hit) {
        sparks.push({ x: hit.x, y: hit.y, kind: hit.spark, life: 16, maxLife: 16, seed: Math.random() * 6 });
        if (hit.blocked) sound.block();
        else if (hit.spark === 'big') sound.hitBig();
        else if (hit.spark === 'burst') sound.hitBurst();
        else sound.hitSmall();
        if (hit.ko) endRound();
      }
    }
    updateProjectiles();
    if (combat.roundOver && phase === 'fight') endRound();
  }
  for (const f of fighters) {
    updateFighterPhysics(f, f === fighters[0] ? fighters[1] : fighters[0]);
    advanceFighterState(f);
  }
  for (const s of sparks) s.life -= 1;
  sparks = sparks.filter((s) => s.life > 0);
  if (combat.shake > 0) combat.shake -= 1;
  clearPressed(input);
}

function render() {
  ctx.save();
  if (combat.shake > 0) {
    ctx.translate((Math.random() - 0.5) * combat.shake, (Math.random() - 0.5) * combat.shake);
  }
  drawBackground(ctx, frame);
  drawProjectiles(ctx, projectiles);
  // Draw the farther fighter first so the nearer one overlaps naturally.
  const order = [...fighters].sort((a, b) => a.y - b.y);
  for (const f of order) drawFighter(ctx, f, frame);
  drawSparks(ctx, sparks);
  ctx.restore();
  drawHud(ctx, fighters, combat, round, phase);
  if (phase === 'matchEnd') {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function loop(now) {
  accumulator += now - lastTick;
  lastTick = now;
  let steps = 0;
  while (accumulator >= STEP && steps < 4) {
    tick();
    accumulator -= STEP;
    steps += 1;
  }
  if (steps === 4) accumulator = 0;
  render();
  requestAnimationFrame(loop);
}

document.getElementById('startBtn').addEventListener('click', () => beginMatch(false));
document.getElementById('demoBtn').addEventListener('click', () => beginMatch(true));
document.getElementById('rematchBtn').addEventListener('click', () => beginMatch(demoMode));
document.getElementById('menuBtn').addEventListener('click', showMenu);
input.onKeyDown = (code) => {
  if (code === 'KeyR' && (phase === 'fight' || phase === 'roundEnd' || phase === 'matchEnd')) beginMatch(demoMode);
  if (code === 'KeyM') sound.toggleMute();
  if (code === 'Enter' && phase === 'menu') beginMatch(false);
};

if (demoAuto) beginMatch(true);
requestAnimationFrame(loop);
