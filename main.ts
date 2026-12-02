// Sunny Patch — the entry program (Node 22, standard library only).
// The game is the static game/ folder beside this file, plain files a
// desktop browser loads offline. This program hands it in: it copies
// game/ and screenshots/ into the output directory and writes
// dossier.json, the summary the judge reads, with the vendored
// make.fun dossier library. It runs twice and both runs must write
// the same bytes, so it only copies files and builds the dossier.
//
// Serve the game locally with `node serve.ts`, then open
// http://localhost:8080. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the sealed scorer enforces: the dossier text cap shapes
// the bytes; the rest refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(out, caps));
  // The dossier the judge reads has its own cap: refuse loudly rather
  // than hand in an over-long one the gate would reject.
  if (statSync(dossierPath).size > DOSSIER_MAX_BYTES) {
    console.error(`main.ts: dossier.json is over its ${DOSSIER_MAX_BYTES} byte cap`);
    process.exitCode = 1;
  }
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
