// Only the cape music may play while the cape is on, even while its track is still loading.
const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";

(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(20000);
  // A slow cape track makes the loading gap long enough to press keys in.
  await p.route("**/water.*", async (route) => {
    await new Promise((r) => setTimeout(r, 4000));
    await route.continue();
  });
  // Count every looping sound that is really running, including orphans.
  await p.addInitScript(() => {
    window.loops = new Set();
    const { start, stop } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.loop) loops.add(this); return start.apply(this, a); };
    AudioBufferSourceNode.prototype.stop = function (...a) { loops.delete(this); return stop.apply(this, a); };
  });
  const sounds = () => p.evaluate(() => ({ loops: loops.size, level: !!bgMusic.handle, cape: !!capeAmbientAudio }));
  const onlyLevel = { loops: 1, level: true, cape: false };
  const onlyCape = { loops: 1, level: false, cape: true };

  await p.goto(URL);
  await p.keyboard.press("KeyX");
  const index = await p.evaluate(() => LEVELS.findIndex((l) => l.capes?.length && !l.water));
  const grab = () => p.evaluate(() => {
    const c = levelRuntime.capes[0];
    c.taken = false;
    Object.assign(state.dog, { x: c.x, y: c.y, vx: 0, vy: 0 });
    state.invulnerableUntil = Date.now() + 60000;
  });
  await p.evaluate((i) => { loadLevel(i); beginLevelPlay(); }, index);
  await p.waitForFunction(() => bgMusic.handle);
  await grab();
  await p.waitForFunction(() => Date.now() < state.capeUntil);
  for (let i = 0; i < 4; i++) { await p.keyboard.press("ArrowUp"); await p.waitForTimeout(150); }
  const loading = await sounds();
  console.log("keys pressed while cape track loads", loading);
  assert.deepEqual(loading, { loops: 0, level: false, cape: false });

  await p.waitForFunction(() => capeAmbientAudio);
  await p.keyboard.press("ArrowUp");
  await p.waitForTimeout(300);
  console.log("cape on", await sounds());
  assert.deepEqual(await sounds(), onlyCape);
  await p.screenshot({ path: "changelog/2027-01-02-cape-music.png" });

  await grab();
  await p.waitForTimeout(500);
  assert.deepEqual(await sounds(), onlyCape, "second cape");

  await p.evaluate(() => toggleAudioMute());
  await p.waitForTimeout(100);
  assert.equal(await p.evaluate(() => capeAmbientAudio.gain.gain.value), 0);
  await p.evaluate(() => toggleAudioMute());
  assert.deepEqual(await sounds(), onlyCape, "after unmute");

  await p.evaluate(() => { state.capeUntil = 0; });
  await p.waitForFunction(() => bgMusic.handle);
  console.log("cape over", await sounds());
  assert.deepEqual(await sounds(), onlyLevel);

  // Leaving the level with the cape on brings level music back.
  await grab();
  await p.waitForFunction(() => capeAmbientAudio);
  await p.evaluate(() => loadLevel(0));
  await p.waitForFunction(() => bgMusic.handle);
  assert.deepEqual(await sounds(), onlyLevel, "level change");
  assert.deepEqual(errors, []);
  await b.close();
  console.log("ok");
})().catch((e) => { console.error(e); process.exit(1); });
