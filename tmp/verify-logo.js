// Usage: node tmp/verify-logo.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2026-12-25-logo-${name}.png`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 640 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.mode === "start");

  const missing = await page.evaluate(() => {
    const titles = ["PAUSED", "YOU FAINTED", "GAME OVER", "ALL LEVELS CLEAR!", "YOU LOST", "NOON SIREN!"];
    for (const l of LEVELS) titles.push(`${l.name} CLEAR!`);
    return [...new Set(titles.join("").toUpperCase())].filter((ch) => ch !== " " && !SAUSAGE_GLYPHS[ch]);
  });
  assert.deepStrictEqual(missing, [], "titles use characters the lettering lacks");
  await page.locator("#game").screenshot({ path: shot("start") });

  for (const mode of ["title", "celebrating", "paused", "dead", "gameover", "won", "siren", "last"]) {
    await page.evaluate((m) => {
      update = () => {};
      loadLevel(m === "last" ? LEVELS.length - 1 : 0);
      state.sirenOverlayUntil = m === "siren" ? Date.now() + 5000 : 0;
      state.mode = { siren: "playing", last: "title" }[m] || m;
    }, mode);
    await page.waitForTimeout(100);
    await page.locator("#game").screenshot({ path: mode === "title" ? shot("level") : `/tmp/logo-${mode}.png` });
  }

  // Every glyph on one sheet, for a visual check.
  await page.evaluate(() => {
    render = () => {};
    ctx.fillStyle = "#6bb5e0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ["ABCDEFGHIJKL", "MNOPQRSTUV", "WXYZ!-'", "0123456789"].forEach((row, i) => drawSausageText(row, 480, 115 + i * 125, 90));
  });
  await page.locator("#game").screenshot({ path: "/tmp/logo-glyphs.png" });
  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
