// Usage: node tmp/verify-logo.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", `2027-01-02-opening-${name}.png`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 640 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.introGateOpen);

  const missing = await page.evaluate(() => {
    const titles = ["PAUSED", "YOU FAINTED", "GAME OVER", "ALL LEVELS CLEAR!", "YOU LOST", "NOON SIREN!"];
    for (const l of LEVELS) titles.push(`${l.name} CLEAR!`);
    return [...new Set(titles.join("").toUpperCase())].filter((ch) => ch !== " " && !SAUSAGE_GLYPHS[ch]);
  });
  assert.deepStrictEqual(missing, [], "titles use characters the lettering lacks");

  // "Press any key" shows the full logo, then the view pans down to the start screen.
  const calls = (names, run) => page.evaluate(([list, body]) => {
    const seen = {};
    const originals = list.map((n) => window[n]);
    list.forEach((n, i) => { window[n] = (...a) => { seen[n] = (seen[n] || 0) + 1; return originals[i](...a); }; });
    eval(body);
    list.forEach((n, i) => { window[n] = originals[i]; });
    return seen;
  }, [names, run]);
  assert((await calls(["drawWordmark"], "drawOverlay()")).drawWordmark, "no logo on the press any key screen");
  await page.locator("#game").screenshot({ path: shot("press-any-key") });
  await page.keyboard.press("k");
  await page.waitForFunction(() => !state.introGateOpen);
  await page.waitForFunction(() => Date.now() - state.gatePanAt > GATE_VIEW.panMs + 50);
  const title = await calls(["drawWordmark", "drawFleeingMole", "drawHenryFigure"], "drawOverlay()");
  assert.deepStrictEqual(title, { drawFleeingMole: 1, drawHenryFigure: 1 }, "the start screen should show one Henry and one mole");

  // Coming back to the start screen later replays the digging without the pan.
  const pixels = () => page.evaluate(() => [...ctx.getImageData(300, 220, 640, 180).data].reduce((sum, v, i) => (sum * 31 + v * (i % 7)) % 1e9, 0));
  const atStart = await page.evaluate(() => {
    goToStartScreen();
    return Date.now() - state.startScreenAt;
  });
  assert(atStart < 100, "the opening does not restart with the start screen");
  await page.waitForTimeout(2000);
  await page.locator("#game").screenshot({ path: shot("digging-in") });
  await page.waitForFunction(() => Date.now() - state.startScreenAt > BURROW.introMs + 300);
  await page.locator("#game").screenshot({ path: shot("start") });
  const before = await pixels();
  await page.waitForTimeout(120);
  assert.notStrictEqual(await pixels(), before, "Henry is not moving after the opening");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => state.mode !== "start");

  for (const mode of ["title", "celebrating", "paused", "dead", "gameover", "won", "siren", "last"]) {
    await page.evaluate((m) => {
      update = () => {};
      loadLevel(m === "last" ? LEVELS.length - 1 : 0);
      state.sirenOverlayUntil = m === "siren" ? Date.now() + 5000 : 0;
      state.mode = { siren: "playing", last: "title" }[m] || m;
    }, mode);
    await page.waitForTimeout(100);
    await page.locator("#game").screenshot({ path:  `/tmp/logo-${mode}.png` });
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
