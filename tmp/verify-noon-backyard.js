// Usage: node tmp/verify-noon-backyard.js [baseUrl]  (serve the repo first)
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
      loadLevel(16, { resetLives: true });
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
  });

  const sirens = await page.evaluate(() => LEVELS.filter((l) => l.sirens?.length || l.toys?.length).map((l) => l.id));
  assert.deepStrictEqual(sirens, [17], "the noon siren is only in Level 17");

  // A mole hurts from the side, ducks from barks, and goes down to a jump.
  const mole = await page.evaluate(() => {
    const out = {};
    const only = (e) => e.kind === "popMole" && e.x < 500;
    const untilUp = () => step(400, () => levelRuntime.enemies[0].rise === 1);
    fresh(only);
    put(300);
    untilUp();
    state.keys.right = true;
    step(60, () => state.lives < 3);
    out.side = state.lives;
    fresh(only);
    put(300);
    untilUp();
    triggerSuperBark();
    state.freezeUntil = 0;
    step(20);
    out.bark = { left: molesLeft(levelRuntime), rise: levelRuntime.enemies[0].rise };
    untilUp();
    put(433, 380);
    step(40, () => !molesLeft(levelRuntime));
    out.stomp = { left: molesLeft(levelRuntime), lives: state.lives, vy: state.dog.vy };
    return out;
  });
  console.log("mole", JSON.stringify(mole));
  assert.strictEqual(mole.side, 2);
  assert.deepStrictEqual(mole.bark, { left: 1, rise: 0 });
  assert(mole.stomp.left === 0 && mole.stomp.lives === 3 && mole.stomp.vy < 0);

  // Every bone but one mole: the flag does not count yet.
  const gate = await page.evaluate(() => {
    fresh((e) => e.kind === "popMole" && e.x < 500);
    state.bonesCollected = state.totalBones;
    put(6470);
    step(3);
    const before = state.mode;
    levelRuntime.enemies[0].dead = true;
    levelRuntime.enemies[0].boppedAt = 0;
    step(3);
    return { before, text: statusEl.textContent, after: state.mode };
  });
  assert.strictEqual(gate.before, "playing");
  assert.strictEqual(gate.after, "celebrating");

  const critters = await page.evaluate(() => {
    const out = {};
    const drop = (e) => { put(e.x + e.w / 2 - 37, e.y - 30); state.dog.vy = 4; };
    for (const kind of ["squirrel", "raccoon", "skunk"]) {
      fresh((e) => e.kind === kind);
      const e = levelRuntime.enemies[0];
      drop(e);
      step(20, () => e.dying);
      out[kind] = { dying: e.dying, lives: state.lives };
    }
    fresh((e) => e.kind === "opossum");
    const p = levelRuntime.enemies[0];
    drop(p);
    step(20, () => p.faint);
    put(p.x - 20);
    step(60);
    out.playingDead = { dying: p.dying, faint: p.faint > 0, lives: state.lives };
    put(100);
    step(240);
    drop(p);
    step(20, () => p.dying);
    out.secondTime = p.dying;
    fresh((e) => e.kind === "skunk");
    const s = levelRuntime.enemies[0];
    levelRuntime.enemies.length = 1;
    put(s.x - 130);
    step(200, () => state.lives < 3);
    out.sprayed = { lives: state.lives, text: statusEl.textContent };
    return out;
  });
  console.log("critters", JSON.stringify(critters));
  for (const kind of ["squirrel", "raccoon", "skunk"]) assert.deepStrictEqual(critters[kind], { dying: true, lives: 3 });
  assert.deepStrictEqual(critters.playingDead, { dying: false, faint: true, lives: 3 });
  assert(critters.secondTime);
  assert(/Skunked/.test(critters.sprayed.text));

  // The siren slows him, a miss gives the ball back, a hit shuts it up.
  const siren = await page.evaluate(() => {
    const out = {};
    fresh(() => false);
    put(2690, 280);
    step(3);
    out.held = state.toyHeld;
    put(3000);
    step(60 * 6);
    out.slowed = state.sirenSlowUntil > Date.now();
    state.dog.facing = -1;
    triggerSuperBark();
    state.freezeUntil = 0;
    step(400, () => !state.toyProjectile);
    out.returned = !levelRuntime.toys[0].taken && !state.toyHeld;
    levelRuntime.toys[0].taken = true;
    state.toyHeld = true;
    state.dog.facing = 1;
    triggerSuperBark(); // still cooling down, but a held ball can always be thrown
    step(200, () => !state.toyProjectile);
    step(2);
    out.silenced = levelRuntime.sirens[0].disabled && state.sirenSlowUntil === 0;
    return out;
  });
  console.log("siren", JSON.stringify(siren));
  assert.deepStrictEqual(siren, { held: true, slowed: true, returned: true, silenced: true });

  // Start to finish with the real controls: pick up every bone, bop every mole, touch the flag.
  const run = await page.evaluate(() => {
    fresh();
    state.debugInvincible = true; // the route is on trial here, not the bot's reflexes
    const dog = state.dog;
    let wait = 0;
    const go = (x) => {
      const dx = x - (dog.x + dog.w / 2);
      state.keys.right = dx > 5;
      state.keys.left = dx < -5;
      return Math.abs(dx) <= 8;
    };
    const ticks = step(60 * 240, () => {
      const moles = levelRuntime.enemies.filter((e) => e.kind === "popMole" && !e.dead);
      const siren = levelRuntime.sirens[0];
      const goals = [
        ...levelRuntime.bones.filter((b) => !b.taken).map((b) => ({ x: b.x, y: b.y })),
        ...moles.map((m) => ({ x: m.x + 22, mole: m })),
        ...levelRuntime.toys.filter((t) => !t.taken).map((t) => ({ x: t.x + 11, y: t.y })),
      ].sort((a, b) => a.x - b.x);
      const goal = goals[0] || { x: 6508, y: 480 };
      if (state.toyHeld && !siren.disabled && dog.x < siren.x - 60 && dog.x > 2500) { state.dog.facing = 1; triggerSuperBark(); }
      wait = Math.max(0, wait - 1);
      const feet = dog.y + dog.h;
      const there = go(goal.x);
      if (goal.mole) {
        if (dog.onGround && there && !wait && goal.mole.phase === "rumble" && goal.mole.clock < 8) { tapJump(); wait = 20; }
      } else if (dog.onGround && !wait && Math.abs(goal.x - dog.x - 37) < 130 && goal.y < dog.y - 4) { tapJump(); wait = 20; }
      else if (!dog.onGround && !wait && dog.vy > -3 && goal.y < dog.y - 20 && state.airJumpsUsed === 0) { tapJump(); wait = 20; }
      return state.mode === "celebrating";
    });
    return { seconds: Math.round(ticks / 60), bones: state.bonesCollected, moles: molesLeft(levelRuntime), at: Math.round(dog.x) };
  });
  console.log("run", JSON.stringify(run));
  assert(run.seconds > 0 && run.moles === 0 && run.bones === 10);

  // Pictures
  const snap = async (name, setup) => {
    await page.evaluate(setup);
    await page.evaluate(() => { state.sirenOverlayUntil = 0; render(); });
    await page.locator("#game").screenshot({ path: shot(name) });
  };
  await snap("backyard-start", () => { fresh(); put(250); step(120, () => levelRuntime.enemies[0].rise === 1); });
  await snap("backyard-bop", () => {
    fresh();
    put(1100);
    step(400, () => levelRuntime.enemies[2].rise === 1);
    put(1293, 385);
    step(40, () => levelRuntime.enemies[2].dead);
    step(7);
  });
  await snap("backyard-skunk", () => { fresh(); put(2560); step(90, () => levelRuntime.yard.stink.length); step(24); });
  await snap("backyard-siren", () => { fresh(); levelRuntime.enemies = levelRuntime.enemies.filter((e) => e.kind !== "skunk"); put(3050); step(60 * 5 + 40); state.keys.right = true; step(20); });
  await snap("backyard-far-end", () => { fresh(); put(4560); step(50); });
  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => { console.error(e); process.exit(1); });
