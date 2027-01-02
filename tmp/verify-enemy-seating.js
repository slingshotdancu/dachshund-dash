// Plays every level's enemies through real updates and checks that none leaves the ground it stands on.
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 2 });
  await page.goto(process.env.GAME_URL || "http://127.0.0.1:8080");
  await page.waitForTimeout(500);
  const report = await page.evaluate(() => {
    const realUpdate = update;
    update = () => {};
    return LEVELS.map((_, i) => {
      loadLevel(i);
      const bad = new Set();
      const sizes = levelRuntime.enemies.length;
      const startX = levelRuntime.enemies.map((e) => e.x);
      const moved = new Set();
      for (let t = 0; t < 400; t++) {
        // Henry waits far above the level so that nothing touches him.
        state.mode = "playing";
        state.invulnerableUntil = Date.now() + 1e6;
        Object.assign(state.dog, { x: 20, y: -5000, vx: 0, vy: 0 });
        realUpdate();
        levelRuntime.enemies.forEach((e, n) => {
          if (e.kind === "popMole" || e.dead || e.dying) return;
          if (Math.abs(e.x - startX[n]) > 5) moved.add(n);
          if (levelRuntime.yard) return; // squirrels hop on purpose
          const feet = e.y + e.h;
          const on = levelRuntime.platforms.some(
            (p) => Math.abs(p.y - feet) < 1 && e.x >= p.x - 4 && e.x + e.w <= p.x + p.w + 4
          );
          const edge = e.walksTerrain && levelRuntime.platforms.some((p) => Math.abs(p.y - feet) < 1 && e.x + e.w / 2 >= p.x && e.x + e.w / 2 <= p.x + p.w);
          const inside = levelRuntime.platforms.some((p) => isPlatformSolid(p) && intersects(e, { x: p.x + 4, y: p.y + 1, w: p.w - 8, h: p.h - 2 }));
          if ((!on && !edge) || inside) bad.add(`${n}:${e.kind}@${Math.round(e.x)},${Math.round(feet)}${inside ? " inside" : ""}`);
        });
      }
      return { level: i + 1, enemies: sizes, moved: moved.size, bad: [...bad].slice(0, 4) };
    });
  });
  for (const r of report) console.log(JSON.stringify(r));

  for (const [level, cameraX, name] of [[3, 500, "water"], [6, 400, "giants"]]) {
    await page.evaluate(([i, x]) => {
      loadLevel(i);
      state.mode = "playing";
      state.cameraX = x;
    }, [level - 1, cameraX]);
    await page.waitForTimeout(200);
    await page.locator("canvas").first().screenshot({ path: path.join(__dirname, `../changelog/2027-01-02-enemies-seated-${name}.png`) });
  }
  await browser.close();
  const failed = report.filter((r) => r.bad.length);
  console.log(failed.length ? `FAIL: ${failed.length} levels` : "PASS");
  process.exit(failed.length ? 1 : 0);
})();
