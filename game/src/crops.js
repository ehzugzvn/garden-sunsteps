export const CROPS = [
  {
    id: "dawnmelon",
    name: "Dawnmelon",
    days: 2,
    sunNeed: 4,
    waterNeed: 35,
    seedCost: 8,
    payout: 26,
    season: 0,
    fruit: "#ff9f43",
    leaf: "#2fbf71",
    accent: "#ffe08a",
    note: "fast + sunny",
  },
  {
    id: "emberpepper",
    name: "Emberpepper",
    days: 3,
    sunNeed: 7,
    waterNeed: 45,
    seedCost: 11,
    payout: 38,
    season: 1,
    fruit: "#e83e2f",
    leaf: "#218c4a",
    accent: "#ffb199",
    note: "loves high sun",
  },
  {
    id: "mistmint",
    name: "Mistmint",
    days: 4,
    sunNeed: 3,
    waterNeed: 70,
    seedCost: 13,
    payout: 46,
    season: 2,
    fruit: "#37d6c2",
    leaf: "#15917b",
    accent: "#c8fff4",
    note: "shade + wet soil",
  },
  {
    id: "goldroot",
    name: "Goldroot",
    days: 5,
    sunNeed: 6,
    waterNeed: 55,
    seedCost: 17,
    payout: 68,
    season: 3,
    fruit: "#ffc21c",
    leaf: "#5da83a",
    accent: "#fff0a6",
    note: "slow, rich payout",
  },
];

export function cropStage(bed) {
  if (!bed || bed.crop === null) return "Empty";
  const crop = CROPS[bed.crop];
  const ratio = bed.age / crop.days;
  if (ratio >= 1) return "READY";
  if (ratio >= 0.5) return "Growing";
  if (ratio >= 0.34) return "Sprout";
  return "Seed";
}

export function isReady(bed) {
  return Boolean(bed && bed.crop !== null && bed.age >= CROPS[bed.crop].days);
}

export function seasonBonus(cropIndex, seasonIndex) {
  return CROPS[cropIndex].season === seasonIndex ? 1.5 : 1;
}
