// Usage: node tmp/verify-circus-trampolines.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2026-12-31-circus-${name}.png`);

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
    window.tick = () => { clock += 1000 / 60; realUpdate(); };
    window.begin = (x) => {
      loadLevel(14);
      beginLevelPlay();
      levelRuntime.enemies = [];
      for (const s of levelRuntime.circusSealGates) s.gate.open = true;
      for (const k of ["ArrowUp", "ArrowRight", "ArrowLeft"]) setKey(k, false);
      state.lives = MAX_LIVES;
      state.dog.x = x;
      state.dog.y = 464;
      for (let i = 0; i < 12; i++) tick();
    };
    // Plays one attempt. presses: [frame, holdFrames]; stop: [frame, frames] lets go of right.
    window.attempt = ({ x, presses, stop, until, frames = 200, y, vy }) => {
      begin(x);
      if (y != null) { state.dog.y = y; state.dog.vy = vy || 0; state.dog.onGround = false; }
      const lives = state.lives;
      let minY = 999;
      for (let f = 0; f < frames; f++) {
        for (const [at, hold] of presses) {
          if (f === at) setKey("ArrowUp", true);
          if (f === at + hold) setKey("ArrowUp", false);
        }
        setKey("ArrowRight", until != null && state.dog.x < until && !(stop && f >= stop[0] && f < stop[0] + stop[1]));
        tick();
        minY = Math.min(minY, state.dog.y);
        if (state.lives < lives) return { hit: true, minY, x: state.dog.x };
      }
      return { hit: false, minY, x: state.dog.x, bones: state.bonesCollected };
    };
  });

  // Each pair: no single jump (tapped, half held or held) gets through, a double jump does.
  const pairs = await page.evaluate(() => {
    const hoops = LEVELS[14].flameHoops;
    const out = [];
    hoops.forEach((h, i) => {
      const next = hoops[i + 1];
      if (h.high || !next || next.high || next.x - h.x > 200) return;
      let single = 0;
      const doubles = new Set();
      for (let x = h.x - 260; x < h.x - 90; x += 12) {
        const until = next.x + 60;
        for (const hold of [3, 40]) for (const stop of [null, [15, 6], [22, 6], [22, 14]]) {
          const r = attempt({ x, presses: [[1, hold]], stop, until, frames: 95 });
          if (!r.hit && r.x > next.x + 7) single++;
        }
        for (let tap = 20; tap < 44; tap += 2) {
          const r = attempt({ x, presses: [[1, 3], [tap, 3]], until, frames: 110 });
          if (!r.hit && r.x > next.x + 7) doubles.add(tap);
        }
      }
      out.push({ x: h.x, single, doubles: [...doubles].sort((a, b) => a - b) });
    });
    return out;
  });
  console.log(JSON.stringify(pairs));
  assert.strictEqual(pairs.length, 5);
  for (const p of pairs) {
    assert.strictEqual(p.single, 0, `single jump clears the pair at ${p.x}`);
    assert(p.doubles.length >= 5, `double jump window too small at ${p.x}`);
  }

  // Bounce heights, and when a press counts.
  const b = await page.evaluate(() => {
    const t = LEVELS[14].trampolines[0];
    const x = t.x + t.w / 2 - 37;
    const ground = 464 - attempt({ x: 2560, presses: [[1, 3]], frames: 60 }).minY;
    const peak = (o) => {
      // Drop from rest: contact on about frame 20, take-off about 9 frames later.
      begin(x);
      state.dog.y = 300; state.dog.vy = 0; state.dog.onGround = false;
      let launched = -1, contact = -1, min = 999, launches = 0;
      const tr = levelRuntime.trampolines[0];
      tr.launchedAt = 0;
      state.trampolineRide = null;
      state.trampolineLateUntil = 0;
      for (let f = 0; f < 75; f++) {
        if (f === o.at) setKey("ArrowUp", true);
        if (f === o.at + 3) setKey("ArrowUp", false);
        const was = tr.launchedAt;
        tick();
        if (state.trampolineRide && contact < 0) contact = f;
        if (tr.launchedAt !== was && launched < 0) launched = f;
        if (launched >= 0) min = Math.min(min, state.dog.y);
      }
      return { at: o.at, contact, launched, height: Math.round(tr.y - 36 - min) };
    };
    return { ground: Math.round(ground), plain: peak({ at: 999 }), times: [14, 16, 19, 22, 26, 31].map((at) => peak({ at })),
      high: (() => { let m = 999; for (let tap = 14; tap < 40; tap++) m = Math.min(m, attempt({ x: 2400, presses: [[1, tap > 30 ? 28 : 12], [tap, 3]], frames: 90 }).minY); return m; })(),
      walk: attempt({ x: t.x - 150, presses: [], until: t.x + 10, frames: 70 }) };
  });
  console.log(JSON.stringify(b));
  assert(Math.abs(b.plain.height - b.ground) < 15, "plain bounce should match a normal jump");
  for (const t of b.times) assert(Math.abs(t.height - 507) < 15, `press at frame ${t.at} gave ${t.height}`);
  assert(b.walk.minY < 340, "walking onto the mat should bounce him");

  // Every high ring: walking under is safe, only the super bounce gets its bone.
  const rings = await page.evaluate(() => LEVELS[14].flameHoops.filter((h) => h.high).map((h, i) => {
    const t = LEVELS[14].trampolines[i];
    const got = () => levelRuntime.bones.find((bn) => bn.y === h.y && bn.x === h.x).taken;
    const under = attempt({ x: h.x - 130, presses: [], until: h.x + 100, frames: 70 });
    const play = (press, until) => {
      const r = attempt({ x: t.x - 140, presses: press.map((p) => [p, 3]), until, frames: 170 });
      return { ...r, got: got() };
    };
    // Run at the mat from different spots, press jump on contact, and just keep holding right.
    const supers = [];
    for (let off = 200; off >= 80; off -= 8) {
      begin(t.x - off);
      const lives = state.lives;
      setKey("ArrowRight", true);
      let pressed = false;
      for (let f = 0; f < 150; f++) {
        if (state.trampolineRide && !pressed) { pressed = true; setKey("ArrowUp", true); }
        tick();
        if (pressed && !state.trampolineRide) setKey("ArrowUp", false);
        if (state.dog.x > h.x + 60) break;
      }
      supers.push({ off, got: got(), hit: state.lives < lives });
    }
    // The same, but arriving in a jump, so he lands on different parts of the mat.
    const jumpIn = [];
    for (let off = 230; off >= 120; off -= 8) {
      begin(t.x - off);
      const lives = state.lives;
      setKey("ArrowRight", true);
      setKey("ArrowUp", true); tick(); tick(); setKey("ArrowUp", false);
      let pressed = false;
      for (let f = 0; f < 170; f++) {
        if (state.trampolineRide && !pressed) { pressed = true; setKey("ArrowUp", true); }
        tick();
        if (pressed && !state.trampolineRide) setKey("ArrowUp", false);
        if (state.dog.x > h.x + 60) break;
      }
      jumpIn.push({ off, pressed, got: got(), hit: state.lives < lives });
    }
    // No press on the mat, then a double jump at any point: never high enough.
    const plain = [999, 52, 56, 60, 64, 68, 72].some((p) => play([p], h.x + 60).got);
    return { x: h.x, underHit: under.hit, wins: supers.filter((s) => s.got && !s.hit).length, of: supers.length, jumpIn: jumpIn.filter((s) => s.pressed).map((s) => `${s.off}:${s.got && !s.hit ? "ok" : s.hit ? "burnt" : "miss"}`), plain };
  }));
  console.log(JSON.stringify(rings));
  for (const r of rings) {
    assert(!r.underHit, `burnt walking under ring ${r.x}`);
    assert(!r.plain, `ring ${r.x} reached without a super bounce`);
    assert(r.wins === r.of, `ring ${r.x} too hard`);
  }

  // Screenshots
  const snap = async (name, opts, frames) => {
    const r = await page.evaluate(([o, n]) => attempt({ ...o, frames: n }), [opts, frames]);
    assert(!r.hit, `burnt while taking the ${name} screenshot`);
    await page.waitForTimeout(120);
    await page.locator("#game").screenshot({ path: shot(name) });
  };
  const run = await page.evaluate(() => {
    for (let x = 900; x < 1040; x += 6) {
      const o = { x, presses: [[1, 3], [27, 3]], until: 1500 };
      const r = attempt({ ...o, frames: 90 });
      if (!r.hit && r.x > 1300) return o;
    }
    return null;
  });
  await snap("double-rings", run, Math.round((1200 - run.x) / 4.3));
  await snap("trampoline", { x: 2560, presses: [], until: 2900 }, 28);
  await snap("high-ring", { x: 2560, presses: [[28, 3]], until: 2990 }, 70);

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
