// Usage: node tmp/verify-swim-boost.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.introGateOpen, null, { timeout: 8000 });
  await page.keyboard.press("KeyX"); // leave the "press any key" step
  await page.waitForFunction(() => !state.introGateOpen, null, { timeout: 8000 });

  const start = async (index) => {
    await page.evaluate((i) => {
      loadLevel(i);
      beginLevelPlay();
      levelRuntime.enemies = [];
      levelRuntime.spikes = [];
      state.dog.x = 60;
      state.dog.y = 120;
      // Drive frames by hand on a fake clock so the numbers do not depend on machine speed.
      if (!window.step) {
        const realUpdate = update;
        let clock = Date.now();
        Date.now = () => clock;
        update = () => {};
        window.step = (n) => {
          let top = 0;
          for (let f = 0; f < n; f++) {
            clock += 1000 / 60;
            state.dog.y = 120;
            state.dog.vy = 0;
            realUpdate();
            top = Math.max(top, state.dog.vx);
          }
          return { x: state.dog.x, vx: state.dog.vx, top, bubbles: state.swimBubbles.length };
        };
      }
    }, index);
    await page.evaluate(() => step(40));
    await page.evaluate(() => { state.dog.x = 60; });
  };

  // One press boosts, then holding settles back to the normal paddle speed.
  await start(2);
  await page.keyboard.down("ArrowRight");
  const burst = await page.evaluate(() => step(8));
  assert(burst.top > 6, `boost speed ${burst.top}`);
  assert(burst.bubbles > 0, "no bubbles");
  await page.waitForTimeout(100);
  await page.locator("#game").screenshot({ path: path.join(__dirname, "..", "changelog", "2026-12-28-swim-boost.png") });
  await page.keyboard.down("ArrowRight"); // key repeat must not boost again
  const held = await page.evaluate(() => step(52));
  assert(held.vx <= 2.4, `held speed ${held.vx}`);
  const repeat = await page.evaluate(() => step(60));
  assert(repeat.top <= 2.4, `boosted again while held: ${repeat.top}`);
  assert.strictEqual(repeat.bubbles, 0, "bubbles never cleared");
  console.log("one second: held after boost", (held.x - 60).toFixed(0), "px, plain paddle", (repeat.x - held.x).toFixed(0), "px");

  // A new press boosts again, and left turns him round.
  await page.keyboard.up("ArrowRight");
  await page.evaluate(() => step(5));
  await page.keyboard.down("ArrowRight");
  assert((await page.evaluate(() => step(5))).top > 6, "second press did not boost");
  await page.keyboard.up("ArrowRight");
  await page.keyboard.down("ArrowLeft");
  const left = await page.evaluate(() => step(60));
  assert(left.vx < 0 && left.vx >= -2.4, `left speed ${left.vx}`);
  await page.keyboard.up("ArrowLeft");

  // Mashing never goes past the boost speed.
  await start(2);
  let top = 0;
  for (let i = 0; i < 15; i++) {
    await page.keyboard.down("ArrowRight");
    top = Math.max(top, (await page.evaluate(() => step(4))).top);
    await page.keyboard.up("ArrowRight");
    top = Math.max(top, (await page.evaluate(() => step(4))).top);
  }
  assert(top <= 7, `mashing reached ${top}`);

  // The phone's right-side touch goes through the same boost.
  await start(2);
  await page.evaluate(() => {
    mobileControlState.enabled = true;
    mobileControlState.immersive = true;
    applyMobileDirectionalInput("right");
  });
  assert((await page.evaluate(() => step(5))).top > 6, "touch did not boost");

  // Other levels keep their normal run speed.
  await start(0);
  await page.keyboard.down("ArrowRight");
  const run = await page.evaluate(() => step(10));
  assert(run.top <= 4.3 && run.bubbles === 0, `level 1 speed ${run.top}`);
  await page.keyboard.up("ArrowRight");

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
