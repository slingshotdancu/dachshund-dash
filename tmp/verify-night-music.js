const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";

(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(10000);
  await p.goto(URL);
  await p.waitForTimeout(500);
  await p.keyboard.press("KeyX");
  await p.waitForTimeout(700);
  await p.evaluate(() => openLevelSelect());
  await p.waitForTimeout(500);
  await p.click(".level-btn:nth-child(11)", { force: true });
  await p.waitForFunction(() => bgMusic.handle?.src === "assets/nightlevel.wav", null, { timeout: 15000 });
  await p.keyboard.press("Enter");
  await p.waitForTimeout(1000);
  const live = await p.evaluate(() => ({
    level: levelRuntime.id,
    mode: state.mode,
    playing: bgMusic.handle?.src,
    seconds: Math.round(bgMusic.handle.source.buffer.duration),
    loop: bgMusic.handle.source.loop,
    audio: audioCtx.state,
  }));
  console.log(live);
  assert.equal(live.level, 11);
  assert.equal(live.playing, "assets/nightlevel.wav");
  assert(live.loop);
  await p.screenshot({ path: "changelog/2027-01-01-level-11-music.png" });
  const tracks = await p.evaluate(() => LEVELS.map((l) => [l.id, String(levelMusicProfile(l).src)]));
  console.log(tracks.map((t) => t.join(" ")).join("\n"));
  assert.deepEqual(tracks.filter((t) => t[1].includes("nightlevel")).map((t) => t[0]), [11]);
  assert.deepEqual(errors, []);
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
