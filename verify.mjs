import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
import { existsSync } from "node:fs";
const server = await preview({ preview: { port: 4175, host: "127.0.0.1" } });
const b = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
  args: [
    "--no-sandbox",
    process.env.LITE ? "--disable-webgl" : "--enable-unsafe-swiftshader",
  ],
});
try {
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("#startup", { state: "detached", timeout: 60000 });
  assert.equal(await p.locator("body.lite").count(), process.env.LITE ? 1 : 0);
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("minato-v1")));
  await click("#time button");
  for (const mode of ["day", "dusk", "night"]) {
    await click('[data-mode="' + mode + '"]');
    await p.waitForFunction(
      (mode) => document.body.dataset.period === mode,
      mode,
      { timeout: 60000 },
    );
  }
  assert.equal((await read()).light, "night");
  await click("#public");
  assert.equal(await p.locator(".facility").count(), 4);
  await click('[data-kind="10"]');
  await p.mouse.click(255, 375);
  assert.match(await p.textContent("article"), /対象住宅.*棟/);
  await click("#relocate");
  assert.equal((await read()).money, 48500);
  await p.mouse.click(255, 375);
  await click("#confirmService");
  assert.equal((await read()).tiles["-2,4"], 10);
  assert.equal((await read()).money, 46100);
  await p.reload();
  await click("#time button");
  await p.mouse.click(255, 375);
  assert.match(await p.textContent("article"), /学校.*運営中/);
  await click("#close");
  await click("nav button:last-child");
  await p.mouse.click(255, 375);
  assert.equal((await read()).money, 47300);
  await click("nav button:nth-child(3)");
  await p.mouse.click(255, 375);
  let s = await read();

  assert.equal(s.tiles["-2,4"], 2);
  await p.reload();
  await click("#time button");
  assert.equal(await p.textContent("#money"), "46,500");
  assert.equal(
    await p.getAttribute('[data-mode="night"]', "aria-pressed"),
    "true",
  );
  await click("nav button:last-child");
  await p.mouse.click(255, 375);
  assert.equal((await read()).money, 46900);
  await click("#walk");
  assert.ok(await p.locator("body.walking").count());
  await p.keyboard.down("w");
  await p.waitForTimeout(650);
  await p.keyboard.up("w");
  await p.waitForTimeout(1500);
  assert.equal(await p.locator("nav").isVisible(), false);
  await click("#walk");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(1900);
  assert.equal(await p.locator("nav").isVisible(), true);
  await click('[data-mode="auto"]');
  assert.equal((await read()).light, "auto");
  for (const i of [1, 2, 3, 1]) {
    await click("#goals");
    await click("article .spot:nth-of-type(" + i + ")");
    await p.keyboard.down("w");
    await p.waitForFunction(
      () => document.querySelector("#guide span").textContent.includes("✓"),
      null,
      { timeout: 45000 },
    );
    await p.keyboard.up("w");
  }
  assert.equal((await read()).money, 48400);
  await p.reload();
  await click("#time button");
  assert.equal(await p.textContent("#goals span"), "街の目標　1 / 3");
  assert.equal((await read()).money, 48400);
  // Older cities can already exceed both population milestones.
  await p.evaluate(() => {
    const old = JSON.parse(localStorage["minato-v1"]);
    delete old.awards;
    delete old.visits;
    delete old.light;
    delete old.phase;
    old.pop = 1200;
    localStorage["minato-v1"] = JSON.stringify(old);
  });
  await p.reload();
  await click("#time button");
  assert.equal(await p.textContent("#goals span"), "街の目標　2 / 3");
  assert.equal((await read()).money, 55400);
  await p.setViewportSize({ width: 960, height: 600 });
  await p.waitForFunction(
    () => document.querySelector("#world").clientWidth === 960,
  );
  await click("nav button:nth-child(7)");
  await click("#newLine");
  await p.mouse.click(225, 245);
  await p.mouse.click(414, 328);
  await click("#construct");
  assert.equal((await read()).money, 52200);
  assert.equal((await read()).lines.length, 2);
  await p.reload();
  await click("#time button");
  await click("nav button:nth-child(7)");
  await click(".service:last-child");
  await click("#ride");
  assert.equal(await p.textContent("#walk span"), "降りる");
  await click("#time button");
  await click("#walk");
  await click("nav button:nth-child(7)");
  await click(".service:last-child");
  await click("#retire");
  await click("#confirmRemove");
  assert.equal((await read()).money, 53800);
  assert.equal((await read()).lines.length, 1);
  await click('[data-mode="day"]');
  await p.waitForFunction(() => document.body.dataset.period === "day", null, {
    timeout: 60000,
  });
  await click("#locals");
  await click(".local");
  assert.equal(await p.locator("body.walking").count(), 1);
  const greeting = await p.textContent(".speech");
  await click("#ask");
  assert.notEqual(await p.textContent(".speech"), greeting);
  await click("#bye");
  assert.equal(await p.locator("#talk").isVisible(), true);
  await p.keyboard.press("e");
  assert.equal(await p.locator(".speech").isVisible(), true);
  await click("#bye");
  await click("#walk");
  assert.equal(await p.locator("nav").isVisible(), true);
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await b.close();
  server.httpServer.close();
}
