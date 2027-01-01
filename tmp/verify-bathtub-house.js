// Usage: node tmp/verify-bathtub-house.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2027-01-01-${name}.png`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.introGateOpen, null, { timeout: 8000 });
  await page.keyboard.press("KeyX");
  await page.waitForFunction(() => !state.introGateOpen, null, { timeout: 8000 });

  // Drive the real update() by hand on a fake clock.
  await page.evaluate(() => {
    const realUpdate = update;
    update = () => {};
    window.clock = 1_798_000_000_000;
    Date.now = () => window.clock;
    window.fresh = (enemies = false) => {
      Object.assign(state.keys, { left: false, right: false, jump: false, down: false });
      loadLevel(1, { resetLives: true });
      beginLevelPlay();
      if (!enemies) levelRuntime.enemies = [];
    };
    window.step = (n, each) => {
      for (let i = 0; i < n; i++) {
        window.clock += 1000 / 60;
        realUpdate();
        if (each && each(i)) return i;
      }
      return -1;
    };
    window.put = (x, floor) => {
      Object.assign(state.dog, { x, y: floor - state.dog.h, vx: 0, vy: 0, onGround: true });
      levelRuntime.bath.cameraFloor = floor <= HOUSE_UP ? HOUSE_UP : HOUSE_DOWN;
      state.cameraY = levelRuntime.bath.cameraFloor - HOUSE_DOWN;
      step(2);
    };
    window.tapJump = () => {
      setKey("Space", true);
      setKey("Space", false);
    };
    window.zoom = () => {
      levelRuntime.bath.phase = "zoom";
      levelRuntime.bath.ticks = HOUSE_ZOOM_TICKS;
    };
  });

  // Start to finish with the right key held, hopping only over bricks and into and out of the tub.
  const run = await page.evaluate(() => {
    fresh();
    const seen = {};
    const hits = [];
    const bath = levelRuntime.bath;
    const dog = state.dog;
    state.keys.right = true;
    const ticks = step(60 * 90, (i) => {
      const nose = dog.x + dog.w;
      const ahead = (x) => x > nose && x - nose < 34;
      const bricks = levelRuntime.spikes.some((s) => ahead(s.x) && Math.abs(s.y - dog.y - dog.h) < 40);
      if (dog.onGround && bath.phase !== "zoom" && (bricks || ahead(HOUSE_TUB.x) || (bath.inTub && nose > HOUSE_TUB.x + HOUSE_TUB.w - 40))) tapJump();
      // A second tap near the top while he is soggy
      if (bath.phase === "wet" && !dog.onGround && dog.vy > -2 && state.airJumpsUsed === 0) tapJump();
      if (state.lives < 3 - hits.length) hits.push(Math.round(dog.x));
      if (bath.phase !== seen.last) seen[bath.phase] = { at: i, x: Math.round(dog.x) };
      seen.last = bath.phase;
      return dog.x > HOUSE_WIDTH - 200;
    });
    return { ticks, seen, hits, lives: state.lives, boxesLeft: levelRuntime.platforms.filter((p) => p.boxes && p.active).length, half: (HOUSE_TUB.x + HOUSE_TUB.w / 2) / HOUSE_WIDTH };
  });
  console.log("run", JSON.stringify(run));
  assert(run.ticks > 0, "reached the bedroom");
  assert.strictEqual(run.lives, 3);
  assert.strictEqual(run.boxesLeft, 0);
  assert.strictEqual(run.half, 0.5);
  assert(run.seen.wet && run.seen.rolling && run.seen.zoom);

  const moves = await page.evaluate(() => {
    const out = {};
    const dog = state.dog;
    const speed = () => { const x = dog.x; step(20); return Math.abs(dog.x - x) / 20; };
    fresh(); put(5000, HOUSE_UP); state.keys.right = true;
    out.drySpeed = speed();
    levelRuntime.bath.phase = "wet"; out.wetSpeed = speed();
    // Boxes hold unless he has the zoomies
    fresh(); put(6350, HOUSE_UP); state.keys.right = true; step(90); out.blockedAt = dog.x + dog.w; out.hint = statusEl.textContent;
    // 30 seconds, running or stopped
    fresh(); put(6600, HOUSE_UP); zoom(); state.keys.right = true;
    out.zoomSpeed = speed();
    state.keys.down = true; step(5); out.downSpeed = dog.vx; out.downRub = levelRuntime.bath.rubbing;
    state.keys.down = false; state.keys.right = false; step(5); out.idleRub = levelRuntime.bath.rubbing;
    state.keys.left = true; out.zoomLeft = speed(); state.keys.left = false;
    out.zoomSeconds = (55 + step(4000, () => levelRuntime.bath.phase === "dry")) / 60;
    // Getting wet again after the zoomies works
    put(HOUSE_TUB.x + 120, HOUSE_TUB.floor - 60); step(40); out.again = levelRuntime.bath.phase;
    // Bad guys and bricks: hurt when wet, bowled over with the zoomies
    fresh(true); put(7560, HOUSE_UP); levelRuntime.bath.phase = "wet"; step(200); out.wetLives = state.lives;
    fresh(true); put(7560, HOUSE_UP); zoom(); state.keys.right = true; step(70); out.zoomLives = state.lives; out.bowled = levelRuntime.enemies.filter((e) => e.dying || e.dead).length;
    // Stairs: up and down without jumping
    fresh(); put(2200, HOUSE_DOWN); state.keys.right = true; step(300); out.topOfStairs = dog.y + dog.h;
    state.keys.right = false; state.keys.left = true; let air = 0; step(300, () => { if (!dog.onGround) air++; return dog.x < 2200; }); out.bottomOfStairs = dog.y + dog.h; out.airborneOnStairs = air;
    // The leap across the stairwell
    const leap = (withZoom) => { fresh(); put(3400, HOUSE_UP); if (withZoom) zoom(); state.keys.left = true; step(200, () => { if (dog.onGround && dog.x < 3330) tapJump(); return dog.x < 2380 || dog.y > 100; }); return dog.y + dog.h <= HOUSE_UP; };
    out.zoomLeap = leap(true); out.walkLeap = leap(false);
    // Every bone and heart can be reached by a dry Henry with a double jump from somewhere nearby
    const reach = (thing, downstairs) => {
      for (let from = -260; from <= 40; from += 20) {
        fresh();
        levelRuntime.platforms = levelRuntime.platforms.filter((p) => !p.boxes);
        levelRuntime.spikes = [];
        const target = thing.r ? levelRuntime.bones.find((b) => b.x === thing.x) : levelRuntime.hearts.find((h) => h.x === thing.x);
        const x = thing.x + from;
        put(x, x > HOUSE_STAIRS.x && x < HOUSE_STAIRS_END ? houseStairLine(x + 74) - 20 : downstairs ? HOUSE_DOWN : HOUSE_UP);
        state.keys.right = true;
        tapJump();
        step(110, () => { if (!dog.onGround && dog.vy > -2 && state.airJumpsUsed === 0) tapJump(); return target.taken; });
        if (target.taken) return true;
      }
      return false;
    };
    out.unreachable = [...LEVELS[1].bones, LEVELS[1].hearts[0], LEVELS[1].hearts[1]].filter((t) => !reach(t, t.y > 110)).map((t) => [t.x, t.y]);
    // All bones, then the flag
    fresh(); levelRuntime.bones.forEach((b) => { b.taken = true; }); state.bonesCollected = 9; put(9150, HOUSE_UP); zoom(); state.keys.right = true;
    step(20); out.finish = state.mode; step(60 * 4); out.next = levelRuntime.name;
    return out;
  });
  console.log(moves);
  assert(moves.wetSpeed < moves.drySpeed / 2);
  assert(moves.zoomSpeed > moves.drySpeed * 3 && moves.zoomLeft > moves.drySpeed * 3);
  assert(moves.blockedAt <= 6480 && /zoomies/.test(moves.hint));
  assert(moves.downSpeed === 0 && moves.downRub && moves.idleRub);
  assert(Math.abs(moves.zoomSeconds - 30) < 0.2);
  assert.strictEqual(moves.again, "wet");
  assert(moves.wetLives < 3 && moves.zoomLives === 3 && moves.bowled >= 2);
  assert.deepStrictEqual([moves.topOfStairs, moves.bottomOfStairs, moves.airborneOnStairs], [60, 500, 0]);
  assert(moves.zoomLeap && !moves.walkLeap);
  assert.deepStrictEqual(moves.unreachable, []);
  assert.deepStrictEqual([moves.finish, moves.next], ["celebrating", "Level 3"]);

  const perf = await page.evaluate(() => {
    fresh(true); zoom(); put(7000, HOUSE_UP); state.keys.right = true; step(3); render();
    const t = performance.now();
    for (let i = 0; i < 60; i++) render();
    return (performance.now() - t) / 60;
  });
  console.log("ms per frame", perf.toFixed(2));

  const snap = async (name, scene) => {
    await page.evaluate(scene);
    await page.evaluate(() => render());
    await page.locator("#game").screenshot({ path: shot(name) });
  };
  await snap("house-start", () => { fresh(true); put(250, HOUSE_DOWN); step(20); });
  await snap("house-tub", () => { fresh(true); put(4680, -130); step(24); });
  await snap("house-soaked", () => { fresh(true); put(4980, HOUSE_UP); levelRuntime.bath.phase = "wet"; state.keys.right = true; step(75); });
  await snap("house-towels", () => { fresh(true); put(6000, HOUSE_UP); levelRuntime.bath.phase = "wet"; state.keys.right = true; step(95); });
  await snap("house-zoomies", () => { fresh(true); put(7080, HOUSE_UP); zoom(); state.keys.right = true; step(24); });
  await snap("house-face-rub", () => { fresh(true); zoom(); put(7000, HOUSE_UP); step(64); });

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
