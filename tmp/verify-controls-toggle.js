// Usage: node tmp/verify-controls-toggle.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const base = process.argv[2] || "http://127.0.0.1:8080";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const panel = page.locator("#mobile-controls-panel");
  const toggle = page.locator("#btn-touch-controls");
  const play = async () => {
    await page.goto(base);
    await page.waitForFunction(() => state.mode === "start");
    await page.keyboard.press("KeyX"); // opens the intro gate
    assert(!(await toggle.isVisible()), "no button on the start screen");
    await page.evaluate(() => { loadLevel(0); beginLevelPlay(); });
    await toggle.waitFor();
  };

  await play();
  assert(!(await panel.isVisible()), "hidden by default");
  assert.equal(await toggle.getAttribute("aria-label"), "Show controls");
  await page.screenshot({ path: "changelog/2027-01-01-controls-hidden.png" });

  await toggle.click();
  assert(await panel.isVisible(), "a click shows the panel");
  assert.equal(await toggle.getAttribute("aria-label"), "Hide controls");
  await page.mouse.move(5, 5);
  await page.screenshot({ path: "changelog/2027-01-01-controls-shown.png" });

  // Space after a click still jumps and leaves the panel alone.
  await page.waitForFunction(() => state.mode === "playing" && state.dog.onGround !== false);
  const tapBefore = await page.evaluate(() => state.lastJumpTapAt || 0);
  await page.keyboard.press("Space");
  assert((await page.evaluate(() => state.lastJumpTapAt)) > tapBefore, "Space jumps");
  assert(await panel.isVisible(), "Space leaves the panel open");

  await toggle.click();
  assert(!(await panel.isVisible()), "a second click hides it");

  // Tabbed to the button, Enter and Space press it without a jump.
  const tap = await page.evaluate(() => state.lastJumpTapAt);
  await toggle.focus();
  await page.keyboard.press("Enter");
  assert(await panel.isVisible(), "Enter shows it");
  await page.keyboard.press("Space");
  assert(!(await panel.isVisible()), "Space hides it");
  assert.equal(await page.evaluate(() => state.lastJumpTapAt), tap);

  // Fullscreen is there with the panel hidden, and Space then jumps instead of leaving it.
  const full = page.locator("#btn-fullscreen-mobile");
  assert(await full.isVisible(), "fullscreen shows while the panel is hidden");
  await full.click();
  await page.waitForFunction(() => document.fullscreenElement);
  await page.keyboard.press("Space");
  assert((await page.evaluate(() => state.lastJumpTapAt)) > tap, "Space jumps in fullscreen");
  assert(await page.evaluate(() => Boolean(document.fullscreenElement)), "still fullscreen");
  await page.evaluate(() => document.exitFullscreen());
  await full.waitFor();

  await toggle.click();
  assert(await full.isVisible(), "fullscreen shows while the panel is open");
  await play();
  assert(!(await panel.isVisible()), "hidden again after a reload");
  assert.deepEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => { console.error(e); process.exit(1); });
