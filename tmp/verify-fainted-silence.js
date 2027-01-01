// Usage: node tmp/verify-fainted-silence.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const base = process.argv[2] || "http://127.0.0.1:8080";

(async () => {
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.mode === "start");
  await page.keyboard.press("KeyX"); // opens the intro gate
  // Count every sound that is really playing, by file name.
  await page.evaluate(() => {
    window.live = new Map();
    const real = playBufferedSound;
    playBufferedSound = async (src, opts) => {
      const handle = await real(src, opts);
      if (!handle) return handle;
      live.set(handle, handle.src);
      handle.source.addEventListener("ended", () => live.delete(handle));
      const stop = handle.stop;
      handle.stop = () => { live.delete(handle); stop(); };
      return handle;
    };
  });
  const playing = () => page.evaluate(() => [...live.values()]);

  const faint = async (respawns, cape) => {
    await page.evaluate(() => loadLevel(0));
    await page.waitForFunction(() => bgMusic.handle);
    await page.evaluate(([n, withCape]) => {
      beginLevelPlay();
      if (withCape) {
        state.capeUntil = Date.now() + 9000;
        playCapeAmbient(); // still loading when he faints
        playTornadoSound();
      }
      state.levelRespawnsLeft = n;
      state.lives = 1;
      state.invulnerableUntil = 0;
      takeHit("Ouch!");
    }, [respawns, cape]);
  };

  for (const [respawns, mode, cape] of [[3, "dead", false], [3, "dead", true], [0, "gameover", false]]) {
    await faint(respawns, cape);
    // What players do as they faint: keep pressing arrows, and tap the canvas.
    await page.keyboard.down("ArrowRight");
    await page.keyboard.press("KeyB");
    await page.click("#game", { position: { x: 500, y: 300 } });
    await page.waitForTimeout(1500);
    await page.keyboard.up("ArrowRight");
    assert.strictEqual(await page.evaluate(() => state.mode), mode);
    assert.deepStrictEqual(await playing(), ["assets/Die.wav"], `${mode}${cape ? " with cape" : ""}: only the faint sound plays`);
  }

  // Continuing brings the level's music back.
  await faint(3, false);
  await page.keyboard.press("KeyC");
  await page.waitForFunction(() => state.mode === "title" && bgMusic.handle);
  await page.waitForTimeout(300);
  assert.deepStrictEqual(await playing(), ["assets/levelone.wav"]);

  // So does restarting with the on-screen jump button's handler.
  await faint(3, false);
  await page.evaluate(() => handleJumpPress());
  await page.waitForTimeout(800);
  assert.deepStrictEqual(await playing(), ["assets/levelone.wav"]);

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
