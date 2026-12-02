import { createState, updateEffects } from "./state.js";
import { renderGame } from "./render.js";
import { bindInput } from "./input.js";
import { applyShotState } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = createState();
const params = new URLSearchParams(window.location.search);
applyShotState(state, params.get("shot"));
bindInput(canvas, state);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateEffects(state, dt);
  renderGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.sunstepsState = state;
