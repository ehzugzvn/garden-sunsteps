import { clamp } from "./config.js";
import { CROPS, isReady, seasonBonus } from "./crops.js";
import { seasonForDay, terraceSun, weatherForDay } from "./seasons.js";

export function createState() {
  return {
    day: 3,
    coins: 84,
    seeds: [3, 2, 2, 1],
    harvest: [1, 0, 0, 0],
    selectedSeed: 0,
    selectedBed: 0,
    tool: "can",
    mirrors: [true, false, true],
    beds: Array.from({ length: 6 }, (_, i) => ({
      crop: null,
      age: 0,
      moisture: [62, 48, 55, 70, 42, 58][i],
      sunHours: 0,
      shade: false,
    })),
    message: "Plant, water, aim mirrors, then End Day.",
    summary: "",
    summaryUntil: 0,
    wateringUntil: 0,
    burstUntil: 0,
    particles: [],
    pops: [],
    time: 0,
  };
}

export function currentSeason(state) {
  return seasonForDay(state.day);
}

export function effectiveSun(state, bedIndex) {
  const terrace = Math.floor(bedIndex / 2);
  const side = bedIndex % 2;
  const weather = weatherForDay(state.day);
  let sun = terraceSun(currentSeason(state), terrace, weather);
  if (side === 1 && state.mirrors[terrace]) sun += 3;
  if (state.beds[bedIndex].shade) sun = Math.max(0, sun - 2);
  return sun;
}

function pop(state, x, y, text, color = "#fff4d6") {
  state.pops.push({ x, y, text, color, born: state.time });
}

function burst(state, x, y, color, count = 18) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * (35 + (i % 5) * 13),
      vy: Math.sin(angle) * (28 + (i % 4) * 11) - 28,
      life: 0.85,
      color,
      size: 3 + (i % 3),
    });
  }
}

export function selectBed(state, index) {
  state.selectedBed = clamp(index, 0, 5);
}

export function selectSeed(state, index) {
  state.selectedSeed = clamp(index, 0, 3);
  state.tool = "seed";
  state.message = `${CROPS[state.selectedSeed].name} seed selected. Click an empty bed.`;
}

export function plantSelected(state, bedIndex = state.selectedBed) {
  const bed = state.beds[bedIndex];
  const crop = CROPS[state.selectedSeed];
  selectBed(state, bedIndex);
  if (bed.crop !== null) {
    state.message = "That bed is already growing. Water it or harvest when READY.";
    return "error";
  }
  if (state.seeds[state.selectedSeed] <= 0) {
    state.message = `No ${crop.name} seeds left. Press B to buy one for ${crop.seedCost} coins.`;
    return "error";
  }
  state.seeds[state.selectedSeed] -= 1;
  bed.crop = state.selectedSeed;
  bed.age = 0;
  bed.sunHours = 0;
  bed.moisture = Math.max(bed.moisture, 46);
  state.message = `${crop.name} planted. It needs ${crop.sunNeed} sun and ${crop.days} days.`;
  burst(state, 330 + (bedIndex % 2) * 588, 250 + Math.floor(bedIndex / 2) * 126, crop.accent, 14);
  pop(state, 330 + (bedIndex % 2) * 588, 226 + Math.floor(bedIndex / 2) * 126, "PLANTED");
  return "plant";
}

export function waterBed(state, bedIndex = state.selectedBed) {
  const bed = state.beds[bedIndex];
  selectBed(state, bedIndex);
  state.tool = "can";
  bed.moisture = clamp(bed.moisture + 38, 0, 100);
  state.wateringUntil = state.time + 1.15;
  state.message = `Watered bed ${bedIndex + 1}. Soil moisture is now ${Math.round(bed.moisture)}%.`;
  pop(state, 330 + (bedIndex % 2) * 588, 226 + Math.floor(bedIndex / 2) * 126, "+WATER", "#bdefff");
  return "water";
}

