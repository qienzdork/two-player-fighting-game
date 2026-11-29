// Canvas rendering for Ember Clash: stage, fighters, hit sparks and HUD.
import { STAGE } from './fighters.js';

export function drawBackground(ctx, t) {
  // Dusk sky over a ruined arena — dark, flat tones that never fight the sprites.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#241536');
  sky.addColorStop(0.55, '#4a2340');
  sky.addColorStop(0.8, '#7a3b2e');
  sky.addColorStop(1, '#2a1420');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  // Moon
  ctx.fillStyle = '#f7e8c8';
  ctx.beginPath(); ctx.arc(1120, 78, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(247,232,200,0.25)';
  ctx.beginPath(); ctx.arc(1120, 78, 56, 0, Math.PI * 2); ctx.fill();
  // Distant broken pillars and mountains
  ctx.fillStyle = '#1d1029';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(120, 380); ctx.lineTo(210, 560); ctx.lineTo(330, 420);
  ctx.lineTo(430, 560); ctx.lineTo(560, 360); ctx.lineTo(700, 560); ctx.lineTo(830, 430);
  ctx.lineTo(950, 560); ctx.lineTo(1080, 390); ctx.lineTo(1180, 560); ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 560); ctx.closePath(); ctx.fill();
  // Arena back wall
  ctx.fillStyle = '#33203f';
  ctx.fillRect(0, 500, 1280, 100);
  ctx.fillStyle = '#241731';
  for (let i = 0; i < 16; i++) ctx.fillRect(i * 80 + 4, 505, 72, 8);
  // Braziers with flickering flame
  for (const bx of [90, 1190]) {
    ctx.fillStyle = '#17102a';
    ctx.fillRect(bx - 16, 470, 32, 34);
    const fl = 12 + Math.sin(t / 9 + bx) * 3;
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath(); ctx.moveTo(bx - 10, 470); ctx.quadraticCurveTo(bx, 470 - fl - 14, bx + 10, 470); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(bx - 5, 470); ctx.quadraticCurveTo(bx, 470 - fl, bx + 5, 470); ctx.closePath(); ctx.fill();
  }
  // Floor
  const floor = ctx.createLinearGradient(0, 600, 0, 720);
  floor.addColorStop(0, '#5c4632');
  floor.addColorStop(1, '#2c1e14');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, 1280, 120);
  ctx.fillStyle = '#7a5f42';
  ctx.fillRect(0, 600, 1280, 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(i * 160, 604); ctx.lineTo(i * 160 - 30, 720); ctx.stroke();
  }
}

