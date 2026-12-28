// Usage: node tmp/verify-fainted-dachshunds.js [baseUrl]  (serve the repo first)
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
  await page.waitForFunction(() => state.mode === "start");

  for (const lives of [1, 2, 3]) {
    const seen = await page.evaluate((n) => {
      update = () => {};
      loadLevel(0);
      state.mode = "dead";
      state.levelRespawnsLeft = n;
      const realFigure = drawHenryFigure;
      const realText = ctx.fillText;
      const texts = [];
      let standing = 0;
      drawHenryFigure = (opts) => {
        if (!opts.pose) standing++;
        realFigure(opts);
      };
      ctx.fillText = function (text, ...rest) {
        texts.push(text);
        realText.call(ctx, text, ...rest);
      };
      drawOverlay();
      drawHenryFigure = realFigure;
      delete ctx.fillText;
      return { standing, texts };
    }, lives);
    assert.strictEqual(seen.standing, lives, "one dachshund per life left");
    assert(!seen.texts.join("").includes("🐶"), "generic dog emoji still drawn");
    await page.waitForTimeout(100);
    const file = lives === 3 ? path.join(__dirname, "..", "changelog", "2026-12-28-fainted-dachshunds.png") : `/tmp/fainted-${lives}.png`;
    await page.locator("#game").screenshot({ path: file });
  }
  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
