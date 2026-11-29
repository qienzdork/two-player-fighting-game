// Ember Clash entry program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository to /output
// (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(src: string, dest: string): void {
  if (!existsSync(src)) throw new Error(`entry program: missing ${src}`);
  cpSync(src, dest, { recursive: true });
}

function listFiles(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) found.push(...listFiles(p).map((f) => join(name, f)));
    else found.push(name);
  }
  return found;
}

// Main hand-in: empty the output dir (never delete it: in the grader it is
// a bind mount, and deleting it throws EBUSY), copy the game and its
// screenshots in, then write the dossier buildDossier derives from exactly
// those files.
function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  for (const name of readdirSync(outDir)) rmSync(join(outDir, name), { recursive: true, force: true });
  copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
  copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const gameFiles = listFiles(join(outDir, 'game'));
  const shotFiles = listFiles(join(outDir, 'screenshots'));
  console.log(`Ember Clash handed in: ${gameFiles.length} game files, ${shotFiles.length} screenshots, dossier ${dossier.length} bytes -> ${outDir}`);
}

handIn();
