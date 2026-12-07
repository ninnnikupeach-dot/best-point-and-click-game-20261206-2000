/** Canvas size, palette, walk speed, and HUD geometry for The Clockwork Lighthouse. */

export const VIEW = { w: 960, h: 540 };

export const WALK_SPEED = 156;

export const STORM = {
  start: 8,
  perMove: 3.6,
  perSecond: 0.16,
  cap: 92,
};

export const COLOR = {
  night: "#14101c",
  ink: "#1a120e",
  cream: "#f4e6c8",
  creamDim: "#d9c7a4",
  brass: "#d59a3a",
  brassDark: "#8a5a1e",
  brassLite: "#f0d18a",
  wood: "#6b4228",
  woodDark: "#3e2618",
  woodLight: "#a56b3e",
  wall: "#6e4b3c",
  wallDark: "#3a2926",
  plaster: "#c4a27a",
  scarf: "#b33a3a",
  scarfDark: "#7c2428",
  coat: "#2c3c5c",
  coatLight: "#3e5678",
  skin: "#e0b48a",
  hair: "#2a1a16",
  sea: "#1b3d4a",
  seaDeep: "#102833",
  foam: "#d5e2dc",
  sand: "#8d6a45",
  sandWet: "#5c4634",
  cat: "#e08a3c",
  catDark: "#a85a20",
  hud: "#1a120ee6",
  paper: "#f6edd8",
};

export const UI = {
  inventoryTop: 476,
  lookButton: { x: 14, y: 488, w: 88, h: 40 },
  slotOriginX: 118,
  slotStride: 88,
  slotY: 484,
  slotW: 80,
  slotH: 48,
  endCard: { x: 46, y: 248, w: 560, h: 258 },
  restartButton: { x: 226, y: 456, w: 200, h: 34 },
};

export function dialogueFrame(choosing) {
  if (choosing) return { x: 18, y: 292, w: 924, h: 176 };
  return { x: 18, y: 372, w: 924, h: 96 };
}

export function choiceButtonRects(count) {
  const frame = dialogueFrame(true);
  const gap = 10;
  const padX = 14;
  const inner = frame.w - padX * 2;
  const w = (inner - gap * (Math.max(count, 1) - 1)) / Math.max(count, 1);
  const y = frame.y + frame.h - 46;
  const rects = [];
  for (let i = 0; i < count; i += 1) {
    rects.push({
      x: frame.x + padX + i * (w + gap),
      y,
      w,
      h: 34,
    });
  }
  return rects;
}

export function slotRect(index) {
  return {
    x: UI.slotOriginX + index * UI.slotStride,
    y: UI.slotY,
    w: UI.slotW,
    h: UI.slotH,
  };
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && y >= rect.y && x < rect.x + rect.w && y < rect.y + rect.h;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
