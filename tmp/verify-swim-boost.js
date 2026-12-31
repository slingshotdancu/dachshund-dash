// Usage: node tmp/verify-swim-boost.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", name);
const PADDLE = 2.4;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.introGateOpen, null, { timeout: 8000 });
  await page.keyboard.press("KeyX"); // leave the "press any key" step
  await page.waitForFunction(() => !state.introGateOpen, null, { timeout: 8000 });

  // Drive frames by hand on a fake clock so the numbers do not depend on machine speed.
  await page.evaluate(() => {
    const realUpdate = update;
    let clock = Date.now();
    Date.now = () => clock;
    update = () => {};
    window.step = (n, holdY = null) => {
      const out = { maxVx: -99, minVx: 99, minY: 999, maxY: -999, bumps: 0 };
      for (let f = 0; f < n; f++) {
        clock += 1000 / 60;
        if (holdY !== null) { state.dog.y = holdY; state.dog.vy = 0; }
        const bump = state.headBump?.at;
        realUpdate();
        if (state.headBump && state.headBump.at !== bump) out.bumps++;
        out.maxVx = Math.max(out.maxVx, state.dog.vx);
        out.minVx = Math.min(out.minVx, state.dog.vx);
        out.minY = Math.min(out.minY, state.dog.y);
        out.maxY = Math.max(out.maxY, state.dog.y);
      }
      return { ...out, x: state.dog.x, y: state.dog.y, vx: state.dog.vx, onGround: state.dog.onGround, mode: state.mode, lives: state.lives };
    };
  });
  const start = (index, x, y = 120) => page.evaluate(([i, px, py]) => {
    loadLevel(i);
    beginLevelPlay();
    levelRuntime.enemies = [];
    levelRuntime.spikes = [];
    state.dog.x = px;
    state.dog.y = py;
  }, [index, x, y]);
  const step = (n, holdY = 120) => page.evaluate(([a, b]) => step(a, b), [n, holdY]);
  const down = (k) => page.keyboard.down(k);
  const up = (k) => page.keyboard.up(k);

  for (const [key, other, dir] of [["ArrowRight", "ArrowLeft", 1], ["ArrowLeft", "ArrowRight", -1]]) {
    const speed = (r) => (dir > 0 ? r.maxVx : -r.minVx);
    await start(2, 1200);
    await step(5);
    await down(key);
    await down(key); // key repeat is not a second press
    assert(speed(await step(40)) <= PADDLE, `${key}: first press is a normal swim`);
    await up(key);
    await step(5);
    await down(key);
    const early = speed(await step(3));
    const late = speed(await step(12));
    assert(early < late && late > 7, `${key}: second press builds up speed (${early} then ${late})`);
    if (dir > 0) {
      await page.waitForTimeout(100);
      await page.locator("#game").screenshot({ path: shot("2026-12-31-swim-thrust.png") });
    }
    assert(Math.abs((await step(90)).vx) <= PADDLE, `${key}: holding settles to a normal swim`);
    await up(key);
    await step(5);
    await down(key);
    assert(speed(await step(15)) > 7, `${key}: third press thrusts too`);
    await up(key);
    await step(3);
    await down(other);
    const turned = await step(15);
    assert(turned.vx * dir < -PADDLE, `${key}: pressing the other way thrusts back (${turned.vx})`);
    await up(other);
    await step(70);
    await down(key);
    assert(speed(await step(30)) <= PADDLE, `${key}: after a pause the first press is normal again`);
    await up(key);
  }

  // Ceiling: hold up, bump once, settle on the rock.
  await start(2, 600, 140);
  await step(1, null);
  await down("ArrowUp");
  let bumps = 0, r;
  for (let i = 0; i < 30; i++) {
    r = await step(4, null);
    assert(r.minY >= 14, `went above the ceiling: ${r.minY}`);
    if (r.bumps && !bumps) {
      await step(8, null);
      await page.waitForTimeout(100);
      await page.locator("#game").screenshot({ path: shot("2026-12-31-water-ceiling.png") });
    }
    bumps += r.bumps;
  }
  assert(bumps >= 1 && bumps <= 2, `bumps ${bumps}`);
  await up("ArrowUp");

  // Seabed: sinking through a gap lands him there without losing a life, and he can swim off again.
  await start(2, 1960, 440);
  r = await step(240, null);
  assert(r.maxY + 36 <= 524 && r.onGround && r.mode === "playing" && r.lives === 3, JSON.stringify(r));
  await page.waitForTimeout(100);
  await page.locator("#game").screenshot({ path: "/tmp/seabed.png" });
  await down("ArrowUp");
  assert((await step(60, null)).y < 440, "stuck on the seabed");
  await up("ArrowUp");

  // The real seabed spikes still hurt.
  await page.evaluate(() => { loadLevel(2); beginLevelPlay(); levelRuntime.enemies = []; state.dog.x = 675; state.dog.y = 470; });
  assert((await step(60, null)).lives < 3, "spikes stopped working");

  // Finishing in the water still reaches the celebration.
  await start(2, 2820, 380);
  await page.evaluate(() => { state.bonesCollected = state.totalBones; });
  await down("ArrowRight");
  r = await step(110, null);
  assert.strictEqual(r.mode, "celebrating");
  assert(await page.evaluate(() => !state.finishLanding), "never landed");
  await up("ArrowRight");

  // The phone's side touches go through the same code.
  await start(2, 1200);
  const touch = (side) => page.evaluate((s) => {
    mobileControlState.enabled = true;
    mobileControlState.immersive = true;
    applyMobileDirectionalInput(s);
  }, side);
  await touch("right");
  assert((await step(15)).maxVx <= PADDLE);
  await touch(null);
  await step(5);
  await touch("right");
  assert((await step(15)).maxVx > 7, "second touch did not thrust");
  await touch(null);

  // Other levels keep their normal run speed, and falling is still deadly there.
  await start(0, 60);
  await down("ArrowRight"); await step(5); await up("ArrowRight"); await step(3); await down("ArrowRight");
  assert((await step(10)).maxVx <= 4.3, "level 1 speed changed");
  await up("ArrowRight");
  await page.evaluate(() => { levelRuntime.platforms = []; });
  assert((await step(200, null)).lives < 3, "level 1 pit is safe");

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
