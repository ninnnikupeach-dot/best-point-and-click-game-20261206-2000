/** Frozen title, workshop, and ending scenes for deterministic screenshots. */

import { createGameState } from "./story.js";
import { advanceAmbience } from "./world.js";

const SHOT_STEPS = 90;
const SHOT_DT = 1 / 30;

export function buildShotScene(kind, seed) {
  if (kind === "start") return buildTitleShot(seed);
  if (kind === "play") return buildWorkshopShot(seed);
  if (kind === "end") return buildEndingShot(seed);
  return null;
}

function settleShotClock(state) {
  for (let step = 0; step < SHOT_STEPS; step += 1) {
    advanceAmbience(state.ambience, SHOT_DT, state.rng);
    state.clock += SHOT_DT;
  }
  state.frozen = true;
}

function buildTitleShot(seed) {
  const state = createGameState(seed);
  state.phase = "title";
  settleShotClock(state);
  return state;
}

function buildWorkshopShot(seed) {
  const state = createGameState(seed);
  state.phase = "play";
  state.sceneId = "workshop";
  state.mina.x = 480;
  state.mina.y = 366;
  state.mina.facing = -1;
  state.mina.walking = false;
  state.mina.destX = null;
  state.mina.destY = null;
  state.inventory = ["brassKey", "oilCan"];
  state.flags.keyTaken = true;
  state.flags.oilTaken = true;
  state.flags.cabinetOpen = true;
  state.moves = 7;
  state.storm = 34;
  state.elapsed = 95;
  state.dialogue = {
    lines: [
      {
        speaker: "Keeper",
        text: "The glass is falling, Mina. Oil for the lamp, cloth for the lens, and the cog the shore stole.",
      },
    ],
    index: 0,
    choices: null,
    onChoice: null,
    onDone: null,
  };
  state.forcedHover = "radio";
  state.forcedPointer = { x: 355, y: 208 };
  state.hoverId = "radio";
  state.pointer = { x: 355, y: 208 };
  settleShotClock(state);
  return state;
}

function buildEndingShot(seed) {
  const state = createGameState(seed);
  state.phase = "ending";
  state.sceneId = "lamp";
  state.mina.x = 700;
  state.mina.y = 428;
  state.mina.facing = -1;
  state.flags.cabinetOpen = true;
  state.flags.keyTaken = true;
  state.flags.oilTaken = true;
  state.flags.clothTaken = true;
  state.flags.cogLoose = true;
  state.flags.cogTaken = true;
  state.flags.doorUnlocked = true;
  state.flags.cogFitted = true;
  state.flags.lampFilled = true;
  state.flags.lensPolished = true;
  state.flags.lampLit = true;
  state.flags.seenShore = true;
  state.flags.seenLamp = true;
  state.inventory = ["brassKey", "oilCan", "lensCloth"];
  state.moves = 16;
  state.elapsed = 186;
  state.storm = 78;
  state.dialogue = null;
  settleShotClock(state);
  return state;
}
