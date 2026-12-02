export const SEASONS = [
  { name: "Sprout", icon: "🌱", sun: [8, 6, 4], sunX: 1010, sunY: 150, tint: "#dff7c8" },
  { name: "High Sun", icon: "☀", sun: [10, 8, 6], sunX: 1080, sunY: 128, tint: "#fff0a6" },
  { name: "Mist", icon: "☁", sun: [6, 5, 3], sunX: 940, sunY: 166, tint: "#d7f3ef" },
  { name: "Frost", icon: "❄", sun: [5, 4, 2], sunX: 860, sunY: 184, tint: "#e8f4ff" },
];

export function seasonForDay(day) {
  return Math.floor(((day - 1) % 28) / 7);
}

export function seasonDay(day) {
  return ((day - 1) % 7) + 1;
}

export function weatherForDay(day) {
  const table = [
    { name: "Sunny", icon: "☀", sunDelta: 1, moistureDelta: -4 },
    { name: "Bright", icon: "✦", sunDelta: 0, moistureDelta: -2 },
    { name: "Cloudy", icon: "☁", sunDelta: -1, moistureDelta: 2 },
    { name: "Mist", icon: "≈", sunDelta: -2, moistureDelta: 7 },
    { name: "Clear", icon: "☀", sunDelta: 1, moistureDelta: -3 },
    { name: "Breeze", icon: "〰", sunDelta: 0, moistureDelta: -5 },
    { name: "Soft rain", icon: "☂", sunDelta: -2, moistureDelta: 14 },
  ];
  return table[(day * 3 + 1) % table.length];
}

export function terraceSun(seasonIndex, terrace, weather) {
  return Math.max(0, SEASONS[seasonIndex].sun[terrace] + weather.sunDelta);
}
