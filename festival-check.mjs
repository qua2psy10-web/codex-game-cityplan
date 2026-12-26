import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
import { existsSync } from "node:fs";
const server = await preview({ preview: { host: "127.0.0.1", port: 4197 } });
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
    viewport: lite ? { width: 390, height: 844 } : { width: 960, height: 600 },
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  await p.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    window.sounds = 0;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.sounds++;
      return start.apply(this, args);
    };
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("#startup", { state: "detached", timeout: 60000 });
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  const snap = async (name) => {
    await p.waitForTimeout(700);
    await p.screenshot({
      path: "/tmp/" + (lite ? "lite" : "full") + name + ".jpg",
      quality: 94,
      timeout: 60000,
    });
    console.log(name);
  };
  assert.equal(await p.evaluate(() => window.sounds), 0);
  await click("#audio");
  await click("#toggleSound");
  await p.waitForSelector("#audio[aria-pressed=true]", { timeout: 60000 });
  assert.equal(await p.evaluate(() => window.sounds), 4);
  for (const season of ["summer", "winter", "spring", "autumn"]) {
    await click("#festival");
    if (lite && season === "summer") await snap("festivalmenu");
    await click('[data-tour="' + season + '"]');
    if (season === "summer")
      await p.waitForFunction(() => window.sounds > 4, null, {
        timeout: 60000,
      });
    await snap(season + "fest");
    if (lite) {
      await p.keyboard.down("w");
      await p.waitForFunction(
        (s) =>
          localStorage["minato-v1"] &&
          JSON.parse(localStorage["minato-v1"]).stamps.includes(s),
        season,
      );
      await p.keyboard.up("w");
    }
    await click("#walk");
    assert.match(await p.textContent("#climate"), /春/);
  }
  await click("#audio");
  await click("#toggleSound");
  assert.equal(await p.getAttribute("#audio", "aria-pressed"), "false");
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await b.close();
  server.httpServer.close();
}
