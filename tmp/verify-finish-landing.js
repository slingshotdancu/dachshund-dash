// Touches the flag in mid-air on every level and checks Henry lands before the celebration bark starts.
const { chromium } = require("playwright");
const assert = require("assert");
const URL = process.env.GAME_URL || "http://127.0.0.1:8080/";
const OUT = process.env.OUT || "changelog/2026-12-28-finish-landing-";

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(URL);
    await p.waitForTimeout(600);
    await p.keyboard.press("x"); // past "Press any key"
    await p.waitForTimeout(200);
    // Drive update() by hand, on a clock that moves 1/60 s per step.
    await p.evaluate(() => {
      window.stepGame = update;
      update = () => {};
      let clock = Date.now();
      Date.now = () => clock;
      window.step = () => { clock += 1000 / 60; stepGame(); };
      window.barks = 0;
      const clear = playLevelClearSound;
      playLevelClearSound = () => { barks += 1; clear(); };
      // Put Henry in the air at the flag with everything collected and nobody in the way.
      window.atFlag = (i, { vy, vx = MOVE_SPEED, cape = false, lift = 0 }) => {
        loadLevel(i, { resetLives: true });
        beginLevelPlay();
        const level = levelRuntime;
        level.enemies = [];
        if (level.boss) level.boss.dead = true;
        if (level.fair) level.fair.home = true;
        state.bonesCollected = state.totalBones;
        for (const bone of level.bones) bone.taken = true;
        const dog = state.dog;
        dog.facing = Math.sign(vx) || 1;
        dog.x = level.finishFlag.x - dog.w / 2;
        dog.y = level.finishFlag.y - dog.h + 24 - lift;
        dog.vx = vx;
        dog.vy = vy;
        dog.onGround = false;
        state.lastGroundedAt = 0;
        state.keys.right = vx > 0;
        state.keys.left = vx < 0;
        state.capeUntil = cape ? Date.now() + 20000 : 0;
        barks = 0;
      };
      window.finish = () => {
        const dog = state.dog;
        let steps = 0;
        while (state.mode === "playing" && steps++ < 60) step();
        const touchedInAir = isFinishLanding();
        const touchY = dog.y;
        const path = [];
        let early = barks;
        steps = 0;
        while (isFinishLanding() && steps++ < 400) {
          step();
          path.push(dog.y);
          if (isFinishLanding()) early += barks + state.combat.barkWaves.length;
        }
        const jump = Math.max(0, ...path.map((y, n) => Math.abs(y - (n ? path[n - 1] : touchY))));
        const feet = dog.y + dog.h;
        const standing = levelRuntime.platforms.some((q) => isPlatformSolid(q) && q.y === feet && dog.x < q.x + q.w && dog.x + dog.w > q.x);
        const from = state.currentLevelIndex;
        const result = { mode: state.mode, touchedInAir, early, barks, steps, fell: Math.round(dog.y - touchY), jump: Math.round(jump), standing, onGround: dog.onGround };
        let party = 0;
        while (state.mode === "celebrating" && party++ < 400) step();
        return { ...result, partyMs: Math.round((party * 1000) / 60), next: state.currentLevelIndex - from };
      };
    });

    const cases = {
      falling: { vy: 2 },
      rising: { vy: -9 },
      leftward: { vy: 2, vx: -4.3 },
      cape: { vy: 0, cape: true },
    };
    for (let i = 0; i < 19; i++) {
      for (const [name, options] of Object.entries(cases)) {
        const r = await p.evaluate(([i, options]) => { atFlag(i, options); return finish(); }, [i, options]);
        const label = `level ${i + 1} ${name} ${JSON.stringify(r)}`;
        assert(r.touchedInAir && r.standing && r.onGround, label);
        assert.equal(r.early, 0, label);
        assert.equal(r.barks, 1, label);
        assert(r.steps < 175, label); // lands by itself, not by the time limit
        assert(r.jump <= 25, label);
        assert(r.partyMs >= 2280 && r.partyMs <= 2340 && r.next === 1, label);
        if (name === "falling") console.log(label);
      }
    }

    // Level 20 has no flag: it ends when the mail truck drives off, even if Henry is mid-jump.
    const mail = await p.evaluate(() => {
      loadLevel(19, { resetLives: true });
      beginLevelPlay();
      const m = levelRuntime.mail;
      m.phase = "truck";
      m.phaseTicks = 60;
      m.truck.x = -229;
      m.truck.vx = -5;
      const dog = state.dog;
      dog.x = 400;
      dog.y = 300;
      dog.vy = -6;
      dog.onGround = false;
      barks = 0;
      return finish();
    });
    assert(mail.touchedInAir && mail.standing && mail.onGround && mail.early === 0 && mail.barks === 1, JSON.stringify(mail));
    console.log("level 20 " + JSON.stringify(mail));

    // Walking into the flag still celebrates at once.
    const walked = await p.evaluate(() => {
      atFlag(0, { vy: 0 });
      const dog = state.dog;
      dog.x = levelRuntime.finishFlag.x - dog.w - 30;
      dog.y = 500 - dog.h;
      let steps = 0;
      while (state.mode === "playing" && steps++ < 60) step();
      return [state.mode, isFinishLanding(), barks];
    });
    assert.deepEqual(walked, ["celebrating", false, 1]);

    // No floor below: celebrate in place instead of dropping off the level.
    const noFloor = await p.evaluate(() => {
      atFlag(0, { vy: 0 });
      levelRuntime.platforms = [];
      step();
      return [state.mode, isFinishLanding(), barks];
    });
    assert.deepEqual(noFloor, ["celebrating", false, 1]);

    const shot = async (name) => {
      await p.waitForTimeout(100);
      await p.locator("#game").screenshot({ path: `${OUT}${name}.png` });
    };
    await p.evaluate(() => { atFlag(0, { vy: -6 }); while (!isFinishLanding()) step(); for (let i = 0; i < 12; i++) step(); });
    assert(await p.evaluate(() => isFinishLanding()));
    await shot("falling");
    await p.evaluate(() => { while (isFinishLanding()) step(); for (let i = 0; i < 24; i++) step(); });
    await shot("bark");
    assert.deepEqual(errors, []);
    console.log("ok");
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
