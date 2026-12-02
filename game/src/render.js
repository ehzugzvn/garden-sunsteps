import { BED_H, BED_W, COLORS, VIEW, bedRect, clamp, roundedRect } from "./config.js";
import { CROPS, cropStage, isReady } from "./crops.js";
import { SEASONS, seasonDay, weatherForDay } from "./seasons.js";
import { currentSeason, effectiveSun } from "./state.js";

function text(ctx, value, x, y, size = 18, color = COLORS.cream, align = "left", weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, Segoe UI, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, fill = COLORS.panel, stroke = "rgba(255,244,214,.28)") {
  roundedRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawSky(ctx, state) {
  const season = SEASONS[currentSeason(state)];
  const gradient = ctx.createLinearGradient(0, 96, 0, 596);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(0.58, "#c9f2d8");
  gradient.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 96, VIEW.width, 500);

  ctx.fillStyle = "rgba(255,255,255,.82)";
  for (const [x, y, s] of [[170, 145, 1], [430, 128, 0.75], [760, 142, 0.9]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 58 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 42 * s, y + 4 * s, 44 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 44 * s, y + 6 * s, 40 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#5f9e7a";
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.lineTo(210, 210);
  ctx.lineTo(390, 390);
  ctx.lineTo(590, 190);
  ctx.lineTo(820, 410);
  ctx.lineTo(1030, 225);
  ctx.lineTo(1280, 430);
  ctx.lineTo(1280, 596);
  ctx.lineTo(0, 596);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.5)";
  ctx.beginPath();
  ctx.moveTo(548, 232);
  ctx.lineTo(590, 190);
  ctx.lineTo(636, 234);
  ctx.lineTo(604, 224);
  ctx.lineTo(590, 244);
  ctx.lineTo(572, 222);
  ctx.closePath();
  ctx.fill();

  const sx = season.sunX;
  const sy = season.sunY;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.strokeStyle = "rgba(255,190,45,.85)";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + state.time * 0.08;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 48, Math.sin(a) * 48);
    ctx.lineTo(Math.cos(a) * 68, Math.sin(a) * 68);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffd84d";
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff0a6";
  ctx.beginPath();
  ctx.arc(-10, -10, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBeam(ctx, x1, y1, x2, y2, width, alpha = 0.2) {
  ctx.save();
  ctx.fillStyle = `rgba(255,216,77,${alpha})`;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - width, y2);
  ctx.lineTo(x2 + width, y2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTerraces(ctx, state) {
  const season = SEASONS[currentSeason(state)];
  for (let terrace = 0; terrace < 3; terrace++) {
    const y = [196, 322, 448][terrace];
    drawBeam(ctx, season.sunX, season.sunY + 30, 330, y + 42, 150, terrace === 0 ? 0.2 : 0.1);
    if (state.mirrors[terrace]) {
      drawBeam(ctx, season.sunX, season.sunY + 28, 640, y + 28, 34, 0.28);
      drawBeam(ctx, 640, y + 28, 920, y + 42, 135, 0.3);
    }
    ctx.fillStyle = terrace % 2 ? "#79b66a" : "#8cc46f";
    roundedRect(ctx, 54, y - 18, 1172, 118, 22);
    ctx.fill();
    ctx.fillStyle = COLORS.stone;
    roundedRect(ctx, 54, y + 78, 1172, 34, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(90,55,32,.45)";
    ctx.lineWidth = 2;
    for (let x = 86; x < 1210; x += 74) {
      ctx.beginPath();
      ctx.moveTo(x, y + 80);
      ctx.lineTo(x + 24, y + 110);
      ctx.stroke();
    }
    text(ctx, `TERRACE ${terrace + 1}`, 74, y - 2, 15, "#17352f", "left", 900);
    text(ctx, `${effectiveSun(state, terrace * 2)}☀`, 330, y - 2, 15, "#17352f", "center", 900);
    text(ctx, `${effectiveSun(state, terrace * 2 + 1)}☀`, 920, y - 2, 15, "#17352f", "center", 900);
  }
}

function drawPlant(ctx, crop, stage, x, y, scale, ready, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (ready) {
    ctx.fillStyle = "rgba(255,216,77,.38)";
    ctx.beginPath();
    ctx.arc(0, -28, 34 + Math.sin(time * 5 + x) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  if (stage === "Seed") {
    ctx.fillStyle = crop.accent;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(dx, -3, 6, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(-8, -18, -17, -20);
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(8, -20, 18, -22);
    ctx.stroke();
  } else {
    const h = stage === "Sprout" ? 34 : stage === "Growing" ? 54 : 66;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -h * 0.55, 0, -h);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rot] of [[-18, -h * 0.45, -0.7], [18, -h * 0.58, 0.7], [-15, -h * 0.78, -0.45], [15, -h * 0.88, 0.45]]) {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (stage === "Growing" || stage === "READY") {
      ctx.fillStyle = crop.fruit;
      const fruitCount = stage === "READY" ? 5 : 3;
      for (let i = 0; i < fruitCount; i++) {
        const fx = [-22, 0, 22, -12, 13][i];
        const fy = [-h + 8, -h - 4, -h + 9, -h + 27, -h + 28][i];
        ctx.beginPath();
        ctx.arc(fx, fy, stage === "READY" ? 11 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.beginPath();
        ctx.arc(fx - 3, fy - 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, index) {
  const rect = bedRect(index);
  const bed = state.beds[index];
  const crop = bed.crop === null ? null : CROPS[bed.crop];
  const stage = cropStage(bed);
  const ready = isReady(bed);
  roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 18);
  ctx.fillStyle = bed.moisture > 58 ? COLORS.soilWet : COLORS.soil;
  ctx.fill();
  ctx.strokeStyle = index === state.selectedBed ? COLORS.gold : "#3f2718";
  ctx.lineWidth = index === state.selectedBed ? 6 : 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,220,170,.22)";
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 18, rect.y + i * 20);
    ctx.lineTo(rect.x + rect.w - 18, rect.y + i * 20);
    ctx.stroke();
  }
  if (bed.shade) {
    ctx.fillStyle = "rgba(39,116,137,.42)";
    roundedRect(ctx, rect.x + 8, rect.y - 20, rect.w - 16, 34, 12);
    ctx.fill();
    ctx.strokeStyle = "#dff7ff";
    ctx.lineWidth = 2;
    for (let x = rect.x + 34; x < rect.x + rect.w - 20; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, rect.y - 18);
      ctx.lineTo(x - 18, rect.y + 12);
      ctx.stroke();
    }
    text(ctx, "SHADE CLOTH", rect.x + rect.w / 2, rect.y - 3, 14, "#ffffff", "center", 900);
  }
  if (crop) {
    for (let i = 0; i < 5; i++) {
      drawPlant(ctx, crop, stage, rect.x + 112 + i * 64, rect.y + 66, 0.92, ready, state.time + i);
    }
  } else {
    text(ctx, "EMPTY BED — click to plant", rect.x + rect.w / 2, rect.y + 42, 22, "rgba(255,244,214,.82)", "center", 900);
  }
  panel(ctx, rect.x + 88, rect.y + rect.h - 25, 190, 34, "rgba(13,47,49,.92)", "rgba(255,244,214,.2)");
  const label = crop ? `${crop.name} • ${stage}` : `Bed ${index + 1} • Empty`;
  text(ctx, label, rect.x + 100, rect.y + rect.h - 8, 15, ready ? "#ffe08a" : COLORS.cream, "left", 900);
  panel(ctx, rect.x + rect.w - 150, rect.y + rect.h - 25, 138, 34, "rgba(13,47,49,.92)", "rgba(255,244,214,.2)");
  text(ctx, `💧${Math.round(bed.moisture)}%  ☀${effectiveSun(state, index)}`, rect.x + rect.w - 81, rect.y + rect.h - 8, 16, "#dff7ff", "center", 900);
  ctx.fillStyle = "rgba(255,255,255,.22)";
  roundedRect(ctx, rect.x + 18, rect.y + 10, 118, 10, 5);
  ctx.fill();
  ctx.fillStyle = "#48c7e8";
  roundedRect(ctx, rect.x + 18, rect.y + 10, 118 * clamp(bed.moisture / 100, 0, 1), 10, 5);
  ctx.fill();
}

function drawMirror(ctx, state, terrace) {
  const y = [196, 322, 448][terrace];
  const x = 640;
  ctx.strokeStyle = "#6b4427";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, y + 78);
  ctx.lineTo(x, y + 18);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y + 24);
  ctx.rotate(state.mirrors[terrace] ? -0.55 : 0.25);
  roundedRect(ctx, -34, -24, 68, 48, 10);
  ctx.fillStyle = state.mirrors[terrace] ? "#dff7ff" : "#9db3ad";
  ctx.fill();
  ctx.strokeStyle = "#7a4b22";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-20, 14);
  ctx.lineTo(16, -16);
  ctx.stroke();
  ctx.restore();
  panel(ctx, x - 48, y + 76, 96, 26, "rgba(13,47,49,.9)");
  text(ctx, state.mirrors[terrace] ? "MIRROR ON" : "MIRROR OFF", x, y + 89, 13, state.mirrors[terrace] ? "#ffe08a" : COLORS.cream, "center", 900);
}

function drawGardener(ctx, state) {
  const rect = bedRect(state.selectedBed);
  const x = 70;
  const y = rect.y + 104;
  const bob = Math.sin(state.time * 3) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(0.86, 0.86);
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.beginPath();
  ctx.ellipse(4, 8, 38, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#274b63";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-16, 4);
  ctx.moveTo(12, -34);
  ctx.lineTo(22, 4);
  ctx.stroke();
  ctx.fillStyle = "#ff7a45";
  roundedRect(ctx, -25, -82, 52, 54, 16);
  ctx.fill();
  ctx.fillStyle = "#ffd9b3";
  ctx.beginPath();
  ctx.arc(1, -98, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.ellipse(1, -116, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  roundedRect(ctx, -24, -136, 50, 24, 10);
  ctx.fill();
  ctx.fillStyle = "#17352f";
  ctx.beginPath();
  ctx.arc(-8, -99, 3, 0, Math.PI * 2);
  ctx.arc(11, -99, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#17352f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(2, -91, 9, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.strokeStyle = "#ffd9b3";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(22, -70);
  ctx.lineTo(58, -48);
  ctx.stroke();
  ctx.save();
  ctx.translate(72, -42);
  ctx.rotate(state.time < state.wateringUntil ? -0.42 : -0.12);
  ctx.fillStyle = "#c98b2d";
  roundedRect(ctx, -24, -18, 48, 38, 10);
  ctx.fill();
  ctx.fillStyle = "#8a5a17";
  ctx.beginPath();
  ctx.moveTo(20, -8);
  ctx.lineTo(58, -24);
  ctx.lineTo(64, -12);
  ctx.lineTo(24, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a5a17";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-24, 0, 17, Math.PI * 0.55, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();
  if (state.time < state.wateringUntil) {
    ctx.fillStyle = "#48c7e8";
    for (let i = 0; i < 22; i++) {
      const dx = 118 + (i % 6) * 13;
      const dy = -58 + ((state.time * 150 + i * 17) % 58);
      ctx.beginPath();
      ctx.ellipse(dx, dy, 3.5, 6, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTopHud(ctx, state) {
  ctx.fillStyle = COLORS.panel2;
  ctx.fillRect(0, 0, VIEW.width, 96);
  text(ctx, "SUNSTEPS", 28, 30, 34, "#ffe08a", "left", 950);
  text(ctx, "Terraced Light Garden", 30, 66, 17, COLORS.cream, "left", 800);
  const season = currentSeason(state);
  SEASONS.forEach((item, i) => {
    const x = 330 + i * 132;
    panel(ctx, x, 14, 118, 52, i === season ? "#f4c542" : "rgba(255,255,255,.1)", i === season ? "#fff4d6" : "rgba(255,244,214,.22)");
    text(ctx, `${item.icon} ${item.name}`, x + 59, 40, 17, i === season ? "#17352f" : COLORS.cream, "center", 950);
  });
  text(ctx, `SEASON CALENDAR  •  Day ${state.day}/28  •  ${SEASONS[season].name} day ${seasonDay(state.day)}/7`, 594, 82, 16, "#dff7ff", "center", 900);
  const weather = weatherForDay(state.day);
  panel(ctx, 884, 14, 170, 52, "rgba(255,255,255,.1)");
  text(ctx, `${weather.icon} ${weather.name}`, 969, 40, 19, COLORS.cream, "center", 900);
  panel(ctx, 1072, 14, 180, 52, "#f4c542");
  text(ctx, `● ${state.coins} COINS`, 1162, 40, 22, "#17352f", "center", 950);
}

function drawCropIcon(ctx, crop, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(0, 4, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(-9, -14, 13, 6, -0.6, 0, Math.PI * 2);
  ctx.ellipse(10, -15, 13, 6, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.6)";
  ctx.beginPath();
  ctx.arc(-6, -2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBottomHud(ctx, state) {
  ctx.fillStyle = COLORS.panel2;
  ctx.fillRect(0, 596, VIEW.width, 124);
  text(ctx, "SEED INVENTORY", 28, 616, 16, "#ffe08a", "left", 950);
  CROPS.forEach((crop, i) => {
    const x = 24 + i * 154;
    panel(ctx, x, 632, 142, 76, i === state.selectedSeed ? "#fff4d6" : "rgba(255,255,255,.1)", i === state.selectedSeed ? COLORS.gold : "rgba(255,244,214,.22)");
    drawCropIcon(ctx, crop, x + 30, 664, 0.9);
    text(ctx, crop.name, x + 54, 650, 13, i === state.selectedSeed ? "#17352f" : COLORS.cream, "left", 950);
    text(ctx, `x${state.seeds[i]}  ${crop.days}d ☀${crop.sunNeed}`, x + 56, 674, 14, i === state.selectedSeed ? "#17352f" : "#dff7ff", "left", 900);
    text(ctx, `${i + 1} select • B buy ${crop.seedCost}`, x + 71, 696, 12, i === state.selectedSeed ? "#6b4427" : "rgba(255,244,214,.78)", "center", 800);
  });
  text(ctx, "HARVEST BASKET", 660, 616, 16, "#ffe08a", "left", 950);
  CROPS.forEach((crop, i) => {
    const x = 656 + i * 82;
    panel(ctx, x, 632, 72, 76, "rgba(255,255,255,.1)");
    drawCropIcon(ctx, crop, x + 36, 660, 0.82);
    text(ctx, `x${state.harvest[i]}`, x + 36, 694, 17, COLORS.cream, "center", 950);
  });
  text(ctx, "TOOLS", 1012, 616, 16, "#ffe08a", "left", 950);
  const tools = [
    ["can", "💧 CAN", "W water"],
    ["mirror", "◇ MIRROR", "M aim"],
    ["shade", "▦ SHADE", "C cloth"],
  ];
  tools.forEach(([id, label, hint], i) => {
    const x = 1006 + i * 86;
    panel(ctx, x, 632, 78, 76, state.tool === id ? "#f4c542" : "rgba(255,255,255,.1)");
    text(ctx, label, x + 39, 660, 12, state.tool === id ? "#17352f" : COLORS.cream, "center", 950);
    text(ctx, hint, x + 39, 690, 13, state.tool === id ? "#17352f" : "#dff7ff", "center", 900);
  });
}

function drawMessage(ctx, state) {
  panel(ctx, 318, 552, 644, 38, "rgba(13,47,49,.94)");
  text(ctx, state.message, 640, 571, 17, COLORS.cream, "center", 900);
  if (state.time < state.summaryUntil) {
    panel(ctx, 390, 118, 500, 58, "rgba(255,244,214,.96)", COLORS.gold);
    text(ctx, state.summary, 640, 147, 19, "#17352f", "center", 950);
  }
}

function drawEffects(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const p of state.pops) {
    const age = state.time - p.born;
    ctx.globalAlpha = clamp(1.25 - age, 0, 1);
    text(ctx, p.text, p.x, p.y - age * 34, 20, p.color, "center", 950);
  }
  ctx.globalAlpha = 1;
}

export function renderGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, state);
  drawTerraces(ctx, state);
  for (let i = 0; i < 6; i++) drawBed(ctx, state, i);
  for (let terrace = 0; terrace < 3; terrace++) drawMirror(ctx, state, terrace);
  drawGardener(ctx, state);
  drawEffects(ctx, state);
  drawTopHud(ctx, state);
  drawBottomHud(ctx, state);
  drawMessage(ctx, state);
}
