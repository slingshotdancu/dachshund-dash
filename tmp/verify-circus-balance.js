// Usage: node tmp/verify-circus-balance.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2026-12-31-circus-balance-${name}.png`);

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
    // Drive frames by hand on a fake clock so the numbers do not depend on machine speed.
    const realUpdate = update;
    let clock = Date.now();
    Date.now = () => clock;
    update = () => {};
    window.tick = () => { clock += 1000 / 60; realUpdate(); };
    window.keys = (dir) => { state.keys.left = dir < 0; state.keys.right = dir > 0; };
    window.sg = () => levelRuntime.circusSealGates[window.gateNo];
    // Defeat the gate's seals next to Henry and let him pick the balls up.
    window.setup = (gate) => {
      loadLevel(14, { resetLives: true });
      beginLevelPlay();
      window.gateNo = gate;
      keys(0);
      levelRuntime.circusActiveSealGate = gate;
      const seals = levelRuntime.enemies.filter((e) => e.sealGate === gate);
      levelRuntime.enemies = [];
      state.dog.x = sg().gate.x - 420;
      state.dog.y = 464;
      tick();
      for (const seal of seals) { seal.x = state.dog.x; defeatEnemy(seal); }
      for (let i = 0; i < 4; i++) tick();
      return { balancing: sg().balancing, balls: sg().stack.length };
    };
    // A player who sees the balls late and only reacts to a visible slip.
    window.play = (delayFrames, startAt, seconds) => {
      const seen = [];
      let peak = 0;
      for (let f = 0; f < seconds * 60; f++) {
        if (sg().complete) return { won: true, t: f / 60, peak };
        if (!sg().balancing) return { won: false, t: f / 60, peak };
        seen.push(sg().lean);
        peak = Math.max(peak, Math.abs(sg().lean));
        const l = seen[Math.max(0, seen.length - 1 - delayFrames)];
        const holding = state.keys.left || state.keys.right;
        if (Math.abs(l) > startAt) keys(Math.sign(l));
        else if (holding && Math.abs(l) < 0.12) keys(0);
        tick();
      }
      return { won: false, t: seconds, peak };
    };
  });

  const idle = [];
  for (const gate of [0, 1, 2]) {
    const n = gate + 1;
    // Balancing starts by itself once every ball is collected, with the balls stacked straight.
    assert.deepStrictEqual(await page.evaluate((g) => setup(g), gate), { balancing: true, balls: n });
    const xs = await page.evaluate(() => sg().stack.map((_, i) => circusStackPoint(sg(), i).x - state.dog.x - state.dog.w / 2));
    assert(xs.every((x) => x === 0), `not aligned: ${xs}`);

    // Doing nothing drops them; holding one way does too.
    const nothing = await page.evaluate(() => play(0, 9, 20));
    assert(!nothing.won, "idle player won");
    idle.push(nothing.t);
    const held = await page.evaluate((g) => {
      setup(g);
      keys(1);
      let f = 0;
      while (sg().balancing && f < 1200) { tick(); f++; }
      return f / 60;
    }, gate);
    assert(held < 3, `holding one way lasted ${held}s`);

    // The dropped balls can be picked up again, and the timer restarts.
    const again = await page.evaluate(() => {
      keys(0);
      const falls = sg().stack.length === 0 && sg().droppedBalls.every((b) => !b.picked);
      for (let f = 0; f < 90; f++) tick();
      for (let f = 0; f < 600 && !sg().balancing; f++) {
        const loose = sg().droppedBalls.find((b) => !b.picked);
        if (loose) keys(Math.sign(loose.x - state.dog.x - state.dog.w / 2));
        tick();
      }
      keys(0);
      return { falls, balancing: sg().balancing, ms: sg().balancingMs };
    });
    assert(again.falls && again.balancing && again.ms < 50, JSON.stringify(again));

    // Success rate for players with different reaction times.
    const rates = {};
    for (const delay of [12, 18, 24, 30]) {
      rates[`${Math.round(delay * 16.7)}ms`] = await page.evaluate(([g, d]) => {
        let wins = 0;
        for (let i = 0; i < 20; i++) { setup(g); wins += play(d, 0.2, 20).won; }
        return wins / 20;
      }, [gate, delay]);
    }
    console.log(`${n} ball(s): idle drop after ${nothing.t.toFixed(1)}s, win rate by reaction time`, JSON.stringify(rates));
    assert(rates["200ms"] >= 0.9, "a quick player should win");

    // Pressing Up neither jumps nor drops anything.
    const up = await page.evaluate((g) => {
      setup(g);
      setKey("ArrowUp", true);
      for (let f = 0; f < 20; f++) tick();
      setKey("ArrowUp", false);
      return { ground: state.dog.onGround, balancing: sg().balancing };
    }, gate);
    assert.deepStrictEqual(up, { ground: true, balancing: true });
  }
  assert(idle[0] > idle[1] && idle[1] > idle[2], `not harder each time: ${idle}`);

  // Defeat the seals where they really patrol, in either order. Even if Henry shuffles left
  // the whole time, the gate is on screen when the timer runs out.
  for (const gate of [0, 1, 2]) {
    for (const [end, reverse] of [["minX", false], ["maxX", false], ["minX", true]]) {
      const r = await page.evaluate(([g, end, reverse]) => {
        loadLevel(14, { resetLives: true });
        beginLevelPlay();
        window.gateNo = g;
        keys(0);
        levelRuntime.circusActiveSealGate = g;
        const seals = levelRuntime.enemies.filter((e) => e.sealGate === g);
        if (reverse) seals.reverse();
        levelRuntime.enemies = [];
        for (const seal of seals) {
          seal.x = end === "maxX" ? seal.maxX - seal.w : seal.minX;
          state.dog.x = seal.x - 30;
          state.dog.y = 464;
          tick();
          defeatEnemy(seal);
          for (let i = 0; i < 4; i++) tick();
        }
        const atOnce = sg().balancing;
        for (let f = 0; f < 600 && !sg().balancing; f++) { keys(1); tick(); }
        while (sg().balancing) { keys(-1); sg().lean = 0; sg().leanV = 0; tick(); }
        const left = sg().gate.x - state.cameraX;
        return { atOnce, won: sg().complete, shown: left >= 0 && left + sg().gate.w <= canvas.width };
      }, [gate, end, reverse]);
      assert(r.won && r.shown, JSON.stringify({ gate, end, reverse, r }));
      if (!reverse) assert(r.atOnce, `gate ${gate}: did not balance where the last seal fell`);
    }
  }

  // Rings stop him while balancing, and balls never roll past the gate.
  const safe = await page.evaluate(() => {
    setup(1);
    const ring = levelRuntime.flameHoops.reduce((a, h) => (h.x < sg().gate.x && h.x > a.x ? h : a), { x: 0 });
    state.dog.x = ring.x + 30;
    sg().gate.x = ring.x + 400; // bring the gate close, or its own limit stops him first
    const lives = state.lives;
    for (let f = 0; f < 90; f++) { keys(-1); sg().lean = 0; sg().leanV = 0; tick(); }
    const stopped = state.dog.x >= ring.x + 7 && state.lives === lives;
    setup(2);
    state.dog.x = sg().gate.x - 80;
    sg().lean = 1.2;
    for (let f = 0; f < 120; f++) tick();
    return { stopped, reach: sg().droppedBalls.every((b) => b.x < sg().gate.x - 37) };
  });
  assert.deepStrictEqual(safe, { stopped: true, reach: true });

  const capture = async (name, gate, lean, dir) => {
    await page.evaluate(([g, l, d]) => {
      setup(g);
      for (let f = 0; f < 70; f++) { sg().lean = 0; sg().leanV = 0; tick(); }
      keys(d); tick(); sg().lean = l;
    }, [gate, lean, dir]);
    await page.waitForTimeout(120);
    const box = await page.locator("#game").boundingBox();
    const clip = { x: box.x + box.width * 0.2, y: box.y + box.height * 0.6, width: box.width * 0.4, height: box.height * 0.4 };
    await page.screenshot({ path: shot(name), clip });
  };
  await page.evaluate(() => {
    setup(1);
    for (let f = 0; f < 660 && !sg().complete; f++) { keys(-1); sg().lean = 0; sg().leanV = 0; tick(); }
    keys(0);
    for (let f = 0; f < 12; f++) tick();
  });
  await page.waitForTimeout(120);
  await page.locator("#game").screenshot({ path: path.join(__dirname, "..", "changelog", "2027-01-01-circus-gate-in-view.png") });

  await capture("one", 0, 0.6, 1);
  await capture("centered", 2, 0, 0);
  await capture("slipping", 2, -0.6, -1);

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => { console.error(e); process.exit(1); });
