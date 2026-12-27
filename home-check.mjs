import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const lite = !!process.env.LITE;
const server = await preview({ preview: { host: "127.0.0.1", port: 4199 } });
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
  await p.goto(server.resolvedUrls.local[0]);
  const ready = () =>
    p.waitForSelector("#startup", { state: "detached", timeout: 60000 });
  await ready();
  const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s);
  const read = () => p.evaluate(() => JSON.parse(localStorage["minato-v1"]));
  const snap = async (name) => {
    await p.waitForTimeout(850);
    await p.screenshot({
      path: "/tmp/" + (lite ? "lite" : "full") + name + ".jpg",
      quality: 93,
      timeout: 60000,
    });
    console.log(name);
  };
  await click("#time button");
  await click("#myHome");
  await click("#claim");
  assert.equal((await read()).money, 48500);
  await snap("room");
  await click("#decorate");
  await snap("slots");
  await click('[data-cell="0"]');
  await click('[data-furnish="plant"]');
  assert.equal((await read()).layout[0], "plant");
  await click("#decorate");
  await click("#viewCity");
  await snap("window");
  await click("#turnWindow");
  await click("#viewCity");
  await click("#goOut");
  assert.ok(await p.locator("body.walking").count());
  await click("#walk");
  await p.reload();
  await ready();
  await click("#myHome");
  assert.ok(await p.locator("body.indoors").count());
  assert.equal((await read()).layout[0], "plant");
  await click("#toCity");
  assert.ok(await p.locator("nav").isVisible());
  await p.waitForSelector("#housePin", { timeout: 60000 });
  await click("#housePin");
  await click("#toCity");
  if (lite) {
    await click("nav button:last-child");
    await p.mouse.click(195, 422);
    assert.ok(await p.locator("#clearHome").isVisible());
    await click("#close");
    assert.ok((await read()).house);
    await p.mouse.click(195, 422);
    await click("#clearHome");
    assert.equal((await read()).house, undefined);
    await click("#myHome");
    await click("#claim");
    assert.equal((await read()).layout[0], "plant");
  }
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await b.close();
  server.httpServer.close();
}
