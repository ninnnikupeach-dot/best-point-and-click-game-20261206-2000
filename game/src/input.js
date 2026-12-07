/** Mouse, right-click, hover, and the keyboard (Space, M, Esc). */

import { VIEW } from "./config.js";

export function createInput(canvas) {
  const pointer = { x: VIEW.w / 2, y: VIEW.h / 2, inside: false };
  const clicks = [];
  const keys = [];

  function toView(event) {
    const bounds = canvas.getBoundingClientRect();
    const scaleX = bounds.width === 0 ? 1 : VIEW.w / bounds.width;
    const scaleY = bounds.height === 0 ? 1 : VIEW.h / bounds.height;
    return {
      x: (event.clientX - bounds.left) * scaleX,
      y: (event.clientY - bounds.top) * scaleY,
    };
  }

  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  canvas.addEventListener("pointermove", (event) => {
    const point = toView(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
  });

  canvas.addEventListener("pointerleave", () => {
    pointer.inside = false;
  });

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const point = toView(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
    clicks.push({ x: point.x, y: point.y, button: event.button });
  });

  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    if (event.code === "Space" || event.key === " ") {
      event.preventDefault();
      keys.push("space");
    } else if (event.key === "m" || event.key === "M") {
      keys.push("mute");
    } else if (event.key === "Escape") {
      keys.push("escape");
    }
  });

  return {
    pointer,
    consumeClicks() {
      return clicks.splice(0, clicks.length);
    },
    consumeKeys() {
      return keys.splice(0, keys.length);
    },
  };
}
