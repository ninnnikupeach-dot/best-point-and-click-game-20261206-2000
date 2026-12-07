/**
 * Hand-in program for The Clockwork Lighthouse.
 * Copies the game and screenshots next to this file into the output directory,
 * then writes dossier.json via the bundled dossier builder.
 *
 * Run:
 * mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
 */

import { writeFileSync } from "node:fs";
import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

async function copyBeside(name: string): Promise<void> {
  const source = path.join(here, name);
  const destination = path.join(outputDir, name);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(source, destination, { recursive: true });
}

async function handIn(): Promise<void> {
  await mkdir(outputDir, { recursive: true });
  await copyBeside("game");
  await copyBeside("screenshots");
  const dossier = await buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(path.join(outputDir, "dossier.json"), dossier);
}

try {
  await handIn();
} catch (err) {
  if (err instanceof DossierError) {
    process.stderr.write(`${err.message}\n`);
    process.exit(1);
  }
  throw err;
}
