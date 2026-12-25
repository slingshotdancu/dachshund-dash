// Checks that running, jumping and enemies move at the same speed at any screen refresh rate.
// The page's clock is stepped by hand, so results don't depend on this machine's speed.
const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";

(async () => {
  const b = await chromium.launch();
  try {
    const results = {};
    for (const hz of [30, 59.94, 60, 75, 120, 144, 240]) {
      const p = await b.newPage();
      await p.addInitScript(() => {
        let queue = [];
        let t = 0;
        const epoch = Date.now();
        window.requestAnimationFrame = (f) => queue.push(f);
        Date.now = () => epoch + t;
        window.stepFrame = (ms) => {
          t += ms;
          const due = queue;
          queue = [];
          // Whole-millisecond timestamps, as some browsers report them.
          for (const f of due) f(Math.round(t));
          return due.length;
        };
      });
      await p.goto(URL);
      await p.waitForFunction(() => typeof levelRuntime !== "undefined" && document.fonts.status === "loaded");
      await p.waitForTimeout(300);
      results[hz] = await p.evaluate((hz) => {
        const run = (seconds, each) => {
          for (let i = 0; i < Math.round(seconds * hz); i++) {
            if (stepFrame(1000 / hz) !== 1) throw new Error("expected exactly one loop");
            if (each) each();
          }
        };
        loadLevel(0, { resetLives: true });
        beginLevelPlay();
        state.debugInvincible = true;
        run(1);
        const enemy = levelRuntime.enemies[0];
        let enemyPath = 0;
        let enemyX = enemy.x;
        const ground = state.dog.y;
        let top = ground;
        let airMs = 0;
        setKey("Space", true);
        setKey("Space", false);
        run(1.5, () => {
          enemyPath += Math.abs(enemy.x - enemyX);
          enemyX = enemy.x;
          top = Math.min(top, state.dog.y);
          if (state.dog.y < ground) airMs += 1000 / hz;
        });
        const x = state.dog.x;
        setKey("ArrowRight", true);
        run(1);
        return { ran: state.dog.x - x, jump: ground - top, airMs, enemyPath };
      }, hz);
      // A long stall (hidden tab) must not make the game race to catch up.
      const jump = await p.evaluate(() => {
        const x = state.dog.x;
        stepFrame(10000);
        return Math.abs(state.dog.x - x);
      });
      assert(jump < 30, `stall moved Henry ${jump}px`);
      await p.close();
    }
    console.table(results);
    const base = results[60];
    for (const [hz, r] of Object.entries(results)) {
      assert(Math.abs(r.ran - base.ran) < 10, `${hz} Hz run`);
      assert(Math.abs(r.jump - base.jump) < 12, `${hz} Hz jump`);
      assert(Math.abs(r.airMs - base.airMs) < 60, `${hz} Hz air time`);
      assert(base.enemyPath > 10 && Math.abs(r.enemyPath - base.enemyPath) < 8, `${hz} Hz enemy`);
    }
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
