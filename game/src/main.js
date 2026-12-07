/** Boot, scale the canvas, and run the evening — or hold a shot frame. */

import { VIEW } from "./config.js";
import { createInput } from "./input.js";
import { ensureAudio, pumpMusic, toggleMute } from "./audio.js";
import {
  advanceTalk,
  clearSelection,
  hoverTarget,
  resolveClick,
  updateSimulation,
  createGameState,
} from "./story.js";
import { renderFrame } from "./render.js";
import { buildShotScene } from "./shots.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const input = createInput(canvas);

const launch = readLaunchParams();
const shotState = launch.shot ? buildShotScene(launch.shot, launch.seed) : null;
const state = shotState || createGameState(launch.seed);

let pixelScale = 1;

function readLaunchParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  const seedText = params.get("seed");
  let seed;
  if (seedText == null || seedText === "") {
    seed = Math.floor(Math.random() * 0x7fffffff) >>> 0;
  } else {
    const parsed = Number(seedText);
    seed = Number.isFinite(parsed) ? parsed >>> 0 : 1;
  }
  return { shot, seed };
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const fit = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  pixelScale = dpr;
  canvas.style.width = `${Math.floor(VIEW.w * fit)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * fit)}px`;
  canvas.width = Math.floor(VIEW.w * dpr);
  canvas.height = Math.floor(VIEW.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function applyKeys(keys) {
  for (const key of keys) {
    if (key === "mute") toggleMute();
    else if (key === "escape") clearSelection(state);
    else if (key === "space") advanceTalk(state);
  }
}

function trackHover() {
  if (state.forcedHover) {
    state.hoverId = state.forcedHover;
    if (state.forcedPointer) state.pointer = state.forcedPointer;
    return;
  }
  state.pointer = { x: input.pointer.x, y: input.pointer.y };
  state.hoverId = hoverTarget(state, input.pointer.x, input.pointer.y);
}

let last = performance.now();

function gameFrame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const clicks = input.consumeClicks();
  const keys = input.consumeKeys();
  if (!state.frozen) {
    applyKeys(keys);
    for (const click of clicks) {
      ensureAudio();
      resolveClick(state, click.x, click.y, click.button);
    }
    updateSimulation(state, dt);
    pumpMusic();
  }
  trackHover();
  ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
  renderFrame(ctx, state);
  requestAnimationFrame(gameFrame);
}

requestAnimationFrame(gameFrame);
