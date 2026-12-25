// Plays Level 20 with real key presses: bark him down, throw his letters at him, break the window, rip the shorts.
const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";
const OUT = process.env.OUT || "changelog/2026-12-25-mailman-v2-";

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(URL);
    await p.waitForTimeout(600);
    await p.addScriptTag({ url: new global.URL("saved-levels/level-20-corgi-overlord.js", URL).href });
    const shot = (name) => p.locator("#game").screenshot({ path: `${OUT}${name}.png` });
    const start = () => p.evaluate(() => { loadLevel(19, { resetLives: true }); beginLevelPlay(); });
    const letterAt = (x) => p.evaluate((x) => {
      const m = levelRuntime.mail;
      m.phase = "window";
      m.throwIn = 1e6;
      m.windup = 0;
      m.letters = [{ x, y: 380, vx: 0, vy: 2, angle: 0, spin: 0, landed: 0 }];
    }, x);

    // The saved Corgi Overlord level still loads and plays.
    await p.evaluate(() => {
      window.realLevel20 = LEVELS[19];
      LEVELS[19] = SAVED_LEVEL_20_CORGI_OVERLORD;
      loadLevel(19, { resetLives: true });
      beginLevelPlay();
    });
    await p.waitForTimeout(200);
    assert.equal(await p.evaluate(() => `${state.mode} ${levelRuntime.boss.name} ${levelRuntime.boss.health}`), "playing Corgi Overlord 12");
    await p.evaluate(() => { LEVELS[19] = realLevel20; });

    // Opening: no letters fly until he is knocked down, and only barks in mid-air count.
    const opening = (airborne) => p.evaluate((airborne) => {
      loadLevel(19, { resetLives: true });
      beginLevelPlay();
      const m = levelRuntime.mail;
      m.x = 440;
      state.dog.x = 230;
      state.dog.y = airborne ? 300 : 464;
      state.dog.onGround = !airborne;
    }, airborne);
    const fight = () => p.evaluate(() => { const m = levelRuntime.mail; return [m.phase, m.barkHits, m.letters.length]; });
    await opening(false);
    await p.waitForTimeout(150);
    for (let i = 0; i < 3; i++) await p.keyboard.press("Slash");
    await p.waitForTimeout(400);
    assert.deepEqual(await fight(), ["stroll", 0, 0]);
    await opening(true);
    await p.keyboard.press("Slash");
    await p.waitForTimeout(150);
    assert.deepEqual(await fight(), ["stroll", 1, 0]);
    await opening(true);
    await p.keyboard.press("KeyF");
    assert.deepEqual(await fight(), ["down", 3, 7]);

    // Spilled mail never hurts, and can be picked up off the floor.
    await p.evaluate(() => {
      state.freezeUntil = 0;
      state.dog.x = 200;
      state.dog.y = 464;
      levelRuntime.mail.letters = [185, 270].map((x) => ({ x, y: 420, vx: 0, vy: 1, angle: 0, spin: 0, landed: 0, spill: true, sway: 0 }));
    });
    await p.waitForTimeout(1200);
    assert.deepEqual(await p.evaluate(() => [state.lives, levelRuntime.mail.held]), [3, 1]);

    // A letter on Henry's back hurts; one at his mouth is caught, up to three.
    await start();
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => levelRuntime.worldWidth), 960);
    await letterAt(220);
    await p.waitForTimeout(700);
    assert.deepEqual(await p.evaluate(() => [state.lives, levelRuntime.mail.held]), [2, 0]);
    await start();
    await p.waitForTimeout(300);
    for (const held of [1, 2, 3, 3]) {
      await letterAt(270);
      await p.waitForTimeout(700);
      assert.deepEqual(await p.evaluate(() => [state.lives, levelRuntime.mail.held]), [3, held]);
    }
    await p.evaluate(() => { levelRuntime.mail.x = 600; });
    await p.keyboard.press("KeyF");
    assert.equal(await p.evaluate(() => levelRuntime.mail.held), 2);
    assert.equal(await p.evaluate(() => state.combat.barkCooldownUntil), 0, "throwing must not use up the super bark");

    // Play it through with keys only. Hearts are topped up so the bot always finishes; hits are counted.
    await start();
    const keys = new Set();
    const hold = async (k, on) => {
      if (on === keys.has(k)) return;
      if (on) { keys.add(k); await p.keyboard.down(k); } else { keys.delete(k); await p.keyboard.up(k); }
    };
    let hits = 0;
    const took = {};
    const t0 = Date.now();
    const seen = new Set();
    while (Date.now() - t0 < 180000) {
      const s = await p.evaluate(() => {
        const m = levelRuntime.mail;
        const lost = MAX_LIVES - state.lives;
        state.lives = MAX_LIVES;
        const spill = m.letters.filter((q) => q.spill && q.y > 380).sort((a, c) => Math.abs(a.x - state.dog.x) - Math.abs(c.x - state.dog.x))[0];
        const l = spill || m.letters.filter((q) => !q.landed && !q.spill).sort((a, c) => c.y - a.y)[0];
        // Where the lowest letter will be when it reaches Henry's height
        let land = null;
        if (l) {
          let { x, y, vy } = l;
          while (y < 462) { vy += MAIL_LETTER_GRAVITY; x += l.vx; y += vy; }
          land = { x: spill ? l.x : x };
        }
        return { mode: state.mode, ticks: m.phaseTicks, lost, phase: m.phase, x: m.x, dir: m.dir, held: m.held, returned: m.returned, rips: m.rips, grab: m.grab, land, dog: state.dog.x + 37, ground: state.dog.onGround, dogY: state.dog.y, facing: state.dog.facing, letters: m.letters.length, windup: m.windup };
      });
      hits += s.lost;
      if (!took[s.phase]) took[s.phase] = Math.round((Date.now() - t0) / 100) / 10;
      const snap = async (name, when) => { if (when && !seen.has(name)) { seen.add(name); await shot(name); } };
      await snap("stroll", s.phase === "stroll" && s.x > 330 && s.x < 640);
      await snap("down", s.phase === "down" && s.letters > 3 && s.ticks > 90);
      await snap("window", s.phase === "window" && s.letters > 0 && s.x > 270 && s.x < 690);
      await snap("break", s.phase === "break");
      await snap("rip", s.grab > 0 && s.rips === 2);
      await snap("flee", s.phase === "flee" && s.ticks > 70);
      await snap("truck", s.phase === "truck" && s.ticks > 110);
      if (s.mode !== "playing") break;
      if (s.phase === "stroll") {
        const gap = s.x - s.dog;
        await hold("ArrowLeft", gap < -90);
        await hold("ArrowRight", gap > 90);
        const near = Math.abs(gap) < 170 && s.x > 40 && s.x < 920 && seen.has("stroll");
        await hold("ArrowUp", s.ground && near);
        if (!s.ground && s.dogY < 370) await p.keyboard.press("Slash", { delay: 20 });
      } else if (s.phase === "window" || s.phase === "down") {
        await hold("ArrowUp", false);
        const want = s.land ? s.land.x - s.facing * 40 : s.dog;
        await hold("ArrowLeft", want < s.dog - 8);
        await hold("ArrowRight", want > s.dog + 8);
        if (s.held > 0 && s.x > 60 && s.x < 900) await p.keyboard.press("KeyF");
      } else if (s.phase === "shorts") {
        const gap = s.x - s.dog;
        await hold("ArrowLeft", gap < -30);
        await hold("ArrowRight", gap > 30);
        await hold("ArrowUp", s.ground && Math.abs(gap) < 130);
      } else {
        for (const k of [...keys]) await hold(k, false);
      }
      await p.waitForTimeout(16);
    }
    for (const k of [...keys]) await hold(k, false);
    console.log({ phaseStartedAt: took, seconds: (Date.now() - t0) / 1000, hits });
    assert.deepEqual([...seen].sort(), ["break", "down", "flee", "rip", "stroll", "truck", "window"]);
    assert.deepEqual(await p.evaluate(() => [state.mode, levelRuntime.boss.dead, levelRuntime.mail.returned, levelRuntime.mail.rips]), ["celebrating", true, 5, 5]);
    await p.waitForFunction(() => state.mode === "won", null, { timeout: 5000 });

    // Landing on the chair works, and running out of hearts restarts the level cleanly.
    await start();
    await p.evaluate(() => { state.dog.x = 440; state.dog.y = 300; levelRuntime.mail.throwIn = 1e6; });
    await p.waitForTimeout(900);
    assert.equal(await p.evaluate(() => state.dog.y + state.dog.h), 432);
    await p.evaluate(() => { levelRuntime.mail.returned = 3; for (let i = 0; i < 3; i++) { state.invulnerableUntil = 0; takeHit("Test."); } });
    assert.equal(await p.evaluate(() => state.mode), "dead");
    await p.waitForTimeout(100);
    await p.keyboard.press("KeyC");
    assert.deepEqual(await p.evaluate(() => [state.mode, levelRuntime.mail.returned, state.lives]), ["title", 0, 3]);

    // Level 10 keeps its own boss.
    await p.evaluate(() => { loadLevel(9, { resetLives: true }); beginLevelPlay(); });
    await p.waitForTimeout(200);
    assert.equal(await p.evaluate(() => `${levelRuntime.boss.name} ${levelRuntime.mail}`), "Corgi Captain null");
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
