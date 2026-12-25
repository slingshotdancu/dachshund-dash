// Usage: node tmp/verify-title-font.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2026-12-25-title-font-${name}.png`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.mode === "start");

  const info = await page.evaluate(() => {
    const faces = [...document.fonts].map((f) => `${f.family.replace(/"/g, "")}:${f.status}`);
    const h1 = getComputedStyle(document.querySelector("h1"));
    ctx.save();
    ctx.font = "300 52px 'Roboto Light', 'Roboto', system-ui";
    const widths = LEVELS.map((l) => ctx.measureText(l.name).width);
    ctx.font = "300 42px 'Roboto Light', 'Roboto', system-ui";
    widths.push(...LEVELS.map((l) => ctx.measureText(`${l.name} CLEAR!`).width));
    ctx.restore();
    return { faces, family: h1.fontFamily, weight: h1.fontWeight, widest: Math.max(...widths), canvas: canvas.width };
  });
  console.log(info);
  assert.deepStrictEqual(info.faces, ["Roboto Light:loaded"]);
  assert(info.family.startsWith('"Roboto Light"') && info.weight === "300");
  assert(info.widest < info.canvas, "a level title overflows the canvas");
  await page.screenshot({ path: shot("start") });

  for (const mode of ["title", "celebrating", "paused", "dead", "gameover", "won"]) {
    await page.evaluate((m) => {
      if (m === "title") loadLevel(0);
      update = () => {};
      state.mode = m;
    }, mode);
    await page.waitForTimeout(100);
    const file = mode === "title" ? shot("level") : `/tmp/title-font-${mode}.png`;
    await page.locator("#game").screenshot({ path: file });
  }
  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
