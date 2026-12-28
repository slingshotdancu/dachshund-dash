const { chromium, devices } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";
const INTRO = "assets/intromusic.wav";

(async () => {
  // Sound is blocked until a real press, as in a normal browser. page.evaluate counts as a
  // press and would lift the block, so the page reports its state through the console.
  const b = await chromium.launch({ args: ["--autoplay-policy=document-user-activation-required"] });
  const errors = [];
  const open = async (options) => {
    const context = await b.newContext(options);
    const p = await context.newPage();
    let last = "";
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.text().startsWith("AUDIO ")) last = m.text().slice(6); });
    await p.addInitScript(() => setInterval(() => {
      console.log(`AUDIO ${state.introGateOpen ? "gate" : state.mode} ${bgMusic.handle?.src} ${audioCtx?.state}`);
    }, 50));
    await p.goto(URL);
    const until = async (want) => {
      for (let i = 0; i < 300 && last !== want; i += 1) await p.waitForTimeout(100);
      console.log(last);
      assert.equal(last, want);
    };
    await until("gate undefined suspended");
    await p.waitForTimeout(800);
    return { p, until, close: () => context.close() };
  };
  const desktop = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 };

  console.log("-- keyboard");
  let t = await open(desktop);
  await t.p.screenshot({ path: "changelog/2026-12-28-press-any-key.png" });
  await t.p.keyboard.press("Escape");
  await t.p.waitForTimeout(300);
  await t.until("gate undefined suspended");
  // Enter also means Start, so holding it must open the title screen and stop there.
  await t.p.keyboard.down("Enter");
  await t.p.keyboard.down("Enter");
  await t.p.keyboard.down("Enter");
  await t.p.keyboard.up("Enter");
  await t.until(`start ${INTRO} running`);
  await t.p.waitForTimeout(4000);
  await t.until(`start ${INTRO} running`);
  await t.p.screenshot({ path: "changelog/2026-12-28-intro-music.png" });

  const volume = () => t.p.evaluate(() => bgMusic.handle?.gain.gain.value);
  assert(await t.p.evaluate(() => bgMusic.handle.source.loop));
  await t.p.keyboard.press("m");
  await t.p.waitForTimeout(200);
  assert.equal(await volume(), 0);
  await t.p.keyboard.press("m");
  await t.p.waitForTimeout(200);
  assert((await volume()) > 0);

  await t.p.keyboard.type("henry", { delay: 50 });
  await t.until("start undefined running");
  await t.p.keyboard.press("Escape");
  await t.until(`start ${INTRO} running`);

  await t.p.keyboard.press("Enter");
  await t.until("title assets/levelone.wav running");
  await t.close();

  console.log("-- mouse, over the Start button");
  t = await open(desktop);
  await t.p.mouse.click(640, 540);
  await t.until(`start ${INTRO} running`);
  await t.p.waitForTimeout(600);
  await t.until(`start ${INTRO} running`);
  await t.p.mouse.click(640, 540);
  await t.until("title assets/levelone.wav running");
  await t.close();

  console.log("-- phone");
  t = await open(devices["iPhone 13 landscape"]);
  await t.p.screenshot({ path: "/tmp/gate-phone.png" });
  await t.p.touchscreen.tap(375, 250);
  await t.until(`start ${INTRO} running`);
  await t.p.waitForTimeout(800);
  await t.until(`start ${INTRO} running`);
  await t.p.touchscreen.tap(375, 250);
  await t.until("title assets/levelone.wav running");
  await t.close();

  await b.close();
  assert.deepEqual(errors, []);
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