export function harvestBed(state, bedIndex = state.selectedBed) {
  const bed = state.beds[bedIndex];
  selectBed(state, bedIndex);
  if (!isReady(bed)) {
    state.message = bed.crop === null ? "Nothing to harvest there yet." : "Not READY yet. Give it sun, water, and another day.";
    return "error";
  }
  const cropIndex = bed.crop;
  const crop = CROPS[cropIndex];
  const paid = Math.round(crop.payout * seasonBonus(cropIndex, currentSeason(state)));
  state.harvest[cropIndex] += 1;
  state.coins += paid;
  bed.crop = null;
  bed.age = 0;
  bed.sunHours = 0;
  state.burstUntil = state.time + 1;
  state.message = `${crop.name} harvested for ${paid} coins. Basket updated.`;
  burst(state, 330 + (bedIndex % 2) * 588, 250 + Math.floor(bedIndex / 2) * 126, crop.fruit, 26);
  pop(state, 330 + (bedIndex % 2) * 588, 220 + Math.floor(bedIndex / 2) * 126, `+${paid} COINS`, "#ffe08a");
  return "harvest";
}

export function buySelectedSeed(state) {
  const crop = CROPS[state.selectedSeed];
  if (state.coins < crop.seedCost) {
    state.message = `Need ${crop.seedCost} coins for ${crop.name} seed. Harvest something first.`;
    return "error";
  }
  state.coins -= crop.seedCost;
  state.seeds[state.selectedSeed] += 1;
  state.message = `Bought ${crop.name} seed for ${crop.seedCost} coins.`;
  pop(state, 220 + state.selectedSeed * 150, 606, "+1 SEED", "#ffe08a");
  return "buy";
}

export function toggleMirror(state, terrace = Math.floor(state.selectedBed / 2)) {
  state.mirrors[terrace] = !state.mirrors[terrace];
  state.tool = "mirror";
  state.message = state.mirrors[terrace]
    ? `Mirror aimed on terrace ${terrace + 1}: right bed gains +3 sun.`
    : `Mirror covered on terrace ${terrace + 1}.`;
  return "mirror";
}

export function toggleShade(state, bedIndex = state.selectedBed) {
  const bed = state.beds[bedIndex];
  selectBed(state, bedIndex);
  bed.shade = !bed.shade;
  state.tool = "shade";
  state.message = bed.shade
    ? `Shade cloth on bed ${bedIndex + 1}: less sun, slower drying.`
    : `Shade cloth removed from bed ${bedIndex + 1}.`;
  return "shade";
}

export function endDay(state) {
  const season = currentSeason(state);
  const weather = weatherForDay(state.day);
  let readyCount = 0;
  let grewCount = 0;
  state.beds.forEach((bed, index) => {
    const sun = effectiveSun(state, index);
    bed.sunHours += sun;
    if (bed.crop !== null) {
      const crop = CROPS[bed.crop];
      const sunFactor = clamp(sun / crop.sunNeed, 0.25, 1.35);
      const waterFactor = bed.moisture >= crop.waterNeed ? 1 : bed.moisture >= 25 ? 0.68 : 0.38;
      const bonusFactor = crop.season === season ? 1.18 : 1;
      const before = bed.age;
      bed.age = Math.min(crop.days, bed.age + (0.52 + 0.48 * sunFactor) * waterFactor * bonusFactor);
      if (bed.age > before) grewCount += 1;
      if (isReady(bed)) readyCount += 1;
      bed.moisture -= 13 + sun * 1.7 + crop.waterNeed * 0.12;
    } else {
      bed.moisture -= 7 + sun;
    }
    if (bed.shade) bed.moisture += 9;
    bed.moisture = clamp(bed.moisture + weather.moistureDelta, 0, 100);
  });
  state.day = state.day >= 28 ? 1 : state.day + 1;
  state.summary = `${weather.icon} ${weather.name}: ${grewCount} crops grew, ${readyCount} READY. Day ${state.day} begins.`;
  state.summaryUntil = state.time + 3.2;
  state.message = state.summary;
  return "day";
}

export function bedAction(state, bedIndex) {
  selectBed(state, bedIndex);
  const bed = state.beds[bedIndex];
  if (isReady(bed)) return harvestBed(state, bedIndex);
  if (bed.crop === null) return plantSelected(state, bedIndex);
  return waterBed(state, bedIndex);
}

export function updateEffects(state, dt) {
  state.time += dt;
  state.particles = state.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 95 * dt;
    return p.life > 0;
  });
  state.pops = state.pops.filter((p) => state.time - p.born < 1.25);
}
