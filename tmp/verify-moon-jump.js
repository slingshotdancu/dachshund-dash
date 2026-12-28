// Usage: node tmp/verify-moon-jump.js [baseUrl]  (serve the repo first)
// Steps update() at a fixed 60 fps clock and compares jumps with and without the slower rise.
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Serve the same game with the slowdown switched off for the "before" numbers.
  let factor = null;
  await page.route("**/game.js*", async (route) => {
    const res = await route.fetch();
    let body = await res.text();
    if (factor !== null) {
      assert(/MOON_RISE_SPEED_FACTOR = [\d.]+;/.test(body));
      body = body.replace(/MOON_RISE_SPEED_FACTOR = [\d.]+;/, `MOON_RISE_SPEED_FACTOR = ${factor};`);
    }
    await route.fulfill({ response: res, body });
  });

  const jump = (levelIndex, kind) =>
    page.evaluate(({ levelIndex, kind }) => {
      const step = window.realUpdate || (window.realUpdate = update);
      update = () => {};
      const realNow = Date.now;
      let t = realNow();
      Date.now = () => t;
      loadLevel(levelIndex);
      state.mode = "playing";
      levelRuntime.enemies = [];
      levelRuntime.spikes = [];
      const tick = () => { t += 1000 / 60; step(); };
      for (let i = 0; i < 60; i++) tick();
      const dog = state.dog;
      if (!dog.onGround) throw new Error("not grounded");
      const y0 = dog.y;
      let top = y0, rise = 0, total = 0;
      const tap = () => { state.jumpBufferedUntil = t + JUMP_BUFFER_MS; state.lastJumpTapAt = t; };
      tap();
      if (kind === "super") { state.keys.jump = true; state.jumpHeld = true; }
      let tapped = false;
      do {
        tick();
        total++;
        if (kind === "double" && !tapped && dog.vy > -2) { tap(); tapped = true; }
        if (dog.y < top) { top = dog.y; rise = total; }
      } while (!dog.onGround && total < 1000);
      state.keys.jump = false; state.jumpHeld = false;
      Date.now = realNow;
      return { height: Math.round(y0 - top), riseMs: Math.round(rise * 1000 / 60), totalMs: Math.round(total * 1000 / 60) };
    }, { levelIndex, kind });

  const results = {};
  for (const f of [1, null]) {
    factor = f;
    await page.goto(base);
    await page.waitForFunction(() => state.mode === "start");
    const r = {};
    for (const kind of ["normal", "double", "super"]) {
      r[`moon ${kind}`] = await jump(3, kind);
      r[`level 1 ${kind}`] = await jump(0, kind);
    }
    results[f === null ? "after" : "before"] = r;
  }
  console.log(JSON.stringify(results, null, 1));

  const { before, after } = results;
  for (const kind of ["normal", "double", "super"]) {
    const b = before[`moon ${kind}`];
    const a = after[`moon ${kind}`];
    assert(a.riseMs > b.riseMs * 1.2, `${kind}: rise is slower`);
    assert(Math.abs(a.height - b.height) <= b.height * 0.06, `${kind}: height about the same`);
    assert.deepStrictEqual(after[`level 1 ${kind}`], before[`level 1 ${kind}`], "other levels unchanged");
  }

  await page.evaluate(() => {
    loadLevel(3);
    state.mode = "playing";
    state.dog.y = 250;
    state.dog.vy = -6;
    state.dog.onGround = false;
  });
  await page.waitForTimeout(100);
  await page.locator("#game").screenshot({ path: path.join(__dirname, "..", "changelog", "2026-12-28-moon-jump.png") });
  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
