import { existsSync } from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({ preview: { port: 4182, host: "127.0.0.1" } });
const lite = !!process.env.LITE;
const b = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
  args: [
    "--no-sandbox",
    lite ? "--disable-webgl" : "--enable-unsafe-swiftshader",
  ],
});
try {
  const p = await b.newPage({
    viewport: lite ? { width: 375, height: 740 } : { width: 960, height: 600 },
  });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 160));
  });
  await p.goto(server.resolvedUrls.local[0]);
  const ready = () =>
    p.waitForSelector("#startup", { state: "detached", timeout: 60000 });
  await ready();
  assert.equal(await p.locator("body.lite").count(), Number(lite));
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  await click("#time button");
  const snap = async (name) => {
    await p.waitForTimeout(900);
    await p.screenshot({
      path: "/tmp/" + (lite ? "lite" : "full") + name + ".jpg",
      quality: 94,
      timeout: 60000,
    });
    console.log(name, await p.textContent("#climate"));
  };
  await click("#plus");
  await click("#plus");
  for (const [season, weather, light] of [
    ["spring", "clear", "day"],
    ["autumn", "clear", "day"],
    ["winter", "snow", "day"],
    ["summer", "rain", "night"],
  ]) {
    await click('[data-mode="' + light + '"]');
    await click("#climate");
    await click('[data-choice="' + season + '"]');
    await click('[data-choice="' + weather + '"]');
    if (season === "spring" && lite) await snap("menu");
    await click("#weatherDone");
    await snap(season);
    const city = await p.evaluate(() => JSON.parse(localStorage["minato-v1"]));
    assert.equal(city.weather, weather);
    assert.equal(city.season, season);
    assert.equal(city.day, 0);
    assert.equal(city.money, 48500);
  }
  if (lite) {
    await p.reload();
    await ready();
    assert.match(await p.textContent("#climate"), /夏.*雨/);
    await p.locator("#climate").click();
    await p.locator('[data-choice="storm"]').click();
    await p.locator("#weatherDone").click();
    assert.match(await p.textContent("#climate"), /雷雨/);
    await p.evaluate(() => {
      const city = JSON.parse(localStorage["minato-v1"]);
      delete city.weather;
      delete city.season;
      city.day = 60;
      localStorage["minato-v1"] = JSON.stringify(city);
    });
    await p.reload();
    await ready();
    assert.match(await p.textContent("#climate"), /春/);
    await click("#time button:last-child");
    await p.waitForFunction(
      () => document.querySelector("#date").textContent === "6月1日",
    );
    assert.match(await p.textContent("#climate"), /夏/);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server.httpServer.close();
}
