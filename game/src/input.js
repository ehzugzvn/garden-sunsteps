import { bedRect } from "./config.js";
import {
  bedAction,
  buySelectedSeed,
  endDay,
  harvestBed,
  plantSelected,
  selectBed,
  selectSeed,
  toggleMirror,
  toggleShade,
  waterBed,
} from "./state.js";
import { playSound } from "./audio.js";

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function inside(point, x, y, w, h) {
  return point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h;
}

export function bindInput(canvas, state) {
  canvas.addEventListener("pointerdown", (event) => {
    const point = canvasPoint(canvas, event);
    let result = null;
    for (let i = 0; i < 6; i++) {
      const rect = bedRect(i);
      if (inside(point, rect.x, rect.y - 22, rect.w, rect.h + 34)) {
        result = bedAction(state, i);
        break;
      }
    }
    if (!result) {
      for (let i = 0; i < 4; i++) {
        if (inside(point, 24 + i * 154, 632, 142, 76)) {
          if (state.selectedSeed === i && event.shiftKey) result = buySelectedSeed(state);
          else {
            selectSeed(state, i);
            result = "plant";
          }
          break;
        }
      }
    }
    if (!result && inside(point, 1006, 632, 78, 76)) result = waterBed(state);
    if (!result && inside(point, 1092, 632, 78, 76)) result = toggleMirror(state);
    if (!result && inside(point, 1178, 632, 78, 76)) result = toggleShade(state);
    if (result) playSound(result);
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    let result = null;
    if (["1", "2", "3", "4"].includes(key)) {
      selectSeed(state, Number(key) - 1);
      result = "plant";
    } else if (key === "w" || key === " ") result = waterBed(state);
    else if (key === "h") result = harvestBed(state);
    else if (key === "p" || key === "enter") result = plantSelected(state);
    else if (key === "b") result = buySelectedSeed(state);
    else if (key === "m") result = toggleMirror(state);
    else if (key === "c") result = toggleShade(state);
    else if (key === "e") result = endDay(state);
    else if (key === "arrowleft" || key === "a") selectBed(state, state.selectedBed % 2 ? state.selectedBed - 1 : state.selectedBed);
    else if (key === "arrowright" || key === "d") selectBed(state, state.selectedBed % 2 ? state.selectedBed : state.selectedBed + 1);
    else if (key === "arrowup") selectBed(state, Math.max(state.selectedBed % 2, state.selectedBed - 2));
    else if (key === "arrowdown" || key === "s") selectBed(state, Math.min(4 + (state.selectedBed % 2), state.selectedBed + 2));
    if (result) playSound(result);
    if ([" ", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) event.preventDefault();
  });
}
