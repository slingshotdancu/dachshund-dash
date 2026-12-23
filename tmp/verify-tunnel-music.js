const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";

(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(URL);
  await p.waitForTimeout(500);
  await p.keyboard.type("henry", { delay: 50 });
  await p.waitForTimeout(500);
  await p.click(".level-btn:nth-child(9)", { force: true });
  await p.waitForFunction(() => bgMusic.handle?.src === "assets/tunnellevel.wav", null, { timeout: 30000 });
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
  assert.equal(live.level, 9);
  assert.equal(live.playing, "assets/tunnellevel.wav");
  assert(live.loop);
  await p.screenshot({ path: "changelog/2026-12-23-level-9-music.png" });
  const tracks = await p.evaluate(() => LEVELS.map((l) => [l.id, String(levelMusicProfile(l).src)]));
  console.log(tracks.map((t) => t.join(" ")).join("\n"));
  assert.deepEqual(tracks.filter((t) => t[1].includes("tunnellevel")).map((t) => t[0]), [9]);
  assert.deepEqual(errors, []);
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
