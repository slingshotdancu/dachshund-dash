// Usage: node tmp/verify-state-fair.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2027-01-02-${name}.png`);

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
    window.fresh = (only) => {
      Object.assign(state.keys, { left: false, right: false, jump: false, down: false });
      state.jumpHeld = false;
      loadLevel(17, { resetLives: true });
      beginLevelPlay();
      if (only) levelRuntime.enemies = levelRuntime.enemies.filter(only);
    };
    window.step = (n, each) => {
      for (let i = 0; i < n; i++) {
        window.clock += 1000 / 60;
        realUpdate();
        if (each && each(i)) return i;
      }
      return -1;
    };
    window.put = (x, feet = 500) => Object.assign(state.dog, { x, y: feet - state.dog.h, vx: 0, vy: 0, onGround: true, facing: 1 });
    window.tapJump = () => {
      setKey("Space", true);
      setKey("Space", false);
    };
    window.withPig = (x, only) => {
      fresh(only);
      put(x);
      Object.assign(levelRuntime.fair.pig, { phase: "follow", x: x - 60 });
    };
  });

  // The creek is too wide for a normal Henry, whatever mix of super jump and double jump he tries.
  const creek = await page.evaluate(() => {
    const tries = [];
    for (let superAt = 0; superAt <= 2; superAt++) {
      for (let airAt = 20; airAt <= 84; airAt += 4) {
        withPig(5900, () => false);
        state.keys.right = true;
        step(200, () => state.dog.x > FAIR_CREEK.x - 6);
        setKey("Space", true);
        step(airAt, (i) => { if (!superAt && i === 2) setKey("Space", false); return false; });
        setKey("Space", false);
        tapJump();
        step(200, () => state.lives < 3 || state.dog.x > FAIR_CREEK.x + FAIR_CREEK.w);
        tries.push({ lives: state.lives, x: Math.round(state.dog.x) });
      }
    }
    return { count: tries.length, crossed: tries.filter((t) => t.x > FAIR_CREEK.x).length, minLives: Math.min(...tries.map((t) => t.lives)) };
  });
  console.log("creek", JSON.stringify(creek));
  assert.strictEqual(creek.crossed, 0);
  assert.strictEqual(creek.minLives, 2, "falling in costs one heart, not all of them");

  // Hot dogs: one at a time, 2.65 times as long after three, back to normal when the time is up.
  const long = await page.evaluate(() => {
    withPig(5130, () => false);
    put(5130, 432);
    state.keys.right = true;
    const widths = [];
    step(200, () => {
      const n = levelRuntime.fair.long.count;
      if (n && widths.length < n) widths.push(n);
      return n === 3;
    });
    state.keys.right = false;
    step(50);
    const out = { eaten: widths, ratio: state.dog.w / 74 };
    step(60 * 17);
    const after = state.dog.w;
    put(4700);
    step(2);
    return { ...out, after, back: levelRuntime.fair.hotDogs.filter((h) => !h.taken).length };
  });
  console.log("long", JSON.stringify(long));
  assert(long.ratio > 2 && long.ratio < 3);
  assert.strictEqual(long.after, 74);
  assert.strictEqual(long.back, 3);

  // Two hot dogs are not enough.
  const two = await page.evaluate(() => {
    withPig(5900, () => false);
    Object.assign(levelRuntime.fair.long, { count: 2, ticks: 900 });
    state.keys.right = true;
    step(200, () => state.dog.x > FAIR_CREEK.x - 20);
    tapJump();
    step(200, () => state.lives < 3);
    return { lives: state.lives, x: state.dog.x < FAIR_CREEK.x, line: levelRuntime.fair.pig.line };
  });
  assert.deepStrictEqual(two, { lives: 2, x: true, line: "Eat all three hot dogs!" });

  // The wheel carries him all the way round without dropping him, and its passengers bite.
  const wheel = await page.evaluate(() => {
    const out = {};
    const board = (only, pick) => {
      withPig(2290, only);
      step(1);
      const cart = levelRuntime.platforms.find((p) => p.cart === pick);
      step(2000, () => { put(100); return cart.y > 470; });
      return cart;
    };
    const cart = board(() => false, 0);
    put(cart.x + 40, cart.y - 30);
    step(20);
    let off = 0;
    let top = 999;
    step(1500, () => { if (!state.dog.onGround) off += 1; top = Math.min(top, state.dog.y); return false; });
    out.ride = { off, top: Math.round(top), bones: state.bonesCollected, lives: state.lives };
    const rider = (e) => e.cart === 4;
    let c = board(rider, 4);
    put(c.x + levelRuntime.enemies[0].seat - 10, c.y);
    step(4);
    out.bump = state.lives;
    c = board(rider, 4);
    const e = levelRuntime.enemies[0];
    put(e.x - 12, e.y - 30);
    state.dog.vy = 4;
    step(20, () => e.dying);
    out.stomp = { dying: e.dying, lives: state.lives };
    return out;
  });
  console.log("wheel", JSON.stringify(wheel));
  assert.strictEqual(wheel.ride.off, 0);
  assert.strictEqual(wheel.ride.bones, 3);
  assert.strictEqual(wheel.bump, 2);
  assert.deepStrictEqual(wheel.stomp, { dying: true, lives: 3 });

  const coaster = await page.evaluate(() => {
    withPig(2950);
    put(2980, 360);
    step(40, () => levelRuntime.fair.coaster.phase === "ride");
    let fastest = 0;
    const ticks = step(1200, () => { fastest = Math.max(fastest, levelRuntime.fair.coaster.v); return levelRuntime.fair.coaster.phase !== "ride"; });
    step(60);
    const out = { seconds: +(ticks / 60).toFixed(1), fastest: +fastest.toFixed(1), x: Math.round(state.dog.x), feet: state.dog.y + 36, lives: state.lives, bones: state.bonesCollected };
    step(500);
    return { ...out, cart: levelRuntime.fair.coaster.phase };
  });
  console.log("coaster", JSON.stringify(coaster));
  assert(coaster.seconds > 4 && coaster.seconds < 10 && coaster.lives === 3 && coaster.bones === 3);
  assert.strictEqual(coaster.feet, 430, "he gets out on the exit platform");
  assert.strictEqual(coaster.cart, "wait");

  // All the bones but no piglet: the flag does not count yet.
  const gate = await page.evaluate(() => {
    fresh(() => false);
    state.bonesCollected = state.totalBones;
    put(7740);
    step(3);
    return { mode: state.mode, text: statusEl.textContent };
  });
  assert.strictEqual(gate.mode, "playing");
  assert(/piglet/.test(gate.text));

  // Start to finish with the real controls.
  const run = await page.evaluate(() => {
    fresh();
    state.debugInvincible = true; // the route is on trial here, not the bot's reflexes
    const dog = state.dog;
    const fair = levelRuntime.fair;
    const log = [];
    let wait = 0;
    const jump = () => { tapJump(); wait = 18; };
    const go = (x, slack = 6) => {
      const dx = x - (dog.x + dog.w / 2);
      state.keys.right = dx > slack;
      state.keys.left = dx < -slack;
      return Math.abs(dx) <= slack + 3;
    };
    const leg = (name, limit, each) => {
      const t = step(limit * 60, () => { wait = Math.max(0, wait - 1); return each(); });
      go(dog.x + dog.w / 2);
      log.push(`${name}:${t < 0 ? "TIMEOUT" : (t / 60).toFixed(1)}`);
    };
    const bone = (i) => {
      const b = levelRuntime.bones[i];
      leg(`bone${i}`, 30, () => {
        go(b.x);
        if (!wait && Math.abs(b.x - dog.x - dog.w / 2) < 110 && b.y < dog.y && (dog.onGround || (dog.vy > -2 && state.airJumpsUsed === 0 && b.y < dog.y - 20))) jump();
        return b.taken;
      });
    };
    bone(0); bone(1); bone(2);
    const wheelBones = levelRuntime.bones.slice(3, 6);
    leg("wheel", 90, () => {
      const on = dog.onGround && state.supportingPlatform?.cart !== undefined;
      if (on) go(state.supportingPlatform.x + 70);
      else {
        const next = levelRuntime.platforms.filter((p) => p.cart !== undefined).sort((a, b) => b.y - a.y)[0];
        if (go(next.x + 60) && dog.onGround && next.y > 440 && !wait) jump();
      }
      return wheelBones.every((b) => b.taken) && dog.y > 380;
    });
    leg("coaster", 40, () => {
      if (fair.coaster.phase === "ride") return true;
      const near = go(3000, 8);
      if (!wait && dog.onGround && (dog.y > 420 ? dog.x > 2840 : near)) jump();
      return false;
    });
    leg("ride", 15, () => fair.coaster.phase !== "ride" && dog.onGround);
    bone(9);
    leg("hot dogs", 20, () => {
      const h = fair.hotDogs.find((d) => !d.taken);
      if (!h) return true;
      go(h.x);
      if (!wait && dog.onGround && dog.y > 420 && dog.x + dog.w > 5050) jump();
      return false;
    });
    const wide = { before: 0 };
    bone(10);
    leg("creek", 10, () => {
      state.keys.right = true;
      wide.before = Math.max(wide.before, dog.w);
      if (dog.x + dog.w > FAIR_CREEK.x + 4 && dog.onGround) jump();
      return Boolean(fair.bridge);
    });
    leg("home", 20, () => fair.home && !fair.bridge);
    bone(11);
    leg("flag", 20, () => { go(7768); return state.mode === "celebrating"; });
    return { log: log.join(" "), long: +(wide.before / 74).toFixed(2), bones: state.bonesCollected, mode: state.mode, hearts: state.lives };
  });
  console.log("run", JSON.stringify(run));
  assert(run.bones === 12 && run.mode === "celebrating" && !/TIMEOUT/.test(run.log));

  // The new footbridge can be walked both ways.
  const walk = await page.evaluate(() => {
    fresh(() => false);
    Object.assign(levelRuntime.fair, { home: true });
    Object.assign(levelRuntime.fair.pig, { phase: "home", ticks: 0, x: FAIR_MAMA_X - 30 });
    put(6800);
    step(320);
    state.keys.left = true;
    step(400, () => state.dog.x < 6000);
    return { x: Math.round(state.dog.x), lives: state.lives };
  });
  assert(walk.x < 6010 && walk.lives === 3);

  // Pictures
  const snap = async (name, setup) => {
    await page.evaluate(setup);
    await page.evaluate(() => render());
    await page.locator("#game").screenshot({ path: shot(name) });
  };
  await snap("fair-piglet", () => { fresh(); put(300); step(25); state.keys.right = true; step(82); });
  await snap("fair-wheel", () => {
    withPig(2290, (e) => e.cart !== undefined);
    step(1);
    const cart = levelRuntime.platforms.find((p) => p.cart === 0);
    step(2000, () => { put(100); return cart.y > 470; });
    put(cart.x + 54, cart.y - 20);
    step(590);
  });
  await snap("fair-coaster", () => { withPig(2950); put(2980, 360); step(600, () => levelRuntime.fair.coaster.s > 760 && fairTrackAt(levelRuntime.fair.coaster.s).angle > 0.9); });
  await snap("fair-loop", () => { step(200, () => Math.abs(fairTrackAt(levelRuntime.fair.coaster.s).angle) > 2.9); });
  await snap("fair-longest-dog", () => { withPig(5150); put(5150, 430); step(3); state.keys.right = true; step(66); });
  await snap("fair-stretch", () => { step(600, () => state.dog.x > 5990); tapJump(); step(300, () => levelRuntime.fair.bridge?.ticks === 34); });
  await snap("fair-bridge", () => { step(400, () => levelRuntime.fair.pig.phase === "cross" && levelRuntime.fair.pig.x > 6400); });
  await snap("fair-home", () => { step(400, () => levelRuntime.fair.home); state.keys.right = false; step(135); });
  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => { console.error(e); process.exit(1); });
