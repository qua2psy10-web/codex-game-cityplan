export const seasons = {
  auto: "自動",
  spring: "春",
  summer: "夏",
  autumn: "秋",
  winter: "冬",
};
export const skies = {
  auto: "自動",
  clear: "晴れ",
  cloud: "曇り",
  rain: "雨",
  storm: "雷雨",
  snow: "雪",
};
export const symbols = {
  clear: "☀",
  cloud: "☁",
  rain: "☂",
  storm: "⚡",
  snow: "❄",
};
export const calendar = (day) => new Date(Date.UTC(2026, 3, 1 + day));

export function climate(state, day = state.day) {
  const month = calendar(day).getUTCMonth() + 1;
  const natural = ["winter", "spring", "summer", "autumn"][
    Math.floor((month % 12) / 3)
  ];
  const season =
    seasons[state.season] && state.season !== "auto" ? state.season : natural;
  // A stable forecast for each two-day interval, including after reload.
  const seed = Math.sin(Math.floor(day / 2) * 12.9898) * 43758.545;
  const roll = seed - Math.floor(seed);
  const forecast =
    roll < 0.42
      ? "clear"
      : roll < 0.6
        ? "cloud"
        : season === "winter"
          ? "snow"
          : roll < 0.91
            ? "rain"
            : "storm";
  const sky =
    skies[state.weather] && state.weather !== "auto" ? state.weather : forecast;
  const wet = sky === "rain" || sky === "storm";
  const snow = sky === "snow" || (season === "winter" && !wet);
  const shade = { clear: 0, cloud: 0.46, rain: 0.62, storm: 0.86, snow: 0.34 }[
    sky
  ];
  return { season, sky, wet, snow, shade, landscape: season + snow + wet };
}
