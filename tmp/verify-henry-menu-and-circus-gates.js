const { chromium, devices } = require("playwright");
const assert = require("assert");
// force: the level buttons bob constantly, so Playwright never sees them as stable.
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";
const OUT = "changelog/2026-12-23-";

async function openMenu(p) {
  await p.goto(URL);
  await p.waitForTimeout(500);
  await p.keyboard.type("henry", { delay: 50 });
  await p.waitForTimeout(500);
}

async function menu(b) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await openMenu(p);
  const info = await p.evaluate(() => {
    const card = document.querySelector(".level-select-card");
    return {
      labels: [...document.querySelectorAll(".level-btn")].map((x) => x.textContent),
      heights: [...document.querySelectorAll(".level-btn")].map((x) => x.offsetHeight),
      scrolls: card.scrollHeight > card.clientHeight,
      text: card.innerText,
    };
  });
  console.log(info);
  assert.equal(info.labels.length, 20);
  assert.equal(info.labels[3], "Level 4: Moon");
  assert(Math.max(...info.heights) < 36);
  assert(!info.scrolls);
  await p.screenshot({ path: OUT + "henry-menu.png" });
  await p.hover(".level-btn:nth-child(15)", { force: true });
  assert.equal(await p.textContent("#henry-bones"), "🦴 24");
  assert.equal(await p.textContent("#henry-hearts"), "❤️ 2");
  await p.keyboard.press("ArrowRight");
  assert.equal(await p.evaluate(() => document.activeElement.textContent), "Level 2: Classic");
  assert.equal(await p.textContent("#henry-bones"), "🦴 7");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Escape");
  assert.equal(await p.evaluate(() => state.levelSelectOpen), false);
  await p.evaluate(() => openLevelSelect());
  await p.click(".level-btn:nth-child(4)", { force: true });
  assert.equal(await p.evaluate(() => state.currentLevelIndex), 3);
  assert.deepEqual(errors, []);
  await p.close();
}

async function phone(b) {
  for (const d of ["iPhone 13", "iPhone 13 landscape"]) {
    const c = await b.newContext({ ...devices[d] });
    const p = await c.newPage();
    await openMenu(p);
    const r = await p.evaluate(() => {
      const card = document.querySelector(".level-select-card");
      return { d: innerWidth, over: card.scrollWidth - card.clientWidth, scrolls: card.scrollHeight > card.clientHeight };
    });
    console.log(d, r);
    assert(r.over <= 0);
    await p.screenshot({ path: `/tmp/chk/${d.replace(/ /g, "")}.png` });
    await c.close();
  }
}

async function gates(b) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  await p.goto(URL);
  await p.waitForTimeout(500);
  const run = async (gate, off, mustPass) => {
    await p.evaluate(([gate, off, open]) => {
      loadLevel(14, { resetLives: true });
      beginLevelPlay();
      state.invulnerableUntil = Date.now() + 9e4;
      for (const e of levelRuntime.enemies) e.dead = true;
      const g = levelRuntime.circusSealGates[gate].gate;
      if (open) { g.open = true; g.openedAt = Date.now(); }
      state.dog.x = g.x - off; state.dog.y = 464; state.dog.vy = 0;
    }, [gate, off, mustPass]);
    await p.waitForTimeout(80);
    await p.keyboard.down("ArrowRight");
    await p.keyboard.down("ArrowUp");
    const t = Date.now();
    let tapped = false;
    let top = 999;
    while (Date.now() - t < 1900) {
      const d = await p.evaluate(() => ({ ...state.dog }));
      top = Math.min(top, d.y + d.h);
      if (!tapped && Date.now() - t > 300 && d.vy > -1.5) {
        tapped = true;
        await p.keyboard.up("ArrowUp");
        await p.waitForTimeout(20);
        await p.keyboard.down("ArrowUp");
      }
      await p.waitForTimeout(15);
    }
    await p.keyboard.up("ArrowRight");
    await p.keyboard.up("ArrowUp");
    const past = await p.evaluate((g) => state.dog.x > levelRuntime.circusSealGates[g].gate.x, gate);
    console.log("gate", gate + 1, "from", off, "highest", Math.round(top), "past", past);
    assert(top < 140, "jump should reach above the old gate top");
    assert.equal(past, mustPass);
    if (gate === 0 && off === 200 && !mustPass) await p.screenshot({ path: OUT + "circus-gates.png" });
  };
  for (const g of [0, 1, 2]) for (const off of [260, 200]) await run(g, off, false);
  await run(0, 200, true);
  await p.close();
}

(async () => {
  const b = await chromium.launch();
  try {
    await Promise.all([menu(b), phone(b)]);
    await gates(b);
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
