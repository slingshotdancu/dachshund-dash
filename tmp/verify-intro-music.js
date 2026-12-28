const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";
const INTRO = "assets/intromusic.wav";

(async () => {
  const errors = [];
  const open = async () => {
    const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(URL);
    await p.waitForFunction((src) => bgMusic.handle?.src === src, INTRO, { timeout: 30000 });
    return { b, p };
  };
  const audio = (p) => p.evaluate(() => ({
    mode: state.mode,
    src: bgMusic.handle?.src,
    loop: bgMusic.handle?.source.loop,
    volume: bgMusic.handle?.gain.gain.value,
    ctx: audioCtx.state,
  }));
  const playing = (p, src) => p.waitForFunction(
    (s) => bgMusic.handle?.src === s && audioCtx.state === "running", src, { timeout: 30000 });

  // Sound allowed: plays with no input at all, then hands over to Level 1.
  const { b, p } = await open();
  await playing(p, INTRO);
  await p.waitForTimeout(4000);
  let a = await audio(p);
  console.log("allowed", a);
  assert.equal(a.mode, "start");
  assert(a.loop && a.volume > 0);
  await p.screenshot({ path: "changelog/2026-12-28-intro-music.png" });

  await p.keyboard.press("m");
  await p.waitForTimeout(200);
  assert.equal((await audio(p)).volume, 0);
  await p.keyboard.press("m");
  await p.waitForTimeout(200);
  assert((await audio(p)).volume > 0);

  await p.keyboard.type("henry", { delay: 50 });
  await p.waitForTimeout(300);
  assert.equal((await audio(p)).src, undefined);
  await p.keyboard.press("Escape");
  await playing(p, INTRO);

  await p.evaluate(() => { window.introHandle = bgMusic.handle; introHandle.source.onended = () => { window.introEnded = true; }; });
  await p.keyboard.press("Enter");
  await playing(p, "assets/levelone.wav");
  assert.equal(await p.evaluate(() => window.introEnded), true);
  a = await audio(p);
  console.log("after start", a);
  assert.equal(a.mode, "title");
  await b.close();

  // Sound blocked. page.evaluate counts as a user gesture and would lift the block,
  // so the page reports its own state through the console instead.
  const openBlocked = async () => {
    const b = await chromium.launch({ args: ["--autoplay-policy=document-user-activation-required"] });
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    let last = "";
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.text().startsWith("AUDIO ")) last = m.text().slice(6); });
    await p.addInitScript(() => setInterval(() => {
      console.log(`AUDIO ${state.mode} ${bgMusic.handle?.src} ${audioCtx?.state}`);
    }, 100));
    await p.goto(URL);
    const until = async (want) => {
      for (let i = 0; i < 200 && last !== want; i += 1) await p.waitForTimeout(100);
      console.log("blocked", last);
      assert.equal(last, want);
    };
    await until(`start ${INTRO} suspended`);
    await p.waitForTimeout(1000);
    await until(`start ${INTRO} suspended`);
    return { b, p, until };
  };

  // The first key that isn't Start sets the music off.
  let blocked = await openBlocked();
  await blocked.p.keyboard.press("x");
  await blocked.until(`start ${INTRO} running`);
  await blocked.b.close();

  // Start as the first press goes straight to the Level 1 music.
  blocked = await openBlocked();
  await blocked.p.mouse.click(640, 300);
  await blocked.until("title assets/levelone.wav running");
  await blocked.b.close();

  assert.deepEqual(errors, []);
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
