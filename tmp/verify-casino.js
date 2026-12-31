// Usage: node tmp/verify-casino.js [baseUrl]  (serve the repo first)
const { chromium } = require("playwright");
const assert = require("assert");
const path = require("path");

const base = process.argv[2] || "http://127.0.0.1:8080";
const shot = (name) => path.join(__dirname, "..", "changelog", name);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => state.introGateOpen, null, { timeout: 8000 });
  await page.keyboard.press("KeyX");
  await page.waitForFunction(() => !state.introGateOpen, null, { timeout: 8000 });

  // Sweep the camera across the level and over a full game cycle, recording what is on screen.
  const seen = await page.evaluate(() => {
    loadLevel(13);
    beginLevelPlay();
    update = () => {};
    window.clock = 1_798_000_000_000 - (1_798_000_000_000 % 18_000);
    Date.now = () => window.clock;
    const names = new Set();
    const tables = new Set();
    const machine = drawCasinoMachine;
    const table = drawCasinoTable;
    let frame;
    drawCasinoMachine = (id, x, floor, scale, now, o) => {
      if (scale === 1 && x > -60 && x < canvas.width - 60) {
        names.add(CASINO_SLOTS[((o.type % 6) + 6) % 6].name.join(" "));
        if (casinoSpin(id, o.playing, o.winner, now).winning) frame.winners++;
        if (o.playing) frame.players++;
        else frame.idle++;
      }
      machine(id, x, floor, scale, now, o);
    };
    drawCasinoTable = (id, ...rest) => {
      tables.add(((id % 3) + 3) % 3);
      table(id, ...rest);
    };
    const winners = [];
    let minPlayers = 99;
    const start = window.clock;
    for (let cam = 0; cam <= levelRuntime.worldWidth - canvas.width; cam += 103) {
      for (let t = 0; t < 9_000; t += 1_500) {
        window.clock = start + t;
        state.cameraX = cam;
        frame = { winners: 0, players: 0, idle: 0 };
        render();
        winners.push(frame.winners);
        minPlayers = Math.min(minPlayers, frame.players);
      }
    }
    window.clock = start;
    return { names: [...names], tables: tables.size, min: Math.min(...winners), max: Math.max(...winners), minPlayers };
  });
  console.log(seen);
  for (const name of ["ROYAL REELS", "JACKPOT PARTY", "LUCKY DUCKS"]) assert(seen.names.includes(name), name);
  assert.strictEqual(seen.tables, 3);
  assert(seen.min >= 1 && seen.max <= 2, `winners on screen: ${seen.min} to ${seen.max}`);
  assert(seen.minPlayers >= 2);

  const snap = async (name, cam, t) => {
    await page.evaluate(([cam, t]) => {
      window.clock += t;
      state.cameraX = cam;
      state.dog.x = cam + 150;
      state.dog.y = 500 - state.dog.h;
      render();
    }, [cam, t]);
    await page.locator("#game").screenshot({ path: shot(name) });
  };
  await snap("2026-12-31-casino-start.png", 0, 3_000);
  await snap("2026-12-31-casino-tables.png", 700, 4_000);

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
