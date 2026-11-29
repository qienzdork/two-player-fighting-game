[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/qienzdork/two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/qienzdork/two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember Clash — Two-Player Fighting Game

An original two-player fighting game that runs offline in a desktop browser
from static files. Kael the Ember Knight faces Nyx the Storm Rogue in a dusk
arena: best of 3 rounds, 60-second timer, health bars, round pips, hit-stop,
screen shake, hit sparks and synthesised WebAudio sound effects.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically).
Click **FIGHT** to start, **WATCH DEMO FIGHT** to see the two fighters duel
on their own, **REMATCH** (or press `R`) to fight again.

| | Player 1 — Kael | Player 2 — Nyx |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (hold) | ↓ (hold) |
| Jab (fast, short) | F | , |
| Heavy (slow, long) | G | . |
| Special (fireball / lightning dash) | H | / |

Kael hits harder and reaches further; Nyx is faster with a quicker jab and a
long-range lightning dash. Blocking cuts damage to a quarter. A round ends by
KO or when the timer runs out (higher health wins); first to 2 round wins
takes the match.

## Structure

- `game/js/fighters.js` — roster and move data (reach, damage, recovery)
- `game/js/combat.js` — attacks, blocking, hit-stop, rounds and timer
- `game/js/render.js` — canvas stage, fighters, sparks and HUD
- `game/js/input.js` — keyboard state for both players
- `game/js/audio.js` — WebAudio oscillator sound effects
- `game/js/main.js` — game loop, match flow and demo AI
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes the dossier