function drawKnight(ctx, f, t) {
  const c = f.def.color, d = f.def.dark, a = f.def.accent;
  const bob = f.state === 'walk' ? Math.sin(f.walkCycle) * 3 : Math.sin(t / 24) * 1.5;
  const lean = f.state === 'attack' ? f.facing * 8 : 0;
  ctx.save();
  ctx.translate(f.x + lean, f.y - bob);
  ctx.scale(f.facing, 1);
  if (f.flash > 0) ctx.filter = 'brightness(2.2)';
  // Shadow is drawn by the caller on the floor.
  // Legs (armoured greaves)
  ctx.fillStyle = d;
  ctx.fillRect(-14, -52, 12, 52);
  ctx.fillRect(2, -52, 12, 52);
  // Torso plate
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(-22, -118); ctx.lineTo(22, -118); ctx.lineTo(16, -52); ctx.lineTo(-16, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = a;
  ctx.fillRect(-22, -96, 44, 5);
  // Shoulder pauldrons
  ctx.fillStyle = d;
  ctx.beginPath(); ctx.arc(-20, -112, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -112, 12, 0, Math.PI * 2); ctx.fill();
  // Head with horned helm
  ctx.fillStyle = c;
  ctx.fillRect(-11, -142, 22, 26);
  ctx.fillStyle = a;
  ctx.beginPath(); ctx.moveTo(-11, -138); ctx.lineTo(-24, -150); ctx.lineTo(-9, -130); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(11, -138); ctx.lineTo(24, -150); ctx.lineTo(9, -130); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a0f00';
  ctx.fillRect(2, -134, 9, 4); // visor slit
  // Sword arm — extended during attacks
  const ext = f.state === 'attack' ? (f.attackKey === 'jab' ? 26 : f.attackKey === 'heavy' ? 46 : 34) : 6;
  ctx.strokeStyle = d;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(14, -100); ctx.lineTo(20 + ext, -92); ctx.stroke();
  // Greatsword
  ctx.strokeStyle = '#e8e8f0';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(20 + ext, -92); ctx.lineTo(20 + ext + 52, -104); ctx.stroke();
  ctx.strokeStyle = a;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(20 + ext + 52, -104); ctx.lineTo(20 + ext + 64, -108); ctx.stroke();
  // Ember glow at the chest
  ctx.fillStyle = 'rgba(255,180,60,0.85)';
  ctx.beginPath(); ctx.arc(0, -88, 6 + Math.sin(t / 8) * 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawRogue(ctx, f, t) {
  const c = f.def.color, d = f.def.dark, a = f.def.accent;
  const bob = f.state === 'walk' ? Math.abs(Math.sin(f.walkCycle)) * 4 : Math.sin(t / 20) * 2;
  const lean = f.state === 'attack' ? f.facing * 10 : 0;
  ctx.save();
  ctx.translate(f.x + lean, f.y - bob);
  ctx.scale(f.facing, 1);
  if (f.flash > 0) ctx.filter = 'brightness(2.2)';
  // Legs (slim, mid-stride)
  ctx.fillStyle = d;
  ctx.fillRect(-12, -46, 9, 46);
  ctx.fillRect(4, -46, 9, 46);
  // Slim tunic
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(-15, -96); ctx.lineTo(15, -96); ctx.lineTo(10, -46); ctx.lineTo(-10, -46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = a;
  ctx.fillRect(-15, -72, 30, 3);
  // Hooded head with scarf tail
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(0, -106, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d;
  ctx.beginPath(); ctx.moveTo(-13, -108); ctx.quadraticCurveTo(0, -126, 13, -108); ctx.lineTo(13, -98); ctx.lineTo(-13, -98); ctx.closePath(); ctx.fill();
  ctx.fillStyle = a;
  ctx.fillRect(-4, -108, 9, 3); // eyes
  ctx.strokeStyle = a;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-12, -96); ctx.quadraticCurveTo(-26 - Math.sin(t / 7) * 4, -88, -20, -76); ctx.stroke();
  // Twin daggers — extended during attacks
  const ext = f.state === 'attack' ? (f.attackKey === 'jab' ? 22 : f.attackKey === 'heavy' ? 40 : 30) : 4;
  ctx.strokeStyle = '#dfe9ff';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(12, -84); ctx.lineTo(18 + ext, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -70); ctx.lineTo(18 + ext, -64); ctx.stroke();
  // Storm spark at the belt
  ctx.fillStyle = 'rgba(184,244,255,0.9)';
  ctx.beginPath(); ctx.arc(0, -52, 4 + Math.sin(t / 6) * 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFighter(ctx, f, t) {
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(f.x, STAGE.floorY + 8, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (f.state === 'block') {
    ctx.strokeStyle = f.def.accent;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(f.x, f.y - f.def.height / 2, f.def.height * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (f.def.kind === 'kael') drawKnight(ctx, f, t);
  else drawRogue(ctx, f, t);
  if (f.state === 'ko') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(f.x - 46, f.y - f.def.height - 30, 92, 26);
    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DOWN', f.x, f.y - f.def.height - 10);
  }
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const age = 1 - s.life / s.maxLife;
    ctx.globalAlpha = Math.max(0, 1 - age);
    if (s.kind === 'small') {
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath(); ctx.arc(s.x, s.y, 10 + age * 14, 0, Math.PI * 2); ctx.fill();
    } else if (s.kind === 'big') {
      ctx.fillStyle = '#ff9a2a';
      ctx.beginPath(); ctx.arc(s.x, s.y, 16 + age * 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff3c8';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + s.seed;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + Math.cos(a) * (26 + age * 30), s.y + Math.sin(a) * (26 + age * 30));
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#b8f4ff';
      ctx.beginPath(); ctx.arc(s.x, s.y, 20 + age * 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff7a2a';
      ctx.beginPath(); ctx.arc(s.x, s.y, 10 + age * 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawProjectiles(ctx, projectiles) {
  for (const p of projectiles) {
    ctx.fillStyle = p.kind === 'fireball' ? '#ff7a2a' : '#7fe3ff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.kind === 'fireball' ? '#ffd76a' : '#ffffff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawHud(ctx, fighters, combat, round, phase) {
  const barW = 480, barH = 26, y = 28;
  for (let i = 0; i < 2; i++) {
    const f = fighters[i];
    const x = i === 0 ? 40 : 1280 - 40 - barW;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 4, y - 4, barW + 8, barH + 8);
    ctx.fillStyle = '#3a0d0d';
    ctx.fillRect(x, y, barW, barH);
    const frac = Math.max(0, f.health / f.def.health);
    const grad = ctx.createLinearGradient(x, 0, x + barW, 0);
    if (i === 0) { grad.addColorStop(0, '#ff3b30'); grad.addColorStop(1, '#ffb347'); }
    else { grad.addColorStop(0, '#37c8e8'); grad.addColorStop(1, '#7fe3ff'); }
    ctx.fillStyle = grad;
    if (i === 0) ctx.fillRect(x, y, barW * frac, barH);
    else ctx.fillRect(x + barW * (1 - frac), y, barW * frac, barH);
    // Damage flash edge
    ctx.strokeStyle = f.flash > 0 ? '#ffffff' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, barW, barH);
    // Name + round pips
    ctx.fillStyle = f.def.color;
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = i === 0 ? 'left' : 'right';
    ctx.fillText(`${f.def.name} — ${f.def.title}`, i === 0 ? x : x + barW, y + barH + 28);
    for (let p = 0; p < 2; p++) {
      ctx.beginPath();
      ctx.arc((i === 0 ? x + 12 + p * 26 : x + barW - 12 - p * 26), y + barH + 48, 9, 0, Math.PI * 2);
      ctx.fillStyle = p < f.roundsWon ? '#ffd76a' : 'rgba(255,255,255,0.18)';
      ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.stroke();
    }
    // Special cooldown indicator (below the round pips, clear of the moon)
    if (f.specialCooldown > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.fillText('SPECIAL RECHARGING…', i === 0 ? x : x + barW, y + barH + 92);
    }
  }
  // Timer
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath(); ctx.arc(640, 44, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(combat.timeLeft))), 640, 54);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`ROUND ${round}`, 640, 104);
  // Phase banners
  if (phase === 'intro') {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 300, 1280, 90);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
    ctx.fillText(`ROUND ${round}`, 640, 356);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText('FIGHT!', 640, 384 - 0);
  } else if (phase === 'roundEnd') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 290, 1280, 110);
    ctx.fillStyle = combat.winner ? combat.winner.def.color : '#fff';
    ctx.font = 'bold 72px "Trebuchet MS", sans-serif';
    ctx.fillText(combat.winner ? `${combat.winner.def.name} TAKES THE ROUND` : 'TIME UP — DRAW', 640, 360);
  } else if (phase === 'fight') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText('P1: A/D move · W jump · S block · F jab · G heavy · H fireball', 640, 688);
    ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . heavy · / lightning dash', 640, 710);
  }
}
