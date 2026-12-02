export const VIEW = { width: 1280, height: 720 };
export const TOP_HUD = 96;
export const BOTTOM_HUD = 596;
export const BED_W = 430;
export const BED_H = 84;
export const TERRACE_Y = [196, 322, 448];
export const BED_X = [118, 706];
export const COLORS = {
  ink: "#17352f",
  panel: "#123c3a",
  panel2: "#0d2f31",
  cream: "#fff4d6",
  gold: "#ffc94d",
  leaf: "#2e9e62",
  soil: "#6b3f27",
  soilWet: "#4a2b1d",
  stone: "#b98a5e",
  stoneDark: "#8a5f3f",
  skyTop: "#7ed3f7",
  skyBottom: "#fff0bd",
};
export function bedRect(index) {
  const terrace = Math.floor(index / 2);
  const side = index % 2;
  return { x: BED_X[side], y: TERRACE_Y[terrace], w: BED_W, h: BED_H, terrace, side };
}
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
export function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
