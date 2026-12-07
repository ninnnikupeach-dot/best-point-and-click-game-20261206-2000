/** Painted backdrops, Mina, sparkles, inventory, dialogue, title and ending. */

import { COLOR, UI, VIEW, dialogueFrame, choiceButtonRects, slotRect } from "./config.js";
import { hashString } from "./random.js";
import { isMuted } from "./audio.js";
import {
  ITEMS,
  LINES,
  SCENES,
  findHotspot,
  labelFor,
  visibleHotspots,
} from "./world.js";
import {
  captionFor,
  currentUtterance,
  dialogueIsChoosing,
  formatClock,
  stormPhrase,
} from "./story.js";

const FONT = "Georgia, 'Times New Roman', serif";

export function renderFrame(ctx, state) {
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (state.phase === "title") {
    paintTitle(ctx, state);
    return;
  }
  if (state.sceneId === "workshop") paintWorkshop(ctx, state);
  else if (state.sceneId === "shore") paintShore(ctx, state);
  else paintLampRoom(ctx, state);
  paintMina(ctx, state.mina, state.clock, depthScale(state));
  paintSparkles(ctx, state);
  paintHud(ctx, state);
  paintDialogue(ctx, state);
  if (state.phase !== "ending") paintInventory(ctx, state);
  paintHover(ctx, state);
  if (state.phase === "ending") paintEnding(ctx, state);
}

function depthScale(state) {
  const walk = SCENES[state.sceneId].walk;
  const t = (state.mina.y - walk.y0) / Math.max(1, walk.y1 - walk.y0);
  const clamped = Math.max(0, Math.min(1, t));
  return 0.86 + clamped * 0.2;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function paintWorkshop(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, 360);
  wall.addColorStop(0, "#2a1d24");
  wall.addColorStop(0.45, "#5c4036");
  wall.addColorStop(1, "#7a5342");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.fillStyle = "#4a342c";
  ctx.fillRect(0, 300, VIEW.w, 52);
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "#6b4634" : "#5a3b2c";
    ctx.fillRect(0, 338 + i * 26, VIEW.w, 26);
    ctx.strokeStyle = "rgba(30, 16, 10, 0.35)";
    ctx.beginPath();
    ctx.moveTo(0, 338 + i * 26);
    ctx.lineTo(VIEW.w, 338 + i * 26);
    ctx.stroke();
  }

  ctx.strokeStyle = "#3a2418";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(40, 18);
  ctx.lineTo(40, 330);
  ctx.moveTo(920, 18);
  ctx.lineTo(920, 330);
  ctx.moveTo(40, 28);
  ctx.lineTo(920, 28);
  ctx.stroke();

  paintWindow(ctx, state, 122, 62, 168, 118);
  paintHangingTools(ctx, 250, 78);
  paintRadio(ctx, 312, 176);
  paintCabinet(ctx, state, 430, 150);
  paintWorkbench(ctx, state, 680, 268);
  paintCat(ctx, state, 610, 360);
  paintRopeCoil(ctx, 556, 372);
  paintShoreDoor(ctx, 18, 210);
  paintStairDoor(ctx, state, 808, 128);
  paintPool(ctx, 520, 300, 280, "rgba(240, 190, 110, 0.16)");
  paintMotes(ctx, state);
  paintVignette(ctx);
}

