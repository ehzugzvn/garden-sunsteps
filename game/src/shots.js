function setBed(state, index, crop, age, moisture, shade = false) {
  state.beds[index] = { crop, age, moisture, sunHours: 12 + index * 3, shade };
}

export function applyShotState(state, shot) {
  if (!shot) return;
  state.coins = 96;
  state.seeds = [3, 2, 2, 1];
  state.harvest = [2, 1, 1, 0];
  state.mirrors = [true, true, false];
  state.selectedSeed = 1;
  state.selectedBed = 1;
  state.tool = "can";
  if (shot === "cover") {
    state.day = 10;
    setBed(state, 0, 0, 2, 72);
    setBed(state, 1, 1, 1.65, 64);
    setBed(state, 2, 2, 1.15, 82);
    setBed(state, 3, 3, 3.4, 58);
    setBed(state, 4, 1, 0.35, 76, true);
    setBed(state, 5, 0, 0.9, 69);
    state.wateringUntil = state.time + 10;
    state.message = "Mirrors bounce sun to shaded terraces. W water • M mirror • E End Day";
  } else if (shot === "plant") {
    state.day = 4;
    setBed(state, 0, 0, 1.1, 68);
    setBed(state, 1, null, 0, 54);
    setBed(state, 2, 2, 2.2, 84);
    setBed(state, 3, 1, 0.4, 61);
    setBed(state, 4, null, 0, 47);
    setBed(state, 5, 3, 1.8, 66);
    state.selectedSeed = 1;
    state.selectedBed = 1;
    state.tool = "seed";
    state.message = "Emberpepper selected: 3 days, needs 7 sun. Click the empty bed to plant.";
  } else if (shot === "harvest") {
    state.day = 17;
    state.coins = 128;
    state.harvest = [4, 3, 2, 1];
    setBed(state, 0, 0, 2, 70);
    setBed(state, 1, 1, 3, 63);
    setBed(state, 2, 2, 4, 86);
    setBed(state, 3, 3, 4.2, 59);
    setBed(state, 4, 1, 1.5, 74, true);
    setBed(state, 5, 0, 0.8, 67);
    state.selectedBed = 2;
    state.burstUntil = state.time + 10;
    state.message = "Three READY crops glow. Press H to harvest into the basket.";
    state.pops.push({ x: 330, y: 218, text: "+39 COINS", color: "#ffe08a", born: state.time });
  } else if (shot === "season") {
    state.day = 24;
    state.coins = 142;
    state.harvest = [5, 4, 3, 2];
    state.mirrors = [true, true, true];
    setBed(state, 0, 3, 5, 62);
    setBed(state, 1, 2, 3.1, 80);
    setBed(state, 2, 1, 2.4, 57);
    setBed(state, 3, 0, 1.4, 71);
    setBed(state, 4, 2, 0.7, 88, true);
    setBed(state, 5, 3, 3.8, 64);
    state.selectedBed = 5;
    state.message = "Frost season: low sun, mirrors matter, Goldroot pays 1.5x.";
  }
}
