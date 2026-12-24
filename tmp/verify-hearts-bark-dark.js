const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";
const OUT = process.env.OUT || "changelog/2026-12-24-";

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(URL);
    await p.waitForTimeout(600);
    const shot = (name) => p.locator("#game").screenshot({ path: `${OUT}${name}.png` });
    // Counts filled hearts drawn by the HUD.
    const hearts = () => p.evaluate(() => {
      const real = drawHeartShape;
      let full = 0;
      drawHeartShape = (...a) => { if (!a.length) full += 1; real(...a); };
      drawLivesHUD();
      drawHeartShape = real;
      return full;
    });
    const play = (i) => p.evaluate((i) => {
      loadLevel(i, { resetLives: true });
      beginLevelPlay();
      for (const e of levelRuntime.enemies) e.dead = true;
    }, i);
    const hit = () => p.evaluate(() => { state.invulnerableUntil = 0; takeHit("Test."); });

    // Hearts follow health; lives stay put until a continue is used.
    await play(0);
    assert.equal(await hearts(), 3);
    await hit();
    assert.equal(await hearts(), 2);
    assert.equal(await p.evaluate(() => state.levelRespawnsLeft), 3);
    await p.waitForTimeout(100);
    await shot("hearts");
    await hit();
    await hit();
    assert.equal(await p.evaluate(() => state.mode), "dead");
    assert.equal(await hearts(), 0);

    // Faint screen no longer draws the footer.
    const texts = await p.evaluate(() => {
      const seen = [];
      const real = ctx.fillText;
      ctx.fillText = function (t, ...a) { seen.push(t); return real.call(this, t, ...a); };
      render();
      delete ctx.fillText;
      return seen;
    });
    assert(texts.includes("YOU FAINTED"));
    assert(!texts.some((t) => String(t).startsWith("Continue keeps")));
    await shot("fainted");
    await p.evaluate(() => continueRun());
    assert.equal(await hearts(), 3);
    assert.equal(await p.evaluate(() => state.levelRespawnsLeft), 2);

    // Barks, held still mid-animation.
    await play(0);
    await p.waitForTimeout(500);
    await p.evaluate(() => {
      window.realUpdate = update;
      update = () => {};
      window.realNow = Date.now;
      triggerBark();
      const t = realNow() + 90;
      Date.now = () => t;
    });
    await p.waitForTimeout(80);
    await shot("bark");
    await p.evaluate(() => {
      state.combat.barkWaves = [];
      const t = Date.now();
      state.barkBlast = { startedAt: t - 300, duration: SUPER_BARK_BLAST_MS };
    });
    await p.waitForTimeout(80);
    await shot("super-bark");
    await p.evaluate(() => { Date.now = realNow; update = realUpdate; state.barkBlast = null; });

    // Dark level: updates per second with a slowed CPU, lights off and on.
    await play(6);
    await p.waitForTimeout(100);
    await shot("lights-off");
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    const speed = (lit) => p.evaluate(async (lit) => {
      levelRuntime.darkRevealUntil = lit ? Date.now() + 1e6 : 0;
      const start = performance.now();
      let n = 0;
      while (performance.now() - start < 3000) {
        update();
        render();
        ctx.getImageData(0, 0, 1, 1); // force the frame to be painted
        n += 1;
        if (n % 5 === 0) await new Promise((r) => setTimeout(r));
      }
      return n / 3;
    }, lit);
    await speed(true);
    const off = (await speed(false) + await speed(false)) / 2;
    const on = (await speed(true) + await speed(true)) / 2;
    console.log({ off: Math.round(off), on: Math.round(on), ratio: +(off / on).toFixed(2) });
    if (!process.env.NO_SPEED_CHECK) assert(off / on > 0.75, "lights off should run about as fast as lights on");
    // The dog is drawn once per frame, with no canvas shadow.
    const draws = await p.evaluate(() => {
      const real = drawHenryFigure;
      const blur = [];
      levelRuntime.darkRevealUntil = 0;
      drawHenryFigure = (o) => { blur.push(ctx.shadowBlur); real(o); };
      render();
      drawHenryFigure = real;
      return blur;
    });
    assert.deepEqual(draws, [0]);
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