function paintWindow(ctx, state, x, y, w, h) {
  ctx.save();
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 4);
  ctx.fillStyle = "#3e2a22";
  ctx.fill();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#2a2144");
  sky.addColorStop(1, "#c47a55");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  paintRain(ctx, state, 0.55);
  ctx.fillStyle = "rgba(226, 234, 240, 0.4)";
  for (let i = 0; i < 9; i += 1) {
    const dx = 14 + ((i * 41) % (w - 24));
    const dy = 12 + ((i * 23) % (h - 20));
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, 1.3, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = "#d8c3a2";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function paintHangingTools(ctx, x, y) {
  ctx.strokeStyle = "#2a1a14";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 70, y);
  ctx.stroke();
  ctx.fillStyle = "#8d8f96";
  roundRect(ctx, x + 8, y + 8, 8, 36, 2);
  ctx.fill();
  ctx.fillStyle = "#b9b3a4";
  ctx.beginPath();
  ctx.arc(x + 40, y + 22, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLOR.brassDark;
  ctx.beginPath();
  ctx.arc(x + 62, y + 18, 8, 0, Math.PI * 1.4);
  ctx.stroke();
}

function paintRadio(ctx, x, y) {
  roundRect(ctx, x, y, 86, 58, 6);
  ctx.fillStyle = "#5a341f";
  ctx.fill();
  ctx.fillStyle = "#f0d9a0";
  roundRect(ctx, x + 10, y + 12, 40, 22, 3);
  ctx.fill();
  ctx.fillStyle = "#c4552a";
  ctx.beginPath();
  ctx.arc(x + 30, y + 23, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOR.brass;
  ctx.beginPath();
  ctx.arc(x + 66, y + 30, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLOR.brassLite;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 74, y + 8);
  ctx.lineTo(x + 74, y - 18);
  ctx.stroke();
}

function paintCabinet(ctx, state, x, y) {
  roundRect(ctx, x, y, 126, 220, 4);
  ctx.fillStyle = "#3f5a46";
  ctx.fill();
  ctx.strokeStyle = "#24362b";
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!state.flags.cabinetOpen) {
    ctx.beginPath();
    ctx.moveTo(x + 63, y + 8);
    ctx.lineTo(x + 63, y + 210);
    ctx.stroke();
    ctx.fillStyle = COLOR.brass;
    ctx.fillRect(x + 56, y + 110, 8, 14);
    return;
  }
  ctx.fillStyle = "#1c1612";
  ctx.fillRect(x + 10, y + 16, 106, 188);
  ctx.fillStyle = "#6a5038";
  ctx.fillRect(x + 14, y + 70, 98, 6);
  ctx.fillRect(x + 14, y + 128, 98, 6);
  if (!state.flags.oilTaken) paintOilCan(ctx, x + 42, y + 112, 1.05);
  if (!state.flags.clothTaken) paintCloth(ctx, x + 92, y + 114, 1.05);
}

function paintRopeCoil(ctx, x, y) {
  ctx.strokeStyle = "#8d6234";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0.2, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 1, y + 1, 6, 0.4, Math.PI * 1.7);
  ctx.stroke();
  ctx.strokeStyle = "#c4a27a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 2);
  ctx.lineTo(x + 22, y + 10);
  ctx.stroke();
}

function paintWorkbench(ctx, state, x, y) {
  ctx.fillStyle = "#4a2e1e";
  ctx.fillRect(x, y + 28, 200, 16);
  ctx.fillRect(x + 16, y + 44, 14, 70);
  ctx.fillRect(x + 168, y + 44, 14, 70);
  ctx.fillStyle = "#6b4632";
  ctx.fillRect(x + 8, y + 18, 170, 12);
  ctx.fillStyle = "#d9d3c6";
  ctx.fillRect(x + 24, y + 8, 36, 18);
  if (!state.flags.keyTaken) paintKey(ctx, x + 78, y + 20, 1);
}

