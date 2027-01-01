// Usage: node tmp/verify-dig-level.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2027-01-01-dig-${name}.png`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.introGateOpen, null, { timeout: 8000 });
  await page.keyboard.press("KeyX");
  await page.waitForFunction(() => !state.introGateOpen, null, { timeout: 8000 });

  await page.evaluate(() => {
    // Drive frames by hand on a fake clock so results do not depend on machine speed.
    const realUpdate = update;
    let clock = Date.now();
    Date.now = () => clock;
    update = () => {};
    const ALL = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
    window.tick = () => { clock += 1000 / 60; realUpdate(); };
    window.hold = (...keys) => ALL.forEach((k) => {
      const on = keys.includes(k);
      const now = { ArrowUp: state.keys.jump, ArrowDown: state.keys.down, ArrowLeft: state.keys.left, ArrowRight: state.keys.right }[k];
      if (on !== Boolean(now)) setKey(k, on);
    });
    window.run = (keys, until, max = 600) => {
      hold(...keys);
      let f = 0;
      while (f < max && !until()) { tick(); f++; }
      hold();
      return until() ? f : -1;
    };
    window.begin = () => {
      loadLevel(15);
      beginLevelPlay();
      state.lives = MAX_LIVES;
      hold();
      for (let i = 0; i < 12; i++) tick();
    };
    window.cell = (c, r) => levelRuntime.platforms.find((p) => p.x === c * 80 && p.y === (r - 1) * 80);
    window.place = (x, y) => Object.assign(state.dog, { x, y, vx: 0, vy: 0 });
    window.dig = (c, r) => { const p = cell(c, r); p.dugOut = true; p.active = false; };
  });

  // 1. From the start, using only the keyboard: under the wall, up to the surface, onto the paw.
  const start = await page.evaluate(() => { begin(); const p = levelRuntime.paws[0]; return { paw: p, onScreen: p.x < state.cameraX + canvas.width }; });
  assert(start.onScreen && start.paw.y < 80, "paw is on the surface, visible from the start");
  await page.screenshot({ path: shot("start") });
  const route = await page.evaluate(() => {
    const d = state.dog;
    const out = {};
    out.down = run(["ArrowDown"], () => d.y > 160 && d.onGround, 400);
    out.right = run(["ArrowDown", "ArrowRight"], () => d.x > 4 * 80, 900);
    out.cling = run(["ArrowDown", "ArrowUp"], () => state.diggingUp, 120);
    for (let i = 0; i < 25; i++) { hold("ArrowDown", "ArrowUp"); tick(); }
    return out;
  });
  await page.waitForTimeout(100);
  await page.screenshot({ path: shot("up") });
  Object.assign(route, await page.evaluate(() => {
    const d = state.dog;
    const out = {};
    out.up = run(["ArrowDown", "ArrowUp"], () => d.y + d.h < 78, 400);
    out.out = run(["ArrowRight"], () => d.onGround, 200);
    out.feet = d.y + d.h;
    out.paw = run(["ArrowRight"], () => levelRuntime.paws[0].taken, 200);
    return out;
  }));
  console.log(route);
  for (const k of ["down", "right", "cling", "up", "out", "paw"]) assert(route[k] >= 0, k);
  assert.equal(route.feet, 80);

  // 2. The bottom row is solid along the whole map and can't be dug.
  const floor = await page.evaluate(() => {
    begin();
    levelRuntime.enemies = [];
    const bad = [];
    for (let c = 0; c < 40; c++) {
      if (cell(c, 9)) dig(c, 9);
      place(c * 80 + 3, 660);
      state.pawUntil = Date.now() + 9000;
      run(["ArrowDown"], () => false, 40);
      if (state.dog.y + state.dog.h !== 720) bad.push(c);
    }
    return { bad, lives: state.lives };
  });
  assert.deepEqual(floor, { bad: [], lives: 3 });

  // 3. Moles start awake on the ground, stay out of walls, and every one of them hurts.
  const moles = await page.evaluate(() => {
    begin();
    const es = levelRuntime.enemies;
    const range = es.map((e) => [e.x, e.x]);
    let inWall = 0;
    for (let i = 0; i < 1500; i++) {
      tick();
      es.forEach((e, n) => {
        range[n] = [Math.min(range[n][0], e.x), Math.max(range[n][1], e.x)];
        if (levelRuntime.platforms.some((p) => isPlatformSolid(p) && intersects(e, p))) inWall++;
      });
    }
    const hurts = es.map((_, n) => {
      begin();
      const e = levelRuntime.enemies[n];
      place(e.x - 16, e.y + e.h - state.dog.h);
      for (let i = 0; i < 5; i++) tick();
      return MAX_LIVES - state.lives;
    });
    // Dig the floor out from under one: it drops to the next ledge.
    begin();
    const e = levelRuntime.enemies[0];
    const before = e.y;
    const c = Math.floor((e.x + 21) / 80);
    const r = (e.y + e.h) / 80 + 1;
    dig(c, r);
    for (let i = 0; i < 60; i++) tick();
    return { range, inWall, hurts, fell: e.y - before };
  });
  console.log(JSON.stringify(moles));
  assert.equal(moles.inWall, 0);
  assert(moles.hurts.every((h) => h === 1));
  assert(moles.range.every(([a, b]) => b - a > 200));
  assert.equal(moles.fell, 80);

  // 4. Hearts can't be taken until their dirt is dug: one dug from the side, one from below.
  const heart = await page.evaluate(() => {
    begin();
    levelRuntime.enemies = [];
    state.lives = 1;
    dig(27, 8);
    place(27 * 80 + 3, 604);
    for (let i = 0; i < 20; i++) tick();
    return { trapped: levelRuntime.hearts.every((h) => isHeartTrapped(levelRuntime, h)) };
  });
  await page.waitForTimeout(100);
  await page.screenshot({ path: shot("heart") });
  Object.assign(heart, await page.evaluate(() => {
    const [, above, side] = levelRuntime.hearts;
    run(["ArrowDown", "ArrowRight"], () => state.tunnelDigTarget === cell(28, 8) && cell(28, 8).digProgress > 0.8, 200);
    const early = side.taken;
    run(["ArrowDown", "ArrowRight"], () => side.taken, 200);
    const afterSide = state.lives;
    place(22 * 80 + 3, 604);
    for (let i = 0; i < 5; i++) tick();
    // Too high for one hop: jump, jump again near the top, and hold Down.
    hold("ArrowUp", "ArrowDown"); for (let i = 0; i < 21; i++) tick();
    hold("ArrowDown"); tick();
    const f = run(["ArrowDown", "ArrowUp"], () => above.taken, 300);
    return { early, sideTaken: side.taken, afterSide, f, aboveTaken: above.taken, lives: state.lives };
  }));
  console.log(heart);
  assert(heart.trapped && !heart.early && heart.sideTaken && heart.aboveTaken);
  assert.equal(heart.afterSide, 2);
  assert.equal(heart.lives, 3);

  // 5. The other digging level still works: dirt walls dig from the side.
  const nine = await page.evaluate(() => {
    loadLevel(8); beginLevelPlay(); levelRuntime.enemies = [];
    const w = levelRuntime.platforms.find((p) => p.diggable);
    place(w.x - 74, w.y + w.h - 36);
    return run(["ArrowDown", "ArrowRight"], () => w.dugOut, 200);
  });
  assert(nine > 0);

  assert.deepEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => { console.error(e); process.exit(1); });
