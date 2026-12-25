// Walks Henry into each Level 15 heart and checks that it restores health.
const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage();
    await p.goto(URL);
    await p.waitForTimeout(500);
    for (const i of [0, 1]) {
      await p.evaluate((i) => {
        loadLevel(14, { resetLives: true });
        beginLevelPlay();
        for (const e of levelRuntime.enemies) e.dead = true;
        state.lives = 1;
        state.dog.x = levelRuntime.hearts[i].x - 150;
        state.dog.y = 464;
      }, i);
      await p.keyboard.down("ArrowRight");
      await p.waitForFunction((i) => levelRuntime.hearts[i].taken, i, { timeout: 4000 });
      await p.keyboard.up("ArrowRight");
      assert.equal(await p.evaluate(() => state.lives), 2);
    }
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
