// Usage: node tmp/verify-tornado.js [baseUrl]  (serve the repo first)
// Checks that the Level 13 funnel turns, stays off other levels and is cheap to draw.
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  const result = await page.evaluate(() => {
    update = () => {};
    const load = (i, cam) => {
      loadLevel(i);
      state.mode = "playing";
      state.cameraX = cam;
    };
    load(11, 0);
    render();
    const drawnElsewhere = tornadoBuffer !== null;

    load(12, 0);
    const maxCam = levelRuntime.worldWidth - canvas.width;
    levelRuntime.stormStartedAt = Date.now() - 60000;
    const buffer = () => tornadoBuffer.context.getImageData(0, 0, tornadoBuffer.canvas.width, tornadoBuffer.canvas.height).data;
    const t0 = Date.now();
    drawTornado(700, t0);
    const first = buffer();
    let opaque = 0;
    let edge = 0;
    const w = tornadoBuffer.canvas.width;
    for (let i = 3; i < first.length; i += 4) {
      if (first[i] > 200) opaque++;
      const x = ((i - 3) / 4) % w;
      if ((x === 0 || x === w - 1) && first[i] > 0) edge++;
    }
    drawTornado(700, t0 + 250);
    const second = buffer();
    let changed = 0;
    for (let i = 0; i < first.length; i += 4) if (Math.abs(first[i] - second[i]) > 6) changed++;

    const start = performance.now();
    for (let i = 0; i < 60; i++) {
      drawStormClouds(700, t0 + 1000 + i * 40);
      drawTornado(700, t0 + 1000 + i * 40);
    }
    const msPerFrame = (performance.now() - start) / 60;
    return { drawnElsewhere, opaque, edge, changed, msPerFrame, maxCam, endX: canvas.width * 0.74 - maxCam * 0.035 };
  });
  console.log(result);
  assert(!result.drawnElsewhere, "funnel only on the storm level");
  assert(result.opaque > 3000, "funnel is visible");
  assert.strictEqual(result.edge, 0, "funnel is never cut off at the side");
  assert(result.changed > 2000, "funnel turns");
  assert(result.msPerFrame < 12, "funnel is cheap to draw");
  assert(result.endX > 0, "funnel is on screen through the whole level");
  await page.waitForTimeout(500);
  await page.locator("#game").screenshot({ path: path.join(__dirname, "../changelog/2026-12-31-tornado.png") });
  assert.deepStrictEqual(errors, []);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
