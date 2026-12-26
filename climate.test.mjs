import test from "node:test";
import assert from "node:assert/strict";
import { calendar, climate } from "./src/climate.js";

test("existing cities follow calendar seasons across the year", () => {
  for (const [date, season] of [
    ["2026-04-01", "spring"],
    ["2026-06-01", "summer"],
    ["2026-09-01", "autumn"],
    ["2026-12-01", "winter"],
    ["2027-02-28", "winter"],
    ["2027-03-01", "spring"],
  ]) {
    const day = (Date.parse(date) - calendar(0).valueOf()) / 86400000;
    assert.equal(climate({ day }).season, season);
  }
});
test("forecast matches the next day on reload and supports all weather", () => {
  const seen = new Set();
  for (let day = 0; day < 365; day++) {
    const forecast = climate({ day }, day + 1);
    assert.deepEqual(forecast, climate({ day: day + 1 }));
    seen.add(forecast.sky);
    if (forecast.sky === "snow") assert.equal(forecast.season, "winter");
  }
  assert.equal(seen.size, 5);
});
test("manual seasons and weather preserve the calendar and independently reset", () => {
  const city = { day: 0, weather: "storm", season: "winter" };
  assert.equal(climate(city).wet, true);
  assert.equal(climate(city).snow, false);
  city.weather = "clear";
  assert.equal(climate(city).snow, true);
  city.season = "auto";
  assert.equal(climate(city).season, "spring");
  city.weather = "snow";
  assert.equal(climate(city).snow, true);
  assert.equal(city.day, 0);
});