function paintCat(ctx, state, x, y) {
  void state;
  ctx.fillStyle = "#6b422c";
  roundRect(ctx, x - 10, y + 8, 90, 22, 8);
  ctx.fill();
  ctx.fillStyle = COLOR.cat;
  ctx.beginPath();
  ctx.ellipse(x + 34, y, 32, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 62, y - 8, 14, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOR.catDark;
  ctx.beginPath();
  ctx.moveTo(x + 54, y - 18);
  ctx.lineTo(x + 60, y - 8);
  ctx.lineTo(x + 50, y - 8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 70, y - 16);
  ctx.lineTo(x + 74, y - 6);
  ctx.lineTo(x + 64, y - 8);
  ctx.fill();
  ctx.strokeStyle = COLOR.catDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 8, y - 4, 16, 0.4, 2.4);
  ctx.stroke();
  ctx.fillStyle = "#2a1c14";
  ctx.beginPath();
  ctx.ellipse(x + 66, y - 8, 1.4, 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintShoreDoor(ctx, x, y) {
  roundRect(ctx, x, y, 86, 196, 40);
  ctx.fillStyle = "#4a3428";
  ctx.fill();
  ctx.fillStyle = "#2a1c16";
  roundRect(ctx, x + 10, y + 28, 66, 160, 6);
  ctx.fill();
  ctx.fillStyle = COLOR.brass;
  ctx.beginPath();
  ctx.arc(x + 62, y + 112, 4, 0, Math.PI * 2);
  ctx.fill();
}

function paintStairDoor(ctx, state, x, y) {
  ctx.fillStyle = "#5a4638";
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(x + 20 + i * 8, y + 150 - i * 22, 70, 16);
  }
  roundRect(ctx, x + 36, y, 92, 150, 6);
  ctx.fillStyle = state.flags.doorUnlocked ? "#6d5344" : "#3a2a24";
  ctx.fill();
  ctx.strokeStyle = COLOR.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = COLOR.brass;
  ctx.beginPath();
  ctx.arc(x + 70, y + 84, 5, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.doorUnlocked) {
    ctx.strokeStyle = COLOR.brassLite;
    ctx.beginPath();
    ctx.arc(x + 70, y + 84, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintShore(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, 280);
  sky.addColorStop(0, "#1b1730");
  sky.addColorStop(0.55, "#6a3a4c");
  sky.addColorStop(1, "#e39a62");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.fillStyle = "rgba(255, 214, 160, 0.8)";
  ctx.beginPath();
  ctx.arc(680, 210, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(90, 60, 80, 0.45)";
  ctx.beginPath();
  ctx.ellipse(180, 70, 70, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(300, 90, 90, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  paintSea(ctx, state);
  paintHeadland(ctx);
  paintShip(ctx, 730, 150, state.flags.lampLit ? -0.25 : 0.35);
  paintGulls(ctx, state);
  paintRain(ctx, state, 0.85);

  const sand = ctx.createLinearGradient(0, 300, 0, 540);
  sand.addColorStop(0, "#a07848");
  sand.addColorStop(1, "#5c4634");
  ctx.fillStyle = sand;
  ctx.fillRect(0, 300, VIEW.w, 240);
  paintDock(ctx);
  paintRowboat(ctx, 96, 300);
  paintCrate(ctx, state, 392, 300);
  paintDrift(ctx, 640, 352);
  paintCliffDoor(ctx);
  paintVignette(ctx);
}

function paintSea(ctx, state) {
  const sea = ctx.createLinearGradient(0, 230, 0, 330);
  sea.addColorStop(0, "#1a4a58");
  sea.addColorStop(1, "#0e2c36");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 236, VIEW.w, 100);
  ctx.strokeStyle = "rgba(213, 226, 220, 0.45)";
  ctx.lineWidth = 1.5;
  for (let band = 0; band < 4; band += 1) {
    ctx.beginPath();
    const y = 250 + band * 16;
    for (let x = 0; x <= VIEW.w; x += 12) {
      const wave = Math.sin(x * 0.04 + state.clock * 1.4 + band) * 3;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(220, 232, 226, 0.38)";
  for (let i = 0; i < 6; i += 1) {
    const fx = 70 + i * 150 + Math.sin(state.clock * 0.8 + i) * 10;
    ctx.beginPath();
    ctx.ellipse(fx, 268 + (i % 2) * 12, 20, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHeadland(ctx) {
  ctx.fillStyle = "#2a2438";
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(70, 180);
  ctx.lineTo(120, 210);
  ctx.lineTo(150, 250);
  ctx.fill();
  ctx.fillStyle = "#d8d0c4";
  ctx.fillRect(78, 150, 16, 36);
  ctx.fillStyle = "#3a3348";
  ctx.fillRect(74, 138, 24, 16);
}

function paintShip(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt * 0.15);
  ctx.fillStyle = "#241c28";
  ctx.beginPath();
  ctx.moveTo(-28, 8);
  ctx.lineTo(34, 8);
  ctx.lineTo(24, 22);
  ctx.lineTo(-20, 22);
  ctx.fill();
  ctx.fillRect(4, -16, 6, 26);
  ctx.fillStyle = "#f0d18a";
  ctx.fillRect(-8, 12, 3, 3);
  ctx.fillRect(8, 12, 3, 3);
  ctx.fillRect(18, 12, 3, 3);
  ctx.restore();
}

function paintGulls(ctx, state) {
  ctx.strokeStyle = "#f4efe4";
  ctx.lineWidth = 1.5;
  for (const gull of state.ambience.gulls) {
    const flap = Math.sin(state.clock * 5 + gull.phase);
    const y = gull.y + Math.sin(state.clock * 0.8 + gull.phase) * 4;
    ctx.beginPath();
    ctx.moveTo(gull.x - 8, y);
    ctx.quadraticCurveTo(gull.x - 3, y - 6 * flap, gull.x, y);
    ctx.quadraticCurveTo(gull.x + 3, y - 6 * flap, gull.x + 8, y);
    ctx.stroke();
  }
}

function paintDock(ctx) {
  ctx.fillStyle = "#4a3428";
  for (let i = 0; i < 7; i += 1) {
    ctx.fillRect(40, 318 + i * 8, 280, 5);
  }
  ctx.fillRect(40, 318, 8, 70);
  ctx.fillRect(300, 318, 8, 70);
}

function paintRowboat(ctx, x, y) {
  ctx.fillStyle = "#6b4228";
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.quadraticCurveTo(x + 80, y + 78, x + 170, y + 36);
  ctx.quadraticCurveTo(x + 80, y + 58, x, y + 40);
  ctx.fill();
  ctx.strokeStyle = "#3e2618";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "#d8c7a4";
  ctx.beginPath();
  ctx.moveTo(x + 80, y + 48);
  ctx.lineTo(x + 110, y + 10);
  ctx.stroke();
}

function paintCrate(ctx, state, x, y) {
  ctx.fillStyle = "#8a5a32";
  ctx.fillRect(x, y, 120, 90);
  ctx.strokeStyle = "#3e2618";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 120, 90);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 120, y + 90);
  ctx.moveTo(x + 120, y);
  ctx.lineTo(x, y + 90);
  ctx.stroke();
  ctx.fillStyle = "#efe2c4";
  ctx.font = `12px ${FONT}`;
  ctx.fillText("FRAGILE", x + 36, y + 28);
  if (!state.flags.cogTaken) {
    paintGear(ctx, x + 78, y + 58, state.flags.cogLoose ? 16 : 13, COLOR.brass, state.flags.cogLoose ? 5 : 4);
  }
}

function paintDrift(ctx, x, y) {
  ctx.strokeStyle = "#c2b29a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y + 16);
  ctx.quadraticCurveTo(x + 40, y, x + 90, y + 18);
  ctx.stroke();
  ctx.strokeStyle = "#6f8f72";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 10);
  ctx.lineTo(x + 48, y + 22);
  ctx.stroke();
}

function paintCliffDoor(ctx) {
  ctx.fillStyle = "#3a3344";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(0, 180);
  ctx.lineTo(86, 210);
  ctx.lineTo(86, 340);
  ctx.fill();
  ctx.fillStyle = "#2a1c16";
  roundRect(ctx, 18, 220, 48, 100, 20);
  ctx.fill();
}

function paintLampRoom(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, "#16141e");
  wall.addColorStop(0.5, "#2c3148");
  wall.addColorStop(1, "#1a1c28");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.strokeStyle = "rgba(210, 200, 180, 0.18)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(490, 360, 80 + i * 46, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }

  const floor = ctx.createLinearGradient(0, 360, 0, 540);
  floor.addColorStop(0, "#3a3e4e");
  floor.addColorStop(1, "#23262f");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 360, VIEW.w, 180);

  paintLampWindow(ctx, state);
  paintStairsDown(ctx);
  paintClockwork(ctx, state, 250, 250);
  paintGreatLamp(ctx, state, 510, 300);
  paintLens(ctx, state, 500, 148);
  paintCrank(ctx, 670, 250);
  if (state.flags.lampLit) {
    paintBeam(ctx, 500, 148, -0.05 + Math.sin(state.clock * 0.55) * 0.4);
    paintPool(ctx, 500, 220, 340, "rgba(255, 220, 160, 0.22)");
  }
  paintVignette(ctx);
}

function paintLampWindow(ctx, state) {
  ctx.save();
  roundRect(ctx, 824, 76, 108, 146, 8);
  ctx.fillStyle = "#0e1018";
  ctx.fill();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 76, 0, 222);
  sky.addColorStop(0, "#241833");
  sky.addColorStop(1, "#8a4e48");
  ctx.fillStyle = sky;
  ctx.fillRect(824, 76, 108, 146);
  ctx.fillStyle = "#14343f";
  ctx.fillRect(824, 160, 108, 62);
  paintShip(ctx, 870, 150, state.flags.lampLit ? -0.4 : 0.45);
  if (state.flags.lampLit) {
    ctx.fillStyle = "rgba(255, 230, 180, 0.35)";
    ctx.fillRect(824, 76, 108, 146);
  }
  paintRain(ctx, state, 0.7);
  ctx.restore();
  ctx.strokeStyle = COLOR.brassDark;
  ctx.lineWidth = 4;
  roundRect(ctx, 824, 76, 108, 146, 8);
  ctx.stroke();
}

function paintStairsDown(ctx) {
  ctx.fillStyle = "#3a3e4c";
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(24, 300 - i * 16, 70, 12);
  }
  ctx.fillStyle = "#1a1614";
  roundRect(ctx, 20, 188, 60, 120, 8);
  ctx.fill();
}

function paintClockwork(ctx, state, x, y) {
  paintGear(ctx, x, y, 34, "#b7c0c8", 10);
  paintGear(ctx, x + 58, y + 18, 26, "#d59a3a", 8);
  if (state.flags.cogFitted) {
    paintGear(ctx, x + 96, y + 46, 18, COLOR.brassLite, 5);
  } else {
    ctx.strokeStyle = "rgba(240, 209, 138, 0.7)";
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(x + 96, y + 46, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  paintGear(ctx, x + 20, y + 58, 20, "#8d97a1", 6);
}

function paintGreatLamp(ctx, state, x, y) {
  ctx.fillStyle = "#5c5148";
  ctx.fillRect(x - 28, y + 36, 56, 14);
  roundRect(ctx, x - 18, y - 10, 36, 48, 6);
  ctx.fillStyle = "#2a241e";
  ctx.fill();
  ctx.strokeStyle = COLOR.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (state.flags.lampFilled || state.flags.lampLit) {
    ctx.fillStyle = "rgba(212, 168, 70, 0.85)";
    ctx.fillRect(x - 12, y + 10, 24, 20);
  }
  if (state.flags.lampLit) {
    ctx.fillStyle = "#fff1c4";
    ctx.beginPath();
    ctx.ellipse(x, y - 16, 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 170, 60, 0.55)";
    ctx.beginPath();
    ctx.ellipse(x, y - 20, 14, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#d8c7a4";
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x, y - 18);
    ctx.stroke();
  }
}

function paintLens(ctx, state, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(0, 0, 104, 0, Math.PI * 2);
  ctx.strokeStyle = COLOR.brassDark;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 98, 0, Math.PI * 2);
  ctx.strokeStyle = COLOR.brassLite;
  ctx.lineWidth = 2;
  ctx.stroke();
  const rings = 7;
  for (let i = rings; i >= 1; i -= 1) {
    const radius = 18 + i * 11;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = state.flags.lensPolished
      ? `rgba(214, 236, 240, ${0.25 + i * 0.06})`
      : `rgba(150, 160, 150, ${0.18 + i * 0.04})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  if (!state.flags.lensPolished) {
    ctx.fillStyle = "rgba(180, 176, 150, 0.28)";
    ctx.beginPath();
    ctx.arc(0, 0, 78, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-20, -24, 18, Math.PI * 1.1, Math.PI * 1.8);
    ctx.stroke();
  }
  ctx.restore();
}

function paintCrank(ctx, x, y) {
  ctx.strokeStyle = "#c8ccd2";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.lineTo(x + 30, y + 10);
  ctx.stroke();
  ctx.fillStyle = "#e8e4dc";
  ctx.beginPath();
  ctx.arc(x + 30, y + 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5c5148";
  roundRect(ctx, x - 16, y + 30, 28, 48, 4);
  ctx.fill();
}

function paintBeam(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const glow = ctx.createLinearGradient(0, 0, 620, 0);
  glow.addColorStop(0, "rgba(255, 236, 196, 0.62)");
  glow.addColorStop(1, "rgba(255, 220, 160, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(640, -78);
  ctx.lineTo(640, 78);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintGear(ctx, x, y, radius, fill, hole) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const teeth = 8;
  const steps = teeth * 2;
  for (let i = 0; i < steps; i += 1) {
    const ang = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? radius : radius * 0.78;
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, hole, 0, Math.PI * 2);
  ctx.fillStyle = "#1a140f";
  ctx.fill();
  ctx.restore();
}

function paintPool(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 10, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function paintMotes(ctx, state) {
  for (const mote of state.ambience.motes) {
    const dy = Math.sin(state.clock * 0.7 + mote.phase) * 6;
    ctx.fillStyle = "rgba(255, 226, 180, 0.45)";
    ctx.beginPath();
    ctx.arc(mote.x, mote.y + dy, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintRain(ctx, state, strength) {
  ctx.save();
  ctx.strokeStyle = `rgba(220, 228, 236, ${0.22 * strength})`;
  ctx.lineWidth = 1;
  for (const drop of state.ambience.rain) {
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x + drop.drift * 0.12, drop.y + drop.len);
    ctx.stroke();
  }
  ctx.restore();
}

function paintVignette(ctx) {
  const shade = ctx.createRadialGradient(480, 250, 180, 480, 270, 620);
  shade.addColorStop(0, "rgba(0, 0, 0, 0)");
  shade.addColorStop(1, "rgba(8, 6, 12, 0.45)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function paintMina(ctx, mina, clock, scale) {
  const phase = mina.walkTime * 7;
  const frame = mina.walking ? Math.floor(phase) % 2 : 0;
  const bob = mina.walking
    ? -Math.abs(Math.sin(phase * Math.PI)) * 3.6
    : Math.sin(clock * 1.6) * 0.8;
  const blink = clock % 4.8 > 4.55;
  ctx.save();
  ctx.translate(mina.x, mina.y);
  ctx.scale(mina.facing * scale, scale);
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, -2, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, bob);

  const legShift = mina.walking ? (frame === 0 ? -5 : 5) : 0;
  ctx.fillStyle = "#241810";
  roundRect(ctx, -8 + legShift, -46, 7, 44, 2);
  ctx.fill();
  roundRect(ctx, 1 - legShift, -46, 7, 44, 2);
  ctx.fill();
  ctx.fillStyle = "#3a2418";
  ctx.fillRect(-9 + legShift, -8, 9, 6);
  ctx.fillRect(0 - legShift, -8, 9, 6);

  ctx.fillStyle = COLOR.coat;
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.lineTo(16, -96);
  ctx.lineTo(20, -48);
  ctx.lineTo(-20, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLOR.coatLight;
  ctx.fillRect(-4, -90, 8, 36);

  const arm = mina.walking ? (frame === 0 ? 4 : -4) : 1;
  ctx.strokeStyle = COLOR.coat;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14, -88);
  ctx.lineTo(-18, -62 + arm);
  ctx.moveTo(14, -88);
  ctx.lineTo(18, -64 - arm);
  ctx.stroke();

  const scarfSwing = mina.walking ? (frame === 0 ? 2 : -3) : Math.sin(clock * 1.3);
  ctx.fillStyle = COLOR.scarf;
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.quadraticCurveTo(scarfSwing, -84, 10, -96);
  ctx.lineTo(6, -104);
  ctx.lineTo(-6, -104);
  ctx.fill();
  ctx.fillStyle = COLOR.scarfDark;
  ctx.fillRect(8 + scarfSwing * 0.3, -96, 4, 18);
  ctx.fillStyle = "#e7c56a";
  ctx.fillRect(-2, -100, 8, 2);

  ctx.fillStyle = COLOR.skin;
  ctx.beginPath();
  ctx.arc(0, -112, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOR.hair;
  ctx.beginPath();
  ctx.arc(0, -116, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8, -120, 6, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2a1c16";
  if (blink) {
    ctx.fillRect(-6, -114, 5, 1.2);
    ctx.fillRect(2, -114, 5, 1.2);
  } else {
    ctx.beginPath();
    ctx.arc(-4, -113, 1.3, 0, Math.PI * 2);
    ctx.arc(4, -113, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintSparkles(ctx, state) {
  for (const hotspot of visibleHotspots(state)) {
    const phase = (hashString(hotspot.id) % 628) / 100;
    const pulse = 0.5 + 0.5 * Math.sin(state.clock * 2.2 + phase);
    let alpha = 0.28 + pulse * 0.55;
    if (state.hoverId === hotspot.id) alpha = Math.min(1, alpha + 0.35);
    const cx = hotspot.x + hotspot.w / 2;
    const cy = hotspot.y + 8;
    paintStar(ctx, cx, cy, 5 + pulse * 2, `rgba(240, 209, 138, ${alpha})`);
    paintStar(ctx, cx + 10, cy + 8, 3, `rgba(255, 244, 220, ${alpha * 0.8})`);
  }
}

function paintStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.28, -r * 0.28);
  ctx.lineTo(r, 0);
  ctx.lineTo(r * 0.28, r * 0.28);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.28, r * 0.28);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * 0.28, -r * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintHud(ctx, state) {
  const scene = SCENES[state.sceneId];
  roundRect(ctx, 14, 12, 230, 36, 8);
  ctx.fillStyle = "rgba(28, 18, 14, 0.88)";
  ctx.fill();
  ctx.strokeStyle = COLOR.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = COLOR.cream;
  ctx.font = `18px ${FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(scene.name, 28, 30);

  roundRect(ctx, 742, 10, 204, 56, 8);
  ctx.fillStyle = "rgba(28, 18, 14, 0.88)";
  ctx.fill();
  ctx.strokeStyle = COLOR.brass;
  ctx.stroke();
  paintStormClock(ctx, 770, 38, state);
  ctx.textAlign = "left";
  ctx.fillStyle = COLOR.cream;
  ctx.font = `13px ${FONT}`;
  ctx.fillText(stormPhrase(state.storm), 796, 28);
  ctx.fillStyle = COLOR.creamDim;
  ctx.font = `12px ${FONT}`;
  ctx.fillText(`moves ${state.moves}`, 796, 46);
  if (isMuted()) {
    ctx.fillStyle = COLOR.scarf;
    ctx.fillText("muted", 880, 46);
  }
}

function paintStormClock(ctx, x, y, state) {
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#f4e6c8";
  ctx.fill();
  ctx.strokeStyle = COLOR.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  const turn = (state.storm / 100) * Math.PI * 1.35;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(-Math.PI / 2 + turn) * 11, y + Math.sin(-Math.PI / 2 + turn) * 11);
  ctx.strokeStyle = "#2a1c16";
  ctx.stroke();
}

function paintDialogue(ctx, state) {
  if (!state.dialogue) return;
  const choosing = dialogueIsChoosing(state);
  const frame = dialogueFrame(choosing);
  roundRect(ctx, frame.x, frame.y, frame.w, frame.h, 10);
  ctx.fillStyle = "rgba(22, 14, 12, 0.94)";
  ctx.fill();
  ctx.strokeStyle = COLOR.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const line = currentUtterance(state);
  if (!line) return;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = speakerColor(line.speaker);
  ctx.fillText(line.speaker || "Narration", frame.x + 16, frame.y + 10);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = COLOR.paper;
  const wrapped = wrapText(ctx, line.text, frame.w - 36);
  wrapped.slice(0, choosing ? 3 : 3).forEach((text, index) => {
    ctx.fillText(text, frame.x + 16, frame.y + 30 + index * 20);
  });

  if (!choosing) return;
  const rects = choiceButtonRects(state.dialogue.choices.length);
  state.dialogue.choices.forEach((choice, index) => {
    const rect = rects[index];
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fillStyle = "#3a2a22";
    ctx.fill();
    ctx.strokeStyle = COLOR.brassLite;
    ctx.stroke();
    ctx.fillStyle = COLOR.cream;
    ctx.font = `14px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(choice.label, rect.x + rect.w / 2, rect.y + rect.h / 2);
  });
}

function speakerColor(name) {
  if (name === "Keeper") return COLOR.brassLite;
  if (name === "Pesto") return "#f0a35a";
  if (name === "Narration") return COLOR.creamDim;
  return COLOR.cream;
}

function paintInventory(ctx, state) {
  ctx.fillStyle = "#1a120e";
  ctx.fillRect(0, UI.inventoryTop, VIEW.w, VIEW.h - UI.inventoryTop);
  ctx.strokeStyle = COLOR.brassDark;
  ctx.beginPath();
  ctx.moveTo(0, UI.inventoryTop);
  ctx.lineTo(VIEW.w, UI.inventoryTop);
  ctx.stroke();

  const look = UI.lookButton;
  roundRect(ctx, look.x, look.y, look.w, look.h, 8);
  ctx.fillStyle = state.lookArmed ? "#6a4428" : "#2c2118";
  ctx.fill();
  ctx.strokeStyle = state.lookArmed ? COLOR.brassLite : COLOR.brass;
  ctx.stroke();
  ctx.fillStyle = COLOR.cream;
  ctx.font = `15px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.lookArmed ? "Looking" : "Look", look.x + look.w / 2, look.y + look.h / 2);

  state.inventory.forEach((itemId, index) => {
    const rect = slotRect(index);
    const selected = state.selectedItem === itemId;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fillStyle = selected ? "#4a3218" : "#24180f";
    ctx.fill();
    ctx.strokeStyle = selected ? COLOR.brassLite : "#6b4a2e";
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    paintItemIcon(ctx, itemId, rect.x + rect.w / 2, rect.y + 16);
    ctx.fillStyle = COLOR.cream;
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(ITEMS[itemId].name, rect.x + rect.w / 2, rect.y + 40);
  });

  if (state.selectedItem) {
    const item = ITEMS[state.selectedItem];
    ctx.textAlign = "right";
    ctx.fillStyle = COLOR.creamDim;
    ctx.font = `14px ${FONT}`;
    ctx.fillText(`Using ${item.name}  ·  Esc to put it back`, VIEW.w - 16, 506);
  }
}

function paintItemIcon(ctx, itemId, x, y) {
  if (itemId === "brassKey") paintKey(ctx, x, y, 1);
  else if (itemId === "oilCan") paintOilCan(ctx, x, y, 1);
  else if (itemId === "lensCloth") paintCloth(ctx, x, y, 1);
  else paintGear(ctx, x, y, 11, COLOR.brass, 3);
}

function paintKey(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = COLOR.brass;
  ctx.fillStyle = COLOR.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-8, 0, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(12, 0);
  ctx.stroke();
  ctx.fillRect(6, 0, 3, 4);
  ctx.fillRect(10, 0, 3, 3);
  ctx.restore();
}

function paintOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#6e5830";
  roundRect(ctx, -8, -8, 16, 18, 3);
  ctx.fill();
  ctx.fillStyle = COLOR.brass;
  ctx.fillRect(6, -2, 8, 3);
  ctx.fillRect(-4, -12, 3, 6);
  ctx.restore();
}

function paintCloth(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#efe2c4";
  ctx.beginPath();
  ctx.moveTo(-10, -6);
  ctx.lineTo(8, -8);
  ctx.lineTo(10, 8);
  ctx.lineTo(-8, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#b7a488";
  ctx.beginPath();
  ctx.moveTo(-6, -2);
  ctx.lineTo(6, 4);
  ctx.moveTo(-2, -6);
  ctx.lineTo(2, 8);
  ctx.stroke();
  ctx.restore();
}

function paintHover(ctx, state) {
  const text = captionFor(state);
  if (!text) return;
  ctx.font = `15px ${FONT}`;
  const width = ctx.measureText(text).width;
  const boxW = width + 18;
  const boxH = 26;
  let x = state.pointer.x + 14;
  let y = state.pointer.y - 36;
  const hotspot = state.hoverId ? findHotspot(state.hoverId) : null;
  if (hotspot && !state.selectedItem && !state.lookArmed) {
    x = hotspot.x + hotspot.w / 2 - boxW / 2;
    y = hotspot.y - boxH - 8;
  }
  if (x + boxW > VIEW.w - 8) x = VIEW.w - 8 - boxW;
  if (x < 8) x = 8;
  if (y < 52) y = (hotspot ? hotspot.y + hotspot.h + 6 : state.pointer.y + 16);
  roundRect(ctx, x, y, boxW, boxH, 6);
  ctx.fillStyle = "rgba(20, 12, 10, 0.94)";
  ctx.fill();
  ctx.strokeStyle = COLOR.brassLite;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = COLOR.cream;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 9, y + boxH / 2 + 1);
}

function paintTitle(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#161226");
  sky.addColorStop(0.6, "#5c3048");
  sky.addColorStop(1, "#e09a62");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = "rgba(255, 210, 160, 0.75)";
  ctx.beginPath();
  ctx.arc(760, 250, 34, 0, Math.PI * 2);
  ctx.fill();
  paintSea(ctx, state);
  ctx.fillStyle = "#2a2434";
  ctx.beginPath();
  ctx.moveTo(520, 430);
  ctx.lineTo(620, 250);
  ctx.lineTo(900, 430);
  ctx.fill();
  ctx.fillStyle = "#efe6d4";
  ctx.fillRect(700, 168, 46, 150);
  ctx.fillStyle = "#c4553a";
  ctx.fillRect(700, 210, 46, 16);
  ctx.fillStyle = "#2a3144";
  ctx.fillRect(692, 140, 62, 32);
  ctx.fillStyle = state.clock % 2 > 1 ? "#f0d18a" : "#1a161c";
  ctx.fillRect(708, 148, 30, 16);
  paintShip(ctx, 180, 230, 0.2);
  paintRain(ctx, state, 0.7);
  paintMina(ctx, { x: 610, y: 400, facing: 1, walking: false, walkTime: 0 }, state.clock, 1);

  roundRect(ctx, 48, 78, 470, 360, 14);
  ctx.fillStyle = "rgba(18, 12, 14, 0.82)";
  ctx.fill();
  ctx.strokeStyle = COLOR.brass;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = COLOR.brassLite;
  ctx.font = `18px ${FONT}`;
  ctx.fillText("AN EVENING ON THE HEADLAND", 74, 118);
  ctx.fillStyle = COLOR.cream;
  ctx.font = `40px ${FONT}`;
  wrapText(ctx, "The Clockwork Lighthouse", 420).forEach((text, index) => {
    ctx.fillText(text, 74, 168 + index * 46);
  });
  ctx.font = `18px ${FONT}`;
  ctx.fillStyle = COLOR.creamDim;
  ctx.fillText("A point and click adventure", 74, 268);

  const controls = [
    "Left click — walk, and interact",
    "Right click, or Look — examine",
    "Click an item, then a place — use it",
    "Space — next line     M — mute     Esc — deselect",
  ];
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = COLOR.paper;
  controls.forEach((text, index) => {
    ctx.fillText(text, 74, 306 + index * 22);
  });
  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = COLOR.brassLite;
  ctx.fillText("Click to begin", 74, 408);
  ctx.strokeStyle = COLOR.brass;
  ctx.globalAlpha = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(state.clock * 2));
  ctx.beginPath();
  ctx.moveTo(74, 416);
  ctx.lineTo(230, 416);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function paintEnding(ctx, state) {
  const card = UI.endCard;
  roundRect(ctx, card.x, card.y, card.w, card.h, 12);
  ctx.fillStyle = "rgba(16, 11, 12, 0.9)";
  ctx.fill();
  ctx.strokeStyle = COLOR.brassLite;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = COLOR.brassLite;
  ctx.font = `28px ${FONT}`;
  ctx.textBaseline = "top";
  ctx.fillText("The End", card.x + card.w / 2, card.y + 18);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = COLOR.paper;
  const body = `${LINES.endLead} ${LINES.endClose}`;
  const lines = wrapText(ctx, body, card.w - 48);
  lines.forEach((text, index) => {
    ctx.fillText(text, card.x + card.w / 2, card.y + 64 + index * 22);
  });
  ctx.fillStyle = COLOR.creamDim;
  ctx.font = `15px ${FONT}`;
  ctx.fillText(
    `Moves ${state.moves}    ·    Time ${formatClock(state.elapsed)}`,
    card.x + card.w / 2,
    card.y + 168,
  );
  const button = UI.restartButton;
  roundRect(ctx, button.x, button.y, button.w, button.h, 8);
  ctx.fillStyle = "#6a4424";
  ctx.fill();
  ctx.strokeStyle = COLOR.brassLite;
  ctx.stroke();
  ctx.fillStyle = COLOR.cream;
  ctx.font = `16px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText("Play again", button.x + button.w / 2, button.y + button.h / 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}
