// Checks the dark corgi boss look on Level 10, and that Level 6 keeps its sunset.
const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";
const OUT = process.env.OUT || "changelog/2026-12-27-corgi-lair-";

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(URL);
    await p.waitForTimeout(600);
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0; // the script steps the game itself
      window.thumps = 0;
      const realTone = tone;
      tone = (...a) => { if (a[0] === 74) thumps += 1; else realTone(...a); };
      window.place = (x) => {
        state.dog.x = x;
        const under = levelRuntime.platforms.filter((q) => q.x <= x + 40 && q.x + q.w >= x + 40);
        state.dog.y = Math.min(...under.map((q) => q.y)) - state.dog.h;
        state.cameraX = Math.max(0, Math.min(levelRuntime.worldWidth - canvas.width, x - 300));
        render();
      };
      // Average brightness of the top-left, top-right and middle sky, away from the HUD.
      window.sky = () => [[20, 70], [800, 70], [420, 120]].map(([x, y]) => {
        const d = ctx.getImageData(x, y, 120, 60).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 4) sum += (d[i] + d[i + 1] + d[i + 2]) / 3;
        return sum / (d.length / 4);
      });
    });
    const load = (i) => p.evaluate((i) => {
      loadLevel(i, { resetLives: true });
      state.mode = "playing";
      state.debugInvincible = true;
      for (const s of levelRuntime.sirens) s.disabled = true;
    }, i);
    const shot = async (name) => {
      const url = await p.evaluate(() => canvas.toDataURL());
      require("fs").writeFileSync(`${OUT}${name}.png`, Buffer.from(url.split(",")[1], "base64"));
    };

    await load(9);
    await p.evaluate(() => place(200));
    const start = await p.evaluate(() => sky());
    assert(start.every((v) => v < 50), `too bright: ${start}`);
    assert(Math.max(...start) - Math.min(...start) < 6, `uneven: ${start}`);
    await shot("start");
    await p.evaluate(() => place(2300));
    await shot("approach");
    await p.evaluate(() => { levelRuntime.boss.health = 4; levelRuntime.boss.phase2 = true; place(3440); });
    const arena = await p.evaluate(() => sky());
    assert(Math.abs(arena[1] - start[1]) < 10, "same light at the boss as at the start");
    await shot("boss");

    // Steps are silent early, heard on the approach, and stop when the boss is on screen or beaten.
    const steps = await p.evaluate(() => {
      const count = (x, after) => {
        loadLevel(9, { resetLives: true });
        place(x);
        after?.();
        lairThump.nextAt = 0;
        thumps = 0;
        AUDIO.muted = false;
        updateLairThumps(levelRuntime, Date.now());
        return thumps;
      };
      return [count(200), count(2300), count(3440), count(2300, () => { levelRuntime.boss.dead = true; })];
    });
    assert.deepEqual(steps, [0, 1, 0, 0]);

    // Rendering cost, in case the edge light or hair gets expensive.
    await load(9);
    const ms = await p.evaluate(() => {
      place(2300);
      const t = performance.now();
      for (let i = 0; i < 120; i++) { render(); ctx.getImageData(0, 0, 1, 1); }
      return (performance.now() - t) / 120;
    });
    console.log(`render: ${ms.toFixed(1)} ms per frame`);

    // Only corgi boss stages change; the saved Corgi Overlord level would get the look too.
    const lairs = await p.evaluate(() => LEVELS.filter(isCorgiLair).map((l) => l.id));
    assert.deepEqual(lairs, [10]);
    await load(5);
    await p.evaluate(() => place(200));
    assert((await p.evaluate(() => sky())).every((v) => v > 130), "Level 6 stays bright");

    assert.deepEqual(errors, []);
    console.log("ok");
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
