const canvas = document.getElementById("game");
let ctx = canvas.getContext("2d"); // swapped briefly to paint a figure off screen (drawWithLairRim)
const mobileOverlayEl = document.getElementById("mobile-immersive-overlay");
const mobileOverlayTitleEl = document.getElementById("mobile-immersive-title");
const mobileOverlayMessageEl = document.getElementById("mobile-immersive-message");
const mobileMotionBtn = document.getElementById("mobile-enable-motion");
const statusEl = document.getElementById("status");
const livesEl = document.getElementById("lives"); // shows lives/continues as dog heads
const livesIconsEl = document.getElementById("lives-icons");
const continuesLabelEl = document.getElementById("continues-label");
const levelSelectEl = document.getElementById("level-select");
const levelListEl = document.getElementById("level-list");
const closeLevelSelectEl = document.getElementById("close-level-select");
const startDesktopBtn = document.getElementById("btn-start-desktop");
const pauseDesktopBtn = document.getElementById("btn-pause-desktop");
const henryBonesEl = document.getElementById("henry-bones");
const henryHeartsEl = document.getElementById("henry-hearts");
const fullscreenBtn = document.getElementById("btn-fullscreen");
const touchControlsBtn = document.getElementById("btn-touch-controls");
const audioBtn = document.getElementById("btn-audio");
const mobileControlsPanelEl = document.getElementById("mobile-controls-panel");
const mobileControlsSubtitleEl = document.getElementById("mobile-controls-subtitle");
const mobileBarkCaptionEl = document.getElementById("mobile-control-caption-bark");
const mobileDigCaptionEl = document.getElementById("mobile-control-caption-dig");
const mobilePauseCaptionEl = document.getElementById("mobile-control-caption-pause");
const specialActionChipEl = document.getElementById("control-chip-special");
const specialActionChipLabelEl = document.getElementById("control-chip-special-label");
const specialActionChipTextEl = document.getElementById("control-chip-special-text");
const recoveryShortcutCalloutEl = document.getElementById("recovery-shortcut-callout");
const summaryLevelEl = document.getElementById("summary-level");
const summaryThemeEl = document.getElementById("summary-theme");
const summaryBonesEl = document.getElementById("summary-bones");
const summaryContinuesEl = document.getElementById("summary-continues");
const summaryPowerEl = document.getElementById("summary-power");
const summaryGoalEl = document.getElementById("summary-goal");
const summaryTipLabelEl = document.getElementById("summary-tip-label");
const summaryTipLevelEl = document.getElementById("summary-tip-level");
const summaryTipLengthEl = document.getElementById("summary-tip-length");
const summaryTipChallengeEl = document.getElementById("summary-tip-challenge");
const summaryTipFocusEl = document.getElementById("summary-tip-focus");
const summaryTipHazardsEl = document.getElementById("summary-tip-hazards");
const summaryTipPickupsEl = document.getElementById("summary-tip-pickups");
const summaryTipEl = document.getElementById("summary-tip");
const startActionContextEl = document.getElementById("start-action-context");
const introGateEl = document.getElementById("intro-gate");

const bgMusic = { handle: null, started: false, token: 0, src: null, loadingToken: null };
let capeAudio = null;
let tornadoAudio = null;
let dieAudio = null;
let capeAmbientAudio = null;
// On from cape pickup until the cape ends, even while its track is still loading.
let capeMusicOn = false;
let capeMusicToken = 0;
const CAPE_MUSIC = "assets/water.wav";
const CAPE_MUSIC_VOLUME = 0.35;

const MAIN_MUSIC = "assets/Henry.wav";
const TITLE_MUSIC_PROFILE = {
  src: "assets/intromusic.wav",
  label: "Title mix",
  description: "title screen soundtrack",
};
const LEVEL_ONE_MUSIC = ["assets/levelone.wav", "dachshund-dash/assets/levelone.wav"];
const BOSS_MUSIC = "assets/BossLevels.wav";
const LAVA_LEVEL_MUSIC = "assets/lavalevel.wav";
const WATER_LEVEL_MUSIC = "assets/waterlevel.wav";
const MOON_LEVEL_MUSIC = "assets/moonlevel.wav";
const CLOUD_LEVEL_MUSIC = "assets/newlevel.wav";
const GIANT_LEVEL_MUSIC = "assets/giantlevel.wav";
const LIGHTS_LEVEL_MUSIC = "assets/lightslevel.wav";
const CIRCUS_LEVEL_MUSIC = "assets/carnivallevel.wav";
const TUNNEL_LEVEL_MUSIC = "assets/tunnellevel.wav";
const NIGHT_LEVEL_MUSIC = "assets/nightlevel.wav";
const STORM_LEVEL_MUSIC = "assets/stormlevel.wav";
const TUNNEL_ENEMY_BLUEPRINTS = [
  { kind: "mole", w: 42, h: 28 },
  { kind: "mouse", w: 34, h: 24 },
];

function levelMusicProfile(level) {
  if (level?.boss) {
    return {
      src: BOSS_MUSIC,
      label: "Boss mix",
      description: "boss arena soundtrack",
    };
  }
  if (level?.id === 1) {
    return {
      src: LEVEL_ONE_MUSIC,
      label: "Intro mix",
      description: "Level 1 intro soundtrack",
    };
  }
  if (level?.water) {
    return {
      src: WATER_LEVEL_MUSIC,
      label: "Swim mix",
      description: "swim stage soundtrack",
    };
  }
  if (level?.moon) {
    return {
      src: MOON_LEVEL_MUSIC,
      label: "Moon mix",
      description: "moon stage soundtrack",
    };
  }
  if (level?.volcano) {
    return {
      src: LAVA_LEVEL_MUSIC,
      label: "Volcano mix",
      description: "volcano stage soundtrack",
    };
  }
  if (level?.cloud) {
    return {
      src: CLOUD_LEVEL_MUSIC,
      label: "Cloud mix",
      description: "cloud stage soundtrack",
    };
  }
  if (level?.giantEnemies) {
    return {
      src: GIANT_LEVEL_MUSIC,
      label: "Big Corgi mix",
      description: "big corgi chase soundtrack",
    };
  }
  if (level?.dark) {
    return {
      src: LIGHTS_LEVEL_MUSIC,
      label: "Lights mix",
      description: "lights stage soundtrack",
    };
  }
  if (level?.circus || level?.stateFair) {
    return {
      src: CIRCUS_LEVEL_MUSIC,
      label: "Circus mix",
      description: "circus stage soundtrack",
    };
  }
  if (level?.tunnel && !level?.underground) {
    return {
      src: TUNNEL_LEVEL_MUSIC,
      label: "Tunnel mix",
      description: "tunnel stage soundtrack",
    };
  }
  if (level?.night) {
    return {
      src: NIGHT_LEVEL_MUSIC,
      label: "Night mix",
      description: "night stage soundtrack",
    };
  }
  if (level?.storm) {
    return {
      src: STORM_LEVEL_MUSIC,
      label: "Storm mix",
      description: "storm stage soundtrack",
    };
  }
  return {
    src: MAIN_MUSIC,
    label: "Classic mix",
    description: "classic run soundtrack",
  };
}
const DOG_SPRITES = {
  left: [
    "assets/henry/left.jpg",
    "assets/henry/left2.jpg",
    "assets/henry/left3.jpg",
    "assets/henry/left4.jpg",
  ],
  right: [
    "assets/henry/right.jpg",
    "assets/henry/right2.jpg",
    "assets/henry/right3.jpg",
    "assets/henry/right4.jpg",
  ],
};

const WATER_GRAVITY = 0.18;
const WATER_THRUST = 0.55;
const WATER_DRAG = 0.9;
const WATER_MAX_VY = 3.2;
const WATER_MAX_VX = 2.4;
const SWIM_THRUST_ACCEL = 0.65;
const SWIM_THRUST_SPEED = 7.5;
const SWIM_THRUST_MS = 420;
const SWIM_GLIDE_DRAG = 0.95;
const SWIM_CHAIN_MS = 900; // a press this soon after the last stroke is a thrust, not a first stroke
const WATER_CEILING_Y = 14;
const WATER_FLOOR_Y = 524; // the spikes on the seabed stand at this height
const HEAD_BUMP_MS = 600;
const MOON_GRAVITY_FACTOR = 0.36;
const MOON_JUMP_VELOCITY_FACTOR = 0.88;
const MOON_MAX_FALL_SPEED = 6;
const MOON_RISE_SPEED_FACTOR = 0.75; // slows the rise without changing jump height
const WIND_INTERVAL_MS = 16_000;
const WIND_INITIAL_DELAY_MS = 1_800;
const WIND_WARNING_MS = 2_400;
const WIND_GUST_MS = 3_000;
const WIND_PUSH_SPEED = 2.8;
const STORM_RAMP_MS = 45_000;
const CLOUD_PLATFORM_HOLD_MS = 2200;
const CLOUD_PLATFORM_RESPAWN_MS = 3200;
const DARK_SWITCH_REVEAL_MS = 5000;
const DARK_SWITCH_BEACON_RADIUS = 38;
const LAVA_TOP_Y = 510;
const LAVA_HEIGHT = 30;
const TUNNEL_DIG_SLOW_MS = 950;
const TUNNEL_DIG_FAST_MS = 320;
const TUNNEL_DIG_PARTICLE_MS = 90;
const TUNNEL_DIG_BOOST_MS = 260;

const AUDIO = {
  musicVol: 80, // 0-100
  sfxVol: 45, // 0-100
  musicPausedFactor: 0.25,
  muted: false,
};

const GRAVITY = 0.7;
const MOVE_SPEED = 4.3;
const SIREN_SLOW_FACTOR = 0.25;
const JUMP_VELOCITY = -15;
const COYOTE_TIME_MS = 120;
const JUMP_BUFFER_MS = 140;
const START_X = 90;
const START_Y = 420;

// Combat tuning.
const STOMP_DESCENT_MIN = 2.2;
const STOMP_TOP_MARGIN = 10;
const STOMP_BOUNCE_VELOCITY = -9.2;
const ENEMY_DEATH_GRAVITY = 0.55;
const GIANT_ENEMY_SCALE = 1.85;

const MAX_LIVES = 3; // health hearts per run
const MAX_HUD_HEARTS = 8; // extra hearts beyond this show as a count
const LEVEL_RESPAWNS = 3; // lives/continues per level
const HIT_INVULN_MS = 1100;

// New hit reaction tuning (Part A).
const HIT_KNOCKBACK_X = 8.8;
const HIT_KNOCKBACK_Y = -7.2;
const HIT_KNOCKBACK_LOCK_MS = 150;

const CAPE_FLIGHT_MS = 20000;
const PAW_POWER_MS = 30000;
const PAW_DIG_MS = 120;
const PAW_BARK_INTERVAL_MS = 420;
const CAPE_LIFT = 0.68;
const CAPE_DESCEND = 0.5;
const CAPE_MAX_RISE = -6.2;

const SUPER_JUMP_BOOST = -6.8;
const SUPER_JUMP_MIN_ASCENT_MS = 220;
const SUPER_JUMP_FLOAT_MS = 180;
const SUPER_JUMP_FLOAT_GRAVITY_FACTOR = 0.72;

const BARK_COOLDOWN_MS = 20000;
const BARK_WAVE_SPEED = 12;
const BARK_WAVE_LIFETIME_MS = 280;
const BARK_WAVE_WIDTH = 130;
const BARK_WAVE_HEIGHT = 58;
const SUPER_BARK_FREEZE_MS = 900;
const SUPER_BARK_SHAKE_INTENSITY = 12;
const SUPER_BARK_BLAST_MS = 900;

const LEVEL_TITLE_MS = 2400;
const LEVEL_CELEBRATE_MS = 2300;
const FINISH_LANDING_MAX_MS = 3000;
const FINISH_LANDING_DRAG = 0.94;

const SIREN_COUNTDOWN_MS = 5000;
const SIREN_SOUND_MS = 10000;

const BOSS_ATTACK_COOLDOWN_MS = 1450;
const BOSS_PROJECTILE_SPEED = 4.6;
const BOSS_PHASE2_HEALTH_FACTOR = 0.5;
const BOSS_TELEGRAPH_MS = 540;
const BOSS_DASH_TELEGRAPH_MS = 700;
const BOSS_DASH_SPEED = 8.2;
const BOSS_DASH_DURATION_MS = 430;

const MOBILE_SWIPE_JUMP_MIN = 34;
const MOBILE_TAP_JUMP_MAX_MS = 220;
const MOBILE_DOUBLE_TAP_MS = 280;
const MOBILE_CENTER_HOLD_DIG_MS = 180;

function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function isEnemyAlive(enemy) {
  return !enemy.dead && !enemy.dying;
}

function isPlatformSolid(platform) {
  return platform.active !== false && !platform.dugOut;
}

function buildLavaPools(platforms, worldWidth) {
  const floorPlatforms = [...platforms]
    .filter((platform) => platform.y >= 495 && platform.h >= 30)
    .sort((a, b) => a.x - b.x);
  if (floorPlatforms.length < 2) return [];

  const startPlatform = floorPlatforms[0];
  const endPlatform = floorPlatforms[floorPlatforms.length - 1];
  const lavaStart = startPlatform.x + startPlatform.w;
  const lavaEnd = endPlatform.x;
  const lavaWidth = lavaEnd - lavaStart;

  if (lavaWidth < 80) return [];
  return [{ x: lavaStart, y: LAVA_TOP_Y, w: lavaWidth, h: LAVA_HEIGHT }];
}

function remapPatrolToTunnelEnemy(enemy, index = 0) {
  if (enemy.kind) return enemy;
  const blueprint = TUNNEL_ENEMY_BLUEPRINTS[index % TUNNEL_ENEMY_BLUEPRINTS.length];
  const originalW = enemy.w ?? blueprint.w;
  const originalH = enemy.h ?? blueprint.h;
  return {
    ...enemy,
    kind: blueprint.kind,
    w: blueprint.w,
    h: blueprint.h,
    y: enemy.y + (originalH - blueprint.h),
  };
}

function applyTunnelEnemySwap(levels) {
  levels.forEach((level) => {
    if (!Array.isArray(level?.enemies)) return;
    level.enemies = level.enemies.map((enemy, index) => remapPatrolToTunnelEnemy(enemy, index));
  });
}

// The widest stretch of a platform's top that an enemy of this size can walk without bumping another platform.
function platformWalkway(platforms, platform, w, h) {
  const blockers = platforms
    .filter((p) => p !== platform && p.y < platform.y && p.y + p.h > platform.y - h)
    .sort((a, b) => a.x - b.x);
  let best = { minX: platform.x, maxX: platform.x };
  let left = platform.x;
  const end = platform.x + platform.w;
  for (const gapEnd of [...blockers, { x: end, w: 0 }]) {
    const right = Math.min(end, gapEnd.x);
    if (right - left > best.maxX - best.minX) best = { minX: left, maxX: right };
    left = Math.max(left, gapEnd.x + gapEnd.w);
  }
  return best;
}

// Stands every enemy on a platform and keeps its patrol on it. Enemies already on one only get their feet lined up;
// the rest move to the nearest free platform.
function seatEnemiesOnPlatforms(level) {
  const scale = level.giantEnemies ? GIANT_ENEMY_SCALE : 1;
  const taken = new Set();
  for (const e of level.enemies) {
    const feet = e.y + e.h;
    const under = level.platforms.find(
      (p) => Math.abs(p.y - feet) <= 8 && e.minX >= p.x && e.maxX <= p.x + p.w
    );
    if (under) {
      e.y = under.y - e.h;
      taken.add(under);
      continue;
    }
    const w = e.w * scale;
    let best = null;
    for (const p of level.platforms.slice(1)) {
      if (taken.has(p)) continue;
      const walk = platformWalkway(level.platforms, p, w, e.h * scale);
      if (walk.maxX - walk.minX < w + 30) continue;
      const distance = Math.abs((walk.minX + walk.maxX) / 2 - (e.x + w / 2));
      if (!best || distance < best.distance) best = { p, walk, distance };
    }
    if (!best) continue;
    taken.add(best.p);
    e.minX = best.walk.minX;
    e.maxX = best.walk.maxX;
    e.x = Math.max(e.minX, Math.min(e.maxX - w, e.x));
    e.y = best.p.y - e.h;
  }
}

function makeLevelTemplate(levelNum) {
  const t = levelNum - 3;
  const bossLevel = levelNum === 10 || levelNum === 20;
  const worldWidth = 3000 + t * 95 + (bossLevel ? 280 : 0);
  const totalBones = 6 + Math.min(6, Math.floor(t / 2)) + (bossLevel ? 2 : 0);
  const difficulty = Math.min(1, t / 17);

  const platforms = [{ x: 0, y: 500, w: 420, h: 40 }];
  const segments = 8 + Math.floor(t / 3);
  for (let i = 0; i < segments; i++) {
    const x = 460 + i * 260;
    const y = 460 - ((i + t) % 4) * 34 - Math.floor(t / 4) * 4;
    const w = 170 - ((i + t) % 3) * 10;
    platforms.push({ x, y, w, h: 22 });

    if ((i + t) % 3 === 1) {
      platforms.push({ x: x + 90, y: y - 52, w: 120, h: 20 });
    }
  }
  platforms.push({ x: worldWidth - 150, y: 500, w: 150, h: 40 });

  const spikes = [];
  const spikeCount = 5 + Math.floor(t / 2) + (bossLevel ? 1 : 0);
  for (let i = 0; i < spikeCount; i++) {
    const x = 430 + i * (205 - Math.floor(t / 4) * 8) + ((i + t) % 2) * 35;
    if (x < worldWidth - 300) {
      spikes.push({ x, y: 500, w: 58 + ((i + t) % 3) * 14, h: 24 });
    }
  }

  const enemies = [];
  const enemyCount = 4 + Math.floor(t / 2);
  for (let i = 0; i < enemyCount; i++) {
    const laneX = 480 + i * 300;
    const p = platforms[1 + (i % Math.max(1, platforms.length - 2))];
    const baseY = p ? p.y - 30 : 470;
    const minX = Math.max(30, laneX - 60);
    const maxX = Math.min(worldWidth - 200, laneX + 160 + (i % 2) * 40);
    enemies.push({
      x: laneX,
      y: Math.min(470, baseY),
      w: 38,
      h: 30,
      dir: i % 2 ? -1 : 1,
      minX,
      maxX,
      speed: 1.8 + difficulty * 1.2 + (i % 3) * 0.1,
    });
  }

  const bones = [];
  for (let i = 0; i < totalBones; i++) {
    const p = platforms[1 + (i % Math.max(1, platforms.length - 2))];
    const x = p ? p.x + 28 + (i % 3) * 34 : 300 + i * 120;
    const y = p ? p.y - 38 : 450;
    bones.push({ x, y, r: 11 });
  }

  const hearts = levelNum % 4 === 0 ? [{ x: 1480 + (t % 3) * 170, y: 420, w: 24, h: 24 }] : [];
  const capes = levelNum % 5 === 0 ? [{ x: 1200 + (t % 4) * 180, y: 322, w: 28, h: 30 }] : [];

  const arenaStart = worldWidth - 520;
  platforms.push({ x: arenaStart, y: 440, w: 440, h: 26 });

  return {
    id: levelNum,
    name: `Level ${levelNum}`,
    worldWidth,
    totalBones,
    platforms,
    spikes,
    enemies,
    bones,
    hearts,
    capes,
    sirens: [],
    toys: [],
    lavaPools: [],
    finishFlag: { x: worldWidth - 60, y: 360, w: 16, h: 140 },
    boss: bossLevel
      ? {
          name: levelNum === 10 ? "Corgi Captain" : "Corgi Overlord",
          x: worldWidth - 360,
          y: 392,
          w: 88,
          h: 48,
          minX: worldWidth - 500,
          maxX: worldWidth - 130,
          dir: -1,
          speed: levelNum === 10 ? 1.7 : 2.1,
          maxHealth: levelNum === 10 ? 8 : 12,
        }
      : null,
  };
}

// ---- Level 2: the bathtub house ----
// Two storeys, cut away like a doll's house. Henry climbs the stairs, jumps in the tub halfway
// along, trudges to the towels soaking wet, and then has the zoomies.
const HOUSE_WIDTH = 9440;
const HOUSE_DOWN = 500; // floor heights
const HOUSE_UP = 60;
const HOUSE_ROOM_H = 400;
const HOUSE_SLAB = 40;
const HOUSE_STAIRS = { x: 2300, steps: 22, run: 44, rise: 20 };
const HOUSE_STAIRS_END = HOUSE_STAIRS.x + HOUSE_STAIRS.steps * HOUSE_STAIRS.run;
const HOUSE_WELL_X = 2720; // the floor above the stairs is open from here
const HOUSE_TUB = { x: 4560, w: 320, rim: 20, top: HOUSE_UP - 80, water: HOUSE_UP - 76, floor: HOUSE_UP - 66 };
const HOUSE_TOWELS = { x: 6050, w: 180, h: 62 };
const HOUSE_WET_SPEED = 0.45;
const HOUSE_WET_JUMP = 0.8;
const HOUSE_ROLL_TICKS = 130;
const HOUSE_ZOOM_TICKS = 30 * 60;
const HOUSE_ZOOM_SPEED = 16;
// Furniture Henry can stand on: [look, x, floor, width, height of its top above the floor].
const HOUSE_FURNITURE = [
  ["sofa", 330, HOUSE_DOWN, 250, 54],
  ["coffee", 680, HOUSE_DOWN, 150, 56],
  ["fireplace", 870, HOUSE_DOWN, 240, 200],
  ["table", 1260, HOUSE_DOWN, 210, 82],
  ["counter", 1560, HOUSE_DOWN, 360, 92],
  ["fridge", 1930, HOUSE_DOWN, 108, 212],
  ["bookcase", 2360, HOUSE_UP, 130, 150],
  ["console", 3560, HOUSE_UP, 140, 72],
  ["toilet", 4050, HOUSE_UP, 88, 52],
  ["vanity", 4210, HOUSE_UP, 170, 90],
  ["shelf", 5400, HOUSE_UP, 160, 92],
  ["washer", 5780, HOUSE_UP, 100, 94],
  ["washer", 5884, HOUSE_UP, 100, 94],
  ["console", 6760, HOUSE_UP, 140, 72],
  ["shelf", 7720, HOUSE_UP, 170, 176],
  ["console", 7960, HOUSE_UP, 140, 72],
  ["bed", 8830, HOUSE_UP, 300, 66],
];

function buildHouseLevel() {
  const down = HOUSE_DOWN;
  const up = HOUSE_UP;
  const { x: stairX, steps, run, rise } = HOUSE_STAIRS;
  const tub = HOUSE_TUB;
  const mouse = (x, floor, minX, maxX, speed) => ({ kind: "mouse", x, y: floor - 26, w: 38, h: 26, dir: 1, minX, maxX, speed });
  const vacuum = (x, floor, minX, maxX, speed) => ({ kind: "vacuum", x, y: floor - 24, w: 60, h: 24, dir: -1, minX, maxX, speed });
  const duck = (x, floor, minX, maxX, speed) => ({ kind: "duck", x, y: floor - 38, w: 42, h: 38, dir: -1, minX, maxX, speed });
  const bricks = (x, floor, w) => ({ x, y: floor - 14, w, h: 14 });
  const boxes = (x) => ({ x, y: up - HOUSE_ROOM_H, w: 116, h: HOUSE_ROOM_H, boxes: true });
  return {
    id: 2,
    name: "Level 2",
    house: true,
    worldWidth: HOUSE_WIDTH,
    totalBones: 9,
    platforms: [
      { x: 0, y: down, w: stairX, h: 40 },
      ...Array.from({ length: steps }, (_, i) => ({ x: stairX + i * run, y: down - (i + 1) * rise, w: run, h: 40 + (i + 1) * rise, stair: true })),
      // Upstairs floor, open above the stairs
      { x: 0, y: up, w: HOUSE_WELL_X, h: HOUSE_SLAB },
      { x: HOUSE_STAIRS_END, y: up, w: HOUSE_WIDTH - HOUSE_STAIRS_END, h: HOUSE_SLAB },
      { x: 0, y: up - HOUSE_ROOM_H - 60, w: HOUSE_WIDTH, h: 60 },
      // Bathtub: two rims and a raised bottom, so Henry's back shows above the side
      { x: tub.x, y: tub.top, w: tub.rim, h: 80 },
      { x: tub.x + tub.w - tub.rim, y: tub.top, w: tub.rim, h: 80 },
      { x: tub.x + tub.rim, y: tub.floor, w: tub.w - tub.rim * 2, h: 66 },
      ...HOUSE_FURNITURE.map(([, x, floor, w, h]) => ({ x, y: floor - h, w, h: 14, oneWay: true })),
      boxes(6480),
      boxes(7420),
      boxes(8420),
    ],
    spikes: [
      bricks(610, down, 48), bricks(1110, down, 60), bricks(2090, down, 60),
      bricks(3430, up, 48),
      bricks(6960, up, 72), bricks(8140, up, 84),
    ],
    enemies: [
      vacuum(900, down, 700, 1080, 1.5),
      mouse(1640, down - 92, 1565, 1915, 1.5),
      vacuum(1800, down, 1500, 2060, 2),
      mouse(3600, up, 3500, 3860, 1.9),
      duck(4420, up, 4130, 4520, 1.4),
      mouse(5480, up, 5350, 5690, 1.1),
      vacuum(6820, up, 6640, 6930, 2.2),
      mouse(7180, up, 7060, 7400, 2.4),
      mouse(7640, up, 7560, 7900, 2.6),
      vacuum(7860, up, 7560, 8110, 2.4),
      mouse(8300, up, 8240, 8410, 2),
      vacuum(8700, up, 8560, 9180, 2.6),
    ],
    bones: [
      { x: 455, y: down - 96, r: 11 },
      { x: 990, y: down - 238, r: 11 },
      { x: 1984, y: down - 250, r: 11 },
      { x: 2880, y: down - 320, r: 11 },
      { x: 4720, y: up - 140, r: 11 },
      { x: 5480, y: up - 130, r: 11 },
      { x: 7250, y: up - 150, r: 11 },
      { x: 7805, y: up - 214, r: 11 },
      { x: 8980, y: up - 110, r: 11 },
    ],
    hearts: [
      { x: 1352, y: down - 130, w: 24, h: 24 },
      { x: 2412, y: up - 190, w: 24, h: 24 }, // across the stairwell, a leap only the zoomies can make
    ],
    capes: [],
    sirens: [],
    toys: [],
    finishFlag: { x: 9330, y: up - 80, w: 16, h: 80 },
    boss: null,
  };
}

const LEVELS = [
  {
    id: 1,
    name: "Level 1",
    worldWidth: 2400,
    totalBones: 5,
    platforms: [
      { x: 0, y: 500, w: 620, h: 40 },
      { x: 670, y: 450, w: 280, h: 24 },
      { x: 1010, y: 410, w: 260, h: 24 },
      { x: 1320, y: 455, w: 220, h: 24 },
      { x: 1620, y: 410, w: 260, h: 24 },
      { x: 1930, y: 355, w: 300, h: 24 },
      { x: 2280, y: 500, w: 120, h: 40 },
    ],
    spikes: [
      { x: 570, y: 500, w: 70, h: 24 },
      { x: 1220, y: 500, w: 60, h: 24 },
      { x: 1820, y: 500, w: 80, h: 24 },
    ],
    enemies: [
      { x: 760, y: 420, w: 38, h: 30, dir: 1, minX: 700, maxX: 900, speed: 1.6 },
      { x: 1670, y: 380, w: 38, h: 30, dir: -1, minX: 1640, maxX: 1840, speed: 1.4 },
    ],
    bones: [
      { x: 260, y: 450, r: 11 },
      { x: 760, y: 398, r: 11 },
      { x: 1110, y: 360, r: 11 },
      { x: 1720, y: 358, r: 11 },
      { x: 2140, y: 300, r: 11 },
    ],
    hearts: [{ x: 1410, y: 420, w: 24, h: 24 }],
    capes: [],
    sirens: [],
    toys: [],
    finishFlag: { x: 2340, y: 420, w: 16, h: 80 },
    boss: null,
  },
  buildHouseLevel(),
  ...Array.from({ length: 18 }, (_, i) => makeLevelTemplate(i + 3)),
];

// Targeted jump comfort fix: lower Level 6 opening platform for reachable start.
if (LEVELS[5] && LEVELS[5].platforms && LEVELS[5].platforms[1]) {
  LEVELS[5].platforms[1].y = 392;
}

// Practice pass: add more visual/gameplay variety with less on-screen reading.
if (LEVELS[2]) LEVELS[2].water = true;
if (LEVELS[3]) LEVELS[3].moon = true;
if (LEVELS[10]) LEVELS[10].night = true;
if (LEVELS[11]) LEVELS[11].windGusts = true;
if (LEVELS[12]) LEVELS[12].storm = true;
if (LEVELS[13]) {
  LEVELS[13].casino = true;
  LEVELS[13].ashtrays = [
    { x: 180, y: 482 }, { x: 870, y: 482 }, { x: 1530, y: 482 },
    { x: 2240, y: 482 }, { x: 2920, y: 482 }, { x: 3620, y: 482 },
  ];
}
if (LEVELS[4]) {
  LEVELS[4].volcano = true;
  LEVELS[4].lavaPools = buildLavaPools(LEVELS[4].platforms, LEVELS[4].worldWidth);
}
if (LEVELS[5]) LEVELS[5].giantEnemies = true;
if (LEVELS[6]) {
  LEVELS[6].dark = true;
  LEVELS[6].lightSwitches = [
    { x: 760, y: 398, w: 26, h: 42, on: false },
    { x: 1640, y: 340, w: 26, h: 42, on: false },
    { x: 2480, y: 282, w: 26, h: 42, on: false },
  ];
}
if (LEVELS[7]) {
  LEVELS[7].cloud = true;
  LEVELS[7].worldWidth = 3500;
  LEVELS[7].totalBones = 8;
  LEVELS[7].platforms = [
    { x: 0, y: 500, w: 360, h: 40, cloudPuffs: 5 },
    { x: 430, y: 452, w: 180, h: 24, cloudPuffs: 4 },
    { x: 650, y: 402, w: 150, h: 22, cloudPuffs: 4, cloudVanish: true },
    { x: 860, y: 350, w: 190, h: 24, cloudPuffs: 5 },
    { x: 1080, y: 294, w: 140, h: 22, cloudPuffs: 4, cloudVanish: true },
    { x: 1290, y: 344, w: 200, h: 24, cloudPuffs: 5 },
    { x: 1530, y: 402, w: 150, h: 22, cloudPuffs: 4, cloudVanish: true },
    { x: 1740, y: 352, w: 200, h: 24, cloudPuffs: 5 },
    { x: 1980, y: 298, w: 150, h: 22, cloudPuffs: 4, cloudVanish: true },
    { x: 2190, y: 342, w: 210, h: 24, cloudPuffs: 5 },
    { x: 2440, y: 392, w: 150, h: 22, cloudPuffs: 4, cloudVanish: true },
    { x: 2660, y: 334, w: 210, h: 24, cloudPuffs: 5 },
    { x: 2900, y: 278, w: 150, h: 22, cloudPuffs: 4, cloudVanish: true },
    { x: 3110, y: 330, w: 180, h: 24, cloudPuffs: 5 },
    { x: 3330, y: 430, w: 170, h: 36, cloudPuffs: 5 },
  ];
  LEVELS[7].spikes = [];
  LEVELS[7].enemies = [
    { x: 470, y: 422, w: 38, h: 30, dir: 1, minX: 445, maxX: 565, speed: 2.15 },
    { x: 1335, y: 314, w: 38, h: 30, dir: -1, minX: 1310, maxX: 1450, speed: 2.25 },
    { x: 1790, y: 322, w: 38, h: 30, dir: 1, minX: 1760, maxX: 1900, speed: 2.35 },
    { x: 2715, y: 304, w: 38, h: 30, dir: -1, minX: 2680, maxX: 2820, speed: 2.45 },
  ];
  LEVELS[7].bones = [
    { x: 290, y: 450, r: 11 },
    { x: 700, y: 360, r: 11 },
    { x: 915, y: 308, r: 11 },
    { x: 1338, y: 302, r: 11 },
    { x: 1585, y: 360, r: 11 },
    { x: 2025, y: 256, r: 11 },
    { x: 2695, y: 292, r: 11 },
    { x: 3160, y: 288, r: 11 },
  ];
  LEVELS[7].hearts = [{ x: 2225, y: 304, w: 24, h: 24 }];
  LEVELS[7].capes = [];
  LEVELS[7].sirens = [];
  LEVELS[7].toys = [];
  LEVELS[7].lavaPools = [];
  LEVELS[7].finishFlag = { x: 3440, y: 350, w: 16, h: 120 };
  LEVELS[7].boss = null;
}
if (LEVELS[8]) {
  LEVELS[8].tunnel = true;
  LEVELS[8].worldWidth = 3400;
  LEVELS[8].totalBones = 8;
  LEVELS[8].platforms = [
    { x: 0, y: 500, w: 330, h: 40 },
    { x: 470, y: 500, w: 220, h: 40 },
    { x: 330, y: 0, w: 70, h: 220 },
    { x: 400, y: 0, w: 70, h: 260 },
    { x: 330, y: 430, w: 140, h: 110 },
    { x: 470, y: 0, w: 2360, h: 180 },
    { x: 470, y: 430, w: 2960, h: 110 },
    { x: 560, y: 250, w: 270, h: 22 },
    { x: 840, y: 180, w: 60, h: 250, diggable: true },
    { x: 900, y: 330, w: 250, h: 22 },
    { x: 1210, y: 250, w: 310, h: 22 },
    { x: 1560, y: 330, w: 260, h: 22 },
    { x: 1820, y: 180, w: 60, h: 250, diggable: true },
    { x: 1880, y: 250, w: 290, h: 22 },
    { x: 2230, y: 330, w: 260, h: 22 },
    { x: 2490, y: 180, w: 60, h: 250, diggable: true },
    { x: 2550, y: 250, w: 300, h: 22 },
    { x: 2910, y: 330, w: 240, h: 22 },
    { x: 3170, y: 250, w: 150, h: 22 },
    { x: 830, y: 180, w: 70, h: 100 },
    { x: 1450, y: 272, w: 80, h: 80 },
    { x: 2140, y: 180, w: 80, h: 80 },
    { x: 2810, y: 272, w: 80, h: 80 },
  ];
  LEVELS[8].spikes = [];
  LEVELS[8].enemies = [
    { x: 610, y: 220, w: 42, h: 28, dir: 1, minX: 580, maxX: 800, speed: 1.55, kind: "mole" },
    { x: 980, y: 300, w: 34, h: 24, dir: -1, minX: 930, maxX: 1120, speed: 1.9, kind: "mouse" },
    { x: 1280, y: 220, w: 42, h: 28, dir: 1, minX: 1240, maxX: 1480, speed: 1.6, kind: "mole" },
    { x: 1670, y: 300, w: 34, h: 24, dir: -1, minX: 1600, maxX: 1790, speed: 1.95, kind: "mouse" },
    { x: 1950, y: 220, w: 42, h: 28, dir: 1, minX: 1910, maxX: 2140, speed: 1.65, kind: "mole" },
    { x: 2300, y: 300, w: 34, h: 24, dir: -1, minX: 2260, maxX: 2460, speed: 2.0, kind: "mouse" },
    { x: 2610, y: 220, w: 42, h: 28, dir: 1, minX: 2580, maxX: 2820, speed: 1.7, kind: "mole" },
    { x: 2980, y: 300, w: 34, h: 24, dir: -1, minX: 2940, maxX: 3120, speed: 2.05, kind: "mouse" },
  ];
  LEVELS[8].bones = [
    { x: 250, y: 450, r: 11 },
    { x: 520, y: 410, r: 11 },
    { x: 690, y: 210, r: 11 },
    { x: 1040, y: 290, r: 11 },
    { x: 1380, y: 210, r: 11 },
    { x: 2050, y: 210, r: 11 },
    { x: 2700, y: 210, r: 11 },
    { x: 3200, y: 210, r: 11 },
  ];
  LEVELS[8].hearts = [{ x: 2420, y: 290, w: 24, h: 24 }];
  LEVELS[8].capes = [];
  LEVELS[8].sirens = [];
  LEVELS[8].toys = [];
  LEVELS[8].lavaPools = [];
  LEVELS[8].finishFlag = { x: 3340, y: 170, w: 16, h: 260 };
  LEVELS[8].tunnelEntrance = { x: 330, y: 500, w: 140, h: 40, burstY: 470 };
  LEVELS[8].boss = null;
}

// Level 15: circus. Flame hoops, seal enemies that drop balls for gate-opening balances.
if (LEVELS[14]) {
  const L = LEVELS[14];
  L.circus = true;
  L.worldWidth = 10200;
  L.platforms = [{ x: 0, y: 500, w: 10200, h: 40 }];
  L.spikes = [];
  // The last seal before each gate patrols close to it, so the gate is on screen while balancing.
  L.enemies = [
    { x: 2140, y: 456, w: 50, h: 44, dir: 1, minX: 1980, maxX: 2320, speed: 1.2, kind: "seal", sealGate: 0 },
    { x: 5000, y: 456, w: 50, h: 44, dir: -1, minX: 4800, maxX: 5400, speed: 1.2, kind: "seal", sealGate: 1 },
    { x: 5540, y: 456, w: 50, h: 44, dir: 1, minX: 5380, maxX: 5720, speed: 1.3, kind: "seal", sealGate: 1 },
    { x: 8400, y: 456, w: 50, h: 44, dir: -1, minX: 8200, maxX: 8700, speed: 1.1, kind: "seal", sealGate: 2 },
    { x: 8700, y: 456, w: 50, h: 44, dir: 1, minX: 8500, maxX: 9000, speed: 1.3, kind: "seal", sealGate: 2 },
    { x: 9140, y: 456, w: 50, h: 44, dir: -1, minX: 8980, maxX: 9320, speed: 1.2, kind: "seal", sealGate: 2 },
  ];
  L.lavaPools = [];
  L.hearts = [{ x: 3300, y: 460, w: 24, h: 24 }, { x: 6600, y: 460, w: 24, h: 24 }];
  L.capes = [];
  L.sirens = [];
  L.toys = [];
  L.boss = null;
  // Rings that come in twos are too close together for one jump: jump into the first,
  // then double jump before Henry drops out of the second. A high ring only burns on
  // its rim, so he can walk under it, and only a trampoline super bounce reaches it.
  L.flameHoops = [
    { x: 700, y: 380, r: 78 },
    { x: 1120, y: 360, r: 90 }, { x: 1260, y: 240, r: 90 },
    { x: 2920, y: -20, r: 100, high: true },
    { x: 3740, y: 360, r: 90 }, { x: 3880, y: 240, r: 90 },
    { x: 4340, y: 294, r: 106 }, { x: 4490, y: 294, r: 106 },
    { x: 6420, y: -20, r: 100, high: true },
    { x: 7140, y: 360, r: 90 }, { x: 7280, y: 240, r: 90 },
    { x: 7710, y: 294, r: 106 }, { x: 7860, y: 294, r: 106 },
    { x: 9730, y: -20, r: 100, high: true },
  ];
  L.trampolines = [2700, 6200, 9510].map((x) => ({ x, y: 478, w: 100, h: 22 }));
  L.bones = [
    300, 500, 940, 1480, 1700, 2180, 2580, 3080,
    3480, 4110, 4800, 5100, 5580, 6020, 6620, 6900,
    7500, 8120, 8500, 8980, 9250, 9460, 9850, 9980,
  ].map((x) => ({ x, y: 458, r: 11 }))
    .concat(L.flameHoops.filter((h) => h.high).map((h) => ({ x: h.x, y: h.y, r: 11 })));
  L.totalBones = L.bones.length;
  L.circusSealGates = [
    { sealCount: 1, balanceMs: 5000, gate: { x: 2420, y: 0, w: 22, h: 500 } },
    { sealCount: 2, balanceMs: 10000, gate: { x: 5820, y: 0, w: 22, h: 500 } },
    { sealCount: 3, balanceMs: 15000, gate: { x: 9420, y: 0, w: 22, h: 500 } },
  ];
  L.finishFlag = { x: 10080, y: 360, w: 16, h: 140 };
}

applyTunnelEnemySwap(LEVELS);
LEVELS.forEach(seatEnemiesOnPlatforms);

// ---- Level 16: underground dig stage (surface ledge, dig down and up, roaming moles, giant paw) ----
// Cell legend: # dirt (diggable), = bedrock, . air, M mole, P giant paw, F finish flag.
// Row r sits at world y = (r - 1) * 80; row 0 is an invisible ceiling so Henry can't jump out.
const UG_CELL = 80;
const UG_RLE = [
  "40=",
  "3.1=2.1P33.",
  "3#1=36#",
  "40#",
  "6#1M2.1M4.26#",
  "6#8.26#",
  "18#9.13#",
  "18#3.1M5.13#",
  "18#9.3#4.1M1.4#",
  "31#4.1F4#",
  "40=",
];
const UG_BONE_CELLS = [[7, 4], [11, 5], [20, 6], [19, 7], [24, 7], [31, 8], [33, 9]];
const UG_HEART_CELLS = [[16, 5], [22, 5], [28, 8]]; // dirt cells with a heart stuck inside

function ugExpandRow(rle) {
  let out = "";
  const re = /(\d+)(.)/g;
  let m;
  while ((m = re.exec(rle))) out += m[2].repeat(Number(m[1]));
  return out;
}

function buildUndergroundLevel() {
  const map = UG_RLE.map(ugExpandRow);
  const cols = map[0].length;
  if (map.some((row) => row.length !== cols)) throw new Error("underground map rows must all be " + cols + " cells wide");
  const rows = map.length;
  const cellY = (r) => (r - 1) * UG_CELL;
  const isSolid = (r, c) => {
    const ch = map[r]?.[c];
    return ch === "#" || ch === "=";
  };
  const platforms = [];
  const index = new Map();
  let paw = null;
  let flag = null;
  const enemies = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = map[r][c];
      if (ch === "#" || ch === "=") {
        index.set(r + "," + c, platforms.length);
        platforms.push({ x: c * UG_CELL, y: cellY(r), w: UG_CELL, h: UG_CELL, ...(ch === "#" ? { diggable: true } : {}) });
      }
      if (ch === "P") paw = { x: c * UG_CELL + 12, y: cellY(r) + 12, w: 56, h: 56 };
      if (ch === "F") flag = { x: c * UG_CELL + 32, y: cellY(r) + UG_CELL - 100, w: 16, h: 100 };
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (map[r][c] !== "M") continue;
      let floor = r;
      while (!isSolid(floor + 1, c)) floor++;
      enemies.push({
        x: c * UG_CELL + 19,
        y: cellY(floor) + UG_CELL - 28,
        w: 42,
        h: 28,
        dir: enemies.length % 2 ? -1 : 1,
        minX: 0,
        maxX: cols * UG_CELL,
        speed: 1.4,
        kind: "mole",
        walksTerrain: true, // patrols between real walls and ledges, so digging changes where it can go
      });
    }
  }
  const bones = UG_BONE_CELLS.map(([c, r]) => ({ x: c * UG_CELL + 40, y: cellY(r) + 40, r: 11 }));

  const hearts = UG_HEART_CELLS.map(([c, r]) => {
    if (map[r][c] !== "#") throw new Error("hearts must be stuck inside dirt");
    return { x: c * UG_CELL + 28, y: cellY(r) + 32, w: 24, h: 24, block: index.get(r + "," + c) };
  });

  // Solvability checks: the start ledge is sealed off, and the flag is reachable only by digging.
  const start = [1, 1];
  const airOnly = new Set();
  const airQueue = [[1, 0]];
  while (airQueue.length) {
    const [r, c] = airQueue.shift();
    const key = r + "," + c;
    if (airOnly.has(key) || isSolid(r, c) || !map[r]?.[c]) continue;
    airOnly.add(key);
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) airQueue.push([r + dr, c + dc]);
  }
  if (airOnly.size !== 3) throw new Error("start ledge should be sealed, got " + airOnly.size + " air cells");
  const seen = new Set();
  const queue = [start];
  let reached = false;
  while (queue.length) {
    const [r, c] = queue.shift();
    const key = r + "," + c;
    if (seen.has(key) || r < 1 || r >= rows || c < 0 || c >= cols || map[r][c] === "=") continue;
    seen.add(key);
    if (map[r][c] === "F") reached = true;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) queue.push([r + dr, c + dc]);
  }
  if (!reached) throw new Error("finish flag unreachable by digging");
  if (!paw || !flag) throw new Error("paw and flag must exist on the map");
  return { platforms, enemies, bones, hearts, paw, flag };
}

const UG_BUILT = buildUndergroundLevel();
Object.assign(LEVELS[15], {
  underground: true,
  tunnel: true,
  worldWidth: 40 * UG_CELL,
  worldHeight: UG_RLE.length * UG_CELL - UG_CELL,
  totalBones: UG_BUILT.bones.length,
  platforms: UG_BUILT.platforms,
  spikes: [],
  lavaPools: [],
  enemies: UG_BUILT.enemies,
  bones: UG_BUILT.bones,
  hearts: UG_BUILT.hearts,
  capes: [],
  sirens: [],
  toys: [],
  paws: [UG_BUILT.paw],
  finishFlag: UG_BUILT.flag,
  startPos: { x: 83, y: UG_CELL - 36 },
  boss: null,
});

// ---- Level 17: the backyard at noon ----
// Moles pop out of the lawn and only a jump on the head gets rid of them. The only noon siren in the game is here.
// The previous Level 17 is kept in saved-levels/level-17-classic.js.
const YARD_WIDTH = 6600;
const YARD_GROUND = 500;
const YARD_MOLE_RISE = 48; // how far a mole sticks out of its hole
const YARD_MOLE_TICKS = { down: 70, rumble: 42, up: 105, sink: 12 };
const YARD_FAINT_TICKS = 240; // how long an opossum plays dead
const YARD_SKUNK_AIM_TICKS = 42;
const YARD_SKUNK_RELOAD_TICKS = 190;
const YARD_STINK_TICKS = 110;
const YARD_SIREN_X = 3330;
// Things Henry can stand on: [look, x, width, height of the top above the lawn].
const YARD_FURNITURE = [
  ["picnic", 600, 200, 70],
  ["doghouse", 1020, 160, 110],
  ["woodpile", 1490, 170, 72],
  ["trash", 1792, 96, 78],
  ["shed", 1910, 270, 184],
  ["planter", 2504, 92, 96],
  ["treehouse", 2620, 320, 220],
  ["grill", 3700, 100, 78],
  ["patio", 3930, 210, 74],
  ["garden", 4370, 220, 52],
  ["greenhouse", 4690, 250, 150],
  ["barrel", 5060, 84, 92],
  ["swing", 5200, 320, 196],
  ["trash", 5890, 96, 78],
];

function buildYardLevel() {
  const ground = YARD_GROUND;
  const mole = (x) => ({ kind: "popMole", x: x - 22, y: ground, w: 44, h: 0, dir: 1, minX: x - 22, maxX: x + 22, speed: 0 });
  const critter = (kind, w, h) => (x, floor, minX, maxX, speed, dir = -1) => ({ kind, x, y: floor - h, w, h, dir, minX, maxX, speed });
  const squirrel = critter("squirrel", 42, 38);
  const opossum = critter("opossum", 64, 36);
  const raccoon = critter("raccoon", 58, 42);
  const skunk = critter("skunk", 54, 42);
  const roses = (x, w) => ({ x, y: ground - 26, w, h: 26 });
  const shedRoof = ground - 184;
  return {
    id: 17,
    name: "Level 17",
    backyard: true,
    worldWidth: YARD_WIDTH,
    totalBones: 10,
    platforms: [
      { x: 0, y: ground, w: YARD_WIDTH, h: 40 },
      ...YARD_FURNITURE.map(([look, x, w, h]) => ({ look, x, y: ground - h, w, h: 14, oneWay: true })),
    ],
    spikes: [roses(1410, 58), roses(1718, 52), roses(2416, 60), roses(3200, 58), roses(4612, 58), roses(5780, 72)],
    enemies: [
      ...[470, 900, 1330, 2330, 3080, 4250, 5650, 6150].map(mole),
      squirrel(760, ground, 640, 860, 2.2),
      opossum(1180, ground, 1030, 1290, 1.1),
      squirrel(2000, shedRoof, 1920, 2170, 1.8, 1),
      raccoon(2150, ground, 1960, 2290, 1.5),
      skunk(2860, ground, 2640, 3000, 1.1),
      raccoon(3560, ground, 3440, 3690, 1.6),
      squirrel(4060, ground, 3880, 4180, 2.6),
      opossum(4860, ground, 4700, 4960, 1.3),
      skunk(5360, ground, 5160, 5500, 1.2),
    ],
    bones: [
      { x: 700, y: ground - 120, r: 11 },
      { x: 1100, y: ground - 165, r: 11 },
      { x: 1575, y: ground - 122, r: 11 },
      { x: 2045, y: shedRoof - 52, r: 11 },
      { x: 2870, y: ground - 262, r: 11 },
      { x: 3490, y: ground - 110, r: 11 },
      { x: 4035, y: ground - 116, r: 11 },
      { x: 4815, y: ground - 206, r: 11 },
      { x: 5360, y: ground - 242, r: 11 },
      { x: 5938, y: ground - 130, r: 11 },
    ],
    hearts: [
      { x: 2133, y: shedRoof - 40, w: 24, h: 24 },
      { x: 4468, y: ground - 190, w: 24, h: 24 },
    ],
    capes: [],
    sirens: [{ x: YARD_SIREN_X, y: 190, w: 38, h: ground - 190, countdownStart: null, soundingUntil: 0, disabled: false }],
    toys: [{ x: 2700, y: ground - 242, w: 22, h: 22, taken: false }],
    lavaPools: [],
    finishFlag: { x: 6500, y: ground - 110, w: 16, h: 110 },
    boss: null,
  };
}

LEVELS[16] = buildYardLevel();

// ---- Level 18: the State Fair ----
// A lost piglet needs to get across the creek to its mama, but the footbridge is out. It tags along through the
// Ferris wheel and the roller coaster until Henry eats three hot dogs at the World's Longest Dog exhibit and
// stretches over the creek himself. The previous Level 18 is kept in saved-levels/level-18-classic.js.
const FAIR_WIDTH = 7900;
const FAIR_GROUND = 500;
const FAIR_CREEK = { x: 6150, w: 620 }; // a running super jump plus a double jump covers about 550
const FAIR_WHEEL = { x: 2330, y: 180, r: 250, hang: 46, carts: 8, cartW: 140, spin: (Math.PI * 2) / 1500 };
const FAIR_WHEEL_RIDERS = { 1: "raccoon", 4: "goose", 6: "raccoon" }; // carts that come with an enemy
const FAIR_STAGE = { x: 5120, w: 440, h: 68 };
const FAIR_HOT_DOGS = [5210, 5340, 5470];
const FAIR_LONG_TICKS = 16 * 60; // each hot dog starts the clock again
const FAIR_LONG_STEP = 0.55; // how much of his normal length each hot dog adds: three make him 2.65 times as long
const FAIR_PIG_X = 590;
const FAIR_MAMA_X = 6910;
// Rail heights the coaster passes through, all with a level tangent. The loop sits on the first dip.
const FAIR_RAIL = [[2960, 424], [3060, 424], [3420, 40], [3700, 440], [4060, 240], [4240, 440], [4420, 320], [4580, 424], [4740, 424]];
const FAIR_LOOP = { after: 3, r: 115, drift: 60 };
const FAIR_RAIL_START = 40; // where the empty cart waits
const FAIR_RAIL_END = 90; // how far before the end of the rail it stops
const FAIR_TRACK = buildFairTrack();
// Things Henry can stand on: [look, x, width, height of the top above the ground].
const FAIR_FURNITURE = [
  ["tickets", 700, 150, 124],
  ["ringtoss", 990, 250, 150],
  ["popcorn", 1380, 130, 104],
  ["cotton", 1630, 170, 146],
  ["hay", 1880, 110, 52],
  ["station", 2890, 200, 70],
  ["station", 4610, 180, 70],
  ["lemonade", 4860, 150, 124],
  ["stage", FAIR_STAGE.x, FAIR_STAGE.w, FAIR_STAGE.h],
  ["hay", 7370, 110, 52],
  ["haystack", 7480, 120, 104],
];

// The rail as a list of points with the distance travelled at each.
function buildFairTrack() {
  const points = [];
  const add = (x, y) => {
    const last = points[points.length - 1];
    const s = last ? last.s + Math.hypot(x - last.x, y - last.y) : 0;
    if (!last || s > last.s) points.push({ x, y, s });
  };
  let shift = 0;
  FAIR_RAIL.forEach(([x, y], i) => {
    const next = FAIR_RAIL[i + 1];
    add(x + shift, y);
    if (i === FAIR_LOOP.after) {
      for (let k = 1; k <= 72; k++) {
        const a = (k / 72) * Math.PI * 2;
        add(x + Math.sin(a) * FAIR_LOOP.r + (FAIR_LOOP.drift * k) / 72, y - FAIR_LOOP.r * (1 - Math.cos(a)));
      }
      shift = FAIR_LOOP.drift;
    }
    if (!next) return;
    for (let k = 1; k < 40; k++) {
      const t = k / 40;
      add(x + shift + (next[0] - x) * t, y + (next[1] - y) * (0.5 - Math.cos(t * Math.PI) / 2));
    }
  });
  return { points, length: points[points.length - 1].s };
}

function fairTrackAt(s) {
  const { points } = FAIR_TRACK;
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].s <= s) lo = mid;
    else hi = mid;
  }
  const a = points[lo];
  const b = points[hi];
  const t = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s)));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) };
}

// Floor of a Ferris wheel cart, to an eighth of a pixel.
function fairCartSpot(index, turn) {
  const { x, y, r, hang, carts, cartW } = FAIR_WHEEL;
  const a = turn + (index / carts) * Math.PI * 2;
  const round = (v) => Math.round(v * 8) / 8;
  return { x: round(x + Math.cos(a) * r - cartW / 2), y: round(y + Math.sin(a) * r + hang) };
}

function buildFairLevel() {
  const ground = FAIR_GROUND;
  const critter = (kind, w, h) => (x, floor, minX, maxX, speed, dir = -1) => ({ kind, x, y: floor - h, w, h, dir, minX, maxX, speed });
  const goose = critter("goose", 48, 46);
  const goat = critter("goat", 58, 46);
  const raccoon = critter("raccoon", 58, 42);
  const fork = (x, w) => ({ x, y: ground - 26, w, h: 26 });
  const wheel = FAIR_WHEEL;
  const creekEnd = FAIR_CREEK.x + FAIR_CREEK.w;
  const carts = Array.from({ length: wheel.carts }, (_, cart) => ({ look: "cart", cart, ...fairCartSpot(cart, 0), w: wheel.cartW, h: 12, oneWay: true }));
  return {
    id: 18,
    name: "Level 18",
    stateFair: true,
    worldWidth: FAIR_WIDTH,
    totalBones: 12,
    platforms: [
      { x: 0, y: ground, w: FAIR_CREEK.x, h: 40 },
      { x: creekEnd, y: ground, w: FAIR_WIDTH - creekEnd, h: 40 },
      { look: "footbridge", x: FAIR_CREEK.x - 10, y: ground, w: FAIR_CREEK.w + 20, h: 14, oneWay: true, active: false },
      ...FAIR_FURNITURE.map(([look, x, w, h]) => ({ look, x, y: ground - h, w, h: 14, oneWay: true })),
      ...carts,
    ],
    spikes: [fork(1290, 56), fork(1545, 52), fork(3200, 56), fork(3930, 56), fork(4330, 56)],
    enemies: [
      goose(1150, ground, 900, 1260, 1.7),
      raccoon(1160, ground - 150, 995, 1235, 1.5),
      goat(1780, ground, 1630, 1860, 1.5),
      goat(3700, ground, 3300, 3860, 1.7),
      goose(4200, ground, 4020, 4300, 1.9),
      goose(5820, ground, 5640, 5870, 1.6),
      ...Object.entries(FAIR_WHEEL_RIDERS).map(([index, kind]) => {
        const cart = carts[index];
        const [w, h] = kind === "goose" ? [48, 46] : [58, 42];
        return { kind, cart: cart.cart, seat: 20, x: cart.x + 20, y: cart.y - h, w, h, dir: 1, minX: cart.x, maxX: cart.x + cart.w, speed: 0.7 };
      }),
    ],
    bones: [
      { x: 775, y: ground - 170, r: 11 },
      { x: 1115, y: ground - 205, r: 11 },
      { x: 1715, y: ground - 196, r: 11 },
      // Around the wheel, at the height of someone sitting in a cart
      { x: wheel.x - wheel.r, y: wheel.y + wheel.hang - 22, r: 11 },
      { x: wheel.x, y: wheel.y - wheel.r + wheel.hang - 22, r: 11 },
      { x: wheel.x + wheel.r, y: wheel.y + wheel.hang - 22, r: 11 },
      // Along the coaster, at the height of the front seat
      { x: 3420, y: 8, r: 11 },
      { x: 3730, y: 242, r: 11 },
      { x: 4120, y: 208, r: 11 },
      { x: 4935, y: ground - 172, r: 11 },
      { x: 5990, y: ground - 24, r: 11 },
      { x: 7540, y: ground - 156, r: 11 },
    ],
    hearts: [
      { x: 1923, y: ground - 92, w: 24, h: 24 },
      { x: 4683, y: ground - 150, w: 24, h: 24 },
    ],
    capes: [],
    sirens: [],
    toys: [],
    lavaPools: [],
    finishFlag: { x: 7760, y: ground - 110, w: 16, h: 110 },
    boss: null,
  };
}

LEVELS[17] = buildFairLevel();

// ---- Level 20: the mailman (one-screen boss fight in front of a bay window) ----
// Jump and bark to knock him down so his mail spills, throw letters at him until the window breaks, then rip his shorts.
// The previous Level 20 (Corgi Overlord) is kept in saved-levels/level-20-corgi-overlord.js.
const MAIL_BARKS_NEEDED = 3; // or one super bark; either way Henry has to be in the air
const MAIL_RETURNS_NEEDED = 5;
const MAIL_RIPS_NEEDED = 5;
const MAIL_MAX_HELD = 3;
const MAIL_OUTSIDE_Y = 372; // his feet while he is behind the window
const MAIL_INSIDE_Y = 466; // his feet once the window is gone
const MAIL_LETTER_GRAVITY = 0.12;
const MAIL_BREAK_TICKS = 90;
const MAIL_GRAB_TICKS = 34;
const MAIL_STUN_TICKS = 70;
const MAIL_DOWN_TICKS = 330; // how long he sits dazed after being knocked down
const MAIL_SPILL_COUNT = 7;
const MAIL_SPILL_REST_TICKS = 420; // spilled mail stays on the floor this long
const MAIL_TRUCK_X = 800;
const MAIL_PANIC_TICKS = 100; // after a rip he runs with his arms up and can't be grabbed
// Side windows are a quarter-screen section each, the middle one is half. x ranges of the openings:
const MAIL_WINDOWS = [
  { left: 30, right: 214 },
  { left: 264, right: 696 },
  { left: 746, right: 930 },
];
Object.assign(LEVELS[19], {
  mailman: true,
  worldWidth: 960,
  totalBones: 0,
  platforms: [
    { x: 0, y: 500, w: 960, h: 40 },
    { x: 408, y: 432, w: 144, h: 16, oneWay: true }, // armchair seat
  ],
  spikes: [],
  lavaPools: [],
  enemies: [],
  bones: [],
  hearts: [],
  capes: [],
  sirens: [],
  toys: [],
  finishFlag: { x: -500, y: 360, w: 16, h: 140 }, // no flag here: beating him clears the level
  startPos: { x: 200, y: 464 },
  boss: { name: "The Mailman", x: -200, y: 0, w: 92, h: 226, dir: 1, maxHealth: MAIL_RETURNS_NEEDED + MAIL_RIPS_NEEDED },
});

function createMailFight() {
  return {
    phase: "stroll", // stroll -> down -> window -> break -> shorts -> flee -> truck
    phaseTicks: 0,
    x: -110,
    y: MAIL_OUTSIDE_Y,
    dir: 1,
    speed: 0,
    walk: 0,
    wait: 0,
    barkHits: 0,
    fall: 0,
    scale: 1,
    truck: { x: MAIL_TRUCK_X, vx: 0 },
    turnIn: 160,
    returned: 0,
    rips: 0,
    held: 0,
    caughtOnce: false,
    letters: [],
    thrown: [],
    bits: [],
    throwIn: 50,
    windup: 0,
    stun: 0,
    grab: 0,
    grabFacing: 1,
    grabReady: true,
    panic: 0,
    line: "",
    lineTicks: 0,
  };
}

const UG_CLIMB_REACH = 150; // how far above his head Henry can hop up to a dirt ceiling

// The dirt cell Henry can dig upward into, if one is within reach above his head.
function getUndergroundCeiling(level, reach) {
  const dog = state.dog;
  const cx = dog.x + dog.w / 2;
  let best = null;
  for (const p of level.platforms) {
    if (!isPlatformSolid(p) || dog.x + dog.w <= p.x + 8 || dog.x >= p.x + p.w - 8) continue;
    const gap = dog.y - (p.y + p.h);
    if (gap < -2 || gap > reach) continue;
    const dist = Math.abs(p.x + p.w / 2 - cx);
    if (!best || gap < best.gap || (gap === best.gap && dist < best.dist)) best = { p, gap, dist };
  }
  return best?.p.diggable ? best.p : null;
}

// Henry hangs on to the dirt above and lines up with the hole he is making.
function clingToCeiling(platform) {
  const dog = state.dog;
  const slotX = Math.max(platform.x + 1, Math.min(platform.x + platform.w - dog.w - 1, dog.x));
  dog.x += Math.max(-6, Math.min(6, slotX - dog.x));
  dog.vx = 0;
  dog.y = platform.y + platform.h;
  dog.vy = -GRAVITY; // cancels this frame's gravity
  state.superJumpFloatUntil = 0;
}

// Underground dig targets: in the air, Down digs the cell touching Henry's head. Otherwise holding Left/Right
// while Down digs that side, and Down alone digs the cell under him.
function getUndergroundDigTarget(level) {
  const dog = state.dog;
  const cx = dog.x + dog.w / 2;
  const overlapsX = (p) => dog.x + dog.w > p.x + 8 && dog.x < p.x + p.w - 8;
  const overlapsY = (p) => dog.y + dog.h > p.y + 8 && dog.y < p.y + p.h - 8;
  const wallRight = (p) => dog.x + dog.w >= p.x - 10 && dog.x + dog.w <= p.x + 16 && overlapsY(p);
  const wallLeft = (p) => dog.x <= p.x + p.w + 10 && dog.x >= p.x + p.w - 16 && overlapsY(p);
  if (!dog.onGround) {
    const p = getUndergroundCeiling(level, 4);
    if (p) return { platform: p, contact: "bottom" };
  }
  const diggable = level.platforms.filter((p) => p.diggable && !p.dugOut);
  if (state.keys.right) {
    const p = diggable.find(wallRight);
    if (p) return { platform: p, contact: "right" };
  }
  if (state.keys.left) {
    const p = diggable.find(wallLeft);
    if (p) return { platform: p, contact: "left" };
  }
  if (dog.onGround && !state.keys.jump) {
    let best = null;
    let bestDist = Infinity;
    for (const p of diggable) {
      if (Math.abs(dog.y + dog.h - p.y) > 8 || !overlapsX(p)) continue;
      const d = Math.abs(p.x + p.w / 2 - cx);
      if (d < bestDist) {
        best = p;
        bestDist = d;
      }
    }
    if (best) return { platform: best, contact: "top" };
  }
  return null;
}

// A heart stuck in a dirt cell can't be picked up until that cell is dug out.
function isHeartTrapped(level, heart) {
  return heart.block != null && !level.platforms[heart.block].dugOut;
}

// Walks an enemy along the ground: it turns at walls and ledges, and drops if the dirt under it is dug away.
function walkEnemyOnTerrain(level, e) {
  const solidAt = (x, y) =>
    level.platforms.find((p) => isPlatformSolid(p) && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
  const feet = e.y + e.h;
  const ground = solidAt(e.x + e.w / 2, feet + e.vy + 1);
  if (!ground) {
    e.vy = Math.min(12, e.vy + GRAVITY);
    e.y += e.vy;
    return;
  }
  e.y = ground.y - e.h;
  e.vy = 0;
  const nextX = e.x + e.speed * e.dir;
  const lead = e.dir > 0 ? nextX + e.w : nextX;
  const blocked = lead < e.minX || lead > e.maxX || solidAt(lead, e.y + e.h / 2) || !solidAt(lead, e.y + e.h + 1);
  if (blocked) e.dir *= -1;
  else e.x = nextX;
}

function pawPowerActive() {
  return Date.now() < state.pawUntil;
}

function spawnPawDirtSpray(count, nearDog = false) {
  const dog = state.dog;
  for (let i = 0; i < count; i++) {
    const x = nearDog
      ? dog.x + dog.w / 2 + (Math.random() - 0.5) * 160
      : state.cameraX - 80 + Math.random() * (canvas.width + 160);
    const y = nearDog ? dog.y + Math.random() * 40 : state.cameraY + Math.random() * canvas.height;
    state.dirtBursts.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 7,
      vy: -1.5 - Math.random() * 4,
      r: 2.5 + Math.random() * 4,
      bornAt: Date.now(),
      life: 900 + Math.random() * 600,
      color: i % 3 === 0 ? "#7f5632" : i % 2 === 0 ? "#9e7245" : "#5f3e24",
    });
  }
}

function drawUndergroundBackdrop(cam) {
  const w = canvas.width;
  const h = canvas.height;
  const cave = ctx.createLinearGradient(0, 0, 0, h);
  cave.addColorStop(0, "#2b1a10");
  cave.addColorStop(1, "#120a06");
  ctx.fillStyle = cave;
  ctx.fillRect(0, 0, w, h);
  // Pebbles and flecks drift slowly for depth.
  for (let i = 0; i < 70; i++) {
    const px = (((i * 97 - cam * 0.25) % (w + 40)) + w + 40) % (w + 40) - 20;
    const py = ((i * 53 - state.cameraY * 0.3) % h + h) % h;
    ctx.fillStyle = i % 3 === 0 ? "rgba(255, 230, 180, 0.12)" : "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.arc(px, py, 2 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
  // Open sky above the surface only, so caves and dug tunnels stay dark.
  const skyBottom = UG_CELL + 8 - state.cameraY;
  if (skyBottom > 0) {
    const sky = ctx.createLinearGradient(0, skyBottom - UG_CELL, 0, skyBottom);
    sky.addColorStop(0, "#7fd0ff");
    sky.addColorStop(1, "#d8f4ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, skyBottom);
  }
}

function drawPawAura(dog) {
  if (!pawPowerActive()) return;
  const now = Date.now();
  const cx = dog.x + dog.w / 2;
  const cy = dog.y + dog.h / 2;
  const radius = 62 + Math.sin(now * 0.014) * 10;
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius);
  g.addColorStop(0, "rgba(255, 236, 150, 0.7)");
  g.addColorStop(0.6, "rgba(255, 150, 60, 0.35)");
  g.addColorStop(1, "rgba(255, 90, 30, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGiantPaw(pw, now) {
  const cx = pw.x + pw.w / 2;
  const cy = pw.y + pw.h / 2 + Math.sin(now * 0.006) * 3;
  ctx.save();
  ctx.shadowColor = "#ffd34d";
  ctx.shadowBlur = 18 + Math.sin(now * 0.008) * 6;
  ctx.fillStyle = "#f2d2a8";
  ctx.strokeStyle = "#7a4b2a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 22, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const [dx, dy, rx, ry] of [[-20, -10, 8, 10], [-7, -18, 8, 11], [7, -18, 8, 11], [20, -10, 8, 10]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}


const mobileControlState = {
  enabled: false,
  immersive: false,
  landscape: false,
  activeTouches: new Map(),
  movementTouchId: null,
  movementSide: null,
  jumpReleaseTimeout: null,
  lastCenterTapAt: 0,
  centerTapTimeout: null,
  centerHoldTimeout: null,
  centerHoldTouchId: null,
};

const state = {
  mode: "start",
  introGateOpen: false, // waiting on "press any key" before the start screen
  currentLevelIndex: 0,
  cameraX: 0,
  bonesCollected: 0,
  totalBones: LEVELS[0].totalBones,
  lives: MAX_LIVES,
  debugInvincible: false,
  rainbowInvincible: false, // also kills on touch and stands on the bottom of the screen
  outlineOnly: false,
  invincibilityNoticeUntil: 0,
  cheatNotice: "",
  levelRespawnsLeft: LEVEL_RESPAWNS,
  invulnerableUntil: 0,
  hitControlLockUntil: 0,
  capeUntil: 0,
  pawUntil: 0,
  pawLastBarkAt: 0,
  cameraY: 0,
  levelTitleUntil: 0,
  celebrateUntil: 0,
  pendingNextLevel: null,
  celebrationBurstAt: 0,
  finishLanding: false,
  finishLandingUntil: 0,
  cheatBuffer: "",
  levelSelectOpen: false,
  keys: { left: false, right: false, jump: false, down: false },
  jumpHeld: false,
  jumpHoldStartedAt: 0,
  jumpPressedThisFrame: false,
  jumpBufferedUntil: 0,
  superJumpUsed: false,
  airJumpsUsed: 0, // count of mid-air jumps used (max 1)
  lastJumpTapAt: 0,
  lastAirJumpConsumedAt: 0,
  lastGroundedAt: 0,
  superJumpFloatUntil: 0,
  idleWagUntil: 0,
  idleNextWagAt: 0,
  barkWagUntil: 0,
  sneezeUntil: 0,
  sneezeNextAt: Date.now() + 5000,
  smokeSneezeRemaining: 0,
  smokeSneezeNextAt: 0,
  smokeSneezeBurstUntil: 0,
  backflipUntil: 0,
  backflipNextAt: Date.now() + 6000,
  danceUntil: 0,
  danceNextAt: Date.now() + 6000,
  startScreenAt: 0,
  gatePanAt: 0, // when the view began panning down from the "press any key" screen
  digUntil: 0,
  digNextAt: Date.now() + 7000,
  pauseMenu: "main",
  pauseOptionIndex: 0,
  combat: { barkCooldownUntil: 0, barkWaves: [], barkFlashUntil: 0 },
  bossProjectiles: [],
  freezeUntil: 0,
  shakeUntil: 0,
  shakeIntensity: 0,
  barkBlast: null,
  deathAt: 0,
  sirenSlowUntil: 0,
  sirenOverlayUntil: 0,
  toyHeld: false,
  toyProjectile: null,
  dirtBursts: [],
  swimBubbles: [],
  swimRightHeld: false,
  swimBoostAt: 0,
  swimHeld: { left: false, right: false },
  swimLastStrokeAt: 0,
  swimThrustUntil: 0,
  swimThrustDir: 0,
  headBump: null,
  jumpFreshAt: 0,
  trampolineRide: null,
  trampolineLateUntil: 0,
  tunnelBurstDone: false,
  tunnelDigTarget: null,
  diggingUp: false,
  tunnelDigLastAt: 0,
  tunnelDigBoostUntil: 0,
  dog: {
    x: START_X,
    y: START_Y,
    w: 74,
    h: 36,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: 1,
  },
};

function getLevel() {
  return LEVELS[state.currentLevelIndex];
}

function defeatEnemy(enemy, horizontalPush = 0) {
  if (dodgesDefeat(enemy)) return;
  enemy.dying = true;
  enemy.vy = -2.2;
  enemy.vx = horizontalPush;
  if (enemy.kind === "seal" && enemy.sealGate != null && levelRuntime.circusSealGates) {
    const sg = levelRuntime.circusSealGates[enemy.sealGate];
    if (sg && !sg.complete) {
      sg.droppedBalls.push({
        x: enemy.x + enemy.w / 2,
        y: levelRuntime.platforms[0].y - CIRCUS_BALL_R,
        picked: false,
        color: sg.droppedBalls.length,
        vx: 0,
        vy: 0,
        armedAt: 0,
      });
      statusEl.textContent = `${levelRuntime.name}: Seal defeated! Pick up the ball`;
    }
  }
}

function barkReady() {
  return Date.now() >= state.combat.barkCooldownUntil;
}

// Works like the double jump: the first left or right press is a normal paddle, and each
// further press while he is still swimming fires a jetpack thrust that builds up speed.
function updateSwimming(dog, now) {
  for (const side of ["left", "right"]) {
    const pressed = state.keys[side] && !state.swimHeld[side];
    state.swimHeld[side] = state.keys[side];
    if (pressed && now - state.swimLastStrokeAt < SWIM_CHAIN_MS) startSwimThrust(dog, side === "left" ? -1 : 1, now);
  }
  if (state.keys.left || state.keys.right) state.swimLastStrokeAt = now;

  const dir = state.swimThrustDir;
  if (dir && now < state.swimThrustUntil) {
    dog.vx = Math.max(-SWIM_THRUST_SPEED, Math.min(SWIM_THRUST_SPEED, dog.vx + dir * SWIM_THRUST_ACCEL));
    dog.facing = dir;
    spawnSwimJet(dog, dir, 2, now);
    return;
  }

  const gliding = dir !== 0 && dog.vx * dir > WATER_MAX_VX;
  if (!gliding) state.swimThrustDir = 0;
  dog.vx *= gliding ? SWIM_GLIDE_DRAG : WATER_DRAG;
  if (Math.abs(dog.vx) < 0.08) dog.vx = 0;
  if (state.keys.left) {
    if (!(gliding && dir < 0)) dog.vx = Math.max(-WATER_MAX_VX, dog.vx - WATER_THRUST);
    dog.facing = -1;
  }
  if (state.keys.right) {
    if (!(gliding && dir > 0)) dog.vx = Math.min(WATER_MAX_VX, dog.vx + WATER_THRUST);
    dog.facing = 1;
  }
}

function startSwimThrust(dog, dir, now) {
  state.swimThrustDir = dir;
  state.swimThrustUntil = now + SWIM_THRUST_MS;
  if (dog.vx * dir < 0) dog.vx = 0;
  spawnSwimJet(dog, dir, 8, now);
  const volume = sfxVolume(0.08);
  if (volume > 0) tone(180, 360, "sine", volume, 640);
}

function spawnSwimJet(dog, dir, count, now) {
  const tailX = dir > 0 ? dog.x : dog.x + dog.w;
  for (let i = 0; i < count; i++) {
    state.swimBubbles.push({
      x: tailX + dir * Math.random() * 10,
      y: dog.y + dog.h * (0.3 + Math.random() * 0.45),
      vx: -dir * (2 + Math.random() * 4),
      vy: (Math.random() - 0.5) * 1.4,
      r: 2 + Math.random() * 5,
      bornAt: now,
      life: 350 + Math.random() * 450,
    });
  }
}

// The water level is closed at the top and bottom: he bumps his head on the rock and rests on the seabed.
function keepInsideWater(level, dog, now) {
  if (!level.water) return;
  if (dog.y < WATER_CEILING_Y) {
    dog.y = WATER_CEILING_Y;
    if (dog.vy < -1.5) {
      state.headBump = { x: dog.x + (dog.facing > 0 ? dog.w - 10 : 10), at: now };
      const volume = sfxVolume(0.14);
      if (volume > 0) tone(170, 130, "triangle", volume, 70);
    }
    // Each bounce is half the last, so holding up settles him against the rock.
    dog.vy = Math.max(0, -dog.vy * 0.5);
  }
  if (dog.y + dog.h >= WATER_FLOOR_Y) {
    dog.y = WATER_FLOOR_Y - dog.h;
    dog.vy = Math.min(0, dog.vy);
    dog.onGround = true;
    state.lastGroundedAt = now;
  }
}

function drawWaterBorders() {
  const left = state.cameraX - 40;
  const right = state.cameraX + canvas.width + 40;
  const step = 40;
  const first = Math.floor(left / step) * step;
  ctx.save();

  // Rock ceiling with a lumpy lower edge
  ctx.beginPath();
  ctx.moveTo(first, -40);
  for (let x = first; x <= right + step; x += step) {
    ctx.quadraticCurveTo(x + step / 2, WATER_CEILING_Y + 5 + 5 * Math.sin(x * 0.7), x + step, WATER_CEILING_Y - 4);
  }
  ctx.lineTo(right + step * 2, -40);
  ctx.closePath();
  ctx.fillStyle = "#24424a";
  ctx.fill();
  ctx.strokeStyle = "#466a74";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Sandy seabed
  ctx.fillStyle = "#b89a63";
  ctx.fillRect(left, WATER_FLOOR_Y, right - left, canvas.height - WATER_FLOOR_Y + 40);
  ctx.fillStyle = "#d9bf86";
  ctx.fillRect(left, WATER_FLOOR_Y, right - left, 4);
  ctx.fillStyle = "rgba(92, 70, 36, 0.45)";
  for (let x = first; x <= right; x += step) {
    ctx.beginPath();
    ctx.ellipse(x + 14 * Math.sin(x), WATER_FLOOR_Y + 10, 5, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeadBump(now) {
  const bump = state.headBump;
  if (!bump) return;
  const t = (now - bump.at) / HEAD_BUMP_MS;
  if (t >= 1) {
    state.headBump = null;
    return;
  }
  ctx.save();
  ctx.globalAlpha = 1 - t * t;
  for (const side of [-1, 1]) {
    drawMailStar(bump.x + side * (28 + 20 * t), WATER_CEILING_Y + 8 + 10 * t, 8);
    drawMailStar(bump.x + side * (24 + 12 * t), WATER_CEILING_Y + 26 + 24 * t, 6);
  }
  ctx.restore();
}

function updateSwimBubbles(now) {
  state.swimBubbles = state.swimBubbles.filter((bubble) => {
    bubble.x += bubble.vx;
    bubble.y += bubble.vy;
    bubble.vx *= 0.95;
    bubble.vy -= 0.05;
    return now - bubble.bornAt < bubble.life;
  });
}

function drawSwimBubbles(now) {
  ctx.save();
  ctx.lineWidth = 1.6;
  for (const bubble of state.swimBubbles) {
    ctx.globalAlpha = Math.max(0, 1 - (now - bubble.bornAt) / bubble.life);
    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(190, 238, 255, 0.35)";
    ctx.fill();
    ctx.strokeStyle = "rgba(235, 251, 255, 0.95)";
    ctx.stroke();
  }
  ctx.restore();
}

function spawnTunnelDirtBurst(entrance) {
  const burstX = entrance.x + entrance.w / 2;
  const burstY = entrance.burstY ?? entrance.y;
  for (let i = 0; i < 28; i++) {
    const angle = -Math.PI + Math.random() * Math.PI;
    const speed = 2 + Math.random() * 5.5;
    state.dirtBursts.push({
      x: burstX + (Math.random() - 0.5) * entrance.w * 0.7,
      y: burstY + Math.random() * 16,
      vx: Math.cos(angle) * speed * 0.8,
      vy: Math.sin(angle) * speed - 1.8,
      r: 4 + Math.random() * 6,
      bornAt: Date.now(),
      life: 700 + Math.random() * 260,
      color: i % 3 === 0 ? "#7f5632" : i % 2 === 0 ? "#9e7245" : "#5f3e24",
    });
  }
  state.digUntil = Date.now() + 850;
}

function spawnDigDirtBurst(platform, contact = "side", options = {}) {
  const { finish = false, boosted = false } = options;
  const count = finish ? 26 : boosted ? 12 : 7;
  const originX =
    contact === "top"
      ? platform.x + platform.w * (0.3 + Math.random() * 0.4)
      : contact === "left"
        ? platform.x + 6
        : contact === "right"
          ? platform.x + platform.w - 6
          : platform.x + platform.w / 2;
  const originY =
    contact === "top"
      ? platform.y + 4
      : contact === "bottom"
        ? platform.y + platform.h + 4
      : platform.y + platform.h * (0.28 + Math.random() * 0.44);

  for (let i = 0; i < count; i++) {
    const horizontal = contact === "left" ? -1 : contact === "right" ? 1 : (Math.random() - 0.5) * 1.8;
    const speed = finish ? 3.4 + Math.random() * 5.4 : 1.4 + Math.random() * (boosted ? 4.2 : 2.3);
    state.dirtBursts.push({
      x: originX + (Math.random() - 0.5) * Math.max(16, platform.w * 0.14),
      y: originY + (Math.random() - 0.5) * Math.max(12, platform.h * 0.12),
      vx: horizontal * speed + (contact === "top" ? (Math.random() - 0.5) * 2.3 : 0),
      vy: finish ? -2.6 - Math.random() * 2.2 : -0.9 - Math.random() * 1.6,
      r: finish ? 4 + Math.random() * 5.5 : 2.8 + Math.random() * 3.2,
      bornAt: Date.now(),
      life: finish ? 780 + Math.random() * 280 : 420 + Math.random() * 220,
      color: i % 3 === 0 ? "#7f5632" : i % 2 === 0 ? "#9e7245" : "#5f3e24",
    });
  }
}

function getTunnelDigTarget(level = levelRuntime) {
  if (!level?.tunnel) return null;
  if (level.underground) return getUndergroundDigTarget(level);
  const dog = state.dog;
  for (const p of level.platforms) {
    if (!p.diggable || p.dugOut) continue;

    const fromTop =
      dog.onGround &&
      dog.x + dog.w > p.x + 8 &&
      dog.x < p.x + p.w - 8 &&
      Math.abs(dog.y + dog.h - p.y) <= 8;

    const verticalOverlap = dog.y + dog.h > p.y + 8 && dog.y < p.y + p.h - 8;
    const touchingLeft = dog.facing > 0 && dog.x + dog.w >= p.x - 10 && dog.x + dog.w <= p.x + 16 && verticalOverlap;
    const touchingRight = dog.facing < 0 && dog.x <= p.x + p.w + 10 && dog.x >= p.x + p.w - 16 && verticalOverlap;

    if (fromTop) return { platform: p, contact: "top" };
    if (touchingLeft) return { platform: p, contact: "left" };
    if (touchingRight) return { platform: p, contact: "right" };
  }
  return null;
}

function triggerTunnelDigBoost() {
  if (state.mode !== "playing" || !state.keys.down || !levelRuntime?.tunnel) return false;
  const digTarget = getTunnelDigTarget(levelRuntime);
  if (!digTarget) return false;
  state.tunnelDigBoostUntil = Date.now() + TUNNEL_DIG_BOOST_MS;
  state.digUntil = Date.now() + 240;
  state.barkWagUntil = Date.now() + 220;
  playBarkSound(false);
  spawnDigDirtBurst(digTarget.platform, digTarget.contact, { boosted: true });
  return true;
}

function updateTunnelDigging(level, now) {
  if (!level?.tunnel) return;

  if (!state.keys.down) {
    state.diggingUp = false;
    state.tunnelDigTarget = null;
    state.tunnelDigLastAt = 0;
    return;
  }

  // Holding Down and Jump keeps hopping up to the next bit of dirt ceiling.
  if (level.underground && state.keys.jump && state.dog.onGround && getUndergroundCeiling(level, UG_CLIMB_REACH)) {
    state.dog.vy = JUMP_VELOCITY;
    state.dog.onGround = false;
  }

  const digTarget = getTunnelDigTarget(level);
  state.diggingUp = digTarget?.contact === "bottom";
  if (!digTarget) {
    state.tunnelDigTarget = null;
    state.tunnelDigLastAt = 0;
    return;
  }

  const { platform, contact } = digTarget;
  if (contact === "bottom") clingToCeiling(platform);
  const boosted = now < state.tunnelDigBoostUntil;
  const elapsed = state.tunnelDigTarget === platform ? Math.max(0, now - (state.tunnelDigLastAt || now)) : 0;
  const digMs = pawPowerActive() ? PAW_DIG_MS : boosted ? TUNNEL_DIG_FAST_MS : TUNNEL_DIG_SLOW_MS;
  platform.digProgress = Math.min(1, (platform.digProgress || 0) + elapsed / digMs);
  state.tunnelDigTarget = platform;
  state.tunnelDigLastAt = now;
  state.digUntil = Math.max(state.digUntil, now + 120);

  if (!platform.lastDigParticleAt || now - platform.lastDigParticleAt >= (boosted ? TUNNEL_DIG_PARTICLE_MS * 0.45 : TUNNEL_DIG_PARTICLE_MS)) {
    spawnDigDirtBurst(platform, contact, { boosted });
    platform.lastDigParticleAt = now;
  }

  if (platform.digProgress >= 1 && !platform.dugOut) {
    platform.dugOut = true;
    platform.active = false;
    platform.digProgress = 1;
    spawnDigDirtBurst(platform, contact, { finish: true, boosted });
    state.digUntil = now + 520;
    state.tunnelDigBoostUntil = 0;
    state.tunnelDigTarget = null;
    state.tunnelDigLastAt = 0;
    if (contact === "bottom") {
      // Spring up through the new hole, high enough to climb out on top.
      state.dog.x = Math.max(platform.x + 1, Math.min(platform.x + platform.w - state.dog.w - 1, state.dog.x));
      state.dog.vy = JUMP_VELOCITY;
      state.superJumpUsed = true;
      state.airJumpsUsed = 0;
    }
    statusEl.textContent = `${level.name}: Tunnel opened!`;
  }
}

// Hearts can go past MAX_LIVES, so the total grows with them.
function heartsText() {
  return `${Math.max(0, state.lives)}/${Math.max(MAX_LIVES, state.lives)}`;
}

function renderLives() {
  if (!livesEl) return;
  const continues = Math.max(0, state.levelRespawnsLeft);
  const head = "🐶";
  if (livesIconsEl) livesIconsEl.textContent = head.repeat(continues);
  if (continuesLabelEl) continuesLabelEl.textContent = `Continues ${continues}/${LEVEL_RESPAWNS}`;
  livesEl.setAttribute("aria-label", `Continues ${continues} of ${LEVEL_RESPAWNS}`);
}

function runSummaryContinuesMeter() {
  const continuesLeft = Math.max(0, Math.min(LEVEL_RESPAWNS, state.levelRespawnsLeft || 0));
  const progress = LEVEL_RESPAWNS > 0 ? (continuesLeft / LEVEL_RESPAWNS) * 100 : 0;
  const remainingText = `${continuesLeft} of ${LEVEL_RESPAWNS} continues remaining`;
  if (continuesLeft <= 0) {
    return {
      progress,
      tone: "danger",
      state: "empty",
      label: `${remainingText}. No recovery tries remain for this level.`
    };
  }
  if (continuesLeft === LEVEL_RESPAWNS) {
    return {
      progress,
      tone: "ready",
      state: "full",
      label: `${remainingText}. All recovery tries are available.`
    };
  }
  return {
    progress,
    tone: continuesLeft === 1 ? "danger" : "warning",
    state: continuesLeft === 1 ? "critical" : "mid",
    label: `${remainingText}. ${continuesLeft === 1 ? "Final recovery try left." : "Recovery tries are running low."}`
  };
}

function runSummaryGoal(level = levelRuntime) {
  if (state.mode === "start" || state.mode === "title") {
    return {
      text: levelSelectGoalPreview(level).text,
      tone: level?.boss ? "boss" : level?.tunnel ? "warning" : "collect"
    };
  }
  if (state.mode === "paused") return { text: "Paused", tone: "paused" };
  if (state.mode === "celebrating") return { text: "Level clear", tone: "clear" };
  if (state.mode === "dead") {
    return state.levelRespawnsLeft > 0 ? { text: `Continue · ${state.levelRespawnsLeft}`, tone: "warning" } : { text: "No retry", tone: "danger" };
  }
  if (state.mode === "gameover") return { text: "Restart", tone: "danger" };
  if (state.mode === "won") return { text: "You win", tone: "clear" };

  const bonesLeft = Math.max(0, state.totalBones - state.bonesCollected);
  if (bonesLeft > 0) return { text: bonesLeft === 1 ? "1 bone" : `${bonesLeft} bones`, tone: "collect" };
  if (level?.boss && !level.boss.dead) return { text: "Beat boss", tone: "boss" };
  return { text: "Touch flag", tone: "ready" };
}

function runSummaryGoalMeter(level = levelRuntime) {
  if (state.mode === "start" || state.mode === "title") {
    return {
      progress: 100,
      state: "preview",
      label: `Goal preview: ${levelSelectGoalPreview(level).label.replace(/^Goal:\s*/, "")}.`
    };
  }
  if (state.mode === "paused") {
    return { progress: 100, state: "paused", label: "Goal progress is frozen while paused." };
  }
  if (state.mode === "dead" || state.mode === "gameover") {
    return { progress: 0, state: "reset", label: "Goal progress resets when the run restarts." };
  }
  if (state.mode === "celebrating" || state.mode === "won") {
    return { progress: 100, state: "clear", label: "Goal complete." };
  }

  const totalBones = Math.max(0, state.totalBones || 0);
  const bonesCollected = Math.max(0, Math.min(state.bonesCollected || 0, totalBones || state.bonesCollected || 0));
  const bonesProgress = totalBones > 0 ? (bonesCollected / totalBones) * 100 : 100;
  if (bonesCollected < totalBones) {
    return {
      progress: bonesProgress,
      state: "bones",
      label: `Collected ${bonesCollected} of ${totalBones} bones.`
    };
  }

  if (level?.boss && !level.boss.dead) {
    const maxHealth = Math.max(1, level.boss.maxHealth || 1);
    const health = Math.max(0, Math.min(level.boss.health || 0, maxHealth));
    return {
      progress: ((maxHealth - health) / maxHealth) * 100,
      state: "boss",
      label: `${level.boss.name} is down to ${health} of ${maxHealth} HP.`
    };
  }

  return {
    progress: 100,
    state: "ready",
    label: level?.boss ? "Boss defeated. Touch the flag to finish the stage." : "All bones collected. Touch the flag to finish the stage."
  };
}

function launchStatePowerPreview(level = levelRuntime) {
  if (level?.boss) {
    return {
      text: "Bark · Boss",
      tone: "boss",
      meterState: "preview-boss",
      label: `Power preview: super bark is ready, and ${level.boss.name} is waiting at the end of this stage.`
    };
  }
  if (level?.tunnel) {
    return {
      text: "Bark · Dig ↓",
      tone: "warning",
      meterState: "preview-dig",
      label: "Power preview: super bark is ready, and this tunnel stage uses hold down to dig."
    };
  }
  if (level?.water) {
    return {
      text: "Bark · Swim ↑",
      tone: "theme",
      meterState: "preview-swim",
      label: "Power preview: super bark is ready, and jump taps double as swim strokes in this water stage."
    };
  }
  if (level?.moon) {
    return {
      text: "Bark · Float ◔",
      tone: "theme",
      meterState: "preview-moon",
      label: "Power preview: super bark is ready, and this moon stage uses floatier jumps."
    };
  }
  if (level?.house) {
    return {
      text: "Bark · Zoomies",
      tone: "boost",
      meterState: "preview-ready",
      label: "Power preview: super bark is ready, and a bath followed by the towels gives Henry the zoomies."
    };
  }
  if (Array.isArray(level?.capes) && level.capes.length) {
    return {
      text: "Bark · Cape",
      tone: "boost",
      meterState: "preview-cape",
      label: "Power preview: super bark is ready, and a cape pickup appears in this stage."
    };
  }
  return {
    text: "Bark ready",
    tone: "ready",
    meterState: "preview-ready",
    label: "Power preview: super bark is ready for this stage."
  };
}

function runSummaryPower(level = levelRuntime) {
  if (state.mode === "start" || state.mode === "title") {
    const preview = launchStatePowerPreview(level);
    return { text: preview.text, tone: preview.tone };
  }
  if (state.mode === "paused") return { text: "Frozen", tone: "paused" };
  if (state.mode === "dead" || state.mode === "gameover") return { text: "Reset", tone: "warning" };
  if (state.mode === "won") return { text: "Champion ✨", tone: "clear" };

  const barkLeft = Math.max(0, state.combat.barkCooldownUntil - Date.now());
  const capeLeft = Math.max(0, state.capeUntil - Date.now());
  const parts = [];

  if (state.toyHeld) {
    parts.push("Toy ready");
  } else {
    parts.push(barkLeft > 0 ? `Bark ${Math.ceil(barkLeft / 1000)}s` : "Bark ready");
  }

  if (level?.tunnel) {
    parts.push("Dig ↓");
  } else if (level?.bath) {
    const { phase, ticks } = level.bath;
    parts.push(phase === "zoom" ? `Zoomies ${Math.ceil(ticks / 60)}s` : phase === "wet" ? "Soaking wet" : phase === "rolling" ? "Drying off" : "No zoomies");
  } else {
    parts.push(capeLeft > 0 ? `Cape ${Math.ceil(capeLeft / 1000)}s` : "Cape inactive");
  }

  let tone = "level";
  if (state.toyHeld || capeLeft > 0) tone = "boost";
  else if (barkLeft <= 0) tone = "ready";
  else tone = "warning";

  if (level?.boss && !level.boss.dead && !state.toyHeld && barkLeft <= 0) {
    return { text: `${parts.join(" · ")} · Boss`, tone: "boss" };
  }

  return { text: parts.join(" · "), tone };
}

function runSummaryPowerMeter(level = levelRuntime) {
  if (state.mode === "start" || state.mode === "title") {
    const preview = launchStatePowerPreview(level);
    return { progress: 100, state: preview.meterState, label: preview.label };
  }
  if (state.mode === "paused") {
    return { progress: 100, state: "paused", label: "Power timers are frozen while paused." };
  }
  if (state.mode === "dead" || state.mode === "gameover") {
    return { progress: 0, state: "reset", label: "Power state resets on restart." };
  }
  if (state.mode === "won") {
    return { progress: 100, state: "clear", label: "Victory reached." };
  }

  const barkLeft = Math.max(0, state.combat.barkCooldownUntil - Date.now());
  const capeLeft = Math.max(0, state.capeUntil - Date.now());
  const barkProgress = Math.max(0, Math.min(100, ((BARK_COOLDOWN_MS - barkLeft) / BARK_COOLDOWN_MS) * 100));
  const capeProgress = Math.max(0, Math.min(100, (capeLeft / CAPE_FLIGHT_MS) * 100));

  if (state.toyHeld) {
    return { progress: 100, state: "toy", label: "Toy toss is ready to throw." };
  }
  if (capeLeft > 0 && !level?.tunnel) {
    return {
      progress: capeProgress,
      state: "cape",
      label: `Cape flight remains active for ${Math.ceil(capeLeft / 1000)} more second${capeLeft > 1000 ? "s" : ""}.`
    };
  }
  if (barkLeft > 0) {
    return {
      progress: barkProgress,
      state: "recharge",
      label: `Super bark recharges in ${Math.ceil(barkLeft / 1000)} second${barkLeft > 1000 ? "s" : ""}.`
    };
  }
  return {
    progress: 100,
    state: level?.boss && !level.boss.dead ? "boss-ready" : "ready",
    label: level?.tunnel ? "Super bark is ready and dig stays available." : "Super bark is ready."
  };
}

function levelProgressPercent() {
  const current = Math.min(LEVELS.length, Math.max(1, (state.currentLevelIndex || 0) + 1));
  return Math.max(0, Math.min(100, (current / LEVELS.length) * 100));
}

function levelSelectGoalText(level) {
  if (!level) return "Goal: finish the run";
  if (level.mailman) return "Goal: knock down the mailman • return the letters • rip his shorts";
  const steps = [`${level.totalBones} bones`];
  if (level.tunnel) steps.push("dig dirt");
  if (level.dark) {
    const switchCount = Array.isArray(level.lightSwitches) ? level.lightSwitches.length : 1;
    steps.push(`${switchCount} light switch${switchCount === 1 ? "" : "es"}`);
  }
  if (moleCount(level)) steps.push(`${moleCount(level)} moles`);
  if (level.stateFair) steps.push("piglet home");
  if (level.sirens?.length || level.toys?.length) steps.push("toy toss");
  if (level.boss?.name) steps.push(level.boss.name);
  steps.push("flag");
  return `Goal: ${steps.join(" • ")}`;
}

function levelSelectGoalPreview(level) {
  if (!level) {
    return { text: "🏁 Finish", label: "Goal: finish the run" };
  }
  if (level.mailman) {
    return { text: "💥 Knock him down • ✉ Return letters • ✂ Rip shorts", label: "Goal: knock down the mailman • return the letters • rip his shorts" };
  }

  const steps = [{ icon: "🦴", text: String(level.totalBones || 0), label: `${level.totalBones || 0} bone${level.totalBones === 1 ? "" : "s"}` }];
  if (level.tunnel) {
    steps.push({ icon: "⬒", text: "Dig", label: "dig dirt" });
  }
  if (level.dark) {
    const switchCount = Array.isArray(level.lightSwitches) ? level.lightSwitches.length : 1;
    steps.push({ icon: "💡", text: "Switch", label: `${switchCount} light switch${switchCount === 1 ? "" : "es"}` });
  }
  if (moleCount(level)) steps.push({ icon: "🔨", text: `${moleCount(level)} moles`, label: `jump on ${moleCount(level)} moles` });
  if (level.stateFair) steps.push({ icon: "🐷", text: "Piglet home", label: "take the piglet home" });
  if (level.sirens?.length || level.toys?.length) {
    steps.push({ icon: "🧸", text: "Toy", label: "toy toss" });
  }
  if (level.boss?.name) {
    steps.push({ icon: "♛", text: level.boss.name, label: level.boss.name });
  }
  steps.push({ icon: "🏁", text: "Flag", label: "flag" });

  return {
    text: steps.map(({ icon, text }) => `${icon} ${text}`).join(" • "),
    label: `Goal: ${steps.map(({ label }) => label).join(" • ")}`,
  };
}

function spikeNoun(level) {
  return level.house ? "toy brick pile" : level.backyard ? "thorny rose bed" : level.stateFair ? "pitchfork" : "spike";
}

function levelSelectHazardText(level) {
  if (!level) return "Hazards: platforming";

  const hazards = [];
  if (Array.isArray(level.spikes) && level.spikes.length) {
    hazards.push(`${level.spikes.length} ${spikeNoun(level)}${level.spikes.length === 1 ? "" : "s"}`);
  }
  if (Array.isArray(level.enemies) && level.enemies.length) {
    hazards.push(`${level.enemies.length - moleCount(level)} ${level.giantEnemies ? "big patrol" : "patrol"}${level.enemies.length === 1 ? "" : "s"}`);
  }
  if (Array.isArray(level.lavaPools) && level.lavaPools.length) {
    hazards.push(`${level.lavaPools.length} lava lane${level.lavaPools.length === 1 ? "" : "s"}`);
  }
  if (level.flameHoops?.length) hazards.push(`${level.flameHoops.length} rings of fire`);
  if (level.cloud) hazards.push("vanishing clouds");
  if (level.dark) hazards.push("blackout");
  if (level.tunnel) hazards.push("dirt walls");
  if (level.water) hazards.push("currents");
  if (level.moon) hazards.push("floaty jumps");
  if (level.boss) hazards.push(level.mailman ? "flying letters" : "boss barks");
  if (level.sirens?.length) {
    hazards.push(`${level.sirens.length} siren slow${level.sirens.length === 1 ? "" : " zones"}`);
  }

  return `Hazards: ${hazards.length ? hazards.join(" • ") : "platforming"}`;
}

function levelSelectTipText(level) {
  if (!level) return "Tip: finish the warmup and touch the flag";
  if (level.underground) return "Tip: Hold ↓ to dig down, and jump while holding ↓ to dig up. The golden paw is close to the start.";
  if (level.tunnel) return "Tip: Hold ↓ to dig, then add BARK to chew through dirt faster.";
  if (level.house) return "Tip: Jump in the bathtub, then find the towels. Dry off in them to get the zoomies and smash through the boxes.";
  if (level.backyard) return "Tip: Only a jump on the head stops a mole, so watch for shaking dirt. Grab the ball in the treehouse and throw it at the noon siren.";
  if (level.stateFair) return "Tip: Ride the Ferris wheel and the coaster for bones. Eat all three hot dogs, then jump at the creek while Henry is long.";
  if (level.water) return "Tip: Paddle up with jump taps, and press ← or → again while swimming for a jetpack thrust.";
  if (level.trampolines?.length) return "Tip: Double jump through paired rings, and press jump as you hit a trampoline to reach the high ones.";
  if (level.moon) return "Tip: Let floaty jumps breathe—tap early and land gently on the next platform.";
  if (level.cloud) return "Tip: Keep moving once you land because cloud platforms vanish after a short pause.";
  if (level.dark) return "Tip: Hunt for the light switch fast so hidden routes and threats stop blending into the dark.";
  if (level.volcano) return "Tip: Keep a forward rhythm over lava gaps so you do not lose speed on the hottest jumps.";
  if (level.giantEnemies) return "Tip: Give the bigger patrols extra room, then bark or stomp once their lane opens.";
  if (level.sirens?.length || level.toys?.length) return "Tip: Grab the toy toss pickup quickly to shut down the siren slow before the chase gets messy.";
  if (level.mailman) return "Tip: Jump and bark to knock him down, bark again to throw the letters you catch, then jump for his shorts.";
  if (level.boss) return "Tip: Save a bark for the boss telegraph, then punish the opening before the next attack starts.";
  return "Tip: Scoop the bones on your main path first, then finish with a clean flag dash.";
}

function levelSelectFocusPill(level) {
  if (!level) return { icon: "🦴", text: "Path bones", label: "Focus: scoop the bones on your main path" };
  if (level.underground) return { icon: "↕", text: "Dig up + down", label: "Focus: hold down to dig, and jump while holding down to dig up" };
  if (level.tunnel) return { icon: "↓", text: "Dig + Bark", label: "Focus: hold down to dig and add bark to chew through dirt faster" };
  if (level.house) return { icon: "🛁", text: "Tub, then towels", label: "Focus: jump in the bathtub, then dry off in the towels to get the zoomies" };
  if (level.backyard) return { icon: "☀", text: "Bop the moles", label: "Focus: jump on every mole, and throw the ball at the noon siren" };
  if (level.stateFair) return { icon: "🌭", text: "Get long", label: "Focus: eat all three hot dogs, then jump at the creek to become a bridge" };
  if (level.water) return { icon: "→", text: "Tap twice", label: "Focus: tap jump to swim up, and press left or right again for a jetpack thrust" };
  if (level.trampolines?.length) return { icon: "⤒", text: "Time bounces", label: "Focus: press jump as you hit a trampoline to bounce super high" };
  if (level.moon) return { icon: "◔", text: "Float jumps", label: "Focus: start moon jumps early and land gently" };
  if (level.cloud) return { icon: "☁", text: "Keep moving", label: "Focus: cloud platforms fade if you wait too long" };
  if (level.dark) return { icon: "💡", text: "Find switch", label: "Focus: light the stage fast so routes stop hiding" };
  if (level.volcano) return { icon: "🔥", text: "Clear gaps", label: "Focus: keep your rhythm over the lava lanes" };
  if (level.giantEnemies) return { icon: "!", text: "Give room", label: "Focus: make space before barking at the big patrols" };
  if (level.sirens?.length || level.toys?.length) return { icon: "🧸", text: "Grab toy", label: "Focus: grab the toy toss pickup before the sirens stack up" };
  if (level.mailman) return { icon: "✉", text: "Catch mail", label: "Focus: face the letters to catch them, then bark to throw them back" };
  if (level.boss) return { icon: "♛", text: "Save bark", label: "Focus: save a bark for the boss telegraph opening" };
  return { icon: "🦴", text: "Path bones", label: "Focus: scoop the bones on your main path" };
}

function levelSelectHazardPills(level) {
  if (!level) return [{ icon: "↔", text: "Run", label: "platforming" }];

  const pills = [];
  if (Array.isArray(level.spikes) && level.spikes.length) {
    pills.push({ icon: "▲", text: String(level.spikes.length), label: `${level.spikes.length} ${spikeNoun(level)}${level.spikes.length === 1 ? "" : "s"}` });
  }
  if (Array.isArray(level.enemies) && level.enemies.length) {
    pills.push({ icon: level.giantEnemies ? "!" : "🐾", text: String(level.enemies.length - moleCount(level)), label: `${level.enemies.length - moleCount(level)} ${level.giantEnemies ? "big patrol" : "patrol"}${level.enemies.length === 1 ? "" : "s"}` });
  }
  if (Array.isArray(level.lavaPools) && level.lavaPools.length) {
    pills.push({ icon: "🔥", text: String(level.lavaPools.length), label: `${level.lavaPools.length} lava lane${level.lavaPools.length === 1 ? "" : "s"}` });
  }
  if (level.flameHoops?.length) pills.push({ icon: "🔥", text: String(level.flameHoops.length), label: `${level.flameHoops.length} rings of fire` });
  if (level.cloud) pills.push({ icon: "☁", text: "Fade", label: "vanishing clouds" });
  if (level.dark) pills.push({ icon: "◐", text: "Dark", label: "blackout" });
  if (level.tunnel) pills.push({ icon: "⬒", text: "Dig", label: "dirt walls" });
  if (level.water) pills.push({ icon: "≈", text: "Current", label: "currents" });
  if (level.moon) pills.push({ icon: "◔", text: "Float", label: "floaty jumps" });
  if (level.boss) pills.push({ icon: "♛", text: "Boss", label: level.mailman ? "flying letters" : "boss barks" });
  if (level.sirens?.length) {
    pills.push({ icon: "📢", text: String(level.sirens.length), label: `${level.sirens.length} siren slow${level.sirens.length === 1 ? "" : " zones"}` });
  }

  return pills.length ? pills : [{ icon: "↔", text: "Run", label: "platforming" }];
}

function levelSelectPickupPills(level) {
  if (!level) return [{ icon: "🦴", text: "0", label: "0 bones" }];
  return [
    { icon: "🦴", text: String(level.totalBones || 0), label: `${level.totalBones || 0} bone${level.totalBones === 1 ? "" : "s"}` },
    ...(level.hearts?.length ? [{ icon: "❤️", text: String(level.hearts.length), label: `${level.hearts.length} heart${level.hearts.length === 1 ? "" : "s"}` }] : []),
    ...(level.capes?.length ? [{ icon: "🦸", text: String(level.capes.length), label: `${level.capes.length} cape${level.capes.length === 1 ? "" : "s"}` }] : []),
    ...((level.sirens?.length || level.toys?.length) ? [{ icon: "🧸", text: "Toy", label: "toy toss" }] : []),
  ];
}

function levelSelectLengthText(level) {
  if (!level) return "Length: Short";
  const width = Number(level.worldWidth) || 0;
  if (level.mailman) return "Length: Short";
  if (level.boss || width >= 3600) return "Length: Long";
  if (width >= 3200) return "Length: Medium";
  return "Length: Short";
}

function levelSelectDifficulty(level, idx) {
  if (!level) return { text: "Challenge: Warmup", tone: "warmup" };

  let score = idx + 1;
  score += Math.min(3, Math.floor((level.totalBones || 0) / 3));
  if (Array.isArray(level.spikes) && level.spikes.length) score += 1;
  if (Array.isArray(level.enemies) && level.enemies.length >= 5) score += 1;
  if (level.water) score += 1;
  if (level.moon) score += 1;
  if (level.cloud) score += 1;
  if (level.tunnel) score += 1;
  if (level.dark) score += 1;
  if (level.volcano) score += 1;
  if (level.giantEnemies) score += 1;
  if (level.sirens?.length) score += 1;
  if (level.boss) score += 3;

  if (level.boss || score >= 19) return { text: "Challenge: Boss", tone: "boss" };
  if (score >= 14) return { text: "Challenge: Tough", tone: "tough" };
  if (score >= 9) return { text: "Challenge: Tricky", tone: "tricky" };
  return { text: "Challenge: Warmup", tone: "warmup" };
}

function levelSelectChallengeBadge(level, idx) {
  const challenge = levelSelectDifficulty(level, idx);
  const iconMap = {
    warmup: "☀",
    tricky: "⚠",
    tough: "🔥",
    boss: "♛",
  };
  return {
    ...challenge,
    icon: iconMap[challenge.tone] || "•",
    badgeText: `${iconMap[challenge.tone] || "•"} ${challenge.text.replace(/^Challenge:\s*/, "")}`,
  };
}

function levelSelectThemeKey(level) {
  if (level?.boss) return "boss";
  if (level?.dark) return "dark";
  if (level?.volcano) return "volcano";
  if (level?.water) return "water";
  if (level?.moon) return "moon";
  if (level?.cloud) return "cloud";
  if (level?.tunnel) return "tunnel";
  if (level?.giantEnemies) return "giant";
  return "classic";
}

function levelSelectStageText(level) {
  if (level?.boss?.name) return level.boss.name;
  return runSummaryTheme(level).text.replace(/^Stage\s+/, "");
}

function levelSelectStageIcon(level) {
  if (level?.house) return "🛁";
  if (level?.backyard) return "☀";
  if (level?.stateFair) return "🎡";
  const theme = levelSelectThemeKey(level);
  const icons = {
    classic: "★",
    water: "≈",
    moon: "◔",
    cloud: "☁",
    tunnel: "⬒",
    volcano: "▲",
    giant: "!",
    dark: "◐",
    boss: "♛"
  };
  return icons[theme] || icons.classic;
}

function levelSelectLengthBadge(level) {
  const text = levelSelectLengthText(level).replace(/^Length:\s*/, "");
  const iconMap = {
    Short: "⚡",
    Medium: "↔",
    Long: "▭",
  };
  return {
    icon: iconMap[text] || "•",
    text,
    label: `Length: ${text}`,
  };
}

function runSummaryTheme(level = levelRuntime) {
  if (level?.boss?.name) {
    return { text: `Boss · ${level.boss.name}`, tone: "boss" };
  }

  const labels = [];
  if (level?.water) labels.push("Swim");
  if (level?.moon) labels.push("Moon");
  if (level?.cloud) labels.push("Clouds");
  if (level?.tunnel && !level?.underground) labels.push("Tunnel");
  if (level?.volcano) labels.push("Volcano");
  if (level?.giantEnemies) labels.push("Big Corgis");
  if (level?.dark) labels.push("Lights");
  if (level?.night) labels.push("Night");
  if (level?.windGusts) labels.push("Wind");
  if (level?.storm) labels.push("Storm");
  if (level?.casino) labels.push("Casino");
  if (level?.house) labels.push("Bath Time");
  if (level?.backyard) labels.push("Backyard");
  if (level?.stateFair) labels.push("State Fair");
  if (level?.circus) labels.push("Circus");
  if (level?.underground) labels.push("Underground");

  if (!labels.length) {
    return { text: "Stage Classic", tone: "level" };
  }

  let tone = "theme";
  if (level?.dark) tone = "warning";
  else if (level?.volcano || level?.giantEnemies) tone = "boss";
  else if (level?.water || level?.moon || level?.cloud || level?.tunnel) tone = "boost";

  return { text: `Stage ${labels.join(" · ")}`, tone };
}

function runSummaryThemeAccent(level = levelRuntime) {
  const themeKey = levelSelectThemeKey(level);
  const accentMap = {
    classic: {
      borderColor: "rgba(141, 212, 255, 0.34)",
      color: "#f0fbff",
      boxShadow: "0 0 0 1px rgba(121, 225, 255, 0.08), 0 0 16px rgba(52, 131, 214, 0.12)",
    },
    water: {
      borderColor: "rgba(121, 225, 255, 0.42)",
      color: "#e9fbff",
      boxShadow: "0 0 0 1px rgba(121, 225, 255, 0.12), 0 0 18px rgba(79, 153, 255, 0.18)",
    },
    moon: {
      borderColor: "rgba(202, 212, 255, 0.42)",
      color: "#f1f4ff",
      boxShadow: "0 0 0 1px rgba(202, 212, 255, 0.12), 0 0 18px rgba(143, 126, 255, 0.18)",
    },
    cloud: {
      borderColor: "rgba(186, 233, 255, 0.4)",
      color: "#effbff",
      boxShadow: "0 0 0 1px rgba(186, 233, 255, 0.1), 0 0 18px rgba(118, 198, 255, 0.16)",
    },
    tunnel: {
      borderColor: "rgba(216, 191, 145, 0.38)",
      color: "#fff1dc",
      boxShadow: "0 0 0 1px rgba(216, 191, 145, 0.12), 0 0 16px rgba(165, 113, 53, 0.16)",
    },
    volcano: {
      borderColor: "rgba(255, 176, 126, 0.42)",
      color: "#fff0e5",
      boxShadow: "0 0 0 1px rgba(255, 176, 126, 0.12), 0 0 18px rgba(255, 111, 73, 0.18)",
    },
    giant: {
      borderColor: "rgba(255, 190, 115, 0.4)",
      color: "#fff3de",
      boxShadow: "0 0 0 1px rgba(255, 190, 115, 0.12), 0 0 18px rgba(222, 140, 57, 0.18)",
    },
    dark: {
      borderColor: "rgba(208, 176, 255, 0.4)",
      color: "#f5ecff",
      boxShadow: "0 0 0 1px rgba(208, 176, 255, 0.12), 0 0 18px rgba(143, 113, 255, 0.18)",
    },
    boss: {
      borderColor: "rgba(255, 145, 109, 0.48)",
      color: "#fff0e9",
      boxShadow: "0 0 0 1px rgba(255, 145, 109, 0.14), 0 0 20px rgba(255, 117, 93, 0.2)",
    },
  };
  return accentMap[themeKey] || accentMap.classic;
}

function runSummaryLevelText(level = levelRuntime) {
  const current = Math.min(LEVELS.length, Math.max(1, (state.currentLevelIndex || 0) + 1));
  const bossTag = level?.boss ? " · ♛ Boss" : "";
  return `Level ${current} of ${LEVELS.length}${bossTag}`;
}

function launchPreviewLevel() {
  if (state.mode === "start") return LEVELS[0];
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, state.currentLevelIndex || 0))] || LEVELS[0];
}

function renderLaunchStatus() {
  if (!statusEl) return;

  if (state.mode !== "start" && state.mode !== "title") {
    delete statusEl.dataset.mode;
    delete statusEl.dataset.theme;
    statusEl.style.removeProperty("--status-progress");
    statusEl.removeAttribute("title");
    return;
  }

  const level = launchPreviewLevel();
  const themeKey = levelSelectThemeKey(level);
  const previewGoal = levelSelectGoalPreview(level);
  const levelNumber = Math.max(1, Math.min(LEVELS.length, (state.currentLevelIndex || 0) + 1));
  const levelText = `Level ${levelNumber} of ${LEVELS.length}`;
  const stageText = `${levelSelectStageIcon(level)} ${level?.boss?.name ? `Boss · ${level.boss.name}` : levelSelectStageText(level)}`;
  const progress = Math.max(0, Math.min(100, (levelNumber / LEVELS.length) * 100));
  const statusText = `Press Start · ${levelText} · ${stageText} · ${previewGoal.text}`;

  statusEl.textContent = statusText;
  statusEl.dataset.mode = "launch-preview";
  statusEl.dataset.theme = themeKey;
  statusEl.style.setProperty("--status-progress", `${progress}%`);
  statusEl.setAttribute(
    "aria-label",
    `Press Start to launch ${levelText}. ${level?.boss?.name ? `Boss stage featuring ${level.boss.name}.` : `Stage ${levelSelectStageText(level)}.`} ${previewGoal.label}.`
  );
  statusEl.title = `Preview start: ${Math.round(progress)}% into the 20-level run`;
}

function mobileSpecialActionMeta(level) {
  if (level?.tunnel) {
    return {
      text: "DIG",
      caption: level.underground ? "Hold, + ▲ digs up" : "Hold to dig",
      ariaLabel: "Hold to dig through dirt. Add BARK for faster digging.",
      theme: "tunnel",
    };
  }
  if (level?.house) {
    return {
      text: "RUB",
      caption: "Zoomies stop",
      ariaLabel: "Hold during the zoomies to stop and rub Henry's face on the carpet.",
      theme: "default",
    };
  }
  if (level?.water) {
    return {
      text: "DIVE",
      caption: "Hold to dive",
      ariaLabel: "Hold to dive downward through the water stage.",
      theme: "water",
    };
  }
  return {
    text: "DIG",
    caption: "Dig / dive",
    ariaLabel: "Dig or dive",
    theme: "default",
  };
}

function desktopSpecialActionMeta(level) {
  if (level?.tunnel) {
    return {
      label: "Dig",
      text: level.underground ? "Hold ↓ · ↓ + jump digs up" : "Hold ↓ · BARK boost",
      ariaLabel: level.underground
        ? "Dig controls: hold down to dig through dirt, jump while holding down to dig up, and add bark to chew faster."
        : "Dig controls: hold down to dig through dirt, then add bark to chew faster.",
      theme: "tunnel",
    };
  }
  if (level?.house) {
    return {
      label: "Face rub",
      text: "S / ↓ during the zoomies",
      ariaLabel: "Face rub controls: hold S or down arrow during the zoomies to stop and rub Henry's face on the carpet.",
      theme: "default",
    };
  }
  if (level?.water) {
    return {
      label: "Dive",
      text: "S / ↓ hold underwater",
      ariaLabel: "Dive controls: hold S or down arrow to dive underwater.",
      theme: "water",
    };
  }
  return {
    label: "Dive",
    text: "S / ↓ while flying",
    ariaLabel: "Dive controls: press S or down arrow while flying.",
    theme: "default",
  };
}

function renderDesktopSpecialActionChip(level = levelRuntime) {
  if (!specialActionChipEl || !specialActionChipLabelEl || !specialActionChipTextEl) return;

  const meta = desktopSpecialActionMeta(level);
  specialActionChipLabelEl.textContent = meta.label;
  specialActionChipTextEl.textContent = meta.text;
  specialActionChipEl.dataset.theme = meta.theme;
  specialActionChipEl.setAttribute("aria-label", meta.ariaLabel);
  specialActionChipEl.title = meta.ariaLabel;
}

function renderMobileControlHints(level = levelRuntime) {
  const meta = mobileSpecialActionMeta(level);
  const launchState = state.mode === "start" || state.mode === "title";
  const subtitleParts = [launchState ? "▲ start" : "▲ jump", "BARK attack"];

  if (level?.tunnel) {
    subtitleParts.push("DIG hold");
  } else if (level?.water) {
    subtitleParts.push("DIVE hold");
  }
  if (launchState) subtitleParts.push("HENRY portal");

  if (digBtn) {
    digBtn.textContent = meta.text;
    digBtn.dataset.theme = meta.theme;
    digBtn.setAttribute("aria-label", meta.ariaLabel);
    digBtn.title = meta.ariaLabel;
  }
  if (mobileDigCaptionEl) {
    mobileDigCaptionEl.textContent = meta.caption;
    mobileDigCaptionEl.dataset.theme = meta.theme;
  }
  if (mobileControlsSubtitleEl) {
    const subtitle = subtitleParts.join(" · ");
    mobileControlsSubtitleEl.textContent = subtitle;
    mobileControlsSubtitleEl.setAttribute(
      "aria-label",
      launchState ? `${subtitle}. Mobile title-screen controls.` : `${subtitle}. Mobile gameplay controls.`
    );
    mobileControlsSubtitleEl.title = subtitle;
  }
}

function renderRunSummary(level = levelRuntime) {
  const summarySection = summaryLevelEl?.parentElement;
  const hudSection = statusEl?.parentElement;
  const stageTipSection = summaryTipEl?.parentElement;
  const hideSummary = state.mode === "start";
  const hideHud = state.mode === "start";
  const showStageTip = state.mode === "start" || state.mode === "title";
  if (summarySection) {
    summarySection.style.display = hideSummary ? "none" : "flex";
    summarySection.setAttribute("aria-hidden", hideSummary ? "true" : "false");
  }
  if (hudSection) hudSection.style.display = hideHud ? "none" : "flex";
  if (stageTipSection) {
    stageTipSection.style.display = showStageTip ? "flex" : "none";
    stageTipSection.setAttribute("aria-hidden", showStageTip ? "false" : "true");
    stageTipSection.dataset.theme = levelSelectThemeKey(level);
  }

  if (summaryLevelEl) {
    const bossLevel = Boolean(level?.boss) && state.mode !== "paused";
    const progressText = `${Math.round(levelProgressPercent())}% through the 20-level run`;
    summaryLevelEl.textContent = runSummaryLevelText(level);
    summaryLevelEl.dataset.tone = state.mode === "paused" ? "paused" : bossLevel ? "boss-level" : "level";
    summaryLevelEl.style.setProperty("--summary-progress", `${levelProgressPercent()}%`);
    summaryLevelEl.style.background = bossLevel ? "linear-gradient(135deg, rgba(108, 32, 28, 0.96), rgba(61, 18, 22, 0.92))" : "";
    summaryLevelEl.style.borderColor = bossLevel ? "rgba(255, 145, 109, 0.48)" : "";
    summaryLevelEl.style.color = bossLevel ? "#fff0e9" : "";
    summaryLevelEl.style.boxShadow = bossLevel ? "0 0 0 1px rgba(255, 145, 109, 0.12), 0 0 20px rgba(255, 117, 93, 0.18)" : "";
    summaryLevelEl.setAttribute(
      "aria-label",
      `${runSummaryLevelText(level)}. ${bossLevel ? "Boss checkpoint." : "Campaign progress."} ${progressText}.`
    );
    summaryLevelEl.title = `${bossLevel ? "Boss checkpoint" : "Campaign progress"}: ${progressText}`;
  }

  if (summaryThemeEl) {
    const theme = runSummaryTheme(level);
    const accent = runSummaryThemeAccent(level);
    summaryThemeEl.textContent = `${levelSelectStageIcon(level)} ${theme.text}`;
    summaryThemeEl.dataset.tone = theme.tone;
    summaryThemeEl.dataset.theme = levelSelectThemeKey(level);
    summaryThemeEl.style.borderColor = accent.borderColor;
    summaryThemeEl.style.color = accent.color;
    summaryThemeEl.style.boxShadow = accent.boxShadow;
  }

  if (summaryBonesEl) {
    const totalBones = Math.max(0, state.totalBones || 0);
    const bonesCollected = Math.max(0, Math.min(state.bonesCollected || 0, totalBones || state.bonesCollected || 0));
    const bonesProgress = totalBones > 0 ? (bonesCollected / totalBones) * 100 : 0;
    summaryBonesEl.textContent = `Bones ${bonesCollected}/${totalBones}`;
    summaryBonesEl.dataset.tone = bonesCollected >= totalBones && totalBones > 0 ? "complete" : "collect";
    summaryBonesEl.style.setProperty("--summary-progress", `${bonesProgress}%`);
    summaryBonesEl.setAttribute("aria-label", `Bones collected: ${bonesCollected} of ${totalBones}`);
    summaryBonesEl.title = totalBones > 0 ? `${bonesCollected} of ${totalBones} bones collected` : "No bones in this stage";
  }

  if (summaryContinuesEl) {
    const meter = runSummaryContinuesMeter();
    const continuesLeft = Math.max(0, Math.min(LEVEL_RESPAWNS, state.levelRespawnsLeft || 0));
    summaryContinuesEl.textContent = `Continues ${continuesLeft}/${LEVEL_RESPAWNS}`;
    summaryContinuesEl.dataset.tone = meter.tone;
    summaryContinuesEl.dataset.continuesState = meter.state;
    summaryContinuesEl.style.setProperty("--summary-progress", `${meter.progress}%`);
    summaryContinuesEl.setAttribute("aria-label", `Continues status: ${meter.label}`);
    summaryContinuesEl.title = meter.label;
  }

  if (summaryPowerEl) {
    const power = runSummaryPower(level);
    const meter = runSummaryPowerMeter(level);
    summaryPowerEl.textContent = power.text;
    summaryPowerEl.dataset.tone = power.tone;
    summaryPowerEl.dataset.powerState = meter.state;
    summaryPowerEl.style.setProperty("--summary-progress", `${meter.progress}%`);
    summaryPowerEl.setAttribute("aria-label", `Power status: ${power.text}. ${meter.label}`);
    summaryPowerEl.title = meter.label;
  }

  if (summaryGoalEl) {
    const goal = runSummaryGoal(level);
    const meter = runSummaryGoalMeter(level);
    const launchState = state.mode === "start" || state.mode === "title";
    summaryGoalEl.textContent = goal.text;
    summaryGoalEl.dataset.tone = goal.tone;
    summaryGoalEl.dataset.theme = launchState ? levelSelectThemeKey(level) : "";
    summaryGoalEl.dataset.goalState = meter.state;
    summaryGoalEl.style.setProperty("--summary-progress", `${meter.progress}%`);
    summaryGoalEl.setAttribute("aria-label", `Goal status: ${goal.text}. ${meter.label}`);
    summaryGoalEl.title = meter.label;
  }

  if (summaryTipLabelEl) {
    summaryTipLabelEl.textContent = `${levelSelectStageIcon(level)} ${levelSelectStageText(level)} tip`;
    summaryTipLabelEl.dataset.theme = levelSelectThemeKey(level);
  }

  if (summaryTipLevelEl) {
    const progress = levelProgressPercent();
    const levelText = runSummaryLevelText(level);
    summaryTipLevelEl.textContent = levelText;
    summaryTipLevelEl.dataset.theme = levelSelectThemeKey(level);
    summaryTipLevelEl.style.setProperty("--stage-tip-level-progress", `${progress}%`);
    summaryTipLevelEl.setAttribute(
      "aria-label",
      `${levelText}. Campaign progress ${Math.round(progress)}% through the 20-level run.`
    );
    summaryTipLevelEl.title = `${Math.round(progress)}% through the 20-level run`;
  }

  if (summaryTipLengthEl) {
    const length = levelSelectLengthBadge(level);
    summaryTipLengthEl.textContent = `${length.icon} ${length.text}`;
    summaryTipLengthEl.dataset.theme = levelSelectThemeKey(level);
    summaryTipLengthEl.setAttribute("aria-label", length.label);
    summaryTipLengthEl.title = length.label;
  }

  if (summaryTipChallengeEl) {
    const challenge = levelSelectChallengeBadge(level, Math.max(0, state.currentLevelIndex || 0));
    summaryTipChallengeEl.textContent = challenge.badgeText;
    summaryTipChallengeEl.dataset.tone = challenge.tone;
    summaryTipChallengeEl.setAttribute("aria-label", challenge.text);
    summaryTipChallengeEl.title = challenge.text;
  }

  if (summaryTipFocusEl) {
    const focus = levelSelectFocusPill(level);
    summaryTipFocusEl.textContent = `${focus.icon} ${focus.text}`;
    summaryTipFocusEl.dataset.theme = levelSelectThemeKey(level);
    summaryTipFocusEl.setAttribute("aria-label", focus.label);
    summaryTipFocusEl.title = focus.label;
  }

  if (summaryTipHazardsEl) {
    const hazardPills = levelSelectHazardPills(level);
    summaryTipHazardsEl.replaceChildren();
    summaryTipHazardsEl.setAttribute(
      "aria-label",
      `Upcoming stage hazards: ${hazardPills.map((pill) => pill.label).join(", ")}`
    );

    hazardPills.forEach(({ icon, text, label }) => {
      const pillEl = document.createElement("span");
      pillEl.className = "stage-tip-hazard-pill";
      pillEl.dataset.theme = levelSelectThemeKey(level);
      pillEl.setAttribute("aria-label", label);

      const iconEl = document.createElement("span");
      iconEl.className = "stage-tip-hazard-icon";
      iconEl.textContent = icon;
      iconEl.setAttribute("aria-hidden", "true");

      const textEl = document.createElement("span");
      textEl.className = "stage-tip-hazard-text";
      textEl.textContent = text;

      pillEl.append(iconEl, textEl);
      summaryTipHazardsEl.appendChild(pillEl);
    });
  }

  if (summaryTipPickupsEl) {
    const pickupPills = levelSelectPickupPills(level);
    summaryTipPickupsEl.replaceChildren();
    summaryTipPickupsEl.setAttribute(
      "aria-label",
      `Upcoming stage pickups: ${pickupPills.map((pill) => pill.label).join(", ")}`
    );

    pickupPills.forEach(({ icon, text, label }) => {
      const pillEl = document.createElement("span");
      pillEl.className = "stage-tip-pickup-pill";
      pillEl.dataset.theme = levelSelectThemeKey(level);
      pillEl.setAttribute("aria-label", label);

      const iconEl = document.createElement("span");
      iconEl.className = "stage-tip-pickup-icon";
      iconEl.textContent = icon;
      iconEl.setAttribute("aria-hidden", "true");

      const textEl = document.createElement("span");
      textEl.className = "stage-tip-pickup-text";
      textEl.textContent = text;

      pillEl.append(iconEl, textEl);
      summaryTipPickupsEl.appendChild(pillEl);
    });
  }

  if (summaryTipEl) {
    summaryTipEl.textContent = levelSelectTipText(level);
  }

  renderDesktopSpecialActionChip(level);
  renderMobileControlHints(level);
}

function goToStartScreen() {
  state.mode = "start";
  state.startScreenAt = Date.now();
  state.currentLevelIndex = 0;
  state.totalBones = LEVELS[0].totalBones;
  state.bonesCollected = 0;
  state.lives = MAX_LIVES;
  state.levelRespawnsLeft = LEVEL_RESPAWNS;
  state.debugInvincible = false;
  state.rainbowInvincible = false;
  state.outlineOnly = false;
  state.invincibilityNoticeUntil = 0;
  state.invulnerableUntil = 0;
  state.hitControlLockUntil = 0;
  state.capeUntil = 0;
  state.pawUntil = 0;
  state.levelTitleUntil = 0;
  state.celebrateUntil = 0;
  state.pendingNextLevel = null;
  state.celebrationBurstAt = 0;
  state.cheatBuffer = "";
  state.levelSelectOpen = false;
  state.combat.barkCooldownUntil = 0;
  state.combat.barkWaves = [];
  state.combat.barkFlashUntil = 0;
  state.bossProjectiles = [];
  state.sirenSlowUntil = 0;
  state.toyHeld = false;
  state.toyProjectile = null;
  state.backflipUntil = 0;
  state.backflipNextAt = Date.now() + 6000;
  state.danceUntil = 0;
  state.danceNextAt = Date.now() + 6000;
  state.digUntil = 0;
  state.digNextAt = Date.now() + 7000;
  state.sirenOverlayUntil = 0;
  state.pauseOptionIndex = 0;
  stopCapeSound();
  stopCapeAmbient();
  stopTornadoSound();
  state.cameraX = 0; state.cameraY = 0;
  state.jumpBufferedUntil = 0;
  state.lastGroundedAt = 0;
  levelRuntime = hydrateLevelRuntime(LEVELS[0]);
  resetPlayerPosition();
  renderLives();
  renderLaunchStatus();
}

// Bone and heart counts for the level highlighted in the Henry menu.
function renderHenryLevelCounts(level) {
  const bones = level?.totalBones || 0;
  const hearts = level?.hearts?.length || 0;
  if (henryBonesEl) {
    henryBonesEl.textContent = `🦴 ${bones}`;
    henryBonesEl.setAttribute("aria-label", `${bones} bone${bones === 1 ? "" : "s"}`);
  }
  if (henryHeartsEl) {
    henryHeartsEl.textContent = `❤️ ${hearts}`;
    henryHeartsEl.setAttribute("aria-label", `${hearts} heart${hearts === 1 ? "" : "s"}`);
  }
}

function openLevelSelect() {
  if (!levelSelectEl || !levelListEl) return;
  state.levelSelectOpen = true;
  playUnlockSound();
  playSecretSound();
  setBgVolume(0.04);
  levelSelectEl.classList.remove("hidden");
  renderHenryLevelCounts(LEVELS[state.currentLevelIndex] || LEVELS[0]);
  levelListEl.innerHTML = "";
  let currentLevelBtn = null;

  LEVELS.forEach((lvl, idx) => {
    const btn = document.createElement("button");
    btn.className = "level-btn";
    btn.dataset.theme = levelSelectThemeKey(lvl);

    const isCurrentLevel = idx === state.currentLevelIndex;
    if (isCurrentLevel) {
      btn.dataset.current = "true";
    }

    btn.textContent = `Level ${idx + 1}: ${levelSelectStageText(lvl)}`;
    if (isCurrentLevel) btn.setAttribute("aria-current", "true");
    btn.addEventListener("focus", () => renderHenryLevelCounts(lvl));
    btn.addEventListener("pointerenter", () => renderHenryLevelCounts(lvl));
    if (isCurrentLevel) currentLevelBtn = btn;
    btn.addEventListener("click", () => {
      closeLevelSelect();
      loadLevel(idx, { resetLives: true });
      statusEl.textContent = `${lvl.name}: Cheat start activated.`;
    });
    levelListEl.appendChild(btn);
  });

  requestAnimationFrame(() => {
    currentLevelBtn?.scrollIntoView({ block: "nearest", inline: "nearest" });
    currentLevelBtn?.focus({ preventScroll: true });
  });
}

function closeLevelSelect() {
  if (!levelSelectEl) return;
  state.levelSelectOpen = false;
  levelSelectEl.classList.add("hidden");
  setBgVolume(0.18);
  if (state.mode === "start") startBgMusic();
}

function getLevelSelectButtons() {
  return levelListEl ? [...levelListEl.querySelectorAll(".level-btn")] : [];
}

function getLevelSelectFocusedButton() {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active.classList.contains("level-btn")) return active;
  return getLevelSelectButtons().find((btn) => btn.dataset.current === "true") || getLevelSelectButtons()[0] || null;
}

function levelSelectRows() {
  const buttons = getLevelSelectButtons();
  const rows = [];
  buttons.forEach((btn) => {
    const rect = btn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const row = rows.find((entry) => Math.abs(entry.top - rect.top) < 12);
    const item = { btn, centerX };
    if (row) {
      row.items.push(item);
    } else {
      rows.push({ top: rect.top, items: [item] });
    }
  });
  rows.forEach((row) => row.items.sort((a, b) => a.centerX - b.centerX));
  return rows;
}

function moveLevelSelectFocus(direction) {
  const current = getLevelSelectFocusedButton();
  if (!current) return false;

  const rows = levelSelectRows();
  let rowIndex = -1;
  let colIndex = -1;

  rows.some((row, rIdx) => {
    const cIdx = row.items.findIndex((item) => item.btn === current);
    if (cIdx >= 0) {
      rowIndex = rIdx;
      colIndex = cIdx;
      return true;
    }
    return false;
  });

  if (rowIndex < 0 || colIndex < 0) return false;

  const currentItem = rows[rowIndex].items[colIndex];
  let target = null;

  if (direction === "left") {
    target = rows[rowIndex].items[colIndex - 1]?.btn || current;
  } else if (direction === "right") {
    target = rows[rowIndex].items[colIndex + 1]?.btn || current;
  } else if (direction === "up" || direction === "down") {
    const nextRow = rows[rowIndex + (direction === "up" ? -1 : 1)];
    if (nextRow) {
      target = nextRow.items.reduce((best, item) => {
        if (!best) return item;
        return Math.abs(item.centerX - currentItem.centerX) < Math.abs(best.centerX - currentItem.centerX) ? item : best;
      }, null)?.btn || current;
    } else {
      target = current;
    }
  } else if (direction === "home") {
    target = rows[0]?.items[0]?.btn || current;
  } else if (direction === "end") {
    const lastRow = rows[rows.length - 1];
    target = lastRow?.items[lastRow.items.length - 1]?.btn || current;
  }

  if (!target || target === current) return false;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "nearest", inline: "nearest" });
  return true;
}

const imgCache = new Map();
function getImage(src) {
  if (imgCache.has(src)) return imgCache.get(src);
  const img = new Image();
  img.src = src;
  imgCache.set(src, img);
  return img;
}

let audioCtx = null;
let audioUnlocked = false;
const audioBufferCache = new Map();

function preferredAudioSources(src) {
  const list = Array.isArray(src) ? src : [src];
  if (!mobileControlState.enabled) return list;
  const out = [];
  for (const item of list) {
    if (typeof item === "string" && item.endsWith(".wav")) {
      out.push(item.replace(/\.wav$/i, ".m4a"));
    }
    out.push(item);
  }
  return [...new Set(out)];
}

function stopAudioHandle(handle) {
  if (!handle) return;
  try {
    handle.source?.stop();
  } catch (_) {}
  try {
    handle.source?.disconnect();
    handle.gain?.disconnect();
  } catch (_) {}
}

function unlockAudio() {
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx?.state === "suspended" && audioCtx.resume) audioCtx.resume().catch(() => {});
    audioUnlocked = true;
  } catch (_) {
    audioUnlocked = false;
  }
}

async function loadAudioBuffer(src) {
  const candidates = preferredAudioSources(src);
  const cacheKey = candidates.join("|");
  if (!audioBufferCache.has(cacheKey)) {
    audioBufferCache.set(
      cacheKey,
      (async () => {
        unlockAudio();
        for (const candidate of candidates) {
          try {
            const res = await fetch(candidate, { cache: "no-cache" });
            if (!res.ok) continue;
            const arrayBuffer = await res.arrayBuffer();
            const buffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
            return { buffer, src: candidate };
          } catch (_) {}
        }
        throw new Error(`Failed to load audio: ${candidates.join(", ")}`);
      })()
    );
  }
  return audioBufferCache.get(cacheKey);
}

async function playBufferedSound(src, { volume = 1, loop = false } = {}) {
  unlockAudio();
  if (!audioCtx || AUDIO.muted) return null;
  try {
    const { buffer, src: resolvedSrc } = await loadAudioBuffer(src);
    const source = audioCtx.createBufferSource();
    const gain = audioCtx.createGain();
    source.buffer = buffer;
    source.loop = loop;
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    source.connect(gain);
    gain.connect(audioCtx.destination);
    source.start();
    return {
      source,
      gain,
      src: resolvedSrc,
      stop() {
        stopAudioHandle({ source, gain });
      },
    };
  } catch (_) {
    return null;
  }
}

function musicVolume(paused = false) {
  if (AUDIO.muted) return 0;
  const maxVol = 0.3;
  const base = (AUDIO.musicVol / 100) * maxVol;
  return paused ? base * AUDIO.musicPausedFactor : base;
}

function applyMusicVolume(paused = false) {
  if (bgMusic.handle?.gain && audioCtx) {
    bgMusic.handle.gain.gain.setValueAtTime(musicVolume(paused), audioCtx.currentTime);
  }
}

// The faint and game over screens stay silent so Die.wav is heard on its own.
function musicSilenced() {
  return state.mode === "dead" || state.mode === "gameover";
}

function startBgMusic() {
  unlockAudio();
  if (musicSilenced()) return;
  if (capeMusicOn) return;
  if ((bgMusic.started && bgMusic.handle) || bgMusic.loadingToken === bgMusic.token) return;
  const token = bgMusic.token;
  bgMusic.loadingToken = token;
  playBufferedSound(bgMusic.src || MAIN_MUSIC, { volume: musicVolume(state.mode === "paused"), loop: true }).then((handle) => {
    if (bgMusic.loadingToken === token) bgMusic.loadingToken = null;
    if (!handle) return;
    if (bgMusic.token !== token) {
      handle.stop();
      return;
    }
    if (bgMusic.handle) bgMusic.handle.stop();
    bgMusic.handle = handle;
    bgMusic.started = true;
    applyMusicVolume(state.mode === "paused");
  }).catch(() => {
    if (bgMusic.loadingToken === token) bgMusic.loadingToken = null;
  });
}

function setBgTrack(src) {
  stopBgMusic();
  bgMusic.src = src;
  bgMusic.started = false;
  bgMusic.token += 1;
  startBgMusic();
}

function stopBgMusic() {
  bgMusic.token += 1;
  bgMusic.loadingToken = null;
  if (bgMusic.handle) bgMusic.handle.stop();
  bgMusic.handle = null;
  bgMusic.started = false;
}

function setBgVolume(vol) {
  if (bgMusic.handle?.gain && audioCtx) {
    bgMusic.handle.gain.gain.setValueAtTime(AUDIO.muted ? 0 : vol, audioCtx.currentTime);
  }
}

function toggleAudioMute() {
  AUDIO.muted = !AUDIO.muted;
  applyMusicVolume(state.mode === "paused");
  if (capeAmbientAudio?.gain && audioCtx) {
    capeAmbientAudio.gain.gain.setValueAtTime(sfxVolume(CAPE_MUSIC_VOLUME), audioCtx.currentTime);
  } else if (!AUDIO.muted && capeMusicOn) {
    playCapeAmbient();
  }
  if (!AUDIO.muted && state.mode === "start" && !state.levelSelectOpen) startBgMusic();
}

function pauseGame() {
  if (state.mode !== "playing") return;
  state.mode = "paused";
  state.pauseMenu = "main";
  applyMusicVolume(true);
  playPauseEnterSound();
}

function resumeGame() {
  if (state.mode !== "paused") return;
  state.mode = "playing";
  applyMusicVolume(false);
  playPauseExitSound();
}

function cyclePauseSelection(direction = 1) {
  if (state.mode !== "paused") return;
  if (state.pauseMenu === "main") {
    const opts = ["continue", "options"];
    state.pauseOptionIndex = (state.pauseOptionIndex + opts.length + direction) % opts.length;
    return;
  }
  if (state.pauseMenu === "options") {
    const opts = ["music", "sfx"];
    state.pauseOptionIndex = (state.pauseOptionIndex + opts.length + direction) % opts.length;
  }
}

function adjustPauseOption(delta) {
  if (state.mode !== "paused" || state.pauseMenu !== "options" || delta === 0) return;
  const opts = ["music", "sfx"];
  const key = opts[state.pauseOptionIndex] || "music";
  if (key === "music") AUDIO.musicVol = Math.max(0, Math.min(100, AUDIO.musicVol + delta));
  if (key === "sfx") AUDIO.sfxVol = Math.max(0, Math.min(100, AUDIO.sfxVol + delta));
  applyMusicVolume(true);
}

function confirmPauseSelection() {
  if (state.mode !== "paused") return;
  if (state.pauseMenu === "main") {
    if ((state.pauseOptionIndex || 0) === 1) {
      state.pauseMenu = "options";
      state.pauseOptionIndex = 0;
    } else {
      resumeGame();
    }
    return;
  }
  if (state.pauseMenu === "options") {
    state.pauseMenu = "main";
  }
}

function tone(freq = 440, ms = 120, type = "square", vol = 0.03, slideTo = null) {
  try {
    unlockAudio();
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const ctxA = audioCtx;
    const osc = ctxA.createOscillator();
    const gain = ctxA.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctxA.currentTime);
    if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, ctxA.currentTime + ms / 1000);
    gain.gain.setValueAtTime(0.0001, ctxA.currentTime);
    gain.gain.exponentialRampToValueAtTime(vol, ctxA.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctxA.currentTime + ms / 1000);
    osc.connect(gain);
    gain.connect(ctxA.destination);
    osc.start();
    osc.stop(ctxA.currentTime + ms / 1000 + 0.02);
  } catch (_) {}
}

function playUnlockSound() {
  tone(420, 110, "square", 0.035, 780);
  setTimeout(() => tone(640, 130, "triangle", 0.035, 980), 85);
  setTimeout(() => tone(860, 180, "sawtooth", 0.03, 1320), 165);
}

function playSecretSound() {
  stopBgMusic();
  playBufferedSound("assets/Secret.wav", { volume: sfxVolume(0.7) });
}

function playBoneSound() {
  playBufferedSound("assets/Bone.wav", { volume: sfxVolume(0.6) });
}

function playJumpSound() {
  playBufferedSound("assets/Jump.wav", { volume: sfxVolume(0.55) });
}

function playAirJumpSound() {
  playBufferedSound("assets/Jump2.wav", { volume: sfxVolume(0.55) });
}

function playKillSound() {
  playBufferedSound("assets/Kill.wav", { volume: sfxVolume(0.55) });
}

function stopDieSound() {
  if (dieAudio) dieAudio.stop();
  dieAudio = null;
}

function playDieSound() {
  stopDieSound();
  stopBgMusic();
  stopCapeSound();
  stopTornadoSound();
  playBufferedSound("assets/Die.wav", { volume: sfxVolume(0.65) }).then((handle) => {
    dieAudio = handle;
  });
}

function sfxVolume(base = 1) {
  if (AUDIO.muted) return 0;
  return base * (AUDIO.sfxVol / 100);
}

function playHeartSound() {
  playBufferedSound("assets/Heart.wav", { volume: sfxVolume(0.55) });
}

function playSneezeSound() {
  playBufferedSound("assets/Sneeze.wav", { volume: sfxVolume(0.6) });
}

function playPauseEnterSound() {
  playBufferedSound("assets/pause1.wav", { volume: sfxVolume(0.6) });
}

function playPauseExitSound() {
  playBufferedSound("assets/pause2.wav", { volume: sfxVolume(0.6) });
}

function playShortBarkSound() {
  playBufferedSound("assets/Bark.wav", { volume: sfxVolume(0.7) });
}

function playBarkSound(strong = true) {
  if (strong) {
    tone(220, 120, "sawtooth", 0.04, 140);
    setTimeout(() => tone(180, 110, "square", 0.03, 120), 45);
  } else {
    tone(250, 80, "square", 0.025, 170);
  }
}

function playSuperBarkSound() {
  playBufferedSound(["assets/Superbark.m4a", "assets/Superbark.wav"], { volume: sfxVolume(0.65) });
}

function stopCapeSound() {
  if (capeAudio) capeAudio.stop();
  capeAudio = null;
}

function stopTornadoSound() {
  if (tornadoAudio) tornadoAudio.stop();
  tornadoAudio = null;
}

function playTornadoSound() {
  if (tornadoAudio) return;
  playBufferedSound("assets/Tornado.wav", { volume: sfxVolume(0.55), loop: true }).then((handle) => {
    if (musicSilenced()) {
      handle?.stop();
      return;
    }
    tornadoAudio = handle;
  });
}

function stopCapeAmbient() {
  if (capeAmbientAudio) capeAmbientAudio.stop();
  capeAmbientAudio = null;
  capeMusicOn = false;
  capeMusicToken += 1;
}

function playCapeAmbient() {
  stopCapeAmbient();
  stopBgMusic();
  capeMusicOn = true;
  const token = capeMusicToken;
  playBufferedSound(CAPE_MUSIC, { volume: sfxVolume(CAPE_MUSIC_VOLUME), loop: true }).then((handle) => {
    if (token !== capeMusicToken || musicSilenced()) {
      handle?.stop();
      return;
    }
    capeAmbientAudio = handle;
    if (!handle && !AUDIO.muted) {
      // The cape track would not load, so bring the level music back.
      stopCapeAmbient();
      startBgMusic();
    }
  });
}

function playCapeSound() {
  stopCapeSound();
  playBufferedSound(["assets/Supergrowl.m4a", "assets/Supergrowl.wav"], { volume: sfxVolume(0.55) }).then((handle) => {
    capeAudio = handle;
  });
}

function playLevelClearSound() {
  playBufferedSound(["assets/Superbark.m4a", "assets/Superbark.wav"], { volume: sfxVolume(0.6) });
}

function resolvePlayerPenetration(level) {
  const dog = state.dog;
  for (const p of level.platforms) {
    if (!isPlatformSolid(p) || p.oneWay) continue;
    if (!intersects(dog, p)) continue;

    const overlapLeft = dog.x + dog.w - p.x;
    const overlapRight = p.x + p.w - dog.x;
    const overlapTop = dog.y + dog.h - p.y;
    const overlapBottom = p.y + p.h - dog.y;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapTop) {
      dog.y = p.y - dog.h;
      dog.vy = Math.min(0, dog.vy);
      dog.onGround = true;
    } else if (minOverlap === overlapBottom) {
      dog.y = p.y + p.h;
      if (dog.vy < 0) dog.vy = 0;
    } else if (minOverlap === overlapLeft) {
      dog.x = p.x - dog.w;
      if (dog.vx > 0) dog.vx = 0;
    } else {
      dog.x = p.x + p.w;
      if (dog.vx < 0) dog.vx = 0;
    }
  }

  dog.x = Math.max(0, Math.min(level.worldWidth - dog.w, dog.x));
}

function updateCloudPlatforms(level, now, supportingPlatform) {
  if (!level.cloud) return false;

  let collapsedUnderDog = false;
  for (const p of level.platforms) {
    if (!p.cloudVanish) continue;

    if (p.active === false) {
      if (now >= (p.respawnAt || 0)) {
        p.active = true;
        p.occupiedSince = 0;
        p.respawnAt = 0;
      }
      continue;
    }

    if (p === supportingPlatform) {
      if (!p.occupiedSince) p.occupiedSince = now;
      if (now - p.occupiedSince >= CLOUD_PLATFORM_HOLD_MS) {
        p.active = false;
        p.occupiedSince = 0;
        p.respawnAt = now + CLOUD_PLATFORM_RESPAWN_MS;
        collapsedUnderDog = true;
      }
    } else {
      p.occupiedSince = 0;
    }
  }

  return collapsedUnderDog;
}

function applyHitKnockback() {
  const dog = state.dog;
  const backDir = -dog.facing || -1;
  dog.vx = backDir * HIT_KNOCKBACK_X;
  dog.vy = HIT_KNOCKBACK_Y;
  dog.onGround = false;
  state.hitControlLockUntil = Date.now() + HIT_KNOCKBACK_LOCK_MS;
}

function takeHit(reasonText) {
  const now = Date.now();
  if (state.debugInvincible || now < state.invulnerableUntil || state.mode !== "playing" || fairBusy(levelRuntime)) return;

  const lethal = state.lives <= 1;
  state.lives -= 1;
  renderLives();

  if (lethal) {
    stopBgMusic();
    stopCapeSound();
    stopCapeAmbient();
    stopTornadoSound();
    if (state.levelRespawnsLeft <= 0) {
      state.mode = "gameover";
      playDieSound();
      statusEl.textContent = `${reasonText} GAME OVER. Press Q to restart or tap ▲.`;
    } else {
      state.mode = "dead";
      state.deathAt = now;
      playDieSound();
      statusEl.textContent = `${reasonText} You fainted. Press C to continue (${state.levelRespawnsLeft} left) or Q to quit. Touch: ▲ continue, BARK quit.`;
    }
    return;
  }

  playHitSound();
  state.invulnerableUntil = now + HIT_INVULN_MS;
  applyHitKnockback();
  resolvePlayerPenetration(levelRuntime);
  statusEl.textContent = `${reasonText} Knocked back! Hearts left: ${heartsText()}`;
}

function continueRun() {
  if (state.levelRespawnsLeft <= 0) {
    state.mode = "gameover";
    statusEl.textContent = "GAME OVER. Press Q, Enter, or Space to restart. Touch: tap ▲ to restart.";
    return;
  }
  state.levelRespawnsLeft = Math.max(0, state.levelRespawnsLeft - 1);
  state.lives = MAX_LIVES;
  renderLives();
  stopDieSound();
  stopBgMusic();
  startBgMusic();
  const outlineOnly = state.outlineOnly;
  loadLevel(state.currentLevelIndex, { resetLives: true, preserveRespawns: true });
  state.outlineOnly = outlineOnly; // same level, so it carries over
}

function quitToStart() {
  state.levelRespawnsLeft = LEVEL_RESPAWNS;
  state.lives = MAX_LIVES;
  renderLives();
  stopDieSound();
  stopBgMusic();
  startBgMusic();
  loadLevel(0, { resetLives: true, preserveRespawns: false });
}

function playHitSound() {
  playBufferedSound("assets/hit.wav", { volume: sfxVolume(0.65) });
}

function spawnBarkWave(mode = "forward") {
  const dog = state.dog;
  const now = Date.now();
  const upward = mode === "up";
  const wave = {
    x: upward ? dog.x + dog.w * 0.3 : dog.facing > 0 ? dog.x + dog.w - 6 : dog.x - BARK_WAVE_WIDTH + 6,
    y: upward ? dog.y - 70 : dog.y + 4,
    w: upward ? 70 : BARK_WAVE_WIDTH,
    h: upward ? 120 : BARK_WAVE_HEIGHT,
    dir: upward ? 0 : dog.facing,
    bornAt: now,
    mode,
  };
  state.combat.barkWaves.push(wave);
  state.combat.barkFlashUntil = now + 160;
}

function triggerBark() {
  // Normal bark: short range, no cooldown, two-hit kill on enemies.
  if (state.mode !== "playing") return;
  if (circusTossBall()) return;
  if (throwMailLetter()) return;
  state.combat.barkWaves.push({
    x: state.dog.facing > 0 ? state.dog.x + state.dog.w - 6 : state.dog.x - 60,
    y: state.dog.y + 6,
    w: 60,
    h: 32,
    dir: state.dog.facing,
    bornAt: Date.now(),
    mode: "short",
  });
  state.combat.barkFlashUntil = Date.now() + 140;
  playShortBarkSound();
}

function triggerSuperBark() {
  if (circusTossBall()) return;
  if (throwMailLetter()) return;
  if (triggerTunnelDigBoost()) return;
  if (state.mode !== "playing" || (!barkReady() && !state.toyHeld)) return;

  // If holding a toy, throw it instead of the normal super bark clear.
  if (state.toyHeld) {
    const dir = state.dog.facing > 0 ? 1 : -1;
    state.toyProjectile = {
      x: dir > 0 ? state.dog.x + state.dog.w : state.dog.x - 12,
      y: state.dog.y + 10,
      w: 14,
      h: 10,
      vx: 9 * dir,
    };
    state.toyHeld = false;
    playSuperBarkSound();
    state.combat.barkCooldownUntil = Date.now() + BARK_COOLDOWN_MS;
    statusEl.textContent = `${levelRuntime.name}: Toy launched!`;
    return;
  }

  const now = Date.now();
  playBarkSound(true);
  playSuperBarkSound();
  state.barkWagUntil = now + 650;
  state.combat.barkCooldownUntil = now + BARK_COOLDOWN_MS;

  const camStart = state.cameraX - 40;
  const camEnd = state.cameraX + canvas.width + 40;
  for (const e of levelRuntime.enemies) {
    if (isEnemyAlive(e) && e.x + e.w > camStart && e.x < camEnd) {
      defeatEnemy(e, state.dog.facing * 2.5);
    }
  }
  // Clear projectiles and give a brief freeze + shake.
  state.bossProjectiles = [];
  state.freezeUntil = now + SUPER_BARK_FREEZE_MS;
  state.shakeUntil = now + SUPER_BARK_FREEZE_MS;
  state.shakeIntensity = SUPER_BARK_SHAKE_INTENSITY;
  state.barkBlast = { startedAt: now, duration: SUPER_BARK_BLAST_MS };

  statusEl.textContent = `${levelRuntime.name}: SUPER BARK! Screen clear!`;
  superBarkMailman();
}

function hydrateLevelRuntime(level) {
  const enemyScale = level.giantEnemies ? GIANT_ENEMY_SCALE : 1;
  const boss = level.boss
    ? {
        ...level.boss,
        health: level.boss.maxHealth,
        dead: false,
        dying: false,
        vy: 0,
        vx: 0,
        lastAttackAt: 0,
        phase2: false,
        telegraphUntil: 0,
        telegraphType: null,
        dashUntil: 0,
        dashVx: 0,
      }
    : null;

  return {
    ...level,
    bones: level.bones.map((b) => ({ ...b, taken: false })),
    hearts: (level.hearts || []).map((h) => ({ ...h, taken: false })),
    capes: (level.capes || []).map((c) => ({ ...c, taken: false })),
    enemies: level.enemies.map((e) => ({
      ...e,
      w: e.w * enemyScale,
      h: e.h * enemyScale,
      y: e.y - (e.h * enemyScale - e.h),
      speed: e.speed * (level.giantEnemies ? 0.82 : 1),
      giant: Boolean(level.giantEnemies),
      dying: false,
      dead: false,
      vx: 0,
      vy: 0,
    })),
    spikes: level.spikes.map((s) => ({ ...s })),
    lavaPools: (level.lavaPools || []).map((pool) => ({ ...pool })),
    platforms: level.platforms.map((p) => ({ ...p, active: p.active ?? true, occupiedSince: 0, respawnAt: 0, dugOut: false, digProgress: 0, lastDigParticleAt: 0 })),
    finishFlag: { ...level.finishFlag },
    boss,
    sirens: (level.sirens || []).map((s) => ({ ...s })),
    toys: (level.toys || []).map((t) => ({ ...t })),
    ashtrays: (level.ashtrays || []).map((a) => ({ ...a, nextSneezeAt: 0 })),
    paws: (level.paws || []).map((p) => ({ ...p, taken: false })),
    startPos: level.startPos ? { ...level.startPos } : null,
    underground: Boolean(level.underground),
    worldHeight: level.worldHeight || null,
    lightSwitches: (level.lightSwitches || []).map((s) => ({ ...s, on: false, wasTouching: false, litUntil: 0, rearmLocked: false })),
    darkRevealUntil: 0,
    windNextAt: 0,
    windGustUntil: 0,
    stormStartedAt: 0,
    circusBall: level.circus && !level.circusStages && !level.circusSealGates ? { phase: "station", x: 0, y: 0, vy: 0, vx: 0, balanceMs: 0, lastAt: 0, balancing: false, grounded: false } : null,
    circusStages: level.circusStages ? level.circusStages.map((s) => ({
      ballCount: s.ballCount,
      balanceMs: s.balanceMs,
      station: { ...s.station },
      gate: { ...s.gate, open: false, openedAt: 0 },
      balls: Array.from({ length: s.ballCount }, () => ({ phase: "station", x: 0, y: 0, vy: 0, vx: 0, balanceMs: 0, lastAt: 0, balancing: false, grounded: false, pickupArmed: false })),
      activeIndex: 0,
      complete: false,
    })) : null,
    circusSealGates: level.circusSealGates ? level.circusSealGates.map((sg) => ({
      sealCount: sg.sealCount,
      balanceMs: sg.balanceMs,
      gate: { ...sg.gate, open: false, openedAt: 0 },
      droppedBalls: [],
      stack: [], // balls on Henry's head, bottom one first
      lean: 0, // how far the stack has slipped: 0 centered, -1 or 1 falls off
      leanV: 0,
      slipDir: 1,
      steadyUntil: 0,
      balancingMs: 0,
      balancing: false,
      complete: false,
    })) : null,
    circusActiveSealGate: 0,
    circusActiveStage: 0,
    flameHoops: (level.flameHoops || []).map((h) => ({ ...h })),
    trampolines: (level.trampolines || []).map((t) => ({ ...t, launchedAt: 0, superBounce: false })),
    ballStation: level.ballStation ? { ...level.ballStation } : null,
    mail: level.mailman ? createMailFight() : null,
    bath: level.house ? createBath() : null,
    yard: level.backyard ? { ticks: 0, stink: [] } : null,
    fair: level.stateFair ? createFair() : null,
    lockedGate: level.lockedGate ? { ...level.lockedGate, open: false, openedAt: 0 } : null,
  };
}

let levelRuntime = hydrateLevelRuntime(LEVELS[0]);

function resetPlayerPosition() {
  resetCircusBall(levelRuntime);
  state.dog.x = levelRuntime?.startPos?.x ?? START_X;
  state.dog.y = levelRuntime?.startPos?.y ?? START_Y;
  state.dog.w = FAIR_DOG_W;
  state.dog.vx = 0;
  state.dog.vy = 0;
  state.dog.onGround = false;
  state.superJumpUsed = false;
  state.airJumpsUsed = 0;
  state.lastJumpTapAt = 0;
  state.lastAirJumpConsumedAt = 0;
  state.lastGroundedAt = 0;
  state.superJumpFloatUntil = 0;
  state.idleWagUntil = 0;
  state.barkWagUntil = 0;
  state.sneezeUntil = 0;
  state.sneezeNextAt = Date.now() + 5000;
  state.smokeSneezeRemaining = 0;
  state.smokeSneezeNextAt = 0;
  state.smokeSneezeBurstUntil = 0;
  state.backflipUntil = 0;
  state.backflipNextAt = Date.now() + 6000;
  state.danceUntil = 0;
  state.danceNextAt = Date.now() + 6000;
  state.digUntil = 0;
  state.digNextAt = Date.now() + 7000;
  state.idleNextWagAt = Date.now() + 900;
  state.jumpHeld = false;
  state.jumpHoldStartedAt = 0;
  state.jumpBufferedUntil = 0;
  state.dirtBursts = [];
  state.swimBubbles = [];
  state.swimRightHeld = false;
  state.swimBoostAt = 0;
  state.swimHeld = { left: false, right: false };
  state.swimLastStrokeAt = 0;
  state.swimThrustUntil = 0;
  state.swimThrustDir = 0;
  state.headBump = null;
  state.jumpFreshAt = 0;
  state.trampolineRide = null;
  state.trampolineLateUntil = 0;
  state.tunnelBurstDone = false;
  state.tunnelDigTarget = null;
  state.diggingUp = false;
  state.tunnelDigLastAt = 0;
  state.tunnelDigBoostUntil = 0;
}

function bossStatusText(level) {
  if (!level.boss) return "";
  if (level.boss.dead) return `${level.name}: Boss defeated! Reach the flag.`;
  return `${level.name} BOSS: ${level.boss.name} ${level.boss.health}/${level.boss.maxHealth}`;
}

function levelObjectiveBadges(level) {
  if (!level) return [];
  const badges = [`${level.totalBones} bones`];
  if (moleCount(level)) badges.push(`${moleCount(level)} moles`);
  if (level.stateFair) badges.push("lost piglet");
  if (level.hearts?.length) badges.push("heart pickup");
  if (level.capes?.length) badges.push("super cape");
  if (level.sirens?.length) badges.push("toy vs siren");
  if (level.boss) badges.push(`boss: ${level.boss.name}`);
  return badges;
}

function levelPreviewRows(level) {
  if (!level) return [];
  const pickups = [];
  if (level.hearts?.length) pickups.push("heart pickup");
  if (level.capes?.length) pickups.push("super cape");
  if (level.sirens?.length) pickups.push("toy toss");
  if (level.house) pickups.push("zoomies from the bathtub and towels");
  if (level.stateFair) pickups.push("3 hot dogs that make Henry long");

  const threats = level.house ? ["toy bricks", "robot vacuums", "mice"] : level.backyard ? ["moles", "squirrels", "opossums", "raccoons", "skunks"] : level.stateFair ? ["geese", "goats", "raccoons", "pitchforks"] : ["spikes", "giant corgi patrols"];
  if (level.tunnel) threats.push("dirt walls");
  if (level.sirens?.length) threats.push("siren slowdown");
  if (level.boss) threats.push(level.boss.name);

  const goal = level.mailman
    ? "knock down the mailman • return the letters • rip his shorts"
    : level.boss
    ? `${level.totalBones} bones • defeat ${level.boss.name} • finish flag`
    : `${level.totalBones} bones${moleCount(level) ? ` • jump on ${moleCount(level)} moles` : ""}${level.stateFair ? " • take the piglet home" : ""} + finish flag`;

  const rows = [
    { label: "Goal", value: goal },
    { label: "Pickups", value: pickups.length ? pickups.join(" • ") : "no special pickup this round" },
    { label: "Watch for", value: threats.join(" • ") },
  ];

  if (level.tunnel) {
    rows.push({ label: "Dig", value: level.underground ? "hold ↓ to dig • ↓ + jump digs up • add BARK to chew faster" : "hold ↓ to dig • add BARK to chew faster" });
  }

  return rows;
}

function roundedRectPath(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawInfoChip(x, y, text, options = {}) {
  const paddingX = options.paddingX ?? 12;
  ctx.save();
  ctx.font = options.font ?? "16px 'Roboto', system-ui";
  const width = ctx.measureText(text).width + paddingX * 2;
  const height = options.height ?? 32;
  const radius = options.radius ?? 14;
  const bg = options.bg ?? "rgba(9, 22, 44, 0.82)";
  const border = options.border ?? "rgba(159, 229, 255, 0.45)";
  const color = options.color ?? "#f8fdff";

  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  roundedRectPath(x, y, width, height, radius);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + paddingX, y + height / 2 + 1);
  ctx.restore();
  return width;
}

function drawCenteredChipRow(y, items, options = {}) {
  if (!items?.length) return;
  ctx.save();
  ctx.font = options.font ?? "15px 'Roboto', system-ui";
  const gap = options.gap ?? 10;
  const paddingX = options.paddingX ?? 12;
  const widths = items.map((item) => ctx.measureText(item).width + paddingX * 2);
  const totalWidth = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, items.length - 1);
  let chipX = canvas.width / 2 - totalWidth / 2;
  ctx.restore();

  items.forEach((item, index) => {
    chipX += drawInfoChip(chipX, y, item, options);
    if (index < items.length - 1) chipX += gap;
  });
}

function drawStartPromptCard(y, text, hint = "") {
  const pulse = (Math.sin(Date.now() / 280) + 1) / 2;
  ctx.save();
  ctx.font = "bold 20px 'Roboto', system-ui";
  const paddingX = 22;
  const hintPaddingX = 18;
  const primaryWidth = ctx.measureText(text).width + paddingX * 2;
  ctx.font = "13px 'Roboto', system-ui";
  const hintWidth = hint ? ctx.measureText(hint).width + hintPaddingX * 2 : 0;
  const width = Math.max(primaryWidth, hintWidth);
  const height = hint ? 62 : 44;
  const x = canvas.width / 2 - width / 2;

  ctx.shadowColor = `rgba(120, 225, 255, ${0.18 + pulse * 0.24})`;
  ctx.shadowBlur = 16 + pulse * 10;
  ctx.fillStyle = "rgba(9, 22, 44, 0.9)";
  ctx.strokeStyle = `rgba(159, 229, 255, ${0.45 + pulse * 0.35})`;
  ctx.lineWidth = 2;
  roundedRectPath(x, y, width, height, 18);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#eafcff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 20px 'Roboto', system-ui";
  ctx.fillText(text, canvas.width / 2, y + (hint ? 21 : height / 2) + 1);
  if (hint) {
    ctx.fillStyle = "rgba(224, 245, 255, 0.86)";
    ctx.font = "13px 'Roboto', system-ui";
    ctx.fillText(hint, canvas.width / 2, y + 46);
  }
  ctx.restore();
}

function drawLevelPreviewCard(x, y, level) {
  const rows = levelPreviewRows(level);
  if (!rows.length) return;

  const width = 540;
  const rowGap = 28;
  const height = Math.max(150, 92 + rows.length * rowGap);

  ctx.save();
  ctx.fillStyle = "rgba(8, 16, 32, 0.9)";
  ctx.strokeStyle = "rgba(121, 225, 255, 0.34)";
  ctx.lineWidth = 2;
  roundedRectPath(x, y, width, height, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  roundedRectPath(x + 14, y + 14, width - 28, height - 28, 16);
  ctx.fill();

  ctx.fillStyle = "#ecfbff";
  ctx.font = "bold 17px 'Roboto', system-ui";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Level preview", x + 20, y + 22);

  rows.forEach((row, index) => {
    const rowY = y + 52 + index * rowGap;
    ctx.fillStyle = "#79e1ff";
    ctx.font = "bold 14px 'Roboto', system-ui";
    ctx.fillText(`${row.label}:`, x + 20, rowY);

    ctx.fillStyle = "#f6fbff";
    ctx.font = "14px 'Roboto', system-ui";
    ctx.fillText(row.value, x + 116, rowY);
  });

  ctx.fillStyle = "rgba(210, 240, 255, 0.82)";
  ctx.font = "13px 'Roboto', system-ui";
  ctx.fillText("Each level still restocks 3 continues before you jump in.", x + 20, y + 52 + rows.length * rowGap + 7);

  const pulse = (Math.sin(Date.now() / 280) + 1) / 2;
  const promptY = y + height - 34;
  const promptX = x + 20;
  const promptW = width - 40;
  const promptH = 28;
  ctx.shadowColor = `rgba(120, 225, 255, ${0.14 + pulse * 0.18})`;
  ctx.shadowBlur = 12 + pulse * 6;
  ctx.fillStyle = "rgba(10, 26, 50, 0.95)";
  ctx.strokeStyle = `rgba(159, 229, 255, ${0.32 + pulse * 0.24})`;
  ctx.lineWidth = 1.5;
  roundedRectPath(promptX, promptY, promptW, promptH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#eafcff";
  ctx.font = "bold 13px 'Roboto', system-ui";
  ctx.textAlign = "center";
  ctx.fillText("▶ Press Enter / Space / W / ↑ or tap ▲ to start this level", x + width / 2, promptY + promptH / 2 + 1);
  ctx.restore();
}

function loadLevel(index, options = {}) {
  const { resetLives = false, preserveRespawns = false } = options;

  if (mobileControlState.enabled) {
    resetMobileTrackedTouches();
    clearMobileDirectionalInput();
    clearMobileJumpReleaseTimeout();
    clearMobileCenterTapTimeout();
    mobileControlState.lastCenterTapAt = 0;
    handleJumpRelease();
  }
  state.currentLevelIndex = index;
  state.mode = "title";
  state.levelTitleUntil = Date.now() + LEVEL_TITLE_MS;
  state.cameraX = 0; state.cameraY = 0;

  if (!preserveRespawns) state.levelRespawnsLeft = LEVEL_RESPAWNS;

  stopCapeSound();
  stopCapeAmbient();

  levelRuntime = hydrateLevelRuntime(LEVELS[index]);
  state.totalBones = levelRuntime.totalBones;
  state.bonesCollected = 0;
  state.debugInvincible = false;
  state.rainbowInvincible = false;
  state.outlineOnly = false;
  state.invincibilityNoticeUntil = 0;
  state.combat.barkWaves = [];
  state.combat.barkCooldownUntil = 0;
  state.invulnerableUntil = 0;
  state.hitControlLockUntil = 0;
  state.capeUntil = 0;
  state.pawUntil = 0;
  state.bossProjectiles = [];
  state.airJumpsUsed = 0;
  state.lastJumpTapAt = 0;
  state.lastAirJumpConsumedAt = 0;
  state.jumpPressedThisFrame = false;
  state.jumpBufferedUntil = 0;
  state.lastGroundedAt = 0;
  state.sirenSlowUntil = 0;
  state.toyHeld = false;
  state.toyProjectile = null;
  state.sneezeUntil = 0;
  state.sneezeNextAt = Date.now() + 5000;
  state.smokeSneezeRemaining = 0;
  state.smokeSneezeNextAt = 0;
  state.smokeSneezeBurstUntil = 0;
  state.backflipUntil = 0;
  state.backflipNextAt = Date.now() + 6000;
  state.danceUntil = 0;
  state.danceNextAt = Date.now() + 6000;
  state.pauseOptionIndex = 0;
  stopCapeSound();
  stopTornadoSound();

  if (resetLives) state.lives = MAX_LIVES;
  renderLives();

  resetPlayerPosition();
  const bossHint = levelRuntime.boss ? " Boss first." : "";
  setBgTrack(levelMusicProfile(levelRuntime).src);
  // Load the cape track early so it starts the moment a cape is picked up.
  if (levelRuntime.capes?.length) loadAudioBuffer(CAPE_MUSIC).catch(() => {});

  statusEl.textContent = levelRuntime.mail ? `${levelRuntime.name}: The Mailman` : `${levelRuntime.name}: ${state.totalBones} bones.${bossHint}`;
}

function startGame() {
  resetGame();
}

function beginLevelPlay() {
  if (state.mode !== "title") return;
  if (mobileControlState.enabled) {
    resetMobileTrackedTouches();
    clearMobileDirectionalInput();
    clearMobileJumpReleaseTimeout();
    clearMobileCenterTapTimeout();
    mobileControlState.lastCenterTapAt = 0;
    handleJumpRelease();
  }
  state.mode = "playing";
  if (levelRuntime.windGusts) {
    levelRuntime.windNextAt = Date.now() + WIND_INITIAL_DELAY_MS;
    levelRuntime.windGustUntil = 0;
  }
  if (levelRuntime.storm) levelRuntime.stormStartedAt = Date.now();
  const bossHint = levelRuntime.boss ? ` • BOSS LEVEL: ${levelRuntime.boss.name}` : "";
  statusEl.textContent = levelRuntime.mail
    ? `${levelRuntime.name}: Jump and bark at the mailman to knock him down!`
    : `${levelRuntime.name}: Collect ${state.totalBones} bones and reach the flag!${bossHint}`;
}

function resetGame() {
  loadLevel(0, { resetLives: true });
}

function startLevelCelebration() {
  const dog = state.dog;
  state.mode = "celebrating";
  state.pendingNextLevel = state.currentLevelIndex + 1;
  state.keys.left = false;
  state.keys.right = false;
  state.keys.jump = false;
  state.keys.down = false;
  state.bossProjectiles = [];
  stopCapeSound();
  stopCapeAmbient();
  stopTornadoSound();
  statusEl.textContent = `${levelRuntime.name} clear! Good dog celebration!`;

  // Finishing in mid-air: let him land first, then start barking.
  state.finishLanding = !dog.onGround && hasFloorBelow(levelRuntime, dog);
  state.finishLandingUntil = Date.now() + FINISH_LANDING_MAX_MS;
  if (!state.finishLanding) beginCelebrationBark();
}

function beginCelebrationBark() {
  state.finishLanding = false;
  state.celebrateUntil = Date.now() + LEVEL_CELEBRATE_MS;
  state.celebrationBurstAt = Date.now();
  state.dog.vx = 0;
  state.dog.vy = 0;
  playLevelClearSound();
}

function isFinishLanding() {
  return state.mode === "celebrating" && state.finishLanding;
}

function hasFloorBelow(level, dog, x = dog.x) {
  if (level.water) return true; // the seabed runs the whole way
  return level.platforms.some((p) => isPlatformSolid(p) && x < p.x + p.w && x + dog.w > p.x && p.y >= dog.y + dog.h);
}

// Carry the jump through to the floor with the level's own gravity. Nothing can hurt him here.
function updateFinishLanding(level, dog) {
  if (Date.now() < state.capeUntil) {
    dog.vy = Math.min(7, dog.vy + GRAVITY * 0.35);
  } else if (level.water) {
    dog.vy = Math.min(WATER_MAX_VY, (dog.vy + WATER_GRAVITY) * 0.98);
  } else {
    const gravity = GRAVITY * (level.moon ? MOON_GRAVITY_FACTOR : 1);
    dog.vy += Date.now() < state.superJumpFloatUntil ? gravity * SUPER_JUMP_FLOAT_GRAVITY_FACTOR : gravity;
    if (level.moon) dog.vy = Math.min(dog.vy, MOON_MAX_FALL_SPEED);
  }

  dog.vx *= FINISH_LANDING_DRAG;
  const nextX = Math.max(0, Math.min(level.worldWidth - dog.w, dog.x + dog.vx));
  // Never drift out over a gap.
  if (hasFloorBelow(level, dog, nextX)) dog.x = nextX;
  else dog.vx = 0;

  dog.y += dog.vy;
  landOnPlatforms(level, dog);
  resolvePlayerPenetration(level);
  keepInsideWater(level, dog, Date.now());
  followDogWithCamera(level, dog);

  if (dog.onGround || Date.now() >= state.finishLandingUntil) beginCelebrationBark();
}

function landOnPlatforms(level, dog) {
  dog.onGround = false;
  state.supportingPlatform = null;
  for (const p of level.platforms) {
    if (!isPlatformSolid(p)) continue;
    const wasAbove = dog.y + dog.h - dog.vy <= p.y + (p.lift || 0); // a rising cart comes up to meet him
    if (intersects(dog, p) && dog.vy >= 0 && wasAbove) {
      dog.y = p.y - dog.h;
      dog.vy = 0;
      dog.onGround = true;
      state.lastGroundedAt = Date.now();
      state.superJumpUsed = false;
      state.supportingPlatform = p;
    }
  }
}

function standOnScreenBottom(level, dog, now) {
  if (!state.rainbowInvincible) return;
  const floorY = level.underground ? level.worldHeight : canvas.height;
  if (dog.y + dog.h < floorY) return;
  dog.y = floorY - dog.h;
  dog.vy = Math.min(0, dog.vy);
  dog.onGround = true;
  state.lastGroundedAt = now;
  state.superJumpUsed = false;
}

function followDogWithCamera(level, dog) {
  if (level.fair) {
    followFairDog(level, dog);
    return;
  }
  const targetCam = dog.x - canvas.width * 0.35;
  state.cameraX = Math.max(0, Math.min(level.worldWidth - canvas.width, targetCam));
  if (level.underground) {
    const targetCamY = dog.y - canvas.height * 0.42;
    state.cameraY = Math.max(0, Math.min(level.worldHeight - canvas.height, targetCamY));
  } else if (level.circus) {
    // The big top is taller than the screen: follow Henry up when a trampoline launches him.
    state.cameraY = Math.min(0, dog.y - CIRCUS_CAMERA_TOP);
  } else if (level.bath) {
    followHouseDog(level, dog);

  } else {
    state.cameraY = 0;
  }
}

function updateBoss(level, dog) {
  const boss = level.boss;
  if (!boss || boss.dead) return;
  if (level.mail) {
    updateMailman(level, dog);
    return;
  }

  if (boss.dying) {
    boss.vy += ENEMY_DEATH_GRAVITY;
    boss.y += boss.vy;
    if (boss.y > canvas.height + 100) boss.dead = true;
    return;
  }

  if (!boss.phase2 && boss.health <= boss.maxHealth * BOSS_PHASE2_HEALTH_FACTOR) {
    boss.phase2 = true;
    statusEl.textContent = `${level.name}: ${boss.name} is enraged! Phase 2!`;
  }

  const now = Date.now();

  if (now < boss.dashUntil) {
    boss.x += boss.dashVx;
  } else {
    boss.x += boss.speed * (boss.phase2 ? 1.35 : 1) * boss.dir;
  }

  if (boss.x < boss.minX) {
    boss.x = boss.minX;
    boss.dir = 1;
  }
  if (boss.x + boss.w > boss.maxX) {
    boss.x = boss.maxX - boss.w;
    boss.dir = -1;
  }

  if (intersects(dog, boss)) {
    const previousDogBottom = dog.y + dog.h - dog.vy;
    const stompedFromAbove =
      dog.vy >= STOMP_DESCENT_MIN && previousDogBottom <= boss.y + STOMP_TOP_MARGIN && dog.y + dog.h <= boss.y + boss.h;

    if (stompedFromAbove) {
      dog.y = boss.y - dog.h;
      dog.vy = STOMP_BOUNCE_VELOCITY;
      dog.onGround = false;
      boss.health = state.rainbowInvincible ? 0 : boss.health - 1;
      playKillSound();
      statusEl.textContent = `${level.name}: ${boss.name} HP ${Math.max(0, boss.health)}/${boss.maxHealth}`;
      if (boss.health <= 0) {
        boss.dying = true;
        boss.vy = -2.4;
        statusEl.textContent = `${level.name}: ${boss.name} defeated! Reach the flag!`;
      }
    } else if (state.rainbowInvincible) {
      boss.health = 0;
      boss.dying = true;
      boss.vy = -2.4;
      playKillSound();
      statusEl.textContent = `${level.name}: ${boss.name} defeated! Reach the flag!`;
    } else {
      takeHit(now < boss.dashUntil ? `${boss.name} dash-slammed you!` : `${boss.name} rammed you!`);
    }
  }

  if (boss.health <= 0) return;

  const cooldown = boss.phase2 ? BOSS_ATTACK_COOLDOWN_MS * 0.7 : BOSS_ATTACK_COOLDOWN_MS;
  const telegraphing = now < boss.telegraphUntil;

  if (!telegraphing && now >= boss.telegraphUntil && boss.telegraphType) {
    if (boss.telegraphType === "dash") {
      const targetDir = dog.x + dog.w / 2 >= boss.x + boss.w / 2 ? 1 : -1;
      boss.dir = targetDir;
      boss.dashVx = targetDir * BOSS_DASH_SPEED;
      boss.dashUntil = now + BOSS_DASH_DURATION_MS;
    } else {
      const dx = dog.x + dog.w / 2 - (boss.x + boss.w / 2);
      const dy = dog.y + dog.h / 2 - (boss.y + boss.h / 2);
      const len = Math.max(1, Math.hypot(dx, dy));
      const baseSpeed = boss.phase2 ? BOSS_PROJECTILE_SPEED * 1.15 : BOSS_PROJECTILE_SPEED;
      const spawnProjectile = (spreadY = 0) => {
        state.bossProjectiles.push({
          x: boss.x + boss.w / 2,
          y: boss.y + 10,
          w: 20,
          h: 14,
          vx: (dx / len) * baseSpeed,
          vy: (dy / len) * baseSpeed * 0.65 + spreadY,
          bornAt: now,
        });
      };

      spawnProjectile(0);
      if (boss.phase2) {
        spawnProjectile(-1.15);
        spawnProjectile(1.15);
      }
    }

    boss.telegraphType = null;
  }

  if (!boss.telegraphType && now - boss.lastAttackAt > cooldown) {
    boss.lastAttackAt = now;
    const chooseDash = boss.phase2 && Math.random() < 0.48;
    boss.telegraphType = chooseDash ? "dash" : "projectile";
    boss.telegraphUntil = now + (chooseDash ? BOSS_DASH_TELEGRAPH_MS : BOSS_TELEGRAPH_MS);
  }
}

function updateSirens(level) {
  const now = Date.now();
  const camStart = state.cameraX;
  const camEnd = state.cameraX + canvas.width;
  let activeSlowUntil = 0;
  let anySirenSounding = false;

  for (const s of level.sirens || []) {
    if (s.disabled) continue;

    const onScreen = s.x + s.w > camStart && s.x < camEnd;
    if (!onScreen) {
      s.countdownStart = null;
      s.soundingUntil = 0;
      continue;
    }

    if (s.countdownStart === null && s.soundingUntil <= now) {
      s.countdownStart = now;
      statusEl.textContent = "Noon Siren! Throw the toy to defeat the paralyzing howl-inducing machine!";
      state.sirenOverlayUntil = now + 3000;
    }

    if (s.countdownStart && s.soundingUntil <= now && now - s.countdownStart >= SIREN_COUNTDOWN_MS) {
      s.soundingUntil = now + SIREN_SOUND_MS;
      playTornadoSound();
      statusEl.textContent = "Noon Siren! Throw the toy to defeat the paralyzing howl-inducing machine!";
      state.sirenOverlayUntil = now + 3000;
    }

    if (s.soundingUntil > now) {
      activeSlowUntil = Math.max(activeSlowUntil, s.soundingUntil);
      anySirenSounding = true;
    }
  }

  if (activeSlowUntil > state.sirenSlowUntil) state.sirenSlowUntil = activeSlowUntil;
  if (!anySirenSounding) {
    state.sirenSlowUntil = 0;
    stopTornadoSound();
  }
}

function updateToyProjectile(level) {
  if (!state.toyProjectile) return;
  const p = state.toyProjectile;
  p.x += p.vx;

  for (const s of level.sirens || []) {
    if (s.disabled) continue;
    if (intersects(p, s)) {
      s.disabled = true;
      s.soundingUntil = 0;
      s.countdownStart = null;
      state.sirenSlowUntil = 0;
      state.toyProjectile = null;
      stopTornadoSound();
      statusEl.textContent = `${level.name}: Siren disabled!`;
      return;
    }
  }

  if (p.x < state.cameraX - 200 || p.x > level.worldWidth + 200) {
    state.toyProjectile = null;
    // A miss puts the toy back where he found it.
    for (const t of level.toys || []) t.taken = false;
    statusEl.textContent = `${level.name}: Missed! The toy is back where you found it.`;
  }
}

function updateLightSwitches(level) {
  if (!level.dark || !level.lightSwitches?.length) return;

  const now = Date.now();
  if (level.darkRevealUntil && now >= level.darkRevealUntil) {
    level.darkRevealUntil = 0;
    for (const light of level.lightSwitches) {
      light.on = false;
      light.litUntil = 0;
    }
  }

  for (const light of level.lightSwitches) {
    const touching = intersects(state.dog, light);
    if (!touching && !light.on && level.darkRevealUntil <= now) {
      light.rearmLocked = false;
    }
    if (touching && !light.rearmLocked) {
      light.on = true;
      light.litUntil = now + DARK_SWITCH_REVEAL_MS;
      light.rearmLocked = true;
      level.darkRevealUntil = now + DARK_SWITCH_REVEAL_MS;
      statusEl.textContent = `${level.name}: Lights on for 5 seconds!`;
    }
    light.wasTouching = touching;
  }
}

function updateWindGustCycle(level, now) {
  if (!level.windGusts) return false;
  if (!level.windNextAt) level.windNextAt = now + WIND_INITIAL_DELAY_MS;
  if (now >= level.windNextAt) {
    level.windGustUntil = now + WIND_GUST_MS;
    level.windNextAt = now + WIND_INTERVAL_MS;
  }
  return now < level.windGustUntil;
}

// ---- Level 15: circus ----
const CIRCUS_BALANCE_MS = 3000;
const CIRCUS_BALL_R = 8;
const CIRCUS_TOSS_VY = -10;
const CIRCUS_BALL_GRAVITY = 0.5;
const CIRCUS_CATCH_X = 26;
const CIRCUS_ROLL_SPEED = 3;
// Head balancing, by number of balls. Speeds are in leans per second, where 1 lean is a fall.
const CIRCUS_BALANCE = [
  { slip: 0.12, grow: 0.5, push: 1.4, grip: 9, steadyMs: 700 },
  { slip: 0.17, grow: 0.75, push: 1.6, grip: 7, steadyMs: 450 },
  { slip: 0.22, grow: 1.0, push: 1.8, grip: 5.5, steadyMs: 250 },
];
const CIRCUS_CENTER_ZONE = 0.14;
const CIRCUS_SHUFFLE_FACTOR = 0.4;
// Henry only balances this close to the gate, which keeps the gate on screen.
const CIRCUS_GATE_VIEW = 540;
const CIRCUS_BALL_COLORS = ["#ffd34d", "#5ee8ff", "#ff6ebf"];
const CIRCUS_BALL_STROKES = ["#d63b4f", "#1a8fa8", "#c43d8a"];

function circusHeadTop(dog = state.dog) {
  return dog.y + dog.h - dog.w;
}

function circusNosePoint(dog = state.dog, vertical = false) {
  if (vertical) return { x: dog.x + dog.w / 2, y: circusHeadTop(dog) - CIRCUS_BALL_R };
  return { x: dog.facing > 0 ? dog.x + dog.w - 12 : dog.x + 12, y: dog.y - CIRCUS_BALL_R + 4 };
}

function circusBallRect(cb) {
  return { x: cb.x - CIRCUS_BALL_R, y: cb.y - CIRCUS_BALL_R, w: CIRCUS_BALL_R * 2, h: CIRCUS_BALL_R * 2 };
}

function circusGetActiveStage(level) {
  const stages = level?.circusStages;
  if (!stages) return null;
  const idx = level.circusActiveStage ?? 0;
  return idx < stages.length ? stages[idx] : null;
}

function circusGetActiveBall(level) {
  const stage = circusGetActiveStage(level);
  if (!stage || stage.complete) return null;
  return stage.balls[stage.activeIndex] ?? null;
}

function resetCircusBall(level) {
  if (level?.circusSealGates) {
    const idx = level.circusActiveSealGate ?? 0;
    const sg = level.circusSealGates[idx];
    if (sg && !sg.complete) {
      sg.balancing = false;
      sg.balancingMs = 0;
      sg.lean = 0;
      sg.leanV = 0;
    }
    return;
  }
  if (level?.circusStages) {
    for (const stage of level.circusStages) {
      if (stage.complete) continue;
      for (const b of stage.balls) {
        if (b.phase === "done") continue;
        b.phase = "station";
        b.balancing = false;
        b.grounded = false;
        b.balanceMs = 0;
        b.vy = 0;
        b.vx = 0;
      }
      stage.activeIndex = 0;
    }
    return;
  }
  const cb = level?.circusBall;
  if (!cb || cb.phase === "done") return;
  cb.phase = "station";
  cb.balancing = false;
  cb.grounded = false;
  cb.balanceMs = 0;
  cb.vy = 0;
  cb.vx = 0;
}

function circusTossBall() {
  const level = levelRuntime;
  if (!level?.circus || state.mode !== "playing") return false;
  let cb;
  if (level.circusStages) {
    const stage = circusGetActiveStage(level);
    if (!stage || stage.complete) return false;
    cb = stage.balls.find((b) => b.phase === "held" || b.phase === "nose");
  } else {
    cb = level?.circusBall;
  }
  if (!cb) return false;
  if (cb.phase !== "held" && cb.phase !== "nose") return false;
  const balancing = cb.phase === "nose";
  const nose = circusNosePoint(state.dog, balancing);
  cb.phase = "tossed";
  cb.balancing = balancing;
  cb.x = nose.x;
  cb.y = nose.y;
  cb.vy = CIRCUS_TOSS_VY;
  playSuperBarkSound();
  return true;
}

function circusStageDrop(level, stage, message) {
  for (const b of stage.balls) {
    if (b.phase === "done") continue;
    b.phase = "station";
    b.balancing = false;
    b.grounded = false;
    b.pickupArmed = false;
    b.balanceMs = 0;
    b.vy = 0;
    b.vx = 0;
  }
  stage.activeIndex = 0;
  statusEl.textContent = `${level.name}: ${message}`;
}

function circusDrop(level, cb, message) {
  if (level.circusStages) {
    const stage = circusGetActiveStage(level);
    if (stage) { circusStageDrop(level, stage, message); return; }
  }
  cb.phase = "dropped";
  cb.balancing = false;
  cb.grounded = false;
  cb.pickupArmed = false;
  cb.balanceMs = 0;
  cb.vy = 0;
  cb.vx = 0;
  statusEl.textContent = `${level.name}: ${message}`;
}

function circusCompleteBalance(level, cb, now) {
  if (level.circusStages) {
    const stage = circusGetActiveStage(level);
    if (!stage) return;
    for (const b of stage.balls) { b.phase = "done"; b.balancing = false; }
    stage.complete = true;
    stage.gate.open = true;
    stage.gate.openedAt = now;
    const idx = level.circusActiveStage ?? 0;
    if (idx + 1 < level.circusStages.length) {
      level.circusActiveStage = idx + 1;
      const next = level.circusStages[idx + 1];
      statusEl.textContent = `${level.name}: Gate ${idx + 1} open! ${next.ballCount} ball${next.ballCount > 1 ? "s" : ""} next`;
    } else {
      statusEl.textContent = `${level.name}: Final gate open!`;
    }
    playBoneSound();
    return;
  }
  cb.phase = "done";
  cb.balancing = false;
  cb.balanceMs = CIRCUS_BALANCE_MS;
  const gate = level.lockedGate;
  if (gate && !gate.open) {
    gate.open = true;
    gate.openedAt = now;
  }
  statusEl.textContent = `${level.name}: Gate open!`;
  playBoneSound();
}

function circusTickBalance(level, cb, dt, now) {
  if (level.circusStages) {
    const stage = circusGetActiveStage(level);
    if (!stage) return;
    stage.balls[0].balanceMs += dt;
    if (stage.balls[0].balanceMs >= stage.balanceMs) circusCompleteBalance(level, cb, now);
    return;
  }
  cb.balanceMs += dt;
  if (cb.balanceMs >= CIRCUS_BALANCE_MS) circusCompleteBalance(level, cb, now);
}

function circusAllBallsOnNose(stage) {
  return stage.balls.every((b) => b.phase === "nose" || b.phase === "done");
}

function updateCircusStage(level, stage, now) {
  const dog = state.dog;
  const activeBall = stage.balls[stage.activeIndex];
  if (!activeBall || stage.complete) return;
  const dt = Math.min(64, now - (activeBall.lastAt || now));
  for (const b of stage.balls) b.lastAt = now;
  const frames = dt / 16.67;
  const upHeld = state.keys.jump;
  const onGround = dog.onGround;
  const dropMessage = `Ball dropped. Pick ${stage.ballCount > 1 ? "them" : "it"} up again`;
  const allOnNose = circusAllBallsOnNose(stage);

  if (activeBall.phase === "station" && intersects(dog, stage.station)) {
    activeBall.phase = "held";
    activeBall.balanceMs = 0;
    const picked = stage.activeIndex + 1;
    if (picked < stage.ballCount) {
      statusEl.textContent = `${level.name}: Ball ${picked}/${stage.ballCount}. Hold Up to balance`;
    } else {
      statusEl.textContent = `${level.name}: All ${stage.ballCount} balls! Hold Up to balance for ${stage.balanceMs / 1000}s`;
    }
  }

  if (activeBall.phase === "dropped") {
    activeBall.x += activeBall.vx * frames;
    activeBall.vx *= Math.pow(0.9, frames);
    if (Math.abs(activeBall.vx) < 0.05) activeBall.vx = 0;
    activeBall.x = Math.max(CIRCUS_BALL_R, Math.min(level.worldWidth - CIRCUS_BALL_R, activeBall.x));
    if (!activeBall.grounded) {
      activeBall.vy += CIRCUS_BALL_GRAVITY * frames;
      activeBall.y += activeBall.vy * frames;
      const floorY = level.platforms[0].y - CIRCUS_BALL_R;
      if (activeBall.y >= floorY) {
        activeBall.y = floorY;
        activeBall.vy = 0;
        activeBall.grounded = true;
      }
    } else if (!intersects(dog, circusBallRect(activeBall))) {
      activeBall.pickupArmed = true;
    } else if (activeBall.pickupArmed) {
      activeBall.phase = "held";
      activeBall.grounded = false;
      activeBall.pickupArmed = false;
      activeBall.vx = 0;
      statusEl.textContent = `${level.name}: Picked up ball ${stage.activeIndex + 1}/${stage.ballCount}`;
    }
  }

  if (activeBall.phase === "held") {
    const nose = circusNosePoint(dog, false);
    activeBall.x = nose.x;
    activeBall.y = nose.y;
    if (onGround && upHeld) {
      activeBall.phase = "nose";
      activeBall.balancing = true;
      activeBall.balanceMs = 0;
      state.jumpBufferedUntil = 0;
      if (stage.activeIndex + 1 < stage.ballCount) {
        stage.activeIndex++;
        statusEl.textContent = `${level.name}: Balancing ${stage.activeIndex}/${stage.ballCount}. Walk to the stand for the next ball`;
      } else {
        statusEl.textContent = `${level.name}: Balancing ${stage.ballCount} ball${stage.ballCount > 1 ? "s" : ""}! Hold steady for ${stage.balanceMs / 1000}s`;
      }
    }
  }

  if (allOnNose && !stage.complete) {
    state.jumpBufferedUntil = 0;
    if (!onGround || !upHeld) {
      circusStageDrop(level, stage, dropMessage);
    } else {
      circusTickBalance(level, null, dt, now);
    }
    for (const b of stage.balls) {
      if (b.phase !== "nose") continue;
      const nose = circusNosePoint(dog, true);
      const idx = stage.balls.indexOf(b);
      b.x = nose.x + (idx - (stage.ballCount - 1) / 2) * (CIRCUS_BALL_R * 2.4);
      b.y = nose.y - idx * (CIRCUS_BALL_R * 1.6);
    }
  }

  if (activeBall.phase === "nose" && !allOnNose) {
    state.jumpBufferedUntil = 0;
    const nose = circusNosePoint(dog, true);
    const idx = stage.balls.indexOf(activeBall);
    activeBall.x = nose.x + (idx - (stage.ballCount - 1) / 2) * (CIRCUS_BALL_R * 2.4);
    activeBall.y = nose.y - idx * (CIRCUS_BALL_R * 1.6);
    if (!onGround || !upHeld) {
      circusStageDrop(level, stage, dropMessage);
    }
    for (const b of stage.balls) {
      if (b === activeBall || b.phase !== "nose") continue;
      const bi = stage.balls.indexOf(b);
      b.x = nose.x + (bi - (stage.ballCount - 1) / 2) * (CIRCUS_BALL_R * 2.4);
      b.y = nose.y - bi * (CIRCUS_BALL_R * 1.6);
    }
  }

  if (activeBall.phase === "tossed") {
    if (activeBall.balancing) {
      state.jumpBufferedUntil = 0;
      if (!onGround || !upHeld) {
        circusStageDrop(level, stage, dropMessage);
      } else {
        if (allOnNose) circusTickBalance(level, null, dt, now);
        if (activeBall.phase === "tossed") {
          const nose = circusNosePoint(dog, true);
          activeBall.vy += CIRCUS_BALL_GRAVITY * frames;
          activeBall.y += activeBall.vy * frames;
          if (activeBall.vy > 0 && activeBall.y >= nose.y) {
            activeBall.y = nose.y;
            activeBall.vy = 0;
            activeBall.phase = "nose";
          }
        }
      }
    } else {
      const nose = circusNosePoint(dog, false);
      activeBall.vy += CIRCUS_BALL_GRAVITY * frames;
      activeBall.y += activeBall.vy * frames;
      if (activeBall.vy > 0 && activeBall.y >= nose.y) {
        if (Math.abs(activeBall.x - nose.x) < CIRCUS_CATCH_X) {
          activeBall.phase = "held";
          activeBall.x = nose.x;
          activeBall.y = nose.y;
          activeBall.vy = 0;
          statusEl.textContent = `${level.name}: Caught. Hold Up to balance`;
        } else {
          circusStageDrop(level, stage, "Missed. Pick the ball up and try again");
        }
      }
    }
  }
}

function circusActiveSealGate(level) {
  return level?.circusSealGates?.[level.circusActiveSealGate ?? 0] ?? null;
}

// Where ball i of the stack sits. Centered balls share one x; a slipping stack bends over sideways.
function circusStackPoint(sg, i, dog = state.dog) {
  const slide = sg.lean * 0.95;
  let x = dog.x + dog.w / 2 + Math.sin(slide) * 15;
  let y = circusHeadTop(dog) - CIRCUS_BALL_R + (1 - Math.cos(slide)) * 15;
  for (let n = 1; n <= i; n++) {
    const bend = sg.lean * (0.35 + n * 0.25);
    x += Math.sin(bend) * CIRCUS_BALL_R * 2;
    y -= Math.cos(bend) * CIRCUS_BALL_R * 2;
  }
  return { x, y };
}

function circusStartSealBalance(level, sg, now) {
  sg.balancing = true;
  sg.balancingMs = 0;
  sg.lean = 0;
  sg.leanV = 0;
  sg.slipDir = Math.random() < 0.5 ? -1 : 1;
  sg.steadyUntil = now + 500;
  state.jumpBufferedUntil = 0;
  statusEl.textContent = `${level.name}: Move the way the ball${sg.sealCount > 1 ? "s slip" : " slips"} for ${sg.balanceMs / 1000}s to open the gate`;
}

function circusDropStack(level, sg, now) {
  const dir = Math.sign(sg.lean) || sg.slipDir;
  sg.stack.forEach((ball, i) => {
    const at = circusStackPoint(sg, i);
    ball.x = at.x;
    ball.y = at.y;
    ball.vx = dir * (2 + i * 0.7);
    ball.vy = -2;
    ball.picked = false;
    ball.armedAt = now + 700;
  });
  const many = sg.stack.length > 1;
  sg.stack = [];
  sg.balancing = false;
  sg.balancingMs = 0;
  sg.lean = 0;
  sg.leanV = 0;
  playHitSound();
  statusEl.textContent = `${level.name}: Dropped! Pick the ball${many ? "s" : ""} up and try again`;
}

function updateCircusLooseBall(level, sg, ball, frames) {
  const floorY = level.platforms[0].y - CIRCUS_BALL_R;
  ball.vy += CIRCUS_BALL_GRAVITY * frames;
  ball.y += ball.vy * frames;
  if (ball.y >= floorY) {
    ball.y = floorY;
    ball.vy = ball.vy > 2 ? ball.vy * -0.45 : 0;
    ball.vx *= Math.pow(0.93, frames);
    if (Math.abs(ball.vx) < 0.05) ball.vx = 0;
  }
  if (!ball.vx) return;
  const fromX = ball.x;
  ball.x += ball.vx * frames;
  // Bounce back before the locked gate or a fire ring, so the ball can always be reached,
  // and before rolling too far from the gate to balance again.
  const walls = [sg.gate.x, sg.gate.x - CIRCUS_GATE_VIEW, ...(level.flameHoops || []).map((h) => h.x)];
  for (const wall of walls) {
    if (Math.abs(ball.x - wall) < 45 && Math.abs(ball.x - wall) < Math.abs(fromX - wall)) {
      ball.x = fromX;
      ball.vx *= -0.5;
      break;
    }
  }
  ball.x = Math.max(CIRCUS_BALL_R, Math.min(level.worldWidth - CIRCUS_BALL_R, ball.x));
}

function updateCircusLean(sg, dt, now) {
  const feel = CIRCUS_BALANCE[Math.min(sg.stack.length, CIRCUS_BALANCE.length) - 1];
  const sec = dt / 1000;
  const input = (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0);
  if (!input && sg.steadyUntil <= now && sg.lean && Math.abs(sg.lean) < CIRCUS_CENTER_ZONE && sg.lean * sg.leanV <= 0) {
    // Let go near the middle and the balls settle there for a moment.
    sg.steadyUntil = now + feel.steadyMs;
    sg.slipDir = Math.random() < 0.5 ? -1 : 1;
  }
  if (!input && now < sg.steadyUntil) {
    sg.leanV = 0;
    sg.lean *= Math.exp(-14 * sec);
    if (Math.abs(sg.lean) < 0.01) sg.lean = 0;
    return;
  }
  sg.steadyUntil = Math.min(sg.steadyUntil, now);
  const dir = Math.sign(sg.lean) || sg.slipDir;
  // Moving toward the slip carries his head back under the balls.
  const target = dir * feel.slip + sg.lean * feel.grow - input * feel.push;
  sg.leanV += (target - sg.leanV) * (1 - Math.exp(-feel.grip * sec));
  sg.lean += sg.leanV * sec;
}

function updateCircusSealGates(level, now) {
  const sg = circusActiveSealGate(level);
  if (!sg || sg.complete) return;
  const dog = state.dog;
  const dt = Math.min(64, now - (sg._lastAt || now));
  sg._lastAt = now;

  for (const ball of sg.droppedBalls) {
    if (ball.picked) continue;
    updateCircusLooseBall(level, sg, ball, dt / (1000 / 60));
    if (now < ball.armedAt) continue;
    if (Math.abs(dog.x + dog.w / 2 - ball.x) < 30 && Math.abs(dog.y + dog.h - ball.y) < 30) {
      ball.picked = true;
      sg.stack.push(ball);
      if (sg.stack.length < sg.sealCount) {
        const next = sg.droppedBalls.length < sg.sealCount ? "Defeat more seals!" : "Pick up the rest!";
        statusEl.textContent = `${level.name}: Ball ${sg.stack.length}/${sg.sealCount}. ${next}`;
      } else if (dog.x < sg.gate.x - CIRCUS_GATE_VIEW) {
        statusEl.textContent = `${level.name}: Carry the ball${sg.sealCount > 1 ? "s" : ""} toward the gate to balance`;
      }
    }
  }

  if (!sg.balancing) {
    if (sg.stack.length >= sg.sealCount && dog.onGround && dog.x >= sg.gate.x - CIRCUS_GATE_VIEW) circusStartSealBalance(level, sg, now);
    return;
  }

  state.jumpBufferedUntil = 0; // he stays sitting up, so Up does nothing here
  updateCircusLean(sg, dt, now);
  if (!dog.onGround || Math.abs(sg.lean) >= 1) {
    circusDropStack(level, sg, now);
    return;
  }
  sg.balancingMs += dt;
  if (sg.balancingMs < sg.balanceMs) return;
  sg.complete = true;
  sg.balancing = false;
  sg.gate.open = true;
  sg.gate.openedAt = now;
  const idx = level.circusActiveSealGate;
  if (idx + 1 < level.circusSealGates.length) {
    level.circusActiveSealGate = idx + 1;
    statusEl.textContent = `${level.name}: Gate ${idx + 1} open! Defeat the next seals`;
  } else {
    statusEl.textContent = `${level.name}: Final gate open!`;
  }
  playBoneSound();
}

function updateCircus(level, now) {
  if (!level?.circus) return;
  if (level.circusSealGates) {
    updateCircusSealGates(level, now);
    return;
  }
  if (level.circusStages) {
    const stage = circusGetActiveStage(level);
    if (stage && !stage.complete) updateCircusStage(level, stage, now);
    return;
  }
  const cb = level?.circusBall;
  if (!cb) return;
  const dog = state.dog;
  const dt = Math.min(64, now - (cb.lastAt || now));
  cb.lastAt = now;
  const frames = dt / 16.67;
  const upHeld = state.keys.jump;
  const onGround = dog.onGround;
  const dropMessage = "Ball dropped. Go pick it up and hold Up again";

  if (cb.phase === "station" && intersects(dog, level.ballStation)) {
    cb.phase = "held";
    cb.balanceMs = 0;
    statusEl.textContent = `${level.name}: Ball on your nose. Hold Up to balance`;
  }

  if (cb.phase === "dropped") {
    cb.x += cb.vx * frames;
    cb.vx *= Math.pow(0.9, frames);
    if (Math.abs(cb.vx) < 0.05) cb.vx = 0;
    cb.x = Math.max(CIRCUS_BALL_R, Math.min(level.worldWidth - CIRCUS_BALL_R, cb.x));
    if (!cb.grounded) {
      cb.vy += CIRCUS_BALL_GRAVITY * frames;
      cb.y += cb.vy * frames;
      const floorY = level.platforms[0].y - CIRCUS_BALL_R;
      if (cb.y >= floorY) {
        cb.y = floorY;
        cb.vy = 0;
        cb.grounded = true;
      }
    } else if (!intersects(dog, circusBallRect(cb))) {
      cb.pickupArmed = true;
    } else if (cb.pickupArmed) {
      cb.phase = "held";
      cb.grounded = false;
      cb.pickupArmed = false;
      cb.vx = 0;
      statusEl.textContent = `${level.name}: Picked up. Hold Up to balance`;
    }
  }

  if (cb.phase === "held") {
    const nose = circusNosePoint(dog, false);
    cb.x = nose.x;
    cb.y = nose.y;
    if (onGround && upHeld) {
      cb.phase = "nose";
      cb.balancing = true;
      cb.balanceMs = 0;
      state.jumpBufferedUntil = 0;
      statusEl.textContent = `${level.name}: Balancing`;
    }
  }

  if (cb.phase === "nose") {
    state.jumpBufferedUntil = 0;
    const nose = circusNosePoint(dog, true);
    cb.x = nose.x;
    cb.y = nose.y;
    if (!onGround || !upHeld) {
      circusDrop(level, cb, dropMessage);
    } else {
      circusTickBalance(level, cb, dt, now);
    }
  }

  if (cb.phase === "tossed") {
    if (cb.balancing) {
      state.jumpBufferedUntil = 0;
      if (!onGround || !upHeld) {
        circusDrop(level, cb, dropMessage);
      } else {
        circusTickBalance(level, cb, dt, now);
        if (cb.phase === "tossed") {
          const nose = circusNosePoint(dog, true);
          cb.x = nose.x;
          cb.vy += CIRCUS_BALL_GRAVITY * frames;
          cb.y += cb.vy * frames;
          if (cb.vy > 0 && cb.y >= nose.y) {
            cb.y = nose.y;
            cb.vy = 0;
            cb.phase = "nose";
          }
        }
      }
    } else {
      const nose = circusNosePoint(dog, false);
      cb.vy += CIRCUS_BALL_GRAVITY * frames;
      cb.y += cb.vy * frames;
      if (cb.vy > 0 && cb.y >= nose.y) {
        if (Math.abs(cb.x - nose.x) < CIRCUS_CATCH_X) {
          cb.phase = "held";
          cb.x = nose.x;
          cb.y = nose.y;
          cb.vy = 0;
          statusEl.textContent = `${level.name}: Caught. Hold Up to balance`;
        } else {
          circusDrop(level, cb, "Missed. Pick the ball up and try again");
        }
      }
    }
  }
}

// ---- Trampolines: Henry sinks into the mat, then it throws him back up ----
const CIRCUS_CAMERA_TOP = 120;
const TRAMPOLINE_SINK_FRAMES = 9;
const TRAMPOLINE_SINK_DEPTH = 14;
const TRAMPOLINE_SUPER_VELOCITY = -27;
const TRAMPOLINE_EARLY_MS = 180; // a jump press this long before landing still counts
const TRAMPOLINE_LATE_MS = 100; // and this long after take-off

function trampolineUnder(level, dog) {
  const cx = dog.x + dog.w / 2;
  return (level.trampolines || []).find((t) => cx > t.x && cx < t.x + t.w);
}

function launchFromTrampoline(level, tramp, superBounce, now) {
  const dog = state.dog;
  // After a late press he is already off the mat; take that off so the peak stays the same.
  const risen = Math.max(0, tramp.y - dog.h - dog.y);
  dog.vy = superBounce ? -Math.sqrt(TRAMPOLINE_SUPER_VELOCITY ** 2 - 2 * GRAVITY * risen) : JUMP_VELOCITY;
  dog.onGround = false;
  tramp.launchedAt = now;
  tramp.superBounce = superBounce;
  state.trampolineRide = null;
  state.trampolineLateUntil = superBounce ? 0 : now + TRAMPOLINE_LATE_MS;
  // Holding jump adds nothing to a bounce. A normal bounce keeps its double jump.
  state.superJumpUsed = true;
  state.superJumpFloatUntil = 0;
  state.airJumpsUsed = superBounce ? 1 : 0;
  state.lastAirJumpConsumedAt = state.lastJumpTapAt;
  state.jumpBufferedUntil = 0;
  state.lastGroundedAt = 0;
  const volume = sfxVolume(0.16);
  if (volume > 0) tone(superBounce ? 170 : 150, superBounce ? 420 : 220, "sine", volume, superBounce ? 880 : 420);
  statusEl.textContent = superBounce
    ? `${level.name}: SUPER BOUNCE!`
    : `${level.name}: Boing! Press jump as Henry hits the trampoline to go super high`;
}

// Runs before the jump code, so a press meant for the mat is not spent on a double jump.
function updateTrampolineTiming(level, now) {
  if (!level.trampolines?.length) return;
  const dog = state.dog;
  const claimPress = () => {
    state.jumpBufferedUntil = 0;
    state.lastAirJumpConsumedAt = state.lastJumpTapAt;
  };
  if (state.trampolineRide) {
    if (state.jumpFreshAt > state.trampolineRide.pressesFrom) state.trampolineRide.superBounce = true;
    claimPress();
    return;
  }
  const tramp = trampolineUnder(level, dog);
  if (now <= state.trampolineLateUntil) {
    const launchedAt = state.trampolineLateUntil - TRAMPOLINE_LATE_MS;
    const source = level.trampolines.find((t) => t.launchedAt === launchedAt);
    if (source && state.jumpFreshAt > launchedAt) launchFromTrampoline(level, source, true, now);
    return;
  }
  if (!tramp || dog.onGround || dog.vy <= 0) return;
  const framesToMat = (tramp.y - dog.y - dog.h) / dog.vy;
  if (framesToMat <= 7 && now - state.jumpFreshAt <= TRAMPOLINE_EARLY_MS && state.jumpFreshAt > state.lastAirJumpConsumedAt) claimPress();
}

function updateTrampolines(level, now) {
  if (!level.trampolines?.length) return;
  const dog = state.dog;
  if (!state.trampolineRide) {
    const tramp = trampolineUnder(level, dog);
    if (!tramp || dog.vy < 0 || dog.y + dog.h < tramp.y || circusDogIsVertical(level)) return;
    // Only a press made on the way down is meant for the mat.
    const pressed = state.jumpFreshAt > 0 && now - state.jumpFreshAt <= TRAMPOLINE_EARLY_MS;
    state.trampolineRide = { tramp, frame: 0, superBounce: pressed, pressesFrom: state.jumpFreshAt };
  }
  const ride = state.trampolineRide;
  ride.frame += 1;
  dog.vy = 0;
  dog.onGround = false;
  state.lastGroundedAt = 0;
  dog.y = ride.tramp.y - dog.h + Math.sin((ride.frame / TRAMPOLINE_SINK_FRAMES) * Math.PI) * TRAMPOLINE_SINK_DEPTH;
  if (ride.frame >= TRAMPOLINE_SINK_FRAMES) launchFromTrampoline(level, ride.tramp, ride.superBounce, now);
}

function drawTrampoline(tramp, now) {
  const { x, y, w } = tramp;
  const floorY = y + tramp.h;
  const ride = state.trampolineRide;
  const since = now - tramp.launchedAt;
  let sag = 0;
  let sagX = x + w / 2;
  if (ride?.tramp === tramp) {
    sag = state.dog.y + state.dog.h - y;
    sagX = Math.max(x + 22, Math.min(x + w - 22, state.dog.x + state.dog.w / 2));
  } else if (since < 700) {
    // The empty mat keeps wobbling after he leaves.
    sag = -Math.cos(since * 0.035) * (tramp.superBounce ? 11 : 7) * (1 - since / 700);
  }
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#c9c9d6";
  ctx.lineWidth = 4;
  for (const [top, foot] of [[x + 10, x + 4], [x + w * 0.36, x + w * 0.33], [x + w * 0.64, x + w * 0.67], [x + w - 10, x + w - 4]]) {
    ctx.beginPath();
    ctx.moveTo(top, y + 3);
    ctx.lineTo(foot, floorY - 1);
    ctx.stroke();
  }
  // Mat
  ctx.beginPath();
  ctx.moveTo(x + 9, y + 2);
  ctx.quadraticCurveTo(sagX, y + 2 + sag * 2, x + w - 9, y + 2);
  ctx.strokeStyle = "#241a3d";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "#5ee8ff";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Padded striped rim ends
  for (const side of [0, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? "#f6efe0" : "#d63b4f";
      ctx.fillRect(side ? x + w - 6 - i * 6 : x + i * 6, y - 2, 6, 8);
    }
  }
  ctx.restore();
}

// Flame hoops: pass through the opening while airborne. Gate blocks until opened.
function updateCircusHazards(level, now) {
  if (!level?.circus) return;
  const dog = state.dog;
  for (const hoop of level.flameHoops || []) {
    const inColumn = dog.x + dog.w > hoop.x - 7 && dog.x < hoop.x + 7;
    if (!inColumn) continue;
    if (circusActiveSealGate(level)?.balancing) {
      // He can't jump while balancing, so a ring stops him instead of burning him.
      dog.x = dog.x + dog.w / 2 < hoop.x ? hoop.x - 7 - dog.w : hoop.x + 7;
      dog.vx = 0;
      continue;
    }
    const holeTop = hoop.y - hoop.r + 8;
    const holeBottom = hoop.y + hoop.r - 8;
    const bodyCenterY = dog.y + dog.h / 2;
    if (hoop.high && Math.abs(bodyCenterY - hoop.y) > hoop.r + dog.h / 2) continue;
    const throughHole = bodyCenterY >= holeTop && bodyCenterY <= holeBottom;
    if (!throughHole) {
      takeHit("Singed by the flaming hoop!");
      return;
    }
  }

  const balancingGate = circusActiveSealGate(level);
  if (balancingGate?.balancing) dog.x = Math.max(dog.x, balancingGate.gate.x - CIRCUS_GATE_VIEW);

  const gates = level.circusSealGates
    ? level.circusSealGates.map((s) => s.gate)
    : level.circusStages
    ? level.circusStages.map((s) => s.gate)
    : level.lockedGate ? [level.lockedGate] : [];
  for (const gate of gates) {
    // Ignore height: a super jump plus a double jump would otherwise clear the gate.
    if (gate && !gate.open && dog.x < gate.x + gate.w && dog.x + dog.w > gate.x) {
      const fromLeft = dog.x + dog.w / 2 < gate.x + gate.w / 2;
      dog.x = fromLeft ? gate.x - dog.w : gate.x + gate.w;
      dog.vx = 0;
    }
  }
}

function drawCircusBackdrop(cam) {
  const now = Date.now();
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#1c1046");
  g.addColorStop(0.65, "#3a1a52");
  g.addColorStop(1, "#5b2a3e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Big-top canopy: alternating stripes with a scalloped edge.
  const canopyY = Math.round(70 - state.cameraY * 0.35);
  const stripeW = 64;
  const offset = -((cam * 0.12) % (stripeW * 2));
  for (let x = offset - stripeW * 2; x < canvas.width + stripeW * 2; x += stripeW) {
    const idx = Math.round(x / stripeW);
    ctx.fillStyle = Math.abs(idx) % 2 === 0 ? "#d63b4f" : "#f6efe0";
    ctx.fillRect(x, 0, stripeW, canopyY);
    ctx.beginPath();
    ctx.arc(x + stripeW / 2, canopyY, stripeW / 2, 0, Math.PI);
    ctx.fill();
  }

  // Spotlight beams.
  ctx.save();
  ctx.globalAlpha = 0.07 + Math.sin(now * 0.002) * 0.02;
  ctx.fillStyle = "#fff4c2";
  for (let i = 0; i < 3; i++) {
    const sx = canvas.width * (0.2 + i * 0.3) + Math.sin(now * 0.0009 + i) * 40;
    ctx.beginPath();
    ctx.moveTo(sx, canopyY);
    ctx.lineTo(sx - 120, canvas.height);
    ctx.lineTo(sx + 120, canvas.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

}

function drawCircusSeal(x, y, i, now) {
  const bob = Math.sin(now * 0.004 + i * 1.3) * 2;
  ctx.save();
  ctx.fillStyle = "#e9e0d0";
  ctx.fillRect(x - 14, y + 20, 36, 30);
  ctx.fillStyle = "#7f9bb0";
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 34, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 26, y - 12 + bob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - 4, y + 12 + bob, 12, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#14202b";
  ctx.beginPath();
  ctx.arc(x + 31, y - 15 + bob, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#dfe8ef";
  ctx.lineWidth = 1;
  for (let w = -1; w <= 1; w++) {
    ctx.beginPath();
    ctx.moveTo(x + 36, y - 10 + bob + w * 3);
    ctx.lineTo(x + 46, y - 10 + bob + w * 4);
    ctx.stroke();
  }
  if (i % 2 === 0) {
    const ballY = y - 34 + bob + Math.sin(now * 0.006 + i) * 2;
    ctx.fillStyle = "#ff5c6e";
    ctx.beginPath();
    ctx.arc(x + 26, ballY, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCircusBall(x, y, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, CIRCUS_BALL_R, 0, Math.PI * 2);
  ctx.fillStyle = CIRCUS_BALL_COLORS[color % CIRCUS_BALL_COLORS.length];
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = CIRCUS_BALL_STROKES[color % CIRCUS_BALL_STROKES.length];
  ctx.stroke();
  ctx.restore();
}

function drawCircusProps(level, now) {
  if (level.circusSealGates) {
    for (const sg of level.circusSealGates) {
      drawLockedGate(sg.gate, now);
      for (const ball of sg.droppedBalls) {
        if (ball.picked) continue;
        drawCircusBall(ball.x, ball.y, ball.color);
        ctx.save();
        const pulse = 0.6 + Math.sin(now * 0.008) * 0.3;
        ctx.shadowColor = `rgba(255, 92, 110, ${pulse})`;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, CIRCUS_BALL_R + 2, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 92, 110, ${pulse * 0.5})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (level.circusStages) {
    for (const stage of level.circusStages) {
      const st = stage.station;
      ctx.fillStyle = "#b8232f";
      ctx.fillRect(st.x, st.y, st.w, st.h);
      ctx.fillStyle = "#f6efe0";
      ctx.fillRect(st.x + 8, st.y + 10, st.w - 16, 6);
      if (!stage.complete) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "bold 14px 'Roboto', system-ui";
        ctx.fillStyle = "#ffd34d";
        ctx.fillText(`${stage.ballCount}×`, st.x + st.w / 2, st.y - 6);
        ctx.restore();
      }
      drawLockedGate(stage.gate, now);
    }
  } else {
    const st = level.ballStation;
    if (st) {
      ctx.fillStyle = "#b8232f";
      ctx.fillRect(st.x, st.y, st.w, st.h);
      ctx.fillStyle = "#f6efe0";
      ctx.fillRect(st.x + 8, st.y + 10, st.w - 16, 6);
    }
    drawLockedGate(level.lockedGate, now);
  }
  for (const tramp of level.trampolines || []) drawTrampoline(tramp, now);
  for (const hoop of level.flameHoops || []) drawFlameHoop(hoop, now, "back");
}

// Rings sit turned about their vertical axis, so the hole faces Henry's run.
const CIRCUS_HOOP_ANGLE = (75 * Math.PI) / 180;

// part: "back" draws the far half (behind Henry), "front" the near half (over him).
function drawFlameHoop(hoop, now, part) {
  const { x, y, r } = hoop;
  const rx = Math.max(6, r * Math.abs(Math.cos(CIRCUS_HOOP_ANGLE)));
  const near = part === "front";
  const inHalf = (a) => (near ? Math.cos(a) >= 0 : Math.cos(a) < 0);
  const a0 = near ? -Math.PI / 2 : Math.PI / 2;
  const a1 = near ? Math.PI / 2 : (3 * Math.PI) / 2;
  ctx.save();
  ctx.globalAlpha = near ? 1 : 0.7;
  ctx.lineCap = "round";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#ff7a1a";
  ctx.shadowColor = "#ff3b00";
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, r, 0, a0, a1);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ffd34d";
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(2, rx - 3), r - 3, 0, a0, a1);
  ctx.stroke();
  ctx.fillStyle = "#ffb020";
  const tongues = 16;
  for (let i = 0; i < tongues; i++) {
    const a = (i / tongues) * Math.PI * 2;
    if (!inHalf(a)) continue;
    const flick = 6 + Math.sin(now * 0.02 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(x + rx * Math.cos(a - 0.1), y + r * Math.sin(a - 0.1));
    ctx.lineTo(x + (rx + flick * 0.4) * Math.cos(a), y + (r + flick) * Math.sin(a));
    ctx.lineTo(x + rx * Math.cos(a + 0.1), y + r * Math.sin(a + 0.1));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCircusHoopFronts(level, now) {
  if (!level?.circus) return;
  for (const hoop of level.flameHoops || []) drawFlameHoop(hoop, now, "front");
}

function drawLockedGate(gate, now) {
  if (!gate) return;
  let lift = 0;
  if (gate.open) {
    lift = Math.min(1, (now - gate.openedAt) / 700);
    if (lift >= 1) return;
  }
  const y = gate.y - lift * (gate.h + 120);
  ctx.save();
  ctx.fillStyle = gate.open ? "#b58b3a" : "#8f6a2c";
  ctx.fillRect(gate.x, y, gate.w, gate.h);
  ctx.strokeStyle = "#ffd34d";
  ctx.lineWidth = 3;
  for (let bx = gate.x + 4; bx < gate.x + gate.w; bx += 7) {
    ctx.beginPath();
    ctx.moveTo(bx, y + 4);
    ctx.lineTo(bx, y + gate.h - 4);
    ctx.stroke();
  }
  if (!gate.open) {
    ctx.fillStyle = "#c9c9d6";
    ctx.fillRect(gate.x - 4, y + gate.h * 0.45, gate.w + 8, 16);
    ctx.strokeStyle = "#c9c9d6";
    ctx.beginPath();
    ctx.arc(gate.x + gate.w / 2, y + gate.h * 0.45, 8, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function circusDogIsVertical(level) {
  if (level?.circusSealGates) {
    return Boolean(circusActiveSealGate(level)?.balancing);
  }
  if (level?.circusStages) {
    const stage = circusGetActiveStage(level);
    if (!stage || stage.complete) return false;
    return stage.balls.some((b) => b.balancing && (b.phase === "nose" || b.phase === "tossed"));
  }
  const cb = level?.circusBall;
  return Boolean(cb && cb.balancing && (cb.phase === "nose" || cb.phase === "tossed"));
}

// Henry sits up on his hind legs and faces the camera while balancing.
function drawCircusAwareDog(level) {
  const dog = state.dog;
  if (!circusDogIsVertical(level)) {
    drawDachshund(dog);
    return;
  }
  if (drawDisguised(dog, () => drawCircusAwareDog(level))) return;
  const now = Date.now();
  ctx.save();
  if (now < state.invulnerableUntil && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha *= 0.45;
  ctx.translate(dog.x + dog.w / 2, dog.y + dog.h);
  drawHenryFront({
    step: Math.abs(dog.vx) > 0.05 ? Math.sin(now * 0.016) : 0,
    lean: circusActiveSealGate(level)?.lean ?? 0,
    wag: Math.sin(now * 0.008),
    barkFlash: now < state.combat.barkFlashUntil,
  });
  ctx.restore();
}

function drawCircusBallAndTimer(level, now) {
  if (level.circusSealGates) {
    const idx = level.circusActiveSealGate ?? 0;
    if (idx < level.circusSealGates.length) {
      const sg = level.circusSealGates[idx];
      if (sg.balancing && sg.balancingMs > 0) {
        const remaining = Math.max(1, Math.ceil((sg.balanceMs - sg.balancingMs) / 1000));
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "bold 34px 'Roboto', system-ui";
        ctx.fillStyle = "#fff0a8";
        ctx.shadowColor = "#ff3eaa";
        ctx.shadowBlur = 14;
        ctx.fillText(String(remaining), state.dog.x + state.dog.w + 22, state.dog.y + 10);
        ctx.restore();
      }
      const nose = circusNosePoint(state.dog, false);
      sg.stack.forEach((ball, i) => {
        const at = sg.balancing ? circusStackPoint(sg, i) : { x: nose.x, y: nose.y - i * CIRCUS_BALL_R * 2 };
        drawCircusBall(at.x, at.y, ball.color);
      });
    }
    return;
  }
  if (level.circusStages) {
    for (let si = 0; si < level.circusStages.length; si++) {
      const stage = level.circusStages[si];
      for (let bi = 0; bi < stage.balls.length; bi++) {
        const cb = stage.balls[bi];
        if (cb.phase === "done") continue;
        let x = cb.x;
        let y = cb.y;
        if (cb.phase === "station") {
          const st = stage.station;
          x = st.x + st.w / 2 + (bi - (stage.ballCount - 1) / 2) * (CIRCUS_BALL_R * 2.4);
          y = st.y - CIRCUS_BALL_R - bi * (CIRCUS_BALL_R * 1.6);
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, CIRCUS_BALL_R, 0, Math.PI * 2);
        ctx.fillStyle = CIRCUS_BALL_COLORS[bi % CIRCUS_BALL_COLORS.length];
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CIRCUS_BALL_STROKES[bi % CIRCUS_BALL_STROKES.length];
        ctx.stroke();
        ctx.restore();
      }
      const allOnNose = circusAllBallsOnNose(stage);
      if (!stage.complete && allOnNose && stage.balls[0].balanceMs > 0) {
        const remaining = Math.max(1, Math.ceil((stage.balanceMs - stage.balls[0].balanceMs) / 1000));
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "bold 34px 'Roboto', system-ui";
        ctx.fillStyle = "#fff0a8";
        ctx.shadowColor = "#ff3eaa";
        ctx.shadowBlur = 14;
        ctx.fillText(String(remaining), state.dog.x + state.dog.w + 22, state.dog.y + 10);
        ctx.restore();
      }
    }
    return;
  }
  const cb = level.circusBall;
  if (!cb || cb.phase === "done") return;
  let x = cb.x;
  let y = cb.y;
  if (cb.phase === "station") {
    const st = level.ballStation;
    x = st.x + st.w / 2;
    y = st.y - CIRCUS_BALL_R;
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, CIRCUS_BALL_R, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd34d";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#d63b4f";
  ctx.stroke();
  ctx.restore();

  if (cb.balancing && (cb.phase === "nose" || cb.phase === "tossed")) {
    const remaining = Math.max(1, Math.ceil((CIRCUS_BALANCE_MS - cb.balanceMs) / 1000));
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold 34px 'Roboto', system-ui";
    ctx.fillStyle = "#fff0a8";
    ctx.shadowColor = "#ff3eaa";
    ctx.shadowBlur = 14;
    ctx.fillText(String(remaining), state.dog.x + state.dog.w + 22, state.dog.y + 10);
    ctx.restore();
  }
}

function updateCasinoSmoke(level, now) {
  if (!level.casino) return;
  if (state.smokeSneezeRemaining === 0 && now >= state.smokeSneezeBurstUntil) {
    const dogCenterX = state.dog.x + state.dog.w / 2;
    const nearSmoke = level.ashtrays.find((tray) =>
      now >= tray.nextSneezeAt &&
      Math.abs(dogCenterX - (tray.x + 15)) < 58 &&
      state.dog.y < tray.y + 8 &&
      state.dog.y + state.dog.h > tray.y - 120
    );
    if (nearSmoke) {
      nearSmoke.nextSneezeAt = now + 14_000;
      state.smokeSneezeRemaining = 3;
      state.smokeSneezeNextAt = now;
      state.smokeSneezeBurstUntil = now + 1_250;
      state.sneezeNextAt = now + 8_000;
    }
  }
  if (state.smokeSneezeRemaining > 0 && now >= state.smokeSneezeNextAt) {
    state.sneezeUntil = now + 230;
    state.smokeSneezeRemaining -= 1;
    state.smokeSneezeNextAt = now + 370;
    playSneezeSound();
  }
}

function update() {
  const jumpPressedNow = state.jumpPressedThisFrame;
  state.jumpPressedThisFrame = false;
  const now = Date.now();

  if (state.levelSelectOpen) return;

  if (state.mode === "start") return;

  if (state.mode === "paused") return;

  if (state.mode === "dead" || state.mode === "gameover") return;

  if (state.mode === "playing" && Date.now() < state.freezeUntil) return;

  if (state.mode === "title") {
    if (Date.now() >= state.levelTitleUntil) {
      beginLevelPlay();
    }
    return;
  }

  if (state.mode === "celebrating") {
    if (state.finishLanding) updateFinishLanding(levelRuntime, state.dog);
    else if (Date.now() - state.celebrationBurstAt > 340) {
      spawnBarkWave("up");
      playBarkSound(false);
      state.celebrationBurstAt = Date.now();
    }

    state.combat.barkWaves = state.combat.barkWaves.filter((wave) => {
      if (wave.mode === "up") wave.y -= 6;
      else wave.x += BARK_WAVE_SPEED * wave.dir;
      return Date.now() - wave.bornAt < BARK_WAVE_LIFETIME_MS;
    });

    if (!state.finishLanding && Date.now() >= state.celebrateUntil) {
      if (state.pendingNextLevel < LEVELS.length) loadLevel(state.pendingNextLevel);
      else {
        state.mode = "won";
        statusEl.textContent = "All levels complete! Dachshund Dash champion. Press R or tap ▲ to play again.";
      }
    }
    return;
  }

  if (state.mode !== "playing") return;

  const dog = state.dog;
  const level = levelRuntime;
  const windActive = updateWindGustCycle(level, now);

  if (dog.onGround) state.lastGroundedAt = now;

  updateSirens(level);
  updateToyProjectile(level);
  updateLightSwitches(level);
  updateCircus(level, now);

  if (level.tunnel && level.tunnelEntrance && !state.tunnelBurstDone) {
    const entry = level.tunnelEntrance;
    const dogCenterX = dog.x + dog.w / 2;
    if (dogCenterX >= entry.x && dogCenterX <= entry.x + entry.w && dog.y + dog.h >= (entry.burstY ?? entry.y)) {
      spawnTunnelDirtBurst(entry);
      state.tunnelBurstDone = true;
      statusEl.textContent = `${level.name}: ↓ digs • ↓ + BARK drills fast`;
    }
  }

  state.dirtBursts = state.dirtBursts.filter((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.22;
    particle.vx *= 0.98;
    return Date.now() - particle.bornAt < particle.life && particle.y < state.cameraY + canvas.height + 40;
  });

  updateSwimBubbles(now);
  if (now < state.hitControlLockUntil) state.swimThrustDir = 0;

  if (Date.now() >= state.hitControlLockUntil) {
    if (level.water) {
      updateSwimming(dog, now);
    } else {
      dog.vx = 0;
      if (state.keys.left) {
        dog.vx = -MOVE_SPEED;
        dog.facing = -1;
      }
      if (state.keys.right) {
        dog.vx = MOVE_SPEED;
        dog.facing = 1;
      }
    }
    if (level.bath) steerBathDog(level.bath, dog);

    if (Date.now() < state.sirenSlowUntil) {
      dog.vx *= SIREN_SLOW_FACTOR;
      state.barkWagUntil = Math.max(state.barkWagUntil, Date.now() + 400);
    }

    if (windActive) dog.vx = Math.max(-WIND_PUSH_SPEED, dog.vx - WIND_PUSH_SPEED);
    if (level.storm && state.keys.right) {
      const stormStrength = Math.min(1, (now - level.stormStartedAt) / STORM_RAMP_MS);
      dog.vx *= 1 - stormStrength * 0.62;
    }

    const circusBalancing = Boolean(circusActiveSealGate(level)?.balancing);
    if (circusBalancing) dog.vx *= CIRCUS_SHUFFLE_FACTOR;

    const noMovementInput = !circusBalancing && !fairBusy(level) && (!level.bath || level.bath.phase === "dry") && !state.keys.left && !state.keys.right && !state.keys.jump && !state.keys.down && !windActive;
    if (noMovementInput && dog.onGround) {
      if (Date.now() > state.idleNextWagAt) {
        state.idleWagUntil = Date.now() + 1400;
        state.idleNextWagAt = Date.now() + 3400;
      }
      if (Date.now() > state.sneezeNextAt && Date.now() > state.sneezeUntil && Date.now() > state.backflipUntil && Date.now() > state.danceUntil && Date.now() > state.digUntil) {
        state.sneezeUntil = Date.now() + 700;
        state.sneezeNextAt = Date.now() + 5000 + Math.random() * 4000;
        playSneezeSound();
      }
      if (Date.now() > state.backflipNextAt && Date.now() > state.backflipUntil && Date.now() > state.danceUntil && Date.now() > state.digUntil) {
        state.backflipUntil = Date.now() + 900;
        state.backflipNextAt = Date.now() + 7000 + Math.random() * 5000;
      }
      if (Date.now() > state.danceNextAt && Date.now() > state.danceUntil && Date.now() > state.backflipUntil && Date.now() > state.digUntil) {
        state.danceUntil = Date.now() + 1200;
        state.danceNextAt = Date.now() + 8000 + Math.random() * 5000;
      }
      if (Date.now() > state.digNextAt && Date.now() > state.digUntil && Date.now() > state.backflipUntil && Date.now() > state.danceUntil) {
        state.digUntil = Date.now() + 900;
        state.digNextAt = Date.now() + 8000 + Math.random() * 5000;
      }
    } else {
      state.idleWagUntil = 0;
      state.idleNextWagAt = Date.now() + 1200;
      if (state.smokeSneezeRemaining === 0 && now >= state.smokeSneezeBurstUntil) state.sneezeUntil = 0;
      state.sneezeNextAt = Date.now() + 5000;
      state.backflipUntil = 0;
      state.backflipNextAt = Date.now() + 7000;
      state.danceUntil = 0;
      state.danceNextAt = Date.now() + 8000;
      state.digUntil = 0;
      state.digNextAt = Date.now() + 7000;
    }
  }

  updateCasinoSmoke(level, now);

  const capeActive = Date.now() < state.capeUntil;
  const waterMode = Boolean(level.water && !capeActive);
  const moonGravity = level.moon ? MOON_GRAVITY_FACTOR : 1;
  if (!capeActive && capeMusicOn) {
    stopCapeAmbient();
    startBgMusic();
  }

  updateTrampolineTiming(level, now);
  if (level.fair) steerFair(level, dog);

  const hasBufferedJump = now <= state.jumpBufferedUntil;
  const canUseGroundJump = dog.onGround || (now - state.lastGroundedAt) <= COYOTE_TIME_MS;
  if (!waterMode && !capeActive && hasBufferedJump && canUseGroundJump && now >= state.hitControlLockUntil) {
    dog.vy = JUMP_VELOCITY * (level.moon ? MOON_JUMP_VELOCITY_FACTOR : isSoggy(level) ? HOUSE_WET_JUMP : 1);
    dog.onGround = false;
    state.superJumpUsed = false;
    state.airJumpsUsed = 0;
    state.lastAirJumpConsumedAt = state.lastJumpTapAt;
    state.jumpHoldStartedAt = now;
    state.jumpBufferedUntil = 0;
    state.lastGroundedAt = 0;
    state.sneezeUntil = 0;
    state.sneezeNextAt = now + 5000;
    playJumpSound();
  }

  // Mid-air double jump: one extra jump while airborne if you tap jump again.
  const newJumpTap = state.lastJumpTapAt > state.lastAirJumpConsumedAt;
  const nearApex = dog.vy > -2; // wait until upward velocity has nearly ended (close to peak)
  if (!waterMode && !dog.onGround && newJumpTap && state.airJumpsUsed < 1 && nearApex) {
    dog.vy = JUMP_VELOCITY * (level.moon ? MOON_JUMP_VELOCITY_FACTOR : isSoggy(level) ? HOUSE_WET_JUMP : 1);
    state.airJumpsUsed += 1;
    state.lastAirJumpConsumedAt = state.lastJumpTapAt;
    state.superJumpUsed = true; // prevent super-jump float chaining
    state.superJumpFloatUntil = 0;
    playAirJumpSound();
    statusEl.textContent = `${level.name}: Double jump!`;
  }

  // Super jump: keep holding jump to trigger a second, stronger lift while rising.
  if (!waterMode && !capeActive && state.keys.jump && state.jumpHeld && !dog.onGround && !state.superJumpUsed && !isSoggy(level)) {
    const heldLongEnough = state.jumpHoldStartedAt && (Date.now() - state.jumpHoldStartedAt) >= SUPER_JUMP_MIN_ASCENT_MS;
    if (heldLongEnough && dog.vy < 0) {
      dog.vy += SUPER_JUMP_BOOST;
      state.superJumpUsed = true;
      state.superJumpFloatUntil = Date.now() + SUPER_JUMP_FLOAT_MS;
      statusEl.textContent = `${level.name}: Super Jump!`;
    }
  }

  updateTunnelDigging(level, now);

  // Scaling both gravity and movement stretches the rise in time but keeps its height.
  const riseFactor = level.moon && !capeActive && dog.vy < 0 ? MOON_RISE_SPEED_FACTOR : 1;

  if (capeActive) {
    if (state.keys.jump) dog.vy -= CAPE_LIFT;
    if (state.keys.down) dog.vy += CAPE_DESCEND;
    dog.vy += GRAVITY * 0.35;
    dog.vy = Math.max(CAPE_MAX_RISE, Math.min(7, dog.vy));
  } else if (waterMode) {
    if (state.keys.jump) dog.vy -= WATER_THRUST;
    if (state.keys.down) dog.vy += WATER_THRUST * 0.72;
    dog.vy += WATER_GRAVITY;
    dog.vy *= 0.98;
    dog.vy = Math.max(-WATER_MAX_VY, Math.min(WATER_MAX_VY, dog.vy));
  } else {
    const baseGravity = GRAVITY * moonGravity;
    const grav = Date.now() < state.superJumpFloatUntil ? baseGravity * SUPER_JUMP_FLOAT_GRAVITY_FACTOR : baseGravity;
    dog.vy += grav * riseFactor;
    if (level.moon) dog.vy = Math.min(dog.vy, MOON_MAX_FALL_SPEED);
  }

  dog.x += dog.vx;
  dog.x = Math.max(0, Math.min(level.worldWidth - dog.w, dog.x));
  const walking = dog.onGround;
  if (level.bath) {
    smashHouseBoxes(level, dog);
    climbHouseStairs(level, dog);
  }

  dog.y += dog.vy * riseFactor;
  landOnPlatforms(level, dog);
  if (level.bath && walking) descendHouseStairs(level, dog);

  const collapsedCloud = updateCloudPlatforms(level, now, state.supportingPlatform || null);
  if (collapsedCloud) {
    dog.onGround = false;
    state.lastGroundedAt = 0;
    dog.vy = Math.max(dog.vy, 1.8);
    state.supportingPlatform = null;
  }

  resolvePlayerPenetration(level);
  updateTrampolines(level, now);
  keepInsideWater(level, dog, now);
  standOnScreenBottom(level, dog, now);
  updateCircusHazards(level, now);
  if (level.bath) updateBath(level, dog);
  if (level.fair) updateFair(level, dog);

  if (dog.onGround) state.airJumpsUsed = 0;

  if (dog.y > (level.underground ? level.worldHeight : canvas.height) + 120) {
    if (state.debugInvincible) {
      resetPlayerPosition();
      state.cameraX = 0; state.cameraY = 0;
    } else {
      takeHit("You fell!");
    }
  }

  for (const b of level.bones) {
    if (!b.taken && intersects(dog, { x: b.x - b.r, y: b.y - b.r, w: b.r * 2, h: b.r * 2 })) {
      b.taken = true;
      state.bonesCollected += 1;
      playBoneSound();
      statusEl.textContent = `${level.name} bones: ${state.bonesCollected}/${state.totalBones}`;
    }
  }

  for (const h of level.hearts || []) {
    if (!h.taken && !isHeartTrapped(level, h) && intersects(dog, h)) {
      h.taken = true;
      playHeartSound();
      if (state.lives < MAX_LIVES) {
        state.lives += 1;
        renderLives();
        statusEl.textContent = `${level.name}: Heart found! ${state.lives}/${MAX_LIVES}`;
      }
    }
  }

  for (const t of level.toys || []) {
    if (!t.taken && intersects(dog, t)) {
      t.taken = true;
      state.toyHeld = true;
      statusEl.textContent = `${level.name}: Toy collected! Press Shift/F/K to throw at the siren.`;
    }
  }

  for (const pw of level.paws || []) {
    if (!pw.taken && intersects(dog, pw)) {
      pw.taken = true;
      state.pawUntil = Date.now() + PAW_POWER_MS;
      state.pawLastBarkAt = Date.now();
      playSuperBarkSound();
      statusEl.textContent = `${level.name}: Giant paw! Dig fast for 30 seconds`;
    }
  }
  if (pawPowerActive() && state.mode === "playing") {
    if (now - state.pawLastBarkAt >= PAW_BARK_INTERVAL_MS) {
      state.pawLastBarkAt = now;
      triggerBark();
    }
    spawnPawDirtSpray(3);
    if (state.keys.down) spawnPawDirtSpray(4, true);
  }

  for (const c of level.capes || []) {
    if (!c.taken && intersects(dog, c)) {
      c.taken = true;
      state.capeUntil = Date.now() + CAPE_FLIGHT_MS;
      playCapeSound();
      playCapeAmbient();
      statusEl.textContent = `${level.name}: Super Cape active for 20s! Use arrow keys to fly.`;
    }
  }

  state.combat.barkWaves = state.combat.barkWaves.filter((wave) => {
    if (wave.mode === "up") {
      wave.y -= 6;
    } else if (wave.mode === "short") {
      wave.x += 8 * wave.dir;
      for (const e of level.enemies) {
        if (!isEnemyAlive(e)) continue;
        if (intersects(wave, e)) {
          e.barkHits = (e.barkHits || 0) + 1;
          if (e.barkHits >= 2) defeatEnemy(e, wave.dir * 0.8);
        }
      }
    } else {
      wave.x += BARK_WAVE_SPEED * wave.dir;
      for (const e of level.enemies) {
        if (isEnemyAlive(e) && intersects(wave, e)) defeatEnemy(e, wave.dir * 1.2);
      }
      if (level.boss && !level.boss.dead && !level.boss.dying && intersects(wave, level.boss)) {
        level.boss.health -= 1;
        statusEl.textContent = `${level.name}: ${level.boss.name} hit by bark! ${Math.max(0, level.boss.health)}/${level.boss.maxHealth}`;
        if (level.boss.health <= 0) {
          level.boss.dying = true;
          level.boss.vy = -2.6;
          statusEl.textContent = `${level.name}: ${level.boss.name} defeated! Reach the flag!`;
        }
      }
    }
    return Date.now() - wave.bornAt < BARK_WAVE_LIFETIME_MS;
  });

  if (level.yard) updateYard(level, dog);

  for (const e of level.enemies) {
    if (e.dead || e.kind === "popMole") continue;

    if (e.dying) {
      e.vy += ENEMY_DEATH_GRAVITY;
      e.y += e.vy;
      e.x += e.vx;
      if (e.y > (level.underground ? level.worldHeight : canvas.height) + 100) e.dead = true;
      continue;
    }

    if (e.walksTerrain) {
      walkEnemyOnTerrain(level, e);
    } else if (level.yard) {
      moveYardCritter(level, e, dog);
    } else if (level.fair) {
      moveFairCritter(level, e, dog);
    } else {
      e.x += e.speed * e.dir;
      if (e.x < e.minX || e.x + e.w > e.maxX) e.dir *= -1;
    }

    if (intersects(dog, e)) {
      const previousDogBottom = dog.y + dog.h - dog.vy;
      const stompedFromAbove =
        dog.vy >= STOMP_DESCENT_MIN && previousDogBottom <= e.y + STOMP_TOP_MARGIN && dog.y + dog.h <= e.y + e.h;

      if (stompedFromAbove) {
        dog.y = e.y - dog.h;
        dog.vy = STOMP_BOUNCE_VELOCITY;
        dog.onGround = false;
        defeatEnemy(e, dog.vx * 0.15);
        playKillSound();
        statusEl.textContent = `${level.name}: Stomp!`;
      } else if (state.rainbowInvincible) {
        defeatEnemy(e, dog.facing * 1.2);
        playKillSound();
      } else if (hasZoomies(level) || fairBusy(level)) {
        defeatEnemy(e, (Math.sign(dog.vx) || dog.facing) * 9);
        e.vy = -9;
        playKillSound();
        statusEl.textContent = `${level.name}: Bowled over!`;
      } else if (level.bath?.phase !== "rolling" && !e.faint) {
        takeHit("You bumped an enemy!");
      }
    }
  }

  updateBoss(level, dog);
  updateLairThumps(level, Date.now());

  state.bossProjectiles = state.bossProjectiles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    if (intersects(dog, p)) {
      takeHit("Corgi bark blast!");
      return false;
    }
    const age = Date.now() - p.bornAt;
    const out = p.x < state.cameraX - 120 || p.x > level.worldWidth + 80 || p.y > canvas.height + 120 || p.y < -120;
    return age < 5000 && !out;
  });

  for (const s of level.spikes) {
    if (!intersects(dog, s)) continue;
    if (hasZoomies(level)) scatterToyBricks(level, s, dog);
    else takeHit(level.house ? "Ouch, toy bricks!" : level.backyard ? "Ouch, rose thorns!" : level.fair ? "Ouch, pitchforks!" : "Ouch, spikes!");
  }
  for (const pool of level.lavaPools || []) {
    if (intersects(dog, pool)) takeHit("Too hot! Lava!");
  }

  const flagTouch = intersects(dog, level.finishFlag);
  const bossDone = !level.boss || level.boss.dead;
  const moles = molesLeft(level);
  if (flagTouch && state.bonesCollected === state.totalBones && bossDone && !moles && !pigletLost(level)) {
    startLevelCelebration();
  } else if (flagTouch) {
    if (state.bonesCollected < state.totalBones) {
      statusEl.textContent = `${level.name}: Need all bones first (${state.bonesCollected}/${state.totalBones})`;
    } else if (moles) {
      statusEl.textContent = `${level.name}: ${moles} mole${moles === 1 ? "" : "s"} still digging up the yard! Jump on ${moles === 1 ? "it" : "them"}`;
    } else if (pigletLost(level)) {
      statusEl.textContent = `${level.name}: Take the piglet home first!`;
    } else if (!bossDone) {
      statusEl.textContent = bossStatusText(level);
    }
  }

  followDogWithCamera(level, dog);
}

// ---- Level 20: the mailman ----
function mailSay(m, text, ticks = 60) {
  m.line = text;
  m.lineTicks = ticks;
}

function mailShortsRect(m) {
  return { x: m.x - 44, y: m.y - 228, w: 88, h: 104 };
}

// True until the window breaks away.
function mailBehindWindow(m) {
  return m.phase === "stroll" || m.phase === "down" || m.phase === "window";
}

function mailBodyRect(m) {
  if (m.phase === "down") return { x: m.x - 60, y: m.y - 195, w: 120, h: 195 };
  return { x: m.x - 46, y: m.y - 230, w: 92, h: 230 };
}

// The front of Henry catches letters; the back half gets hit by them.
function mailMouthRect(dog) {
  return { x: dog.facing > 0 ? dog.x + 44 : dog.x - 18, y: dog.y - 18, w: 48, h: 44 };
}

function mailBackRect(dog) {
  return { x: dog.facing > 0 ? dog.x + 6 : dog.x + 34, y: dog.y + 4, w: 34, h: 30 };
}

function mailMouthPoint(dog) {
  return { x: dog.facing > 0 ? dog.x + dog.w + 4 : dog.x - 4, y: dog.y + 8 };
}

function mailBurst(m, x, y, count, colors, spread = 7) {
  for (let i = 0; i < count; i++) {
    m.bits.push({
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * spread * 2,
      vy: -Math.random() * spread,
      size: 5 + Math.random() * 9,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.4,
      color: colors[i % colors.length],
      life: 70,
    });
  }
}

// Bark throws a caught letter. Returns true when a letter was thrown.
function throwMailLetter() {
  const m = levelRuntime.mail;
  if (state.mode !== "playing" || !m || m.held <= 0 || m.grab > 0) return false;
  if (!["down", "window", "shorts"].includes(m.phase)) return false;
  const from = mailMouthPoint(state.dog);
  const targetY = m.y - (m.phase === "down" ? 110 : 170);
  const ticks = Math.max(12, Math.hypot(m.x - from.x, targetY - from.y) / 13);
  // Lead him a little, but never aim past the edge of the screen.
  const targetX = Math.max(30, Math.min(930, m.x + m.speed * m.dir * ticks));
  m.thrown.push({ x: from.x, y: from.y, vx: (targetX - from.x) / ticks, vy: (targetY - from.y) / ticks, angle: 0 });
  m.held -= 1;
  state.combat.barkFlashUntil = Date.now() + 140;
  playShortBarkSound();
  return true;
}

function knockMailmanDown(level, m) {
  m.phase = "down";
  m.phaseTicks = 0;
  m.speed = 0;
  m.stun = 0;
  for (let i = 0; i < MAIL_SPILL_COUNT; i++) {
    // Fan the letters out across the room.
    const landX = 90 + (780 * (i + Math.random() * 0.6)) / (MAIL_SPILL_COUNT - 0.4);
    const x = m.x + m.dir * 40;
    m.letters.push({
      x,
      y: m.y - 230,
      vx: (landX - x) / 210,
      vy: -3.5 - Math.random() * 2,
      angle: Math.random() * 3,
      spin: 0.12,
      landed: 0,
      spill: true,
      sway: Math.random() * 6,
    });
  }
  mailBurst(m, m.x, m.y - 200, 14, ["#ffffff", "#f5e9c8", "#ffd45e"], 6);
  state.shakeUntil = Math.max(state.shakeUntil, Date.now() + 300);
  state.shakeIntensity = 6;
  playKillSound();
  mailSay(m, "Whoa! My mail!", 100);
  statusEl.textContent = `${level.name}: Down he goes! Grab the letters and bark to throw them!`;
}

// Regular barks land one hit each; three knock him down. Barks from the floor pass under the window.
function updateMailBarkHits(level, m) {
  if (m.phase !== "stroll" || m.stun > 0) return;
  for (const wave of state.combat.barkWaves) {
    if (wave.mailHit || !intersects(wave, mailBodyRect(m))) continue;
    wave.mailHit = true;
    m.barkHits += 1;
    if (m.barkHits >= MAIL_BARKS_NEEDED) {
      knockMailmanDown(level, m);
      return;
    }
    m.stun = 24;
    playHitSound();
    mailSay(m, ["Hey! Quiet down!", "Easy, mutt!"][m.barkHits - 1], 70);
    statusEl.textContent = `${level.name}: Bark hit! ${m.barkHits}/${MAIL_BARKS_NEEDED}`;
  }
}

function superBarkMailman() {
  const m = levelRuntime.mail;
  if (!m) return;
  m.letters = m.letters.filter((l) => l.spill);
  if (m.phase !== "stroll" || state.dog.onGround || m.x < 0 || m.x > canvas.width) return;
  m.barkHits = MAIL_BARKS_NEEDED;
  knockMailmanDown(levelRuntime, m);
}

function mailWindowAt(x, margin = 0) {
  return MAIL_WINDOWS.some((w) => x > w.left + margin && x < w.right - margin);
}

function mailThrowAtDog(m, dog) {
  const x = m.x + m.dir * 40;
  const y = m.y - 222;
  const progress = m.phase === "window" ? m.returned : m.rips;
  const ticks = 74 - progress * 4;
  const targetX = Math.max(20, Math.min(940, dog.x + dog.w / 2 + (Math.random() - 0.5) * 90));
  const targetY = dog.y + 10;
  m.letters.push({
    x,
    y,
    vx: (targetX - x) / ticks,
    vy: (targetY - y - 0.5 * MAIL_LETTER_GRAVITY * ticks * ticks) / ticks,
    angle: 0,
    spin: (Math.random() - 0.5) * 0.24,
    landed: 0,
  });
  tone(520, 90, "triangle", 0.03, 260);
}

function updateMailWalk(m) {
  if (mailBehindWindow(m)) {
    // He strolls past the window, off one side, then back again.
    m.speed = 2.3 + m.returned * 0.25;
    if (m.wait > 0) {
      m.wait -= 1;
      m.speed = 0;
      if (m.wait === 0) m.dir *= -1;
      return;
    }
    if ((m.dir > 0 && m.x > 1070) || (m.dir < 0 && m.x < -110)) {
      m.wait = 30;
      return;
    }
  } else {
    m.speed = 1.9 + m.rips * 0.4 + (m.panic > 0 ? 2.2 : 0);
    m.turnIn -= 1;
    if (m.x < 100) m.dir = 1;
    else if (m.x > 860) m.dir = -1;
    else if (m.turnIn <= 0) {
      m.dir *= -1;
      m.turnIn = 110 + Math.random() * 150;
    }
  }
  m.x += m.speed * m.dir;
  m.walk += m.speed * 0.045;
}

function breakMailWindow(level, m) {
  m.phase = "break";
  m.phaseTicks = 0;
  m.letters = [];
  m.thrown = [];
  m.held = 0;
  m.windup = 0;
  m.stun = 0;
  for (const w of MAIL_WINDOWS) {
    for (let x = w.left + 20; x < w.right; x += 44) {
      mailBurst(m, x, 130 + Math.random() * 230, 4, ["#dff4ff", "#b9e2f5", "#f6f1e2", "#ffffff"], 8);
    }
  }
  state.shakeUntil = Date.now() + 500;
  state.shakeIntensity = 7;
  tone(1500, 260, "sawtooth", 0.04, 300);
  playHitSound();
  mailSay(m, "You broke the window!", 100);
  statusEl.textContent = `${level.name}: The window is gone! Jump up and grab his shorts!`;
}

function finishMailRip(level, m, dog) {
  m.rips += 1;
  mailBurst(m, m.x, m.y - 170, 16, [MAIL_NAVY, "#5a73a8", MAIL_NAVY_FAR], 6);
  dog.vx = -m.grabFacing * 5;
  dog.vy = -4;
  dog.onGround = false;
  state.hitControlLockUntil = Date.now() + 200;
  state.invulnerableUntil = Math.max(state.invulnerableUntil, Date.now() + 500);
  playKillSound();
  if (m.rips < MAIL_RIPS_NEEDED) {
    m.panic = MAIL_PANIC_TICKS;
    m.dir = m.x < dog.x + dog.w / 2 ? -1 : 1;
    if (m.x < 260) m.dir = 1;
    else if (m.x > 700) m.dir = -1;
    m.turnIn = MAIL_PANIC_TICKS + 40;
    mailSay(m, ["Yikes!", "My shorts!", "Bad dog!", "Not again!"][m.rips - 1]);
    statusEl.textContent = `${level.name}: RIIIP! ${m.rips}/${MAIL_RIPS_NEEDED}`;
    return;
  }
  m.phase = "flee";
  m.phaseTicks = 0;
  m.letters = [];
  m.thrown = [];
  m.held = 0;
  m.runFrom = { x: m.x, y: m.y };
  m.dir = m.x < m.truck.x ? 1 : -1;
  mailSay(m, "My good shorts!", 80);
  statusEl.textContent = `${level.name}: The mailman's shorts are gone! He's running for his truck!`;
}

function updateMailGrab(level, m, dog) {
  if (dog.onGround) m.grabReady = true;
  if (m.grab > 0) {
    m.grab -= 1;
    const gripX = m.x - m.grabFacing * 22;
    dog.facing = m.grabFacing;
    dog.x = Math.max(0, Math.min(level.worldWidth - dog.w, m.grabFacing > 0 ? gripX - dog.w - 4 : gripX + 4));
    dog.y = m.y - 158;
    dog.vx = 0;
    dog.vy = 0;
    dog.onGround = false;
    if (m.grab % 9 === 0) tone(170 + Math.random() * 60, 70, "sawtooth", 0.035, 90);
    if (m.grab === 0) finishMailRip(level, m, dog);
    return;
  }
  if (state.rainbowInvincible && m.phase === "shorts" && intersects(dog, mailBodyRect(m))) {
    m.rips = MAIL_RIPS_NEEDED - 1;
    m.grabFacing = dog.facing;
    finishMailRip(level, m, dog);
    return;
  }
  if (m.phase === "shorts" && m.grabReady && m.panic <= 0 && !dog.onGround && intersects(mailMouthRect(dog), mailShortsRect(m))) {
    m.grab = MAIL_GRAB_TICKS;
    m.grabFacing = dog.facing;
    m.grabReady = false;
    m.windup = 0;
    statusEl.textContent = `${level.name}: Got his shorts!`;
  }
}

function updateMailLetters(level, m, dog) {
  m.letters = m.letters.filter((l) => {
    if (l.landed > 0) {
      l.landed -= 1;
      if (l.landed === 0) return false;
      if (!l.spill) return true;
    } else {
      l.vy += MAIL_LETTER_GRAVITY;
      if (l.spill) {
        // Spilled mail flutters down slowly.
        l.vy = Math.min(1.7, l.vy);
        l.sway += 0.07;
        l.x += Math.sin(l.sway) * 1.6;
        l.angle = Math.sin(l.sway) * 0.5;
      }
      l.x += l.vx;
      l.y += l.vy;
      l.angle += l.spin;
    }
    if (m.grab > 0) return l.y < 560;
    const box = { x: l.x - 13, y: l.y - 9, w: 26, h: 18 };
    if (Date.now() >= state.hitControlLockUntil && intersects(box, mailMouthRect(dog))) {
      if (m.held >= MAIL_MAX_HELD && l.spill) return true;
      if (m.held >= MAIL_MAX_HELD) {
        // Mouth full: the letter bounces off harmlessly.
        l.vy = -4;
        l.vx = dog.facing * 3;
        l.y = dog.y - 30;
        return true;
      }
      m.held += 1;
      m.caughtOnce = true;
      playBoneSound();
      statusEl.textContent = `${level.name}: Caught one! Bark to throw it back.`;
      return false;
    }
    if (!l.spill && intersects(box, mailBackRect(dog))) {
      takeHit("Paper cut!");
      return false;
    }
    if (l.y >= 494 && l.landed <= 0) {
      l.y = 494;
      l.angle = 0;
      l.landed = l.spill ? MAIL_SPILL_REST_TICKS : 40;
    }
    return l.x > -60 && l.x < 1020;
  });

  m.thrown = m.thrown.filter((l) => {
    l.x += l.vx;
    l.y += l.vy;
    l.angle += 0.35;
    if (["down", "window", "shorts"].includes(m.phase) && intersects({ x: l.x - 13, y: l.y - 9, w: 26, h: 18 }, mailBodyRect(m))) {
      mailBurst(m, l.x, l.y, 7, ["#ffffff", "#f5e9c8", "#e2584d"], 4);
      playHitSound();
      m.stun = MAIL_STUN_TICKS;
      m.windup = 0;
      if (m.phase !== "shorts") {
        m.stun = m.phase === "window" ? 24 : 0;
        m.returned += 1;
        mailSay(m, ["Ouch!", "Hey!", "Stop that!", "Return to sender?!"][m.returned - 1] || "", 50);
        statusEl.textContent = `${level.name}: Special delivery! ${m.returned}/${MAIL_RETURNS_NEEDED}`;
      } else {
        mailSay(m, "Oof!", 50);
      }
      return false;
    }
    return l.x > -60 && l.x < 1020 && l.y > -60;
  });
  if ((m.phase === "window" || m.phase === "down") && m.returned >= MAIL_RETURNS_NEEDED) breakMailWindow(level, m);
}

// Run from the window to the parked truck, shrinking with distance.
function updateMailEscape(m) {
  const wait = 45;
  if (m.phaseTicks < wait) return;
  const ticks = Math.max(80, Math.abs(m.truck.x - m.runFrom.x) / 5);
  const t = Math.min(1, (m.phaseTicks - wait) / ticks);
  m.x = m.runFrom.x + (m.truck.x - 30 - m.runFrom.x) * t;
  m.y = m.runFrom.y + (346 - m.runFrom.y) * t;
  m.scale = 1 - 0.64 * t;
  m.walk += 0.3;
  if (t >= 1) {
    m.phase = "truck";
    m.phaseTicks = 0;
    mailSay(m, "I'll be back tomorrow, dog! You'll see!", 400);
    tone(90, 400, "sawtooth", 0.04, 60);
  }
}

function updateMailman(level, dog) {
  const m = level.mail;
  m.phaseTicks += 1;
  if (m.lineTicks > 0) m.lineTicks -= 1;
  if (m.panic > 0) m.panic -= 1;
  m.bits = m.bits.filter((b) => {
    b.vy += 0.3;
    b.x += b.vx;
    b.y += b.vy;
    b.angle += b.spin;
    b.life -= 1;
    return b.life > 0;
  });

  const sitting = m.phase === "down" && m.phaseTicks < MAIL_DOWN_TICKS;
  m.fall = sitting ? Math.min(1, m.fall + 0.07) : Math.max(0, m.fall - 0.05);
  updateMailBarkHits(level, m);

  if (m.phase === "break") {
    const t = Math.min(1, m.phaseTicks / MAIL_BREAK_TICKS);
    m.y = MAIL_OUTSIDE_Y + (MAIL_INSIDE_Y - MAIL_OUTSIDE_Y) * t;
    m.x += (Math.max(140, Math.min(820, m.x)) - m.x) * 0.06;
    m.walk += 0.1;
    if (t >= 1) {
      m.phase = "shorts";
      m.phaseTicks = 0;
      m.throwIn = 70;
      level.hearts.push({ x: 468, y: 396, w: 24, h: 24, taken: false });
    }
  } else if (m.phase === "down") {
    if (m.phaseTicks === MAIL_DOWN_TICKS) mailSay(m, "Now you're gonna get it!", 90);
    if (m.phaseTicks > MAIL_DOWN_TICKS && m.fall <= 0) {
      m.phase = "window";
      m.phaseTicks = 0;
      m.throwIn = 40;
    }
  } else if (m.phase === "flee") {
    updateMailEscape(m);
  } else if (m.phase === "truck") {
    if (m.phaseTicks > 50) m.truck.vx = Math.max(-9, m.truck.vx - 0.05);
    m.truck.x += m.truck.vx;
    if (m.phaseTicks % 7 === 0) tone(62 - m.truck.vx * 5, 90, "sawtooth", 0.02, 50);
    if (m.truck.x < -230) {
      level.boss.dead = true;
      level.boss.health = 0;
      startLevelCelebration();
      return;
    }
  } else if (m.stun > 0) {
    m.stun -= 1;
    m.speed = 0;
  } else if (m.grab <= 0) {
    updateMailWalk(m);
    if (m.phase === "stroll") {
      if (m.phaseTicks === 80) mailSay(m, "Just the mail, pup.", 110);
    } else if (m.panic > 0) {
      m.windup = 0;
    } else if (m.windup > 0) {
      m.windup -= 1;
      if (m.windup === 0) mailThrowAtDog(m, dog);
    } else {
      m.throwIn -= 1;
      if (m.throwIn <= 0 && (m.phase === "shorts" || mailWindowAt(m.x, 20))) {
        m.windup = 26;
        m.throwIn = m.phase === "window" ? 62 - m.returned * 5 : 105 - m.rips * 6;
      }
    }
  }

  updateMailGrab(level, m, dog);
  updateMailLetters(level, m, dog);

  const boss = level.boss;
  boss.x = m.x - boss.w / 2;
  boss.y = m.y - boss.h;
  boss.dir = m.dir;
  boss.health = Math.max(0, boss.maxHealth - m.returned - m.rips);
}

function mailLayer(paint) {
  const layer = document.createElement("canvas");
  layer.width = canvas.width;
  layer.height = canvas.height;
  paint(layer.getContext("2d"));
  return layer;
}

function mailPoly(c, points) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}

// The side windows flare toward the viewer, like the angled sides of a bay.
const MAIL_WINDOW_SHAPES = [
  [[30, 74], [214, 84], [214, 380], [30, 396]],
  [[264, 84], [696, 84], [696, 380], [264, 380]],
  [[746, 84], [930, 74], [930, 396], [746, 380]],
];
const MAIL_OPEN_SHAPE = [[30, 74], [240, 84], [720, 84], [930, 74], [930, 494], [720, 468], [240, 468], [30, 494]];

const MAIL_ART_OUTLINE = "#3a241a"; // scenery outline, a step lighter than the characters'

function mailScenePath(c, fill, pathFn, lineWidth = 2) {
  c.beginPath();
  pathFn();
  c.fillStyle = fill;
  c.fill();
  if (lineWidth) {
    c.strokeStyle = MAIL_ART_OUTLINE;
    c.lineWidth = lineWidth;
    c.stroke();
  }
}

// Overlapping circles drawn as one outlined puffy shape (tree tops, bushes).
function paintMailPuff(c, circles, base, light, dark) {
  c.fillStyle = MAIL_ART_OUTLINE;
  for (const [x, y, r] of circles) {
    c.beginPath();
    c.arc(x, y, r + 2, 0, Math.PI * 2);
    c.fill();
  }
  c.save();
  c.beginPath();
  for (const [x, y, r] of circles) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, Math.PI * 2);
  }
  c.fillStyle = dark;
  c.fill();
  c.clip();
  for (const [x, y, r] of circles) {
    c.fillStyle = base;
    c.beginPath();
    c.arc(x - r * 0.12, y - r * 0.2, r * 0.95, 0, Math.PI * 2);
    c.fill();
  }
  for (const [x, y, r] of circles) {
    c.fillStyle = light;
    c.beginPath();
    c.ellipse(x - r * 0.28, y - r * 0.42, r * 0.48, r * 0.32, -0.4, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = "rgba(20, 60, 30, 0.35)";
  c.lineWidth = 1.5;
  c.lineCap = "round";
  for (const [x, y, r] of circles) {
    for (const [dx, dy] of [[0.3, 0.1], [-0.3, 0.3], [0.05, 0.55]]) {
      c.beginPath();
      c.arc(x + r * dx, y + r * dy, 4, 0.2, Math.PI - 0.2);
      c.stroke();
    }
  }
  c.restore();
}

function paintMailTree(c, x, base, s, tones) {
  c.save();
  c.translate(x, base);
  c.scale(s, s);
  c.lineJoin = "round";
  mailScenePath(c, "#7a5233", () => {
    c.moveTo(-15, 2);
    c.quadraticCurveTo(-7, -8, -8, -44);
    c.lineTo(-20, -66);
    c.lineTo(-13, -68);
    c.lineTo(-2, -54);
    c.lineTo(12, -72);
    c.lineTo(18, -68);
    c.lineTo(8, -44);
    c.quadraticCurveTo(7, -8, 16, 2);
    c.closePath();
  });
  c.strokeStyle = "rgba(40, 22, 10, 0.5)";
  c.lineWidth = 1.5;
  for (const lx of [-3, 2]) {
    c.beginPath();
    c.moveTo(lx, -4);
    c.quadraticCurveTo(lx - 2, -20, lx + 1, -38);
    c.stroke();
  }
  paintMailPuff(c, [[-30, -78, 24], [30, -78, 23], [-20, -104, 25], [20, -106, 25], [0, -124, 23], [0, -86, 28]], ...tones);
  c.restore();
}

function paintMailBush(c, x, base, s) {
  c.save();
  c.translate(x, base);
  c.scale(s, s);
  c.beginPath();
  c.rect(-60, -60, 120, 60);
  c.clip();
  paintMailPuff(c, [[-20, -8, 14], [20, -8, 14], [0, -14, 18]], "#5fae5c", "#8bcf78", "#3f8748");
  c.fillStyle = "#f27f9a";
  for (const [fx, fy] of [[-18, -12], [-4, -22], [9, -12], [22, -13]]) {
    c.beginPath();
    c.arc(fx, fy, 2.6, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function paintMailHouse(c, x, w, h, look) {
  const base = 298;
  const top = base - h;
  const mid = x + w / 2;
  const peak = top - w * 0.36;
  c.save();
  c.lineJoin = "round";
  // Chimney
  mailScenePath(c, "#b5654a", () => c.rect(x + w * 0.72, peak + 6, 18, 40));
  c.strokeStyle = "rgba(70, 28, 16, 0.45)";
  c.lineWidth = 1;
  for (let y = peak + 13; y < peak + 40; y += 7) {
    c.beginPath();
    c.moveTo(x + w * 0.72, y);
    c.lineTo(x + w * 0.72 + 18, y);
    c.stroke();
  }
  mailScenePath(c, "#8f4a35", () => c.roundRect(x + w * 0.72 - 3, peak + 1, 24, 7, 2));
  // Wall with siding
  mailScenePath(c, look.wall, () => {
    c.moveTo(x, base);
    c.lineTo(x, top);
    c.lineTo(mid, peak + 10);
    c.lineTo(x + w, top);
    c.lineTo(x + w, base);
    c.closePath();
  });
  c.save();
  c.clip();
  c.strokeStyle = "rgba(70, 45, 25, 0.16)";
  c.lineWidth = 1.2;
  for (let y = peak + 14; y < base; y += 8) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.stroke();
  }
  const shade = c.createLinearGradient(x, 0, x + w, 0);
  shade.addColorStop(0, "rgba(255, 255, 255, 0.25)");
  shade.addColorStop(0.6, "rgba(255, 255, 255, 0)");
  shade.addColorStop(1, "rgba(60, 35, 20, 0.22)");
  c.fillStyle = shade;
  c.fillRect(x, peak, w, base - peak);
  c.fillStyle = "rgba(60, 35, 20, 0.2)"; // shadow under the eaves
  mailPoly(c, [[x, top], [mid, peak + 10], [x + w, top], [x + w, top + 12], [mid, peak + 24], [x, top + 12]]);
  c.fill();
  c.restore();
  // Roof: two thick shingled slopes
  for (const side of [-1, 1]) {
    const ex = mid + side * (w / 2 + 14);
    const ey = top + 9;
    mailScenePath(c, look.roof, () => {
      c.moveTo(mid, peak - 8);
      c.lineTo(ex, ey - 8);
      c.quadraticCurveTo(ex + side * 3, ey + 2, ex - side * 5, ey + 5);
      c.lineTo(mid, peak + 13);
      c.closePath();
    });
    c.save();
    c.clip();
    c.strokeStyle = "rgba(30, 14, 10, 0.4)";
    c.lineWidth = 1.3;
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      c.beginPath();
      c.arc(mid + (ex - mid) * t, peak + 2 + (ey - peak - 4) * t, 7, 0, Math.PI);
      c.stroke();
    }
    c.strokeStyle = "rgba(255, 255, 255, 0.3)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(mid, peak - 6);
    c.lineTo(ex, ey - 6);
    c.stroke();
    c.restore();
  }
  // Round attic window
  mailScenePath(c, "#fff8e8", () => c.arc(mid, top - 4, 10, 0, Math.PI * 2));
  mailScenePath(c, "#8ec9e2", () => c.arc(mid, top - 4, 6.5, 0, Math.PI * 2), 1.4);
  // Windows with shutters, curtains and flower boxes
  const windowAt = (wx, wy) => {
    for (const sx of [wx - 9, wx + 27]) {
      mailScenePath(c, look.shutter, () => c.roundRect(sx, wy - 1, 8, 30, 2), 1.6);
      c.strokeStyle = "rgba(20, 10, 5, 0.35)";
      c.lineWidth = 1;
      for (let y = wy + 4; y < wy + 27; y += 4) {
        c.beginPath();
        c.moveTo(sx + 2, y);
        c.lineTo(sx + 6, y);
        c.stroke();
      }
    }
    mailScenePath(c, "#fff8e8", () => c.roundRect(wx - 1, wy - 2, 28, 32, 3), 1.8);
    c.fillStyle = "#7fbddb";
    c.fillRect(wx + 2, wy + 1, 22, 26);
    c.fillStyle = "#fff3d2";
    mailPoly(c, [[wx + 2, wy + 1], [wx + 11, wy + 1], [wx + 2, wy + 20]]);
    c.fill();
    mailPoly(c, [[wx + 24, wy + 1], [wx + 15, wy + 1], [wx + 24, wy + 20]]);
    c.fill();
    c.strokeStyle = "#fff8e8";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(wx + 13, wy + 1);
    c.lineTo(wx + 13, wy + 27);
    c.moveTo(wx + 2, wy + 14);
    c.lineTo(wx + 24, wy + 14);
    c.stroke();
    mailScenePath(c, "#9a6238", () => c.roundRect(wx - 3, wy + 30, 32, 7, 2), 1.5);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? "#ffd45e" : "#f0627f";
      c.beginPath();
      c.arc(wx + 1 + i * 6, wy + 28, 3, 0, Math.PI * 2);
      c.fill();
    }
  };
  windowAt(x + 18, base - 64);
  windowAt(x + w - 44, base - 64);
  // Front door, awning and step
  mailScenePath(c, "#fff8e8", () => c.roundRect(mid - 16, base - 57, 32, 57, [14, 14, 0, 0]));
  mailScenePath(c, look.door, () => c.roundRect(mid - 12, base - 53, 24, 53, [11, 11, 0, 0]), 1.6);
  mailScenePath(c, "#ffe9a8", () => c.roundRect(mid - 7, base - 46, 14, 13, [7, 7, 1, 1]), 1.2);
  c.strokeStyle = "rgba(20, 10, 5, 0.35)";
  c.lineWidth = 1.3;
  c.strokeRect(mid - 7, base - 27, 14, 17);
  c.fillStyle = "#ffd45e";
  c.beginPath();
  c.arc(mid + 8, base - 27, 2, 0, Math.PI * 2);
  c.fill();
  mailScenePath(c, "#cfc6b6", () => c.roundRect(mid - 22, base - 5, 44, 7, 2), 1.6);
  c.restore();
}

function paintMailOutside(c) {
  // Same sky, clouds and round hills as the outdoor levels
  const sky = c.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, "#7fd0ff");
  sky.addColorStop(1, "#d4f2ff");
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 540);
  c.fillStyle = "rgba(255, 255, 255, 0.75)";
  for (const [x, y, s] of [[110, 126, 0.7], [370, 146, 0.8], [620, 122, 0.75], [880, 138, 0.7]]) {
    c.beginPath();
    c.ellipse(x, y, 56 * s, 24 * s, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(x + 42 * s, y - 8 * s, 40 * s, 20 * s, 0, 0, Math.PI * 2);
    c.ellipse(x - 40 * s, y - 5 * s, 34 * s, 18 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#9dd59f";
  for (const x of [60, 380, 700, 1000]) {
    c.beginPath();
    c.arc(x, 330, 160, Math.PI, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#6db77d";
  for (const x of [-40, 230, 520, 830]) {
    c.beginPath();
    c.arc(x, 330, 118, Math.PI, Math.PI * 2);
    c.fill();
  }

  // Far lawns
  c.fillStyle = "#86cb72";
  c.fillRect(0, 288, 960, 30);
  // Picket fence between the houses
  for (let x = -4; x < 960; x += 13) {
    mailScenePath(c, "#fdf8ec", () => {
      c.moveTo(x, 300);
      c.lineTo(x, 276);
      c.lineTo(x + 4.5, 270);
      c.lineTo(x + 9, 276);
      c.lineTo(x + 9, 300);
      c.closePath();
    }, 1.3);
  }
  mailScenePath(c, "#fdf8ec", () => c.rect(-5, 282, 970, 4), 1.2);

  const green = ["#5cab5d", "#8ed27c", "#3c8147"];
  const lime = ["#7dbb52", "#b0dc78", "#518c3c"];
  paintMailTree(c, 238, 300, 0.95, green);
  paintMailTree(c, 494, 300, 0.92, lime);
  paintMailTree(c, 720, 300, 1, green);
  paintMailHouse(c, 48, 140, 80, { wall: "#f3cf9c", roof: "#b8543f", door: "#3f7f86", shutter: "#3f7f86" });
  paintMailHouse(c, 292, 150, 84, { wall: "#cfe0ea", roof: "#54708f", door: "#c4503f", shutter: "#3d5877" });
  paintMailHouse(c, 548, 140, 80, { wall: "#f6e6a9", roof: "#97603a", door: "#4f7f4a", shutter: "#4f7f4a" });
  paintMailHouse(c, 776, 146, 82, { wall: "#ecbfae", roof: "#76506a", door: "#6a4a33", shutter: "#76506a" });
  for (const [x, s] of [[52, 0.8], [182, 0.75], [298, 0.8], [438, 0.8], [552, 0.75], [686, 0.8], [780, 0.8], [918, 0.8]]) paintMailBush(c, x, 301, s);

  // Road with a curb, worn patches and lane marks
  mailScenePath(c, "#ddd6c8", () => c.rect(-5, 306, 970, 7), 1.6);
  const road = c.createLinearGradient(0, 312, 0, 352);
  road.addColorStop(0, "#6c7480");
  road.addColorStop(1, "#858d98");
  c.fillStyle = road;
  c.fillRect(0, 313, 960, 38);
  c.fillStyle = "rgba(40, 46, 56, 0.16)";
  for (const [x, y, rx] of [[150, 322, 46], [420, 342, 60], [640, 320, 44], [860, 341, 52]]) {
    c.beginPath();
    c.ellipse(x, y, rx, 5, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = "rgba(36, 40, 50, 0.45)";
  c.lineWidth = 1.3;
  for (const x of [94, 330, 590, 890]) {
    c.beginPath();
    c.moveTo(x, 314);
    c.lineTo(x + 7, 321);
    c.lineTo(x + 3, 326);
    c.lineTo(x + 12, 334);
    c.stroke();
  }
  for (let x = 6; x < 960; x += 64) mailScenePath(c, "#ffd968", () => c.roundRect(x, 330, 34, 4, 2), 0);
  mailScenePath(c, "#596069", () => c.ellipse(312, 342, 17, 4.5, 0, 0, Math.PI * 2), 1.6);
  // Near curb and sidewalk
  mailScenePath(c, "#cfc7b8", () => c.rect(-5, 350, 970, 6), 1.6);
  c.fillStyle = "#e6dfd0";
  c.fillRect(0, 356, 960, 26);
  c.strokeStyle = "rgba(90, 74, 54, 0.45)";
  c.lineWidth = 1.6;
  for (let x = 30; x < 980; x += 84) {
    c.beginPath();
    c.moveTo(x, 356);
    c.lineTo(x - 7, 382);
    c.stroke();
  }
  // Hydrant and mailbox on the far curb, so the truck passes in front of them
  c.save();
  c.translate(196, 311);
  mailScenePath(c, "#d8443c", () => c.roundRect(-9, -26, 18, 28, 3));
  mailScenePath(c, "#e8584c", () => c.arc(0, -26, 9, Math.PI, Math.PI * 2));
  mailScenePath(c, "#f0c24a", () => c.roundRect(-13, -19, 26, 7, 3), 1.6);
  mailScenePath(c, "#b8342e", () => c.roundRect(-12, 0, 24, 5, 2), 1.6);
  c.restore();
  c.save();
  c.translate(458, 311);
  mailScenePath(c, "#8a5a34", () => c.rect(-3, -30, 6, 32));
  mailScenePath(c, "#5a7fc0", () => c.roundRect(-17, -48, 34, 20, [10, 10, 2, 2]));
  mailScenePath(c, "#e4483f", () => c.rect(10, -54, 4, 14), 1.4);
  c.restore();

  // Front lawn, with tufts, flowers and stepping stones
  const lawn = c.createLinearGradient(0, 382, 0, 500);
  lawn.addColorStop(0, "#8ed27c");
  lawn.addColorStop(1, "#58a75f");
  mailScenePath(c, lawn, () => {
    c.moveTo(-5, 382);
    for (let x = -5; x < 965; x += 10) c.quadraticCurveTo(x + 5, 377, x + 10, 382);
    c.lineTo(970, 545);
    c.lineTo(-5, 545);
    c.closePath();
  }, 1.4);
  for (const [x, y, rx] of [[190, 398, 26], [214, 424, 32], [196, 456, 38], [706, 402, 27], [734, 430, 33]]) {
    mailScenePath(c, "#cfc6b6", () => c.ellipse(x, y, rx, rx * 0.26, 0, 0, Math.PI * 2), 1.6);
    c.fillStyle = "rgba(255, 255, 255, 0.35)";
    c.beginPath();
    c.ellipse(x - rx * 0.2, y - 2, rx * 0.55, rx * 0.1, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.lineCap = "round";
  for (let i = 0; i < 80; i++) {
    const x = (i * 89) % 960;
    const y = 400 + ((i * 53) % 94);
    c.strokeStyle = i % 3 ? "rgba(38, 104, 56, 0.6)" : "rgba(200, 240, 160, 0.7)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 1, y - 6, x - 5, y - 8);
    c.moveTo(x + 2, y);
    c.lineTo(x + 3, y - 10);
    c.moveTo(x + 4, y);
    c.quadraticCurveTo(x + 5, y - 6, x + 9, y - 7);
    c.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const x = 40 + ((i * 173) % 890);
    const y = 404 + ((i * 41) % 80);
    c.fillStyle = ["#fff", "#ffd45e", "#f48aa4"][i % 3];
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.arc(x + Math.cos(k * 1.257) * 3.4, y + Math.sin(k * 1.257) * 3.4, 2.4, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#e08a2c";
    c.beginPath();
    c.arc(x, y, 2, 0, Math.PI * 2);
    c.fill();
  }
}

function paintMailBlinds(c, shape) {
  // Raised blinds: a head rail, a few slats and the pull cords.
  const [[x1, top1], [x2, top2]] = shape;
  for (let i = 0; i < 6; i++) {
    const y1 = top1 + i * 7;
    const y2 = top2 + i * 7;
    c.fillStyle = i === 0 ? "#fffaf0" : i % 2 ? "#e9e2d2" : "#f7f1e4";
    mailPoly(c, [[x1, y1], [x2, y2], [x2, y2 + 7.5], [x1, y1 + 7.5]]);
    c.fill();
    c.strokeStyle = "rgba(90, 74, 50, 0.35)";
    c.lineWidth = 1;
    c.stroke();
  }
  c.strokeStyle = "#efe8d8";
  c.fillStyle = "#efe8d8";
  c.lineWidth = 1.5;
  for (const [x, len] of [[x1 + 16, 120], [x2 - 18, 150], [x2 - 12, 134]]) {
    c.beginPath();
    c.moveTo(x, top1 + 40);
    c.lineTo(x, top1 + len);
    c.stroke();
    c.beginPath();
    c.ellipse(x, top1 + len + 4, 3, 6, 0, 0, Math.PI * 2);
    c.fill();
  }
}

function paintMailChair(c) {
  c.save();
  c.lineJoin = "round";
  c.strokeStyle = "#5a3510";
  c.lineWidth = 2.5;
  const box = (x, y, w, h, r, from, to) => {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
    c.stroke();
  };
  c.fillStyle = "rgba(20, 10, 4, 0.35)";
  c.beginPath();
  c.ellipse(480, 500, 134, 9, 0, 0, Math.PI * 2);
  c.fill();
  box(378, 480, 16, 20, 3, "#8a4b22", "#5e3015");
  box(566, 480, 16, 20, 3, "#8a4b22", "#5e3015");
  box(396, 330, 168, 120, [22, 22, 6, 6], "#c98a35", "#a86c1f");
  c.strokeStyle = "rgba(255, 226, 160, 0.35)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(416, 344);
  c.quadraticCurveTo(480, 334, 544, 344);
  c.stroke();
  c.strokeStyle = "#5a3510";
  c.lineWidth = 2.5;
  box(368, 460, 224, 28, 6, "#a86c1f", "#855013");
  box(404, 430, 152, 38, 12, "#d19440", "#ad7124");
  box(360, 352, 50, 132, [24, 12, 6, 6], "#cd9038", "#9a611a");
  box(550, 352, 50, 132, [12, 24, 6, 6], "#cd9038", "#9a611a");
  c.strokeStyle = "rgba(90, 53, 16, 0.55)";
  c.lineWidth = 1.5;
  for (const x of [396, 564]) {
    c.beginPath();
    c.moveTo(x, 360);
    c.lineTo(x, 480);
    c.stroke();
  }
  c.restore();
}

function paintMailRoom(c, open) {
  const holes = open ? [MAIL_OPEN_SHAPE] : MAIL_WINDOW_SHAPES;
  const wall = c.createLinearGradient(0, 0, 0, 500);
  wall.addColorStop(0, "#efe6cd");
  wall.addColorStop(1, "#dccfae");
  c.fillStyle = wall;
  c.fillRect(0, 0, 960, 540);
  // Angled side walls and the soffit above the bay
  for (const [edge, inner] of [[0, 240], [960, 720]]) {
    const g = c.createLinearGradient(edge, 0, inner, 0);
    g.addColorStop(0, "rgba(120, 96, 56, 0.08)");
    g.addColorStop(1, "rgba(120, 96, 56, 0.4)");
    c.fillStyle = g;
    c.fillRect(Math.min(edge, inner), 0, 240, 500);
  }
  c.fillStyle = "#f3ebd6";
  c.fillRect(0, 0, 960, 34);
  c.fillStyle = "#b9a87f";
  mailPoly(c, [[0, 34], [960, 34], [960, 42], [720, 60], [240, 60], [0, 42]]);
  c.fill();
  c.strokeStyle = "rgba(96, 78, 44, 0.5)";
  c.lineWidth = 2;
  for (const x of [240, 720]) {
    c.beginPath();
    c.moveTo(x, 60);
    c.lineTo(x, 468);
    c.stroke();
  }
  // Hardwood floor and baseboard following the bay
  const floorLine = [[0, 498], [240, 468], [720, 468], [960, 498]];
  c.fillStyle = "#f7f1e0";
  mailPoly(c, [...floorLine.map(([x, y]) => [x, y - 14]), ...[...floorLine].reverse()]);
  c.fill();
  c.strokeStyle = "rgba(96, 78, 44, 0.45)";
  c.stroke();
  c.save();
  mailPoly(c, [...floorLine, [960, 540], [0, 540]]);
  c.clip();
  const floor = c.createLinearGradient(0, 468, 0, 540);
  floor.addColorStop(0, "#6b3d22");
  floor.addColorStop(1, "#8d5631");
  c.fillStyle = floor;
  c.fillRect(0, 460, 960, 80);
  c.strokeStyle = "rgba(40, 18, 8, 0.5)";
  c.lineWidth = 1.5;
  for (let x = -600; x < 1600; x += 58) {
    c.beginPath();
    c.moveTo(480 + (x - 480) * 0.8, 460);
    c.lineTo(x, 540);
    c.stroke();
  }
  c.restore();

  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000";
  for (const shape of holes) {
    mailPoly(c, shape);
    c.fill();
  }
  c.restore();

  c.lineJoin = "miter";
  for (const shape of holes) {
    if (!open) {
      paintMailBlinds(c, shape);
      // Soft glass reflection
      c.save();
      mailPoly(c, shape);
      c.clip();
      c.fillStyle = "rgba(255, 255, 255, 0.1)";
      const x = shape[0][0];
      mailPoly(c, [[x + 60, 60], [x + 110, 60], [x + 10, 400], [x - 40, 400]]);
      c.fill();
      c.restore();
    }
    mailPoly(c, shape);
    c.strokeStyle = "#8f7f5c";
    c.lineWidth = 17;
    c.stroke();
    c.strokeStyle = "#fbf6e8";
    c.lineWidth = 13;
    c.stroke();
    c.strokeStyle = "rgba(120, 100, 64, 0.5)";
    c.lineWidth = 2;
    c.stroke();
    if (!open) {
      const [, , [bx2, by2], [bx1, by1]] = shape;
      c.fillStyle = "#fffaf0";
      c.strokeStyle = "#8f7f5c";
      mailPoly(c, [[bx1 - 12, by1 + 2], [bx2 + 12, by2 + 2], [bx2 + 12, by2 + 14], [bx1 - 12, by1 + 14]]);
      c.fill();
      c.stroke();
    }
  }
  if (open) {
    // Put the floor edge back over the bottom of the trim.
    c.fillStyle = "#6b3d22";
    mailPoly(c, [[0, 498], [240, 467], [720, 467], [960, 498], [960, 506], [720, 478], [240, 478], [0, 506]]);
    c.fill();
  }
  paintMailChair(c);
}

let mailLayers = null;
function drawMailBackdrop(level) {
  if (!mailLayers) {
    mailLayers = {
      outside: mailLayer(paintMailOutside),
      room: mailLayer((c) => paintMailRoom(c, false)),
      open: mailLayer((c) => paintMailRoom(c, true)),
    };
  }
  const m = level.mail;
  ctx.drawImage(mailLayers.outside, 0, 0);
  drawMailTruck(m);
  if (!level.boss.dead) drawMailman(m);
  ctx.drawImage(mailBehindWindow(m) ? mailLayers.room : mailLayers.open, 0, 0);
  if (m.phase === "break" && m.phaseTicks < 14) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * (1 - m.phaseTicks / 14)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function mailHeartPrint(x, y) {
  ctx.fillStyle = "#e8435a";
  ctx.beginPath();
  ctx.arc(x - 2.4, y, 2.8, 0, Math.PI * 2);
  ctx.arc(x + 2.4, y, 2.8, 0, Math.PI * 2);
  ctx.moveTo(x - 5, y + 1);
  ctx.lineTo(x, y + 7);
  ctx.lineTo(x + 5, y + 1);
  ctx.fill();
}

const MAIL_SKIN = "#eab48c";
const MAIL_SKIN_FAR = "#cf9670";
const MAIL_NAVY = "#3a4f7c";
const MAIL_NAVY_FAR = "#2a3a5e";
const MAIL_SHIRT = "#a9c8ec";
const MAIL_SHIRT_FAR = "#83a4cc";

// Outline first, then fill, so jointed limbs read as one smooth shape.
function mailLimb(path, fill, width = 5) {
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = width;
  ctx.stroke(path);
  ctx.fillStyle = fill;
  ctx.fill(path);
}

function mailShade(path, color, pathFn) {
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = color;
  ctx.beginPath();
  pathFn();
  ctx.fill();
  ctx.restore();
}

// hip and knee are angles in radians; positive hip swings the leg forward.
function drawMailLeg(m, hip, knee, far) {
  const bare = m.rips >= MAIL_RIPS_NEEDED;
  ctx.save();
  ctx.translate(far ? 6 : -5, -208);
  ctx.rotate(-hip);

  const thigh = new Path2D("M -17 0 C -18 40 -14 70 -12 104 C -10 116 11 116 12 104 C 15 70 19 40 18 0 Z");
  const calf = new Path2D("M -12 -4 C -21 18 -17 46 -9 66 L -8 92 L 9 92 L 9 60 C 12 40 13 18 12 -4 C 9 -12 -9 -12 -12 -4 Z");
  const kneeTurn = new DOMMatrix().translate(0, 104).rotate((knee * 180) / Math.PI);
  const leg = new Path2D();
  leg.addPath(thigh);
  leg.addPath(calf, kneeTurn);
  mailLimb(leg, far ? MAIL_SKIN_FAR : MAIL_SKIN);

  // Shin: calf shading, leg hair, sock and shoe
  ctx.save();
  ctx.translate(0, 104);
  ctx.rotate(knee);
  mailShade(calf, "rgba(150, 80, 44, 0.28)", () => {
    ctx.moveTo(-24, -10);
    ctx.quadraticCurveTo(-4, 30, -4, 96);
    ctx.lineTo(-24, 96);
  });
  ctx.lineCap = "round";
  if (!far) {
    ctx.strokeStyle = "rgba(90, 50, 28, 0.55)";
    ctx.lineWidth = 1.3;
    for (const [x, y] of [[1, 16], [6, 23], [-3, 28], [4, 34], [-8, 20]]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y + 5);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(120, 62, 34, 0.7)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(3, -1, 7, 0.2, 2.2);
    ctx.stroke();
  }
  const sock = new Path2D("M -13 47 Q 0 52 12 46 L 10 94 L -10 94 L -9 68 Z");
  mailLimb(sock, far ? "#cdd2da" : "#f8f9fb", 4);
  mailShade(sock, "rgba(70, 84, 110, 0.18)", () => ctx.rect(-14, 44, 9, 54));
  for (const [y, color] of [[55, "#d8443c"], [61, "#3f66b0"]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, y);
    ctx.quadraticCurveTo(0, y + 3, 10, y - 1);
    ctx.stroke();
  }
  const shoe = new Path2D("M -14 82 C -17 92 -17 98 -16 103 L 37 103 C 39 92 28 88 18 86 C 12 84 11 80 9 78 C 2 83 -8 83 -14 82 Z");
  mailLimb(shoe, far ? "#23232b" : "#33343f", 4.5);
  mailShade(shoe, "rgba(255, 255, 255, 0.24)", () => ctx.ellipse(20, 91, 11, 3, 0.25, 0, Math.PI * 2));
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath();
  ctx.roundRect(-17, 100, 56, 6, 3);
  ctx.fill();
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "#dfe3ea";
  ctx.lineWidth = 1.8;
  for (const x of [8, 13]) {
    ctx.beginPath();
    ctx.moveTo(x - 2, 90);
    ctx.lineTo(x + 4, 85);
    ctx.stroke();
  }
  ctx.restore();

  // Shorts leg: more ragged with every rip, then heart boxers.
  const len = bare ? 42 : 86 - m.rips * 7;
  const jag = bare ? 0 : m.rips * 2.6;
  const cloth = new Path2D();
  cloth.moveTo(-26, -12);
  cloth.quadraticCurveTo(-24, len * 0.5, -27, len);
  for (let i = 1; i <= 6; i++) cloth.lineTo(-27 + i * 9, len + 3 * Math.sin((i / 6) * Math.PI) + (jag ? (i % 2 ? jag : -jag) : 0));
  cloth.quadraticCurveTo(25, len * 0.5, 26, -12);
  cloth.closePath();
  mailLimb(cloth, bare ? (far ? "#dfe0e8" : "#ffffff") : far ? MAIL_NAVY_FAR : MAIL_NAVY);
  mailShade(cloth, bare ? "rgba(90, 100, 140, 0.18)" : "rgba(10, 16, 40, 0.28)", () => {
    ctx.moveTo(-32, -14);
    ctx.quadraticCurveTo(-10, len * 0.5, -14, len + 20);
    ctx.lineTo(-34, len + 20);
  });
  if (!far && bare) for (const [x, y] of [[-14, 14], [8, 5], [0, 28], [16, 24]]) mailHeartPrint(x, y);
  if (!far && !bare) {
    ctx.save();
    ctx.clip(cloth);
    ctx.strokeStyle = "#a9c8ec";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.quadraticCurveTo(6, len * 0.5, 3, len + 8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(10, 16, 40, 0.5)";
    ctx.lineWidth = 1.8;
    if (!jag) {
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(-26, len - 7);
      ctx.quadraticCurveTo(0, len - 3, 26, len - 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const [x, y] of [[14, 14], [18, 26]]) {
      ctx.beginPath();
      ctx.moveTo(x + 8, y);
      ctx.quadraticCurveTo(x, y + 4, x - 4, y + 1);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// holding: "" | "letter" | "stack"
function drawMailArm(shoulderX, angle, elbow, far, holding = "") {
  const skin = far ? MAIL_SKIN_FAR : MAIL_SKIN;
  ctx.save();
  ctx.translate(shoulderX, -302);
  ctx.rotate(-angle);
  const upper = new Path2D("M -9 0 C -11 20 -9 34 -8 46 C -6 53 6 53 8 46 C 10 34 11 20 10 0 Z");
  const fore = new Path2D("M -8 -2 C -11 12 -7 30 -5 40 L 5 40 C 8 28 9 12 8 -2 C 6 -9 -6 -9 -8 -2 Z");
  const bend = new DOMMatrix().translate(0, 46).rotate((-elbow * 180) / Math.PI);
  const arm = new Path2D();
  arm.addPath(upper);
  arm.addPath(fore, bend);
  mailLimb(arm, skin);

  ctx.save();
  ctx.translate(0, 46);
  ctx.rotate(-elbow);
  mailShade(fore, "rgba(150, 80, 44, 0.28)", () => ctx.rect(-12, -10, 8, 56));
  if (holding === "letter") drawMailLetter(3, 56, 0.2);
  if (holding === "stack") {
    ctx.save();
    ctx.translate(2, 56);
    ctx.scale(1.25, 1.25);
    for (let i = 4; i >= 0; i--) {
      ctx.save();
      ctx.rotate(-1.5 + i * 0.42);
      drawMailLetter(0, 16, Math.PI / 2);
      ctx.restore();
    }
    ctx.restore();
  }
  // Mitten hand with thumb and finger lines
  const hand = new Path2D("M -7 38 C -13 46 -11 58 -2 60 C 8 62 13 54 10 45 C 9 40 6 38 5 37 Z M 6 42 C 13 40 17 45 14 50 C 12 53 8 52 6 50 Z");
  mailLimb(hand, skin, 4.5);
  ctx.strokeStyle = "rgba(110, 56, 30, 0.7)";
  ctx.lineWidth = 1.5;
  for (const x of [-4, 1]) {
    ctx.beginPath();
    ctx.moveTo(x, 59);
    ctx.lineTo(x + 0.5, 52);
    ctx.stroke();
  }
  if (!far) {
    ctx.fillStyle = "#2b2b33";
    ctx.beginPath();
    ctx.roundRect(-8, 30, 15, 6, 2);
    ctx.fill();
    ctx.fillStyle = "#ffd45e";
    ctx.beginPath();
    ctx.arc(1, 33, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const sleeve = new Path2D("M -14 -10 C -19 8 -17 22 -15 34 Q 0 40 15 33 C 17 18 17 4 13 -10 C 6 -18 -8 -18 -14 -10 Z");
  mailLimb(sleeve, far ? MAIL_SHIRT_FAR : MAIL_SHIRT);
  mailShade(sleeve, "rgba(40, 66, 110, 0.22)", () => ctx.rect(-20, -20, 11, 64));
  ctx.strokeStyle = far ? "#55749e" : "#6d90be";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, 27);
  ctx.quadraticCurveTo(0, 33, 14, 26);
  ctx.stroke();
  if (!far) {
    ctx.fillStyle = "#fffdf3";
    ctx.strokeStyle = MAIL_NAVY;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-7, 4, 14, 11, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 5);
    ctx.lineTo(0, 10);
    ctx.lineTo(6, 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMailSatchel() {
  const out = (path, fill) => mailLimb(path, fill, 4.5);
  drawMailLetter(-56, -252, -0.15);
  drawMailLetter(-34, -254, 0.18);
  out(new Path2D("M -72 -250 L -66 -272 L -56 -270 L -58 -246 Z"), "#e8e2d2"); // rolled paper
  out(new Path2D("M -78 -240 C -82 -210 -80 -192 -72 -186 L -20 -186 C -12 -194 -12 -214 -14 -240 Z"), "#96622f");
  out(new Path2D("M -80 -246 Q -46 -254 -12 -246 C -10 -230 -14 -218 -22 -214 L -70 -214 C -80 -218 -82 -230 -80 -246 Z"), "#b97c42");
  ctx.strokeStyle = "rgba(70, 38, 14, 0.7)";
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(-75, -240);
  ctx.quadraticCurveTo(-76, -222, -68, -219);
  ctx.lineTo(-24, -219);
  ctx.quadraticCurveTo(-16, -222, -17, -240);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ffd45e";
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-52, -221, 12, 13, 3);
  ctx.fill();
  ctx.stroke();
}

function drawMailHead(m, panic) {
  const dizzy = m.phase === "down" || m.stun > 0;
  const skinLine = "rgba(110, 56, 30, 0.75)";
  mailLimb(new Path2D("M -10 -330 L -10 -312 Q 2 -304 14 -312 L 14 -330 Z"), MAIL_SKIN_FAR, 4.5);
  // Collar
  mailLimb(new Path2D("M -14 -318 L 2 -306 L -8 -300 L -20 -314 Z M 4 -306 L 18 -318 L 22 -310 L 12 -299 Z"), "#c4dbf5", 4);
  const face = new Path2D("M -20 -358 C -24 -340 -20 -322 -6 -318 C 6 -315 20 -318 25 -328 C 29 -336 29 -350 27 -360 Z");
  mailLimb(face, MAIL_SKIN);
  mailShade(face, "rgba(150, 80, 44, 0.22)", () => ctx.ellipse(-14, -326, 16, 26, 0.3, 0, Math.PI * 2));
  mailShade(face, "rgba(238, 96, 84, 0.35)", () => ctx.ellipse(10, -336, 7, 5, 0, 0, Math.PI * 2));
  // Hair, sideburn and ear
  mailLimb(new Path2D("M -22 -360 C -28 -346 -26 -334 -18 -330 C -14 -336 -14 -344 -8 -346 L -7 -360 Z"), "#6b4527", 4);
  mailLimb(new Path2D("M -10 -346 C -19 -350 -21 -334 -11 -332 C -6 -332 -6 -345 -10 -346 Z"), MAIL_SKIN, 4);
  ctx.strokeStyle = skinLine;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-12, -339, 3.4, 0.4, 4.4);
  ctx.stroke();
  // Mouth
  if (panic || dizzy) {
    mailLimb(new Path2D("M 9 -328 C 12 -333 23 -333 24 -328 C 24 -319 11 -318 9 -328 Z"), "#6b1f1f", 3.5);
    ctx.fillStyle = "#f08a86";
    ctx.beginPath();
    ctx.ellipse(16, -322.5, 5, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = VILLAIN_OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(10, -325);
    ctx.quadraticCurveTo(16, -329, 22, -325);
    ctx.stroke();
  }
  ctx.strokeStyle = VILLAIN_OUTLINE;
  villainEye(15, -348, 5.6, dizzy, panic ? 0 : 0.5);
  if (panic) {
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(9, -358);
    ctx.quadraticCurveTo(16, -363, 23, -357);
    ctx.stroke();
  }
  // Nose over a bushy mustache
  mailLimb(new Path2D("M 6 -333 C 8 -341 18 -342 22 -338 C 28 -342 35 -338 34 -332 C 29 -329 26 -331 22 -330 C 16 -326 9 -327 6 -333 Z"), "#6b4527", 3.5);
  mailLimb(new Path2D("M 22 -346 C 30 -350 41 -346 39 -339 C 37 -333 27 -334 23 -338 Z"), "#f0a582", 4);
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.ellipse(33, -343, 3, 1.7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Cap
  const cap = new Path2D("M -25 -356 C -28 -376 -12 -382 5 -381 C 22 -380 31 -371 30 -358 Q 2 -364 -25 -356 Z");
  mailLimb(cap, MAIL_NAVY);
  mailShade(cap, "rgba(255, 255, 255, 0.2)", () => ctx.ellipse(-2, -376, 16, 5, -0.05, 0, Math.PI * 2));
  mailShade(cap, "#a9c8ec", () => {
    ctx.moveTo(-28, -362);
    ctx.quadraticCurveTo(2, -371, 32, -364);
    ctx.lineTo(32, -360);
    ctx.quadraticCurveTo(2, -367, -28, -358);
  });
  mailLimb(new Path2D("M 14 -359 C 28 -366 50 -362 53 -355 C 44 -351 24 -352 12 -354 Z"), MAIL_NAVY_FAR, 4);
  ctx.save();
  ctx.translate(15, -371);
  ctx.scale(0.42, 0.42);
  drawMailLetter(0, 0, 0.08);
  ctx.restore();
}

// Mailman facing right, feet at (0, 0), about 380 px tall. m.fall 0..1 sits him on the ground.
function drawMailman(m) {
  if (m.x < -170 || m.x > 1130 || m.phase === "truck") return;
  const swing = Math.sin(m.walk) * (1 - m.fall);
  const shaking = m.grab > 0 ? Math.sin(m.grab * 1.5) * 4 : m.stun > 0 ? Math.sin(m.stun) * 2 : 0;
  const bare = m.rips >= MAIL_RIPS_NEEDED;
  const down = m.phase === "down";
  const panic = m.phase === "flee" || m.grab > 0 || m.panic > 0 || m.phase === "break";
  ctx.save();
  ctx.translate(m.x + shaking, m.y - Math.abs(swing) * 3);
  ctx.scale((m.dir < 0 ? -1 : 1) * m.scale, m.scale);
  // Knocked down: hips to the ground, leaning back, legs out in front.
  ctx.translate(-30 * m.fall, 186 * m.fall);
  if (m.fall > 0) {
    const tip = -0.55 * Math.sin(Math.PI * m.fall) - 0.12 * m.fall;
    ctx.translate(0, -200);
    ctx.rotate(tip);
    ctx.translate(0, 200);
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const farArm = panic ? 2.1 + swing * 0.2 : down ? 0.9 : -swing * 0.5;
  drawMailArm(12, farArm, down ? 0.9 : 0.35, true);
  drawMailSatchel();
  const legAngles = (s, sit) => [s * 0.42 * (1 - m.fall) + sit * m.fall, (Math.max(0, s) * 0.3 + Math.max(0, -s) * 0.45) * (1 - m.fall) + 0.2 * m.fall];
  drawMailLeg(m, ...legAngles(-swing, 1.3), true);
  drawMailLeg(m, ...legAngles(swing, 1.5), false);

  // Seat of the shorts
  const hips = new Path2D("M -35 -228 L 35 -228 C 37 -212 34 -200 31 -194 Q 0 -176 -33 -194 C -38 -204 -37 -216 -35 -228 Z");
  mailLimb(hips, bare ? "#ffffff" : MAIL_NAVY);
  mailShade(hips, bare ? "rgba(90, 100, 140, 0.18)" : "rgba(10, 16, 40, 0.28)", () => ctx.ellipse(-34, -206, 16, 26, 0, 0, Math.PI * 2));
  if (bare) {
    for (const [x, y] of [[-20, -214], [2, -208], [22, -215]]) mailHeartPrint(x, y);
  } else {
    ctx.strokeStyle = "rgba(10, 16, 40, 0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, -222);
    ctx.quadraticCurveTo(20, -208, 32, -206);
    ctx.stroke();
    // Holes that show the heart boxers underneath
    const holes = [[-14, -196], [14, -204], [-6, -168], [6, -184]];
    for (let i = 0; i < m.rips; i++) {
      const [x, y] = holes[i];
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = VILLAIN_OUTLINE;
      ctx.lineWidth = 2;
      mailPoly(ctx, [[x - 11, y - 5], [x - 3, y - 10], [x + 4, y - 6], [x + 12, y - 9], [x + 9, y + 3], [x + 12, y + 9], [x + 1, y + 7], [x - 6, y + 11], [x - 8, y + 3]]);
      ctx.fill();
      ctx.stroke();
      mailHeartPrint(x, y - 2);
    }
  }

  // Shirt
  const shirt = new Path2D("M -34 -226 C -40 -254 -40 -280 -36 -300 C -30 -316 -14 -321 2 -320 C 22 -321 34 -312 37 -298 C 47 -268 47 -244 35 -226 Q 0 -219 -34 -226 Z");
  mailLimb(shirt, MAIL_SHIRT);
  mailShade(shirt, "rgba(40, 66, 110, 0.22)", () => {
    ctx.moveTo(-46, -325);
    ctx.quadraticCurveTo(-14, -270, -20, -215);
    ctx.lineTo(-46, -215);
  });
  mailShade(shirt, "rgba(255, 255, 255, 0.3)", () => ctx.ellipse(28, -276, 9, 26, -0.1, 0, Math.PI * 2));
  ctx.strokeStyle = "#6d90be";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(17, -306);
  ctx.quadraticCurveTo(31, -266, 24, -230);
  ctx.moveTo(-28, -238);
  ctx.quadraticCurveTo(-16, -232, -8, -236);
  ctx.moveTo(34, -240);
  ctx.quadraticCurveTo(26, -236, 20, -240);
  ctx.stroke();
  ctx.fillStyle = "#fffdf3";
  for (const [x, y] of [[25, -290], [29, -270], [29, -250]]) {
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Belt
  mailLimb(new Path2D("M -36 -234 Q 0 -226 38 -234 L 37 -223 Q 0 -215 -35 -223 Z"), "#6b3f22", 4);
  ctx.fillStyle = "#ffd45e";
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(15, -234, 15, 13, 3);
  ctx.fill();
  ctx.stroke();
  // Satchel strap
  mailLimb(new Path2D("M 14 -320 L 23 -317 L -31 -232 L -39 -236 Z"), "#96622f", 3.5);

  drawMailHead(m, panic);

  let angle = swing * 0.5;
  let elbow = 0.35;
  let holding = "";
  if (panic) {
    angle = -2.2 - swing * 0.2;
    elbow = -0.35;
  } else if (down) {
    angle = -0.75;
    elbow = -0.1;
  } else if (m.phase === "stroll") {
    angle = 0.4 + swing * 0.12;
    elbow = 0.2;
    holding = "stack";
  } else if (m.windup > 0) {
    const t = 1 - m.windup / 26;
    angle = t < 0.65 ? -t * 1.3 : -0.85 + ((t - 0.65) / 0.35) * 1.9;
    elbow = 0.5;
    holding = "letter";
  }
  drawMailArm(-4, angle, elbow, false, holding);

  if (down && m.fall > 0.9) {
    for (let i = 0; i < 4; i++) {
      const a = m.phaseTicks * 0.08 + (i * Math.PI) / 2;
      drawMailStar(4 + Math.cos(a) * 42, -386 + Math.sin(a) * 9, 7);
    }
  }
  ctx.restore();
}

function drawMailStar(x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fillStyle = "#ffd45e";
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

// Mail truck facing left, wheels on y = 0 at x = 0 center.
function drawMailTruck(m) {
  const t = m.truck;
  if (t.x < -220) return;
  const running = m.phase === "truck";
  ctx.save();
  ctx.translate(t.x, 344 + (running ? Math.sin(m.phaseTicks * 0.9) * 1.2 : 0));
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (running) {
    for (let i = 0; i < 5; i++) {
      const age = (m.phaseTicks * 0.9 + i * 14) % 70;
      ctx.fillStyle = `rgba(150, 156, 166, ${0.55 * (1 - age / 70)})`;
      ctx.beginPath();
      ctx.arc(116 + age * 0.9, -10 - age * 0.35, 5 + age * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "rgba(20, 24, 34, 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 3, 116, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = new Path2D("M -106 -16 L -106 -50 C -106 -58 -98 -62 -86 -64 L -70 -112 C -67 -120 -62 -124 -54 -124 L 94 -124 C 102 -124 106 -119 106 -112 L 106 -16 Z");
  mailLimb(body, "#fbfaf4", 5);
  mailShade(body, "rgba(80, 96, 130, 0.18)", () => ctx.rect(-110, -34, 220, 20));
  mailShade(body, "#3f66b0", () => ctx.rect(-110, -56, 220, 9));
  mailShade(body, "#d8443c", () => ctx.rect(-110, -45, 220, 5));
  mailShade(body, "rgba(255, 255, 255, 0.9)", () => ctx.rect(-70, -122, 170, 5));
  // Windshield and driver's door window
  mailLimb(new Path2D("M -84 -66 L -70 -108 L -62 -108 L -62 -66 Z"), "#8ec9e2", 3.5);
  const cabin = new Path2D("M -54 -110 L -10 -110 L -10 -66 L -54 -66 Z");
  mailLimb(cabin, running ? "#4a5b70" : "#8ec9e2", 3.5);
  if (running) {
    ctx.save();
    ctx.clip(cabin);
    ctx.translate(-30, 60);
    ctx.scale(-0.4, 0.4);
    mailLimb(new Path2D("M -40 -330 C -36 -318 -14 -321 2 -320 C 30 -321 40 -312 44 -298 L 44 -240 L -40 -240 Z"), MAIL_SHIRT);
    drawMailHead(m, true);
    ctx.restore();
  }
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-58, -114);
  ctx.lineTo(-58, -20);
  ctx.lineTo(-4, -20);
  ctx.lineTo(-4, -114);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-18, -62, 9, 3.5, 1.5);
  ctx.fillStyle = "#6d7683";
  ctx.fill();
  // Badge on the side
  drawMailLetter(28, -89, -0.06);
  ctx.fillStyle = "#3f66b0";
  ctx.font = "bold 20px 'Roboto', system-ui";
  ctx.textAlign = "left";
  ctx.fillText("MAIL", 47, -82);
  ctx.strokeStyle = "#8ea6cf";
  ctx.lineWidth = 2;
  for (const y of [-96, -89, -82]) {
    ctx.beginPath();
    ctx.moveTo(3, y);
    ctx.lineTo(9, y);
    ctx.stroke();
  }
  // Lights and bumpers
  mailLimb(new Path2D("M -107 -40 h 9 v 11 h -9 Z"), "#ffe48a", 3);
  mailLimb(new Path2D("M 99 -40 h 8 v 12 h -8 Z"), "#e4483f", 3);
  mailLimb(new Path2D("M -114 -20 h 26 v 8 h -26 Z M 88 -20 h 26 v 8 h -26 Z"), "#7d8693", 3);
  for (const wx of [-66, 64]) {
    ctx.fillStyle = "#39404c";
    ctx.strokeStyle = VILLAIN_OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(wx, -15, 23, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#23262e";
    ctx.beginPath();
    ctx.arc(wx, -15, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#cfd5de";
    ctx.beginPath();
    ctx.arc(wx, -15, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const a = t.x * 0.055 + (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(a) * 8, -15 + Math.sin(a) * 8);
      ctx.lineTo(wx - Math.cos(a) * 8, -15 - Math.sin(a) * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMailLetter(x, y, angle, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = "#fffdf3";
  ctx.strokeStyle = "#3a2f22";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-15, -10, 30, 20, 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-14, -9);
  ctx.lineTo(0, 2);
  ctx.lineTo(14, -9);
  ctx.stroke();
  ctx.fillStyle = "#d8443c";
  ctx.beginPath();
  ctx.arc(0, 2, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMailDog(level) {
  const m = level.mail;
  const dog = state.dog;
  if (m.grab > 0) {
    // Hang from the shorts by the teeth and swing.
    const grip = mailMouthPoint(dog);
    ctx.save();
    ctx.translate(grip.x, grip.y);
    ctx.rotate(-dog.facing * (0.85 + Math.sin(m.grab * 0.6) * 0.28));
    ctx.translate(-grip.x, -grip.y);
    drawDachshund(dog);
    ctx.restore();
    return;
  }
  drawDachshund(dog);
  if (state.mode === "celebrating") return;
  const mouth = mailMouthPoint(dog);
  for (let i = 0; i < m.held; i++) drawMailLetter(mouth.x + dog.facing * (13 + i * 2), mouth.y + 6 - i * 5, dog.facing * (0.12 - i * 0.16));
  if (m.phase === "flee" || m.phase === "truck") {
    ctx.fillStyle = MAIL_NAVY;
    ctx.strokeStyle = VILLAIN_OUTLINE;
    ctx.lineWidth = 2;
    const f = dog.facing;
    mailPoly(ctx, [[-8, -4], [8, -6], [20, 2], [16, 14], [20, 26], [8, 20], [2, 30], [-4, 18], [-10, 22]].map(([x, y]) => [mouth.x + x * f, mouth.y + y]));
    ctx.fill();
    ctx.stroke();
  }
}

function drawMailEffects(level) {
  const m = level.mail;
  for (const l of m.letters) drawMailLetter(l.x, l.y, l.angle, l.landed > 0 ? Math.min(1, l.landed / 40) : 1);
  for (const l of m.thrown) {
    ctx.strokeStyle = "rgba(255, 226, 122, 0.75)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(l.x - l.vx * 3, l.y - l.vy * 3);
    ctx.lineTo(l.x, l.y);
    ctx.stroke();
    drawMailLetter(l.x, l.y, l.angle);
  }
  for (const b of m.bits) {
    ctx.save();
    ctx.globalAlpha *= Math.min(1, b.life / 25);
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.fillStyle = b.color;
    ctx.strokeStyle = "rgba(20, 12, 8, 0.4)";
    ctx.lineWidth = 1;
    mailPoly(ctx, [[-b.size, -b.size * 0.4], [b.size * 0.7, -b.size * 0.7], [b.size * 0.4, b.size * 0.8]]);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  drawMailLine(level, m);
}

// The mailman's lines, printed straight on the screen beside him.
function drawMailLine(level, m) {
  if (m.lineTicks <= 0 || !m.line || level.boss.dead) return;
  const big = m.phase === "truck";
  ctx.save();
  ctx.font = `bold ${big ? 38 : 30}px 'Roboto', system-ui`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  const w = ctx.measureText(m.line).width;
  const side = m.x < canvas.width / 2 ? 1 : -1;
  const reach = m.phase === "flee" ? 60 : 78;
  const x = big ? canvas.width / 2 : Math.max(w / 2 + 14, Math.min(canvas.width - w / 2 - 14, m.x + side * (w / 2 + reach)));
  ctx.translate(x, big ? 150 : 166);
  ctx.rotate(-0.03);
  ctx.globalAlpha *= Math.min(1, m.lineTicks / 12);
  ctx.strokeStyle = "#1d120c";
  ctx.lineWidth = 9;
  ctx.strokeText(m.line, 0, 0);
  ctx.fillStyle = "#fff6d8";
  ctx.fillText(m.line, 0, 0);
  ctx.restore();
}

function mailHintText(m) {
  const bark = mobileControlState.enabled ? "BARK" : "Bark (F)";
  if (m.phase === "stroll") return `Jump and ${mobileControlState.enabled ? "BARK" : "bark (/ or F)"} at him!`;
  if (m.phase === "down" || m.phase === "window") {
    if (m.phase === "down" && m.held < 1) return "Grab the spilled mail!";
    if (m.held > 0) return `${bark} to throw it back!`;
    return m.caughtOnce ? "Catch more letters" : "Face the letters to catch them";
  }
  if (m.phase === "flee" || m.phase === "truck") return "Good dog!";
  if (m.panic > 0) return "Wait until his arms are down";
  return "Jump up and grab his shorts!";
}

function drawMailHUD(level) {
  if (state.mode !== "playing" && state.mode !== "paused") return;
  const m = level.mail;
  const barking = m.phase === "stroll";
  const ripping = !mailBehindWindow(m);
  const count = barking ? m.barkHits : ripping ? m.rips : m.returned;
  const total = barking ? MAIL_BARKS_NEEDED : ripping ? MAIL_RIPS_NEEDED : MAIL_RETURNS_NEEDED;
  const w = 300;
  const x = canvas.width - w - 12;
  ctx.save();
  ctx.fillStyle = "rgba(20, 20, 28, 0.8)";
  ctx.strokeStyle = "#ffd9a3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, 8, w, 54, 12);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff2d6";
  ctx.font = "bold 16px 'Roboto', system-ui";
  ctx.fillText("The Mailman", x + 14, 29);
  ctx.font = "14px 'Roboto', system-ui";
  ctx.fillStyle = "#ffe8cb";
  ctx.fillText(mailHintText(m), x + 14, 50);
  for (let i = 0; i < total; i++) {
    const ix = x + w - 24 - (total - 1 - i) * 31;
    const alpha = i < count ? 1 : 0.28;
    if (barking) {
      ctx.save();
      ctx.globalAlpha = alpha;
      drawMailStar(ix, 25, 12);
      ctx.restore();
    } else if (!ripping) {
      ctx.save();
      ctx.translate(ix, 25);
      ctx.scale(0.8, 0.8);
      drawMailLetter(0, 0, 0, alpha);
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#7f9fe0";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      mailPoly(ctx, [[ix - 10, 16], [ix + 10, 16], [ix + 12, 34], [ix + 2, 34], [ix, 25], [ix - 2, 34], [ix - 12, 34]]);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---- Corgi lair: the look of the corgi boss stages ----
// One flat, even darkness with no bright patches. Shed hair, watching eyes and paw thumps build up toward the boss.
const LAIR_SKY = "#24284a";
const LAIR_FAR_HILL = "#191c38";
const LAIR_NEAR_HILL = "#101226";
const LAIR_SHADE = "rgba(5, 6, 18, 0.34)";
const LAIR_RIM = "#b9c3f5";
const LAIR_HAIR_COLORS = ["#e59a52", "#f6e3c2", "#c9763a", "#fff3df"];
const LAIR_THUMP_START = 0.45; // how far along the level the boss's steps can first be heard
const lairThump = { nextAt: 0, at: 0 };

function isCorgiLair(level) {
  return Boolean(level.boss && !level.mailman);
}

function isLairBossGone(level) {
  return level.boss.dead || level.boss.dying;
}

// 0 at the start of the level, 1 at the boss.
function lairDread(level) {
  const goal = level.boss.minX - 200;
  return Math.max(0, Math.min(1, (state.dog.x - START_X) / (goal - START_X)));
}

function drawLairHill(x, baseY, r, color) {
  // A corgi's head and ears, seen as a hill on the horizon.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, baseY, r, Math.PI, Math.PI * 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * r * 0.22, baseY - r * 0.94);
    ctx.quadraticCurveTo(x + side * r * 0.36, baseY - r * 1.3, x + side * r * 0.56, baseY - r * 1.34);
    ctx.quadraticCurveTo(x + side * r * 0.76, baseY - r * 1.08, x + side * r * 0.8, baseY - r * 0.55);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLairEyes(x, y, size, open) {
  if (open <= 0.02) return;
  const look = Math.max(-1, Math.min(1, (state.dog.x + state.dog.w / 2 - state.cameraX - x) / 300));
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(x + side * size * 2.1, y);
    ctx.rotate(side * -0.22);
    ctx.fillStyle = "#d98a35";
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.62 * open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0a0712";
    ctx.beginPath();
    ctx.ellipse(look * size * 0.45, 0, size * 0.26, size * 0.55 * open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawLairBackdrop(level, cam) {
  const now = Date.now();
  const awake = isLairBossGone(level) ? 0 : lairDread(level);
  ctx.fillStyle = LAIR_SKY;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const row = (spacing, offset, drift, baseY, r, color, eye) => {
    const first = Math.floor((cam * drift - offset - r) / spacing);
    const last = Math.ceil((cam * drift - offset + canvas.width + r) / spacing);
    for (let i = first; i <= last; i++) {
      const x = i * spacing + offset - cam * drift;
      drawLairHill(x, baseY, r, color);
      // More hills wake up the closer Henry gets, and each blinks in its own time.
      const wakeAt = 0.08 + ((((i * 37) % 10) + 10) % 10) * 0.07;
      const lid = Math.max(0, Math.min(1, (awake - wakeAt) * 9));
      const blink = Math.min(1, Math.abs(((now + i * 1730) % 4600) - 120) / 120);
      drawLairEyes(x, baseY - r * 0.52, eye, lid * blink);
    }
    ctx.fillStyle = color;
    ctx.fillRect(0, baseY - 1, canvas.width, canvas.height - baseY + 1);
  };
  row(330, 100, 0.3, 430, 150, LAIR_FAR_HILL, 9);
  row(290, 250, 0.5, 490, 112, LAIR_NEAR_HILL, 7);
}

function drawLairHair(x, y, length, angle, curl) {
  const dx = Math.cos(angle) * length * 0.5;
  const dy = Math.sin(angle) * length * 0.5;
  ctx.beginPath();
  ctx.moveTo(x - dx, y - dy);
  ctx.quadraticCurveTo(x - dy * curl, y + dx * curl, x + dx, y + dy);
  ctx.stroke();
}

// Shed fur that has settled on a platform, deeper near the boss.
function drawLairFurOnPlatform(level, p) {
  const depth = Math.max(0.15, Math.min(1, p.x / level.boss.minX));
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = 1.3;
  ctx.globalAlpha = 0.75;
  for (let i = 0; i * 74 + 40 < p.w - 14; i++) {
    const x = p.x + 28 + i * 74 + ((p.x + i * 29) % 23);
    const strands = 3 + Math.round(depth * 7);
    for (let s = 0; s < strands; s++) {
      ctx.strokeStyle = LAIR_HAIR_COLORS[(s + i) % LAIR_HAIR_COLORS.length];
      const spread = (s / (strands - 1) - 0.5) * 2;
      drawLairHair(x + spread * (6 + depth * 8), p.y - 1 - (1 - Math.abs(spread)) * (1 + depth * 4), 12 + (s % 3) * 3, spread * 0.35, 0.45);
    }
  }
  ctx.restore();
}

// Drawn over the whole stage: one even layer of darkness, then the hair in the air.
function drawLairAir(level, now) {
  ctx.save();
  ctx.fillStyle = LAIR_SHADE;
  ctx.fillRect(-20, -20, canvas.width + 40, canvas.height + 40);

  const gone = isLairBossGone(level);
  const amount = gone ? 10 : 22 + lairDread(level) * 68;
  const sinceThump = now - lairThump.at;
  const kick = sinceThump >= 0 && sinceThump < 700 ? Math.sin((sinceThump / 700) * Math.PI) * 9 : 0;
  const spanX = canvas.width + 80;
  const spanY = canvas.height + 60;
  const wrap = (v, span) => ((v % span) + span) % span;
  ctx.lineCap = "round";
  for (let i = 0; i < Math.ceil(amount); i++) {
    const near = i % 4 === 0;
    const speed = near ? 0.03 : 0.018;
    const sway = Math.sin(now * 0.0011 + i * 1.7);
    const x = wrap(i * 137.5 - now * speed * 0.7 - state.cameraX * (near ? 1.15 : 0.7), spanX) - 40 + sway * 16;
    const y = wrap(i * 83.3 + now * speed, spanY) - 30 - kick * (near ? 1.4 : 1);
    ctx.globalAlpha = Math.min(1, amount - i) * (near ? 0.85 : 0.5);
    ctx.strokeStyle = LAIR_HAIR_COLORS[i % LAIR_HAIR_COLORS.length];
    ctx.lineWidth = near ? 1.8 : 1.2;
    const angle = i * 2.4 + sway * 0.9;
    if (i % 11 === 5) {
      // Now and then a whole tuft comes loose.
      for (let s = 0; s < 6; s++) {
        ctx.beginPath();
        ctx.ellipse(x + (s % 3) * 2.5, y + (s % 2) * 2.5, 7 - (s % 3), 4 + (s % 2), angle + s * 0.8, 0, 3.6);
        ctx.stroke();
      }
    } else {
      drawLairHair(x, y, near ? 20 : 13, angle, 0.5 + (i % 3) * 0.2);
    }
  }
  ctx.restore();
}

// Heavy steps in the distance, faster as Henry gets closer. They stop once the boss is in view.
function updateLairThumps(level, now) {
  if (!isCorgiLair(level) || isLairBossGone(level)) return;
  const dread = lairDread(level);
  const bossInView = level.boss.x < state.cameraX + canvas.width;
  if (dread < LAIR_THUMP_START || bossInView || now < lairThump.nextAt) return;
  const closeness = (dread - LAIR_THUMP_START) / (1 - LAIR_THUMP_START);
  lairThump.at = now;
  lairThump.nextAt = now + 1700 - closeness * 900;
  if (!AUDIO.muted) tone(74, 240, "sine", 0.06 + closeness * 0.1, 38);
}

// Thin moonlit edge so dark fur still reads against the dark. The figure is painted once
// off screen and stamped, which is far cheaper than a live canvas shadow.
let lairFigure = null;
let lairFigureRim = null;
function drawWithLairRim(ent, paint) {
  const pad = 72;
  const w = Math.ceil(ent.w + pad * 2);
  const h = Math.ceil(ent.h + pad * 2);
  const left = Math.round(ent.x - pad);
  const top = Math.round(ent.y - pad);
  if (left > state.cameraX + canvas.width || left + w < state.cameraX) return;
  lairFigure ||= document.createElement("canvas");
  lairFigureRim ||= document.createElement("canvas");
  for (const c of [lairFigure, lairFigureRim]) {
    c.width = w; // setting the size also clears it
    c.height = h;
  }
  const stage = ctx;
  ctx = lairFigure.getContext("2d");
  try {
    ctx.translate(-left, -top);
    paint();
  } finally {
    ctx = stage;
  }
  const rim = lairFigureRim.getContext("2d");
  rim.drawImage(lairFigure, 0, 0);
  rim.globalCompositeOperation = "source-in";
  rim.fillStyle = LAIR_RIM;
  rim.fillRect(0, 0, w, h);
  for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.drawImage(lairFigureRim, left + dx, top + dy);
  }
  ctx.drawImage(lairFigure, left, top);
}

// ---- Casino floor (Level 14) ----
// Everything here is scenery behind the gameplay. Cabinets and tables are painted once onto
// cached layers; only the reels, lights, people, cards and roulette wheel are drawn per frame.
const CASINO_SLOTS = [
  { name: ["ROYAL", "REELS"], body: "#7a1f3d", dark: "#3d0d22", trim: "#f2c14e", glow: "#ffd766", art: "crown", reel: ["crown", "seven", "bell", "gem"] },
  { name: ["JACKPOT", "PARTY"], body: "#5a2a94", dark: "#2a1150", trim: "#ff70bd", glow: "#ff9ad2", art: "star", reel: ["seven", "star", "cherry", "bar"] },
  { name: ["LUCKY", "DUCKS"], body: "#146b78", dark: "#083640", trim: "#ffd84b", glow: "#8ff0ff", art: "duck", reel: ["duck", "cherry", "bell", "seven"] },
  { name: ["DIAMOND", "DIG"], body: "#23479a", dark: "#0f2050", trim: "#9fdcff", glow: "#c4ecff", art: "gem", reel: ["gem", "bar", "bone", "seven"] },
  { name: ["BONE", "BONANZA"], body: "#9a4a1c", dark: "#4a200b", trim: "#ffe0a0", glow: "#ffc877", art: "bone", reel: ["bone", "bell", "star", "cherry"] },
  { name: ["TRIPLE", "SEVENS"], body: "#9c1f27", dark: "#4a0b10", trim: "#ffffff", glow: "#ffb0a0", art: "seven", reel: ["seven", "bar", "cherry", "crown"] },
];
const CASINO_FOLK = [
  { skin: "#f0c39c", hair: "#4a2f1d", shirt: "#3f78b5", style: "short" },
  { skin: "#8a5a3a", hair: "#1d1412", shirt: "#e0a038", style: "bun" },
  { skin: "#f6d2b4", hair: "#d9d4cc", shirt: "#8f5aa8", style: "curls" },
  { skin: "#c98f63", hair: "#231815", shirt: "#c9484a", style: "long" },
  { skin: "#e8b48c", hair: "#8a5a2c", shirt: "#4f8f5b", style: "hat" },
  { skin: "#6d4530", hair: "#17100e", shirt: "#e6ddcf", style: "short" },
  { skin: "#f3c7a6", hair: "#b5522b", shirt: "#2f9a94", style: "long" },
];
const CASINO_SLOT_W = 116;
const CASINO_SLOT_H = 238;
const CASINO_BANK_PITCH = 490;
const CASINO_DIM = "rgba(0, 0, 0, 0.55)";
const CASINO_SPIN_MS = 9_000;
const CASINO_ROULETTE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const CASINO_REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const casinoLayers = new Map();

function casinoLayer(key, w, h, paint) {
  if (!casinoLayers.has(key)) {
    const layer = document.createElement("canvas");
    layer.width = w * 2; // painted at double size so small lettering stays crisp
    layer.height = h * 2;
    const c = layer.getContext("2d");
    c.scale(2, 2);
    paint(c);
    casinoLayers.set(key, layer);
  }
  return casinoLayers.get(key);
}

function casinoRandom(n) {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
}

function casinoBox(c, x, y, w, h, r, fill, stroke, lineWidth = 1.5) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lineWidth;
    c.stroke();
  }
}

function casinoDot(c, x, y, rx, ry, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

function casinoGradient(c, x0, y0, x1, y1, ...stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
  return g;
}

// One reel symbol, about 24px across, centred on the origin.
function paintCasinoSymbol(c, kind) {
  c.lineJoin = "round";
  c.lineWidth = 1.2;
  c.strokeStyle = "rgba(40, 14, 10, 0.75)";
  const shape = (fill, points) => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.stroke();
  };
  const round = (fill, x, y, rx, ry = rx) => {
    casinoDot(c, x, y, rx, ry, fill);
    c.stroke();
  };
  if (kind === "seven") {
    shape("#e0242f", [[-9, -10], [10, -10], [10, -5], [1, 11], [-6, 11], [3, -4], [-5, -4], [-5, -2], [-9, -2]]);
  } else if (kind === "cherry") {
    c.save();
    c.strokeStyle = "#3f8f3a";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-5, 4);
    c.quadraticCurveTo(-3, -6, 4, -10);
    c.quadraticCurveTo(4, -4, 6, 5);
    c.stroke();
    c.restore();
    round("#d81f3c", -5, 6, 5.5);
    round("#d81f3c", 6, 7, 5.5);
    casinoDot(c, -7, 4, 1.5, 1.5, "#ffb3bd");
    casinoDot(c, 4, 5, 1.5, 1.5, "#ffb3bd");
  } else if (kind === "bar") {
    casinoBox(c, -13, -7, 26, 14, 2, "#1c2f5f", "#0c1530");
    c.fillStyle = "#ffe9a0";
    c.font = "900 10px 'Roboto', system-ui";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("BAR", 0, 0.5);
  } else if (kind === "bell") {
    c.beginPath();
    c.moveTo(-10, 7);
    c.quadraticCurveTo(-6, 3, -6, -3);
    c.arc(0, -3, 6, Math.PI, 0);
    c.quadraticCurveTo(6, 3, 10, 7);
    c.closePath();
    c.fillStyle = "#f6b92c";
    c.fill();
    c.stroke();
    round("#c27a12", 0, 9, 2.8);
  } else if (kind === "gem") {
    shape("#5cc9f5", [[-7, -8], [7, -8], [12, -2], [0, 11], [-12, -2]]);
    shape("#c9f1ff", [[-3, -8], [3, -8], [4, -2], [-4, -2]]);
  } else if (kind === "crown") {
    shape("#f7c234", [[-11, 8], [-12, -6], [-5, 0], [0, -10], [5, 0], [12, -6], [11, 8]]);
    casinoDot(c, 0, 4, 2.2, 2.2, "#e0344c");
    casinoDot(c, -6, 4, 1.6, 1.6, "#3f8ee0");
    casinoDot(c, 6, 4, 1.6, 1.6, "#3f8ee0");
  } else if (kind === "star") {
    shape("#ff63b4", Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 5 : 12;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }));
  } else if (kind === "duck") {
    shape("#ff8a1f", [[8, -6], [14, -4], [8, -2]]);
    round("#ffd92e", -1, 4, 10, 6.5);
    round("#ffd92e", 4, -5, 5.5);
    casinoDot(c, 0, 2.5, 6, 5, "#ffd92e");
    casinoDot(c, 6, -6, 1.1, 1.1, "#25170c");
    c.beginPath();
    c.arc(-3, 3, 4, 0.2, Math.PI - 0.4);
    c.stroke();
  } else if (kind === "bone") {
    c.rotate(-0.5);
    for (const pass of [1, 0]) {
      c.fillStyle = pass ? "rgba(40, 14, 10, 0.75)" : "#fff3d4";
      c.fillRect(-8 - pass, -3 - pass, 16 + pass * 2, 6 + pass * 2);
      for (const [x, y] of [[-8, -3.4], [-8, 3.4], [8, -3.4], [8, 3.4]]) casinoDot(c, x, y, 4 + pass, 4 + pass, c.fillStyle);
    }
    c.rotate(0.5);
  }
}

function drawCasinoSymbol(kind, x, y, h = 26) {
  const layer = casinoLayer(`symbol-${kind}`, 30, 26, (c) => {
    c.translate(15, 13);
    paintCasinoSymbol(c, kind);
  });
  ctx.drawImage(layer, x - 15, y - h / 2, 30, h);
}

function paintCasinoSlot(c, slot) {
  const w = CASINO_SLOT_W;
  const metal = casinoGradient(c, 0, 0, w, 0, "#6d6470", "#f4eef2", "#8e8490", "#dcd4dc", "#645b68");
  // Pull lever on the right-hand side.
  c.fillStyle = "#8d8590";
  c.fillRect(w - 8, 146, 10, 12);
  // Cabinet shell with a rounded side-to-side sheen.
  casinoBox(c, 6, 40, w - 14, CASINO_SLOT_H - 42, [8, 8, 3, 3], casinoGradient(c, 6, 0, w - 8, 0, slot.dark, slot.body, slot.body, slot.dark), "#12060f", 2);
  c.fillStyle = metal;
  c.fillRect(10, 46, 3, 180);
  c.fillRect(w - 15, 46, 3, 180);
  // Lit sign on top.
  casinoBox(c, 2, 2, w - 6, 46, [22, 22, 6, 6], casinoGradient(c, 0, 2, 0, 48, slot.body, slot.dark), slot.trim, 3);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  slot.name.forEach((word, i) => {
    let size = 19;
    do c.font = `900 ${size--}px 'Roboto', system-ui`; while (c.measureText(word).width > (i ? 90 : 76));
    c.strokeStyle = "#1a0610";
    c.lineWidth = 4;
    c.strokeText(word, w / 2 - 1, 17 + i * 18);
    c.fillStyle = i ? slot.glow : "#fffaf0";
    c.fillText(word, w / 2 - 1, 17 + i * 18);
  });
  // Jackpot meter panel.
  casinoBox(c, 16, 53, w - 34, 22, 3, "#0b0509", slot.trim, 1.5);
  // Reel window in a chrome bezel.
  casinoBox(c, 13, 80, w - 28, 62, 5, metal, "#1b0f18", 1.5);
  casinoBox(c, 17, 84, w - 36, 54, 3, "#0d070c");
  // Sloped button deck.
  mailPoly(c, [[8, 148], [w - 10, 148], [w - 3, 164], [1, 164]]);
  c.fillStyle = metal;
  c.fill();
  c.strokeStyle = "#1b0f18";
  c.stroke();
  ["#f4f0ea", "#f4f0ea", "#ffd23e", "#e6303e"].forEach((color, i) => {
    casinoBox(c, 16 + i * 21, 152, 15, 7, 2.5, color, "rgba(20, 8, 16, 0.7)", 1);
  });
  c.fillStyle = "#3a2d38";
  c.fillRect(1, 164, w - 4, 4);
  // Lower glass with the game's artwork, then the coin tray.
  casinoBox(c, 16, 172, w - 34, 42, 3, casinoGradient(c, 0, 172, 0, 214, slot.body, slot.glow), slot.trim, 1.5);
  for (const [x, y, s] of [[w / 2 - 28, 197, 0.8], [w / 2 + 26, 197, 0.8], [w / 2 - 1, 192, 1.35]]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    paintCasinoSymbol(c, slot.art);
    c.restore();
  }
  casinoBox(c, 30, 219, w - 62, 11, [2, 2, 6, 6], metal, "#1b0f18", 1);
  c.fillStyle = "#1a1118";
  c.fillRect(34, 221, w - 70, 5);
}

// Where a machine is in its game: spinning, or paying out if it is a winner.
function casinoSpin(id, playing, winner, now) {
  const clock = now + (winner ? (Math.abs(id) % 2) * 4_000 : casinoRandom(id) * CASINO_SPIN_MS);
  const round = Math.floor(clock / CASINO_SPIN_MS);
  const t = clock % CASINO_SPIN_MS;
  return { round, t, playing, spinning: playing && t < 2_300, winning: winner && t >= 2_300 };
}

function drawCasinoReels(slot, id, spin) {
  const reels = slot.reel;
  for (let r = 0; r < 3; r++) {
    const x = 18 + r * 26.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, 85, 25, 52);
    ctx.clip();
    ctx.fillStyle = "#fbf6ea";
    ctx.fillRect(x, 85, 25, 52);
    const seed = id * 31 + r * 7;
    let stop = spin.winning || (spin.winner && spin.spinning) ? 0 : Math.floor(casinoRandom(seed + (spin.playing ? spin.round : 0) * 3) * reels.length);
    // Losing spins never line up three of a kind.
    if (r === 2 && !spin.winner) {
      const line = [0, 1].map((k) => Math.floor(casinoRandom(id * 31 + k * 7 + (spin.playing ? spin.round : 0) * 3) * reels.length));
      if (line[0] === line[1] && line[0] === stop) stop = (stop + 1) % reels.length;
    }
    const left = Math.max(0, 1_300 + r * 500 - spin.t);
    const blur = spin.spinning && left > 0;
    // The strip rolls downward and settles exactly on its stop.
    const travel = blur ? stop - left * 0.013 : stop;
    const base = Math.floor(travel);
    for (let k = -1; k <= 2; k++) {
      const index = (((base + k) % reels.length) + reels.length) % reels.length;
      const y = 111 + (base + k - travel) * 26;
      ctx.globalAlpha = blur ? 0.7 : 1;
      drawCasinoSymbol(reels[index], x + 12.5, y, blur ? 34 : 24);
    }
    ctx.globalAlpha = 1;
    // Shading that makes the strip read as a drum.
    ctx.fillStyle = casinoGradient(ctx, 0, 85, 0, 137, "rgba(20,8,16,0.72)", "rgba(20,8,16,0)", "rgba(20,8,16,0)", "rgba(20,8,16,0.72)");
    ctx.fillRect(x, 85, 25, 52);
    ctx.restore();
  }
  ctx.fillStyle = spin.winning && Math.floor(spin.t / 160) % 2 ? "#ffe34d" : "rgba(224, 36, 47, 0.8)";
  ctx.fillRect(17, 110.5, 80, 1.6);
}

// A guest on a stool with their back to us. Origin is the floor under the stool.
function drawCasinoSlotPlayer(look, spin, id, now) {
  const cheer = spin.winning;
  const hop = cheer ? Math.abs(Math.sin(now * 0.009 + id)) * 7 : Math.sin(now * 0.002 + id) * 0.7;
  const pull = spin.playing && spin.t < 500 ? Math.sin((spin.t / 500) * Math.PI) : 0;
  ctx.save();
  ctx.fillStyle = "#b9adb6";
  ctx.fillRect(-2.5, -34, 5, 32);
  casinoDot(ctx, 0, -2, 15, 4, "#8a7f89");
  ctx.translate(0, -hop);
  // Legs tucked under the seat
  ctx.strokeStyle = "#2a2f45";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8, -36);
  ctx.lineTo(-11, -14);
  ctx.moveTo(8, -36);
  ctx.lineTo(11, -14);
  ctx.stroke();
  casinoBox(ctx, -18, -42, 36, 9, 4, "#8c2338", "#2b0a14", 1.5);
  const arm = (side, hx, hy) => {
    for (const [color, width] of [["#1d0d18", 10], [look.shirt, 7.5]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(side * 13, -70);
      ctx.quadraticCurveTo(side * 23, (hy - 70) / 2 + (cheer ? 4 : 8), hx, hy);
      ctx.stroke();
    }
    casinoDot(ctx, hx, hy, 4.6, 4.6, look.skin);
  };
  if (cheer) {
    const wave = Math.sin(now * 0.014 + id) * 4;
    arm(-1, -24 + wave, -112);
    arm(1, 24 + wave, -112);
  } else {
    arm(-1, -19, -58);
    arm(1, 27 + pull * 2, -72 + pull * 9);
  }
  casinoBox(ctx, -17, -80, 34, 43, [13, 13, 6, 6], look.shirt, "#1d0d18", 1.8);
  ctx.fillStyle = "rgba(20, 8, 24, 0.16)";
  ctx.fillRect(4, -76, 11, 36);
  ctx.fillStyle = look.skin;
  ctx.fillRect(-4.5, -87, 9, 9);
  drawCasinoHead(ctx, look, -97, true);
  ctx.restore();
}

function drawCasinoHead(c, look, y, fromBehind, blink = false) {
  const ink = "#1d0d18";
  c.lineWidth = 1.6;
  c.strokeStyle = ink;
  const blob = (x, dy, rx, ry, fill) => {
    casinoDot(c, x, y + dy, rx, ry, fill);
    c.stroke();
  };
  if (look.style === "long") {
    casinoBox(c, -14, y - 8, 28, fromBehind ? 28 : 25, [12, 12, 7, 7], look.hair, ink, 1.6);
    if (!fromBehind) {
      mailPoly(c, [[-6, y], [6, y], [7, y + 18], [-7, y + 18]]);
      c.fillStyle = look.skin;
      c.fill();
    }
  }
  if (look.style === "bun") blob(0, -15, 6, 5.5, look.hair);
  if (look.style === "curls") for (const [x, dy] of [[-10, 2], [10, 2], [-8, -7], [8, -7]]) blob(x, dy, 6, 6, look.hair);
  blob(-11, 1, 2.6, 3.4, look.skin);
  blob(11, 1, 2.6, 3.4, look.skin);
  blob(0, 0, 11, 12, look.skin);
  if (fromBehind) {
    const ry = look.style === "short" || look.style === "hat" ? 11 : 12.5;
    casinoDot(c, 0, y - 1, 11.5, ry, look.hair);
  } else {
    c.fillStyle = look.hair;
    c.beginPath();
    c.ellipse(0, y - 1, 11.6, 11.6, 0, Math.PI * 1.02, Math.PI * 1.98);
    c.quadraticCurveTo(3, y - 9, -11.5, y - 2);
    c.fill();
    for (const x of [-4, 4]) {
      if (blink) {
        c.fillStyle = ink;
        c.fillRect(x - 2, y + 1, 4, 1.2);
      } else {
        casinoDot(c, x, y + 1, 1.4, 1.9, ink);
      }
    }
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(0, y + 4, 3.6, 0.25, Math.PI - 0.25);
    c.stroke();
  }
  if (look.style === "hat") {
    casinoBox(c, -9, y - 19, 18, 12, [6, 6, 0, 0], "#c89a5a", ink, 1.6);
    blob(0, -7, 18, 3.6, "#c89a5a");
    c.fillStyle = "#5a3118";
    c.fillRect(-9, y - 12, 18, 2.6);
  }
}

function drawCasinoMachine(id, x, floor, scale, now, options) {
  const slot = CASINO_SLOTS[((options.type % CASINO_SLOTS.length) + CASINO_SLOTS.length) % CASINO_SLOTS.length];
  const spin = casinoSpin(id, options.playing, options.winner, now);
  spin.winner = options.winner;
  const w = CASINO_SLOT_W;
  ctx.save();
  ctx.translate(x, floor - CASINO_SLOT_H * scale);
  ctx.scale(scale, scale);
  casinoDot(ctx, w / 2, CASINO_SLOT_H, 62, 7, "rgba(10, 2, 10, 0.45)");
  if (spin.winning) {
    // Lamp glow around a machine that is paying out.
    const pulse = 0.5 + Math.sin(now * 0.012) * 0.2;
    const g = ctx.createRadialGradient(w / 2, 80, 30, w / 2, 80, 130);
    g.addColorStop(0, `rgba(255, 220, 110, ${pulse})`);
    g.addColorStop(1, "rgba(255, 220, 110, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(w / 2 - 130, -50, 260, 260);
  }
  ctx.drawImage(casinoLayer(`slot-${slot.art}`, w + 6, CASINO_SLOT_H + 2, (c) => paintCasinoSlot(c, slot)), 0, 0, w + 6, CASINO_SLOT_H + 2);

  // Service candle on top: lit and flashing during a win.
  casinoBox(ctx, w / 2 - 6, -9, 10, 11, [4, 4, 0, 0], spin.winning && Math.floor(now / 180) % 2 ? "#fff6c2" : "#a3362e", "#1b0f18", 1.2);
  // Chasing bulbs around the sign.
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    const step = Math.floor(now / (spin.winning ? 90 : 320));
    casinoDot(ctx, w / 2 - 1 + Math.cos(a) * 52, 25 + Math.sin(a) * 22, 2, 2, (i + step) % 3 ? slot.trim : "#fffdf0");
  }
  // Meter: a slowly growing jackpot, or the win message.
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (spin.winning) {
    ctx.fillStyle = Math.floor(now / 220) % 2 ? "#ffe34d" : "#ff6a4d";
    ctx.font = "900 14px 'Roboto', system-ui";
    ctx.fillText("WINNER!", w / 2 - 1, 65);
  } else {
    ctx.fillStyle = "#ffb52e";
    ctx.font = "700 13px 'Roboto', system-ui";
    const pot = 4_000 + Math.floor(casinoRandom(id + 5) * 60_000) + Math.floor((now / 700) % 5_000);
    ctx.fillText(`$${pot.toLocaleString("en-US")}`, w / 2 - 1, 65);
  }
  drawCasinoReels(slot, id, spin);

  // Lever swings down at the start of each spin.
  const pull = spin.playing && spin.t < 500 ? Math.sin((spin.t / 500) * Math.PI) : 0;
  ctx.strokeStyle = "#d9d0d8";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w, 152);
  ctx.lineTo(w + 5, 116 + pull * 52);
  ctx.stroke();
  casinoDot(ctx, w + 5, 113 + pull * 58, 5.5, 5.5, "#e6303e");
  casinoDot(ctx, w + 3.4, 111 + pull * 58, 1.6, 1.6, "#ffb9b9");

  if (options.playing) {
    ctx.save();
    ctx.translate(w / 2 - 14, CASINO_SLOT_H + 9);
    const look = CASINO_FOLK[Math.floor(casinoRandom(id * 3 + 2) * CASINO_FOLK.length)];
    drawCasinoSlotPlayer(look, spin, id, now);
    ctx.restore();
  }
  if (spin.winning) {
    // Coins fountain out of the tray.
    for (let i = 0; i < 14; i++) {
      const p = ((now * 0.00075 + i / 14) % 1 + 1) % 1;
      const side = (casinoRandom(i + id * 17) - 0.35) * 110;
      const cx = w / 2 + 14 + side * p;
      const cy = 212 - Math.sin(p * Math.PI) * (52 + casinoRandom(i) * 46) + p * 28;
      const turn = Math.max(0.25, Math.abs(Math.cos(now * 0.012 + i)));
      casinoDot(ctx, cx, cy, 5 * turn + 0.8, 5.8, "#8f5a0c");
      casinoDot(ctx, cx, cy, 4.2 * turn, 4.8, "#ffd447");
    }
  }
  ctx.restore();
}

// Tables sit on a 340 x 190 layer: felt centre at (170, 92), floor at y = 184.
const CASINO_TABLE = { w: 340, h: 190, cx: 170, cy: 92, rx: 150, ry: 36 };

function paintCasinoCard(c, x, y, label, red, tilt = 0) {
  c.save();
  c.translate(x, y);
  c.transform(1, 0, tilt, 0.72, 0, 0);
  casinoBox(c, -7, -10, 14, 20, 2, label ? "#fffdf6" : "#a32638", "rgba(20, 10, 20, 0.7)", 1);
  if (label) {
    c.fillStyle = red ? "#d3202f" : "#1c1720";
    c.font = "900 12px 'Roboto', system-ui";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(label, 0, 1);
  } else {
    casinoBox(c, -4.5, -7.5, 9, 15, 1, null, "#f0c9a0", 1);
  }
  c.restore();
}

function paintCasinoChips(c, x, y, count, color) {
  for (let i = 0; i < count; i++) {
    casinoDot(c, x, y - i * 2.6 + 1.2, 6.4, 3.4, "rgba(20, 8, 16, 0.75)");
    casinoDot(c, x, y - i * 2.6, 6, 3, color);
  }
  c.strokeStyle = "#fff8ec";
  c.lineWidth = 1;
  c.setLineDash([2, 2]);
  c.beginPath();
  c.ellipse(x, y - (count - 1) * 2.6, 4, 1.8, 0, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
}

function paintCasinoTable(c, kind) {
  const { cx, cy, rx, ry } = CASINO_TABLE;
  const felt = { blackjack: ["#1f8a55", "#0f5a37"], roulette: ["#1c7f58", "#0d5038"], poker: ["#2869a8", "#153f70"] }[kind];
  casinoDot(c, cx, 183, 120, 6, "rgba(10, 2, 10, 0.5)");
  // Pedestal
  mailPoly(c, [[cx - 38, 118], [cx + 38, 118], [cx + 30, 170], [cx + 58, 184], [cx - 58, 184], [cx - 30, 170]]);
  c.fillStyle = casinoGradient(c, cx - 58, 0, cx + 58, 0, "#2f150c", "#8a4d28", "#5a2d16", "#260f08");
  c.fill();
  c.strokeStyle = "#1a0906";
  c.lineWidth = 2;
  c.stroke();
  // Blackjack is a half-moon with its straight side at the dealer; the others are ovals.
  const top = (grow, drop) => {
    c.beginPath();
    if (kind === "blackjack") {
      c.moveTo(cx - rx - grow, cy - 22 - grow * 0.4 + drop);
      c.lineTo(cx + rx + grow, cy - 22 - grow * 0.4 + drop);
      c.bezierCurveTo(cx + rx + grow, cy + 26 + drop, cx + 84, cy + 40 + grow * 0.5 + drop, cx, cy + 40 + grow * 0.5 + drop);
      c.bezierCurveTo(cx - 84, cy + 40 + grow * 0.5 + drop, cx - rx - grow, cy + 26 + drop, cx - rx - grow, cy - 22 - grow * 0.4 + drop);
    } else if (kind === "roulette") {
      c.roundRect(cx - rx - grow, cy - ry + 2 - grow * 0.5 + drop, (rx + grow) * 2, ry * 2 + grow - 2, 26);
    } else {
      c.ellipse(cx, cy + drop, rx + grow, ry + grow * 0.5, 0, 0, Math.PI * 2);
    }
    c.closePath();
  };
  c.strokeStyle = "#1a0906";
  for (const [grow, drop, fill] of [
    [9, 16, casinoGradient(c, 20, 0, 320, 0, "#3a190d", "#8a4d28", "#5f3018", "#2d1209")],
    [9, 0, casinoGradient(c, 0, 50, 0, 140, "#4a2114", "#a8623a")],
  ]) {
    top(grow, drop);
    c.fillStyle = fill;
    c.fill();
    c.stroke();
  }
  top(0, 0);
  c.fillStyle = casinoGradient(c, 0, 56, 0, 130, felt[1], felt[0]);
  c.fill();
  c.strokeStyle = "rgba(255, 226, 150, 0.55)";
  c.lineWidth = 1.4;
  c.stroke();
  c.textAlign = "center";
  c.textBaseline = "middle";

  if (kind === "blackjack") {
    c.fillStyle = "#ffe08a";
    c.font = "900 15px 'Roboto', system-ui";
    c.fillText("BLACKJACK", cx, 97);
    c.font = "700 7.5px 'Roboto', system-ui";
    c.fillText("PAYS 3 TO 2", cx, 108);
    c.strokeStyle = "rgba(255, 248, 226, 0.7)";
    for (const [x, y] of [[62, 92], [108, 113], [170, 121], [232, 113], [278, 92]]) {
      c.beginPath();
      c.ellipse(x, y, 11, 5, 0, 0, Math.PI * 2);
      c.stroke();
    }
    paintCasinoCard(c, 160, 80, "K", false);
    paintCasinoCard(c, 176, 80, null);
    paintCasinoCard(c, 62, 80, "A", true, 0.2);
    paintCasinoCard(c, 73, 81, "J", false, 0.2);
    paintCasinoCard(c, 268, 81, "9", false, -0.2);
    paintCasinoCard(c, 279, 80, "7", true, -0.2);
    paintCasinoChips(c, 62, 93, 3, "#d8323c");
    paintCasinoChips(c, 278, 93, 2, "#2c6fd0");
    paintCasinoChips(c, 108, 113, 2, "#f0a92c");
    // Card shoe and the dealer's chip rack
    casinoBox(c, 222, 66, 26, 13, 3, "#241c26", "#8d8590", 1.2);
    casinoBox(c, 102, 67, 42, 9, 2, "#2a130b", "#c89a5a", 1);
    ["#d8323c", "#2c6fd0", "#2f9a5b", "#1e1a22", "#f0a92c"].forEach((color, i) => casinoBox(c, 104 + i * 8, 68.5, 6, 6, 1, color));
  } else if (kind === "roulette") {
    // Betting layout, narrowing toward the far side of the table.
    const at = (u, v) => [132 + u * 176 + (1 - v) * (0.5 - u) * 22, 66 + v * 42];
    const cell = (u0, u1, v0, v1, fill, label) => {
      mailPoly(c, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
      c.fillStyle = fill;
      c.fill();
      c.strokeStyle = "#f7efd8";
      c.lineWidth = 0.8;
      c.stroke();
      const [x, y] = at((u0 + u1) / 2, (v0 + v1) / 2);
      c.fillStyle = "#fffaf0";
      c.font = "700 8px 'Roboto', system-ui";
      c.fillText(label, x, y + 0.5);
    };
    cell(0, 0.07, 0, 0.75, "#1d9a4f", "0");
    for (let n = 1; n <= 36; n++) {
      const col = Math.floor((n - 1) / 3);
      const row = 2 - ((n - 1) % 3);
      cell(0.07 + col * 0.0775, 0.07 + (col + 1) * 0.0775, row * 0.25, (row + 1) * 0.25, CASINO_REDS.has(n) ? "#c4232f" : "#1d1820", String(n));
    }
    ["1-18", "EVEN", "RED", "BLACK", "ODD", "19-36"].forEach((label, i) => {
      cell(0.07 + i * 0.155, 0.07 + (i + 1) * 0.155, 0.75, 1, label === "RED" ? "#c4232f" : label === "BLACK" ? "#1d1820" : "#12694a", label);
    });
    paintCasinoChips(c, 188, 76, 3, "#f0a92c");
    paintCasinoChips(c, 232, 88, 2, "#2c6fd0");
    paintCasinoChips(c, 266, 74, 4, "#8f5ad0");
    paintCasinoChips(c, 292, 90, 2, "#f4f0ea");
  } else {
    c.strokeStyle = "rgba(255, 248, 226, 0.4)";
    c.beginPath();
    c.ellipse(cx, cy, 108, 22, 0, 0, Math.PI * 2);
    c.stroke();
    [["A", true], ["K", true], ["Q", false], ["10", true], ["4", false]].forEach(([label, red], i) => paintCasinoCard(c, cx - 36 + i * 18, 86, label, red));
    paintCasinoChips(c, cx - 16, 109, 4, "#d8323c");
    paintCasinoChips(c, cx - 2, 112, 3, "#f0a92c");
    paintCasinoChips(c, cx + 12, 109, 5, "#1e1a22");
    for (const [x, y, color] of [[50, 97, "#2f9a5b"], [104, 70, "#d8323c"], [236, 70, "#f0a92c"], [290, 97, "#8f5ad0"]]) {
      paintCasinoChips(c, x, y, 3, color);
      paintCasinoChips(c, x + 13, y + 2, 2, "#f4f0ea");
    }
  }
  // Brass name plate on the front rail
  const plate = kind === "blackjack" ? 146 : 142;
  casinoBox(c, cx - 45, plate - 7, 90, 15, 3, casinoGradient(c, 0, plate - 7, 0, plate + 8, "#ffe7a0", "#c48a2a"), "#3a190d", 1.2);
  c.fillStyle = "#3a190d";
  c.font = "900 10.5px 'Roboto', system-ui";
  c.fillText(kind.toUpperCase(), cx, plate + 1);
}

// A person behind a table, facing us. Origin is where the table edge hides them.
function drawCasinoGuest(look, x, y, now, seed, dealer) {
  const lean = Math.sin(now * 0.0013 + seed * 2) * 1.6;
  const blink = (now + seed * 1_370) % 3_600 < 130;
  ctx.save();
  ctx.translate(x + lean, y);
  casinoBox(ctx, -19, -34, 38, 62, [14, 14, 0, 0], dealer ? "#f7f3ea" : look.shirt, "#1d0d18", 1.8);
  if (dealer) {
    ctx.fillStyle = "#231c2a";
    mailPoly(ctx, [[-13, -33], [-3, -14], [-3, 28], [-14, 28]]);
    ctx.fill();
    mailPoly(ctx, [[13, -33], [3, -14], [3, 28], [14, 28]]);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(20, 8, 24, 0.15)";
    ctx.fillRect(7, -29, 11, 57);
  }
  ctx.fillStyle = look.skin;
  ctx.fillRect(-4.5, -41, 9, 9);
  drawCasinoHead(ctx, look, -50, false, blink);
  if (dealer) {
    ctx.fillStyle = "#c4232f";
    mailPoly(ctx, [[-7, -36], [0, -33], [7, -36], [7, -28], [0, -31], [-7, -28]]);
    ctx.fill();
  }
  ctx.restore();
}

function drawCasinoHand(look, sleeve, x0, y0, x1, y1) {
  ctx.lineCap = "round";
  for (const [color, width] of [["#1d0d18", 10], [sleeve, 7.4]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  casinoDot(ctx, x1, y1, 4.6, 4.2, look.skin);
}

// The pocket the ball lands in, shared by the wheel and the number board.
function casinoRoulettePocket(round) {
  return Math.floor(casinoRandom(round % 997) * CASINO_ROULETTE.length);
}

function drawCasinoWheel(x, y, now) {
  ctx.save();
  ctx.translate(x, y);
  casinoDot(ctx, 0, 5, 45, 21, "#2d1209");
  casinoDot(ctx, 0, 0, 45, 21, "#8a4d28");
  casinoDot(ctx, 0, 0, 40, 18.5, "#d9a441");
  ctx.scale(1, 0.46);
  const turn = (now * 0.0011) % (Math.PI * 2); // canvas angles lose precision when huge
  const slice = (Math.PI * 2) / CASINO_ROULETTE.length;
  CASINO_ROULETTE.forEach((n, i) => {
    ctx.fillStyle = n === 0 ? "#1d9a4f" : CASINO_REDS.has(n) ? "#cf2532" : "#19141c";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 37, turn + i * slice, turn + (i + 1) * slice + 0.01);
    ctx.fill();
  });
  casinoDot(ctx, 0, 0, 24, 24, "#6b3719");
  ctx.strokeStyle = "#f0c56a";
  ctx.lineWidth = 2;
  ctx.stroke();
  // The ball circles the rim, drops into the pockets, then rides the wheel.
  const t = (now % 9_000) / 9_000;
  const drop = Math.min(1, Math.max(0, (t - 0.45) / 0.15));
  const rest = turn + (casinoRoulettePocket(Math.floor(now / 9_000)) + 0.5) * slice;
  const ballAngle = rest - Math.max(0, 0.6 - t) ** 2 * 90;
  const ballR = 40 - drop * 11;
  const bx = Math.cos(ballAngle) * ballR;
  const by = Math.sin(ballAngle) * ballR;
  // Spinner in the middle
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#ffe08a";
  for (let i = 0; i < 2; i++) {
    const a = turn + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 15, Math.sin(a) * 15);
    ctx.lineTo(-Math.cos(a) * 15, -Math.sin(a) * 15);
    ctx.stroke();
  }
  ctx.scale(1, 1 / 0.46);
  casinoBox(ctx, -3, -11, 6, 12, 3, "#ffe9ae", "#7a4a12", 1);
  casinoDot(ctx, bx, by * 0.46 - 1.5, 3, 3, "#ffffff");
  ctx.restore();
}

function drawCasinoTable(id, x, y, now) {
  const kind = ["roulette", "blackjack", "poker"][((id % 3) + 3) % 3];
  const { w, h, cx } = CASINO_TABLE;
  const look = (n) => {
    const person = CASINO_FOLK[(((id * 2 + n) % CASINO_FOLK.length) + CASINO_FOLK.length) % CASINO_FOLK.length];
    return n === 0 && person.style === "hat" ? { ...person, style: "short" } : person; // dealers go bareheaded
  };
  // [x, y, is dealer]
  const seats = {
    roulette: [[72, 60, true], [166, 58], [222, 58], [280, 60]],
    blackjack: [[cx, 66, true], [48, 72], [292, 72]],
    poker: [[cx, 58, true], [104, 62], [236, 62], [46, 76], [294, 76]],
  }[kind];
  ctx.save();
  ctx.translate(x, y);
  if (kind === "roulette") {
    // Winning-number board beside the wheel
    ctx.fillStyle = "#6b5a62";
    ctx.fillRect(16, 0, 4, 74);
    casinoBox(ctx, 4, -34, 28, 72, 3, "#120a12", "#d9a441", 1.6);
    const spun = Math.floor(now / 9_000 - 0.6);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 5; i++) {
      const n = CASINO_ROULETTE[casinoRoulettePocket(spun - i)];
      ctx.font = `900 ${i ? 10 : 14}px 'Roboto', system-ui`;
      ctx.fillStyle = n === 0 ? "#4be084" : CASINO_REDS.has(n) ? "#ff5a5f" : "#f4eee6";
      ctx.fillText(String(n), 18, i ? -10 + i * 10.5 : -23);
    }
  }
  seats.forEach(([sx, sy, dealer], i) => drawCasinoGuest(look(i), sx, sy, now, i + id * 5, dealer));
  ctx.drawImage(casinoLayer(`table-${kind}`, w, h, (c) => paintCasinoTable(c, kind)), 0, 0, w, h);

  const reach = Math.max(0, Math.sin(now * 0.0014 + id));
  if (kind === "roulette") {
    drawCasinoWheel(76, 88, now);
    const bettor = look(2);
    drawCasinoHand(bettor, bettor.shirt, 236, 54, 240, 60 + reach * 14);
    paintCasinoChips(ctx, 240, 65 + reach * 14, 1, "#d8323c");
  } else if (kind === "blackjack") {
    // The dealer slides a card from the shoe to one player, then the other.
    const beat = Math.floor(now / 2_600);
    const p = Math.min(1, (now % 2_600) / 900);
    const ease = p * (2 - p);
    const target = beat % 2 ? 86 : 254;
    const cardX = 226 + (target - 226) * ease;
    paintCasinoCard(ctx, cardX, 76 + ease * 8, null);
    const dealer = look(0);
    const follow = Math.max(134, Math.min(214, cardX));
    drawCasinoHand(dealer, "#f7f3ea", cx + 15, 56, p < 1 ? follow : 200, 70);
    drawCasinoHand(dealer, "#f7f3ea", cx - 15, 56, cx - 24, 68);
    const tap = Math.abs(Math.sin(now * 0.005)) * 2;
    drawCasinoHand(look(1), look(1).shirt, 38, 66, 46, 84 - tap);
    drawCasinoHand(look(2), look(2).shirt, 302, 66, 294, 84 - (2 - tap));
  } else {
    // Players hold their two cards; one at a time pushes chips toward the pot.
    seats.slice(1).forEach(([sx, sy], i) => {
      const side = sx < cx ? 1 : -1;
      const person = look(i + 1);
      const peek = Math.sin(now * 0.0016 + i * 1.7) * 1.5;
      paintCasinoCard(ctx, sx + side * 4, sy + 3 + peek, null, 0.15);
      paintCasinoCard(ctx, sx + side * 12, sy + 4 + peek, null, -0.15);
      drawCasinoHand(person, person.shirt, sx - side * 12, sy - 2, sx - side * 1, sy + 9 + peek);
    });
    const p = (now % 5_000) / 5_000;
    if (p < 0.5) {
      const e = Math.min(1, p * 3);
      paintCasinoChips(ctx, 74 + e * 58, 104 + e * 4, 3, "#2f9a5b");
    }
  }
  ctx.restore();
}

function paintCasinoWall(c) {
  c.fillStyle = casinoGradient(c, 0, 0, 0, 370, "#1d0b1c", "#4a1730", "#6b2438");
  c.fillRect(0, 0, 1240, 370);
  // Damask-style wallpaper between gilded pilasters
  c.fillStyle = "rgba(255, 190, 130, 0.055)";
  for (let y = 84; y < 360; y += 30) {
    for (let x = (y / 30) % 2 < 1 ? 12 : 30; x < 1240; x += 36) {
      mailPoly(c, [[x, y - 11], [x + 8, y], [x, y + 11], [x - 8, y]]);
      c.fill();
    }
  }
  for (let x = 40; x < 1240; x += 232) {
    c.fillStyle = casinoGradient(c, x, 0, x + 26, 0, "#5a3416", "#d9a453", "#8a5626", "#4a280f");
    c.fillRect(x, 64, 26, 306);
    c.fillStyle = "#c48d42";
    c.fillRect(x - 5, 64, 36, 9);
  }
  // Coffered ceiling and crown moulding
  c.fillStyle = "#140713";
  c.fillRect(0, 0, 1240, 58);
  c.strokeStyle = "rgba(217, 164, 83, 0.28)";
  c.lineWidth = 2;
  for (let x = -20; x < 1240; x += 116) {
    c.strokeRect(x, 6, 104, 40);
    casinoDot(c, x + 52, 26, 9, 5, "rgba(255, 226, 160, 0.75)");
  }
  c.fillStyle = casinoGradient(c, 0, 54, 0, 66, "#e6b762", "#6b4018");
  c.fillRect(0, 54, 1240, 11);
}

function drawCasinoSign(x, now) {
  casinoBox(ctx, x - 122, 74, 244, 58, 14, casinoGradient(ctx, 0, 74, 0, 132, "#8f1830", "#4a0a1c"), "#f0bd58", 4);
  for (let i = 0; i < 36; i++) {
    const [bx, by] = i < 15 ? [x - 112 + i * 16, 80] : i < 30 ? [x + 112 - (i - 15) * 16, 126] : [x + (i % 2 ? 114 : -114), 91 + Math.floor((i - 30) / 2) * 12];
    casinoDot(ctx, bx, by, 2.4, 2.4, (i + Math.floor(now / 200)) % 3 ? "#ffcf6a" : "#fffdf0");
  }
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 36px 'Roboto', system-ui";
  ctx.shadowColor = "#ff5a7a";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#fff0b8";
  ctx.fillText("CASINO", x, 104);
  ctx.restore();
}

function drawCasinoChandelier(x, now) {
  const g = ctx.createRadialGradient(x, 104, 4, x, 104, 95);
  g.addColorStop(0, "rgba(255, 224, 150, 0.4)");
  g.addColorStop(1, "rgba(255, 224, 150, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 95, 40, 190, 160);
  ctx.fillStyle = "#c48d42";
  ctx.fillRect(x - 1.5, 58, 3, 30);
  for (const [y, r, n] of [[92, 26, 5], [108, 42, 8]]) {
    ctx.strokeStyle = "#e6b762";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, r, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const bx = x - r + (i * r * 2) / (n - 1);
      const glint = Math.sin(now * 0.003 + i * 2 + y) > 0.6;
      casinoDot(ctx, bx, y - 5, 2.4, 4, "#fff4cc");
      mailPoly(ctx, [[bx - 2.4, y + 7], [bx + 2.4, y + 7], [bx, y + 16]]);
      ctx.fillStyle = glint ? "#ffffff" : "rgba(214, 232, 255, 0.7)";
      ctx.fill();
    }
  }
}

function drawCasinoCarpet(cam) {
  ctx.fillStyle = casinoGradient(ctx, 0, 350, 0, canvas.height, "#4a1226", "#7a1d36", "#5e152c");
  ctx.fillRect(0, 350, canvas.width, canvas.height - 350);
  // Medallion rows grow and scroll faster toward the camera.
  [[362, 0.2, 0.42], [380, 0.27, 0.55], [404, 0.36, 0.72], [434, 0.47, 0.92], [472, 0.6, 1.15], [518, 0.72, 1.4]].forEach(([y, drift, s], row) => {
    const pitch = 92 * s;
    const shift = cam * drift + (row % 2) * pitch * 0.5;
    for (let x = -(shift % pitch) - pitch; x < canvas.width + pitch; x += pitch) {
      casinoDot(ctx, x, y, 30 * s, 9 * s, "rgba(232, 176, 80, 0.3)");
      casinoDot(ctx, x, y, 25 * s, 7 * s, "#5a1230");
      casinoDot(ctx, x, y, 12 * s, 3.6 * s, "rgba(64, 160, 160, 0.5)");
      casinoDot(ctx, x + pitch / 2, y, 5 * s, 1.8 * s, "rgba(232, 176, 80, 0.45)");
    }
  });
}

function drawCasinoBackdrop(cam) {
  const now = Date.now();
  ctx.save();
  // The wall layer is wide enough for the whole level at this drift.
  ctx.drawImage(casinoLayer("wall", 1240, 370, paintCasinoWall), -Math.min(270, cam * 0.07), 0, 1240, 370);
  drawCasinoSign(canvas.width * 0.5 - cam * 0.07, now);
  for (const x of [170, 800, 1090]) drawCasinoChandelier(x - cam * 0.07, now);
  drawCasinoCarpet(cam);

  // Far machines, seen through the aisles.
  const farPitch = 104;
  for (let i = Math.floor((cam * 0.2 - 110) / farPitch); i * farPitch - cam * 0.2 < canvas.width; i++) {
    drawCasinoMachine(i + 400, i * farPitch - cam * 0.2, 372, 0.8, now, { type: i * 5 + 3, playing: casinoRandom(i + 60) > 0.55, winner: false });
  }
  ctx.fillStyle = casinoGradient(ctx, 0, 60, 0, 380, "rgba(30, 8, 28, 0)", "rgba(30, 8, 28, 0.5)", "rgba(30, 8, 28, 0.5)", "rgba(30, 8, 28, 0)");
  ctx.fillRect(0, 60, canvas.width, 320);

  // Near machines stand in banks of three. The middle one of each bank is the winner, and the
  // banks are spaced so that no more than two winners are ever on screen.
  for (let bank = Math.floor((cam * 0.36 - 380) / CASINO_BANK_PITCH); ; bank++) {
    const left = 46 + bank * CASINO_BANK_PITCH - cam * 0.36;
    if (left > canvas.width) break;
    for (let k = 0; k < 3; k++) {
      const x = left + k * 124;
      if (x < -150 || x > canvas.width + 30) continue;
      const id = bank * 3 + k;
      drawCasinoMachine(k === 1 ? bank : id + 100, x, 420, 1, now, { type: id, playing: k === 1 || casinoRandom(id + 9) > 0.4, winner: k === 1 });
    }
  }
  // A light wash keeps the crowd behind Henry, the platforms and the enemies.
  ctx.fillStyle = "rgba(30, 8, 28, 0.2)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = Math.floor((cam * 0.6 - 360) / 430); i * 430 - cam * 0.6 < canvas.width; i++) {
    drawCasinoTable(i, 30 + i * 430 - cam * 0.6, 338, now);
  }
  ctx.fillStyle = "rgba(30, 8, 28, 0.12)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Transparent black dims the whole background against the foreground.
  ctx.fillStyle = CASINO_DIM;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

function drawParallax() {
  const cam = state.cameraX;
  const level = levelRuntime;

  if (level.mail) {
    drawMailBackdrop(level);
    return;
  }

  if (isCorgiLair(level)) {
    drawLairBackdrop(level, cam);
    return;
  }

  if (level.circus) {
    drawCircusBackdrop(cam);
    return;
  }
  if (level.underground) {
    drawUndergroundBackdrop(cam);
    return;
  }

  if (level.house) {
    drawHouse(level);
    return;
  }

  if (level.yard) {
    drawYardBackdrop(level, cam);
    return;
  }

  if (level.fair) {
    drawFairBackdrop(level, cam);
    return;
  }

  if (level.casino) {
    drawCasinoBackdrop(cam);
    return;
  }

  if (level.storm) {
    const now = Date.now();
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#17243b");
    g.addColorStop(0.58, "#38465a");
    g.addColorStop(1, "#66717a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // The funnel stays behind the landscape and is purely decorative.
    const tornadoX = canvas.width * 0.74 - cam * 0.035;
    drawStormClouds(tornadoX, now);

    // Infrequent, brief lightning remains behind all gameplay objects.
    const lightningSlot = Math.floor(now / 8_000);
    const lightningPhase = (now % 8_000) / 8_000;
    const flash = lightningPhase < 0.035 || (lightningPhase > 0.052 && lightningPhase < 0.067);
    if (flash) {
      ctx.fillStyle = `rgba(206, 224, 255, ${lightningPhase < 0.035 ? 0.12 : 0.06})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const boltX = canvas.width * (0.2 + ((lightningSlot * 37) % 60) / 100);
      ctx.strokeStyle = "rgba(226, 237, 255, 0.88)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(boltX, 0);
      ctx.lineTo(boltX - 13, 58);
      ctx.lineTo(boltX + 9, 82);
      ctx.lineTo(boltX - 24, 143);
      ctx.stroke();
    }
    drawTornado(tornadoX, now);

    ctx.fillStyle = "#47525b";
    for (let i = 0; i < 11; i++) {
      const x = i * 250 - cam * 0.26;
      ctx.beginPath();
      ctx.arc(x + 100, 510, 170, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#333e48";
    for (let i = 0; i < 13; i++) {
      const x = i * 220 - cam * 0.42;
      ctx.beginPath();
      ctx.arc(x + 80, 530, 125, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (level.water) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#08365f");
    g.addColorStop(0.55, "#0b5f8a");
    g.addColorStop(1, "#0d7f96");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255,255,255,0.07)";
    for (let i = 0; i < 6; i++) {
      const x = ((i * 180 - cam * 0.12) % (canvas.width + 260)) - 80;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 90, canvas.height);
      ctx.lineTo(x + 180, canvas.height);
      ctx.lineTo(x + 50, 0);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "rgba(190, 238, 255, 0.45)";
    for (let i = 0; i < 22; i++) {
      const x = ((i * 120 - cam * 0.45 + Date.now() * 0.02) % (canvas.width + 120)) - 40;
      const y = (i * 33 + Date.now() * 0.03) % canvas.height;
      ctx.beginPath();
      ctx.arc(x, canvas.height - y, 5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(9, 74, 70, 0.72)";
    for (let i = 0; i < 16; i++) {
      const x = i * 150 - cam * 0.5;
      ctx.fillRect(x + 30, 430, 8, 110);
      ctx.beginPath();
      ctx.ellipse(x + 34, 430, 24, 80, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (level.moon) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#060814");
    g.addColorStop(0.65, "#15193d");
    g.addColorStop(1, "#2a2753");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 44; i++) {
      const x = (i * 97 - cam * 0.08) % (canvas.width + 60);
      const y = 30 + (i * 37) % 230;
      ctx.fillRect(x, y, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2);
    }

    const earthX = canvas.width - 170;
    const earthY = 92;
    ctx.fillStyle = "rgba(87, 147, 255, 0.96)";
    ctx.beginPath();
    ctx.arc(earthX, earthY, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(205, 245, 255, 0.18)";
    ctx.beginPath();
    ctx.arc(earthX - 16, earthY - 18, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(92, 196, 122, 0.88)";
    ctx.beginPath();
    ctx.ellipse(earthX - 12, earthY - 8, 18, 12, -0.35, 0, Math.PI * 2);
    ctx.ellipse(earthX + 16, earthY + 10, 15, 10, 0.45, 0, Math.PI * 2);
    ctx.ellipse(earthX + 4, earthY - 26, 10, 7, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6f748c";
    for (let i = 0; i < 11; i++) {
      const x = i * 260 - cam * 0.3;
      ctx.beginPath();
      ctx.arc(x + 120, 500, 180, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#8c90a8";
    for (let i = 0; i < 14; i++) {
      const x = i * 190 - cam * 0.45;
      ctx.beginPath();
      ctx.arc(x + 70, 520, 95, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (level.night) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#050a18");
    g.addColorStop(0.62, "#101a30");
    g.addColorStop(1, "#20283b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const now = Date.now();
    const starSpan = canvas.width + 80;
    for (let i = 0; i < 64; i++) {
      const x = ((i * 139 - cam * 0.055) % starSpan + starSpan) % starSpan - 40;
      const y = 24 + (i * 47) % 235;
      const radius = i % 9 === 0 ? 2 : 1.2;
      const twinkleRate = 0.0012 + ((i * 37) % 11) * 0.00023;
      const twinklePhase = i * 2.399;
      const alpha = 0.42 + (Math.sin(now * twinkleRate + twinklePhase) + 1) * 0.27;
      ctx.fillStyle = `rgba(230, 240, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Staggered deterministic schedules keep the sky lively without flickering per frame.
    const skyNoise = (seed) => {
      const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    };
    const shootingInterval = 4_800;
    const shootingSlot = Math.floor(now / shootingInterval);
    const shootingPhase = (now % shootingInterval) / shootingInterval;
    if (shootingPhase < 0.13 && skyNoise(shootingSlot + 11) > 0.28) {
      const progress = shootingPhase / 0.13;
      const startX = skyNoise(shootingSlot + 23) * (canvas.width + 160) - 80;
      const startY = 28 + skyNoise(shootingSlot + 31) * 175;
      const x = startX + progress * 210;
      const y = startY + progress * 105;
      const tail = ctx.createLinearGradient(x - 72, y - 36, x, y);
      tail.addColorStop(0, "rgba(190, 220, 255, 0)");
      tail.addColorStop(1, "rgba(225, 240, 255, 0.95)");
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 72, y - 36);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // A larger comet crosses the full sky less often than the shooting stars.
    const cometInterval = 28_000;
    const cometSlot = Math.floor(now / cometInterval);
    const cometPhase = (now % cometInterval) / cometInterval;
    if (cometPhase < 0.16) {
      const progress = cometPhase / 0.16;
      const x = -100 + progress * (canvas.width + 200);
      const y = 55 + Math.sin(progress * Math.PI * 2 + cometSlot) * 26;
      const cometGlow = ctx.createRadialGradient(x, y, 1, x, y, 28);
      cometGlow.addColorStop(0, "rgba(255, 245, 210, 0.85)");
      cometGlow.addColorStop(1, "rgba(255, 190, 130, 0)");
      ctx.fillStyle = cometGlow;
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();
      const cometTail = ctx.createLinearGradient(x - 125, y - 48, x, y);
      cometTail.addColorStop(0, "rgba(255, 170, 110, 0)");
      cometTail.addColorStop(1, "rgba(255, 235, 190, 0.9)");
      ctx.strokeStyle = cometTail;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 125, y - 48);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = "#fff8dc";
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonX = canvas.width * 0.73 - cam * 0.018;
    const moonY = 92;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 74);
    moonGlow.addColorStop(0, "rgba(255, 242, 194, 0.28)");
    moonGlow.addColorStop(1, "rgba(255, 242, 194, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f2e9c6";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(155, 158, 172, 0.3)";
    ctx.beginPath();
    ctx.arc(moonX - 10, moonY - 6, 5, 0, Math.PI * 2);
    ctx.arc(moonX + 9, moonY + 8, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#131b2e";
    for (let i = 0; i < 12; i++) {
      const x = i * 250 - cam * 0.28;
      ctx.beginPath();
      ctx.arc(x + 110, 520, 160, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#0c1425";
    for (let i = 0; i < 14; i++) {
      const x = i * 210 - cam * 0.45;
      ctx.beginPath();
      ctx.arc(x + 72, 530, 112, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (level.cloud) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#8fd7ff");
    g.addColorStop(0.52, "#cceeff");
    g.addColorStop(1, "#f4fbff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 235, 165, 0.95)";
    ctx.beginPath();
    ctx.arc(canvas.width - 130, 92, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 249, 224, 0.32)";
    ctx.beginPath();
    ctx.arc(canvas.width - 146, 76, 34, 0, Math.PI * 2);
    ctx.fill();

    for (let band = 0; band < 3; band++) {
      const parallax = 0.12 + band * 0.14;
      const baseY = 84 + band * 96;
      const alpha = 0.46 - band * 0.09;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      for (let i = 0; i < 7; i++) {
        const cx = ((i * 230 - cam * parallax) % (canvas.width + 320)) - 120;
        const cy = baseY + (i % 2) * 22;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 64, 26, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 46, cy - 10, 44, 22, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 42, cy - 6, 40, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "rgba(186, 220, 245, 0.5)";
    for (let i = 0; i < 10; i++) {
      const x = i * 220 - cam * 0.28;
      ctx.beginPath();
      ctx.ellipse(x + 110, 520, 140, 52, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (level.tunnel) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#5b3b1c");
    g.addColorStop(0.34, "#7a5228");
    g.addColorStop(0.341, "#3a2614");
    g.addColorStop(1, "#1a120c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 214, 149, 0.08)";
    for (let i = 0; i < 12; i++) {
      const x = ((i * 160 - cam * 0.18) % (canvas.width + 180)) - 60;
      ctx.beginPath();
      ctx.arc(x, 125 + (i % 3) * 42, 20 + (i % 2) * 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(59, 37, 20, 0.7)";
    for (let i = 0; i < 16; i++) {
      const x = i * 220 - cam * 0.28;
      ctx.beginPath();
      ctx.arc(x + 90, 520, 145, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(210, 170, 100, 0.14)";
    for (let i = 0; i < 15; i++) {
      const x = ((i * 200 - cam * 0.42 + Date.now() * 0.012) % (canvas.width + 220)) - 80;
      const y = 210 + (i % 4) * 58;
      ctx.beginPath();
      ctx.ellipse(x, y, 46, 14, ((i % 3) - 1) * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    if (level.tunnelEntrance) {
      const shaft = level.tunnelEntrance;
      const shaftX = shaft.x - cam;
      const shaftCenterX = shaftX + shaft.w / 2;
      const pulse = 0.72 + Math.sin(Date.now() * 0.01) * 0.12;

      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      ctx.fillRect(shaftX + 8, 432, shaft.w - 16, 108);

      ctx.strokeStyle = "rgba(255, 214, 140, 0.42)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(shaftX + 10, 432);
      ctx.lineTo(shaftX + shaft.w - 10, 432);
      ctx.stroke();

      for (const sideX of [shaftX + 18, shaftX + shaft.w - 18]) {
        ctx.fillStyle = `rgba(255, 206, 112, ${0.22 * pulse})`;
        ctx.beginPath();
        ctx.arc(sideX, 404, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f6c56d";
        ctx.fillRect(sideX - 4, 390, 8, 18);
        ctx.fillStyle = "#6a4020";
        ctx.fillRect(sideX - 6, 386, 12, 6);
      }

      ctx.fillStyle = `rgba(255, 226, 150, ${0.7 * pulse})`;
      for (let i = 0; i < 3; i++) {
        const y = 348 + i * 24;
        ctx.beginPath();
        ctx.moveTo(shaftCenterX, y + 14);
        ctx.lineTo(shaftCenterX - 16, y - 6);
        ctx.lineTo(shaftCenterX + 16, y - 6);
        ctx.closePath();
        ctx.fill();
      }
    }
    return;
  }

  if (level.volcano) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#1f0603");
    g.addColorStop(0.45, "#4a1209");
    g.addColorStop(1, "#180909");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 160, 74, 0.18)";
    for (let i = 0; i < 10; i++) {
      const x = i * 210 - cam * 0.25;
      ctx.beginPath();
      ctx.arc(x + 100, 120 + (i % 2) * 36, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#33120e";
    for (let i = 0; i < 12; i++) {
      const x = i * 220 - cam * 0.35;
      ctx.beginPath();
      ctx.moveTo(x, 540);
      ctx.lineTo(x + 90, 320 + (i % 3) * 30);
      ctx.lineTo(x + 180, 540);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "rgba(255, 124, 44, 0.28)";
    for (let i = 0; i < 18; i++) {
      const x = ((i * 140 - cam * 0.5 + Date.now() * 0.03) % (canvas.width + 80)) - 20;
      const y = 430 + (i % 4) * 24;
      ctx.beginPath();
      ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (level.dark) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#02030a");
    g.addColorStop(0.7, "#081222");
    g.addColorStop(1, "#101d32");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 240, 164, 0.08)";
    for (let i = 0; i < 9; i++) {
      const x = i * 260 - cam * 0.2;
      ctx.beginPath();
      ctx.arc(x + 120, 120 + (i % 2) * 36, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#0c1627";
    for (let i = 0; i < 12; i++) {
      const x = i * 240 - cam * 0.4;
      ctx.beginPath();
      ctx.arc(x + 90, 500, 155, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (level.giantEnemies) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#ffcb86");
    g.addColorStop(0.52, "#ff965b");
    g.addColorStop(1, "#5c2d47");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#7fd0ff");
    g.addColorStop(1, "#d4f2ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 8; i++) {
      const cx = ((i * 260 - cam * 0.2) % (canvas.width + 320)) - 120;
      const cy = 60 + (i % 3) * 50;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 42, cy - 8, 40, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 40, cy - 5, 34, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = level.giantEnemies ? "#b47065" : "#9dd59f";
  for (let i = 0; i < 12; i++) {
    const x = i * 320 - cam * 0.35;
    ctx.beginPath();
    ctx.arc(x + 100, 440, 170, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = level.giantEnemies ? "#7f4d52" : "#6db77d";
  for (let i = 0; i < 12; i++) {
    const x = i * 300 - cam * 0.55;
    ctx.beginPath();
    ctx.arc(x + 80, 470, 135, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

function roundedRect(x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawPlatform(p) {
  if (levelRuntime.house) {
    if (p.boxes && p.active) drawHouseBoxes(p);
    return; // floors, stairs and furniture are part of the house
  }
  if (levelRuntime.yard) {
    if (p.look) drawYardArt(p.look, p.x, p.y); // the lawn is part of the backdrop
    return;
  }
  if (levelRuntime.fair) {
    if (p.cart !== undefined) drawFairCartBack(p);
    else if (FAIR_ART[p.look]) drawFairArt(p.look, p.x, p.y); // ground and footbridge are part of the backdrop
    return;
  }
  if (levelRuntime.underground && p.dugOut) {
    // A dug cell is an open tunnel.
    ctx.fillStyle = "#4a3120";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    return;
  }
  const radius = Math.min(12, Math.min(p.w, p.h) / 2);
  const level = levelRuntime;
  const now = Date.now();
  let top = "#7f5640";
  let bottom = "#4e3529";
  let highlight = "rgba(255,255,255,0.12)";

  if (level.tunnel) {
    top = "#8e6336";
    bottom = "#4f331b";
    highlight = "rgba(255, 228, 173, 0.12)";
  }

  if (level.underground && !p.diggable) {
    // Bedrock reads as stone, so it is clear Henry can't dig it.
    top = "#767a85";
    bottom = "#454853";
    highlight = "rgba(255, 255, 255, 0.14)";
  }

  if (p.diggable && !p.dugOut) {
    const progress = Math.max(0, Math.min(1, p.digProgress || 0));
    top = progress > 0 ? "#b27f46" : "#a7743c";
    bottom = progress > 0 ? "#644026" : "#5a381f";
    highlight = progress > 0 ? "rgba(255, 229, 171, 0.28)" : "rgba(255, 218, 150, 0.16)";
  }

  if (level.cloud) {
    const unstable = Boolean(p.cloudVanish);
    const active = isPlatformSolid(p);
    const collapseProgress = unstable && p.occupiedSince ? Math.min(1, (now - p.occupiedSince) / CLOUD_PLATFORM_HOLD_MS) : 0;
    const respawnProgress = unstable && !active && p.respawnAt ? 1 - Math.max(0, p.respawnAt - now) / CLOUD_PLATFORM_RESPAWN_MS : 1;
    const alpha = active ? 0.98 - collapseProgress * (unstable ? 0.35 : 0) : 0.18 + respawnProgress * 0.26;
    const puffCount = p.cloudPuffs || Math.max(4, Math.round(p.w / 42));
    const fill = unstable ? "#efe7ff" : "#ffffff";
    const shade = unstable ? "rgba(201, 188, 255, 0.78)" : "rgba(199, 227, 255, 0.82)";
    const rim = unstable ? "rgba(144, 126, 214, 0.34)" : "rgba(158, 204, 255, 0.3)";
    const puffWidth = p.w / puffCount;
    const warningProgress = unstable ? Math.max(0, (collapseProgress - 0.32) / 0.68) : 0;
    const sway = warningProgress > 0 ? Math.sin(now * 0.03 + p.x * 0.02) * 4.5 * warningProgress : 0;
    const sag = warningProgress > 0 ? 10 * warningProgress : 0;
    const squishY = 1 - warningProgress * 0.15;
    const squishX = 1 + warningProgress * 0.04;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sway, sag);
    if (unstable && warningProgress > 0) {
      ctx.scale(squishX, squishY);
      ctx.translate((-p.x - p.w / 2) * (squishX - 1), (-p.y - p.h / 2) * (squishY - 1));
    }

    ctx.fillStyle = unstable && warningProgress > 0 ? "rgba(178, 160, 226, 0.24)" : "rgba(154, 190, 225, 0.22)";
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h - 2, p.w * 0.44, Math.max(8, p.h * 0.35), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = fill;
    for (let i = 0; i < puffCount; i++) {
      const cx = p.x + puffWidth * i + puffWidth * 0.5;
      const rx = puffWidth * 0.68;
      const ry = p.h * (0.65 + (i % 2) * 0.08);
      const cy = p.y + p.h * 0.54 - (i % 2) * 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h * 0.78, p.w * 0.42, Math.max(7, p.h * 0.24), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + p.h * 0.54, p.w * 0.46, Math.max(10, p.h * 0.52), 0, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();

    if (unstable && warningProgress > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = alpha;
      const worldCenterX = p.x + p.w / 2 + sway;
      const worldTopY = p.y + sag;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + warningProgress * 0.18})`;
      for (let i = 0; i < 3; i++) {
        const puffX = worldCenterX + (i - 1) * (18 + i * 3) + Math.sin(now * 0.02 + p.x * 0.01 + i) * 6;
        const puffY = worldTopY - 8 - warningProgress * (10 + i * 6) - ((now * 0.04 + i * 9) % 12);
        ctx.beginPath();
        ctx.arc(puffX, puffY, 6 - i * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (level.water) {
    top = "#466a74";
    bottom = "#24424a";
    highlight = "rgba(180,240,255,0.16)";
  } else if (level.moon) {
    top = "#8b90aa";
    bottom = "#5a617d";
    highlight = "rgba(255,255,255,0.18)";
  } else if (level.volcano) {
    top = "#6e3c2f";
    bottom = "#3a1e18";
    highlight = "rgba(255,182,120,0.14)";
  } else if (level.dark) {
    top = "#36404f";
    bottom = "#202632";
    highlight = "rgba(255,230,150,0.08)";
  } else if (isCorgiLair(level)) {
    top = "#5a5f8c";
    bottom = "#2b2e50";
    highlight = "rgba(190,200,255,0.16)";
  }

  ctx.fillStyle = top;
  roundedRect(p.x, p.y, p.w, p.h, radius);
  ctx.fill();
  ctx.fillStyle = bottom;
  roundedRect(p.x, p.y + p.h - 10, p.w, 12, Math.max(4, radius * 0.6));
  ctx.fill();
  ctx.fillStyle = highlight;
  roundedRect(p.x + 6, p.y + 4, Math.max(0, p.w - 12), Math.max(6, p.h * 0.32), Math.max(3, radius * 0.4));
  ctx.fill();

  if (p.diggable && !p.dugOut) {
    const progress = Math.max(0, Math.min(1, p.digProgress || 0));
    ctx.save();
    ctx.globalAlpha = 0.28 + progress * 0.2;
    ctx.strokeStyle = "rgba(79, 46, 19, 0.75)";
    ctx.lineWidth = 3;
    for (let y = p.y + 18; y < p.y + p.h - 8; y += 28) {
      ctx.beginPath();
      ctx.moveTo(p.x + 8, y);
      ctx.lineTo(p.x + p.w - 10, y + 8);
      ctx.stroke();
    }
    ctx.restore();

    if (progress > 0) {
      ctx.fillStyle = `rgba(255, 231, 175, ${0.2 + progress * 0.2})`;
      const revealH = Math.max(12, p.h * progress);
      roundedRect(p.x + 6, p.y + p.h - revealH - 4, p.w - 12, revealH, Math.max(6, radius - 2));
      ctx.fill();
    }
  }
}

function drawSpike(s) {
  ctx.fillStyle = "#8f9094";
  const spikesCount = Math.floor(s.w / 12);
  for (let i = 0; i < spikesCount; i++) {
    const x = s.x + i * 12;
    const baseR = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + baseR, s.y + s.h);
    ctx.quadraticCurveTo(x, s.y + s.h, x, s.y + s.h - baseR);
    ctx.lineTo(x + 6, s.y + 2);
    ctx.lineTo(x + 12, s.y + s.h - baseR);
    ctx.quadraticCurveTo(x + 12, s.y + s.h, x + 12 - baseR, s.y + s.h);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLavaPool(pool) {
  const flicker = Math.sin(Date.now() * 0.02 + pool.x * 0.01) * 0.08;
  ctx.fillStyle = "#45110c";
  roundedRect(pool.x, pool.y - 4, pool.w, pool.h + 6, 10);
  ctx.fill();

  const lavaGrad = ctx.createLinearGradient(pool.x, pool.y, pool.x, pool.y + pool.h);
  lavaGrad.addColorStop(0, "rgba(255, 225, 120, 0.95)");
  lavaGrad.addColorStop(0.45, `rgba(255, 126, 38, ${0.92 + flicker})`);
  lavaGrad.addColorStop(1, "rgba(201, 40, 18, 0.95)");
  ctx.fillStyle = lavaGrad;
  roundedRect(pool.x, pool.y, pool.w, pool.h, 10);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 242, 186, 0.5)";
  for (let x = pool.x + 10; x < pool.x + pool.w - 8; x += 24) {
    ctx.beginPath();
    ctx.arc(x, pool.y + 7 + Math.sin(Date.now() * 0.015 + x * 0.08) * 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Smooth cartoon bone centered at (0, 0), about 30 x 16.
function traceBonePath() {
  const kx = 11;
  const ky = 3.8;
  const r = 4.6;
  ctx.arc(kx, -ky, r, Math.PI - 0.2, Math.PI * 2 + 0.5);
  ctx.arc(kx, ky, r, -0.5, Math.PI + 0.2);
  ctx.arc(-kx, ky, r, -0.2, Math.PI + 0.5);
  ctx.arc(-kx, -ky, r, Math.PI - 0.5, Math.PI * 2 + 0.2);
  ctx.closePath();
}

function drawBoneShape(fill = "#fbf0d9", outline = "#3a2a1c", shade = true) {
  ctx.lineJoin = "round";
  ctx.beginPath();
  traceBonePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (shade) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(196, 160, 112, 0.45)";
    ctx.fillRect(-20, 2.5, 40, 10);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.ellipse(-2, -1.6, 7, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  traceBonePath();
  ctx.stroke();
}

// Smooth cartoon heart centered at (0, 0), about 24 x 22.
function traceHeartPath() {
  ctx.moveTo(0, 9.5);
  ctx.bezierCurveTo(-4, 6, -12, 1, -12, -4.5);
  ctx.bezierCurveTo(-12, -9.5, -8, -11.5, -5.5, -11.5);
  ctx.bezierCurveTo(-2.5, -11.5, -0.6, -9.5, 0, -7);
  ctx.bezierCurveTo(0.6, -9.5, 2.5, -11.5, 5.5, -11.5);
  ctx.bezierCurveTo(8, -11.5, 12, -9.5, 12, -4.5);
  ctx.bezierCurveTo(12, 1, 4, 6, 0, 9.5);
  ctx.closePath();
}

function drawHeartShape(fill = "#ff4f74", outline = "#4a0f1c", shade = true) {
  ctx.lineJoin = "round";
  ctx.beginPath();
  traceHeartPath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (shade) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(160, 20, 55, 0.4)";
    ctx.beginPath();
    ctx.ellipse(4, 8, 14, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.beginPath();
    ctx.ellipse(-6, -6.5, 3, 1.8, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  traceHeartPath();
  ctx.stroke();
}

function drawBone(b) {
  if (b.taken) return;
  const now = Date.now();
  const bob = Math.sin(now * 0.004 + b.x * 0.03) * 2;
  ctx.save();
  ctx.translate(b.x, b.y + bob);
  ctx.rotate(-0.18);
  ctx.shadowColor = "rgba(255, 240, 200, 0.55)";
  ctx.shadowBlur = 8;
  drawBoneShape();
  ctx.shadowBlur = 0;
  const tw = (Math.sin(now * 0.006 + b.x) + 1) / 2;
  if (tw > 0.75) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(tw - 0.75) * 4})`;
    ctx.beginPath();
    ctx.moveTo(10, -9);
    ctx.lineTo(11, -6.5);
    ctx.lineTo(13.5, -5.5);
    ctx.lineTo(11, -4.5);
    ctx.lineTo(10, -2);
    ctx.lineTo(9, -4.5);
    ctx.lineTo(6.5, -5.5);
    ctx.lineTo(9, -6.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHeartPickup(h) {
  if (h.taken) return;
  const now = Date.now();
  if (isHeartTrapped(levelRuntime, h)) {
    // Packed in dirt: a still, dusty heart in a dark hollow.
    ctx.save();
    ctx.translate(h.x + 12, h.y + 13);
    ctx.fillStyle = "rgba(45, 24, 10, 0.6)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.75;
    drawHeartShape("#d9506c");
    ctx.restore();
    return;
  }
  const beat = 1 + Math.max(0, Math.sin(now * 0.008)) * 0.08;
  const bob = Math.sin(now * 0.004 + h.x * 0.03) * 2;
  ctx.save();
  ctx.translate(h.x + 12, h.y + 13 + bob);
  ctx.scale(beat, beat);
  ctx.shadowColor = "rgba(255, 90, 130, 0.6)";
  ctx.shadowBlur = 10;
  drawHeartShape();
  ctx.restore();
}

function drawCapePickup(c) {
  if (c.taken) return;
  const now = Date.now();
  const bob = Math.sin(now * 0.004 + c.x * 0.03) * 2;
  const sway = Math.sin(now * 0.003) * 0.08;
  ctx.save();
  ctx.translate(c.x + 13, c.y + 4 + bob);
  ctx.rotate(sway);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(140, 90, 255, 0.5)";
  ctx.shadowBlur = 10;
  ctx.strokeStyle = "#3a1a80";
  ctx.lineWidth = 2.2;
  ctx.fillStyle = "#6038b0";
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(4, -2);
  ctx.lineTo(4, 2);
  ctx.lineTo(-4, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const cape = ctx.createLinearGradient(0, 2, 0, 24);
  cape.addColorStop(0, "#9f7dff");
  cape.addColorStop(0.5, "#7a4cff");
  cape.addColorStop(1, "#5530cc");
  ctx.fillStyle = cape;
  ctx.beginPath();
  ctx.moveTo(-7, 2);
  ctx.lineTo(7, 2);
  ctx.bezierCurveTo(9, 12, 7, 18, 5, 24);
  ctx.quadraticCurveTo(2, 27, 0, 24);
  ctx.quadraticCurveTo(-2, 27, -5, 24);
  ctx.bezierCurveTo(-7, 18, -9, 12, -7, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(200, 180, 255, 0.4)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.quadraticCurveTo(0, 10, 3, 6);
  ctx.stroke();
  ctx.shadowBlur = 0;
  const twinkle = 0.4 + Math.sin(now * 0.006 + c.x) * 0.4;
  ctx.globalAlpha = twinkle;
  ctx.fillStyle = "#e0d0ff";
  for (const [sx, sy] of [[-8, -4], [9, 8], [-6, 20]]) {
    ctx.beginPath();
    ctx.moveTo(sx, sy - 2.5);
    ctx.lineTo(sx + 1, sy);
    ctx.lineTo(sx, sy + 2.5);
    ctx.lineTo(sx - 1, sy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawToy(t) {
  if (t.taken) return;
  const bob = Math.sin(Date.now() * 0.004) * 2;
  drawTennisBall(t.x + t.w / 2, t.y + t.h / 2 + bob, 11, 0.4, 10);
}

function drawToyProjectile(p) {
  if (!p) return;
  drawTennisBall(p.x + p.w / 2, p.y + p.h / 2, 9, p.x * 0.05);
}

function drawTennisBall(x, y, r, angle, glow = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.shadowColor = "rgba(255, 255, 200, 0.9)";
  ctx.shadowBlur = glow;
  housePath(ctx, "#d4ec3f", () => ctx.arc(0, 0, r, 0, Math.PI * 2), 1.8);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = r * 0.18;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * r * 1.15, 0, r * 0.75, side < 0 ? -0.85 : Math.PI - 0.85, side < 0 ? 0.85 : Math.PI + 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLightSwitch(light) {
  const pulse = 0.5 + Math.sin(Date.now() * 0.008) * 0.5;
  const glow = light.on ? 0.55 + pulse * 0.1 : 0;
  if (light.on) {
    ctx.fillStyle = `rgba(255, 235, 150, ${glow})`;
    ctx.beginPath();
    ctx.arc(light.x + light.w / 2, light.y + light.h / 2, 44, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = `rgba(255, 240, 170, ${0.22 + pulse * 0.12})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(light.x + light.w / 2, light.y + light.h / 2, 16 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#2e3642";
  roundedRect(light.x, light.y, light.w, light.h, 8);
  ctx.fill();
  ctx.fillStyle = light.on ? "#ffe792" : "#9caac4";
  roundedRect(light.x + 6, light.y + 8, light.w - 12, light.h - 16, 6);
  ctx.fill();
}

function isLevelDark(level, now) {
  return Boolean(level.dark) && !(level.darkRevealUntil > now);
}

// Warm halo behind Henry in the dark, painted once and reused. A live canvas shadow
// here blurs every shape of the dog each frame, which slows the whole game down.
let darkDogGlowSprite = null;
function drawDarkDogGlow(dog) {
  const size = 128;
  if (!darkDogGlowSprite) {
    darkDogGlowSprite = document.createElement("canvas");
    darkDogGlowSprite.width = size;
    darkDogGlowSprite.height = size;
    const g = darkDogGlowSprite.getContext("2d");
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255, 243, 189, 0.85)");
    grad.addColorStop(0.55, "rgba(255, 243, 189, 0.5)");
    grad.addColorStop(1, "rgba(255, 243, 189, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  ctx.drawImage(darkDogGlowSprite, dog.x - 24, dog.y - 24, dog.w + 48, dog.h + 48);
}

// A soft light behind Henry and the moles, whose dark coats would sink into the dimmed casino.
function drawCasinoGlow(figure) {
  ctx.save();
  ctx.globalAlpha = 0.45;
  drawDarkDogGlow(figure);
  ctx.restore();
}

function drawDarknessOverlay(level) {
  if (!isLevelDark(level, Date.now())) return;
  const lights = level.lightSwitches || [];
  const onCount = lights.filter((light) => light.on).length;

  ctx.save();
  ctx.fillStyle = `rgba(2, 4, 10, ${0.8 - onCount * 0.16})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "destination-out";

  const dogX = state.dog.x + state.dog.w / 2 - state.cameraX;
  const dogY = state.dog.y + state.dog.h / 2;
  const dogRadius = 100 + onCount * 34;
  const dogGlow = ctx.createRadialGradient(dogX, dogY, 24, dogX, dogY, dogRadius);
  dogGlow.addColorStop(0, "rgba(255,255,255,1)");
  dogGlow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = dogGlow;
  ctx.beginPath();
  ctx.arc(dogX, dogY, dogRadius, 0, Math.PI * 2);
  ctx.fill();

  for (const light of lights) {
    const x = light.x + light.w / 2 - state.cameraX;
    const y = light.y + light.h / 2;
    const radius = light.on ? 120 : DARK_SWITCH_BEACON_RADIUS + Math.sin(Date.now() * 0.008) * 6;
    if (x + radius < 0 || x - radius > canvas.width) continue;
    const innerRadius = light.on ? 12 : 6;
    const centerAlpha = light.on ? 0.95 : 0.58;
    const edgeAlpha = light.on ? 0 : 0.06;
    const glow = ctx.createRadialGradient(x, y, innerRadius, x, y, radius);
    glow.addColorStop(0, `rgba(255,255,255,${centerAlpha})`);
    glow.addColorStop(1, `rgba(255,255,255,${edgeAlpha})`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ---- Villains: smooth cartoon style matching Henry ----
const VILLAIN_OUTLINE = "#140c08";

// Fit a local art box (artW x artH, feet at artH) into an entity's box, facing its direction.
function villainFrame(ent, artW, artH, dir, fn) {
  const s = Math.min(ent.w / artW, ent.h / artH);
  ctx.save();
  ctx.translate(ent.x + ent.w / 2, ent.y + ent.h);
  if (ent.dying) {
    ctx.translate(0, -artH * s * 0.5);
    ctx.rotate(Math.PI);
    ctx.translate(0, artH * s * 0.5);
  }
  ctx.scale(s * (dir < 0 ? -1 : 1), s);
  ctx.translate(-artW / 2, -artH);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 1.6;
  fn();
  ctx.restore();
}

function villainShape(pathFn, fill) {
  ctx.beginPath();
  pathFn();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
}

function villainEye(x, y, r, dying, browTilt = 0.5) {
  if (dying) {
    ctx.save();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - r, y - r);
    ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r);
    ctx.lineTo(x - r, y + r);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#fff8ec";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a0f0a";
  ctx.beginPath();
  ctx.ellipse(x + r * 0.3, y + r * 0.15, r * 0.6, r * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(x + r * 0.5, y - r * 0.2, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
  if (browTilt) {
    // Angry brow slanting down toward the snout.
    ctx.save();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r * 1.1, y - r * 1.4 - browTilt * r);
    ctx.lineTo(x + r * 1.2, y - r * 0.9 + browTilt * r * 0.3);
    ctx.stroke();
    ctx.restore();
  }
}

// Corgi drawn facing right in a 64 x 40 box (feet at y 40).
function drawCorgiFigure(opts) {
  const {
    fur = "#e0863a",
    furDark = "#b9622a",
    moving = true,
    phase = 0,
    dying = false,
    giant = false,
    hat = null, // "captain" | "crown"
    snarl = false,
    glow = 0,
  } = opts;
  const cream = "#fff3df";
  const swing = moving && !dying ? Math.sin(phase) * 0.5 : 0;

  const leg = (hx, hy, a, far) => {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(a);
    villainShape(() => {
      ctx.moveTo(-3.6, -3);
      ctx.lineTo(-3.4, 7);
      ctx.quadraticCurveTo(-3.4, 10.5, 0, 10.5);
      ctx.quadraticCurveTo(3.6, 10.5, 3.6, 7);
      ctx.lineTo(3.8, -3);
    }, far ? furDark : fur);
    ctx.fillStyle = far ? "#e8d8c0" : cream;
    ctx.beginPath();
    ctx.ellipse(1, 8.8, 4.4, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  if (glow > 0) {
    const g = ctx.createRadialGradient(32, 22, 4, 32, 22, 40);
    g.addColorStop(0, `rgba(255, 80, 40, ${0.45 * glow})`);
    g.addColorStop(1, "rgba(255, 80, 40, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(32, 22, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far legs
  leg(14, 28, -swing * 0.8, true);
  leg(44, 28, swing * 0.8, true);

  // Fluffy rump puff (corgi "tail")
  villainShape(() => {
    ctx.arc(7, 17, 6, 0, Math.PI * 2);
  }, fur);
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.arc(5.5, 19, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Body: chunky loaf
  villainShape(() => {
    ctx.moveTo(12, 13);
    ctx.bezierCurveTo(24, 10, 38, 10, 48, 12);
    ctx.bezierCurveTo(57, 14, 57, 29, 49, 31);
    ctx.bezierCurveTo(36, 33.5, 22, 33.5, 12, 31);
    ctx.bezierCurveTo(4, 29, 4, 15, 12, 13);
    ctx.closePath();
  }, fur);
  // Cream belly & chest
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(48, 15);
  ctx.bezierCurveTo(56, 17, 55, 29, 48, 31);
  ctx.bezierCurveTo(36, 33, 24, 33, 16, 31);
  ctx.quadraticCurveTo(30, 27, 42, 26);
  ctx.quadraticCurveTo(46, 22, 48, 15);
  ctx.fill();
  // Back sheen
  ctx.save();
  ctx.strokeStyle = "rgba(255, 210, 150, 0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 14.5);
  ctx.quadraticCurveTo(30, 12, 44, 14);
  ctx.stroke();
  ctx.restore();

  if (giant) {
    // Spiked collar for the big bruisers.
    ctx.fillStyle = "#2a2a35";
    ctx.beginPath();
    ctx.ellipse(48, 17, 3, 7.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d9dde6";
    for (const sy of [11.5, 16.5, 21.5]) {
      ctx.beginPath();
      ctx.moveTo(48.5, sy);
      ctx.lineTo(45, sy + 1.5);
      ctx.lineTo(48.5, sy + 3);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Near legs
  leg(18, 29, swing, false);
  leg(47, 29, -swing, false);

  // Head
  const hx = 52;
  const hy = 11;
  // Big pointy ears
  const ear = (ex, tilt, far) => {
    ctx.save();
    ctx.translate(ex, hy - 4);
    ctx.rotate(tilt);
    villainShape(() => {
      ctx.moveTo(-4.5, 2);
      ctx.quadraticCurveTo(-4, -9, 0, -13);
      ctx.quadraticCurveTo(4, -9, 4.5, 2);
      ctx.closePath();
    }, far ? furDark : fur);
    ctx.fillStyle = "#f3a7a0";
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.quadraticCurveTo(-1.8, -6, 0, -9);
    ctx.quadraticCurveTo(1.8, -6, 2, 0);
    ctx.fill();
    ctx.restore();
  };
  ear(hx - 5, -0.35, true);
  villainShape(() => {
    ctx.ellipse(hx, hy, 10, 9, 0, 0, Math.PI * 2);
  }, fur);
  ear(hx + 2, 0.15, false);
  // Snout
  villainShape(() => {
    ctx.moveTo(hx + 3, hy - 1);
    ctx.bezierCurveTo(hx + 10, hy - 1, hx + 15, hy + 1, hx + 15.5, hy + 4);
    ctx.bezierCurveTo(hx + 15.5, hy + 7.5, hx + 10, hy + 9, hx + 3, hy + 8);
  }, cream);
  // White blaze up the face
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(hx + 1, hy + 8);
  ctx.quadraticCurveTo(hx - 1, hy, hx + 2, hy - 8);
  ctx.quadraticCurveTo(hx + 5, hy - 1, hx + 6, hy + 2);
  ctx.fill();
  // Nose
  ctx.fillStyle = "#120a07";
  ctx.beginPath();
  ctx.ellipse(hx + 15.2, hy + 2.6, 2.2, 1.8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Mouth
  ctx.lineWidth = 1.2;
  if (snarl && !dying) {
    ctx.fillStyle = "#5b1414";
    ctx.beginPath();
    ctx.moveTo(hx + 14, hy + 6.5);
    ctx.quadraticCurveTo(hx + 9, hy + 11, hx + 5, hy + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(hx + 12.5, hy + 6.8);
    ctx.lineTo(hx + 11.8, hy + 9);
    ctx.lineTo(hx + 11, hy + 7);
    ctx.moveTo(hx + 8, hy + 7);
    ctx.lineTo(hx + 7.4, hy + 9);
    ctx.lineTo(hx + 6.6, hy + 7);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(hx + 14, hy + 6.4);
    ctx.quadraticCurveTo(hx + 10, hy + 5.4, hx + 7, hy + 7.5);
    ctx.stroke();
  }
  ctx.lineWidth = 1.6;
  villainEye(hx + 4, hy - 1.5, 2.4, dying, 0.6);

  if (hat === "captain") {
    ctx.save();
    ctx.translate(hx - 1, hy - 8);
    ctx.rotate(-0.12);
    villainShape(() => {
      ctx.moveTo(-9, 0);
      ctx.quadraticCurveTo(-8, -8, 0, -9);
      ctx.quadraticCurveTo(8, -8, 9, 0);
      ctx.closePath();
    }, "#f4f4f0");
    villainShape(() => {
      ctx.rect(-9, -2.5, 18, 3.5);
    }, "#1d2b55");
    villainShape(() => {
      ctx.moveTo(4, 1);
      ctx.quadraticCurveTo(12, 1, 14, 3);
      ctx.quadraticCurveTo(8, 3.5, 4, 2.5);
    }, "#111");
    ctx.fillStyle = "#ffd34d";
    ctx.beginPath();
    ctx.arc(0, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (hat === "crown") {
    ctx.save();
    ctx.translate(hx - 1, hy - 9);
    ctx.rotate(-0.12);
    villainShape(() => {
      ctx.moveTo(-8, 1);
      ctx.lineTo(-9, -8);
      ctx.lineTo(-4.5, -3.5);
      ctx.lineTo(0, -10);
      ctx.lineTo(4.5, -3.5);
      ctx.lineTo(9, -8);
      ctx.lineTo(8, 1);
      ctx.closePath();
    }, "#ffcf3f");
    ctx.fillStyle = "#e0365a";
    ctx.beginPath();
    ctx.arc(0, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4ec3ff";
    ctx.beginPath();
    ctx.arc(-5, -1.5, 1.3, 0, Math.PI * 2);
    ctx.arc(5, -1.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Mole drawn facing right in a 44 x 30 box.
function drawMoleFigure(phase, dying) {
  const velvet = dying ? "#3d2e28" : "#4a3830";
  const pink = "#f2a0a6";
  const scurry = dying ? 0 : Math.sin(phase) * 1.5;
  // Claws
  const claw = (cx, cy, far) => {
    villainShape(() => {
      ctx.ellipse(cx, cy, 5, 3.4, 0.2, 0, Math.PI * 2);
    }, far ? "#d88a91" : pink);
    ctx.save();
    ctx.strokeStyle = "#fff4f0";
    ctx.lineWidth = 1.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + 3.5, cy + i * 1.6);
      ctx.lineTo(cx + 6.5, cy + i * 2.1 + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  };
  claw(30 + scurry, 27, true);
  claw(12 - scurry, 27, true);
  // Body
  villainShape(() => {
    ctx.moveTo(6, 26);
    ctx.bezierCurveTo(1, 14, 12, 5, 24, 6);
    ctx.bezierCurveTo(35, 7, 41, 15, 39, 24);
    ctx.quadraticCurveTo(38, 29, 30, 29);
    ctx.lineTo(12, 29);
    ctx.quadraticCurveTo(7, 29, 6, 26);
    ctx.closePath();
  }, velvet);
  ctx.save();
  ctx.strokeStyle = "rgba(160, 130, 115, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 14);
  ctx.quadraticCurveTo(20, 7, 30, 10);
  ctx.stroke();
  ctx.restore();
  // Tan belly
  ctx.fillStyle = "#7a5c4c";
  ctx.beginPath();
  ctx.ellipse(22, 25, 12, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Snout and big pink nose
  villainShape(() => {
    ctx.moveTo(34, 12);
    ctx.quadraticCurveTo(42, 13, 43, 17);
    ctx.quadraticCurveTo(42, 21, 36, 21);
  }, velvet);
  villainShape(() => {
    ctx.ellipse(43, 16.5, 3, 3.2, 0, 0, Math.PI * 2);
  }, pink);
  // Whiskers
  ctx.save();
  ctx.strokeStyle = "rgba(240, 225, 215, 0.8)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(39, 18);
  ctx.lineTo(45, 21);
  ctx.moveTo(39, 19);
  ctx.lineTo(44, 23);
  ctx.moveTo(39, 15);
  ctx.lineTo(45, 12.5);
  ctx.stroke();
  ctx.restore();
  // Squinty little eye with a grumpy brow
  if (dying) {
    villainEye(32, 12, 1.6, true, 0);
  } else {
    ctx.fillStyle = "#0e0806";
    ctx.beginPath();
    ctx.ellipse(32.5, 12.5, 1.5, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(29.5, 9.5);
    ctx.lineTo(35, 11);
    ctx.stroke();
  }
  // Front claws (near)
  claw(34 - scurry, 27.5, false);
  claw(16 + scurry, 27.5, false);
}

// Mouse drawn facing right in a 36 x 24 box.
function drawMouseFigure(phase, dying) {
  const grey = dying ? "#5a5a5e" : "#8b8c94";
  const pink = "#f3a6b4";
  const scurry = dying ? 0 : Math.sin(phase * 1.4) * 1.4;
  // Curly tail
  ctx.save();
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, 18);
  ctx.bezierCurveTo(-2, 16, -2, 6, 2, 7 + scurry);
  ctx.stroke();
  ctx.strokeStyle = pink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  // Feet
  for (const fx of [10 - scurry, 24 + scurry]) {
    villainShape(() => ctx.ellipse(fx, 22.5, 3.2, 1.6, 0, 0, Math.PI * 2), pink);
  }
  // Body: teardrop
  villainShape(() => {
    ctx.moveTo(5, 18);
    ctx.bezierCurveTo(4, 8, 14, 5, 22, 7);
    ctx.bezierCurveTo(30, 9, 34, 14, 35, 17);
    ctx.quadraticCurveTo(33, 22, 24, 22);
    ctx.lineTo(10, 22);
    ctx.quadraticCurveTo(5, 22, 5, 18);
    ctx.closePath();
  }, grey);
  ctx.fillStyle = "#d6d2d4";
  ctx.beginPath();
  ctx.ellipse(21, 19.5, 9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Big round ear
  villainShape(() => ctx.ellipse(22, 5.5, 5.5, 5.8, -0.2, 0, Math.PI * 2), grey);
  ctx.fillStyle = pink;
  ctx.beginPath();
  ctx.ellipse(22.3, 6, 3.4, 3.8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Nose
  villainShape(() => ctx.arc(35, 16, 1.8, 0, Math.PI * 2), pink);
  // Whiskers
  ctx.save();
  ctx.strokeStyle = "rgba(30, 30, 35, 0.7)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(32, 16);
  ctx.lineTo(38, 13.5);
  ctx.moveTo(32, 17);
  ctx.lineTo(38.5, 17.5);
  ctx.moveTo(32, 18);
  ctx.lineTo(37.5, 20.5);
  ctx.stroke();
  ctx.restore();
  villainEye(28, 12, 2, dying, 0.5);
}

function drawSealFigure(phase, dying) {
  const body = dying ? "#5a7080" : "#7f9bb0";
  const belly = dying ? "#8a9ca8" : "#b8ccd8";
  const dark = "#14202b";
  const flap = dying ? 0 : Math.sin(phase * 0.8) * 0.3;
  // Tail
  ctx.save();
  ctx.translate(6, 30);
  ctx.rotate(0.3 + flap);
  villainShape(() => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-10, -4, -14, 2);
    ctx.quadraticCurveTo(-12, 8, -6, 6);
    ctx.quadraticCurveTo(-2, 4, 0, 0);
  }, body);
  ctx.restore();
  // Body: rounded torpedo shape
  villainShape(() => {
    ctx.moveTo(8, 34);
    ctx.bezierCurveTo(2, 22, 6, 8, 20, 4);
    ctx.bezierCurveTo(32, 1, 44, 4, 46, 14);
    ctx.bezierCurveTo(48, 22, 46, 32, 38, 36);
    ctx.quadraticCurveTo(24, 40, 8, 34);
  }, body);
  // Belly
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(26, 30, 14, 5, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Front flipper
  ctx.save();
  ctx.translate(36, 28);
  ctx.rotate(-0.2 + flap);
  villainShape(() => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -2, 12, 4);
    ctx.quadraticCurveTo(10, 10, 4, 8);
    ctx.quadraticCurveTo(-2, 6, 0, 0);
  }, body);
  ctx.restore();
  // Head
  villainShape(() => {
    ctx.arc(42, 10, 10, 0, Math.PI * 2);
  }, body);
  // Snout
  villainShape(() => {
    ctx.ellipse(50, 12, 5, 3.5, 0, 0, Math.PI * 2);
  }, belly);
  // Nose
  villainShape(() => {
    ctx.arc(54, 11, 2, 0, Math.PI * 2);
  }, dark);
  // Eye
  villainEye(44, 7, 2.2, dying, 0.4);
  // Whiskers
  ctx.save();
  ctx.strokeStyle = "rgba(200, 220, 230, 0.7)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(50, 13); ctx.lineTo(58, 11);
  ctx.moveTo(50, 14); ctx.lineTo(57, 16);
  ctx.moveTo(50, 10); ctx.lineTo(57, 7);
  ctx.stroke();
  ctx.restore();
  // Ball on nose (only when alive)
  if (!dying) {
    const ballBob = Math.sin(phase * 0.6 + 1.2) * 1.5;
    ctx.fillStyle = "#ff5c6e";
    ctx.beginPath();
    ctx.arc(54, -2 + ballBob, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d63b4f";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

function drawEnemy(e) {
  const isDying = e.dying;
  const phase = Date.now() * 0.02 + e.x * 0.05;

  if (e.kind === "seal") {
    villainFrame(e, 58, 40, e.dir, () => drawSealFigure(phase, isDying));
    return;
  }

  if (YARD_FIGURES[e.kind]) {
    const figure = YARD_FIGURES[e.kind];
    // An opossum playing dead lies on its back, just like a beaten one.
    villainFrame(e.faint ? { ...e, dying: true } : e, figure.w, figure.h, e.dir, () => figure.draw(phase, isDying, e));
    return;
  }

  if (e.kind === "mole") {
    villainFrame(e, 46, 30, e.dir, () => drawMoleFigure(phase, isDying));
    return;
  }

  if (e.kind === "mouse") {
    villainFrame(e, 38, 24, e.dir, () => drawMouseFigure(phase, isDying));
    return;
  }

  if (e.kind === "vacuum") {
    villainFrame(e, 60, 24, e.dir, () => drawVacuumFigure(phase, isDying));
    return;
  }

  if (e.kind === "duck") {
    villainFrame(e, 42, 38, e.dir, () => drawDuckFigure(phase, isDying));
    return;
  }

  villainFrame(e, 64, 40, e.dir, () =>
    drawCorgiFigure({
      fur: isDying ? "#a7683a" : e.giant ? "#cf6b2c" : "#e0863a",
      furDark: e.giant ? "#9e4c1f" : "#b9622a",
      phase,
      dying: isDying,
      giant: e.giant,
      snarl: e.giant,
    })
  );
}

function drawBoss(boss) {
  if (!boss || boss.dead) return;
  const isDying = boss.dying;
  const now = Date.now();
  const telegraphing = now < boss.telegraphUntil;
  const pulse = 0.5 + Math.sin(now * 0.03) * 0.5;

  if (telegraphing) {
    ctx.save();
    if (boss.telegraphType === "dash") {
      ctx.strokeStyle = `rgba(255, 105, 105, ${0.35 + pulse * 0.45})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(boss.x + boss.w / 2, boss.y + boss.h / 2, boss.w / 2 + 14, boss.h / 2 + 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = `rgba(120, 255, 255, ${0.4 + pulse * 0.4})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(boss.x + boss.w / 2, boss.y + boss.h / 2, 42 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  const overlord = boss.name === "Corgi Overlord";
  const dashing = now < (boss.dashUntil || 0);
  villainFrame(boss, 64, 40, boss.dir, () => {
    drawCorgiFigure({
      fur: isDying ? "#8a5a3a" : boss.phase2 ? "#d0602a" : "#dc8a3e",
      furDark: boss.phase2 ? "#9b4119" : "#b3672d",
      phase: now * (dashing ? 0.04 : 0.02),
      dying: isDying,
      giant: overlord,
      hat: overlord ? "crown" : "captain",
      snarl: boss.phase2 || telegraphing || dashing,
      glow: boss.phase2 && !isDying ? 0.6 + pulse * 0.4 : 0,
    });
    if (overlord && !isDying) {
      // Royal cape flowing behind the Overlord.
      const flutter = Math.sin(now * 0.015) * 3;
      villainShape(() => {
        ctx.moveTo(46, 11);
        ctx.quadraticCurveTo(30, 4 - flutter, 6 - flutter, 8);
        ctx.quadraticCurveTo(0 - flutter, 16, 4 - flutter * 0.6, 24);
        ctx.quadraticCurveTo(14, 18, 24, 21);
        ctx.quadraticCurveTo(36, 17, 46, 17);
        ctx.closePath();
      }, "#7b1f3d");
      ctx.fillStyle = "#f6f1e8";
      ctx.beginPath();
      ctx.ellipse(46, 15.5, 2.6, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawBarkWave(wave) {

  const age = Date.now() - wave.bornAt;
  const alpha = 1 - age / BARK_WAVE_LIFETIME_MS;
  ctx.strokeStyle = `rgba(159, 246, 255, ${Math.max(alpha, 0)})`;
  ctx.lineWidth = wave.mode === "short" ? 3 : 4;

  if (wave.mode === "up") {
    const originX = wave.x + wave.w / 2;
    const originY = wave.y + wave.h;
    for (let i = 0; i < 3; i++) {
      const arcRadius = 12 + i * 13 + age * 0.08;
      ctx.beginPath();
      ctx.arc(originX, originY, arcRadius, Math.PI + 0.4, Math.PI * 2 - 0.4);
      ctx.stroke();
    }
  } else {
    const centerY = wave.y + wave.h / 2;
    const originX = wave.dir > 0 ? wave.x : wave.x + wave.w;
    const spread = wave.mode === "short" ? 0.4 : 0.6;
    for (let i = 0; i < (wave.mode === "short" ? 2 : 3); i++) {
      const arcRadius = 10 + i * (wave.mode === "short" ? 10 : 14) + age * 0.08;
      const start = wave.dir > 0 ? -spread : Math.PI - spread;
      const end = wave.dir > 0 ? spread : Math.PI + spread;
      ctx.beginPath();
      ctx.arc(originX, centerY, arcRadius, start, end);
      ctx.stroke();
    }
  }
}

// Super bark: sound waves sweeping out from Henry to both sides of the screen.
function drawSuperBarkWaves(cx, cy, progress) {
  const reach = progress * canvas.width;
  ctx.save();
  ctx.strokeStyle = `rgba(159, 246, 255, ${1 - progress})`;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const r = reach - i * 34;
    if (r < 30) break;
    for (const facing of [0, Math.PI]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, facing - 0.5, facing + 0.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBossProjectile(p) {
  // Glowing bark blast with sound rings pointing the way it travels.
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const ang = Math.atan2(p.vy || 0, p.vx || 1);
  const t = Date.now() * 0.02;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
  g.addColorStop(0, "#fff6d8");
  g.addColorStop(0.5, "#ffb04d");
  g.addColorStop(1, "rgba(255, 90, 50, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ff6a3d";
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const r = 6 + i * 4 + (t % 4);
    ctx.globalAlpha = 0.9 - i * 0.25;
    ctx.lineWidth = 2.4 - i * 0.5;
    ctx.beginPath();
    ctx.arc(-4, 0, r, -0.8, 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSleepwearPatch(x, y, w, h, stripeDirection = "vertical") {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = "#172947";
  ctx.fillRect(x, y, w, h);
  if (stripeDirection === "horizontal") {
    for (let stripeY = y + 2; stripeY < y + h; stripeY += 6) {
      ctx.fillStyle = Math.floor((stripeY - y) / 6) % 2 === 0 ? "#f3f4ed" : "#77a8e7";
      ctx.fillRect(x, stripeY, w, 2.5);
    }
  } else {
    for (let stripeX = x + 3; stripeX < x + w; stripeX += 8) {
      ctx.fillStyle = Math.floor((stripeX - x) / 8) % 2 === 0 ? "#f3f4ed" : "#77a8e7";
      ctx.fillRect(stripeX, y, 2.5, h);
    }
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(220, 232, 255, 0.82)";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

function drawNightCap(headX, headTopY, facing) {
  const capY = headTopY + 2;
  ctx.save();
  ctx.translate(headX + 10, 0);
  ctx.scale(facing, 1);
  ctx.beginPath();
  ctx.moveTo(-10, capY + 5);
  ctx.lineTo(-9, capY - 3);
  ctx.lineTo(-4, capY - 10);
  ctx.lineTo(1, capY - 13);
  ctx.lineTo(8, capY - 7);
  ctx.lineTo(10, capY + 5);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#1a3158";
  ctx.fillRect(-12, capY - 15, 25, 22);
  ctx.strokeStyle = "#f4f5ee";
  ctx.lineWidth = 2.4;
  for (let stripeX = -14; stripeX < 14; stripeX += 7) {
    ctx.beginPath();
    ctx.moveTo(stripeX, capY + 7);
    ctx.lineTo(stripeX + 18, capY - 17);
    ctx.stroke();
  }
  ctx.strokeStyle = "#78abe8";
  ctx.lineWidth = 1.4;
  for (let stripeX = -11; stripeX < 14; stripeX += 7) {
    ctx.beginPath();
    ctx.moveTo(stripeX, capY + 7);
    ctx.lineTo(stripeX + 18, capY - 17);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#f5f4ed";
  ctx.fillRect(-11, capY + 3, 22, 4);
  ctx.beginPath();
  ctx.arc(-12, capY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- Henry: smooth cartoon long-haired black-and-tan dachshund ----
// Drawn in a local frame facing right: hitbox spans x 0..74, feet rest at y 36.
const HENRY_FUR = "#211a17";
const HENRY_FUR_HI = "#3b2f2a";
const HENRY_OUTLINE = "#0c0908";
const HENRY_TAN = "#b8763a";
const HENRY_TAN_HI = "#d89a55";

function henryFill(pathFn, color, pajamas, stripeDirection = "horizontal") {
  ctx.beginPath();
  pathFn();
  if (pajamas) {
    ctx.save();
    ctx.clip();
    drawSleepwearPatch(-30, -20, 140, 70, stripeDirection);
    ctx.restore();
    ctx.beginPath();
    pathFn();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.stroke();
}

function henryLeg(hipX, hipY, angle, far, pajamas) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);
  const legPath = () => {
    ctx.moveTo(-3.8, -3);
    ctx.lineTo(-3.4, 8);
    ctx.quadraticCurveTo(-3.4, 11.5, 0, 11.5);
    ctx.quadraticCurveTo(3.6, 11.5, 3.6, 8);
    ctx.lineTo(3.8, -3);
  };
  ctx.beginPath();
  legPath();
  ctx.closePath();
  if (pajamas) {
    ctx.save();
    ctx.clip();
    drawSleepwearPatch(-6, -4, 12, 18, "vertical");
    ctx.restore();
  } else {
    ctx.fillStyle = far ? "#140f0d" : HENRY_FUR;
    ctx.fill();
  }
  // Outline sides and bottom only so the leg blends into the body.
  ctx.beginPath();
  legPath();
  ctx.stroke();
  // Tan paw, slightly stretched forward like a cartoon foot.
  ctx.fillStyle = far ? "#8c5a2c" : HENRY_TAN;
  ctx.beginPath();
  ctx.ellipse(1.2, 9.6, 4.6, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHenryFigure(opts) {
  const {
    pose = "stand", // stand | upright | dead
    runPhase = 0,
    moving = false,
    dig = false,
    airborne = false,
    vy = 0,
    wag = 0,
    pajamas = false,
    cape = false,
    helmet = false,
    barkFlash = false,
    sneezing = false,
    wet = false,
    rub = null, // face down on the carpet: the phase of the rubbing
    now = Date.now(),
  } = opts;
  const upright = pose === "upright";
  const dead = pose === "dead";

  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 1.6;

  // Leg angles: running gallop, tucked in air, or still.
  const swing = moving && !airborne ? Math.sin(runPhase) * 0.55 : 0;
  const frontAir = airborne ? -0.55 : 0;
  const backAir = airborne ? 0.6 : 0;
  const legs = {
    farBack: backAir - swing * 0.8,
    nearBack: backAir + swing,
    farFront: frontAir + swing * 0.8,
    nearFront: frontAir - swing,
  };
  if (dig) {
    // Hind legs braced, front paws scooping in turn from ahead of him to under his belly.
    legs.farBack = 0.12;
    legs.nearBack = 0.3;
    legs.farFront = -1.05 - Math.sin(runPhase) * 0.95;
    legs.nearFront = -1.05 + Math.sin(runPhase) * 0.95;
  }
  if (rub !== null) {
    legs.farBack = -0.5;
    legs.nearBack = -0.25 + Math.sin(rub) * 0.12;
    legs.farFront = -1.5;
    legs.nearFront = -1.25 + Math.sin(rub) * 0.25;
  }
  const hindLeg = (hipX, hipY, angle, far) => {
    ctx.save();
    if (rub !== null) {
      // Rump in the air, so the hind legs stretch to reach the floor.
      ctx.translate(hipX, hipY);
      ctx.scale(1.1, 1.75);
      ctx.translate(-hipX, -hipY);
    }
    henryLeg(hipX, hipY, angle, far, pajamas);
    ctx.restore();
  };
  const frontLeg = (hipX, hipY, angle, far) => {
    ctx.save();
    if (dig) {
      // Reach further so the paws show in front of his chest.
      ctx.translate(hipX, hipY);
      ctx.scale(1.4, 1.4);
      ctx.translate(-hipX, -hipY);
    }
    henryLeg(hipX, hipY, angle, far, pajamas);
    ctx.restore();
  };
  const bob = moving && !airborne ? Math.abs(Math.sin(runPhase)) * -1.2 : 0;

  ctx.save();
  if (upright) {
    // Hind legs planted, body reared up on its haunches.
    henryLeg(10, 24, -0.15, true, pajamas);
    henryLeg(16, 24, 0.1, false, pajamas);
    ctx.translate(12, 26);
    ctx.rotate(-1.0);
    ctx.translate(-12, -26);
  }
  ctx.translate(0, bob);
  if (rub !== null) {
    ctx.translate(54, 38);
    ctx.rotate(0.34);
    ctx.translate(-54, -34);
  }

  // ---- Tail: feathered plume ----
  ctx.save();
  ctx.translate(5, 12);
  ctx.rotate(-0.15 + wag * 0.6 + (airborne ? 0.25 : 0) - (wet ? 0.95 : 0));
  henryFill(() => {
    ctx.moveTo(2, -3);
    ctx.bezierCurveTo(-5, -4, -11, -8, -15, -15);
    ctx.bezierCurveTo(-18, -11, -17, -7, -15, -5);
    ctx.bezierCurveTo(-17, -3, -15, 0, -12, -0.5);
    ctx.bezierCurveTo(-12, 2.5, -8, 3.5, -6, 2);
    ctx.bezierCurveTo(-5, 5, -1, 5.5, 2, 4);
    ctx.closePath();
  }, HENRY_FUR, pajamas);
  ctx.restore();

  // ---- Far legs ----
  if (!upright && !dead) {
    hindLeg(14, 23, legs.farBack, true);
    frontLeg(49, 23, legs.farFront, true);
  } else if (dead || upright) {
    henryLeg(49, 23, upright ? -1.2 : 0, true, pajamas);
  }

  // ---- Body with long-haired belly fringe ----
  henryFill(() => {
    ctx.moveTo(10, 10);
    ctx.bezierCurveTo(22, 7, 40, 8, 52, 8.5);
    ctx.bezierCurveTo(61, 9, 63, 22, 55, 26);
    // feathered fringe along the belly, back to front -> rear
    ctx.quadraticCurveTo(53, 31, 49, 28.5);
    ctx.quadraticCurveTo(46, 32, 42, 29);
    ctx.quadraticCurveTo(38, 32.5, 34, 29);
    ctx.quadraticCurveTo(30, 32.5, 26, 29);
    ctx.quadraticCurveTo(22, 32, 18, 28.5);
    ctx.quadraticCurveTo(14, 31, 10, 27);
    ctx.bezierCurveTo(2, 26, 1, 12, 10, 10);
    ctx.closePath();
  }, HENRY_FUR, pajamas);

  if (!pajamas) {
    // Soft sheen along the back.
    ctx.strokeStyle = HENRY_FUR_HI;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.quadraticCurveTo(32, 9.5, 48, 11);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(20, 16);
    ctx.quadraticCurveTo(24, 18, 22, 22);
    ctx.moveTo(30, 16);
    ctx.quadraticCurveTo(34, 18, 32, 22);
    ctx.stroke();
    ctx.strokeStyle = HENRY_OUTLINE;
    ctx.lineWidth = 1.6;

    // Tan chest blaze.
    ctx.fillStyle = HENRY_TAN;
    ctx.beginPath();
    ctx.moveTo(52, 13);
    ctx.bezierCurveTo(60, 13, 60, 23, 54, 26);
    ctx.quadraticCurveTo(51, 23, 50, 19);
    ctx.quadraticCurveTo(49, 15, 52, 13);
    ctx.fill();
    // Tan spot under the tail.
    ctx.beginPath();
    ctx.ellipse(6.5, 19, 2.4, 3.6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- Near legs ----
  if (!upright && !dead) {
    hindLeg(18, 24, legs.nearBack, false);
    frontLeg(52, 24, legs.nearFront, false);
  } else {
    henryLeg(53, 23, upright ? -1.5 : 0.1, false, pajamas);
    if (dead) {
      henryLeg(14, 23, 0, true, pajamas);
      henryLeg(18, 24, 0.1, false, pajamas);
    }
  }

  // ---- Cape (attached at collar, trails behind) ----
  if (cape) {
    const flutter = Math.sin(now * 0.02) * 5;
    const cx = 52;
    const cy = 10;
    ctx.fillStyle = "rgba(140, 95, 255, 0.92)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx - 10, cy - 14 - flutter * 0.3, cx - 22 - flutter, cy - 14);
    ctx.quadraticCurveTo(cx - 30 - flutter * 1.2, cy - 6, cx - 34 - flutter * 1.4, cy + 1);
    ctx.quadraticCurveTo(cx - 20, cy + 4, cx - 8, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(210, 190, 255, 0.75)";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx - 8, cy - 9, cx - 16 - flutter * 0.6, cy - 9);
    ctx.quadraticCurveTo(cx - 12, cy - 2, cx, cy);
    ctx.fill();
    ctx.fillStyle = "#b58bff";
    ctx.beginPath();
    ctx.arc(cx, cy + 1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (wet) {
    // Soaked coat: clumped, shiny strands
    ctx.strokeStyle = "rgba(150, 205, 240, 0.6)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (const [x, y, long] of [[12, 14, 7], [18, 19, 8], [24, 13, 5], [29, 18, 9], [36, 14, 6], [41, 20, 7], [47, 13, 6]]) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - 1, y + long * 0.6, x - 4, y + long);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(214, 240, 255, 0.9)";
    ctx.beginPath();
    ctx.moveTo(15, 11.5);
    ctx.quadraticCurveTo(24, 9.6, 33, 10);
    ctx.stroke();
    ctx.strokeStyle = HENRY_OUTLINE;
    ctx.lineWidth = 1.6;
  }

  // ---- Head ----
  ctx.save();
  if (wet || rub !== null) {
    ctx.translate(56, 12);
    ctx.rotate(wet ? 0.3 : 0.3 + Math.sin(rub) * 0.3);
    if (rub !== null) ctx.scale(1, 0.86 + Math.cos(rub) * 0.14); // the cheek squashes as it turns
    ctx.translate(-56, -12);
  }
  // Skull
  henryFill(() => {
    ctx.ellipse(63, 7, 10.5, 9, 0, 0, Math.PI * 2);
  }, HENRY_FUR, false);
  // Long tapered muzzle
  ctx.fillStyle = HENRY_FUR;
  ctx.beginPath();
  ctx.moveTo(64, 1.5);
  ctx.bezierCurveTo(72, 2, 80, 5, 83, 8.5);
  ctx.bezierCurveTo(85, 11, 83, 14.5, 79, 14.8);
  ctx.bezierCurveTo(74, 15.5, 68, 16, 62, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Re-cover the seam between skull and muzzle
  ctx.beginPath();
  ctx.ellipse(64, 8, 8.5, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tan muzzle & cheek
  ctx.fillStyle = HENRY_TAN;
  ctx.beginPath();
  ctx.moveTo(66, 11);
  ctx.bezierCurveTo(72, 9.5, 79, 10, 82.5, 12.5);
  ctx.bezierCurveTo(81, 14.6, 78, 15, 74, 15.4);
  ctx.bezierCurveTo(70, 15.8, 66, 15, 64, 13.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HENRY_TAN_HI;
  ctx.beginPath();
  ctx.ellipse(73, 12.3, 4, 1.4, -0.05, 0, Math.PI * 2);
  ctx.fill();
  // Tan eyebrow
  ctx.fillStyle = HENRY_TAN_HI;
  ctx.beginPath();
  ctx.ellipse(68.5, 1.6, 2.4, 1.4, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  if (dead) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(66.5, 3.5);
    ctx.lineTo(71.5, 8.5);
    ctx.moveTo(71.5, 3.5);
    ctx.lineTo(66.5, 8.5);
    ctx.stroke();
    ctx.strokeStyle = HENRY_OUTLINE;
    ctx.lineWidth = 1.6;
  } else if (sneezing || rub !== null) {
    ctx.strokeStyle = "#fdf6e8";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(66.5, 5);
    ctx.quadraticCurveTo(69, 7.5, 71.5, 5);
    ctx.stroke();
    ctx.strokeStyle = HENRY_OUTLINE;
  } else {
    ctx.fillStyle = "#fdf6e8";
    ctx.beginPath();
    ctx.ellipse(69, 6, 3.1, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#120c09";
    ctx.beginPath();
    ctx.ellipse(70, 6.4, 2.1, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(70.8, 5.3, 0.9, 0, Math.PI * 2);
    ctx.fill();
    if (wet) {
      // Unimpressed: a heavy eyelid
      ctx.fillStyle = HENRY_FUR_HI;
      ctx.beginPath();
      ctx.ellipse(69, 5.6, 3.5, 3.8, 0.15, Math.PI, 0);
      ctx.fill();
    }
  }

  // Nose
  ctx.fillStyle = "#070505";
  ctx.beginPath();
  ctx.ellipse(83, 9.6, 2.9, 2.4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.ellipse(82.6, 8.6, 1, 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth: open while barking, small smile otherwise
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 1.2;
  if (barkFlash) {
    ctx.fillStyle = "#5a1d1d";
    ctx.beginPath();
    ctx.moveTo(81, 14);
    ctx.quadraticCurveTo(76, 21, 71, 15.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e76f7f";
    ctx.beginPath();
    ctx.ellipse(76, 17.3, 2.4, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(81, 14.2);
    ctx.quadraticCurveTo(77, 16.2, 73.5, 14.6);
    ctx.stroke();
  }
  ctx.lineWidth = 1.6;

  // ---- Long feathered ear ----
  const earSwing = dead ? 0.6 : Math.max(-0.5, Math.min(0.5, (moving || dig ? Math.sin(runPhase + 1) * 0.12 : 0) + vy * -0.03));
  ctx.save();
  ctx.translate(61, 1);
  ctx.rotate(earSwing);
  henryFill(() => {
    ctx.moveTo(1, -1);
    ctx.bezierCurveTo(-6, -1, -9, 8, -8, 16);
    ctx.quadraticCurveTo(-8, 21, -5, 20);
    ctx.quadraticCurveTo(-4, 24, -1, 21.5);
    ctx.quadraticCurveTo(1, 25, 3, 21);
    ctx.quadraticCurveTo(6, 22, 5, 17);
    ctx.bezierCurveTo(7, 10, 7, 2, 1, -1);
    ctx.closePath();
  }, "#17110f", false);
  ctx.strokeStyle = HENRY_FUR_HI;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.quadraticCurveTo(-5, 12, -3, 17);
  ctx.moveTo(1.5, 7);
  ctx.quadraticCurveTo(0.5, 13, 1.5, 18);
  ctx.stroke();
  ctx.restore();
  ctx.restore(); // head
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 1.6;

  if (pajamas) drawNightCap(53, -2, 1);

  if (helmet) {
    const hx = 63, hy = 5;
    ctx.save();
    // Glow behind the dome
    const glow = ctx.createRadialGradient(hx + 2, hy - 2, 8, hx + 2, hy - 2, 32);
    glow.addColorStop(0, "rgba(140, 200, 255, 0.3)");
    glow.addColorStop(1, "rgba(140, 200, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hx + 2, hy - 2, 32, 0, Math.PI * 2);
    ctx.fill();
    // Outer helmet dome
    ctx.beginPath();
    ctx.ellipse(hx + 2, hy - 2, 22, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(190, 220, 250, 0.4)";
    ctx.fill();
    ctx.shadowColor = "rgba(140, 200, 255, 0.6)";
    ctx.shadowBlur = 10;
    ctx.strokeStyle = "rgba(180, 220, 255, 0.9)";
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Glass visor shine
    ctx.beginPath();
    ctx.ellipse(hx - 4, hy - 9, 10, 6, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.fill();
    // Secondary shine
    ctx.beginPath();
    ctx.ellipse(hx + 10, hy - 4, 4, 2.5, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.fill();
    // Helmet collar ring
    ctx.beginPath();
    ctx.ellipse(hx + 2, hy + 16, 17, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(140, 160, 195, 0.85)";
    ctx.fill();
    ctx.strokeStyle = "rgba(100, 130, 175, 0.9)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Antenna stalk
    ctx.beginPath();
    ctx.moveTo(hx + 2, hy - 21);
    ctx.lineTo(hx + 2, hy - 29);
    ctx.strokeStyle = "rgba(160, 180, 210, 0.9)";
    ctx.lineWidth = 2;
    ctx.stroke();
    // Antenna ball with glow
    ctx.shadowColor = "rgba(255, 80, 80, 0.7)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(hx + 2, hy - 30, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ff5555";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#cc3333";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = HENRY_OUTLINE;
    ctx.lineWidth = 1.6;
  }

  if (sneezing) {
    ctx.fillStyle = "rgba(200, 220, 255, 0.75)";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(92 + i * 8, 10 + i * 3, 6 + i * 2, 4 + i, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Henry sitting up, seen from the front. Origin is the floor between his feet; his crown is at y -74.
function drawHenryFront({ step = 0, lean = 0, wag = 0, barkFlash = false }) {
  const mirrored = (draw) => {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      draw(side);
      ctx.restore();
    }
  };
  const shape = (color, pathFn, outline = true) => {
    ctx.beginPath();
    pathFn();
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) ctx.stroke();
  };

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 1.6;

  // Tail, sweeping the floor behind him
  ctx.save();
  ctx.translate(11, -7);
  ctx.rotate(wag * 0.22);
  shape(HENRY_FUR, () => {
    ctx.moveTo(-3, -4);
    ctx.bezierCurveTo(8, -4, 16, -8, 21, -16);
    ctx.bezierCurveTo(25, -9, 21, -3, 16, -1);
    ctx.quadraticCurveTo(14, 4, 9, 2);
    ctx.quadraticCurveTo(4, 6, -3, 4);
    ctx.closePath();
  });
  ctx.restore();

  // Haunches and hind feet, stepping in turn as he shuffles
  mirrored((side) => {
    const lift = Math.max(0, step * side) * 4;
    shape(HENRY_FUR, () => ctx.ellipse(11, -10 - lift * 0.4, 8.5, 9.5, -0.25, 0, Math.PI * 2));
    shape(HENRY_TAN, () => ctx.ellipse(12, -3.2 - lift, 7, 3.2, 0, 0, Math.PI * 2));
    ctx.save();
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const toe of [10, 14]) {
      ctx.moveTo(toe, -1 - lift);
      ctx.lineTo(toe, -3.4 - lift);
    }
    ctx.stroke();
    ctx.restore();
  });

  // Long body with feathered sides
  shape(HENRY_FUR, () => {
    ctx.moveTo(-7, -56);
    ctx.bezierCurveTo(-12, -42, -13, -30, -14, -24);
    ctx.quadraticCurveTo(-17, -20, -14, -17);
    ctx.quadraticCurveTo(-16, -11, -11, -8);
    ctx.quadraticCurveTo(-6, -3, 0, -5);
    ctx.quadraticCurveTo(6, -3, 11, -8);
    ctx.quadraticCurveTo(16, -11, 14, -17);
    ctx.quadraticCurveTo(17, -20, 14, -24);
    ctx.bezierCurveTo(13, -30, 12, -42, 7, -56);
    ctx.closePath();
  });
  ctx.save();
  ctx.strokeStyle = HENRY_FUR_HI;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const [x, y] of [[-5, -24], [0, -20], [5, -24], [-3, -14], [3, -14]]) {
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 1.5, y + 3, x, y + 6);
  }
  ctx.stroke();
  ctx.restore();
  // The two tan chest patches of a black-and-tan
  mirrored(() => shape(HENRY_TAN, () => ctx.ellipse(4.6, -40, 3.6, 4.6, 0.35, 0, Math.PI * 2), false));

  // Front paws held up, spreading for balance as the balls slip
  mirrored((side) => {
    ctx.save();
    ctx.translate(9, -39);
    ctx.rotate(-0.55 - Math.abs(lean) * 0.9 - step * side * 0.08);
    shape(HENRY_FUR, () => ctx.roundRect(-3.4, -3, 6.8, 15, 3.4));
    shape(HENRY_TAN, () => ctx.ellipse(0, 12, 4.2, 3.4, 0, 0, Math.PI * 2));
    ctx.restore();
  });

  // Head
  shape(HENRY_FUR, () => ctx.ellipse(0, -62, 13, 12, 0, 0, Math.PI * 2));
  mirrored(() => {
    // Long feathered ear
    ctx.save();
    ctx.translate(9.5, -68);
    ctx.rotate(-0.12 - Math.abs(step) * 0.08);
    shape("#17110f", () => {
      ctx.moveTo(-1, -2);
      ctx.bezierCurveTo(7, -3, 10, 6, 10, 15);
      ctx.quadraticCurveTo(11, 21, 7.5, 20);
      ctx.quadraticCurveTo(6, 25, 3.5, 21.5);
      ctx.quadraticCurveTo(0, 23, 0.5, 17);
      ctx.bezierCurveTo(1, 10, 1, 4, -1, -2);
      ctx.closePath();
    });
    ctx.strokeStyle = HENRY_FUR_HI;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(4.5, 5);
    ctx.quadraticCurveTo(6.5, 11, 5.5, 17);
    ctx.stroke();
    ctx.restore();
    // Eyebrow and eye
    shape(HENRY_TAN_HI, () => ctx.ellipse(4.8, -69.4, 2.3, 1.4, 0.25, 0, Math.PI * 2), false);
    shape("#fdf6e8", () => ctx.ellipse(5, -64.4, 3, 3.4, 0, 0, Math.PI * 2), false);
    shape("#120c09", () => ctx.ellipse(4.7, -64.2, 2.1, 2.5, 0, 0, Math.PI * 2), false);
  });
  shape("#ffffff", () => {
    ctx.arc(-3.9, -65.3, 0.9, 0, Math.PI * 2);
    ctx.arc(5.5, -65.3, 0.9, 0, Math.PI * 2);
  }, false);

  // Muzzle pointing at the camera
  if (barkFlash) {
    shape("#5a1d1d", () => ctx.ellipse(0, -50.5, 4, 4.4, 0, 0, Math.PI * 2));
    shape("#e76f7f", () => ctx.ellipse(0, -48.8, 2.4, 1.8, 0, 0, Math.PI * 2), false);
  }
  shape(HENRY_TAN, () => ctx.ellipse(0, -56, 7, 5.6, 0, 0, Math.PI * 2));
  shape(HENRY_TAN_HI, () => {
    ctx.ellipse(-3.2, -54.6, 2.4, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(3.2, -54.6, 2.4, 1.8, 0, 0, Math.PI * 2);
  }, false);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -57);
  ctx.lineTo(0, -54);
  ctx.moveTo(-3.6, -53.4);
  ctx.quadraticCurveTo(-1.6, -51.8, 0, -54);
  ctx.quadraticCurveTo(1.6, -51.8, 3.6, -53.4);
  ctx.stroke();
  shape("#070505", () => ctx.ellipse(0, -58.6, 3.4, 2.5, 0, 0, Math.PI * 2), false);
  shape("rgba(255,255,255,0.55)", () => ctx.ellipse(-0.9, -59.5, 1.1, 0.6, 0, 0, Math.PI * 2), false);
  ctx.restore();
}

const DISGUISE_PAD = 120;
let disguiseFigure = null;
let disguiseShape = null;
let paintingDisguise = false;

// Repaints Henry in flashing rainbow colors, as a bare outline, or as a rainbow outline.
// Returns false when he should be drawn as usual.
function drawDisguised(dog, paint) {
  if (paintingDisguise || !(state.rainbowInvincible || state.outlineOnly)) return false;
  const now = Date.now();
  const w = Math.ceil(dog.w + DISGUISE_PAD * 2);
  const h = Math.ceil(dog.h + DISGUISE_PAD * 2);
  const left = dog.x - DISGUISE_PAD;
  const top = dog.y - DISGUISE_PAD;
  disguiseFigure ||= document.createElement("canvas");
  disguiseShape ||= document.createElement("canvas");
  for (const c of [disguiseFigure, disguiseShape]) {
    c.width = w; // setting the size also clears it
    c.height = h;
  }

  const stage = ctx;
  ctx = disguiseFigure.getContext("2d");
  paintingDisguise = true;
  try {
    ctx.translate(-left, -top);
    paint();
  } finally {
    ctx = stage;
    paintingDisguise = false;
  }

  let layer = disguiseFigure;
  if (state.outlineOnly) {
    const shape = disguiseShape.getContext("2d");
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      shape.drawImage(disguiseFigure, Math.cos(angle) * 2, Math.sin(angle) * 2);
    }
    shape.globalCompositeOperation = "source-in";
    shape.fillStyle = "#ffffff";
    shape.fillRect(0, 0, w, h);
    shape.globalCompositeOperation = "destination-out";
    // Repeated so see-through parts are cut out fully as well.
    for (let i = 0; i < 6; i++) shape.drawImage(disguiseFigure, 0, 0);
    layer = disguiseShape;
  }

  if (state.rainbowInvincible) {
    const paintLayer = layer.getContext("2d");
    paintLayer.setTransform(1, 0, 0, 1, 0, 0);
    const colors = paintLayer.createLinearGradient(DISGUISE_PAD - 20, 0, w - DISGUISE_PAD + 20, 0);
    for (let i = 0; i <= 6; i++) colors.addColorStop(i / 6, `hsl(${(i * 50 + now * 0.5) % 360}, 100%, 58%)`);
    paintLayer.globalCompositeOperation = "source-atop";
    paintLayer.globalAlpha = state.outlineOnly ? 1 : 0.68;
    paintLayer.fillStyle = colors;
    paintLayer.fillRect(0, 0, w, h);
  }

  ctx.save();
  if (state.outlineOnly) {
    // A dark edge keeps the outline readable on pale backgrounds.
    ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
    ctx.shadowBlur = 3;
  }
  ctx.drawImage(layer, left, top);
  ctx.restore();
  return true;
}

function drawDachshund(dog) {
  if (drawDisguised(dog, () => drawDachshund(dog))) return;
  if (levelRuntime.bath && state.mode !== "celebrating" && drawBathDog(levelRuntime.bath, dog)) return;
  if (levelRuntime.fair && drawFairDog(levelRuntime.fair, dog)) return;
  const x = dog.x;
  const now = Date.now();
  const celebrating = state.mode === "celebrating" && !state.finishLanding;
  const sirenBark = state.mode === "playing" && now < state.sirenSlowUntil;
  const altPose = celebrating || sirenBark;
  const invulnerable = now < state.invulnerableUntil;
  const sneezing = now < state.sneezeUntil;
  const backflipping = now < state.backflipUntil;
  const dancing = now < state.danceUntil;
  const digging = now < state.digUntil;

  let renderY = dog.y;
  const footY = dog.y + dog.h;

  ctx.save();
  if (invulnerable && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha *= 0.45;
  if (backflipping) {
    const duration = 900;
    const progress = 1 - Math.max(0, state.backflipUntil - now) / duration;
    renderY -= Math.sin(progress * Math.PI) * 50;
    const cx = x + dog.w / 2;
    const cy = renderY + dog.h / 2;
    ctx.translate(cx, cy);
    ctx.rotate(-progress * Math.PI * 2);
    ctx.translate(-cx, -cy);
  } else if (dancing) {
    renderY -= Math.sin(now * 0.012) * 4;
  } else if (state.diggingUp) {
    // Nose up, scrabbling at the dirt above.
    const cx = x + dog.w / 2;
    const cy = renderY + dog.h / 2;
    ctx.translate(cx, cy + 14);
    ctx.rotate(dog.facing * (-0.55 + Math.sin(now * 0.04) * 0.08));
    ctx.translate(-cx, -cy);
  } else if (digging) {
    renderY += 4;
  }

  const idleWagging = now < state.idleWagUntil && Math.abs(dog.vx) < 0.05 && !state.keys.jump;
  const barkWagging = state.mode === "playing" && now < state.barkWagUntil;
  let wag = 0;
  if (barkWagging) wag = Math.sin(now * 0.11) * 1.0;
  else if (idleWagging || celebrating) wag = Math.sin(now * 0.06) * 0.8;

  ctx.translate(x, renderY + (altPose ? -Math.abs(Math.sin(now * 0.008)) * 2 : 0));
  if (dog.facing < 0) {
    ctx.translate(dog.w, 0);
    ctx.scale(-1, 1);
  }
  drawHenryFigure({
    pose: altPose ? "upright" : "stand",
    runPhase: now * 0.02,
    moving: Math.abs(dog.vx) > 0.05 || dancing || (levelRuntime.water && state.keys.jump),
    airborne: !dog.onGround && !altPose && !levelRuntime.water,
    vy: dog.vy || 0,
    wag,
    pajamas: levelRuntime.id === 11,
    cape: now < state.capeUntil,
    helmet: Boolean(levelRuntime.moon),
    barkFlash: now < state.combat.barkFlashUntil,
    sneezing,
    now,
  });
  ctx.restore();
}

function drawFlag(flag) {
  const level = levelRuntime;
  const bossDone = !level.boss || level.boss.dead;
  const canExit = state.bonesCollected === state.totalBones && bossDone && !molesLeft(level) && !pigletLost(level);
  const now = Date.now();

  ctx.save();
  if (canExit) {
    const glow = 0.55 + Math.sin(now * 0.01) * 0.18;
    ctx.shadowColor = `rgba(93, 255, 162, ${0.45 + glow * 0.35})`;
    ctx.shadowBlur = 18 + glow * 10;
  }

  ctx.fillStyle = "#ddd";
  ctx.fillRect(flag.x, flag.y, 4, flag.h);

  const flutter = canExit ? Math.sin(now * 0.016) * 6 : 0;
  ctx.fillStyle = canExit ? "#4cff88" : "#f6d365";
  ctx.beginPath();
  ctx.moveTo(flag.x + 4, flag.y + 5);
  ctx.lineTo(flag.x + 40 + flutter, flag.y + 16);
  ctx.lineTo(flag.x + 4, flag.y + 28);
  ctx.closePath();
  ctx.fill();

  if (canExit) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(225, 255, 234, 0.9)";
    for (let i = 0; i < 3; i++) {
      const drift = ((now * (0.05 + i * 0.012)) + i * 24) % 42;
      const sparkleX = flag.x + 18 + i * 11 + Math.sin(now * 0.013 + i) * 4;
      const sparkleY = flag.y + 30 - drift;
      ctx.beginPath();
      ctx.arc(sparkleX, sparkleY, i === 1 ? 3.2 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBarkIcon(x, y, ready, cooldownLeftMs) {
  const baseColor = ready ? "#79ffbc" : "#ffd27d";
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 6;
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.beginPath();
  ctx.roundRect(-4, -4, 44, 42, 9);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = ready ? baseColor : "#c1a469";
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.lineTo(22, 16);
  ctx.lineTo(4, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = ready ? baseColor : "#b38d54";
  ctx.fillRect(4, 12, 5, 12);
  ctx.fillStyle = ready ? "#caffdd" : "#f7e2b0";
  ctx.beginPath();
  ctx.arc(26, 16, 5, -Math.PI / 6, Math.PI / 6);
  ctx.arc(30, 16, 7, -Math.PI / 6, Math.PI / 6);
  ctx.fill();
  if (!ready && cooldownLeftMs > 0) {
    ctx.fillStyle = "#ffe6b3";
    ctx.font = "11px 'Roboto', system-ui";
    ctx.textAlign = "center";
    ctx.fillText(`${(cooldownLeftMs / 1000).toFixed(1)}s`, 18, 36);
  }
  ctx.restore();
}

function drawCapeIcon(x, y, active, secondsLeft) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 6;
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.beginPath();
  ctx.roundRect(-4, -4, 44, 42, 9);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = active ? "#c8a8ff" : "#666a7a";
  ctx.beginPath();
  ctx.moveTo(6, 8);
  ctx.lineTo(30, 12);
  ctx.lineTo(25, 30);
  ctx.lineTo(10, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = active ? "#f0e5ff" : "#8a8f9f";
  ctx.beginPath();
  ctx.moveTo(6, 8);
  ctx.quadraticCurveTo(4, 16, 10, 26);
  ctx.quadraticCurveTo(16, 16, 14, 8);
  ctx.closePath();
  ctx.fill();
  if (active && secondsLeft > 0) {
    ctx.fillStyle = "#f7f0ff";
    ctx.font = "11px 'Roboto', system-ui";
    ctx.textAlign = "center";
    ctx.fillText(`${secondsLeft}s`, 18, 36);
  }
  ctx.restore();
}

function heartsOnHUD() {
  return Math.max(MAX_LIVES, Math.min(MAX_HUD_HEARTS, state.lives));
}

function drawLivesHUD() {
  // Current health shown as hearts, placed to the right of the bark/cape icons.
  const left = Math.max(0, state.lives);
  const total = heartsOnHUD();
  ctx.save();
  if (left > total) {
    // Too many to line up: the last slot becomes a count.
    ctx.font = "bold 18px 'Roboto', system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
    ctx.lineWidth = 4;
    ctx.strokeText(`×${left}`, 122 + total * 28, 38);
    ctx.fillText(`×${left}`, 122 + total * 28, 38);
  }
  for (let i = 0; i < total; i++) {
    ctx.save();
    ctx.translate(136 + i * 28, 37);
    ctx.scale(0.95, 0.95);
    if (i < left) drawHeartShape();
    else drawHeartShape("rgba(0, 0, 0, 0.35)", "rgba(255, 255, 255, 0.55)", false);
    ctx.restore();
  }
  ctx.restore();
}

function drawAbilityStatusHUD(cooldownLeft, capeLeft) {
  if (state.mode !== "playing") return;

  const statuses = [
    {
      label: cooldownLeft > 0 ? `Bark ${Math.ceil(cooldownLeft / 1000)}s` : "Bark ready",
      active: cooldownLeft <= 0,
    },
    {
      label: capeLeft > 0 ? `Cape ${Math.ceil(capeLeft / 1000)}s` : "Cape inactive",
      active: capeLeft > 0,
    },
  ];

  ctx.save();
  ctx.font = "bold 13px 'Roboto', system-ui";
  ctx.textAlign = "left";

  const gap = 8;
  const height = 24;
  const paddingX = 10;
  let x = 18;
  const y = 58;

  statuses.forEach((status) => {
    const width = ctx.measureText(status.label).width + paddingX * 2;
    ctx.fillStyle = status.active ? "rgba(14, 46, 34, 0.84)" : "rgba(34, 25, 18, 0.82)";
    ctx.strokeStyle = status.active ? "rgba(76, 255, 136, 0.72)" : "rgba(255, 205, 122, 0.48)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = status.active ? "#e9fff1" : "#fff0d8";
    ctx.fillText(status.label, x + paddingX, y + 16);
    x += width + gap;
  });

  ctx.restore();
}

function drawBonesHUD(total, collected) {
  const gap = 4;
  const w = 32;
  const margin = 12;
  const rowH = 26;
  // Wrap onto extra rows instead of running into the hearts on the left.
  const heartsRight = 136 + heartsOnHUD() * 28 + (state.lives > MAX_HUD_HEARTS ? 28 : 0);
  const maxPerRow = Math.max(1, Math.floor((canvas.width - margin - heartsRight + gap) / (w + gap)));
  const rows = Math.max(1, Math.ceil(total / maxPerRow));
  const perRow = Math.ceil(total / rows);
  const startX = canvas.width - margin - perRow * (w + gap) + gap;
  for (let i = 0; i < total; i++) {
    ctx.save();
    ctx.translate(startX + (i % perRow) * (w + gap) + w / 2, 22 + Math.floor(i / perRow) * rowH);
    if (i < collected) drawBoneShape();
    else drawBoneShape("rgba(0, 0, 0, 0.35)", "rgba(255, 255, 255, 0.6)", false);
    ctx.restore();
  }
}

function getActiveMobileZones() {
  const zones = new Set();
  for (const touch of mobileControlState.activeTouches.values()) {
    if (touch.zone) zones.add(touch.zone);
  }
  return zones;
}

function getMobilePortalChipRect() {
  return { x: canvas.width - 128, y: 12, w: 108, h: 34 };
}

function mobilePortalChipVisible() {
  return !state.introGateOpen && mobileControlState.immersive && (state.mode === "start" || state.mode === "title");
}

function drawMobilePortalChip() {
  if (!mobilePortalChipVisible()) return;
  const rect = getMobilePortalChipRect();
  ctx.save();
  ctx.fillStyle = "rgba(106, 47, 127, 0.88)";
  ctx.strokeStyle = "rgba(255, 219, 255, 0.82)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 999);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff5ff";
  ctx.font = "bold 15px 'Roboto', system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("HENRY", rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

function drawMobileTouchGuide() {
  if (!mobileControlState.immersive || state.mode !== "playing") return;

  const zones = getActiveMobileZones();
  const zoneY = canvas.height - 78;
  const zoneH = 60;
  const leftW = canvas.width * 0.29;
  const centerW = canvas.width * 0.22;
  const rightW = canvas.width * 0.29;
  const gap = canvas.width * 0.04;
  const totalW = leftW + centerW + rightW + gap * 2;
  const startX = (canvas.width - totalW) / 2;
  const zonesToDraw = [
    { key: "left", x: startX, w: leftW, tint: "110, 231, 183" },
    { key: "center", x: startX + leftW + gap, w: centerW, tint: "255, 210, 122" },
    { key: "right", x: startX + leftW + gap + centerW + gap, w: rightW, tint: "110, 231, 183" },
  ];

  ctx.save();
  ctx.lineWidth = 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const zone of zonesToDraw) {
    const active = zones.has(zone.key);
    const fillAlpha = active ? 0.28 : 0.14;
    const strokeAlpha = active ? 0.62 : 0.28;
    ctx.fillStyle = `rgba(${zone.tint}, ${fillAlpha})`;
    ctx.strokeStyle = `rgba(255, 255, 255, ${strokeAlpha})`;
    ctx.beginPath();
    ctx.roundRect(zone.x, zoneY, zone.w, zoneH, 22);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(zone.x + zone.w / 2, zoneY + zoneH / 2);
    ctx.strokeStyle = active ? "rgba(255,255,255,0.96)" : "rgba(255,255,255,0.74)";
    ctx.fillStyle = active ? "rgba(255,255,255,0.96)" : "rgba(255,255,255,0.74)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (zone.key === "left") {
      ctx.beginPath();
      ctx.moveTo(16, -14);
      ctx.lineTo(-10, 0);
      ctx.lineTo(16, 14);
      ctx.stroke();
    } else if (zone.key === "right") {
      ctx.beginPath();
      ctx.moveTo(-16, -14);
      ctx.lineTo(10, 0);
      ctx.lineTo(-16, 14);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-7, 0, 7, -0.6, 0.6);
      ctx.arc(4, 0, 10, -0.55, 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-20, -2, 3.5, 0, Math.PI * 2);
      ctx.arc(-15, -10, 2.5, 0, Math.PI * 2);
      ctx.arc(-13, 6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  if (levelRuntime?.tunnel) {
    const centerZone = zonesToDraw[1];
    ctx.fillStyle = "rgba(8, 17, 35, 0.82)";
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(centerZone.x + centerZone.w / 2 - 44, zoneY - 26, 88, 22, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,245,220,0.95)";
    ctx.font = "bold 12px 'Roboto', system-ui";
    ctx.fillText("HOLD DIG", centerZone.x + centerZone.w / 2, zoneY - 15);
  }

  ctx.restore();
}

function drawLevelProgressHUD(level) {
  if (!level?.worldWidth || state.mode !== "playing") return;

  const barW = 260;
  const barH = 12;
  const x = canvas.width / 2 - barW / 2;
  const y = canvas.height - 28;
  const dogCenterX = state.dog.x + state.dog.w / 2;
  const dogProgress = Math.max(0, Math.min(1, dogCenterX / level.worldWidth));
  const flagCenterX = level.finishFlag ? level.finishFlag.x + level.finishFlag.w / 2 : level.worldWidth;
  const flagProgress = Math.max(0, Math.min(1, flagCenterX / level.worldWidth));

  ctx.save();
  ctx.fillStyle = "rgba(5, 12, 26, 0.72)";
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 18, barW + 20, 42, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.roundRect(x, y, barW, barH, 999);
  ctx.fill();

  const fillW = Math.max(barH, barW * dogProgress);
  const grad = ctx.createLinearGradient(x, 0, x + barW, 0);
  grad.addColorStop(0, "#79e1ff");
  grad.addColorStop(1, "#4cff88");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, fillW, barH, 999);
  ctx.fill();

  const flagX = x + barW * flagProgress;
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.beginPath();
  ctx.moveTo(flagX, y - 4);
  ctx.lineTo(flagX, y + barH + 4);
  ctx.stroke();

  const markerX = x + barW * dogProgress;
  ctx.fillStyle = "#fff7d6";
  ctx.beginPath();
  ctx.arc(markerX, y + barH / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.font = "13px 'Roboto', system-ui";
  ctx.fillStyle = "#eefcff";
  ctx.fillText("Start", x + 18, y - 7);
  ctx.fillText("Flag", Math.min(x + barW - 16, Math.max(x + 22, flagX)), y - 7);
  ctx.restore();
}

function drawObjectiveGuideHUD(level) {
  if (state.mode !== "playing" || !level) return;

  const bonesLeft = Math.max(0, state.totalBones - state.bonesCollected);
  const bossAlive = Boolean(level.boss && !level.boss.dead);
  let label = "Flag ready!";
  let bg = "rgba(14, 46, 34, 0.86)";
  let border = "rgba(76, 255, 136, 0.72)";
  let color = "#ecfff0";

  if (bonesLeft > 0) {
    label = bonesLeft === 1 ? "Need 1 more bone" : `Need ${bonesLeft} more bones`;
    bg = "rgba(34, 25, 18, 0.84)";
    border = "rgba(255, 205, 122, 0.48)";
    color = "#fff0d8";
  } else if (bossAlive) {
    label = `Defeat ${level.boss.name}`;
    bg = "rgba(59, 22, 18, 0.86)";
    border = "rgba(255, 147, 109, 0.56)";
    color = "#ffe5d8";
  }

  ctx.save();
  ctx.font = "bold 14px 'Roboto', system-ui";
  const width = ctx.measureText(label).width + 26;
  const x = canvas.width / 2 - width / 2;
  const y = 42;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 28, 999);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(label, canvas.width / 2, y + 19);
  ctx.restore();
}

function drawDeadDog(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI);
  ctx.translate(-37, -14);
  drawHenryFigure({ pose: "dead", helmet: Boolean(levelRuntime?.moon) });
  ctx.restore();
}

// "Lives left:" with one small Henry per continue, centered as a group.
function drawFaintedLivesRow(baseline) {
  const label = "Lives left:";
  const count = Math.max(0, state.levelRespawnsLeft);
  const scale = 0.53;
  const step = 66;
  const labelW = ctx.measureText(label).width;
  const dogsW = count * step;
  const left = (canvas.width - labelW - dogsW) / 2;
  ctx.save();
  ctx.textAlign = "left";
  ctx.fillText(label, left, baseline);
  for (let i = 0; i < count; i++) {
    const x = left + labelW + 10 + i * step;
    // Pale backing so his dark coat reads against the dimmed stage.
    ctx.fillStyle = "rgba(255, 240, 208, 0.9)";
    ctx.beginPath();
    ctx.roundRect(x, baseline - 24, step - 6, 32, 10);
    ctx.fill();
    ctx.save();
    ctx.translate(x + 11.5, baseline - 14.5);
    ctx.scale(scale, scale);
    drawHenryFigure({});
    ctx.restore();
  }
  ctx.restore();
}

function drawPauseSlider(x, y, value, label, selected) {
  const w = 220;
  const notchCount = 10;
  ctx.save();
  ctx.textAlign = "left";
  ctx.font = "18px 'Roboto', system-ui";
  ctx.fillStyle = "#fff";
  ctx.fillText(`${label}: ${value}%`, x, y - 10);
  ctx.strokeStyle = selected ? "#9fe5ff" : "#ccc";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= notchCount; i++) {
    const nx = x + (w / notchCount) * i;
    ctx.beginPath();
    ctx.moveTo(nx, y - 6);
    ctx.lineTo(nx, y + 6);
    ctx.stroke();
  }
  const markerX = x + (w * value) / 100;
  ctx.fillStyle = selected ? "#4cff88" : "#fff";
  ctx.beginPath();
  ctx.arc(markerX, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPauseMenuOption(x, y, w, h, label, subtitle, selected) {
  ctx.save();
  ctx.fillStyle = selected ? "rgba(18, 46, 74, 0.92)" : "rgba(7, 18, 36, 0.74)";
  ctx.strokeStyle = selected ? "rgba(159, 229, 255, 0.88)" : "rgba(159, 229, 255, 0.26)";
  ctx.lineWidth = selected ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  if (selected) {
    ctx.fillStyle = "rgba(76, 255, 136, 0.94)";
    ctx.beginPath();
    ctx.moveTo(x + 16, y + h / 2);
    ctx.lineTo(x + 28, y + h / 2 - 8);
    ctx.lineTo(x + 28, y + h / 2 + 8);
    ctx.closePath();
    ctx.fill();
  }

  ctx.textAlign = "left";
  ctx.fillStyle = selected ? "#f6feff" : "#ffffff";
  ctx.font = "bold 21px 'Roboto', system-ui";
  ctx.fillText(label, x + 42, y + 24);
  ctx.fillStyle = selected ? "#dff8ff" : "rgba(217, 251, 255, 0.88)";
  ctx.font = "15px 'Roboto', system-ui";
  ctx.fillText(subtitle, x + 42, y + 46);
  ctx.restore();
}

function buildBossSnapshotLine(level) {
  return level?.boss
    ? level.boss.dead
      ? level.mailman
        ? `Boss: ${level.boss.name} defeated`
        : `Boss: ${level.boss.name} defeated • flag ready when bones are done`
      : `Boss: ${level.boss.name} ${Math.max(0, level.boss.health)}/${level.boss.maxHealth}`
    : "";
}

function drawRunSnapshotCard(level, options = {}) {
  const cooldownLeft = Math.max(0, state.combat.barkCooldownUntil - Date.now());
  const capeLeft = Math.max(0, state.capeUntil - Date.now());
  const bossLine = buildBossSnapshotLine(level);
  const title = options.title || `${level.name} snapshot`;
  const footer = options.footer || "";
  const accent = options.accent || "rgba(159, 229, 255, 0.32)";
  const y = options.y ?? canvas.height / 2 + 42;
  const showAbilities = options.showAbilities !== false;
  const cardW = 370;
  const extraLines = (showAbilities ? 1 : 0) + (bossLine ? 1 : 0) + (footer ? 1 : 0);
  const cardH = 88 + extraLines * 24;
  const x = canvas.width / 2 - cardW / 2;

  ctx.save();
  ctx.fillStyle = "rgba(7, 18, 36, 0.82)";
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, cardW, cardH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#f8fdff";
  ctx.font = "bold 18px 'Roboto', system-ui";
  ctx.fillText(title, x + 16, y + 26);

  ctx.font = "15px 'Roboto', system-ui";
  ctx.fillStyle = "#d9fbff";
  ctx.fillText(
    level.mail ? `Letters returned: ${level.mail.returned}/${MAIL_RETURNS_NEEDED} • Rips: ${level.mail.rips}/${MAIL_RIPS_NEEDED}` : `Bones: ${state.bonesCollected}/${state.totalBones}`,
    x + 16,
    y + 52
  );
  ctx.fillText(`Hearts: ${heartsText()} • Continues: ${state.levelRespawnsLeft}`, x + 16, y + 74);

  let lineY = y + 98;
  if (showAbilities) {
    const barkText = cooldownLeft > 0 ? `recharging ${Math.ceil(cooldownLeft / 1000)}s` : "ready";
    const capeText = capeLeft > 0 ? `active ${Math.ceil(capeLeft / 1000)}s` : "inactive";
    ctx.fillText(`Super Bark: ${barkText}`, x + 16, lineY);
    ctx.fillText(`Cape: ${capeText}`, x + 188, lineY);
    lineY += 24;
  }

  if (bossLine) {
    ctx.fillStyle = level.boss.dead ? "#dfffea" : "#ffe6d8";
    ctx.fillText(bossLine, x + 16, lineY);
    lineY += 24;
  }

  if (footer) {
    ctx.fillStyle = "#bfefff";
    ctx.fillText(footer, x + 16, lineY);
  }
  ctx.restore();
}

// ---- Sausage lettering: hand-drawn alphabet used for the logo and big titles ----
// Each glyph is [width, stroke path] on a 100-unit tall centre line.
const SAUSAGE_GLYPHS = {
  A: [68, "M0 100L34 0L68 100M12 66H56"],
  B: [56, "M0 0V100H30C66 100 66 49 30 49H0H26C58 49 58 0 26 0H0"],
  C: [60, "M60 18C44 -8 0 -8 0 50C0 108 44 108 60 82"],
  D: [64, "M0 0V100H22C78 100 78 0 22 0Z"],
  E: [50, "M50 0H0V100H50M0 50H42"],
  F: [50, "M50 0H0V100M0 50H42"],
  G: [64, "M62 18C46 -8 0 -8 0 50C0 108 64 110 64 58H42"],
  H: [60, "M0 0V100M60 0V100M0 50H60"],
  I: [0, "M0 0V100"],
  J: [44, "M44 0V68C44 110 0 110 0 76"],
  K: [56, "M0 0V100M54 0L2 58M22 42L56 100"],
  L: [46, "M0 0V100H46"],
  M: [78, "M0 100V0L39 62L78 0V100"],
  N: [60, "M0 100V0L60 100V0"],
  O: [68, "M34 0C-11 0 -11 100 34 100C79 100 79 0 34 0Z"],
  P: [56, "M0 100V0H28C66 0 66 58 28 58H0"],
  Q: [68, "M34 0C-11 0 -11 100 34 100C79 100 79 0 34 0ZM44 74L68 104"],
  R: [56, "M0 100V0H28C66 0 66 56 28 56H0M28 56L56 100"],
  S: [56, "M54 16C42 -7 0 -7 2 24C4 54 56 44 56 76C56 108 8 107 0 83"],
  T: [62, "M0 0H62M31 0V100"],
  U: [60, "M0 0V62C0 113 60 113 60 62V0"],
  V: [64, "M0 0L32 100L64 0"],
  W: [88, "M0 0L20 100L44 28L68 100L88 0"],
  X: [58, "M0 0L58 100M58 0L0 100"],
  Y: [60, "M0 0L30 50L60 0M30 50V100"],
  Z: [54, "M0 0H54L0 100H54"],
  0: [58, "M29 0C-10 0 -10 100 29 100C68 100 68 0 29 0Z"],
  1: [20, "M0 18L20 0V100"],
  2: [56, "M2 22C8 -10 56 -8 54 26C53 52 0 76 0 100H56"],
  3: [54, "M2 12C18 -9 54 -4 51 24C49 44 34 48 22 48C38 48 56 54 54 76C52 106 14 108 0 86"],
  4: [62, "M46 100V0L0 68H62"],
  5: [54, "M50 0H8L4 46C24 32 56 40 54 70C52 104 14 108 0 88"],
  6: [56, "M46 0C16 10 0 40 0 68C0 111 56 111 56 70C56 32 8 34 1 64"],
  7: [54, "M0 0H54L18 100"],
  8: [56, "M28 48C-6 46 -2 0 28 0C58 0 62 46 28 48C-10 50 -10 100 28 100C66 100 66 50 28 48Z"],
  9: [56, "M10 100C40 90 56 60 56 32C56 -11 0 -11 0 30C0 68 48 66 55 36"],
  "!": [0, "M0 0V56M0 99V100"],
  "-": [30, "M0 52H30"],
  "'": [0, "M0 0V16"],
};
// Logo letters whose crossbar is replaced by something drawn separately.
const SAUSAGE_OPEN_A = [68, "M0 100L34 0L68 100"];
const SAUSAGE_OPEN_H = [60, "M0 0V100M60 0V100"];
const SAUSAGE_STROKE = 27;
const SAUSAGE_GAP = 12;
const SAUSAGE_COLORS = {
  mustard: ["#fff0a0", "#ffc93a", "#f0901c"],
  ketchup: ["#ff9a78", "#f2503a", "#c4222c"],
};
const sausagePathCache = new Map();

function sausagePath(d) {
  if (!sausagePathCache.has(d)) sausagePathCache.set(d, new Path2D(d));
  return sausagePathCache.get(d);
}

// Paints one glyph layer in glyph units; callers set the transform.
function paintSausageGlyph(glyph, layer, colors) {
  const path = sausagePath(glyph[1]);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (layer === "outline") {
    ctx.strokeStyle = HENRY_OUTLINE;
    ctx.lineWidth = SAUSAGE_STROKE + 13;
    ctx.stroke(path);
    ctx.save();
    ctx.translate(0, 9);
    ctx.stroke(path);
    ctx.restore();
    return;
  }
  const grad = ctx.createLinearGradient(0, -14, 0, 114);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(0.45, colors[1]);
  grad.addColorStop(1, colors[2]);
  ctx.strokeStyle = grad;
  ctx.lineWidth = SAUSAGE_STROKE;
  ctx.stroke(path);
  ctx.save();
  ctx.translate(-4, -5);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
  ctx.lineWidth = 4.5;
  ctx.stroke(path);
  ctx.restore();
}

function layoutSausageText(glyphs) {
  let x = SAUSAGE_STROKE / 2;
  const placed = glyphs.map((glyph) => {
    if (!glyph) {
      x += 48;
      return null;
    }
    const at = x;
    x += glyph[0] + SAUSAGE_STROKE + SAUSAGE_GAP;
    return { glyph, x: at };
  }).filter(Boolean);
  return { placed, width: x - SAUSAGE_GAP - SAUSAGE_STROKE / 2 };
}

// Draws a centred title. `height` is the full letter height; `baseline` its bottom edge.
function drawSausageText(text, cx, baseline, height, colors = SAUSAGE_COLORS.mustard) {
  const { placed, width } = layoutSausageText([...text.toUpperCase()].map((ch) => SAUSAGE_GLYPHS[ch]));
  const scale = Math.min(height / (100 + SAUSAGE_STROKE), (canvas.width - 60) / width);
  ctx.save();
  ctx.translate(cx - (width * scale) / 2, baseline - (100 + SAUSAGE_STROKE / 2) * scale);
  ctx.scale(scale, scale);
  for (const layer of ["outline", "fill"]) {
    placed.forEach(({ glyph, x }, i) => {
      ctx.save();
      ctx.translate(x, i % 2 ? 3 : -3);
      paintSausageGlyph(glyph, layer, colors);
      ctx.restore();
    });
  }
  ctx.restore();
}

// Henry with an extra-long middle. x/y is the figure origin; `stretch` is in figure units.
function drawStretchedHenry(x, y, scale, stretch, now) {
  const runPhase = now * 0.014;
  const wag = Math.sin(now * 0.02) * 0.7;
  const rearCut = 26;
  const frontCut = 42;
  const mid = stretch + frontCut - rearCut;
  // The lower clip is wider so a swinging paw is never cut off.
  const half = (clipX, offset) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(clipX, -60, 100, 92.6);
    ctx.rect(clipX - 9, 32.6, 118, 60);
    ctx.clip();
    ctx.translate(offset, 0);
    drawHenryFigure({ runPhase, moving: true, wag, now });
    ctx.restore();
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Middle section, matching the back line and belly fringe of drawHenryFigure.
  // It runs slightly under both ends so no seam shows.
  ctx.save();
  const scallops = Math.max(1, Math.round(mid / 8));
  const step = mid / scallops;
  ctx.translate(rearCut, Math.abs(Math.sin(runPhase)) * -1.2);
  const belly = () => {
    for (let i = scallops; i > 0; i--) {
      ctx.quadraticCurveTo((i - 0.5) * step, 32.5, (i - 1) * step, 29);
    }
  };
  ctx.fillStyle = HENRY_FUR;
  ctx.beginPath();
  ctx.moveTo(-1.5, 8.4);
  ctx.lineTo(mid + 1.5, 8.2);
  ctx.lineTo(mid + 1.5, 29);
  ctx.lineTo(mid, 29);
  belly();
  ctx.lineTo(-1.5, 29);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-1.5, 8.4);
  ctx.lineTo(mid + 1.5, 8.2);
  ctx.moveTo(mid, 29);
  belly();
  ctx.stroke();
  ctx.strokeStyle = HENRY_FUR_HI;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 10.7);
  ctx.lineTo(mid, 10.6);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let sx = 6; sx < mid - 4; sx += 11) {
    ctx.moveTo(sx, 16);
    ctx.quadraticCurveTo(sx + 4, 18, sx + 2, 23);
  }
  ctx.stroke();
  ctx.restore();

  half(rearCut - 100, 0);
  half(rearCut + mid, stretch);
  ctx.restore();
}

// The game's wordmark: "DACHSHUND" over a "DASH" whose A and H crossbars are Henry himself.
function drawWordmark(cx, top, now) {
  // Top word, arched, with a bone for the A's crossbar.
  const word = [..."DACHSHUND"].map((ch) => (ch === "A" ? SAUSAGE_OPEN_A : SAUSAGE_GLYPHS[ch]));
  const upper = layoutSausageText(word);
  const upperScale = 0.68;
  const eachUpper = (draw) => {
    upper.placed.forEach(({ glyph, x }, i) => {
      const mid = x + glyph[0] / 2 - upper.width / 2;
      const t = mid / (upper.width / 2);
      ctx.save();
      ctx.translate(cx + mid * upperScale, top + 10 + t * t * 26 + Math.sin(now * 0.003 + i * 0.6) * 2);
      ctx.rotate(t * 0.12);
      ctx.scale(upperScale, upperScale);
      ctx.translate(-glyph[0] / 2, 0);
      draw(glyph);
      ctx.restore();
    });
  };
  eachUpper((glyph) => paintSausageGlyph(glyph, "outline"));
  eachUpper((glyph) => {
    paintSausageGlyph(glyph, "fill", SAUSAGE_COLORS.ketchup);
    if (glyph === SAUSAGE_OPEN_A) {
      ctx.translate(34, 68);
      ctx.rotate(-0.08);
      ctx.scale(2.7, 2.7);
      drawBoneShape();
    }
  });

  // Big word, leaning into the run. Henry goes behind D and S, in front of A and H.
  const lower = layoutSausageText([SAUSAGE_GLYPHS.D, SAUSAGE_OPEN_A, SAUSAGE_GLYPHS.S, SAUSAGE_OPEN_H]);
  const scale = 1.3;
  const left = cx - (lower.width * scale) / 2 - 14;
  const lowerTop = top + 142;
  const eachLower = (which, layer) => {
    for (const i of which) {
      const { glyph, x } = lower.placed[i];
      ctx.save();
      ctx.translate(left + x * scale, lowerTop);
      ctx.transform(1, 0, -0.1, 1, 6, 0);
      ctx.scale(scale, scale);
      paintSausageGlyph(glyph, layer, SAUSAGE_COLORS.mustard);
      ctx.restore();
    }
  };
  const henryScale = 2.3;
  const henryX = left - 72;
  const headX = left + lower.width * scale + 4;
  eachLower([1, 3], "outline");
  eachLower([1, 3], "fill");
  drawStretchedHenry(henryX, lowerTop + 24, henryScale, (headX - henryX) / henryScale - 46, now);
  eachLower([0, 2], "outline");
  eachLower([0, 2], "fill");
}

// ---- Start screen: "DASH" is a burrow Henry digs under the lawn ----
const BURROW = { grassY: 178, top: 246, left: 92, scale: 1.42, width: 31, introMs: 3400, henryScale: 1.85 };
// The "press any key" view looks this far above the lawn, then pans down to the start screen.
const GATE_VIEW = { rise: 210, panMs: 750, digDelayMs: 450 };

// Static scenery, painted once: sky, hills, soil, pebbles, stones and the grass outline.
function burrowScenery() {
  if (burrowScenery.cache) return burrowScenery.cache;
  const { grassY } = BURROW;
  const image = document.createElement("canvas");
  image.width = canvas.width;
  image.height = canvas.height;
  const c = image.getContext("2d");
  const { width: w, height: h } = image;
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = c.createLinearGradient(0, 0, 0, grassY);
  sky.addColorStop(0, "#4fa9e2");
  sky.addColorStop(1, "#d3f1fb");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, grassY);
  c.fillStyle = "#8cc98a";
  for (const [x, r] of [[90, 200], [400, 240], [760, 230], [990, 150]]) {
    c.beginPath();
    c.ellipse(x, grassY + 20, r, r * 0.42, 0, 0, Math.PI * 2);
    c.fill();
  }
  const soil = c.createLinearGradient(0, grassY, 0, h);
  soil.addColorStop(0, "#8d5a38");
  soil.addColorStop(1, "#4d2b1a");
  c.fillStyle = soil;
  c.fillRect(0, grassY, w, h - grassY);
  for (let i = 0; i < 230; i++) {
    c.fillStyle = rnd() > 0.5 ? "rgba(40, 18, 8, 0.35)" : "rgba(222, 164, 110, 0.35)";
    c.beginPath();
    c.ellipse(rnd() * w, grassY + 26 + rnd() * 340, 2 + rnd() * 6, 1.5 + rnd() * 2.5, rnd() * 3, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = HENRY_OUTLINE;
  c.lineWidth = 4;
  for (const [x, y, r] of [[130, 480, 24], [40, 400, 15], [730, 492, 17], [330, 505, 15]]) {
    c.beginPath();
    c.ellipse(x, y, r, r * 0.72, 0.2, 0, Math.PI * 2);
    c.fillStyle = "#a8a1a0";
    c.fill();
    c.stroke();
    c.beginPath();
    c.ellipse(x - r * 0.25, y - r * 0.25, r * 0.4, r * 0.2, 0.2, 0, Math.PI * 2);
    c.fillStyle = "rgba(255, 255, 255, 0.45)";
    c.fill();
  }

  const grass = new Path2D();
  grass.moveTo(-10, grassY + 26);
  for (let x = -10; x < w + 20; x += 15) {
    grass.lineTo(x + 3, grassY + 3);
    grass.lineTo(x + 8, grassY - 8 - rnd() * 14);
    grass.lineTo(x + 13, grassY + 3);
  }
  grass.lineTo(w + 20, grassY + 26);
  for (let x = w + 20; x > -20; x -= 32) grass.quadraticCurveTo(x - 16, grassY + 38, x - 32, grassY + 24);
  grass.closePath();

  // The word, plus the tunnel that leads from the H to the chamber Henry is digging.
  const { top, left, scale } = BURROW;
  const word = new Path2D();
  let x = left;
  let letterX = left;
  for (const ch of "DASH") {
    letterX = x;
    word.addPath(sausagePath(SAUSAGE_GLYPHS[ch][1]), new DOMMatrix([scale, 0, 0, scale, x, top]));
    x += SAUSAGE_GLYPHS[ch][0] * scale + 56;
  }
  const endX = letterX + SAUSAGE_GLYPHS.H[0] * scale;
  const midY = top + 50 * scale;
  word.moveTo(endX, midY);
  word.lineTo(endX + 90, midY);

  burrowScenery.cache = { image, grass, word, endX, midY };
  return burrowScenery.cache;
}

function drawDirtClod(x, y, r) {
  // Lumpy, with the lumps depending on size so a clod keeps its shape in flight.
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r * 3;
    const d = r * (0.95 + 0.15 * Math.sin(i * 2.4 + r * 5));
    ctx.lineTo(x + Math.cos(a) * d * 1.12, y + Math.sin(a) * d * 0.92);
  }
  ctx.closePath();
  ctx.fillStyle = "#9c6238";
  ctx.fill();
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 214, 160, 0.5)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.25, y - r * 0.35, r * 0.38, r * 0.2, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

// Where Henry is, `at` a given time: he tunnels across the screen, then stays at the end.
function burrowDigX(at, startedAt) {
  const progress = Math.max(0, Math.min(1, (at - startedAt) / BURROW.introMs));
  const from = -340;
  return from + (burrowScenery().endX + 60 - from) * progress;
}

// Clods thrown from a point that may be moving. Each one's path depends only on the clock.
// spread: { x: [min, max], up: [min, max], gravity, life, size }, speeds in pixels per second.
function drawFlyingDirt(now, from, to, spread, origin) {
  for (let i = from; i < to; i++) {
    const life = spread.life + (i % 5) * 45;
    const clock = now + i * 83;
    const age = clock % life;
    const t = age / 1000;
    const throwNo = Math.floor(clock / life);
    const vary = (n) => (Math.abs(Math.sin((throwNo * 7 + i) * n)) * 1000) % 1;
    const between = ([min, max], n) => min + (max - min) * vary(n);
    const start = origin(now - age, vary(6.1));
    if (!start) continue;
    const y = start.y - between(spread.up, 4.7) * t + spread.gravity * t * t;
    if (y < start.floor) drawDirtClod(start.x + between(spread.x, 12.9) * t, y, between(spread.size, 8.3));
  }
}

// The mole Henry is after: wide-eyed, glancing back and sweating. x/y is its figure origin.
function drawFleeingMole(x, y, scale, now) {
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(now * 0.02)) * 6);
  ctx.scale(scale, scale);
  ctx.translate(22, 29);
  ctx.rotate(Math.sin(now * 0.04) * 0.07 - 0.05);
  ctx.translate(-22, -29);
  drawMoleFigure(now * 0.05, false);
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 1.3;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(31, 10.5, 4.6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#120c09";
  ctx.beginPath();
  ctx.arc(28.8, 10.8, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7a2230";
  ctx.beginPath();
  ctx.ellipse(37.5, 21.5, 2.6, 2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#8fe0ff";
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) {
    const t = ((now + i * 150) % 450) / 450;
    ctx.beginPath();
    ctx.ellipse(24 - t * 18 - i * 3, 4 - Math.sin(t * Math.PI) * 9 + i * 2, 2.4, 1.6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawBurrowTitle(now, startedAt, lettersUp = 1) {
  const { grassY, width, introMs, henryScale } = BURROW;
  const { image, grass, word, endX, midY } = burrowScenery();
  const digPhase = now * 0.022;
  const digBeat = Math.sin(digPhase);
  // Opening: Henry chases the mole across the screen and the word is left behind them.
  const arrived = now - startedAt >= introMs;
  const henryX = burrowDigX(now, startedAt);
  const floorY = midY + 56;
  const pawDx = 62 * henryScale;
  const chamberX = henryX + 126;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.drawImage(image, 0, 0);
  for (const [x, y, angle, scale] of [[236, 474, 0.4, 1.8], [862, 474, 0.5, 1.8], [622, 494, -0.3, 1.7]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    drawBoneShape();
    ctx.restore();
  }

  // The lawn and its letters tremble while he digs below.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, -canvas.height, canvas.width, canvas.height + grassY + 10);
  ctx.clip();
  ctx.translate(0, digBeat * 0.9 + (1 - lettersUp) * 150);
  drawSausageText("DACHSHUND", canvas.width / 2, 160, 109, SAUSAGE_COLORS.ketchup);
  ctx.restore();
  // Dirt bursting out of the lawn above him.
  drawFlyingDirt(now, 0, 22, { x: [-170, 130], up: [260, 560], gravity: 620, life: 800, size: [3, 8] }, (at, v) => {
    const x = burrowDigX(at, startedAt) + 40 + v * 150;
    return x > 0 ? { x, y: grassY, floor: grassY + 8 } : null;
  });
  ctx.fillStyle = "#6fc25a";
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 4;
  ctx.fill(grass);
  ctx.stroke(grass);

  // Burrow: painted in layers so letters, tunnel and the chamber around the chase join up.
  const chamber = (grow) => {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const cos = Math.cos(a);
      // The far wall stays ragged and keeps crumbling.
      const bite = Math.max(0, cos) ** 2 * (Math.sin(a * 9 + now * 0.006) * 4 + Math.sin(a * 5 - now * 0.009) * 3);
      const wide = Math.sign(cos) * Math.abs(cos) ** 0.75;
      ctx.lineTo(chamberX + wide * (126 + grow + bite), midY + Math.sin(a) * (80 + grow));
    }
    ctx.closePath();
  };
  const paintWord = () => {
    ctx.save();
    if (!arrived) {
      ctx.beginPath();
      ctx.rect(0, grassY, Math.max(0, chamberX), canvas.height);
      ctx.clip();
    }
    ctx.stroke(word);
    ctx.restore();
  };
  for (const [layer, color] of [[25, "#3a1d0e"], [17, HENRY_OUTLINE], [7, "#c98a45"]]) {
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = width + layer;
    paintWord();
    chamber(layer / 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(0, 3);
  const glow = ctx.createLinearGradient(0, 230, 0, 400);
  glow.addColorStop(0, "#ffe9b0");
  glow.addColorStop(1, "#ffc463");
  ctx.strokeStyle = ctx.fillStyle = glow;
  ctx.lineWidth = width;
  paintWord();
  chamber(0);
  ctx.fill();
  // Streaks rushing past keep the chase moving once the pair stay in one place.
  ctx.clip();
  ctx.strokeStyle = "rgba(190, 112, 40, 0.5)";
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    const x = chamberX + 190 - ((now * 0.55 + i * 131) % 420);
    const y = midY - 62 + ((i * 47) % 118);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 34 + (i % 3) * 14, y);
    ctx.stroke();
  }
  ctx.restore();

  const heap = (x, y, clods) => clods.forEach(([dx, dy, r]) => drawDirtClod(x + dx, y + dy, r));
  if (!arrived) {
    // Loose soil where the letters are being opened up above and below the chamber.
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      drawDirtClod(chamberX + Math.sin(i * 5 + now * 0.02) * 16, midY + side * (80 + (i >> 1) * 6), 5 + ((i * 5) % 4) * 2);
    }
  }
  heap(henryX + 16, floorY + 4, [[-14, -8, 7], [4, -14, 8], [20, -3, 9], [-2, 2, 10], [34, 6, 8]]);

  const fromPaws = (at) => ({ x: burrowDigX(at, startedAt) + pawDx, y: floorY - 8, floor: midY + 78 });
  const spray = { x: [-330, -60], up: [330, 620], gravity: 1180, life: 760, size: [3, 9] };
  drawFlyingDirt(now, 0, 30, spray, fromPaws);
  drawFleeingMole(henryX + 176 + Math.sin(now * 0.005) * 5, floorY - 38, 1.35, now);
  ctx.save();
  // Nose down, rump up, rocking with every stroke of the paws and lunging at the mole.
  ctx.translate(henryX + digBeat * 2.5 + Math.sin(now * 0.0037) * 5, floorY - 36 * henryScale);
  ctx.scale(henryScale, henryScale);
  ctx.translate(14, 34);
  ctx.rotate(0.14 + Math.sin(digPhase * 2) * 0.04);
  ctx.translate(-14, -34);
  drawHenryFigure({ dig: true, runPhase: digPhase, wag: Math.sin(now * 0.016) * 0.8, now });
  ctx.restore();
  heap(henryX + pawDx + 16 + digBeat * 2, floorY, [[-4, 2, 7], [8, -3, 8], [16, 5, 7]]);
  drawFlyingDirt(now, 30, 40, spray, fromPaws);
  // A few clods fly right out across the word.
  drawFlyingDirt(now, 40, 50, { x: [-720, -300], up: [380, 640], gravity: 900, life: 900, size: [4, 9] }, fromPaws);
  ctx.restore();
}

// The sky above the start screen's lawn, holding the full logo.
function drawGateSky(now) {
  const { rise } = GATE_VIEW;
  const sky = ctx.createLinearGradient(0, -rise, 0, 0);
  sky.addColorStop(0, "#2f86cf");
  sky.addColorStop(1, "#4fa9e2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, -rise, canvas.width, rise + 1);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (const [start, y, size, speed] of [[60, -120, 1, 0.008], [820, -165, 0.8, 0.006], [420, -40, 0.7, 0.01], [980, -20, 1, 0.007]]) {
    const x = ((start + now * speed) % (canvas.width + 240)) - 120;
    ctx.beginPath();
    for (const [dx, dy, r] of [[-44, 6, 20], [-16, -8, 28], [20, -4, 24], [48, 8, 17]]) {
      ctx.moveTo(x + (dx + r) * size, y + dy * size);
      ctx.arc(x + dx * size, y + dy * size, r * size, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

// "Press any key": the logo in the sky over the untouched lawn.
function drawIntroGate(now) {
  const { image, grass } = burrowScenery();
  const { rise } = GATE_VIEW;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.translate(0, rise);
  ctx.drawImage(image, 0, 0);
  drawGateSky(now);
  ctx.fillStyle = "#6fc25a";
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 4;
  ctx.fill(grass);
  ctx.stroke(grass);
  drawWordmark(canvas.width / 2, 26 - rise, now);
  const text = mobileControlState.enabled ? "TAP ANYWHERE" : "PRESS ANY KEY";
  drawSausageText(text, canvas.width / 2, 508 - rise + Math.sin(now / 420) * 4, 62);
  ctx.restore();
}

// The start screen, panning down from the logo when it follows the "press any key" screen.
function drawStartScene(now) {
  const t = Math.min(1, (now - state.gatePanAt) / GATE_VIEW.panMs);
  if (t >= 1) {
    drawBurrowTitle(now, state.startScreenAt);
    return;
  }
  const eased = t * t * (3 - 2 * t);
  ctx.save();
  ctx.translate(0, GATE_VIEW.rise * (1 - eased));
  drawBurrowTitle(now, state.startScreenAt, eased);
  drawGateSky(now);
  drawWordmark(canvas.width / 2, 26 - GATE_VIEW.rise - 200 * eased, now);
  ctx.restore();
}

function drawOverlay() {
  if (state.mode === "playing" || isFinishLanding()) return;

  if (state.introGateOpen) {
    drawIntroGate(Date.now());
    return;
  }

  if (state.mode === "start") {
    drawStartScene(Date.now());
    drawStartPromptCard(canvas.height / 2 + 160, "▶ Start");
    ctx.textAlign = "start";
    return;
  }

  if (state.mode === "title") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    drawSausageText(levelRuntime.name, canvas.width / 2, canvas.height / 2 + 8, 82);
    const tags = [];
    if (levelRuntime.house) tags.push("Bath Time");
    if (levelRuntime.backyard) tags.push("Backyard", "12:00 noon");
    if (levelRuntime.water) tags.push("Swim");
    if (levelRuntime.moon) tags.push("Moon");
    if (levelRuntime.cloud) tags.push("Clouds");
    if (levelRuntime.tunnel) tags.push("Tunnel");
    if (levelRuntime.volcano) tags.push("Volcano");
    if (levelRuntime.giantEnemies) tags.push("Big Corgis");
    if (levelRuntime.dark) tags.push("Lights");
    if (levelRuntime.boss) tags.push("Boss");
    if (tags.length) {
      drawCenteredChipRow(canvas.height / 2 + 46, tags, {
        font: "bold 15px 'Roboto', system-ui",
        paddingX: 14,
        height: 30,
        gap: 10,
        bg: "rgba(9, 22, 44, 0.82)",
        border: "rgba(159, 229, 255, 0.34)",
        color: "#f4fbff",
      });
    }
    drawStartPromptCard(canvas.height / 2 + 102, "▶ Press Start", "Enter / Space / W / ↑ or tap ▲");
    ctx.textAlign = "start";
    return;
  }

  if (state.mode === "celebrating") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#d9fbff";
    drawSausageText(`${levelRuntime.name} CLEAR!`, canvas.width / 2, 126, 66);
    ctx.textAlign = "start";
    return;
  }

  if (state.mode === "paused") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    drawSausageText("PAUSED", canvas.width / 2, canvas.height / 2 - 82, 78);
    ctx.font = "22px 'Roboto', 'Roboto', system-ui";
    if (state.pauseMenu === "main") {
      const sel = state.pauseOptionIndex || 0;
      const cardW = 330;
      const cardH = 58;
      const cardX = canvas.width / 2 - cardW / 2;
      const firstY = canvas.height / 2 - 44;
      const options = [
        ["Continue", "Jump straight back into the level."],
        ["Options", "Adjust music and sound effects."],
      ];
      options.forEach(([label, subtitle], i) => {
        drawPauseMenuOption(cardX, firstY + i * 68, cardW, cardH, label, subtitle, sel === i);
      });
      ctx.font = "17px 'Roboto', system-ui";
      ctx.fillStyle = "#d9fbff";
      ctx.fillText("↑/↓ select • Enter confirm • P/Esc resume", canvas.width / 2, canvas.height / 2 + 98);
      ctx.font = "15px 'Roboto', system-ui";
      ctx.fillStyle = "#b8eef6";
      ctx.fillText("Touch: ◀/▶ choose • ▲ confirm • PAUSE resume", canvas.width / 2, canvas.height / 2 + 122);
    } else {
      const musicSelected = state.pauseOptionIndex === 0;
      const sfxSelected = state.pauseOptionIndex === 1;
      drawPauseSlider(canvas.width / 2 - 110, canvas.height / 2 - 22, AUDIO.musicVol, "Music", musicSelected);
      drawPauseSlider(canvas.width / 2 - 110, canvas.height / 2 + 22, AUDIO.sfxVol, "SFX", sfxSelected);
      ctx.font = "17px 'Roboto', system-ui";
      ctx.fillStyle = "#d9fbff";
      ctx.fillText("Enter: Save • Esc/B: Back • ←/→ adjust", canvas.width / 2, canvas.height / 2 + 54);
      ctx.font = "15px 'Roboto', system-ui";
      ctx.fillStyle = "#b8eef6";
      ctx.fillText("Touch: BARK switches row • ◀/▶ adjust • ▲ save", canvas.width / 2, canvas.height / 2 + 78);
    }
    ctx.textAlign = "start";
    return;
  }

  if (state.mode === "dead") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    drawSausageText("YOU FAINTED", canvas.width / 2, canvas.height / 2 - 88, 70, SAUSAGE_COLORS.ketchup);
    ctx.font = "20px 'Roboto', 'Roboto', system-ui";
    drawFaintedLivesRow(canvas.height / 2 - 46);
    ctx.fillText(`C to Continue (${state.levelRespawnsLeft} left) • Q to Quit`, canvas.width / 2, canvas.height / 2 - 16);
    ctx.font = "18px 'Roboto', 'Roboto', system-ui";
    ctx.fillStyle = "#d9fbff";
    ctx.fillText("Touch: tap ▲ to continue or BARK to quit", canvas.width / 2, canvas.height / 2 + 10);
    drawRunSnapshotCard(levelRuntime, {
      title: `${levelRuntime.name} recovery snapshot`,
      y: canvas.height / 2 + 32,
      accent: "rgba(255, 205, 132, 0.36)"
    });
    drawDeadDog(canvas.width / 2, canvas.height / 2 + 196);
    ctx.textAlign = "start";
    return;
  }

  if (state.mode === "gameover") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    drawSausageText("GAME OVER", canvas.width / 2, canvas.height / 2 - 62, 78, SAUSAGE_COLORS.ketchup);
    ctx.font = "20px 'Roboto', 'Roboto', system-ui";
    ctx.fillText("No continues left this run.", canvas.width / 2, canvas.height / 2 - 26);
    ctx.fillText("Keyboard: Q / Enter / Space to restart", canvas.width / 2, canvas.height / 2);
    ctx.font = "18px 'Roboto', 'Roboto', system-ui";
    ctx.fillStyle = "#d9fbff";
    ctx.fillText("Touch: tap ▲ to restart from the title screen", canvas.width / 2, canvas.height / 2 + 26);
    drawRunSnapshotCard(levelRuntime, {
      title: `${levelRuntime.name} final snapshot`,
      y: canvas.height / 2 + 48,
      accent: "rgba(255, 159, 159, 0.36)",
      footer: "Restart begins a fresh run from Level 1.",
      showAbilities: false
    });
    drawDeadDog(canvas.width / 2, canvas.height / 2 + 200);
    ctx.textAlign = "start";
    return;
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  drawSausageText(state.mode === "won" ? "ALL LEVELS CLEAR!" : "YOU LOST", canvas.width / 2, canvas.height / 2 - 14, 76);
  ctx.font = "22px 'Roboto', 'Roboto', system-ui";
  ctx.fillText("Press R (or tap ▲) to restart", canvas.width / 2, canvas.height / 2 + 30);
  ctx.textAlign = "start";
}

function drawWindGustEffects(level, now) {
  if (!level.windGusts || state.mode !== "playing") return;
  const gustActive = now < level.windGustUntil;
  const timeUntilGust = level.windNextAt - now;
  const warning = timeUntilGust > 0 && timeUntilGust <= WIND_WARNING_MS;
  ctx.save();

  // Scatter leaves along the ground, even during the longer calm periods.
  for (let i = 0; i < 32; i++) {
    const x = ((i * 91 - state.cameraX * 0.9) % (canvas.width + 40) + canvas.width + 40) % (canvas.width + 40) - 20;
    const y = canvas.height - 26 - (i % 4) * 4;
    ctx.save();
    ctx.globalAlpha = 0.58;
    ctx.translate(x, y);
    ctx.rotate((i % 5) * 0.22 - 0.4);
    ctx.fillStyle = ["#d99645", "#a9bd61", "#c86e43"][i % 3];
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-1, -9, 12, -2);
    ctx.quadraticCurveTo(5, 8, -11, 0);
    ctx.fill();
    ctx.restore();
  }

  if (!gustActive && !warning) {
    ctx.restore();
    return;
  }

  const span = canvas.width + 100;
  const speed = gustActive ? 0.56 : 0.18;
  const leafCount = gustActive ? 38 : 14;
  for (let i = 0; i < leafCount; i++) {
    const travel = (now * speed + i * 71) % span;
    const x = canvas.width + 50 - travel;
    const liftPhase = ((now * (gustActive ? 0.00042 : 0.0002) + i * 0.19) % 1 + 1) % 1;
    const y = canvas.height - 30 - liftPhase * (gustActive ? 285 : 75) + Math.sin(now * 0.006 + i) * 9;
    const sway = Math.sin(now * 0.006 + i * 1.3) * 0.7;
    ctx.save();
    ctx.globalAlpha = gustActive ? 0.88 : 0.48;
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.fillStyle = ["#d99645", "#a9bd61", "#c86e43", "#e4b04e"][i % 4];
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-1, -9, 12, -2);
    ctx.quadraticCurveTo(5, 8, -11, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 237, 190, 0.72)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(9, -2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawCasinoAshtray(tray, now) {
  const x = tray.x;
  const y = tray.y;
  ctx.save();
  ctx.fillStyle = "#302b36";
  ctx.beginPath();
  ctx.ellipse(x + 15, y, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#aaa3ac";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#746d77";
  ctx.fillRect(x + 3, y - 5, 24, 5);
  ctx.save();
  ctx.translate(x + 13, y - 8);
  ctx.rotate(-0.15);
  ctx.fillStyle = "#f2dfc7";
  ctx.fillRect(0, -3, 23, 5);
  ctx.fillStyle = "#e04d38";
  ctx.fillRect(18, -3, 5, 5);
  ctx.shadowColor = "#ff7648";
  ctx.shadowBlur = 8;
  ctx.fillStyle = "#ffd675";
  ctx.fillRect(18, -2, 2, 3);
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const phase = ((now * 0.0007 + i * 0.34 + tray.x * 0.003) % 1 + 1) % 1;
    const smokeX = x + 24 + Math.sin(phase * Math.PI * 3 + i) * 6;
    const smokeY = y - 12 - phase * 46 - i * 5;
    ctx.globalAlpha = (1 - phase) * 0.3;
    ctx.fillStyle = "#d7d2dc";
    ctx.beginPath();
    ctx.arc(smokeX, smokeY, 3 + phase * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- Storm level sky: a rotating funnel, its wall cloud and the debris it lifts ---
const TORNADO_TOP = 84;
const TORNADO_GROUND = 398;
const TORNADO_HALF_WIDTH = 190;
const TORNADO_SCALE = 2; // canvas pixels per computed pixel
const STORM_CLOUD_SCALE = 4;
const STORM_CLOUD_HEIGHT = 208;
const STORM_SKY_FRAME_MS = 33;
let stormNoise = null;
let tornadoBuffer = null;
let stormCloudBuffer = null;

// 256x256 fractal noise that tiles in both directions, values 0 to 1.
function getStormNoise() {
  if (stormNoise) return stormNoise;
  const size = 256;
  const out = new Float32Array(size * size);
  let amp = 0.5;
  for (let cells = 8; cells <= 128; cells *= 2) {
    const lattice = new Float32Array(cells * cells);
    for (let i = 0; i < lattice.length; i++) {
      const r = Math.sin((i + 1) * 12.9898 + cells * 78.233) * 43758.5453;
      lattice[i] = r - Math.floor(r);
    }
    const step = size / cells;
    for (let y = 0; y < size; y++) {
      const y0 = Math.floor(y / step);
      const y1 = (y0 + 1) % cells;
      let fy = y / step - y0;
      fy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < size; x++) {
        const x0 = Math.floor(x / step);
        const x1 = (x0 + 1) % cells;
        let fx = x / step - x0;
        fx = fx * fx * (3 - 2 * fx);
        const top = lattice[y0 * cells + x0] * (1 - fx) + lattice[y0 * cells + x1] * fx;
        const bottom = lattice[y1 * cells + x0] * (1 - fx) + lattice[y1 * cells + x1] * fx;
        out[y * size + x] += (top * (1 - fy) + bottom * fy) * amp;
      }
    }
    amp *= 0.5;
  }
  let min = Infinity;
  let max = -Infinity;
  for (const v of out) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - min) / (max - min);
  stormNoise = out;
  return out;
}

function sampleStormNoise(noise, x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const x0 = xi & 255;
  const x1 = (xi + 1) & 255;
  const row0 = (yi & 255) << 8;
  const row1 = ((yi + 1) & 255) << 8;
  const top = noise[row0 + x0] + (noise[row0 + x1] - noise[row0 + x0]) * fx;
  const bottom = noise[row1 + x0] + (noise[row1 + x1] - noise[row1 + x0]) * fx;
  return top + (bottom - top) * fy;
}

function stormSmoothstep(from, to, value) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function makeStormBuffer(width, height) {
  const buffer = document.createElement("canvas");
  buffer.width = width;
  buffer.height = height;
  const context = buffer.getContext("2d");
  return { canvas: buffer, context, image: context.createImageData(width, height), drawnAt: -Infinity };
}

// Sideways offset of the funnel at height v (0 at the cloud, 1 at the ground).
function tornadoBend(v, now) {
  const t = now * 0.001;
  return (
    -34 * v * v +
    Math.sin(v * 3.4 - t * 0.75) * 13 * v +
    Math.sin(v * 7.5 - t * 1.3) * 4 * v +
    Math.sin(t * 0.31) * 12 * v
  );
}

function tornadoRadius(v) {
  return 13 + 34 * Math.pow(1 - v, 1.15) + 74 * Math.pow(1 - v, 5);
}

function drawStormClouds(tornadoX, now) {
  const width = Math.ceil(canvas.width / STORM_CLOUD_SCALE);
  const height = STORM_CLOUD_HEIGHT / STORM_CLOUD_SCALE;
  if (!stormCloudBuffer) stormCloudBuffer = makeStormBuffer(width, height);
  const buffer = stormCloudBuffer;

  // Pale light under the cloud base, so the funnel reads as a silhouette.
  ctx.save();
  const glow = ctx.createRadialGradient(tornadoX - 30, 300, 20, tornadoX - 30, 300, 430);
  glow.addColorStop(0, "rgba(176, 190, 184, 0.5)");
  glow.addColorStop(0.5, "rgba(142, 160, 162, 0.24)");
  glow.addColorStop(1, "rgba(120, 140, 150, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (Math.abs(now - buffer.drawnAt) >= STORM_SKY_FRAME_MS) {
    buffer.drawnAt = now;
    const noise = getStormNoise();
    const data = buffer.image.data;
    const drift = (now * 0.0035) % 256;
    for (let py = 0; py < height; py++) {
      const y = py * STORM_CLOUD_SCALE;
      for (let px = 0; px < width; px++) {
        const dx = px * STORM_CLOUD_SCALE - tornadoX;
        // The base sags into a wall cloud above the funnel.
        const wall = Math.exp(-(dx * dx) / 26000);
        const big = sampleStormNoise(noise, dx * 0.13 - drift, y * 0.34);
        const fine = sampleStormNoise(noise, dx * 0.34 - drift * 2, y * 0.8 + 90);
        const base = 92 + wall * 46 + (big - 0.5) * 78 + (fine - 0.5) * 26;
        const alpha = 1 - stormSmoothstep(base - 34, base + 22, y);
        const light = Math.max(0, Math.min(1, 0.1 + (big * 0.62 + fine * 0.38) * 0.95 - wall * 0.12 - (y / 150) * 0.12));
        const i = (py * width + px) * 4;
        data[i] = 20 + light * 72;
        data[i + 1] = 27 + light * 76;
        data[i + 2] = 40 + light * 78;
        data[i + 3] = alpha * 245;
      }
    }
    buffer.context.putImageData(buffer.image, 0, 0);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(buffer.canvas, 0, 0, width * STORM_CLOUD_SCALE, STORM_CLOUD_HEIGHT);
  ctx.restore();
}

// Each pixel is mapped onto the surface of a turning column, so the cloud texture
// wraps around the funnel instead of sliding across it.
function paintTornadoBuffer(buffer, now) {
  const noise = getStormNoise();
  const { width, height } = buffer.canvas;
  const data = buffer.image.data;
  const spin = (now * 0.05) % 256;
  const rise = (now * 0.012) % 256;
  const span = TORNADO_GROUND - TORNADO_TOP;
  data.fill(0);
  for (let py = 0; py < height; py++) {
    const y = py * TORNADO_SCALE;
    const v = Math.min(1, y / span);
    const center = TORNADO_HALF_WIDTH + tornadoBend(v, now);
    const radius = tornadoRadius(v);
    const topFade = stormSmoothstep(0, 0.17, v);
    const dirt = stormSmoothstep(0.5, 1, v);
    // Dust skirt: a wider, looser column around the point of contact.
    const lift = (span - y) / 122;
    const skirtRadius = lift < 1 ? 42 + 66 * Math.sqrt(Math.max(0, 1 - Math.abs(lift - 0.26) / 0.8)) : 0;
    const reach = Math.max(radius * 1.45, skirtRadius);
    const from = Math.max(0, Math.floor((center - reach) / TORNADO_SCALE));
    const to = Math.min(width - 1, Math.ceil((center + reach) / TORNADO_SCALE));
    for (let px = from; px <= to; px++) {
      const dx = px * TORNADO_SCALE - center;
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      const u = dx / radius;
      if (Math.abs(u) < 1.45) {
        const turn = Math.asin(Math.max(-1, Math.min(1, u / 1.45))) * 40;
        const bands = sampleStormNoise(noise, turn * 0.8 - spin, y * 0.62 + turn * 0.5 + rise);
        const wisps = sampleStormNoise(noise, turn * 1.7 - spin * 2, y * 1.25 + turn * 0.9 + rise * 2);
        const edge = 0.98 + (bands - 0.5) * 0.42 + (wisps - 0.5) * 0.34;
        a = (1 - stormSmoothstep(edge - 0.3, edge + 0.1, Math.abs(u))) * topFade * 0.97;
        const round = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
        const shade = Math.max(0, Math.min(1, 0.34 - u * 0.27 + (bands - 0.5) * 0.85 + (wisps - 0.5) * 0.4 - (1 - round) * 0.08));
        r = 22 + shade * (98 + dirt * 22);
        g = 28 + shade * (102 + dirt * 4);
        b = 38 + shade * (104 - dirt * 22);
      }
      if (skirtRadius > 0) {
        const s = dx / skirtRadius;
        if (Math.abs(s) < 1) {
          const turn = Math.asin(s) * 46;
          const puff = sampleStormNoise(noise, turn - spin, y * 0.9 + rise * 2 + 40);
          const grain = sampleStormNoise(noise, turn * 2.2 - spin * 2, y * 2 + rise * 4);
          const body = (1 - s * s) * stormSmoothstep(1, 0.45, lift);
          const dust = Math.min(0.92, stormSmoothstep(0.3, 0.85, body * 0.75 + (puff - 0.5) * 0.95 + (grain - 0.5) * 0.3));
          const shade = Math.max(0, Math.min(1, 0.36 - s * 0.24 + (puff - 0.5) * 0.7 + (grain - 0.5) * 0.35));
          const out = dust + a * (1 - dust);
          if (out > 0) {
            const mix = dust / out;
            r += (44 + shade * 104 - r) * mix;
            g += (41 + shade * 92 - g) * mix;
            b += (42 + shade * 76 - b) * mix;
            a = out;
          }
        }
      }
      const i = (py * width + px) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = a * 255;
    }
  }
  buffer.context.putImageData(buffer.image, 0, 0);
}

// Planks, branches and scraps circling the funnel; front selects the near half of each orbit.
function drawTornadoDebris(tornadoX, now, front) {
  const span = TORNADO_GROUND - TORNADO_TOP;
  for (let i = 0; i < 46; i++) {
    const seed = (i * 0.61803) % 1;
    const seed2 = (i * 0.41421 + 0.13) % 1;
    const climb = (now * (0.000035 + seed2 * 0.00005) + seed) % 1;
    const v = 1 - climb * climb * 0.72;
    const angle = i * i * 1.7 + now * (0.0021 + seed * 0.0016);
    const depth = Math.sin(angle);
    if (depth > 0 !== front) continue;
    const orbit = tornadoRadius(v) * (1.15 + seed2 * 0.5) + (1 - climb) * 48 * seed;
    const x = tornadoX + tornadoBend(v, now) + Math.cos(angle) * orbit;
    const y = TORNADO_TOP + v * span + depth * orbit * 0.16 - 6;
    ctx.save();
    ctx.globalAlpha = Math.min(1, climb * 8, (1 - climb) * 5) * (front ? 0.9 : 0.5);
    ctx.translate(x, y);
    ctx.rotate(angle * 1.7 + i);
    ctx.fillStyle = i % 3 === 0 ? "#4a3a2c" : "#1c222b";
    const size = 1 + seed * 1.6;
    if (i % 6 === 0) {
      ctx.fillRect(-5, -1, 10, 2);
    } else if (i % 6 === 3) {
      ctx.fillRect(-4.5, -0.6, 9, 1.2);
      ctx.rotate(0.8);
      ctx.fillRect(0, -0.5, 4, 1);
    } else {
      ctx.fillRect(-size, -size * 0.6, size * 2, size * 1.2);
    }
    ctx.restore();
  }
}

function drawTornado(tornadoX, now) {
  if (!tornadoBuffer) {
    tornadoBuffer = makeStormBuffer(
      (TORNADO_HALF_WIDTH * 2) / TORNADO_SCALE,
      Math.ceil((TORNADO_GROUND - TORNADO_TOP) / TORNADO_SCALE),
    );
  }
  const buffer = tornadoBuffer;
  if (Math.abs(now - buffer.drawnAt) >= STORM_SKY_FRAME_MS) {
    buffer.drawnAt = now;
    paintTornadoBuffer(buffer, now);
  }
  drawTornadoDebris(tornadoX, now, false);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    buffer.canvas,
    tornadoX - TORNADO_HALF_WIDTH,
    TORNADO_TOP,
    buffer.canvas.width * TORNADO_SCALE,
    buffer.canvas.height * TORNADO_SCALE,
  );
  ctx.restore();
  drawTornadoDebris(tornadoX, now, true);
}

function drawStormRain(level, now) {
  if (!level.storm) return;
  const elapsed = level.stormStartedAt ? Math.max(0, now - level.stormStartedAt) : 0;
  const intensity = Math.min(1, elapsed / STORM_RAMP_MS);
  const count = 12 + Math.round(intensity * 68);
  ctx.save();
  ctx.strokeStyle = `rgba(202, 220, 244, ${0.22 + intensity * 0.38})`;
  ctx.lineWidth = 1 + intensity * 0.5;
  for (let i = 0; i < count; i++) {
    const x = ((i * 83 + now * (0.045 + intensity * 0.12)) % (canvas.width + 30)) - 15;
    const y = (i * 47 + now * (0.09 + intensity * 0.2)) % (canvas.height + 24) - 12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5 - intensity * 3, y + 13 + intensity * 9);
    ctx.stroke();
  }
  ctx.restore();
}

function render() {
  const level = levelRuntime;
  const now = Date.now();
  renderRunSummary(level);
  renderLaunchStatus();
  const shaking = now < state.shakeUntil ? state.shakeIntensity : 0;
  const shakeX = shaking ? Math.random() * shaking * 2 - shaking : 0;
  const shakeY = shaking ? Math.random() * shaking * 2 - shaking : 0;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.filter = "none";
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawParallax();

  ctx.save();
  ctx.translate(-state.cameraX, -state.cameraY);

  for (const pool of level.lavaPools || []) drawLavaPool(pool);
  if (level.water) drawWaterBorders();
  if (!level.mail) for (const p of level.platforms) drawPlatform(p);
  const lair = isCorgiLair(level);
  if (lair) for (const p of level.platforms) drawLairFurOnPlatform(level, p);
  drawCircusProps(level, now);
  if (level.yard) drawYardGround(level);
  for (const tray of level.ashtrays || []) drawCasinoAshtray(tray, now);
  for (const burst of state.dirtBursts) {
    ctx.fillStyle = burst.color;
    ctx.beginPath();
    ctx.arc(burst.x, burst.y, burst.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.swimBubbles.length) drawSwimBubbles(now);
  for (const s of level.spikes) {
    if (level.house) drawToyBricks(s);
    else if (level.yard) drawRoseBush(s);
    else if (level.fair) drawPitchforks(s);
    else drawSpike(s);
  }
  for (const b of level.bones) drawBone(b);
  for (const pw of level.paws || []) if (!pw.taken) drawGiantPaw(pw, Date.now());
  for (const h of level.hearts || []) drawHeartPickup(h);
  for (const c of level.capes || []) drawCapePickup(c);
  for (const t of level.toys || []) drawToy(t);
  for (const light of level.lightSwitches || []) drawLightSwitch(light);
  for (const s of level.sirens || []) drawSiren(s);
  for (const e of level.enemies) {
    if (e.dead) continue;
    if (lair) drawWithLairRim(e, () => drawEnemy(e));
    else {
      if (level.casino && e.kind === "mole" && !e.dying) drawCasinoGlow(e);
      drawEnemy(e);
    }
  }
  if (!level.mail) drawBoss(level.boss);
  for (const wave of state.combat.barkWaves) drawBarkWave(wave);
  for (const p of state.bossProjectiles) drawBossProjectile(p);
  if (state.toyProjectile) drawToyProjectile(state.toyProjectile);
  drawFlag(level.finishFlag);
  if (level.fair) drawFairPickups(level);
  drawPawAura(state.dog);
  if (level.casino) {
    drawCasinoGlow(state.dog);
  }
  // In the dark, Henry is drawn once, on top of the darkness overlay.
  if (level.mail) {
    drawMailDog(level);
    drawMailEffects(level);
  } else if (lair) drawWithLairRim(state.dog, () => drawCircusAwareDog(level));
  else if (!isLevelDark(level, now)) drawCircusAwareDog(level);
  if (level.bath) drawBathFront(level, now);
  if (level.yard) drawStinkClouds(level.yard);
  if (level.fair) drawFairFront(level);
  drawHeadBump(now);
  drawCircusHoopFronts(level, now);
  drawCircusBallAndTimer(level, now);

  ctx.restore();

  if (lair) drawLairAir(level, now);
  drawDarknessOverlay(level);
  drawWindGustEffects(level, now);
  drawStormRain(level, now);
  if (level.night) {
    ctx.save();
    ctx.fillStyle = "rgba(3, 7, 20, 0.2)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  if (level.moon && state.mode === "playing" && state.dog.y + state.dog.h < 0) {
    const markerX = Math.max(14, Math.min(canvas.width - 14, state.dog.x + state.dog.w / 2 - state.cameraX));
    ctx.save();
    ctx.globalAlpha = Math.floor(now / 300) % 2 === 0 ? 1 : 0.35;
    ctx.fillStyle = "#ffe27a";
    ctx.strokeStyle = "rgba(8, 17, 35, 0.95)";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255, 226, 122, 0.9)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(markerX, 3);
    ctx.lineTo(markerX - 10, 19);
    ctx.lineTo(markerX + 10, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  if (isLevelDark(level, now)) {
    ctx.save();
    ctx.translate(-state.cameraX, 0);
    drawDarkDogGlow(state.dog);
    drawDachshund(state.dog);
    ctx.restore();
  }

  if (state.sirenOverlayUntil > Date.now()) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    drawSausageText("NOON SIREN!", canvas.width / 2, canvas.height / 2 - 20, 80, SAUSAGE_COLORS.ketchup);
    ctx.font = "20px 'Roboto', system-ui";
    ctx.fillText("Throw the toy to defeat the paralyzing howl-inducing machine!", canvas.width / 2, canvas.height / 2 + 24);
    ctx.restore();
  }

  drawLivesHUD();

  if (state.barkBlast) {
    const elapsed = now - state.barkBlast.startedAt;
    const progress = Math.min(1, elapsed / state.barkBlast.duration);
    const cx = state.dog.x + state.dog.w * 0.5 - state.cameraX;
    const cy = state.dog.y + state.dog.h * 0.5 - state.cameraY;
    drawSuperBarkWaves(cx, cy, progress);
    if (elapsed >= state.barkBlast.duration) state.barkBlast = null;
  }

  const cooldownLeft = Math.max(0, state.combat.barkCooldownUntil - Date.now());
  const capeLeft = Math.max(0, state.capeUntil - Date.now());

  drawBonesHUD(state.totalBones, state.bonesCollected);

  drawMobilePortalChip();
  drawMobileTouchGuide();

  if (level.bath) drawBathHUD(level.bath);
  if (level.yard) drawMolesHUD(level);
  if (level.fair) drawFairHUD(level.fair);

  if (level.mail) {
    drawMailHUD(level);
  } else if (level.boss) {
    const boss = level.boss;
    const barW = 320;
    const barH = 16;
    const margin = 18;
    const containerH = 52;
    const barX = canvas.width - barW - margin;
    const barY = canvas.height - containerH - margin;
    const hpRatio = boss.dead ? 0 : Math.max(0, boss.health / boss.maxHealth);

    ctx.save();
    ctx.textAlign = "left";
    ctx.font = "16px 'Roboto', system-ui";

    ctx.fillStyle = "rgba(20,20,28,0.72)";
    ctx.fillRect(barX - 12, barY - 10, barW + 24, containerH);
    ctx.strokeStyle = boss.phase2 ? "#ff8d4d" : "#ffd9a3";
    ctx.lineWidth = 2;
    ctx.strokeRect(barX - 12, barY - 10, barW + 24, containerH);

    ctx.fillStyle = "#fff2d6";
    ctx.fillText(`${boss.name}${boss.phase2 ? " • PHASE 2" : ""}`, barX, barY + 2);

    ctx.fillStyle = "#3a2c2c";
    ctx.fillRect(barX, barY + 10, barW, barH);
    const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    grad.addColorStop(0, boss.phase2 ? "#ff5f4f" : "#ff8a62");
    grad.addColorStop(1, boss.phase2 ? "#ffb347" : "#ffd36f");
    ctx.fillStyle = grad;
    ctx.fillRect(barX, barY + 10, barW * hpRatio, barH);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.strokeRect(barX, barY + 10, barW, barH);

    ctx.fillStyle = "#ffe8cb";
    const telegraphText = Date.now() < boss.telegraphUntil ? ` • Telegraph: ${boss.telegraphType}` : "";
    const defeatedText = boss.dead ? "DEFEATED" : `${Math.max(0, boss.health)}/${boss.maxHealth}`;
    ctx.fillText(`HP ${defeatedText}${telegraphText}`, barX, barY + 39);

    ctx.restore();
  }

  drawOverlay();

  if (state.invincibilityNoticeUntil > now) {
    ctx.save();
    ctx.font = "bold 22px 'Roboto', system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const notice = state.cheatNotice;
    const noticeWidth = ctx.measureText(notice).width + 34;
    const noticeX = (canvas.width - noticeWidth) / 2;
    const noticeY = 54;
    ctx.fillStyle = "rgba(8, 24, 37, 0.94)";
    ctx.strokeStyle = "rgba(137, 255, 183, 0.9)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(90, 255, 154, 0.5)";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.roundRect(noticeX, noticeY, noticeWidth, 42, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d9ffe5";
    ctx.shadowBlur = 0;
    ctx.fillText(notice, canvas.width / 2, noticeY + 21);
    ctx.restore();
  }

  const barkBtn = document.getElementById("btn-bark");
  if (barkBtn) {
    const barkCoolingDown = cooldownLeft > 0;
    barkBtn.textContent = barkCoolingDown ? `BARK ${Math.ceil(cooldownLeft / 1000)}` : "BARK";
    barkBtn.classList.toggle("cooldown", barkCoolingDown);
    barkBtn.setAttribute("aria-label", barkCoolingDown ? `Super bark recharging, ${Math.ceil(cooldownLeft / 1000)} seconds left` : "Super bark attack");
    barkBtn.title = barkCoolingDown ? `Super bark recharging: ${Math.ceil(cooldownLeft / 1000)}s left` : "Super bark ready";
    if (mobileBarkCaptionEl) {
      mobileBarkCaptionEl.textContent = barkCoolingDown ? "Cooldown" : "Attack";
    }
  }

  const pauseBtn = document.getElementById("btn-pause");
  if (pauseBtn) {
    const paused = state.mode === "paused";
    const pauseAvailable = state.mode === "playing" || paused;
    pauseBtn.textContent = paused ? "RESUME" : pauseAvailable ? "PAUSE" : "RUN FIRST";
    pauseBtn.classList.toggle("paused", paused);
    pauseBtn.disabled = !pauseAvailable;
    pauseBtn.dataset.state = paused ? "paused" : pauseAvailable ? "ready" : "locked";
    const pauseLabel = paused ? "Resume run" : pauseAvailable ? "Pause run" : "Pause locked until a run starts";
    pauseBtn.setAttribute("aria-label", pauseLabel);
    pauseBtn.title = pauseLabel;
    if (mobilePauseCaptionEl) {
      mobilePauseCaptionEl.textContent = pauseAvailable ? "Pause / resume" : "Pause locked";
    }
  }

  const previewLevel =
    state.mode === "start"
      ? LEVELS[0]
      : LEVELS[Math.max(0, Math.min(LEVELS.length - 1, state.currentLevelIndex || 0))] || LEVELS[0];
  const previewLevelNumber = LEVELS.indexOf(previewLevel) + 1;
  const previewStage = levelSelectStageText(previewLevel);
  const previewGoal = levelSelectGoalPreview(previewLevel);
  const previewStageIcon = levelSelectStageIcon(previewLevel);
  const previewTheme = levelSelectThemeKey(previewLevel);

  if (startDesktopBtn) {
    let label = "Run live";
    let hint = "Run is already in progress";
    let aria = "Run already in progress";
    let disabled = true;
    let shortcut = "";

    if (state.mode === "start") {
      label = `${previewStageIcon} Start Level ${previewLevelNumber}`;
      hint = `Start from the title screen with a click or press Enter / Space / W / ↑`;
      aria = `Start Level ${previewLevelNumber} from the title screen with Enter, Space, W, or Arrow Up`;
      disabled = false;
      shortcut = "Enter / Space / W / ↑";
    } else if (state.mode === "paused") {
      label = "Resume run";
      hint = "Resume the paused run with a click";
      aria = "Resume paused run";
      disabled = false;
      shortcut = "P / Esc";
    } else if (state.mode === "title") {
      label = `${previewStageIcon} Start Level ${previewLevelNumber}`;
      hint = `Launch ${previewLevel.name} now with a click or press Enter / Space / W / ↑`;
      aria = `Start ${previewLevel.name} now with Enter, Space, W, or Arrow Up`;
      disabled = false;
      shortcut = "Enter / Space / W / ↑";
    } else if (state.mode === "dead") {
      label = "Continue";
      hint = `Continue from faint state (${state.levelRespawnsLeft} left) with C, Enter, or Space`;
      aria = "Continue after fainting with C, Enter, or Space";
      disabled = false;
      shortcut = "C / Enter / Space";
    } else if (state.mode === "gameover") {
      label = "Restart run";
      hint = "Restart from Level 1 with Q, Enter, Space, or Esc after game over";
      aria = "Restart run after game over with Q, Enter, Space, or Escape";
      disabled = false;
      shortcut = "Q / Enter / Space";
    }

    startDesktopBtn.textContent = label;
    startDesktopBtn.dataset.shortcut = shortcut;
    startDesktopBtn.disabled = disabled;
    startDesktopBtn.dataset.state = state.mode;
    startDesktopBtn.dataset.theme = state.mode === "start" || state.mode === "title" ? previewTheme : "";
    startDesktopBtn.setAttribute("aria-label", aria);
    const hintEl = startDesktopBtn.parentElement?.querySelector(".utility-btn-hint");
    if (hintEl) hintEl.textContent = hint;

    if (startActionContextEl) {
      const showPreview = state.mode === "start" || state.mode === "title";
      const previewProgress = Math.max(0, Math.min(100, (previewLevelNumber / LEVELS.length) * 100));
      const previewText = `Level ${previewLevelNumber} · ${levelSelectStageIcon(previewLevel)} ${previewStage} · ${previewGoal.text}`;
      startActionContextEl.hidden = !showPreview;
      startActionContextEl.textContent = previewText;
      startActionContextEl.dataset.tone = runSummaryTheme(previewLevel).tone;
      startActionContextEl.dataset.theme = showPreview ? previewTheme : "";
      startActionContextEl.style.setProperty("--context-progress", showPreview ? `${previewProgress}%` : "0%");
      startActionContextEl.setAttribute(
        "aria-label",
        `Level ${previewLevelNumber} · ${levelSelectStageIcon(previewLevel)} ${previewStage} · ${previewGoal.label}. Preview start is ${Math.round(previewProgress)}% into the 20-level run.`
      );
      startActionContextEl.title = `Preview start: ${Math.round(previewProgress)}% into the 20-level run`;
    }
  }

  if (pauseDesktopBtn) {
    const paused = state.mode === "paused";
    const pauseAvailable = state.mode === "playing" || paused;
    pauseDesktopBtn.textContent = paused ? "Resume" : pauseAvailable ? "Pause" : "Pause locked";
    pauseDesktopBtn.dataset.shortcut = pauseAvailable ? "P / Esc" : "";
    pauseDesktopBtn.disabled = !pauseAvailable;
    pauseDesktopBtn.classList.toggle("paused", paused);
    const pauseLabel = paused
      ? "Resume game"
      : pauseAvailable
        ? "Pause game"
        : "Pause locked until the run starts";
    pauseDesktopBtn.setAttribute("aria-label", pauseLabel);
    pauseDesktopBtn.title = pauseLabel;
    const hintEl = pauseDesktopBtn.parentElement?.querySelector(".utility-btn-hint");
    if (hintEl) {
      hintEl.innerHTML = paused
        ? "Resume the run with a click or press <kbd>P</kbd> / <kbd>Esc</kbd>"
        : pauseAvailable
          ? "Stop or resume a run with a click or press <kbd>P</kbd> / <kbd>Esc</kbd>"
          : "Start a run to unlock pause and the <kbd>P</kbd> / <kbd>Esc</kbd> shortcut.";
    }
  }

  if (recoveryShortcutCalloutEl) {
    const showRecoveryShortcuts = state.mode === "dead" || state.mode === "gameover";
    recoveryShortcutCalloutEl.classList.toggle("hidden", !showRecoveryShortcuts);
    recoveryShortcutCalloutEl.setAttribute("aria-hidden", showRecoveryShortcuts ? "false" : "true");
  }

  if (audioBtn) {
    const muted = AUDIO.muted;
    const previewAudioLevel = state.mode === "start" || state.mode === "title" ? previewLevel : levelRuntime;
    const musicProfile = state.mode === "start" ? TITLE_MUSIC_PROFILE : levelMusicProfile(previewAudioLevel);
    const audioTheme = levelSelectThemeKey(previewAudioLevel);
    audioBtn.textContent = `${muted ? "🔇" : "🔊"} ${musicProfile.label}`;
    audioBtn.dataset.shortcut = "M";
    audioBtn.dataset.theme = audioTheme;
    audioBtn.classList.toggle("muted", muted);
    audioBtn.setAttribute(
      "aria-label",
      muted ? `Unmute ${musicProfile.description} and sound effects` : `Mute ${musicProfile.description} and sound effects`
    );
    audioBtn.title = muted ? `${musicProfile.label} muted` : `${musicProfile.label} ready`;
    const hintEl = audioBtn.parentElement?.querySelector(".utility-btn-hint");
    if (hintEl) {
      hintEl.textContent = muted
        ? `Click or press M to restore the ${musicProfile.description} and sound effects`
        : `Mute the ${musicProfile.description} and sound effects with one click or press M`;
    }
  }

  ctx.restore();
}

// ---- Level 2: bath, towels and zoomies ----
// The timers count updates, so they stop while the game is paused.
function createBath() {
  return {
    phase: "dry", // dry | wet | rolling | zoom
    ticks: 0, // left in the current phase
    clock: 0,
    inTub: false,
    rubbing: false,
    cameraFloor: HOUSE_DOWN,
    lead: 0.35, // how far across the screen Henry runs
    lift: 0, // smooths the hop from one stair to the next
    ripple: 0,
    bits: [], // drops, suds, carpet fluff, cardboard, towels
    puddles: [],
    hintAt: 0,
  };
}

function isSoggy(level) {
  return level.bath?.phase === "wet" || level.bath?.phase === "rolling";
}

function hasZoomies(level) {
  return level.bath?.phase === "zoom";
}

function houseTone(...args) {
  if (!AUDIO.muted) tone(...args);
}

function steerBathDog(bath, dog) {
  if (bath.phase === "wet") {
    dog.vx *= HOUSE_WET_SPEED;
  } else if (bath.phase === "rolling") {
    const center = HOUSE_TOWELS.x + HOUSE_TOWELS.w / 2 - dog.w / 2;
    dog.vx = Math.max(-5, Math.min(5, (center - dog.x) * 0.2));
    state.jumpBufferedUntil = 0;
    state.lastAirJumpConsumedAt = state.lastJumpTapAt;
  } else if (bath.phase === "zoom") {
    dog.vx = state.keys.down ? 0 : Math.sign(dog.vx) * HOUSE_ZOOM_SPEED;
  }
}

function addHouseBit(bath, kind, x, y, vx, vy, life, extra = {}) {
  if (bath.bits.length > 320) bath.bits.shift();
  bath.bits.push({ kind, x, y, vx, vy, life, age: 0, spin: Math.random() * 6, turn: (Math.random() - 0.5) * 0.4, size: 1, ...extra });
}

function smashHouseBoxes(level, dog) {
  if (!hasZoomies(level) || !dog.vx) return;
  for (const p of level.platforms) {
    if (!p.boxes || !p.active || !intersects(dog, p)) continue;
    p.active = false;
    const dir = Math.sign(dog.vx);
    for (let i = 0; i < 46; i++) {
      addHouseBit(level.bath, "box", p.x + Math.random() * p.w, p.y + 60 + Math.random() * (p.h - 60), dir * (4 + Math.random() * 14), -7 + Math.random() * 7, 90, {
        size: 8 + Math.random() * 20,
        color: ["#d6a266", "#c48d50", "#e5b97e"][i % 3],
      });
    }
    state.shakeUntil = Date.now() + 260;
    state.shakeIntensity = 7;
    playKillSound();
    houseTone(150, 220, "sawtooth", 0.05, 50);
    statusEl.textContent = `${level.name}: CRASH! Right through the boxes!`;
  }
}

function scatterToyBricks(level, pile, dog) {
  level.spikes = level.spikes.filter((s) => s !== pile);
  for (let i = 0; i < 14; i++) {
    addHouseBit(level.bath, "brick", pile.x + Math.random() * pile.w, pile.y, (Math.sign(dog.vx) || 1) * (3 + Math.random() * 12), -5 - Math.random() * 8, 80, {
      size: 9,
      color: TOY_BRICK_COLORS[i % TOY_BRICK_COLORS.length],
    });
  }
  houseTone(900, 90, "square", 0.02, 500);
}

// The stairs are real steps, but low enough that Henry trots up and down without jumping.
function climbHouseStairs(level, dog) {
  if (dog.vy < 0) return;
  const feet = dog.y + dog.h;
  let top = feet;
  for (const p of level.platforms) {
    if (p.stair && p.y < top && feet - p.y <= HOUSE_STAIRS.rise + 4 && intersects(dog, p)) top = p.y;
  }
  // The top step meets the upstairs floor.
  if (top === feet) return;
  level.bath.lift += feet - top;
  dog.y = top - dog.h;
  dog.vy = 0;
}

function descendHouseStairs(level, dog) {
  if (dog.onGround || dog.vy < 0) return;
  const feet = dog.y + dog.h;
  let step = null;
  for (const p of level.platforms) {
    if (!isPlatformSolid(p) || p.oneWay || dog.x >= p.x + p.w || dog.x + dog.w <= p.x) continue;
    if (p.y >= feet - 1 && p.y - feet <= HOUSE_STAIRS.rise + 2 && (!step || p.y < step.y)) step = p;
  }
  if (!step) return;
  level.bath.lift -= step.y - feet;
  dog.y = step.y - dog.h;
  dog.vy = 0;
  dog.onGround = true;
  state.lastGroundedAt = Date.now();
  state.superJumpUsed = false;
  state.supportingPlatform = step;
}

function splashInTub(level, dog) {
  const bath = level.bath;
  const cx = dog.x + dog.w / 2;
  for (let i = 0; i < 44; i++) {
    addHouseBit(bath, "drop", cx + (Math.random() - 0.5) * 90, HOUSE_TUB.water, (Math.random() - 0.5) * 11, -4 - Math.random() * 9, 70, { size: 2.5 + Math.random() * 3.5 });
  }
  for (let i = 0; i < 16; i++) {
    addHouseBit(bath, "suds", cx + (Math.random() - 0.5) * 200, HOUSE_TUB.water - 6, (Math.random() - 0.5) * 3, -1 - Math.random() * 2.5, 110, { size: 4 + Math.random() * 8 });
  }
  bath.ripple = 1;
  houseTone(520, 260, "sawtooth", 0.035, 90);
  setTimeout(() => houseTone(300, 200, "triangle", 0.04, 700), 110);
}

function updateBath(level, dog) {
  const bath = level.bath;
  const towels = HOUSE_TOWELS;
  const cx = dog.x + dog.w / 2;
  const feet = dog.y + dog.h;
  bath.clock += 1;
  bath.lift *= 0.72;
  bath.ripple *= 0.96;

  const inTub = cx > HOUSE_TUB.x + 10 && cx < HOUSE_TUB.x + HOUSE_TUB.w - 10 && feet > HOUSE_TUB.water + 2 && feet <= HOUSE_UP;
  if (inTub && !bath.inTub) {
    splashInTub(level, dog);
    if (bath.phase !== "wet") {
      bath.phase = "wet";
      state.superJumpFloatUntil = 0;
      statusEl.textContent = `${level.name}: Soaking wet! Henry hates this. Find the towels!`;
    }
  }
  bath.inTub = inTub;
  if (inTub && bath.clock % 9 === 0) {
    addHouseBit(bath, "suds", HOUSE_TUB.x + 40 + Math.random() * (HOUSE_TUB.w - 80), HOUSE_TUB.water - 8, (Math.random() - 0.5) * 0.8, -0.6 - Math.random(), 120, { size: 3 + Math.random() * 6 });
  }

  if (bath.phase === "wet" && !inTub) {
    if (bath.clock % 2 === 0) {
      addHouseBit(bath, "drop", dog.x + 6 + Math.random() * (dog.w - 8), dog.y + dog.h * (0.45 + Math.random() * 0.4), (Math.random() - 0.5) * 0.8, 0.4, 60, { size: 2 + Math.random() * 1.6 });
    }
    if (dog.onGround && bath.clock % 16 === 0) {
      bath.puddles.push({ x: cx + (Math.random() - 0.5) * 30, y: feet, r: 11 + Math.random() * 13, age: 0 });
      if (dog.vx) houseTone(190, 60, "triangle", 0.02, 120);
    }
    if (feet > HOUSE_UP - towels.h && feet <= HOUSE_UP && cx > towels.x + 15 && cx < towels.x + towels.w - 15) {
      bath.phase = "rolling";
      bath.ticks = HOUSE_ROLL_TICKS;
      bath.puddles = [];
      dog.vy = -8;
      dog.onGround = false;
      statusEl.textContent = `${level.name}: Towels! Roll, Henry, roll!`;
    }
  } else if (bath.phase === "rolling") {
    bath.ticks -= 1;
    if (bath.clock % 5 === 0) {
      addHouseBit(bath, "drop", cx + (Math.random() - 0.5) * 60, dog.y + 10, (Math.random() - 0.5) * 9, -3 - Math.random() * 4, 50, { size: 2.4 });
    }
    if (bath.clock % 22 === 0) {
      addHouseBit(bath, "towel", cx + (Math.random() - 0.5) * 80, dog.y, (Math.random() - 0.5) * 5, -6 - Math.random() * 3, 80, { size: 26, color: HOUSE_TOWEL_COLORS[Math.floor(Math.random() * HOUSE_TOWEL_COLORS.length)] });
      houseTone(260 + Math.random() * 120, 90, "triangle", 0.03, 420);
    }
    if (bath.ticks <= 0) {
      bath.phase = "zoom";
      bath.ticks = HOUSE_ZOOM_TICKS;
      playShortBarkSound();
      houseTone(260, 420, "sawtooth", 0.035, 1500);
      statusEl.textContent = `${level.name}: ZOOMIES! Run with ← →, hold ↓ to rub his face on the carpet`;
    }
  } else if (bath.phase === "zoom") {
    bath.ticks -= 1;
    const running = Math.abs(dog.vx) > 1;
    bath.rubbing = !running && dog.onGround;
    if (running && dog.onGround) {
      for (let i = 0; i < 2; i++) {
        addHouseBit(bath, "fluff", cx - Math.sign(dog.vx) * 30, feet - 3, -Math.sign(dog.vx) * Math.random() * 3, -0.6 - Math.random() * 1.8, 34, { size: 4 + Math.random() * 7, color: "#f4e6cf" });
      }
    } else if (bath.rubbing && bath.clock % 3 === 0) {
      addHouseBit(bath, "fluff", cx + dog.facing * (44 + Math.random() * 16), feet - 3, (Math.random() - 0.5) * 4, -1 - Math.random() * 2, 30, { size: 2 + Math.random() * 4, color: Math.random() > 0.5 ? "#d98a80" : "#f4e6cf" });
      if (bath.clock % 9 === 0) houseTone(150 + Math.random() * 90, 50, "sawtooth", 0.012, 110);
    }
    if (bath.ticks <= 0) {
      bath.phase = "dry";
      const blocked = level.platforms.some((p) => p.boxes && p.active);
      statusEl.textContent = `${level.name}: The zoomies wore off. ${blocked ? "Back to the tub for more!" : "Good dog."}`;
    }
  }
  if (bath.phase !== "zoom") bath.rubbing = false;

  if (bath.phase !== "zoom" && bath.clock > bath.hintAt) {
    const reach = { x: dog.x - 4, y: dog.y, w: dog.w + 8, h: dog.h };
    if (level.platforms.some((p) => p.boxes && p.active && intersects(reach, p))) {
      bath.hintAt = bath.clock + 120;
      statusEl.textContent = `${level.name}: The boxes won't budge. Only the zoomies can smash them: tub first, then towels!`;
    }
  }

  for (const bit of bath.bits) {
    bit.age += 1;
    bit.x += bit.vx;
    bit.y += bit.vy;
    bit.spin += bit.turn;
    if (bit.kind === "suds" || bit.kind === "fluff") bit.vx *= 0.96;
    else bit.vy += bit.kind === "towel" ? 0.22 : 0.42;
    if (bit.kind === "drop" && bit.vy > 0 && bit.y > houseFloorUnder(bit.x, bit.y)) bit.age = bit.life;
  }
  bath.bits = bath.bits.filter((bit) => bit.age < bit.life);
  for (const puddle of bath.puddles) puddle.age += 1;
  bath.puddles = bath.puddles.filter((puddle) => puddle.age < 420);
}

function houseFloorUnder(x, y) {
  if (y <= HOUSE_UP + 12 && (x < HOUSE_WELL_X || x > HOUSE_STAIRS_END)) return HOUSE_UP;
  return x > HOUSE_STAIRS.x ? houseStairLine(x) : HOUSE_DOWN;
}

// The slope through the front edges of the steps
function houseStairLine(x) {
  const along = Math.max(0, Math.min(HOUSE_STAIRS_END, x) - HOUSE_STAIRS.x);
  return HOUSE_DOWN - (along * HOUSE_STAIRS.rise) / HOUSE_STAIRS.run;
}

function followHouseDog(level, dog) {
  const bath = level.bath;
  const feet = dog.y + dog.h;
  if (dog.onGround) bath.cameraFloor = feet <= HOUSE_UP ? HOUSE_UP : state.supportingPlatform?.stair ? feet : HOUSE_DOWN;
  state.cameraY += (bath.cameraFloor - HOUSE_DOWN - state.cameraY) * 0.16;
  if (Math.abs(bath.cameraFloor - HOUSE_DOWN - state.cameraY) < 0.5) state.cameraY = bath.cameraFloor - HOUSE_DOWN;
  state.cameraY = Math.max(dog.y + dog.h + 40 - canvas.height, Math.min(dog.y - 90, state.cameraY));
  state.cameraY = Math.max(HOUSE_UP - HOUSE_DOWN, Math.min(0, state.cameraY));
  // Zooming left, look further left.
  bath.lead += ((hasZoomies(level) && dog.facing < 0 ? 0.57 : 0.35) - bath.lead) * 0.08;
  state.cameraX = Math.max(0, Math.min(level.worldWidth - canvas.width, dog.x - canvas.width * bath.lead));
}

// Draws Henry for every phase but the dry one. Returns false when the normal drawing should run.
function drawBathDog(bath, dog) {
  const now = Date.now();
  const zooming = bath.phase === "zoom" && Math.abs(dog.vx) > 1;
  const onStairs = dog.onGround && dog.x + dog.w > HOUSE_STAIRS.x && dog.x < HOUSE_STAIRS_END && dog.y + dog.h > HOUSE_UP - 1;
  if (bath.phase === "dry" && !onStairs && Math.abs(bath.lift) < 0.5) return false;

  ctx.save();
  if (now < state.invulnerableUntil && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha *= 0.45;
  ctx.translate(dog.x + dog.w / 2, dog.y + dog.h + bath.lift);
  if (onStairs) {
    const left = houseStairLine(dog.x + 10);
    const right = houseStairLine(dog.x + dog.w - 10);
    ctx.translate(dog.w / 2, -4);
    ctx.rotate(Math.atan2(right - left, dog.w - 20));
    ctx.translate(-dog.w / 2, 0);
  }
  ctx.scale(dog.facing < 0 ? -1 : 1, 1);

  const figure = {
    runPhase: bath.clock * (bath.phase === "wet" ? 0.17 : 0.33),
    moving: Math.abs(dog.vx) > 0.05,
    airborne: !dog.onGround,
    vy: dog.vy,
    barkFlash: now < state.combat.barkFlashUntil,
    now,
  };
  if (zooming) {
    drawZoomBlur(bath, dog, figure);
  } else if (bath.phase === "rolling") {
    // On his back, wriggling
    const t = bath.clock;
    const settled = dog.onGround;
    ctx.translate(Math.sin(t * 0.3) * 9, settled ? -27 : -18);
    ctx.rotate(Math.sin(t * 0.3 + 1) * 0.28);
    ctx.scale(1, settled ? (Math.sin(t * 0.14) > -0.75 ? -1 : 1) : Math.cos(t * 0.4));
    ctx.translate(-dog.w / 2, -18);
    drawHenryFigure({ ...figure, runPhase: t * 0.7, moving: true, airborne: false, wet: bath.ticks > HOUSE_ROLL_TICKS * 0.4, sneezing: false, wag: Math.sin(t * 0.9) });
  } else if (bath.rubbing) {
    const t = bath.clock * 0.62;
    ctx.translate(Math.sin(t) * 7 - dog.w / 2, -dog.h);
    drawHenryFigure({ ...figure, moving: false, airborne: false, rub: t, wag: Math.sin(bath.clock * 1.1) * 1.1 });
  } else {
    // A full-body shiver now and then while he is soaked
    const shiver = bath.phase === "wet" && bath.clock % 110 < 26 ? Math.sin(bath.clock * 2.2) * 1.8 : 0;
    ctx.translate(shiver - dog.w / 2, -dog.h);
    drawHenryFigure({ ...figure, wet: bath.phase === "wet", wag: now < state.barkWagUntil ? Math.sin(now * 0.11) : 0 });
  }
  ctx.restore();
  return true;
}

// Henry at full tilt: the figure is painted once, then smeared along his path.
let zoomFigure = null;
function drawZoomBlur(bath, dog, figure) {
  const pad = 30;
  const w = dog.w + pad * 2;
  const h = dog.h + pad * 2;
  zoomFigure ||= document.createElement("canvas");
  zoomFigure.width = w * 2;
  zoomFigure.height = h * 2;
  const screen = ctx;
  ctx = zoomFigure.getContext("2d");
  ctx.scale(2, 2);
  ctx.translate(pad, pad);
  drawHenryFigure({ ...figure, runPhase: bath.clock * 1.9, moving: true });
  ctx = screen;

  const alpha = ctx.globalAlpha;
  // Long streaks of coat colour behind him
  [["#211a17", -27, 9, 210], ["#4a382e", -19, 7, 250], ["#b8763a", -13, 4, 180], ["#211a17", -8, 5, 220], ["#d89a55", -25, 2.5, 150]].forEach(([color, y, thick, long], i) => {
    const reach = long * (0.8 + 0.2 * Math.sin(bath.clock * 0.9 + i * 2));
    const g = ctx.createLinearGradient(25, 0, -reach, 0);
    g.addColorStop(0, color);
    g.addColorStop(1, `${color}00`);
    ctx.globalAlpha = alpha * 0.55;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(25, y - thick / 2);
    ctx.quadraticCurveTo(-reach * 0.5, y - thick / 2 + Math.sin(bath.clock * 0.7 + i) * 4, -reach, y);
    ctx.quadraticCurveTo(-reach * 0.5, y + thick / 2, 25, y + thick / 2);
    ctx.fill();
  });
  for (let i = 27; i >= 0; i--) {
    const stretch = 1.15 + i * 0.015;
    ctx.globalAlpha = alpha * 0.17 * (1 - i / 32);
    ctx.drawImage(zoomFigure, -w / 2 - i * 4 + 14 - (w * (stretch - 1)) / 2, -dog.h - pad + Math.sin(bath.clock * 1.7 + i) * 1.5, w * stretch, h);
  }
  // Legs going too fast to see
  ctx.lineCap = "round";
  for (const x of [-26, 22]) {
    for (let i = 0; i < 3; i++) {
      const a = bath.clock * 1.3 + i * 2.1;
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = i ? "#211a17" : "#d89a55";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, -7, 17, 7, 0, a, a + 1.5);
      ctx.stroke();
    }
  }
  // Speed lines
  ctx.globalAlpha = alpha * 0.75;
  ctx.strokeStyle = "#fffaf0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const y = -44 + i * 8.5;
    const start = -60 - ((bath.clock * 23 + i * 61) % 130);
    ctx.moveTo(start, y);
    ctx.lineTo(start - 46 - i * 6, y);
  }
  ctx.stroke();
  ctx.globalAlpha = alpha;
}

function drawBathBit(bit) {
  const left = 1 - bit.age / bit.life;
  ctx.save();
  ctx.translate(bit.x, bit.y);
  ctx.globalAlpha = Math.min(1, left * 2.5);
  if (bit.kind === "drop") {
    ctx.fillStyle = "#6cc5f5";
    ctx.strokeStyle = "rgba(24, 84, 130, 0.8)";
    ctx.lineWidth = 1;
    ctx.rotate(Math.atan2(bit.vy, bit.vx) - Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -bit.size * 1.9);
    ctx.quadraticCurveTo(bit.size * 1.2, 0, 0, bit.size);
    ctx.quadraticCurveTo(-bit.size * 1.2, 0, 0, -bit.size * 1.9);
    ctx.fill();
    ctx.stroke();
  } else if (bit.kind === "suds") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.strokeStyle = "rgba(120, 180, 220, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, bit.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    casinoDot(ctx, -bit.size * 0.35, -bit.size * 0.35, bit.size * 0.22, bit.size * 0.22, "#ffffff");
  } else if (bit.kind === "fluff") {
    ctx.globalAlpha *= 0.7;
    casinoDot(ctx, 0, 0, bit.size * (1.5 - left * 0.5), bit.size * (1.3 - left * 0.5), bit.color);
  } else {
    ctx.rotate(bit.spin);
    const w = bit.size;
    const h = bit.kind === "box" ? bit.size * 0.7 : bit.kind === "towel" ? bit.size * 0.8 : 7;
    casinoBox(ctx, -w / 2, -h / 2, w, h, bit.kind === "towel" ? 7 : 1.5, bit.color, MAIL_ART_OUTLINE, 1.6);
  }
  ctx.restore();
}

// Everything that belongs in front of Henry: the side of the tub, the towels he is buried in, drops.
function drawBathFront(level, now) {
  const bath = level.bath;
  drawTubFront(bath, now);
  drawTowelPile(bath, true);
  if (state.mode !== "celebrating") for (const bit of bath.bits) drawBathBit(bit);
}

function drawBathHUD(bath) {
  if (state.mode !== "playing" || bath.phase === "dry") return;
  const zoom = bath.phase === "zoom";
  const label = zoom ? `ZOOMIES! ${Math.ceil(bath.ticks / 60)}` : bath.phase === "wet" ? "Soaking wet! Find the towels" : "Drying off...";
  const share = zoom ? bath.ticks / HOUSE_ZOOM_TICKS : bath.phase === "rolling" ? 1 - bath.ticks / HOUSE_ROLL_TICKS : 1;
  ctx.save();
  ctx.font = `${zoom ? 900 : "bold"} 17px 'Roboto', system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = zoom ? 250 : ctx.measureText(label).width + 44;
  const x = canvas.width / 2 - w / 2;
  const y = 66 + (zoom ? Math.sin(bath.clock * 0.6) * 1.5 : 0);
  casinoBox(ctx, x, y, w, 32, 16, "rgba(20, 24, 40, 0.86)", zoom ? "#ffd766" : "#8fd8ff", 2);
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, 24, 12);
  ctx.clip();
  ctx.fillStyle = zoom ? casinoGradient(ctx, x, 0, x + w, 0, "#ff7a3d", "#ffc53d") : "rgba(70, 160, 220, 0.55)";
  ctx.fillRect(x + 4, y + 4, (w - 8) * share, 24);
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(20, 14, 10, 0.75)";
  ctx.strokeText(label, canvas.width / 2, y + 17);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, canvas.width / 2, y + 17);
  ctx.restore();
}

// ---- Level 2: the house itself ----
// Rooms and furniture are painted once into layers, in the same flat cartoon style as the mailman's living room.
const TOY_BRICK_COLORS = ["#e2453c", "#f6c52f", "#3b82d6", "#45a858"];
const HOUSE_TOWEL_COLORS = ["#f7f1e6", "#8fcbe0", "#f2a9a0", "#f5d58a", "#a9d3a5"];
const HOUSE_TRIM = "#fbf3df";
const HOUSE_TRIM_LINE = "#a78a63";
const HOUSE_TILE = 240; // wall layers repeat at this width
const HOUSE_ROOMS = [
  { id: "living", x: 0, w: 1180, floor: HOUSE_DOWN },
  { id: "kitchen", x: 1180, w: 1120, floor: HOUSE_DOWN },
  { id: "study", x: 0, w: HOUSE_WELL_X, floor: HOUSE_UP },
  { id: "hall", x: HOUSE_STAIRS_END, w: 3900 - HOUSE_STAIRS_END, floor: HOUSE_UP },
  { id: "bath", x: 3900, w: 1200, floor: HOUSE_UP },
  { id: "hall", x: 5100, w: 580, floor: HOUSE_UP },
  { id: "laundry", x: 5680, w: 720, floor: HOUSE_UP },
  { id: "hall", x: 6400, w: 2240, floor: HOUSE_UP },
  { id: "bedroom", x: 8640, w: HOUSE_WIDTH - 8640, floor: HOUSE_UP },
];
const HOUSE_WALLS = {
  living: { paper: "#f0d9a8", mark: "#e6c98c", panel: "#fbf3df", floor: "wood", print: "stripe" },
  kitchen: { paper: "#bfe0cf", mark: "#a8d2bd", panel: "#fdfaf0", floor: "checker", print: "dots" },
  study: { paper: "#c9d3e8", mark: "#b5c2dd", panel: "#fbf3df", floor: "carpet", print: "stripe" },
  hall: { paper: "#f3c9b4", mark: "#eab79f", panel: "#fbf3df", floor: "carpet", print: "paws" },
  bath: { paper: "#a9dbe8", mark: "#8fccdc", panel: "#f6fcfd", floor: "tile", print: "tiles" },
  laundry: { paper: "#f6e6a6", mark: "#ecd787", panel: "#fdfaf0", floor: "carpet", print: "dots" },
  bedroom: { paper: "#cdbfe6", mark: "#bbaadb", panel: "#fbf3df", floor: "carpet", print: "paws" },
};
const HOUSE_FLOORS = {
  wood: { top: "#b5703e", line: "#8f5229", front: "#7a4526" },
  checker: { top: "#f4efe2", line: "#d8615a", front: "#b9a98c" },
  tile: { top: "#e9f6fa", line: "#a5cfdc", front: "#93b9c6" },
  carpet: { top: "#c8625c", line: "#dc8478", front: "#9c403f" },
};
// Scenery only: [look, x, floor, height of its bottom edge above the floor].
const HOUSE_DECOR = [
  ["frontdoor", 60, HOUSE_DOWN, 0], ["rug", 300, HOUSE_DOWN, -24], ["window", 350, HOUSE_DOWN, 150], ["lamp", 600, HOUSE_DOWN, 0],
  ["portrait0", 708, HOUSE_DOWN, 190],
  ["window", 1240, HOUSE_DOWN, 150], ["cabinets", 1560, HOUSE_DOWN, 220], ["clock", 1470, HOUSE_DOWN, 270], ["bowls", 2150, HOUSE_DOWN, 0], ["portrait2", 2120, HOUSE_DOWN, 180],
  ["window", 420, HOUSE_UP, 130], ["window", 1500, HOUSE_UP, 130], ["window", 2040, HOUSE_UP, 130], ["plant", 1820, HOUSE_UP, 0], ["portrait1", 2560, HOUSE_UP, 190], ["portrait3", 900, HOUSE_UP, 190],
  ["portrait0", 3330, HOUSE_UP, 185], ["portrait3", 3460, HOUSE_UP, 165], ["portrait2", 3590, HOUSE_UP, 185], ["plant", 3770, HOUSE_UP, 0],
  ["mirror", 4235, HOUSE_UP, 140], ["frosted", 4040, HOUSE_UP, 190], ["towelrail", 4410, HOUSE_UP, 120], ["bathmat", 4900, HOUSE_UP, -22], ["scale", 5010, HOUSE_UP, 0],
  ["door", 5140, HOUSE_UP, 0], ["portrait1", 5300, HOUSE_UP, 190], ["portrait0", 5430, HOUSE_UP, 200], ["plant", 5600, HOUSE_UP, 0],
  ["soapshelf", 5780, HOUSE_UP, 190], ["clothesline", 5990, HOUSE_UP, 190], ["basket", 6270, HOUSE_UP, 0],
  ["door", 6630, HOUSE_UP, 0], ["portrait2", 6790, HOUSE_UP, 190], ["window", 7000, HOUSE_UP, 130], ["lamp", 7270, HOUSE_UP, 0], ["portrait3", 7560, HOUSE_UP, 190],
  ["portrait0", 7990, HOUSE_UP, 190], ["window", 8160, HOUSE_UP, 130], ["plant", 8350, HOUSE_UP, 0], ["door", 8560 - 24, HOUSE_UP, 0],
  ["window", 8860, HOUSE_UP, 140], ["portrait1", 9170, HOUSE_UP, 200], ["dogbed", 9190, HOUSE_UP, -8],
];

function houseBox(c, x, y, w, h, r, fill, lineWidth = 2.2) {
  casinoBox(c, x, y, w, h, r, fill, MAIL_ART_OUTLINE, lineWidth);
}

function housePath(c, fill, pathFn, lineWidth = 2.2) {
  c.beginPath();
  pathFn();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (lineWidth) {
    c.strokeStyle = MAIL_ART_OUTLINE;
    c.lineWidth = lineWidth;
    c.stroke();
  }
}

function paintHousePrint(c, look, h) {
  c.fillStyle = look.paper;
  c.fillRect(0, 0, HOUSE_TILE, h);
  c.fillStyle = look.mark;
  c.strokeStyle = look.mark;
  if (look.print === "stripe") {
    for (let x = 0; x < HOUSE_TILE; x += 40) c.fillRect(x, 0, 18, h);
  } else if (look.print === "dots") {
    for (let y = 15, row = 0; y < h; y += 30, row++) for (let x = row % 2 ? 10 : 30; x < HOUSE_TILE; x += 40) casinoDot(c, x, y, 4, 4, look.mark);
  } else if (look.print === "tiles") {
    c.lineWidth = 2;
    c.strokeStyle = "#c9ecf4";
    for (let x = 0; x <= HOUSE_TILE; x += 40) c.strokeRect(x, -4, 40, h + 8);
    for (let y = 0; y < h; y += 40) c.strokeRect(-4, y, HOUSE_TILE + 8, 40);
  } else {
    for (let y = 24, row = 0; y < h; y += 50, row++) {
      for (let x = row % 2 ? 20 : 50; x < HOUSE_TILE; x += 60) {
        casinoDot(c, x, y + 3, 5.5, 4.5, look.mark);
        for (const [dx, dy] of [[-6, -3], [-2, -6.5], [2.5, -6.5], [6.5, -3]]) casinoDot(c, x + dx, y + dy, 2, 2.6, look.mark);
      }
    }
  }
}

// One repeat of a room, from its ceiling down to the underside of its floor.
function paintHouseWall(c, look) {
  const floorY = HOUSE_ROOM_H;
  paintHousePrint(c, look, floorY);
  c.fillStyle = casinoGradient(c, 0, 0, 0, floorY, "rgba(60, 30, 20, 0.16)", "rgba(60, 30, 20, 0)", "rgba(60, 30, 20, 0)");
  c.fillRect(0, 0, HOUSE_TILE, floorY);
  // Crown moulding
  c.fillStyle = HOUSE_TRIM;
  c.fillRect(0, 0, HOUSE_TILE, 15);
  c.fillStyle = HOUSE_TRIM_LINE;
  c.fillRect(0, 15, HOUSE_TILE, 2);
  // Panelling
  const railY = floorY - 118;
  c.fillStyle = look.panel;
  c.fillRect(0, railY, HOUSE_TILE, 96);
  c.fillStyle = HOUSE_TRIM_LINE;
  c.fillRect(0, railY, HOUSE_TILE, 2);
  c.fillRect(0, railY + 9, HOUSE_TILE, 1.6);
  c.strokeStyle = "rgba(167, 138, 99, 0.55)";
  c.lineWidth = 1.6;
  for (let x = 9; x < HOUSE_TILE; x += 80) c.strokeRect(x, railY + 21, 62, 48);
  c.fillRect(0, floorY - 38, HOUSE_TILE, 1.6);
  // Floor, seen at a slant behind Henry, then its front edge
  const f = HOUSE_FLOORS[look.floor];
  const back = floorY - 24;
  c.fillStyle = f.top;
  c.fillRect(0, back, HOUSE_TILE, 30);
  c.fillStyle = f.line;
  if (look.floor === "checker") {
    for (let x = 0; x < HOUSE_TILE; x += 60) {
      mailPoly(c, [[x + 4, back], [x + 34, back], [x + 30, back + 13], [x, back + 13]]);
      c.fill();
      mailPoly(c, [[x + 30, back + 13], [x + 60, back + 13], [x + 56, back + 30], [x + 26, back + 30]]);
      c.fill();
    }
  } else if (look.floor === "carpet") {
    for (let y = back + 4; y < floorY + 4; y += 6) for (let x = (y * 7) % 11; x < HOUSE_TILE; x += 12) c.fillRect(x, y, 5, 1.6);
  } else {
    for (let y = back + 8; y < floorY + 4; y += 9) c.fillRect(0, y, HOUSE_TILE, 1.5);
    for (let x = 20, i = 0; x < HOUSE_TILE; x += 60, i++) c.fillRect(x, back + (i % 3) * 9, 1.5, 8);
  }
  c.fillStyle = MAIL_ART_OUTLINE;
  c.fillRect(0, back - 1, HOUSE_TILE, 2);
  c.fillStyle = f.front;
  c.fillRect(0, floorY + 6, HOUSE_TILE, 12);
  c.fillStyle = "rgba(40, 20, 12, 0.35)";
  c.fillRect(0, floorY + 6, HOUSE_TILE, 2);
  if (look.floor === "carpet") {
    // Shaggy edge
    c.fillStyle = f.top;
    for (let x = 0; x < HOUSE_TILE; x += 8) {
      mailPoly(c, [[x, floorY + 5], [x + 8, floorY + 5], [x + 4, floorY + 12]]);
      c.fill();
    }
  }
  // Joists under the boards
  c.fillStyle = "#6b4128";
  c.fillRect(0, floorY + 18, HOUSE_TILE, 22);
  c.fillStyle = "#573320";
  for (let x = 12; x < HOUSE_TILE; x += 60) c.fillRect(x, floorY + 22, 22, 14);
}

function drawHouseRoom(room) {
  const look = HOUSE_WALLS[room.id];
  const top = room.floor - HOUSE_ROOM_H;
  const from = Math.max(room.x, state.cameraX - 20);
  const to = Math.min(room.x + room.w, state.cameraX + canvas.width + 20);
  if (to <= from) return;
  const layer = casinoLayer(`house-wall-${room.id}`, HOUSE_TILE, HOUSE_ROOM_H + HOUSE_SLAB, (c) => paintHouseWall(c, look));
  ctx.save();
  ctx.beginPath();
  ctx.rect(from, top, to - from, HOUSE_ROOM_H + HOUSE_SLAB);
  ctx.clip();
  for (let x = room.x + Math.floor((from - room.x) / HOUSE_TILE) * HOUSE_TILE; x < to; x += HOUSE_TILE) {
    ctx.drawImage(layer, x, top, HOUSE_TILE + 0.6, HOUSE_ROOM_H + HOUSE_SLAB);
  }
  ctx.restore();
}

function paintHouseWindow(c, sceneX, sceneY) {
  houseBox(c, 0, 4, 190, 172, 3, HOUSE_TRIM);
  c.save();
  c.beginPath();
  c.rect(14, 18, 162, 144);
  c.clip();
  // The same street the mailman walks down
  c.drawImage(casinoLayer("house-street", canvas.width, canvas.height, paintMailOutside), -sceneX, -sceneY, canvas.width, canvas.height);
  c.fillStyle = "rgba(255, 255, 255, 0.22)";
  mailPoly(c, [[40, 18], [78, 18], [30, 162], [-8, 162]]);
  c.fill();
  c.restore();
  c.strokeStyle = MAIL_ART_OUTLINE;
  c.lineWidth = 2;
  c.strokeRect(14, 18, 162, 144);
  houseBox(c, 91, 18, 8, 144, 0, HOUSE_TRIM, 1.5);
  houseBox(c, 14, 84, 162, 8, 0, HOUSE_TRIM, 1.5);
  houseBox(c, -6, 170, 202, 13, 2, HOUSE_TRIM);
  // Curtains
  for (const side of [0, 1]) {
    c.save();
    c.translate(side ? 190 : 0, 0);
    c.scale(side ? -1 : 1, 1);
    housePath(c, "#e8806f", () => {
      c.moveTo(-12, 2);
      c.lineTo(62, 2);
      c.quadraticCurveTo(50, 70, 10, 104);
      c.quadraticCurveTo(14, 140, 10, 168);
      c.lineTo(-14, 168);
      c.closePath();
    });
    housePath(c, null, () => {
      c.moveTo(8, 6);
      c.quadraticCurveTo(6, 60, -2, 98);
      c.moveTo(30, 6);
      c.quadraticCurveTo(24, 60, 4, 98);
    }, 1.3);
    houseBox(c, -14, 99, 27, 8, 4, "#f6c95c", 1.6);
    c.restore();
  }
  houseBox(c, -22, -4, 234, 8, 4, "#b5703e");
}

function paintHousePortrait(c, kind) {
  houseBox(c, 0, 0, 92, 84, 3, ["#c48a2a", "#8a4d28", "#4f7f8f", "#b5703e"][kind]);
  houseBox(c, 9, 9, 74, 66, 1, ["#bfe3ef", "#f5dfae", "#f2c4bd", "#cfe3b8"][kind], 1.5);
  c.save();
  c.beginPath();
  c.rect(10, 10, 72, 64);
  c.clip();
  const ink = "#1b1210";
  if (kind === 0) {
    // Young Henry, nose to the camera
    casinoDot(c, 46, 70, 24, 22, "#211a17");
    casinoDot(c, 46, 42, 17, 16, "#211a17");
    for (const s of [-1, 1]) {
      casinoDot(c, 46 + s * 17, 48, 6, 14, "#3b2f2a");
      casinoDot(c, 46 + s * 6, 38, 3.4, 3.8, "#fdf6e8");
      casinoDot(c, 46 + s * 5.5, 38.5, 2, 2.4, ink);
      casinoDot(c, 46 + s * 6, 32.5, 2.6, 1.5, "#d89a55");
    }
    casinoDot(c, 46, 49, 8.5, 6.5, "#b8763a");
    casinoDot(c, 46, 46, 3.6, 2.6, ink);
  } else if (kind === 1) {
    // A bone on a plinth
    c.save();
    c.translate(46, 36);
    c.rotate(-0.4);
    for (const s of [-1, 1]) for (const t of [-1, 1]) casinoDot(c, s * 18, t * 5, 7, 6.4, "#fffaf0");
    c.fillStyle = "#fffaf0";
    c.fillRect(-18, -5, 36, 10);
    c.restore();
    houseBox(c, 26, 60, 40, 20, 2, "#c9a06a", 1.5);
  } else if (kind === 2) {
    // Sausage still life
    casinoDot(c, 46, 54, 30, 9, "#fffaf0");
    for (const y of [42, 50]) houseBox(c, 24, y, 44, 10, 5, "#c65a3a", 1.5);
  } else {
    // Long dog, long hills
    casinoDot(c, 20, 78, 44, 26, "#7fb86a");
    casinoDot(c, 74, 80, 36, 22, "#5f9f58");
    houseBox(c, 22, 42, 46, 12, 6, "#211a17", 0);
    casinoDot(c, 70, 40, 8, 7, "#211a17");
    casinoDot(c, 78, 43, 6, 3.4, "#b8763a");
    c.fillStyle = "#211a17";
    for (const x of [26, 34, 56, 62]) c.fillRect(x, 50, 4, 9);
  }
  c.restore();
}

function paintHouseDoor(c, color, front) {
  houseBox(c, 0, 0, 124, 232, 2, HOUSE_TRIM);
  houseBox(c, 12, 12, 100, 220, 1, color);
  c.strokeStyle = "rgba(58, 36, 26, 0.55)";
  c.lineWidth = 2;
  if (front) {
    houseBox(c, 30, 28, 64, 56, [32, 32, 4, 4], "#bfe7f5");
    c.beginPath();
    c.moveTo(62, 28);
    c.lineTo(62, 84);
    c.stroke();
    houseBox(c, 40, 196, 44, 22, 4, "#3a241a", 1.5); // dog flap
  } else {
    for (const y of [28, 82]) for (const x of [24, 67]) c.strokeRect(x, y, 33, 44);
  }
  for (const x of [24, 67]) if (!front) c.strokeRect(x, 140, 33, 76);
  houseBox(c, 96, 124, 10, 10, 5, "#f6c95c", 1.6);
}

const HOUSE_ART = {
  window: [240, 190, (c) => { c.translate(25, 5); paintHouseWindow(c, 60, 130); }],
  frosted: [110, 110, (c) => {
    housePath(c, HOUSE_TRIM, () => c.arc(55, 55, 52, 0, Math.PI * 2));
    housePath(c, "#d9f2f8", () => c.arc(55, 55, 41, 0, Math.PI * 2));
    c.fillStyle = "rgba(255, 255, 255, 0.7)";
    mailPoly(c, [[40, 20], [58, 16], [34, 88], [22, 78]]);
    c.fill();
    housePath(c, null, () => { c.moveTo(55, 14); c.lineTo(55, 96); c.moveTo(14, 55); c.lineTo(96, 55); });
  }],
  portrait0: [96, 90, (c) => { c.translate(2, 2); paintHousePortrait(c, 0); }],
  portrait1: [96, 90, (c) => { c.translate(2, 2); paintHousePortrait(c, 1); }],
  portrait2: [96, 90, (c) => { c.translate(2, 2); paintHousePortrait(c, 2); }],
  portrait3: [96, 90, (c) => { c.translate(2, 2); paintHousePortrait(c, 3); }],
  frontdoor: [128, 234, (c) => { c.translate(2, 2); paintHouseDoor(c, "#3f8f86", true); }],
  door: [128, 234, (c) => { c.translate(2, 2); paintHouseDoor(c, "#f4ead2", false); }],
  lamp: [90, 200, (c) => {
    const g = c.createRadialGradient(45, 50, 4, 45, 50, 45);
    g.addColorStop(0, "rgba(255, 236, 160, 0.75)");
    g.addColorStop(1, "rgba(255, 236, 160, 0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 90, 110);
    houseBox(c, 42, 60, 6, 130, 0, "#8a4d28", 1.6);
    houseBox(c, 22, 188, 46, 9, 4, "#8a4d28");
    housePath(c, "#ffe9ae", () => { c.moveTo(28, 14); c.lineTo(62, 14); c.lineTo(76, 64); c.lineTo(14, 64); c.closePath(); });
  }],
  plant: [90, 130, (c) => {
    for (const [a, l] of [[-1.05, 54], [-0.6, 68], [-0.15, 76], [0.35, 70], [0.8, 60], [1.2, 48]]) {
      c.save();
      c.translate(45, 92);
      c.rotate(a);
      housePath(c, a > 0 ? "#4f9a55" : "#67b563", () => { c.moveTo(0, 0); c.quadraticCurveTo(-15, -l * 0.6, 0, -l); c.quadraticCurveTo(15, -l * 0.6, 0, 0); }, 1.8);
      housePath(c, null, () => { c.moveTo(0, -4); c.lineTo(0, -l + 12); }, 1.1);
      c.restore();
    }
    housePath(c, "#d9743f", () => { c.moveTo(22, 90); c.lineTo(68, 90); c.lineTo(61, 127); c.lineTo(29, 127); c.closePath(); });
    houseBox(c, 18, 84, 54, 11, 3, "#e88a52");
  }],
  rug: [460, 30, (c) => {
    housePath(c, "#3f8f86", () => c.ellipse(230, 15, 225, 11, 0, 0, Math.PI * 2));
    housePath(c, "#f5dfae", () => c.ellipse(230, 15, 196, 8, 0, 0, Math.PI * 2), 1.5);
    housePath(c, "#3f8f86", () => c.ellipse(230, 15, 172, 6, 0, 0, Math.PI * 2), 1.2);
  }],
  fireplace: [240, 206, (c) => {
    houseBox(c, 14, 20, 212, 194, 2, "#b65b43");
    c.strokeStyle = "rgba(90, 36, 24, 0.55)";
    c.lineWidth = 1.5;
    for (let y = 32, r = 0; y < 212; y += 15, r++) {
      c.beginPath();
      c.moveTo(15, y);
      c.lineTo(225, y);
      for (let x = r % 2 ? 30 : 46; x < 225; x += 32) { c.moveTo(x, y); c.lineTo(x, Math.min(213, y + 15)); }
      c.stroke();
    }
    houseBox(c, 56, 92, 128, 122, [60, 60, 0, 0], "#2a1712");
    for (const [x, w, h, color] of [[92, 30, 54, "#ff8a3d"], [122, 36, 70, "#ffb13d"], [150, 26, 46, "#ff8a3d"], [122, 18, 38, "#ffe48a"]]) {
      housePath(c, color, () => { c.moveTo(x - w / 2, 200); c.quadraticCurveTo(x - w / 2, 200 - h * 0.6, x + 2, 200 - h); c.quadraticCurveTo(x + w / 2, 200 - h * 0.5, x + w / 2, 200); c.closePath(); }, 0);
    }
    houseBox(c, 74, 196, 92, 14, 7, "#7a4526");
    houseBox(c, 0, 6, 240, 17, 3, HOUSE_TRIM);
  }],
  sofa: [254, 128, (c) => {
    houseBox(c, 24, 4, 206, 90, [24, 24, 4, 4], "#4a86a8");
    housePath(c, null, () => { c.moveTo(127, 6); c.lineTo(127, 72); }, 1.6);
    houseBox(c, 30, 72, 97, 26, 8, "#6aa7c6");
    houseBox(c, 127, 72, 97, 26, 8, "#6aa7c6");
    houseBox(c, 20, 96, 214, 22, 3, "#3d7392");
    for (const x of [2, 222]) houseBox(c, x, 54, 30, 64, [14, 14, 4, 4], "#5795b6");
    for (const x of [18, 224]) houseBox(c, x, 118, 12, 9, 1, "#7a4526", 1.6);
    c.save();
    c.translate(186, 52);
    c.rotate(0.25);
    houseBox(c, -18, -18, 36, 36, 7, "#f6c95c");
    c.restore();
  }],
  coffee: [154, 60, (c) => {
    for (const x of [14, 130]) houseBox(c, x, 12, 10, 46, 1, "#8a4d28");
    houseBox(c, 20, 38, 114, 7, 1, "#a5622f", 1.6);
    houseBox(c, 2, 2, 150, 13, 4, "#c47f45");
  }],
  shelf: [174, 60, (c) => {
    for (const x of [24, 138]) housePath(c, "#8a4d28", () => { c.moveTo(x, 14); c.lineTo(x + 10, 14); c.lineTo(x + 10, 20); c.lineTo(x, 40); c.closePath(); }, 1.8);
    houseBox(c, 2, 2, 170, 14, 2, "#c47f45");
  }],
  console: [144, 76, (c) => {
    for (const x of [10, 124]) houseBox(c, x, 30, 9, 45, 1, "#8a4d28");
    houseBox(c, 8, 12, 127, 28, 2, "#b06d3a");
    houseBox(c, 62, 22, 20, 8, 4, "#f6c95c", 1.5);
    houseBox(c, 2, 2, 140, 12, 3, "#c98a50");
  }],
  bookcase: [134, 154, (c) => {
    houseBox(c, 2, 2, 130, 150, 2, "#a5622f");
    for (let row = 0; row < 3; row++) {
      houseBox(c, 11, 14 + row * 46, 112, 38, 1, "#5d3520", 1.6);
      for (let i = 0; i < 9; i++) {
        const h = 24 + casinoRandom(row * 9 + i) * 10;
        houseBox(c, 14 + i * 12, 52 + row * 46 - h, 10, h, 1, ["#e2453c", "#3b82d6", "#f6c52f", "#45a858", "#8f6ac0"][(row * 2 + i) % 5], 1.2);
      }
    }
  }],
  table: [214, 88, (c) => {
    for (const x of [22, 180]) houseBox(c, x, 14, 12, 73, 1, "#d9c9a5");
    houseBox(c, 2, 2, 210, 14, 4, "#fbf3df");
    housePath(c, "#e2453c", () => { c.moveTo(60, 3); c.lineTo(154, 3); c.lineTo(154, 34); for (let x = 154; x > 60; x -= 23.5) c.quadraticCurveTo(x - 11.75, 46, x - 23.5, 34); c.closePath(); }, 1.8);
    c.fillStyle = "rgba(255, 255, 255, 0.4)";
    for (let x = 70; x < 150; x += 20) c.fillRect(x, 4, 8, 32);
  }],
  counter: [366, 98, (c) => {
    houseBox(c, 6, 12, 352, 84, 1, "#fdfaf0");
    for (let i = 0; i < 4; i++) {
      if (i === 2) continue;
      houseBox(c, 14 + i * 88, 20, 76, 18, 2, "#e7f3ec", 1.5);
      houseBox(c, 14 + i * 88, 43, 76, 46, 2, "#e7f3ec", 1.5);
      houseBox(c, 44 + i * 88, 27, 16, 4, 2, "#8d9aa0", 1);
      houseBox(c, 78 + i * 88, 60, 4, 12, 2, "#8d9aa0", 1);
    }
    houseBox(c, 186, 14, 84, 81, 2, "#c9d2d6");
    houseBox(c, 196, 44, 64, 38, 4, "#3a2a2a", 1.6);
    casinoDot(c, 228, 66, 20, 8, "rgba(255, 150, 60, 0.75)");
    for (let i = 0; i < 4; i++) casinoDot(c, 200 + i * 18, 29, 4, 4, "#3a241a");
    houseBox(c, 2, 2, 360, 13, 3, "#8a6a58");
  }],
  cabinets: [366, 120, (c) => {
    for (let i = 0; i < 4; i++) {
      if (i === 2) continue;
      houseBox(c, 6 + i * 89, 4, 86, 100, 2, "#fdfaf0");
      houseBox(c, 16 + i * 89, 15, 66, 78, 2, "#e7f3ec", 1.5);
      houseBox(c, 72 + i * 89, 72, 4, 14, 2, "#8d9aa0", 1);
    }
    housePath(c, "#c9d2d6", () => { c.moveTo(206, 4); c.lineTo(246, 4); c.lineTo(246, 60); c.lineTo(270, 92); c.lineTo(182, 92); c.lineTo(206, 60); c.closePath(); });
  }],
  clock: [64, 64, (c) => {
    housePath(c, "#e2453c", () => c.arc(32, 32, 30, 0, Math.PI * 2));
    housePath(c, "#fffdf5", () => c.arc(32, 32, 23, 0, Math.PI * 2), 1.6);
    housePath(c, null, () => { c.moveTo(32, 32); c.lineTo(32, 15); c.moveTo(32, 32); c.lineTo(44, 38); }, 2.6);
  }],
  fridge: [112, 218, (c) => {
    houseBox(c, 2, 2, 108, 210, 10, "#f2b84b");
    housePath(c, null, () => { c.moveTo(3, 74); c.lineTo(109, 74); });
    houseBox(c, 14, 40, 7, 26, 3, "#fdfaf0", 1.6);
    houseBox(c, 14, 84, 7, 48, 3, "#fdfaf0", 1.6);
    houseBox(c, 46, 92, 46, 38, 1, "#fffdf5", 1.4);
    c.save();
    c.translate(69, 112);
    houseBox(c, -14, -4, 26, 7, 3.5, "#211a17", 0);
    casinoDot(c, 14, -5, 5, 4, "#211a17");
    c.restore();
    casinoDot(c, 69, 93, 3.5, 3.5, "#e2453c");
    c.fillStyle = "rgba(255, 255, 255, 0.35)";
    c.fillRect(98, 14, 5, 186);
  }],
  bowls: [110, 26, (c) => {
    for (const [x, color, fill] of [[2, "#e2453c", "#8a4d28"], [58, "#3b82d6", "#8fd8ff"]]) {
      casinoDot(c, x + 24, 7, 18, 5, fill);
      housePath(c, color, () => { c.moveTo(x + 7, 7); c.lineTo(x + 41, 7); c.lineTo(x + 48, 24); c.lineTo(x, 24); c.closePath(); });
    }
  }],
  toilet: [96, 104, (c) => {
    houseBox(c, 2, 4, 32, 58, 4, "#ffffff");
    houseBox(c, 0, 2, 37, 9, 3, "#eaf4f7");
    houseBox(c, 24, 18, 10, 5, 2, "#c9d2d6", 1.2);
    housePath(c, "#ffffff", () => { c.moveTo(20, 60); c.lineTo(88, 60); c.quadraticCurveTo(88, 84, 62, 86); c.lineTo(66, 102); c.lineTo(26, 102); c.lineTo(28, 84); c.closePath(); });
    houseBox(c, 20, 50, 72, 12, 6, "#f2a9a0");
  }],
  vanity: [176, 130, (c) => {
    houseBox(c, 8, 48, 158, 80, 2, "#5fa3a0");
    for (const x of [18, 92]) { houseBox(c, x, 60, 64, 58, 2, "#77bab6", 1.6); casinoDot(c, x === 18 ? 74 : 100, 88, 3.5, 3.5, "#f6c95c"); }
    houseBox(c, 2, 38, 170, 13, 4, "#ffffff");
    housePath(c, null, () => { c.moveTo(87, 38); c.lineTo(87, 18); c.quadraticCurveTo(87, 9, 98, 9); c.quadraticCurveTo(107, 9, 107, 18); }, 8);
    c.strokeStyle = "#d3dde1";
    c.lineWidth = 4;
    c.stroke();
  }],
  mirror: [124, 154, (c) => {
    housePath(c, "#f6c95c", () => c.ellipse(62, 77, 58, 73, 0, 0, Math.PI * 2));
    housePath(c, "#dff3f8", () => c.ellipse(62, 77, 48, 62, 0, 0, Math.PI * 2), 1.6);
    c.fillStyle = "rgba(255, 255, 255, 0.8)";
    mailPoly(c, [[38, 40], [60, 24], [36, 110], [24, 96]]);
    c.fill();
  }],
  towelrail: [130, 84, (c) => {
    // An empty rail, with a note that says where the towels went
    houseBox(c, 4, 8, 122, 7, 3, "#d3dde1");
    for (const x of [2, 118]) houseBox(c, x, 4, 10, 15, 3, "#aebbc0", 1.6);
    c.save();
    c.translate(65, 45);
    c.rotate(-0.06);
    houseBox(c, -44, -26, 88, 54, 2, "#fff6b8", 1.6);
    c.fillStyle = "#3a241a";
    c.textAlign = "center";
    c.font = "bold 13px 'Roboto', system-ui";
    c.fillText("TOWELS ARE", 0, -7);
    c.fillText("IN THE", 0, 8);
    c.fillText("LAUNDRY \u2192", 0, 23);
    c.restore();
  }],
  bathmat: [130, 24, (c) => {
    housePath(c, "#f5d58a", () => c.ellipse(65, 12, 62, 9, 0, 0, Math.PI * 2));
    housePath(c, "#fbeaba", () => c.ellipse(65, 12, 46, 5.5, 0, 0, Math.PI * 2), 1.3);
  }],
  scale: [60, 16, (c) => {
    houseBox(c, 2, 4, 56, 10, 3, "#e9eef0");
    houseBox(c, 22, 2, 16, 6, 2, "#e2453c", 1.3);
  }],
  soapshelf: [210, 74, (c) => {
    houseBox(c, 2, 56, 204, 12, 2, "#c47f45");
    houseBox(c, 16, 12, 38, 44, 3, "#3b82d6");
    c.fillStyle = "#fffdf5";
    c.textAlign = "center";
    c.font = "900 13px 'Roboto', system-ui";
    c.fillText("SUDS", 35, 40);
    houseBox(c, 66, 20, 30, 36, [12, 12, 3, 3], "#f2a9a0");
    houseBox(c, 74, 8, 14, 13, 3, "#e2453c", 1.6);
    houseBox(c, 112, 30, 44, 26, 2, "#45a858");
    houseBox(c, 168, 24, 22, 32, 3, "#f6c52f");
  }],
  clothesline: [330, 100, (c) => {
    housePath(c, null, () => { c.moveTo(0, 8); c.quadraticCurveTo(165, 26, 330, 8); }, 2);
    housePath(c, "#e2453c", () => { c.moveTo(30, 13); c.lineTo(48, 14); c.lineTo(50, 58); c.lineTo(68, 72); c.lineTo(58, 84); c.lineTo(32, 68); c.closePath(); });
    housePath(c, "#fffdf5", () => { c.moveTo(100, 18); c.lineTo(166, 19); c.lineTo(184, 40); c.lineTo(170, 50); c.lineTo(162, 42); c.lineTo(162, 88); c.lineTo(104, 88); c.lineTo(104, 42); c.lineTo(96, 50); c.lineTo(82, 40); c.closePath(); });
    casinoDot(c, 133, 60, 9, 9, "#8fcbe0");
    housePath(c, "#3b82d6", () => { c.moveTo(214, 19); c.lineTo(280, 16); c.lineTo(284, 90); c.lineTo(254, 90); c.lineTo(248, 48); c.lineTo(240, 90); c.lineTo(212, 90); c.closePath(); });
    for (const x of [33, 104, 160, 218, 274]) houseBox(c, x, 9, 5, 13, 1, "#f5d58a", 1.2);
  }],
  basket: [100, 88, (c) => {
    casinoDot(c, 34, 24, 20, 16, "#8fcbe0");
    casinoDot(c, 62, 22, 22, 18, "#f2a9a0");
    housePath(c, "#d9a860", () => { c.moveTo(6, 28); c.lineTo(94, 28); c.lineTo(84, 86); c.lineTo(16, 86); c.closePath(); });
    c.strokeStyle = "rgba(90, 54, 22, 0.5)";
    c.lineWidth = 1.6;
    for (let y = 42; y < 84; y += 13) { c.beginPath(); c.moveTo(10, y); c.lineTo(90, y); c.stroke(); }
    houseBox(c, 2, 24, 96, 11, 4, "#e8bd78");
  }],
  washer: [104, 98, (c) => {
    houseBox(c, 2, 2, 100, 94, 5, "#f4f8fa");
    housePath(c, null, () => { c.moveTo(3, 23); c.lineTo(101, 23); }, 1.6);
    casinoDot(c, 18, 13, 5, 5, "#3b82d6");
    houseBox(c, 62, 8, 30, 9, 2, "#2a3a44", 1.2);
    housePath(c, "#c9d2d6", () => c.arc(52, 59, 31, 0, Math.PI * 2));
    housePath(c, "#7cc3df", () => c.arc(52, 59, 23, 0, Math.PI * 2), 1.8);
  }],
  bed: [330, 150, (c) => {
    houseBox(c, 2, 8, 20, 138, [9, 9, 2, 2], "#8a4d28");
    houseBox(c, 304, 62, 16, 84, [7, 7, 2, 2], "#8a4d28");
    houseBox(c, 16, 100, 294, 34, 3, "#fdfaf0");
    houseBox(c, 26, 54, 76, 34, 14, "#ffffff");
    housePath(c, "#3f8f86", () => { c.moveTo(92, 82); c.lineTo(306, 82); c.lineTo(306, 128); for (let x = 306; x > 92; x -= 21.4) c.quadraticCurveTo(x - 10.7, 140, x - 21.4, 128); c.closePath(); });
    houseBox(c, 92, 80, 34, 50, 4, "#f5dfae", 1.8);
    c.fillStyle = "rgba(255, 255, 255, 0.28)";
    for (let x = 142; x < 300; x += 34) c.fillRect(x, 84, 12, 44);
  }],
  dogbed: [170, 46, (c) => {
    housePath(c, "#8a4d28", () => c.ellipse(85, 26, 82, 18, 0, 0, Math.PI * 2));
    housePath(c, "#f5dfae", () => c.ellipse(85, 21, 62, 10, 0, 0, Math.PI * 2), 1.8);
    c.fillStyle = "#fffaf0";
    c.textAlign = "center";
    c.font = "900 11px 'Roboto', system-ui";
    c.fillText("HENRY", 85, 41);
  }],
};
// How far each furniture layer's top-left corner sits from the platform's.
const HOUSE_FURNITURE_OFFSET = {
  sofa: [-2, -72], fireplace: [0, -6], toilet: [-20, -50], vanity: [-2, -38], bed: [-14, -80],
};

function drawHouseArt(look, x, y) {
  const [w, h, paint] = HOUSE_ART[look];
  if (x > state.cameraX + canvas.width + 20 || x + w < state.cameraX - 20 || y > state.cameraY + canvas.height || y + h < state.cameraY) return;
  ctx.drawImage(casinoLayer(`house-${look}`, w, h, paint), x, y, w, h);
}

// A wall seen edge-on between two rooms, with a wide doorway under it.
function drawHouseDoorway(x, floor) {
  if (x < state.cameraX - 40 || x > state.cameraX + canvas.width + 40) return;
  const top = floor - HOUSE_ROOM_H;
  houseBox(ctx, x - 9, top - 1, 18, HOUSE_ROOM_H - 196, 0, HOUSE_TRIM, 2);
  houseBox(ctx, x - 15, floor - 204, 30, 13, 2, "#e9d7b0", 2);
  ctx.fillStyle = "rgba(58, 36, 26, 0.12)";
  ctx.fillRect(x - 15, floor - 191, 30, 167);
}

function drawHouseStairwell() {
  const { x, steps, run, rise } = HOUSE_STAIRS;
  const end = HOUSE_STAIRS_END;
  if (x > state.cameraX + canvas.width + 20 || end + 700 < state.cameraX) return;
  const wall = casinoLayer("house-stairwell", HOUSE_TILE, 440, (c) => paintHousePrint(c, HOUSE_WALLS.hall, 440));
  const paper = (left, right, top, bottom) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    for (let px = left; px < right; px += HOUSE_TILE) for (let py = top; py < bottom; py += 400) ctx.drawImage(wall, px, py, HOUSE_TILE + 0.6, 440);
    ctx.restore();
  };
  paper(x, HOUSE_WELL_X, 100, 540);
  paper(HOUSE_WELL_X, end, HOUSE_UP - HOUSE_ROOM_H, 540);
  for (const [left, right, top] of [[x, HOUSE_WELL_X, 100], [HOUSE_WELL_X, end, HOUSE_UP - HOUSE_ROOM_H]]) {
    ctx.fillStyle = casinoGradient(ctx, 0, top, 0, top + HOUSE_ROOM_H, "rgba(60, 30, 20, 0.16)", "rgba(60, 30, 20, 0)", "rgba(60, 30, 20, 0)");
    ctx.fillRect(left, top, right - left, HOUSE_ROOM_H);
  }
  ctx.fillStyle = "#5d3520";
  ctx.fillRect(end, HOUSE_UP + HOUSE_SLAB, 900, 440);
  ctx.fillStyle = HOUSE_TRIM;
  ctx.fillRect(x, 100, HOUSE_WELL_X - x, 15);
  ctx.fillRect(HOUSE_WELL_X, HOUSE_UP - HOUSE_ROOM_H, end - HOUSE_WELL_X, 15);
  // Family portraits climb with the stairs
  [110, 570, 800].forEach((along, i) => drawHouseArt(`portrait${i + 1}`, x + along, houseStairLine(x + along + 46) - 250));

  // Banister behind Henry
  const bottomY = houseStairLine(x + 20);
  const rail = (dy, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x + 20, bottomY - dy);
    ctx.lineTo(end - 14, houseStairLine(end - 14) - dy);
    ctx.stroke();
  };
  for (let i = 0; i < steps; i++) houseBox(ctx, x + i * run + 18, houseStairLine(x + i * run + 22) - 76, 7, 76, 0, HOUSE_TRIM, 1.5);
  rail(78, 14, MAIL_ART_OUTLINE);
  rail(78, 9.5, "#a5622f");
  for (const px of [x + 4, end - 22]) {
    const base = px < x + 50 ? HOUSE_DOWN : HOUSE_UP;
    houseBox(ctx, px, base - 104, 18, 104, 2, "#a5622f");
    housePath(ctx, "#c47f45", () => ctx.arc(px + 9, base - 110, 11, 0, Math.PI * 2));
  }

  // Panelled side, then the carpeted steps
  housePath(ctx, "#fbf3df", () => {
    ctx.moveTo(x, 540);
    for (let i = 0; i < steps; i++) {
      ctx.lineTo(x + i * run, HOUSE_DOWN - (i + 1) * rise);
      ctx.lineTo(x + (i + 1) * run, HOUSE_DOWN - (i + 1) * rise);
    }
    ctx.lineTo(end, 540);
    ctx.closePath();
  });
  ctx.strokeStyle = "rgba(167, 138, 99, 0.6)";
  ctx.lineWidth = 2;
  for (let px = x + 130; px < end - 60; px += 104) {
    const a = houseStairLine(px) + 52;
    const b = houseStairLine(px + 84) + 52;
    mailPoly(ctx, [[px, a], [px + 84, b], [px + 84, 486], [px, 486]]);
    ctx.stroke();
  }
  for (let i = 0; i < steps; i++) {
    const sx = x + i * run;
    const sy = HOUSE_DOWN - (i + 1) * rise;
    houseBox(ctx, sx - 4, sy, run + 4, 9, 2, "#c8625c", 1.8);
    houseBox(ctx, sx, sy + 9, 7, rise - 9, 0, "#9c403f", 1.4);
  }
}

// Books, vases and the like standing on the furniture, behind Henry.
function drawHouseTrinkets(look, x, y, i) {
  if (x > state.cameraX + canvas.width + 20 || x + 400 < state.cameraX) return;
  if (look === "shelf") {
    for (let k = 0; k < 4; k++) houseBox(ctx, x + 10 + k * 11, y - 30 - (k % 2) * 6, 10, 30 + (k % 2) * 6, 1, TOY_BRICK_COLORS[(k + i) % 4], 1.4);
  } else if (look === "console") {
    housePath(ctx, "#8fcbe0", () => { ctx.moveTo(x + 104, y); ctx.quadraticCurveTo(x + 92, y - 20, x + 108, y - 32); ctx.lineTo(x + 120, y - 32); ctx.quadraticCurveTo(x + 136, y - 20, x + 124, y); ctx.closePath(); }, 1.8);
    for (const [dx, dy, color] of [[-10, -50, "#f6c52f"], [0, -58, "#e2453c"], [11, -49, "#f2a9a0"]]) {
      housePath(ctx, null, () => { ctx.moveTo(x + 114, y - 32); ctx.lineTo(x + 114 + dx, y + dy); }, 1.8);
      housePath(ctx, color, () => ctx.arc(x + 114 + dx, y + dy, 6.5, 0, Math.PI * 2), 1.5);
    }
  } else if (look === "washer") {
    // Laundry going round
    const t = Date.now() * 0.004 + i;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 50, y + 57, 21, 0, Math.PI * 2);
    ctx.clip();
    for (let k = 0; k < 4; k++) casinoDot(ctx, x + 50 + Math.cos(t + k * 1.6) * 12, y + 57 + Math.sin(t + k * 1.6) * 12, 9, 7, HOUSE_TOWEL_COLORS[(k + i) % 5]);
    ctx.restore();
  }
}

function paintTub(c) {
  // Claw feet
  for (const x of [34, 262]) housePath(c, "#f6c95c", () => { c.moveTo(x, 66); c.lineTo(x + 24, 66); c.quadraticCurveTo(x + 20, 78, x + 28, 82); c.lineTo(x - 2, 82); c.quadraticCurveTo(x + 6, 76, x, 66); });
  housePath(c, "#ffffff", () => {
    c.moveTo(6, 8);
    c.lineTo(314, 8);
    c.bezierCurveTo(312, 50, 296, 72, 258, 73);
    c.lineTo(62, 73);
    c.bezierCurveTo(24, 72, 8, 50, 6, 8);
    c.closePath();
  }, 2.6);
  c.fillStyle = "#cfe6ee";
  c.beginPath();
  c.moveTo(24, 46);
  c.bezierCurveTo(60, 60, 260, 60, 297, 46);
  c.bezierCurveTo(286, 68, 276, 71, 258, 71);
  c.lineTo(62, 71);
  c.bezierCurveTo(44, 71, 32, 66, 24, 46);
  c.fill();
  houseBox(c, 0, 1, 320, 13, 6.5, "#ffffff", 2.6);
}

function drawTubBack(bath, now) {
  const { x, w, top, water } = HOUSE_TUB;
  if (x > state.cameraX + canvas.width + 60 || x + w < state.cameraX - 60) return;
  // Shower curtain, drawn back, and the rail it hangs from
  houseBox(ctx, x - 16, HOUSE_UP - 330, w + 32, 7, 3, "#d3dde1", 2);
  housePath(ctx, "#f5d58a", () => {
    ctx.moveTo(x - 6, HOUSE_UP - 324);
    ctx.lineTo(x + 56, HOUSE_UP - 324);
    ctx.quadraticCurveTo(x + 46, HOUSE_UP - 190, x + 52, top + 4);
    ctx.lineTo(x - 8, top + 4);
    ctx.quadraticCurveTo(x, HOUSE_UP - 190, x - 6, HOUSE_UP - 324);
  });
  for (let i = 0; i < 4; i++) {
    housePath(ctx, null, () => { ctx.moveTo(x + 6 + i * 13, HOUSE_UP - 322); ctx.lineTo(x + 4 + i * 13, top + 2); }, 1.3);
    casinoDot(ctx, x + 12 + i * 11, HOUSE_UP - 290 + i * 48, 7, 5.5, "#e2453c");
  }
  // Tap, still running
  housePath(ctx, null, () => { ctx.moveTo(x + w - 22, top - 2); ctx.lineTo(x + w - 22, top - 46); ctx.quadraticCurveTo(x + w - 22, top - 58, x + w - 38, top - 58); ctx.lineTo(x + w - 50, top - 52); }, 11);
  ctx.strokeStyle = "#f6c95c";
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.fillStyle = "rgba(120, 205, 245, 0.85)";
  ctx.fillRect(x + w - 54 + Math.sin(now * 0.02) * 0.6, top - 50, 7, water - top + 52);
  // Water and the far suds
  ctx.fillStyle = "#7fd0ee";
  ctx.fillRect(x + 14, water - 3, w - 28, 12);
  drawTubSuds(bath, now, 1, -5);
}

function drawTubSuds(bath, now, layer, lift) {
  const { x, w, water } = HOUSE_TUB;
  for (let i = 0; i < 17; i++) {
    const r = (layer ? 8 : 5) + casinoRandom(i + layer * 31) * (layer ? 9 : 6);
    const bx = x + 26 + (i * (w - 52)) / 16;
    const away = Math.abs(bx - (state.dog.x + state.dog.w / 2)) < 50 && bath.inTub ? 5 : 0;
    const by = water + lift + away + Math.sin(now * 0.002 + i * 1.3) * (1.5 + bath.ripple * 7);
    casinoDot(ctx, bx, by, r + 1.4, r + 1.4, "#8fbfd6");
    casinoDot(ctx, bx, by, r, r, "#f7fdff");
  }
}

function drawTubFront(bath, now) {
  const { x, w, top } = HOUSE_TUB;
  if (x > state.cameraX + canvas.width + 60 || x + w < state.cameraX - 60) return;
  drawTubSuds(bath, now, 0, 6);
  ctx.drawImage(casinoLayer("house-tub", w + 4, 86, (c) => { c.translate(2, 0); paintTub(c); }), x - 2, top - 2, w + 4, 86);
}

// The pile is drawn in two halves, so Henry can be buried in the middle of it.
function drawTowelPile(bath, front) {
  const { x, w } = HOUSE_TOWELS;
  if (x > state.cameraX + canvas.width + 60 || x + w < state.cameraX - 60) return;
  const rolling = bath.phase === "rolling";
  const heaps = front
    ? [[0, 20, 62, 24, 0], [66, 17, 60, 21, 2], [124, 19, 58, 24, 4]]
    : [[14, 34, 70, 30, 3], [88, 36, 74, 32, 1], [44, 54, 84, 30, 2], [64, 68, 54, 22, 0]];
  heaps.forEach(([dx, rise, hw, hh, color], i) => {
    const jiggle = rolling ? Math.sin(bath.clock * 0.5 + i * 2) * 3.5 : 0;
    const sag = rolling && !front ? 12 : 0;
    const left = x + dx + jiggle;
    const top = HOUSE_UP - rise + sag + (rolling ? Math.cos(bath.clock * 0.43 + i) * 2 : 0);
    housePath(ctx, HOUSE_TOWEL_COLORS[color], () => {
      ctx.moveTo(left, top + hh);
      ctx.bezierCurveTo(left - 8, top + 6, left + 10, top - 4, left + hw * 0.45, top);
      ctx.bezierCurveTo(left + hw * 0.8, top - 5, left + hw + 10, top + 6, left + hw, Math.min(HOUSE_UP, top + hh));
      ctx.closePath();
    });
    housePath(ctx, null, () => {
      ctx.moveTo(left + 8, top + hh * 0.55);
      ctx.quadraticCurveTo(left + hw * 0.5, top + hh * 0.2, left + hw - 7, top + hh * 0.6);
    }, 1.3);
  });
}

function drawHouse(level) {
  const bath = level.bath;
  const now = Date.now();
  ctx.save();
  // Attic rafters, and the dark between the walls
  ctx.fillStyle = "#4a2c1d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(-state.cameraX, -state.cameraY);
  ctx.fillStyle = "#6b4128";
  const roof = HOUSE_UP - HOUSE_ROOM_H;
  for (let x = Math.floor(state.cameraX / 120) * 120; x < state.cameraX + canvas.width; x += 120) ctx.fillRect(x, roof - 90, 26, 78);
  ctx.fillRect(state.cameraX, roof - 14, canvas.width, 14);

  drawHouseStairwell();
  for (const room of HOUSE_ROOMS) drawHouseRoom(room);
  drawHouseDoorway(1180, HOUSE_DOWN);
  for (const x of [3900, 5100, 5680, 6400, 8640]) drawHouseDoorway(x, HOUSE_UP);
  // The cut edge of the floor beside the stairwell
  houseBox(ctx, HOUSE_WELL_X - 8, HOUSE_UP, 9, HOUSE_SLAB, 2, "#a5622f", 2);

  for (const [look, x, floor, lift] of HOUSE_DECOR) drawHouseArt(look, x, floor - lift - HOUSE_ART[look][1] + 1);
  HOUSE_FURNITURE.forEach(([look, x, floor, , height], i) => {
    const [dx, dy] = HOUSE_FURNITURE_OFFSET[look] || [-2, -2];
    drawHouseArt(look, x + dx, floor - height + dy);
    drawHouseTrinkets(look, x, floor - height, i);
  });
  drawTubBack(bath, now);
  drawTowelPile(bath, false);

  for (const puddle of bath.puddles) {
    ctx.globalAlpha = Math.min(0.75, (420 - puddle.age) / 200);
    casinoDot(ctx, puddle.x, puddle.y + 1, puddle.r, 3.4, "#6cc5f5");
    casinoDot(ctx, puddle.x - puddle.r * 0.3, puddle.y, puddle.r * 0.35, 1.1, "#e2f7ff");
  }
  // A light wash keeps the scenery behind Henry and the bad guys.
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255, 246, 228, 0.14)";
  ctx.fillRect(state.cameraX, state.cameraY, canvas.width, canvas.height);
  ctx.restore();
}

function drawHouseBoxes(p) {
  const size = 58;
  for (let row = 0; row * size < p.h; row++) {
    for (let k = 0; k < 2; k++) {
      const n = casinoRandom(p.x + row * 7 + k * 3);
      const x = p.x + k * size + (n - 0.5) * 5;
      const y = p.y + p.h - (row + 1) * size + 1;
      houseBox(ctx, x, y, size, size, 2, n > 0.5 ? "#d6a266" : "#c99457");
      ctx.fillStyle = "#ecd3a4";
      ctx.fillRect(x + size / 2 - 5, y + 1, 10, 18);
      ctx.fillStyle = "rgba(58, 36, 26, 0.75)";
      if (n > 0.66) {
        ctx.font = "900 11px 'Roboto', system-ui";
        ctx.textAlign = "center";
        ctx.fillText(["FRAGILE", "TOYS", "BOOKS"][row % 3], x + size / 2, y + 40);
      } else if (n < 0.33) {
        casinoDot(ctx, x + 20, y + 42, 5, 4, "rgba(58, 36, 26, 0.6)");
        for (const [dx, dy] of [[-5, -5], [0, -8], [5, -5]]) casinoDot(ctx, x + 20 + dx, y + 42 + dy, 2, 2.4, "rgba(58, 36, 26, 0.6)");
      }
    }
  }
  ctx.textAlign = "start";
}

function drawToyBricks(s) {
  const floor = s.y + s.h;
  const brick = (x, y, color) => {
    for (const dx of [3, 11]) houseBox(ctx, x + dx, y - 3, 5, 4, 1, color, 1.2);
    houseBox(ctx, x, y, 19, 9, 1.5, color, 1.6);
  };
  const count = Math.floor(s.w / 20);
  for (let i = 0; i < count; i++) brick(s.x + i * 20 + 1, floor - 9, TOY_BRICK_COLORS[i % 4]);
  for (let i = 0; i < count - 1; i++) brick(s.x + i * 20 + 11, floor - 18, TOY_BRICK_COLORS[(i + 2) % 4]);
}

// A robot vacuum with a grudge, 60 x 24.
function drawVacuumFigure(phase, dying) {
  villainShape(() => ctx.ellipse(17, 21, 5, 3, 0, 0, Math.PI * 2), "#2a2a30");
  villainShape(() => ctx.ellipse(44, 21, 5, 3, 0, 0, Math.PI * 2), "#2a2a30");
  // Side brush
  ctx.save();
  ctx.strokeStyle = "#f6c52f";
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(54, 19);
    ctx.lineTo(60 + (dying ? 0 : Math.sin(phase * 2 + i) * 3), 21 + i * 2);
    ctx.stroke();
  }
  ctx.restore();
  villainShape(() => {
    ctx.moveTo(2, 18);
    ctx.quadraticCurveTo(2, 7, 14, 6);
    ctx.lineTo(46, 6);
    ctx.quadraticCurveTo(58, 7, 58, 18);
    ctx.quadraticCurveTo(58, 21, 54, 21);
    ctx.lineTo(6, 21);
    ctx.quadraticCurveTo(2, 21, 2, 18);
    ctx.closePath();
  }, dying ? "#5b6068" : "#717884");
  ctx.fillStyle = "#4b505a";
  ctx.fillRect(4, 15, 52, 3);
  villainShape(() => ctx.roundRect(19, 2, 17, 5, 2), "#e2453c");
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.fillRect(10, 8, 24, 2);
  villainEye(42, 11, 2.6, dying, 0.6);
  villainEye(50, 11, 2.6, dying, -0.6);
}

// A cross rubber duck, 42 x 38.
function drawDuckFigure(phase, dying) {
  const yellow = dying ? "#d3ac3c" : "#ffd23c";
  const waddle = dying ? 0 : Math.sin(phase * 0.7) * 0.07;
  ctx.translate(20, 38);
  ctx.rotate(waddle);
  ctx.translate(-20, -38);
  villainShape(() => {
    ctx.moveTo(3, 18);
    ctx.quadraticCurveTo(10, 24, 18, 20);
    ctx.lineTo(32, 20);
    ctx.quadraticCurveTo(40, 30, 31, 37);
    ctx.lineTo(12, 37);
    ctx.quadraticCurveTo(1, 33, 3, 18);
    ctx.closePath();
  }, yellow);
  villainShape(() => { ctx.moveTo(10, 25); ctx.quadraticCurveTo(18, 22, 22, 27); ctx.quadraticCurveTo(18, 33, 10, 25); }, "#f5b726");
  villainShape(() => ctx.ellipse(27, 12, 10.5, 10.5, 0, 0, Math.PI * 2), yellow);
  villainShape(() => { ctx.moveTo(35, 11); ctx.quadraticCurveTo(43, 11, 42, 15); ctx.quadraticCurveTo(38, 19, 34, 17); ctx.closePath(); }, "#ff7a3d");
  villainEye(30, 9, 3, dying, 0.6);
}

// ---- Level 17: moles and critters ----
function moleCount(level) {
  return level?.backyard ? level.enemies.filter((e) => e.kind === "popMole").length : 0;
}

function molesLeft(level) {
  return level.yard ? level.enemies.filter((e) => e.kind === "popMole" && !e.dead).length : 0;
}

// Moles duck when barked at, and an opossum's first defeat is an act. True when the enemy gets away with it.
function dodgesDefeat(e) {
  if (e.kind === "popMole") {
    if (e.phase === "up" || e.phase === "rumble") setMolePhase(e, "sink");
    return true;
  }
  if (e.kind !== "opossum") return false;
  if (e.fainted) return e.faint > YARD_FAINT_TICKS - 20; // the blow that floored it doesn't count twice
  e.fainted = true;
  e.faint = YARD_FAINT_TICKS;
  return true;
}

function setMolePhase(mole, phase) {
  mole.phase = phase;
  mole.clock = YARD_MOLE_TICKS[phase];
}

function spawnYardDirt(x, count, power) {
  for (let i = 0; i < count; i++) {
    state.dirtBursts.push({
      x: x + (Math.random() - 0.5) * 40,
      y: YARD_GROUND - 6,
      vx: (Math.random() - 0.5) * power,
      vy: -Math.random() * power,
      r: 1.8 + Math.random() * 2.6,
      bornAt: Date.now(),
      life: 420,
      color: i % 2 ? "#7b4f2c" : "#9a6a3c",
    });
  }
}

function updateYard(level, dog) {
  level.yard.ticks += 1;
  level.enemies.forEach((e, i) => {
    if (e.kind === "popMole" && !e.dead) updateYardMole(level, e, dog, i);
  });
  level.yard.stink = level.yard.stink.filter((cloud) => {
    cloud.age += 1;
    cloud.x += cloud.vx;
    cloud.vx *= 0.965;
    cloud.y -= 0.2;
    const r = stinkRadius(cloud) * 0.7;
    if (cloud.age < YARD_STINK_TICKS - 30 && intersects(dog, { x: cloud.x - r, y: cloud.y - r, w: r * 2, h: r * 2 })) takeHit("Pee-yew! Skunked!");
    return cloud.age < YARD_STINK_TICKS;
  });
}

function updateYardMole(level, e, dog, index) {
  const center = e.x + e.w / 2;
  if (!e.phase) {
    setMolePhase(e, "down");
    e.clock = 20 + ((index * 23) % 50);
  }
  if (Math.abs(dog.x + dog.w / 2 - center) < 700) e.clock -= 1;
  if (e.phase === "rumble" && e.clock % 6 === 0) spawnYardDirt(center, 2, 4);
  if (e.clock <= 0) {
    setMolePhase(e, { down: "rumble", rumble: "up", up: "sink", sink: "down" }[e.phase]);
    if (e.phase === "up") spawnYardDirt(center, 9, 7);
  }
  const rise = e.rise || 0;
  e.rise = e.phase === "up" ? Math.min(1, rise + 0.14) : Math.max(0, rise - 0.12);
  e.h = YARD_MOLE_RISE * e.rise;
  e.y = YARD_GROUND - e.h;
  if (e.rise < 0.35 || !intersects(dog, e)) return;

  const fell = dog.vy > 0 && dog.y + dog.h - dog.vy <= e.y + 18;
  if (fell || state.rainbowInvincible) {
    e.dead = true;
    e.boppedAt = level.yard.ticks;
    if (fell) {
      dog.y = e.y - dog.h;
      dog.vy = STOMP_BOUNCE_VELOCITY;
      dog.onGround = false;
    }
    spawnYardDirt(center, 12, 8);
    playKillSound();
    const left = molesLeft(level);
    statusEl.textContent = left ? `${level.name}: Bop! ${left} mole${left === 1 ? "" : "s"} to go` : `${level.name}: That was the last mole!`;
  } else if (e.rise > 0.6) {
    takeHit("A mole got you! Jump on its head.");
  }
}

function moveYardCritter(level, e, dog) {
  e.age = (e.age || 0) + 1;
  e.baseY ??= e.y;
  const dx = dog.x + dog.w / 2 - (e.x + e.w / 2);
  const near = Math.abs(dog.y + dog.h - e.baseY - e.h) < 100;
  let speed = e.speed;
  if (e.faint) {
    e.faint -= 1;
    if (!e.faint) e.speed *= 1.6; // up again, and cross about it
    return;
  }
  if (e.kind === "raccoon" || e.kind === "goat") {
    e.charging = near && Math.abs(dx) < 240 && dog.x + dog.w > e.minX - 20 && dog.x < e.maxX + 20;
    if (e.charging) {
      speed *= 2;
      if (Math.abs(dx) > 24) e.dir = Math.sign(dx);
    }
  }
  if (e.kind === "skunk") {
    e.reload = Math.max(0, (e.reload ?? 40) - 1);
    if (e.aim) {
      e.aim -= 1;
      if (!e.aim) sprayStink(level, e);
      return;
    }
    if (!e.reload && near && Math.abs(dx) < 280) {
      e.dir = dx > 0 ? -1 : 1; // the back end does the aiming
      e.aim = YARD_SKUNK_AIM_TICKS;
      e.reload = YARD_SKUNK_RELOAD_TICKS;
      return;
    }
  }
  e.x += speed * e.dir;
  if (e.x < e.minX) {
    e.x = e.minX;
    e.dir = 1;
  } else if (e.x + e.w > e.maxX) {
    e.x = e.maxX - e.w;
    e.dir = -1;
  }
  if (e.kind === "squirrel") e.y = e.baseY - Math.abs(Math.sin(e.age * 0.13)) * 28;
}

function sprayStink(level, e) {
  level.yard.stink.push({ x: e.dir > 0 ? e.x + 4 : e.x + e.w - 4, y: e.y + 20, vx: -e.dir * 4.4, age: 0 });
  const volume = sfxVolume(0.06);
  if (volume > 0) tone(320, 260, "sawtooth", volume, 90);
}

function stinkRadius(cloud) {
  return 14 + Math.min(1, cloud.age / 40) * 20;
}

// A squirrel, 46 x 42, facing right like the rest.
function drawSquirrelFigure(phase, dying) {
  const fur = dying ? "#8a5a3a" : "#b8703a";
  const pale = "#f4dcb8";
  const sway = dying ? 0 : Math.sin(phase * 0.6) * 2;
  villainShape(() => {
    ctx.moveTo(14, 38);
    ctx.bezierCurveTo(-4, 36, -2 + sway, 22, 4 + sway, 16);
    ctx.bezierCurveTo(-4 + sway, 2, 16 + sway, -3, 18 + sway, 8);
    ctx.bezierCurveTo(19 + sway, 14, 12, 15, 13, 21);
    ctx.bezierCurveTo(14, 27, 20, 28, 20, 36);
    ctx.closePath();
  }, dying ? "#9a6a48" : "#cf8748");
  ctx.save();
  ctx.strokeStyle = "rgba(255, 226, 180, 0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 33);
  ctx.bezierCurveTo(2, 24, 10, 18, 8 + sway, 9);
  ctx.stroke();
  ctx.restore();
  villainShape(() => ctx.ellipse(23, 40, 7, 2.4, 0, 0, Math.PI * 2), fur);
  villainShape(() => {
    ctx.moveTo(15, 38);
    ctx.bezierCurveTo(12, 24, 20, 18, 28, 20);
    ctx.bezierCurveTo(36, 24, 34, 36, 30, 40);
    ctx.lineTo(18, 40);
    ctx.closePath();
  }, fur);
  ctx.fillStyle = pale;
  ctx.beginPath();
  ctx.ellipse(29, 31, 4, 7, -0.1, 0, Math.PI * 2);
  ctx.fill();
  villainShape(() => { ctx.moveTo(25, 9); ctx.lineTo(25, 0); ctx.lineTo(31, 6); ctx.closePath(); }, fur);
  villainShape(() => {
    ctx.moveTo(22, 15);
    ctx.bezierCurveTo(22, 5, 34, 4, 38, 10);
    ctx.quadraticCurveTo(45, 13, 44, 17);
    ctx.quadraticCurveTo(40, 23, 31, 22);
    ctx.quadraticCurveTo(22, 21, 22, 15);
    ctx.closePath();
  }, fur);
  ctx.fillStyle = pale;
  ctx.beginPath();
  ctx.ellipse(38, 18, 4.5, 2.8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  villainShape(() => ctx.arc(44, 14, 1.7, 0, Math.PI * 2), "#3a1e14");
  ctx.fillStyle = "#fff";
  ctx.fillRect(39, 20, 3, 3.4);
  // Acorn, held like a weapon
  villainShape(() => ctx.ellipse(39, 30, 4, 5, 0, 0, Math.PI * 2), "#d79a4a");
  villainShape(() => ctx.ellipse(39, 26.5, 5, 2.4, 0, 0, Math.PI * 2), "#7a4a26");
  villainShape(() => ctx.ellipse(34, 30, 4.5, 2.2, -0.2, 0, Math.PI * 2), fur);
  villainEye(33, 12, 2.9, dying, 0.6);
}

// Four stubby legs, shared by the animals that walk low to the ground.
function yardLegs(xs, y, h, phase, still, color) {
  xs.forEach((x, i) => {
    const step = still ? 0 : Math.sin(phase + i * 1.9) * 2.4;
    villainShape(() => ctx.roundRect(x + step, y, 6.5, h, 3), color);
  });
}

// An opossum, 66 x 38.
function drawOpossumFigure(phase, dying, e) {
  const still = dying || Boolean(e.faint);
  const fur = dying ? "#8f8d92" : "#bab8bf";
  ctx.save();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(9, 24);
  ctx.bezierCurveTo(-3, 22, -2, 8, 5, 9);
  ctx.bezierCurveTo(10, 10, 7, 16, 4, 14);
  ctx.stroke();
  ctx.strokeStyle = "#f0a9a8";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
  yardLegs([12, 22, 36, 44], 27, 11, phase, still, "#4a434a");
  villainShape(() => {
    ctx.moveTo(7, 26);
    ctx.bezierCurveTo(5, 10, 22, 6, 34, 9);
    ctx.bezierCurveTo(46, 11, 52, 18, 50, 27);
    ctx.quadraticCurveTo(46, 33, 30, 33);
    ctx.quadraticCurveTo(10, 34, 7, 26);
    ctx.closePath();
  }, fur);
  ctx.save();
  ctx.strokeStyle = "rgba(70, 66, 78, 0.55)";
  ctx.lineWidth = 1.4;
  for (const [x, y] of [[14, 16], [20, 12], [27, 15], [34, 12], [18, 22], [26, 23], [36, 21]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 4);
    ctx.stroke();
  }
  ctx.restore();
  villainShape(() => ctx.ellipse(43, 8, 4.6, 5, -0.3, 0, Math.PI * 2), "#3a3138");
  ctx.fillStyle = "#f0a9a8";
  ctx.beginPath();
  ctx.ellipse(43.5, 9, 2.2, 2.6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  villainShape(() => {
    ctx.moveTo(39, 18);
    ctx.bezierCurveTo(39, 8, 50, 8, 54, 13);
    ctx.lineTo(64, 19);
    ctx.quadraticCurveTo(65, 23, 60, 23);
    ctx.lineTo(49, 27);
    ctx.quadraticCurveTo(39, 26, 39, 18);
    ctx.closePath();
  }, "#fbf6f1");
  villainShape(() => ctx.arc(64, 20, 2.3, 0, Math.PI * 2), "#f0a9a8");
  if (still) {
    villainShape(() => ctx.ellipse(58, 26, 2.6, 4.5, 0.3, 0, Math.PI * 2), "#f0627f");
  } else {
    ctx.fillStyle = "#fff";
    for (const x of [53, 56, 59]) {
      mailPoly(ctx, [[x, 23.6], [x + 2.6, 22.8], [x + 1.4, 26.4]]);
      ctx.fill();
      ctx.save();
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.restore();
    }
  }
  villainEye(50, 15, 2.7, still, 0.5);
}

// A raccoon, 60 x 44.
function drawRaccoonFigure(phase, dying, e) {
  const fur = dying ? "#6a6a72" : "#8d8f9a";
  const dark = "#34323a";
  const wag = dying ? 0 : Math.sin(phase * 0.5) * 3;
  const tail = () => {
    ctx.moveTo(14, 30);
    ctx.bezierCurveTo(2, 30, -3, 18 + wag, 2, 8 + wag);
    ctx.bezierCurveTo(6, 2 + wag, 13, 6 + wag, 12, 13);
    ctx.bezierCurveTo(11, 20, 16, 22, 20, 22);
    ctx.closePath();
  };
  villainShape(tail, fur);
  ctx.save();
  ctx.beginPath();
  tail();
  ctx.clip();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3.6;
  for (const y of [7, 15, 23]) {
    ctx.beginPath();
    ctx.moveTo(-4, y + wag * 0.7 + 1);
    ctx.lineTo(16, y + wag * 0.7 + 3);
    ctx.stroke();
  }
  ctx.restore();
  yardLegs([16, 24, 35, 42], 33, 11, phase * (e.charging ? 1.6 : 1), dying, dark);
  villainShape(() => {
    ctx.moveTo(12, 30);
    ctx.bezierCurveTo(11, 16, 24, 13, 35, 16);
    ctx.bezierCurveTo(46, 19, 49, 28, 46, 35);
    ctx.quadraticCurveTo(30, 41, 15, 37);
    ctx.quadraticCurveTo(12, 35, 12, 30);
    ctx.closePath();
  }, fur);
  for (const x of [37, 49]) {
    villainShape(() => ctx.ellipse(x, 6, 4.2, 4.6, 0, 0, Math.PI * 2), fur);
    ctx.fillStyle = "#f2dcd4";
    ctx.beginPath();
    ctx.ellipse(x, 7, 2, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const head = () => {
    ctx.moveTo(31, 16);
    ctx.bezierCurveTo(31, 4, 52, 3, 54, 14);
    ctx.quadraticCurveTo(60, 18, 59, 21);
    ctx.quadraticCurveTo(55, 28, 43, 28);
    ctx.quadraticCurveTo(31, 26, 31, 16);
    ctx.closePath();
  };
  villainShape(head, "#e9e6ea");
  ctx.save();
  ctx.beginPath();
  head();
  ctx.clip();
  ctx.fillStyle = fur;
  ctx.fillRect(30, 2, 30, 8);
  ctx.fillStyle = dark; // the bandit mask
  ctx.beginPath();
  ctx.ellipse(45, 15, 13, 4.8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  head();
  ctx.stroke();
  villainShape(() => ctx.arc(58.5, 19, 2.3, 0, Math.PI * 2), "#1a1216");
  ctx.beginPath();
  ctx.moveTo(56, 23);
  ctx.quadraticCurveTo(51, 26, 47, 23);
  ctx.stroke();
  villainEye(41, 14.5, 2.7, dying, 0);
  villainEye(50, 15, 2.7, dying, 0);
  if (e.charging && !dying) {
    ctx.fillStyle = "#fff";
    mailPoly(ctx, [[50, 24.4], [53.4, 24], [52, 28]]);
    ctx.fill();
  }
}

// A skunk, 56 x 44. The tail goes up before it sprays.
function drawSkunkFigure(phase, dying, e) {
  const coat = dying ? "#4a464e" : "#2b2830";
  const aiming = Boolean(e.aim);
  const shake = aiming ? Math.sin(phase * 3) * 1.5 : 0;
  ctx.save();
  ctx.translate(13, 28);
  ctx.rotate(aiming ? 0.34 + shake * 0.05 : Math.sin(phase * 0.4) * 0.08);
  villainShape(() => {
    ctx.moveTo(2, 4);
    ctx.bezierCurveTo(-16, 0, -17, -24, -3, -27);
    ctx.bezierCurveTo(8, -29, 10, -16, 3, -12);
    ctx.bezierCurveTo(-1, -9, 3, -4, 7, -2);
    ctx.closePath();
  }, coat);
  ctx.strokeStyle = "#fbf8f4";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.bezierCurveTo(-9, -6, -9, -19, 0, -22);
  ctx.stroke();
  ctx.restore();
  yardLegs([14, 22, 32, 39], 34, 10, phase, dying || aiming, coat);
  villainShape(() => {
    ctx.moveTo(9, 31);
    ctx.bezierCurveTo(8, 18, 22, 15, 32, 18);
    ctx.bezierCurveTo(43, 21, 46, 30, 42, 36);
    ctx.quadraticCurveTo(28, 41, 13, 37);
    ctx.quadraticCurveTo(9, 35, 9, 31);
    ctx.closePath();
  }, coat);
  ctx.save();
  ctx.strokeStyle = "#fbf8f4";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(12, 25);
  ctx.quadraticCurveTo(22, 17, 36, 22);
  ctx.stroke();
  ctx.restore();
  villainShape(() => ctx.ellipse(37, 13, 3.4, 3.8, 0, 0, Math.PI * 2), coat);
  villainShape(() => {
    ctx.moveTo(33, 21);
    ctx.bezierCurveTo(33, 10, 46, 11, 49, 18);
    ctx.quadraticCurveTo(55, 21, 54, 25);
    ctx.quadraticCurveTo(50, 31, 41, 30);
    ctx.quadraticCurveTo(33, 29, 33, 21);
    ctx.closePath();
  }, coat);
  ctx.save();
  ctx.strokeStyle = "#fbf8f4";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(38, 14.5);
  ctx.quadraticCurveTo(46, 14, 51, 21);
  ctx.stroke();
  ctx.restore();
  villainShape(() => ctx.arc(54, 23.5, 2.1, 0, Math.PI * 2), "#f0a9a8");
  villainEye(43, 21, 3, dying, 0.4);
}

const YARD_FIGURES = {
  popMole: { w: 48, h: 52, draw: () => {} }, // drawn with its hole, in drawYardGround
  squirrel: { w: 46, h: 42, draw: drawSquirrelFigure },
  opossum: { w: 66, h: 38, draw: drawOpossumFigure },
  raccoon: { w: 60, h: 44, draw: drawRaccoonFigure },
  skunk: { w: 56, h: 44, draw: drawSkunkFigure },
  goose: { w: 50, h: 48, draw: drawGooseFigure },
  goat: { w: 62, h: 50, draw: drawGoatFigure },
};

// The front of a mole, standing up in its hole: 48 wide, origin at the top middle of its head.
function drawPopMole(now, bopped = false) {
  const velvet = "#5a443a";
  const pink = "#f2a0a6";
  villainShape(() => {
    ctx.moveTo(-20, 62);
    ctx.lineTo(-20, 20);
    ctx.bezierCurveTo(-20, -6, 20, -6, 20, 20);
    ctx.lineTo(20, 62);
    ctx.closePath();
  }, velvet);
  ctx.fillStyle = "rgba(255, 230, 210, 0.16)";
  ctx.beginPath();
  ctx.ellipse(-7, 7, 8, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8a6a58";
  ctx.beginPath();
  ctx.ellipse(0, 50, 13, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  villainShape(() => ctx.ellipse(0, 25, 12, 8, 0, 0, Math.PI * 2), "#a98672");
  for (const x of [-4.2, 0.2]) villainShape(() => ctx.roundRect(x, 29, 4, 6.5, 1), "#fffdf5");
  villainShape(() => ctx.ellipse(0, 20, 5.5, 4, 0, 0, Math.PI * 2), pink);
  villainEye(-8.5, 12.5, 3.6, bopped, 0.5);
  ctx.save();
  ctx.scale(-1, 1);
  villainEye(-8.5, 12.5, 3.6, bopped, 0.5);
  ctx.restore();
  const wave = bopped ? 0 : Math.sin(now * 0.012) * 2;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 19, 36 + wave * side);
    ctx.scale(side, 1);
    villainShape(() => ctx.ellipse(0, 0, 6.5, 5, -0.3, 0, Math.PI * 2), pink);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff4f0";
    for (const a of [-0.9, -0.3, 0.3]) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 4);
      ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 8);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// The noon sun is straight up, so every shadow falls directly underneath.
function drawNoonShadow(level, ent) {
  const cx = ent.x + ent.w / 2;
  const feet = ent.y + ent.h;
  let floor = Infinity;
  for (const p of level.platforms) if (cx >= p.x && cx <= p.x + p.w && p.y >= feet - 12) floor = Math.min(floor, p.y);
  if (floor === Infinity) return;
  const size = Math.max(0.45, 1 - (floor - feet) / 420);
  casinoDot(ctx, cx, floor + 2, ent.w * 0.5 * size, 4.5 * size, "rgba(24, 58, 24, 0.34)");
}

// Everything that sits on the lawn: shadows, molehills and the moles in them.
function drawYardGround(level) {
  const now = Date.now();
  const onScreen = (ent) => ent.x + ent.w > state.cameraX - 60 && ent.x < state.cameraX + canvas.width + 60;
  for (const e of level.enemies) if (e.kind !== "popMole" && !e.dead && !e.dying && onScreen(e)) drawNoonShadow(level, e);
  drawNoonShadow(level, state.dog);

  for (const e of level.enemies) {
    if (e.kind !== "popMole" || !onScreen(e)) continue;
    const x = e.x + e.w / 2;
    const ground = YARD_GROUND;
    const shake = e.phase === "rumble" && !e.dead ? Math.sin(now * 0.06) * 2 : 0;
    const sinceBop = e.dead ? level.yard.ticks - e.boppedAt : 0;
    ctx.save();
    ctx.translate(x + shake, ground);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    housePath(ctx, "#8a5a32", () => ctx.ellipse(0, 0, 42, 11, 0, 0, Math.PI * 2));
    casinoDot(ctx, 0, -2, 28, 6.5, "#2e1a10");
    const rise = e.dead ? Math.max(0, 1 - sinceBop / 18) : e.rise || 0;
    if (rise > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-60, -140, 120, 140);
      ctx.ellipse(0, -2, 27, 6.5, 0, 0, Math.PI);
      ctx.clip();
      ctx.translate(0, -rise * (YARD_MOLE_RISE + 2));
      if (e.dead) ctx.scale(1.2, 0.72);
      ctx.strokeStyle = VILLAIN_OUTLINE;
      ctx.lineWidth = 1.8;
      drawPopMole(now, e.dead);
      ctx.restore();
    }
    // Loose dirt along the near edge
    const lump = e.phase === "rumble" && !e.dead ? 4 : 0;
    housePath(ctx, "#a06c3e", () => {
      ctx.moveTo(-42, 1);
      ctx.quadraticCurveTo(-34, -6 - lump, -26, 2);
      ctx.quadraticCurveTo(-14, 1 - lump, 0, 5);
      ctx.quadraticCurveTo(14, 1 - lump, 26, 2);
      ctx.quadraticCurveTo(34, -6 - lump, 42, 1);
      ctx.quadraticCurveTo(30, 14, 0, 14);
      ctx.quadraticCurveTo(-30, 14, -42, 1);
      ctx.closePath();
    }, 1.8);
    for (const [dx, dy, r] of [[-28, 6, 2.6], [-12, 9, 2], [8, 8.5, 2.6], [24, 6, 2]]) casinoDot(ctx, dx, dy, r, r * 0.7, "#6f4526");
    if (e.dead && sinceBop < 50) {
      for (let i = 0; i < 4; i++) {
        const a = now * 0.008 + (i * Math.PI) / 2;
        ctx.fillStyle = "#ffe14d";
        drawMailStar(Math.cos(a) * 26, -26 + Math.sin(a) * 6, 6);
      }
    }
    ctx.restore();
  }
}

function drawStinkClouds(yard) {
  for (const cloud of yard.stink) {
    const r = stinkRadius(cloud);
    ctx.save();
    ctx.globalAlpha = Math.min(1, (YARD_STINK_TICKS - cloud.age) / 40) * 0.85;
    ctx.translate(cloud.x, cloud.y);
    const puffs = [0, 1, 2, 3, 4, 5].map((i) => {
      const a = i * 1.05 + cloud.age * 0.02;
      return [Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.42, r * (0.42 + (i % 3) * 0.06)];
    });
    for (const [grow, color] of [[2, "#4f6a1e"], [0, "#a9cf3f"]]) for (const [x, y, pr] of [...puffs, [0, 0, r * 0.6]]) casinoDot(ctx, x, y, pr + grow, pr + grow, color);
    for (const [x, y, pr] of puffs) casinoDot(ctx, x - pr * 0.2, y - pr * 0.3, pr * 0.5, pr * 0.35, "#d3ec7c");
    ctx.restore();
  }
}

function drawRoseBush(s) {
  const base = s.y + s.h;
  const n = Math.max(2, Math.round(s.w / 20));
  const step = s.w / n;
  for (let i = 0; i < n; i++) housePath(ctx, i % 2 ? "#2f7a3e" : "#3a8c49", () => ctx.ellipse(s.x + step * (i + 0.5), base - 9, step * 0.72, 12, 0, 0, Math.PI * 2), 2);
  // Long thorny canes poking out
  for (let i = 0; i <= n * 2; i++) {
    const x = s.x + (s.w * i) / (n * 2);
    const top = base - 20 - (i % 2) * 9;
    housePath(ctx, "#f6efd6", () => {
      ctx.moveTo(x - 3.5, base - 14);
      ctx.lineTo(x, top);
      ctx.lineTo(x + 3.5, base - 14);
      ctx.closePath();
    }, 1.4);
  }
  for (let i = 0; i < n; i++) {
    const x = s.x + step * (i + 0.5);
    const y = base - 11 + (i % 2) * 3;
    housePath(ctx, "#e5304a", () => ctx.arc(x, y, 6, 0, Math.PI * 2), 1.6);
    ctx.strokeStyle = "#8f1230";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0.4, 4.6);
    ctx.stroke();
  }
}

// A town siren on a pole, with a clock stuck at the last seconds before noon.
function drawSiren(s) {
  const now = Date.now();
  const x = s.x + s.w / 2;
  const base = s.y + s.h;
  const sounding = s.soundingUntil > now && !s.disabled;
  const jolt = sounding ? Math.sin(now * 0.09) * 2 : 0;
  houseBox(ctx, x - 6, s.y + 40, 12, base - s.y - 40, 2, "#8d979e");
  houseBox(ctx, x - 20, base - 12, 40, 14, 3, "#6d767c");
  ctx.save();
  ctx.translate(x + jolt, s.y + 26);
  if (sounding) drawSirenWave(now);
  const red = s.disabled ? "#9a8f8a" : "#e2453c";
  for (const side of [-1, 1]) {
    housePath(ctx, red, () => {
      ctx.moveTo(side * 8, -9);
      ctx.lineTo(side * 40, -24);
      ctx.quadraticCurveTo(side * 47, 0, side * 40, 24);
      ctx.lineTo(side * 8, 9);
      ctx.closePath();
    });
    housePath(ctx, "#5d1c18", () => ctx.ellipse(side * 40, 0, 6, 24, 0, 0, Math.PI * 2));
  }
  if (s.disabled) drawTennisBall(-40, 0, 13, 0.5); // wedged in the horn
  houseBox(ctx, -14, -17, 28, 34, 6, "#f6c95c");
  houseBox(ctx, -9, -25, 18, 9, 4, "#6d767c");
  ctx.restore();

  const cy = s.y + 84;
  housePath(ctx, "#6d767c", () => ctx.arc(x, cy, 27, 0, Math.PI * 2));
  housePath(ctx, "#fffdf5", () => ctx.arc(x, cy, 21, 0, Math.PI * 2), 1.6);
  ctx.save();
  ctx.translate(x, cy);
  ctx.lineCap = "round";
  ctx.strokeStyle = MAIL_ART_OUTLINE;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * 16, -Math.cos(a) * 16);
    ctx.lineTo(Math.sin(a) * 18, -Math.cos(a) * 18);
    ctx.stroke();
  }
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -14);
  ctx.stroke();
  const waiting = s.countdownStart && !s.disabled && !sounding;
  const left = waiting ? Math.max(0, SIREN_COUNTDOWN_MS - (now - s.countdownStart)) : 0;
  const a = (-left / SIREN_COUNTDOWN_MS) * Math.PI * 2;
  ctx.strokeStyle = "#e2453c";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.sin(a) * 16, -Math.cos(a) * 16);
  ctx.stroke();
  ctx.restore();
  if (waiting) {
    houseBox(ctx, x - 17, cy + 34, 34, 28, 8, "#fffdf5");
    ctx.save();
    ctx.fillStyle = "#c2261f";
    ctx.font = "bold 20px 'Roboto', system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${Math.ceil(left / 1000)}`, x, cy + 49);
    ctx.restore();
  }
}

// Sound rolling out of both horns.
function drawSirenWave(now) {
  ctx.save();
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const t = (now * 0.0012 + i / 4) % 1;
    ctx.strokeStyle = `rgba(226, 69, 60, ${0.75 * (1 - t)})`;
    for (const mid of [0, Math.PI]) {
      ctx.beginPath();
      ctx.arc(0, 0, 54 + t * 150, mid - 0.42, mid + 0.42);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// One mole face per molehill, under the bones. They light up as he gets them.
function drawMolesHUD(level) {
  const moles = level.enemies.filter((e) => e.kind === "popMole");
  const bopped = moles.filter((e) => e.dead).length;
  moles.forEach((_, i) => {
    ctx.save();
    ctx.translate(canvas.width - 28 - (moles.length - 1 - i) * 36, 56);
    if (i >= bopped) ctx.globalAlpha = 0.4;
    for (const side of [-1, 1]) housePath(ctx, "#f2a0a6", () => ctx.ellipse(side * 11, 5, 4, 3.2, 0, 0, Math.PI * 2), 1.4);
    housePath(ctx, i < bopped ? "#6b5145" : "#2a2422", () => ctx.arc(0, 0, 11, 0, Math.PI * 2), 1.8);
    housePath(ctx, "#f2a0a6", () => ctx.ellipse(0, 3, 4, 3, 0, 0, Math.PI * 2), 1.2);
    for (const side of [-1, 1]) casinoDot(ctx, side * 4.5, -3, 1.8, 1.8, "#fff");
    ctx.restore();
  });
}

// ---- Level 17: the yard itself ----
function paintYardNeighbors(c) {
  const green = ["#6db06c", "#97d286", "#4e8f56"];
  const lime = ["#8cc065", "#b9df86", "#64984c"];
  c.translate(0, 30);
  for (const [x, s, tones] of [[72, 1.1, lime], [300, 1.25, green], [470, 1.05, lime], [700, 1.25, green], [905, 1.1, lime], [1170, 1.25, green]]) paintMailTree(c, x, 300, s, tones);
  paintMailHouse(c, 90, 150, 84, { wall: "#f3cf9c", roof: "#b8543f", door: "#3f7f86", shutter: "#3f7f86" });
  paintMailHouse(c, 520, 146, 82, { wall: "#cfe0ea", roof: "#54708f", door: "#c4503f", shutter: "#3d5877" });
  paintMailHouse(c, 960, 150, 84, { wall: "#ecbfae", roof: "#76506a", door: "#6a4a33", shutter: "#76506a" });
  c.fillStyle = "rgba(214, 240, 255, 0.34)"; // noon haze keeps the neighbours in the distance
  c.globalCompositeOperation = "source-atop";
  c.fillRect(0, -30, 1280, 400);
}

// Cedar fence and lawn, one 480-wide tile that repeats across the whole yard.
function paintYardLawn(c) {
  houseBox(c, -10, 322, 500, 12, 0, "#c08a55");
  houseBox(c, -10, 418, 500, 12, 0, "#c08a55");
  for (let i = 0; i < 20; i++) {
    const x = i * 24;
    housePath(c, ["#dcae78", "#d6a66e", "#e2b683", "#d2a069"][(i * 7) % 4], () => {
      c.moveTo(x, 452);
      c.lineTo(x, 308);
      c.lineTo(x + 6, 300);
      c.lineTo(x + 18, 300);
      c.lineTo(x + 24, 308);
      c.lineTo(x + 24, 452);
      c.closePath();
    }, 1.6);
    c.strokeStyle = "rgba(110, 66, 30, 0.28)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x + 9, 316);
    c.quadraticCurveTo(x + 12, 360, x + 8, 440);
    c.stroke();
    for (const y of [328, 424]) casinoDot(c, x + 12, y, 1.6, 1.6, "rgba(70, 40, 20, 0.6)");
    if (i % 6 === 2) housePath(c, "#c08a55", () => c.ellipse(x + 14, 378, 3, 5, 0, 0, Math.PI * 2), 1.1);
  }
  const lawn = casinoGradient(c, 0, 446, 0, 540, "#8fd474", "#6cbd5f", "#4f9f52");
  housePath(c, lawn, () => {
    c.moveTo(-10, 450);
    for (let x = -10; x < 490; x += 10) {
      c.lineTo(x + 4, 443);
      c.lineTo(x + 10, 450);
    }
    c.lineTo(490, 545);
    c.lineTo(-10, 545);
    c.closePath();
  }, 1.5);
  // Mower stripes
  c.fillStyle = "rgba(226, 255, 170, 0.2)";
  for (const x of [0, 240]) {
    mailPoly(c, [[x + 30, 452], [x + 150, 452], [x + 120, 540], [x, 540]]);
    c.fill();
  }
  c.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = 6 + ((i * 89) % 466);
    const y = 464 + ((i * 53) % 74);
    c.strokeStyle = i % 3 ? "rgba(38, 104, 56, 0.5)" : "rgba(222, 250, 170, 0.8)";
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 3, y - 6);
    c.moveTo(x + 2, y);
    c.lineTo(x + 3, y - 8);
    c.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = 24 + ((i * 173) % 440);
    const y = 470 + ((i * 41) % 62);
    for (let k = 0; k < 5; k++) casinoDot(c, x + Math.cos(k * 1.257) * 3, y + Math.sin(k * 1.257) * 2.4, 2, 1.8, i % 2 ? "#ffffff" : "#ffe25e");
    casinoDot(c, x, y, 1.7, 1.5, "#e08a2c");
  }
}

// Straight overhead: 12:00, top centre, wherever Henry is in the yard.
function drawNoonSun(now) {
  const x = canvas.width / 2;
  const y = 62;
  const glow = ctx.createRadialGradient(x, y, 20, x, y, 300);
  glow.addColorStop(0, "rgba(255, 250, 200, 0.95)");
  glow.addColorStop(0.25, "rgba(255, 244, 170, 0.45)");
  glow.addColorStop(1, "rgba(255, 244, 170, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 300, 0, 600, 362);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(now * 0.0001);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    const len = (i % 2 ? 62 : 72) + Math.sin(now * 0.003 + i * 2) * 3;
    housePath(ctx, i % 2 ? "#ffb52e" : "#ffd23c", () => {
      ctx.moveTo(-8, -44);
      ctx.lineTo(0, -len);
      ctx.lineTo(8, -44);
      ctx.closePath();
    }, 1.8);
  }
  ctx.restore();
  housePath(ctx, "#ffe14d", () => ctx.arc(x, y, 38, 0, Math.PI * 2), 2.4);
  casinoDot(ctx, x - 11, y - 13, 15, 10, "rgba(255, 255, 255, 0.5)");
}

function drawYardBackdrop(level, cam) {
  const now = Date.now();
  ctx.fillStyle = casinoGradient(ctx, 0, 0, 0, 340, "#4fb4f5", "#a5dcfb", "#e2f6ff");
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawNoonSun(now);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (let i = 0; i < 5; i++) {
    const x = ((((i * 300 - cam * 0.08 + now * 0.004) % 1500) + 1500) % 1500) - 200;
    const y = 172 + (i % 3) * 20;
    for (const [dx, dy, rx, ry] of [[0, 0, 52, 15], [-20, -11, 22, 17], [14, -16, 27, 21]]) casinoDot(ctx, x + dx, y + dy, rx, ry, "rgba(255, 255, 255, 0.85)");
  }
  const far = casinoLayer("yard-far", 1280, 370, paintYardNeighbors);
  for (let x = -((cam * 0.3) % 1280); x < canvas.width; x += 1280) ctx.drawImage(far, x, 0, 1280, 370);
  const lawn = casinoLayer("yard-lawn", 480, 540, paintYardLawn);
  for (let x = -(cam % 480); x < canvas.width; x += 480) ctx.drawImage(lawn, x, 0, 480, 540);

  ctx.save();
  ctx.translate(-cam, 0);
  for (const [look, x, y] of YARD_SCENERY) drawYardArt(look, x, y);
  ctx.restore();
}

// Scenery Henry walks past: [look, x, height of its base].
const YARD_SCENERY = [
  ["house", 0, 0],
  ["flowers", 330, 462], ["gnome", 560, 470], ["flowers", 850, 462], ["birdbath", 960, 474], ["sunflowers", 1230, 462],
  ["clothesline", 2200, 474], ["flowers", 2440, 462], ["sandbox", 3010, 478], ["flowers", 3180, 462], ["sunflowers", 3480, 462],
  ["pool", 4170, 480], ["gnome", 4320, 470], ["sunflowers", 4980, 462], ["hose", 5580, 470], ["flowers", 5700, 462],
  ["clothesline", 6030, 474], ["birdbath", 6330, 474], ["flowers", 6400, 462],
];

// Each look is [width, room above its origin, room below, painter]. Platforms put the origin on the
// surface Henry stands on, scenery puts it on the grass.
const YARD_PAD = 60;
const YARD_ART = {
  picnic: [200, 30, 80, (c) => {
    for (const x of [34, 150]) {
      housePath(c, "#8a4d28", () => { c.moveTo(x + 2, 8); c.lineTo(x + 14, 8); c.lineTo(x - 10, 72); c.lineTo(x - 22, 72); c.closePath(); });
      housePath(c, "#8a4d28", () => { c.moveTo(x - 2, 8); c.lineTo(x + 10, 8); c.lineTo(x + 34, 72); c.lineTo(x + 22, 72); c.closePath(); });
    }
    houseBox(c, -12, 38, 224, 10, 3, "#b5703e");
    houseBox(c, 0, 0, 200, 12, 3, "#c98a50");
    // Gingham cloth
    housePath(c, "#fffdf5", () => { c.moveTo(50, 0); c.lineTo(150, 0); c.lineTo(156, 28); for (let x = 156; x > 44; x -= 14) c.quadraticCurveTo(x - 7, 36, x - 14, 28); c.closePath(); }, 1.8);
    c.fillStyle = "rgba(226, 69, 60, 0.6)";
    for (let x = 52; x < 148; x += 16) c.fillRect(x, 1, 8, 27);
    c.fillRect(48, 10, 105, 7);
  }],
  doghouse: [160, 30, 116, (c) => {
    houseBox(c, 12, 40, 136, 72, 2, "#e2453c");
    c.strokeStyle = "rgba(90, 20, 16, 0.4)";
    c.lineWidth = 1.5;
    for (const y of [58, 76, 94]) { c.beginPath(); c.moveTo(13, y); c.lineTo(147, y); c.stroke(); }
    housePath(c, "#2a1712", () => { c.moveTo(52, 111); c.lineTo(52, 84); c.arc(80, 84, 28, Math.PI, 0); c.lineTo(108, 111); c.closePath(); });
    housePath(c, "#6f7f8c", () => { c.moveTo(10, 0); c.lineTo(150, 0); c.lineTo(174, 46); c.lineTo(-14, 46); c.closePath(); });
    c.strokeStyle = "rgba(30, 30, 40, 0.4)";
    for (let row = 0; row < 3; row++) for (let x = -2 + row * 7; x < 160; x += 20) { c.beginPath(); c.arc(x + 4, 12 + row * 13, 9, 0.2, Math.PI - 0.2); c.stroke(); }
    houseBox(c, 4, -2, 152, 9, 4, "#8a9aa8");
    houseBox(c, 48, 52, 64, 17, 3, "#fff6dc", 1.8);
    c.fillStyle = "#3a241a";
    c.font = "bold 13px 'Roboto', system-ui";
    c.textAlign = "center";
    c.fillText("HENRY", 80, 65);
  }],
  woodpile: [170, 20, 80, (c) => {
    for (let row = 0; row < 3; row++) {
      const n = 7 - (row === 0 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = 12 + i * 24.4 + (row === 0 ? 12 : 0);
        const y = 14 + row * 22.5;
        housePath(c, ["#a5622f", "#8f5429", "#b5703e"][(i + row) % 3], () => c.arc(x, y, 12.4, 0, Math.PI * 2));
        housePath(c, "#f0cf96", () => c.arc(x, y, 8.6, 0, Math.PI * 2), 1.2);
        housePath(c, null, () => c.arc(x, y, 4.4, 0.4, 5.6), 1);
      }
    }
    houseBox(c, 0, 0, 170, 7, 2, "#8d979e");
  }],
  trash: [96, 30, 84, (c) => {
    for (const [x, color] of [[2, "#9aa6ad"], [50, "#7f9a86"]]) {
      housePath(c, color, () => { c.moveTo(x + 1, 12); c.lineTo(x + 43, 12); c.lineTo(x + 39, 79); c.lineTo(x + 5, 79); c.closePath(); });
      c.strokeStyle = "rgba(40, 50, 56, 0.45)";
      c.lineWidth = 2;
      for (const dx of [11, 19, 27, 35]) { c.beginPath(); c.moveTo(x + dx - 1, 18); c.lineTo(x + dx - 1 + (22 - dx) * 0.1, 74); c.stroke(); }
      houseBox(c, x - 3, 2, 50, 11, 4, "#b9c4ca");
      housePath(c, null, () => c.arc(x + 22, 2, 7, Math.PI, 0), 3);
    }
    housePath(c, "#f6d83c", () => { c.moveTo(28, 1); c.quadraticCurveTo(30, 16, 24, 22); c.quadraticCurveTo(36, 20, 35, 8); c.quadraticCurveTo(44, 12, 46, 20); c.quadraticCurveTo(48, 6, 36, 0); c.closePath(); }, 1.6);
  }],
  shed: [270, 30, 190, (c) => {
    houseBox(c, 10, 50, 250, 136, 1, "#8fb7a2");
    c.strokeStyle = "rgba(30, 70, 54, 0.35)";
    c.lineWidth = 1.6;
    for (let x = 28; x < 260; x += 18) { c.beginPath(); c.moveTo(x, 52); c.lineTo(x, 185); c.stroke(); }
    houseBox(c, 30, 76, 96, 110, 2, "#fdf8ec");
    for (const x of [37, 80]) {
      houseBox(c, x, 83, 39, 103, 1, "#b5543c", 1.8);
      housePath(c, null, () => { c.moveTo(x + 2, 86); c.lineTo(x + 37, 182); c.moveTo(x + 37, 86); c.lineTo(x + 2, 182); }, 1.4);
    }
    houseBox(c, 156, 82, 80, 52, 2, "#fdf8ec");
    houseBox(c, 163, 89, 66, 38, 1, "#9fd6ec", 1.6);
    housePath(c, null, () => { c.moveTo(196, 89); c.lineTo(196, 127); }, 2);
    houseBox(c, 150, 134, 92, 13, 2, "#a5622f");
    for (let i = 0; i < 7; i++) housePath(c, ["#f0627f", "#ffd45e", "#ffffff"][i % 3], () => c.arc(158 + i * 13, 131, 5.5, 0, Math.PI * 2), 1.3);
    housePath(c, "#6a5a78", () => { c.moveTo(16, 0); c.lineTo(254, 0); c.lineTo(286, 58); c.lineTo(-16, 58); c.closePath(); });
    c.strokeStyle = "rgba(30, 20, 40, 0.4)";
    for (let row = 0; row < 3; row++) for (let x = 8 - row * 8; x < 268 + row * 6; x += 22) { c.beginPath(); c.arc(x, 14 + row * 16, 10, 0.2, Math.PI - 0.2); c.stroke(); }
    houseBox(c, 6, -2, 258, 10, 4, "#85739a");
  }],
  planter: [92, 60, 102, (c) => {
    for (const [x, y, r] of [[18, -10, 12], [46, -20, 15], [74, -10, 12]]) housePath(c, "#4f9a55", () => c.ellipse(x, y + 6, r * 0.7, r, 0, 0, Math.PI * 2), 1.8);
    for (const [x, y] of [[18, -18], [46, -34], [74, -18]]) { housePath(c, "#f0627f", () => c.arc(x, y + 4, 8, 0, Math.PI * 2), 1.6); casinoDot(c, x, y + 4, 3, 3, "#ffd45e"); }
    for (const y of [4, 52]) {
      houseBox(c, 2, y, 88, 45, 2, "#c98a50");
      houseBox(c, 2, y, 88, 9, 2, "#b5703e", 1.6);
      houseBox(c, 2, y + 36, 88, 9, 2, "#b5703e", 1.6);
      housePath(c, null, () => { c.moveTo(6, y + 11); c.lineTo(86, y + 35); }, 1.6);
    }
    houseBox(c, 0, 0, 92, 10, 2, "#dba566");
  }],
  treehouse: [320, 210, 226, (c) => {
    housePath(c, "#8a5a36", () => {
      c.moveTo(112, 224); c.quadraticCurveTo(136, 200, 134, 120); c.lineTo(126, 8); c.lineTo(206, 8);
      c.lineTo(196, 120); c.quadraticCurveTo(196, 200, 222, 224); c.closePath();
    });
    c.strokeStyle = "rgba(50, 26, 12, 0.45)";
    c.lineWidth = 2;
    for (const x of [148, 166, 182]) { c.beginPath(); c.moveTo(x, 30); c.quadraticCurveTo(x + 6, 110, x - 2, 206); c.stroke(); }
    housePath(c, "#3a2014", () => c.ellipse(166, 140, 11, 16, 0, 0, Math.PI * 2));
    for (const y of [60, 96, 132, 168, 200]) houseBox(c, 232, y, 50, 7, 2, "#c98a50", 1.6);
    for (const x of [236, 272]) houseBox(c, x, 10, 6, 214, 2, "#b5703e", 1.6);
    paintMailPuff(c, [[14, -50, 40], [306, -50, 40], [56, -82, 44], [264, -82, 44], [108, -90, 42], [212, -90, 42]], "#5cab5d", "#8ed27c", "#3c8147");
    // The hut, open at the front
    houseBox(c, 86, -96, 148, 96, 2, "#dba566");
    c.strokeStyle = "rgba(110, 60, 24, 0.5)";
    c.lineWidth = 1.5;
    for (const y of [-76, -56, -36, -16]) { c.beginPath(); c.moveTo(87, y); c.lineTo(233, y); c.stroke(); }
    houseBox(c, 118, -72, 84, 72, [12, 12, 0, 0], "#5d3520");
    housePath(c, "#b8543f", () => { c.moveTo(66, -88); c.lineTo(160, -140); c.lineTo(254, -88); c.lineTo(246, -78); c.lineTo(160, -124); c.lineTo(74, -78); c.closePath(); });
    houseBox(c, 0, 0, 320, 14, 2, "#c98a50");
    for (let x = 40; x < 320; x += 40) housePath(c, null, () => { c.moveTo(x, 1); c.lineTo(x, 13); }, 1.2);
    housePath(c, "#b5703e", () => { c.moveTo(18, 14); c.lineTo(34, 14); c.lineTo(136, 92); c.lineTo(136, 110); c.closePath(); });
    housePath(c, "#b5703e", () => { c.moveTo(302, 14); c.lineTo(286, 14); c.lineTo(198, 84); c.lineTo(198, 102); c.closePath(); });
  }],
  grill: [100, 50, 84, (c) => {
    for (const [x0, x1] of [[28, 12], [72, 88]]) housePath(c, null, () => { c.moveTo(x0, 42); c.lineTo(x1, 76); }, 5);
    housePath(c, "#2f3238", () => { c.moveTo(6, 14); c.lineTo(94, 14); c.quadraticCurveTo(88, 50, 50, 50); c.quadraticCurveTo(12, 50, 6, 14); c.closePath(); });
    houseBox(c, 0, 4, 100, 10, 4, "#5b6068");
    houseBox(c, 0, 0, 100, 5, 2, "#aeb8be", 1.6);
    for (const x of [22, 46, 70]) houseBox(c, x - 10, -8, 20, 8, 4, "#b8543f", 1.5);
    casinoDot(c, 30, 24, 10, 3, "rgba(255, 255, 255, 0.25)");
  }],
  patio: [210, 150, 80, (c) => {
    houseBox(c, 101, -118, 8, 190, 2, "#e9e3d6");
    for (const [i, x0, x1] of [[0, -10, 34], [1, 34, 78], [2, 78, 132], [3, 132, 176], [4, 176, 220]]) housePath(c, i % 2 ? "#fffdf5" : "#3f8fc4", () => { c.moveTo(105, -140); c.quadraticCurveTo((x0 + 105) / 2, -128, x0, -88); c.quadraticCurveTo((x0 + x1) / 2, -78, x1, -88); c.quadraticCurveTo((x1 + 105) / 2, -128, 105, -140); c.closePath(); }, 1.8);
    for (const x of [26, 176]) houseBox(c, x, 10, 8, 64, 2, "#e9e3d6");
    houseBox(c, 0, 0, 210, 12, 6, "#fffdf5");
    houseBox(c, 88, 68, 34, 8, 3, "#8d979e");
  }],
  garden: [220, 74, 58, (c) => {
    for (const x of [34, 82, 138, 186]) {
      housePath(c, null, () => { c.moveTo(x, 4); c.lineTo(x, -54); }, 3);
      for (const [dx, dy] of [[-9, -12], [9, -20], [-8, -32], [8, -42], [0, -54]]) housePath(c, "#4f9a55", () => c.ellipse(x + dx, dy, 10, 6.5, dx * 0.06, 0, Math.PI * 2), 1.5);
      for (const [dx, dy] of [[-11, -22], [10, -32], [3, -8]]) housePath(c, "#e5392f", () => c.arc(x + dx, dy, 5.4, 0, Math.PI * 2), 1.5);
    }
    housePath(c, "#6f4526", () => { c.moveTo(4, 6); c.quadraticCurveTo(110, -10, 216, 6); c.closePath(); });
    houseBox(c, 0, 4, 220, 50, 2, "#b5703e");
    housePath(c, null, () => { c.moveTo(1, 28); c.lineTo(219, 28); }, 1.8);
    for (const x of [0, 104, 208]) houseBox(c, x, 0, 12, 54, 2, "#c98a50");
    houseBox(c, -4, 0, 228, 9, 2, "#dba566");
  }],
  greenhouse: [250, 30, 156, (c) => {
    c.globalAlpha = 0.78;
    houseBox(c, 6, 34, 238, 118, 2, "#c8eee6");
    c.globalAlpha = 1;
    for (const x of [30, 74, 176, 220]) {
      housePath(c, "#d9743f", () => { c.moveTo(x - 13, 124); c.lineTo(x + 13, 124); c.lineTo(x + 9, 148); c.lineTo(x - 9, 148); c.closePath(); }, 1.8);
      for (const a of [-0.7, 0, 0.7]) housePath(c, a ? "#5fae5c" : "#4f9a55", () => c.ellipse(x + a * 16, 106 - (a ? 0 : 8), 7, 20, a, 0, Math.PI * 2), 1.5);
    }
    houseBox(c, 98, 54, 54, 98, 2, "#e6f8f4");
    casinoDot(c, 144, 104, 3, 3, "#3a241a");
    for (const x of [6, 52, 98, 152, 198, 240]) houseBox(c, x - 2, 34, 6, 118, 1, "#fffdf5", 1.4);
    housePath(c, "#d8f4ee", () => { c.moveTo(24, 0); c.lineTo(226, 0); c.lineTo(256, 38); c.lineTo(-6, 38); c.closePath(); });
    for (const [x0, x1] of [[64, 46], [104, 98], [146, 152], [186, 204]]) housePath(c, null, () => { c.moveTo(x0, 1); c.lineTo(x1, 37); }, 2);
    houseBox(c, 12, -2, 226, 9, 3, "#fffdf5");
    houseBox(c, 0, 146, 250, 8, 2, "#8d979e");
  }],
  barrel: [84, 20, 98, (c) => {
    housePath(c, "#3f7fb0", () => { c.moveTo(6, 8); c.lineTo(78, 8); c.quadraticCurveTo(88, 50, 78, 93); c.lineTo(6, 93); c.quadraticCurveTo(-4, 50, 6, 8); c.closePath(); });
    for (const y of [26, 70]) housePath(c, null, () => { c.moveTo(2, y); c.quadraticCurveTo(42, y + 7, 82, y); }, 4);
    casinoDot(c, 20, 48, 5, 15, "rgba(255, 255, 255, 0.3)");
    houseBox(c, 0, 0, 84, 11, 4, "#5f9fd0");
    houseBox(c, 62, 78, 24, 7, 3, "#f6c95c", 1.6);
  }],
  swing: [320, 20, 202, (c) => {
    for (const [x0, x1] of [[24, -14], [24, 46], [296, 274], [296, 334]]) housePath(c, null, () => { c.moveTo(x0, 6); c.lineTo(x1, 196); }, 10);
    for (const [x0, x1] of [[24, -14], [24, 46], [296, 274], [296, 334]]) { c.strokeStyle = "#e2453c"; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, 6); c.lineTo(x1, 196); c.stroke(); }
    for (const x of [88, 182]) {
      c.strokeStyle = "#6d767c";
      c.lineWidth = 2.4;
      for (const dx of [0, 46]) { c.beginPath(); c.moveTo(x + dx, 10); c.lineTo(x + dx, 130); c.stroke(); }
      houseBox(c, x - 6, 128, 58, 9, 3, "#3f8fc4");
    }
    houseBox(c, 0, 0, 320, 13, 6, "#f6c52f");
  }],
  // ---- Scenery ----
  house: [250, 0, 480, (c) => {
    houseBox(c, -70, -10, 300, 480, 0, "#f6e6c4");
    c.strokeStyle = "rgba(120, 84, 44, 0.28)";
    c.lineWidth = 1.5;
    for (let y = 14; y < 470; y += 17) { c.beginPath(); c.moveTo(-60, y); c.lineTo(229, y); c.stroke(); }
    houseBox(c, 222, -10, 13, 480, 0, "#fffdf5");
    houseBox(c, -70, 448, 308, 24, 1, "#a8aeb2");
    houseBox(c, 62, 250, 118, 204, 2, "#fffdf5");
    houseBox(c, 72, 260, 98, 194, 1, "#4f9a90");
    houseBox(c, 86, 274, 70, 66, 3, "#bfe7f5");
    housePath(c, null, () => { c.moveTo(121, 274); c.lineTo(121, 340); c.moveTo(86, 307); c.lineTo(156, 307); }, 1.6);
    houseBox(c, 92, 394, 58, 52, 5, "#3a241a", 1.8);
    houseBox(c, 154, 362, 10, 10, 5, "#f6c95c", 1.5);
    houseBox(c, 54, 454, 134, 16, 2, "#cfc6b6");
    for (let i = 0; i < 6; i++) housePath(c, i % 2 ? "#fffdf5" : "#e2453c", () => { const x = 42 + i * 26; c.moveTo(x + 4, 200); c.lineTo(x + 24, 200); c.lineTo(x + 27, 236); c.quadraticCurveTo(x + 13, 246, x, 236); c.closePath(); }, 1.6);
  }],
  flowers: [110, 44, 8, (c) => {
    for (const x of [14, 42, 70, 96]) housePath(c, "#4f9a55", () => c.ellipse(x, -4, 17, 10, 0, Math.PI, 0), 1.6);
    [8, 24, 40, 56, 72, 88, 102].forEach((x, i) => {
      const y = -20 - (i % 3) * 7;
      housePath(c, null, () => { c.moveTo(x, -6); c.lineTo(x, y); }, 1.8);
      for (let k = 0; k < 5; k++) casinoDot(c, x + Math.cos(k * 1.257) * 4.6, y + Math.sin(k * 1.257) * 4.6, 3.8, 3.8, ["#8f6ac0", "#f0627f", "#ffffff"][i % 3]);
      casinoDot(c, x, y, 2.8, 2.8, "#ffc93c");
    });
  }],
  sunflowers: [110, 120, 8, (c) => {
    [[20, -84], [56, -106], [90, -76]].forEach(([x, y]) => {
      housePath(c, null, () => { c.moveTo(x, 0); c.lineTo(x, y); }, 5);
      c.strokeStyle = "#4f9a55"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke();
      for (const side of [-1, 1]) housePath(c, "#5fae5c", () => c.ellipse(x + side * 10, y * 0.45 + side * 5, 10, 5, -side * 0.5, 0, Math.PI * 2), 1.5);
      for (let k = 0; k < 11; k++) { const a = (k * Math.PI * 2) / 11; housePath(c, "#ffc93c", () => c.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 7, 4, a, 0, Math.PI * 2), 1.2); }
      housePath(c, "#7a4526", () => c.arc(x, y, 10, 0, Math.PI * 2), 1.5);
    });
  }],
  gnome: [36, 60, 6, (c) => {
    housePath(c, "#3b82d6", () => { c.moveTo(5, 0); c.quadraticCurveTo(4, -24, 18, -26); c.quadraticCurveTo(32, -24, 31, 0); c.closePath(); });
    housePath(c, "#f2c39a", () => c.arc(18, -28, 8, 0, Math.PI * 2), 1.6);
    housePath(c, "#ffffff", () => { c.moveTo(9, -28); c.quadraticCurveTo(18, -22, 27, -28); c.quadraticCurveTo(26, -10, 18, -7); c.quadraticCurveTo(10, -10, 9, -28); c.closePath(); }, 1.6);
    housePath(c, "#e2453c", () => { c.moveTo(7, -32); c.quadraticCurveTo(18, -37, 29, -32); c.lineTo(19, -57); c.closePath(); });
    casinoDot(c, 18, -27, 2.6, 2.2, "#e89878");
  }],
  birdbath: [70, 66, 6, (c) => {
    housePath(c, "#cfc6b6", () => { c.moveTo(18, 0); c.quadraticCurveTo(32, -8, 29, -44); c.lineTo(41, -44); c.quadraticCurveTo(38, -8, 52, 0); c.closePath(); });
    housePath(c, "#ddd5c6", () => { c.moveTo(0, -52); c.lineTo(70, -52); c.quadraticCurveTo(62, -36, 35, -36); c.quadraticCurveTo(8, -36, 0, -52); c.closePath(); });
    housePath(c, "#7fcbe8", () => c.ellipse(35, -52, 34, 5.5, 0, 0, Math.PI * 2), 1.8);
  }],
  clothesline: [250, 150, 8, (c) => {
    for (const x of [0, 240]) { houseBox(c, x, -136, 9, 138, 2, "#e9e3d6"); houseBox(c, x - 15, -136, 39, 7, 2, "#e9e3d6", 1.8); }
    c.save();
    c.translate(0, -140);
    housePath(c, null, () => { c.moveTo(4, 8); c.quadraticCurveTo(122, 24, 244, 8); }, 1.8);
    housePath(c, "#ffd45e", () => { c.moveTo(24, 11); c.lineTo(88, 15); c.lineTo(86, 78); c.lineTo(22, 74); c.closePath(); });
    housePath(c, "#fffdf5", () => { c.moveTo(102, 16); c.lineTo(146, 16); c.lineTo(162, 34); c.lineTo(151, 42); c.lineTo(144, 36); c.lineTo(144, 74); c.lineTo(104, 74); c.lineTo(104, 36); c.lineTo(97, 42); c.lineTo(86, 34); c.closePath(); });
    housePath(c, "#3b82d6", () => { c.moveTo(174, 15); c.lineTo(222, 11); c.lineTo(226, 78); c.lineTo(203, 79); c.lineTo(199, 40); c.lineTo(194, 80); c.lineTo(172, 80); c.closePath(); });
    c.restore();
  }],
  sandbox: [150, 50, 10, (c) => {
    housePath(c, "#f3dc9c", () => { c.moveTo(6, -12); c.quadraticCurveTo(38, -40, 70, -14); c.quadraticCurveTo(110, -24, 144, -12); c.closePath(); });
    houseBox(c, 0, -14, 150, 15, 3, "#b5703e");
    housePath(c, "#e2453c", () => { c.moveTo(96, -36); c.lineTo(122, -36); c.lineTo(118, -14); c.lineTo(100, -14); c.closePath(); });
    housePath(c, null, () => c.arc(109, -36, 12, Math.PI, 0), 2);
  }],
  pool: [170, 40, 10, (c) => {
    housePath(c, "#3f9fd8", () => { c.moveTo(0, -24); c.lineTo(170, -24); c.quadraticCurveTo(172, 2, 156, 4); c.lineTo(14, 4); c.quadraticCurveTo(-2, 2, 0, -24); c.closePath(); });
    housePath(c, "#8fdcf5", () => c.ellipse(85, -24, 85, 9, 0, 0, Math.PI * 2));
    for (const x of [26, 64, 104, 144]) housePath(c, "#ffd45e", () => c.arc(x, -7, 5, 0, Math.PI * 2), 1.5);
    casinoDot(c, 60, -26, 20, 2.4, "rgba(255, 255, 255, 0.7)");
  }],
  hose: [90, 40, 10, (c) => {
    for (const r of [30, 22, 14]) { housePath(c, null, () => c.ellipse(36, -5, r, r * 0.34, 0, 0, Math.PI * 2), 7); c.strokeStyle = "#3fa85a"; c.lineWidth = 4; c.stroke(); }
    housePath(c, null, () => { c.moveTo(64, -3); c.quadraticCurveTo(82, 4, 92, -8); }, 7);
    c.strokeStyle = "#3fa85a"; c.lineWidth = 4; c.stroke();
    housePath(c, "#f6c95c", () => c.ellipse(94, -11, 6, 4, -0.8, 0, Math.PI * 2), 1.6);
  }],
};

function drawYardArt(look, x, y) {
  const [w, above, below, paint] = YARD_ART[look];
  if (x - YARD_PAD > state.cameraX + canvas.width || x + w + YARD_PAD < state.cameraX) return;
  const width = w + YARD_PAD * 2;
  const layer = casinoLayer(`yard-${look}`, width, above + below, (c) => {
    c.translate(YARD_PAD, above);
    c.lineJoin = "round";
    c.lineCap = "round";
    paint(c);
  });
  ctx.drawImage(layer, x - YARD_PAD, y - above, width, above + below);
}

// ---- Level 18: piglet, Ferris wheel, roller coaster and the long dog ----
// Timers count updates, so they stop while the game is paused.
const FAIR_DOG_W = 74; // Henry's normal length
const FAIR_PIG = { w: 38, h: 28 };
const FAIR_BRIDGE_REACH = 46; // ticks for his front paws to cross the creek
const FAIR_BRIDGE_PULL = 36; // ticks for his back paws to follow
const FAIR_PIG_JOINED = ["Mama's in the barn across the creek.", "The bridge broke, and it's too far to jump!", "Can I come with you?"];

function createFair() {
  return {
    ticks: 0,
    turn: 0.6,
    long: { count: 0, ticks: 0 },
    hotDogs: FAIR_HOT_DOGS.map((x) => ({ x, y: FAIR_GROUND - FAIR_STAGE.h - 34, taken: false })),
    coaster: { phase: "wait", s: FAIR_RAIL_START, v: 0, ticks: 0 },
    bridge: null,
    pig: { x: FAIR_PIG_X, y: FAIR_GROUND - FAIR_PIG.h, vx: 0, vy: 0, facing: -1, onGround: true, phase: "lost", sayTicks: 0, line: "", lines: [], told: {} },
    mama: { x: FAIR_MAMA_X, facing: -1, line: "", sayTicks: 0 },
    home: false, // the piglet is back with its mama
    repair: 0, // ticks since the new footbridge started going up
    bits: [],
    easeCamera: false,
  };
}

// While he rides the coaster or is a bridge, the controls are off and nothing can hurt him.
function fairBusy(level) {
  return Boolean(level?.fair && (level.fair.coaster.phase === "ride" || level.fair.bridge));
}

function pigletLost(level) {
  return Boolean(level?.fair && !level.fair.home);
}

function addFairBit(fair, kind, x, y, vx, vy, life, color = "") {
  if (fair.bits.length > 160) fair.bits.shift();
  fair.bits.push({ kind, x, y, vx, vy, life, age: 0, color, spin: Math.random() * 6 });
}

function sayLines(who, lines, ticks = 150) {
  who.lines = lines.slice(1);
  who.line = lines[0];
  who.sayTicks = who.lineTicks = ticks;
}

function tickLines(who) {
  if (!who.sayTicks) return;
  who.sayTicks -= 1;
  if (!who.sayTicks && who.lines?.length) sayLines(who, who.lines, who.lineTicks);
}

// Runs before Henry moves: the wheel turns and carries him, and his body grows or shrinks.
function steerFair(level, dog) {
  const fair = level.fair;
  fair.ticks += 1;
  fair.turn += FAIR_WHEEL.spin;
  for (const p of level.platforms) {
    if (p.cart === undefined) continue;
    const spot = fairCartSpot(p.cart, fair.turn);
    const dx = spot.x - p.x;
    p.lift = Math.max(0, p.y - spot.y) + 0.25; // the extra absorbs rounding
    p.x = spot.x;
    p.y = spot.y;
    if (dog.onGround && state.supportingPlatform === p) {
      dog.x += dx;
      dog.y = p.y - dog.h;
    }
  }

  const long = fair.long;
  if (!fair.bridge) {
    if (long.ticks > 0) {
      long.ticks -= 1;
      if (!long.ticks) {
        long.count = 0;
        houseTone(620, 420, "triangle", sfxVolume(0.08), 180);
        statusEl.textContent = `${level.name}: Back to normal size. There are more hot dogs on the stage!`;
      }
    }
    // Fresh hot dogs, once he has stepped away from the plates.
    if (!long.count) for (const h of fair.hotDogs) if (Math.abs(dog.x + dog.w / 2 - h.x) > 150) h.taken = false;
    const goal = FAIR_DOG_W * (1 + long.count * FAIR_LONG_STEP);
    if (dog.w !== goal) {
      const before = dog.w;
      dog.w += (goal - dog.w) * 0.14;
      if (Math.abs(goal - dog.w) < 0.6) dog.w = goal;
      if (dog.facing < 0) dog.x -= dog.w - before; // his back end stays where it is
    }
  }

  if (fairBusy(level)) {
    dog.vx = 0;
    dog.vy = 0;
    dog.onGround = true;
    state.jumpBufferedUntil = 0;
    state.lastAirJumpConsumedAt = state.lastJumpTapAt;
    state.superJumpUsed = true;
    state.superJumpFloatUntil = 0;
  }
}

// Runs after Henry has moved.
function updateFair(level, dog) {
  const fair = level.fair;
  updateFairCoaster(level, fair, dog);
  eatHotDogs(level, fair, dog);
  updateFairBridge(level, fair, dog);
  if (!fair.bridge && dog.y > FAIR_GROUND + 50) splashInCreek(level, fair, dog);
  updateFairPig(level, fair, dog);
  tickLines(fair.mama);
  fair.bits = fair.bits.filter((b) => {
    b.age += 1;
    b.x += b.vx;
    b.y += b.vy;
    if (b.kind !== "heart") b.vy += 0.18;
    return b.age < b.life;
  });
}

// ---- Roller coaster ----
function updateFairCoaster(level, fair, dog) {
  const c = fair.coaster;
  const end = FAIR_TRACK.length - FAIR_RAIL_END;
  c.ticks += 1;
  if (c.phase === "wait") {
    const cart = fairTrackAt(c.s);
    const feet = dog.y + dog.h;
    const over = Math.abs(dog.x + dog.w / 2 - cart.x) < 62;
    const dropsIn = over && dog.vy >= 0 && feet >= cart.y - 30 && feet - dog.vy <= cart.y - 4 && !fair.bridge;
    if (!dropsIn) return;
    if (fair.long.count) {
      statusEl.textContent = `${level.name}: Too long for this ride! Wait until Henry shrinks.`;
      return;
    }
    Object.assign(c, { phase: "ride", v: 1.5, ticks: 0, whee: false });
    dog.facing = 1;
    houseTone(880, 160, "square", sfxVolume(0.05), 1180);
    statusEl.textContent = `${level.name}: Hold on to your ears!`;
  }
  if (c.phase === "ride") {
    const here = fairTrackAt(c.s);
    const crest = FAIR_RAIL[2];
    if (here.x < crest[0] && c.s < 700) {
      c.v = Math.min(6.4, c.v + 0.12); // the chain pulls it up
      if (c.ticks % 7 === 0) houseTone(150, 30, "square", sfxVolume(0.025));
    } else {
      c.v = Math.sqrt(40 + Math.max(0, here.y - crest[1]) * 0.56);
      const left = end - c.s;
      if (left < 190) c.v = Math.max(2, (c.v * left) / 190);
      if (!c.whee) {
        c.whee = true;
        sayLines(fair.pig, ["Wheeeeeeee!"], 130);
        houseTone(980, 900, "sine", sfxVolume(0.07), 300);
      }
      if (c.ticks % 3 === 0 && c.v > 9) addFairBit(fair, "spark", here.x - 30, here.y, -2 - Math.random() * 2, -Math.random() * 2, 18);
    }
    c.s = Math.min(end, c.s + c.v);
    const cart = fairTrackAt(c.s);
    // His middle sits 30 above the rail, whichever way up the cart is.
    const seatX = cart.x + Math.cos(cart.angle) * 14 + Math.sin(cart.angle) * 30;
    const seatY = cart.y + Math.sin(cart.angle) * 14 - Math.cos(cart.angle) * 30;
    Object.assign(dog, { x: seatX - dog.w / 2, y: seatY - dog.h / 2, vx: 0, vy: 0, onGround: true, facing: 1 });
    state.supportingPlatform = null;
    if (c.s >= end) {
      Object.assign(c, { phase: "empty", ticks: 0 });
      Object.assign(dog, { vy: -7, onGround: false });
      state.airJumpsUsed = 0;
      statusEl.textContent = `${level.name}: What a ride! The cart goes back for another go.`;
    }
    return;
  }
  if (c.phase === "empty" && c.ticks > 70) Object.assign(c, { phase: "return", ticks: 0 });
  if (c.phase === "return") {
    c.s = Math.max(FAIR_RAIL_START, c.s - Math.min(15, 2 + c.ticks * 0.3));
    if (c.s === FAIR_RAIL_START) c.phase = "wait";
  }
}

// ---- World's Longest Dog ----
function eatHotDogs(level, fair, dog) {
  if (fair.bridge) return;
  for (const h of fair.hotDogs) {
    if (h.taken || !intersects(dog, { x: h.x - 24, y: h.y - 14, w: 48, h: 34 })) continue;
    h.taken = true;
    fair.long.count += 1;
    fair.long.ticks = FAIR_LONG_TICKS;
    playBoneSound();
    houseTone(200, 380, "triangle", sfxVolume(0.1), 420 + fair.long.count * 160);
    for (let i = 0; i < 12; i++) addFairBit(fair, "crumb", h.x, h.y, (Math.random() - 0.5) * 6, -Math.random() * 5, 34, ["#f0b860", "#c8452e", "#ffd83d"][i % 3]);
    const left = fair.hotDogs.length - fair.long.count;
    statusEl.textContent = left
      ? `${level.name}: Henry is getting longer! ${left} more hot dog${left === 1 ? "" : "s"}`
      : `${level.name}: WORLD'S LONGEST DOG! Run to the creek and jump!`;
    if (!left && !fair.home) sayLines(fair.pig, ["Whoa, you're so looong!", "Quick, to the creek!"], 110);
  }
}

// Too short: he lands in the water, loses a heart and climbs out on the side he came from.
function splashInCreek(level, fair, dog) {
  const fromLeft = !fair.home && dog.x + dog.w / 2 < FAIR_CREEK.x + FAIR_CREEK.w + 40;
  for (let i = 0; i < 26; i++) addFairBit(fair, "drop", dog.x + dog.w / 2 + (Math.random() - 0.5) * 60, 520, (Math.random() - 0.5) * 7, -3 - Math.random() * 7, 50);
  houseTone(420, 260, "sawtooth", sfxVolume(0.06), 90);
  takeHit("Splash! The creek is too wide.");
  Object.assign(dog, { x: fromLeft ? FAIR_CREEK.x - 150 - dog.w : FAIR_CREEK.x + FAIR_CREEK.w + 90, y: FAIR_GROUND - dog.h, vx: 0, vy: 0, onGround: true });
  state.hitControlLockUntil = 0;
  fair.easeCamera = true;
  if (fromLeft && !fair.home) sayLines(fair.pig, [fair.long.count ? "Eat all three hot dogs!" : "You need to be longer! Try the hot dogs!"], 170);
}

// ---- Henry the bridge ----
function updateFairBridge(level, fair, dog) {
  const creekEnd = FAIR_CREEK.x + FAIR_CREEK.w;
  if (!fair.bridge) {
    const full = fair.long.count === fair.hotDogs.length && !fair.home;
    const reaching = dog.x + dog.w > FAIR_CREEK.x + 10 && dog.x < FAIR_CREEK.x + 20 && dog.y < FAIR_GROUND;
    if (!full || !reaching || dog.facing < 0 || (dog.onGround && dog.x < FAIR_CREEK.x - 46)) return;
    fair.bridge = {
      phase: "reach",
      ticks: 0,
      from: { backX: dog.x, backY: dog.y, frontX: dog.x + dog.w - FAIR_DOG_W, frontY: dog.y },
      back: { x: dog.x, y: dog.y },
      front: { x: dog.x + dog.w - FAIR_DOG_W, y: dog.y },
      sag: 0,
    };
    if (fair.pig.phase === "cart") fair.pig.phase = "follow";
    houseTone(180, 700, "triangle", sfxVolume(0.11), 900);
    statusEl.textContent = `${level.name}: Streeeetch!`;
  }
  const b = fair.bridge;
  const stand = FAIR_GROUND - dog.h;
  const backX = FAIR_CREEK.x - 50;
  const frontX = creekEnd - 34;
  b.ticks += 1;
  if (b.phase === "reach") {
    const settle = Math.min(1, b.ticks / 14);
    const t = Math.min(1, b.ticks / FAIR_BRIDGE_REACH);
    b.back.x = b.from.backX + (backX - b.from.backX) * settle;
    b.back.y = b.from.backY + (stand - b.from.backY) * settle * settle;
    b.front.x = b.from.frontX + (frontX - b.from.frontX) * t;
    b.front.y = b.from.frontY + (stand - b.from.frontY) * t - Math.sin(t * Math.PI) * 105;
    if (t === 1) {
      Object.assign(b, { phase: "hold", ticks: 0 });
      state.shakeUntil = Date.now() + 160;
      state.shakeIntensity = 4;
      for (const x of [backX + 16, frontX + 54]) for (let i = 0; i < 6; i++) addFairBit(fair, "crumb", x, FAIR_GROUND - 3, (Math.random() - 0.5) * 5, -Math.random() * 3, 26, "#c9a36a");
      sayLines(fair.pig, ["Henry, you're a bridge!"], 150);
      statusEl.textContent = `${level.name}: Henry is the bridge! Hold still...`;
    }
  } else if (b.phase === "hold") {
    b.sag += ((fair.pig.phase === "cross" ? 15 : 5) - b.sag) * 0.1;
    if (fair.pig.phase === "follow") fair.pig.phase = "approach";
  } else if (b.phase === "pull") {
    const t = Math.min(1, b.ticks / FAIR_BRIDGE_PULL);
    b.sag *= 0.8;
    b.back.x = backX + (frontX - backX) * t * t;
    b.back.y = stand - Math.sin(t * Math.PI) * 70;
    if (t === 1) {
      Object.assign(dog, { x: frontX, y: stand, w: FAIR_DOG_W, vx: 0, vy: 0, onGround: true, facing: 1 });
      fair.long.count = 0;
      fair.long.ticks = 0;
      fair.bridge = null;
      fair.easeCamera = true;
      houseTone(300, 160, "triangle", sfxVolume(0.08), 620);
      return;
    }
  }
  // His hitbox spans the whole creek for as long as he does.
  Object.assign(dog, { x: b.back.x, y: Math.min(b.back.y, b.front.y), w: b.front.x + FAIR_DOG_W - b.back.x, vx: 0, vy: 0, onGround: true, facing: 1 });
}

// Height of Henry's back at x while he spans the creek.
function fairBackY(b, x) {
  const x0 = b.back.x + 26;
  const x1 = b.front.x + 42;
  const t = Math.max(0, Math.min(1, (x - x0) / Math.max(1, x1 - x0)));
  const ease = t * t * (3 - 2 * t);
  return b.back.y + (b.front.y - b.back.y) * ease + Math.sin(t * Math.PI) * b.sag + 8.4;
}

// ---- The piglet ----
function updateFairPig(level, fair, dog) {
  const pig = fair.pig;
  const floor = FAIR_GROUND - FAIR_PIG.h;
  tickLines(pig);

  if (pig.phase === "lost") {
    pig.facing = dog.x < pig.x ? -1 : 1;
    if (!pig.told.lost && dog.x > pig.x - 420) {
      pig.told.lost = true;
      sayLines(pig, ["Oink! I can't find my mama!"], 400);
    }
    if (dog.x + dog.w < pig.x - 24) return;
    pig.phase = "follow";
    sayLines(pig, FAIR_PIG_JOINED, 170);
    for (let i = 0; i < 4; i++) addFairBit(fair, "heart", pig.x + 10 + i * 7, pig.y - 4, (i - 1.5) * 0.5, -1.1, 50);
    houseTone(520, 180, "sine", sfxVolume(0.08), 760);
    statusEl.textContent = `${level.name}: Help the piglet get back to its mama!`;
  }

  if (pig.phase === "approach") {
    // Up to Henry's back paws, then hop aboard.
    const edge = FAIR_CREEK.x - 88;
    if (pig.x < edge - 500) pig.x = edge - 500;
    pig.y = Math.min(floor, pig.y + 6);
    pig.facing = 1;
    pig.vx = 5;
    pig.x = Math.min(edge, pig.x + 5);
    if (pig.x === edge) Object.assign(pig, { phase: "cross", ticks: 0 });
    return;
  }
  if (pig.phase === "cross") {
    const b = fair.bridge;
    pig.ticks += 1;
    pig.vx = 3.7;
    pig.x += 3.7;
    const onBack = fairBackY(b, pig.x + FAIR_PIG.w / 2) - FAIR_PIG.h + 2;
    const hop = Math.min(1, pig.ticks / 16);
    pig.y = floor + (onBack - floor) * hop - Math.sin(hop * Math.PI) * 26;
    if (pig.ticks > 16 && pig.ticks % 9 === 0) houseTone(620 + (pig.ticks % 27) * 9, 40, "sine", sfxVolume(0.05));
    if (pig.x > b.front.x + 24) Object.assign(pig, { phase: "land", ticks: 0, from: { x: pig.x, y: pig.y } });
    return;
  }
  if (pig.phase === "land") {
    // Over his head and down on the far bank.
    pig.ticks += 1;
    const t = Math.min(1, pig.ticks / 26);
    pig.x = pig.from.x + 96 * t;
    pig.y = pig.from.y + (floor - pig.from.y) * t - Math.sin(t * Math.PI) * 46;
    if (t < 1) return;
    Object.assign(pig, { phase: "run", y: floor });
    Object.assign(fair.bridge, { phase: "pull", ticks: 0 });
    sayLines(pig, ["Mama! Mama!"], 60);
    return;
  }
  if (pig.phase === "run") {
    const mama = fair.mama;
    pig.vx = 4.5;
    pig.x += 4.5;
    if (pig.x < mama.x - 30) return;
    Object.assign(pig, { phase: "home", vx: 0, x: mama.x - 30, facing: 1, ticks: 0 });
    fair.home = true;
    for (let i = 0; i < 16; i++) addFairBit(fair, "heart", mama.x - 10 + Math.random() * 50, FAIR_GROUND - 50, (Math.random() - 0.5) * 2.4, -0.8 - Math.random() * 1.6, 70 + Math.random() * 40);
    [523, 659, 784, 1047].forEach((note, i) => setTimeout(() => houseTone(note, 170, "sine", sfxVolume(0.09)), i * 130));
    pig.sayTicks = 0;
    sayLines(mama, ["My baby!"], 90);
    statusEl.textContent = `${level.name}: The piglet is home! Good boy, Henry!`;
    return;
  }
  if (pig.phase === "home") {
    pig.ticks += 1;
    if (pig.ticks % 40 === 0 && pig.ticks < 400) addFairBit(fair, "heart", pig.x + 30, FAIR_GROUND - 56, 0, -1, 70);
    if (pig.ticks === 95) sayLines(pig, ["I'm home! Thank you, Henry!"], 130);
    if (pig.ticks === 235) sayLines(fair.mama, ["Bravest dog at the fair!", "And look, they fixed the bridge."], 170);
    if (pig.ticks > 150) fair.repair += 1;
    const span = level.platforms.find((p) => p.look === "footbridge");
    if (!span.active && fair.repair % 8 === 1) houseTone(240, 50, "square", sfxVolume(0.03), 140);
    if (fair.repair > FAIR_REPAIR_TICKS) span.active = true;
    return;
  }

  // Along for the ride, in the seat behind Henry.
  const cart = dog.onGround && state.supportingPlatform?.cart !== undefined ? state.supportingPlatform : null;
  pig.riding = fair.coaster.phase === "ride";
  if (pig.riding || cart) {
    const rail = pig.riding ? fairTrackAt(fair.coaster.s) : null;
    const goalX = cart ? cart.x + (dog.x + dog.w / 2 > cart.x + cart.w / 2 ? 8 : cart.w - FAIR_PIG.w - 8) : rail.x - 60;
    const goalY = cart ? cart.y - FAIR_PIG.h : rail.y - FAIR_PIG.h - 10;
    pig.x += (goalX - pig.x) * 0.3;
    pig.y += (goalY - pig.y) * 0.3;
    Object.assign(pig, { vx: 0, vy: 0, onGround: true, facing: dog.facing });
    if (cart && !pig.told.wheel) {
      pig.told.wheel = true;
      sayLines(pig, ["I can see the barn from up here!"], 170);
    }
    return;
  }

  const goal = dog.facing > 0 ? dog.x - FAIR_PIG.w - 8 : dog.x + dog.w + 8;
  const gap = goal - pig.x;
  if (Math.abs(gap) > 900) pig.x = goal - Math.sign(gap) * 620; // catches up out of sight
  pig.vx = Math.abs(gap) > 12 ? Math.sign(gap) * Math.min(7, 1.6 + Math.abs(gap) * 0.07) : 0;
  if (pig.vx) pig.facing = Math.sign(pig.vx);
  else pig.facing = dog.facing;
  if (pig.onGround) {
    const nose = pig.vx > 0 ? pig.x + FAIR_PIG.w : pig.x;
    const fork = level.spikes.some((s) => nose + pig.vx * 5 > s.x - 6 && nose + pig.vx * 5 < s.x + s.w + 6);
    if (fork) pig.vy = -10;
    else if (!dog.onGround && dog.vy < -8 && Math.abs(gap) < 120) pig.vy = -6.5;
  }
  pig.vy += GRAVITY;
  pig.x = Math.max(0, Math.min(FAIR_CREEK.x - 60, pig.x + pig.vx));
  pig.y += pig.vy;
  pig.onGround = pig.y >= floor;
  if (pig.onGround) {
    pig.y = floor;
    pig.vy = 0;
  }
  if (!pig.told.dogs && dog.x > FAIR_STAGE.x - 230 && dog.x < FAIR_STAGE.x + FAIR_STAGE.w && !fair.long.count) {
    pig.told.dogs = true;
    sayLines(pig, ["Ooh, hot dogs! Eat all three!"], 200);
  }
  if (dog.x + dog.w > FAIR_CREEK.x - 170 && fair.long.count < fair.hotDogs.length && !pig.sayTicks) {
    sayLines(pig, ["It's too wide! If only you were longer..."], 220);
  }
}

// Enemies in the wheel's carts pace up and down in them; the rest walk like the critters in the backyard.
function moveFairCritter(level, e, dog) {
  if (e.cart === undefined) {
    moveYardCritter(level, e, dog);
    return;
  }
  const cart = level.platforms.find((p) => p.cart === e.cart);
  e.seat += e.speed * e.dir;
  if (e.seat < 6 || e.seat > cart.w - e.w - 6) {
    e.seat = Math.max(6, Math.min(cart.w - e.w - 6, e.seat));
    e.dir *= -1;
  }
  e.x = cart.x + e.seat;
  e.y = cart.y - e.h;
}

// The view rises with the wheel and the coaster, and shows the whole creek while Henry spans it.
function followFairDog(level, dog) {
  const fair = level.fair;
  const limit = level.worldWidth - canvas.width;
  let goal = dog.x - canvas.width * 0.35;
  if (fair.bridge) goal = FAIR_CREEK.x + FAIR_CREEK.w / 2 - canvas.width * 0.5;
  goal = Math.max(0, Math.min(limit, goal));
  if (fair.bridge || fair.easeCamera) {
    const gap = goal - state.cameraX;
    state.cameraX += Math.abs(gap) < 3 ? gap : gap * 0.1;
    if (!fair.bridge && Math.abs(gap) < 3) fair.easeCamera = false;
  } else {
    state.cameraX = goal;
  }
  const top = fair.bridge ? 0 : Math.min(0, dog.y - 170);
  state.cameraY += (top - state.cameraY) * 0.16;
  if (Math.abs(state.cameraY) < 0.4 && !top) state.cameraY = 0;
}

// ---- Level 18: the fairground itself ----
const FAIR_REPAIR_TICKS = 130;
const FAIR_BULBS = ["#fff3b0", "#ff8d7a", "#8fe3ff", "#ffe066", "#b6f09c"];
const FAIR_TENTS = [["#e2453c", "#fff6e4"], ["#2f8fb8", "#fff6e4"], ["#f0a52e", "#fff6e4"], ["#7d5bb5", "#fff6e4"]];

function fairStripes(c, x0, x1, y0, y1, count, colors, flare = 0) {
  for (let i = 0; i < count; i++) {
    const at = (k, wide) => x0 - wide + ((x1 - x0 + wide * 2) * k) / count;
    c.fillStyle = colors[i % 2];
    c.beginPath();
    c.moveTo(at(i, 0), y0);
    c.lineTo(at(i + 1, 0), y0);
    c.lineTo(at(i + 1, flare), y1);
    c.lineTo(at(i, flare), y1);
    c.closePath();
    c.fill();
  }
}

// A striped awning with a scalloped edge; Henry stands on its top, at y 0.
function paintFairAwning(c, w, drop, colors) {
  const n = Math.round(w / 22);
  fairStripes(c, 4, w - 4, 4, drop, n, colors, 12);
  for (let i = 0; i < n; i++) {
    const step = (w + 16) / n;
    housePath(c, colors[i % 2], () => c.arc(-8 + step * (i + 0.5), drop, step / 2, 0, Math.PI), 1.5);
  }
  housePath(c, null, () => { c.moveTo(4, 4); c.lineTo(w - 4, 4); c.lineTo(w + 8, drop); c.lineTo(-8, drop); c.closePath(); });
  houseBox(c, 0, -3, w, 10, 4, "#fff6e4");
}

function paintFairSign(c, x, y, w, h, text, size, fill = "#fff6dc", ink = "#a5262c") {
  houseBox(c, x, y, w, h, 5, fill);
  c.fillStyle = ink;
  c.font = `900 ${size}px 'Roboto', system-ui`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, x + w / 2, y + h / 2 + 1);
  c.textBaseline = "alphabetic";
}

function paintFairPerson(c, look, x, y, scale = 1) {
  const folk = CASINO_FOLK[look % CASINO_FOLK.length];
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  casinoBox(c, -19, -34, 38, 66, [14, 14, 0, 0], folk.shirt, "#1d0d18", 1.8);
  c.fillStyle = folk.skin;
  c.fillRect(-4.5, -41, 9, 9);
  drawCasinoHead(c, folk, -50, false);
  c.restore();
}

function paintHotDog(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  houseBox(c, -21, -4, 42, 15, 8, "#e9b566", 1.8);
  houseBox(c, -25, -8, 50, 12, 6, "#c8452e", 1.8);
  houseBox(c, -21, 0, 42, 11, 6, "#f3c67c", 1.8);
  c.strokeStyle = "#ffd83d";
  c.lineWidth = 2.6;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-19, -3);
  for (let i = 0; i < 6; i++) c.quadraticCurveTo(-16 + i * 6.4, i % 2 ? 1 : -8, -12.6 + i * 6.4, -3);
  c.stroke();
  c.restore();
}

function paintHayBale(c, x, y, w, h) {
  houseBox(c, x, y, w, h, 6, "#edc55a");
  c.lineCap = "round";
  for (let i = 0; i < w / 4; i++) {
    const sx = x + 6 + ((i * 37) % (w - 14));
    const sy = y + 6 + ((i * 23) % (h - 12));
    c.strokeStyle = i % 2 ? "rgba(150, 98, 20, 0.5)" : "rgba(255, 240, 170, 0.9)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + 7, sy + (i % 3) - 1);
    c.stroke();
  }
  for (const k of [0.28, 0.72]) houseBox(c, x + w * k - 2, y, 4, h, 0, "#c0502e", 1);
}

function paintFairSignpost(c, text, color) {
  houseBox(c, 54, -214, 12, 218, 2, "#a5622f");
  housePath(c, "#fff6dc", () => { c.moveTo(2, -206); c.lineTo(104, -206); c.lineTo(126, -186); c.lineTo(104, -166); c.lineTo(2, -166); c.closePath(); });
  c.fillStyle = "#a5262c";
  c.font = "900 21px 'Roboto', system-ui";
  c.textAlign = "center";
  c.fillText("PIG BARN", 56, -179);
  c.save();
  c.translate(60, -144);
  c.rotate(-0.06);
  houseBox(c, -52, -15, 104, 30, 2, color);
  c.fillStyle = "#2a1712";
  c.font = "900 15px 'Roboto', system-ui";
  c.fillText(text, 0, 6);
  c.restore();
}

// Each look is [width, room above its origin, room below, painter]. Platforms put the origin on the
// surface Henry stands on, scenery puts it on the ground.
const FAIR_ART = {
  tickets: [150, 60, 130, (c) => {
    houseBox(c, 12, 26, 126, 98, 2, "#e2453c");
    for (const x of [30, 66, 102]) houseBox(c, x, 90, 20, 34, 1, "#c23530", 1.2);
    houseBox(c, 30, 36, 90, 46, [12, 12, 0, 0], "#5b2b3a");
    c.save();
    c.beginPath();
    c.rect(32, 30, 86, 52);
    c.clip();
    paintFairPerson(c, 4, 75, 92, 0.86);
    c.restore();
    houseBox(c, 20, 80, 110, 9, 3, "#fff6e4");
    paintFairAwning(c, 150, 24, ["#e2453c", "#fff6e4"]);
    paintFairSign(c, 25, -42, 100, 32, "TICKETS", 19);
  }],
  ringtoss: [250, 60, 156, (c) => {
    houseBox(c, 14, 24, 222, 90, 1, "#35567f");
    for (const y of [62, 92]) houseBox(c, 20, y, 210, 6, 1, "#b57a3c", 1.4);
    // Prizes on the shelves
    for (let i = 0; i < 8; i++) {
      const x = 36 + i * 25.5;
      const color = ["#ff9fb8", "#ffd45e", "#9be08c", "#9fc8ff"][i % 4];
      for (const side of [-6, 6]) housePath(c, color, () => c.arc(x + side, 43, 4, 0, Math.PI * 2), 1.3);
      housePath(c, color, () => c.arc(x, 50, 9.5, 0, Math.PI * 2), 1.5);
      for (const side of [-3, 3]) casinoDot(c, x + side, 48, 1.3, 1.6, "#2a1712");
      casinoDot(c, x, 52, 2, 1.4, "#2a1712");
      housePath(c, ["#4f9a55", "#8a5ab0", "#c8452e"][i % 3], () => { c.moveTo(x - 4, 91); c.lineTo(x - 5, 80); c.quadraticCurveTo(x - 1.5, 76, x - 2, 70); c.lineTo(x + 2, 70); c.quadraticCurveTo(x + 1.5, 76, x + 5, 80); c.lineTo(x + 4, 91); c.closePath(); }, 1.3);
      if (i % 3 === 1) housePath(c, null, () => c.ellipse(x, 76, 9, 3, 0, 0, Math.PI * 2), 2.6);
    }
    for (const x of [6, 234]) houseBox(c, x, 18, 10, 136, 2, "#fff6e4");
    houseBox(c, 0, 108, 250, 46, 3, "#f0a52e");
    fairStripes(c, 4, 246, 120, 151, 11, ["#f0a52e", "#fff0c9"]);
    houseBox(c, -6, 104, 262, 11, 4, "#fff6e4");
    paintFairAwning(c, 250, 28, ["#2f8fb8", "#fff6e4"]);
    paintFairSign(c, 55, -42, 140, 32, "RING TOSS", 20, "#fff6dc", "#1f5f86");
  }],
  popcorn: [130, 74, 110, (c) => {
    for (const x of [30, 104]) {
      housePath(c, "#fff6e4", () => c.arc(x, 88, 17, 0, Math.PI * 2), 3);
      for (let i = 0; i < 4; i++) housePath(c, null, () => { const a = (i * Math.PI) / 4; c.moveTo(x - Math.cos(a) * 16, 88 - Math.sin(a) * 16); c.lineTo(x + Math.cos(a) * 16, 88 + Math.sin(a) * 16); }, 1.5);
      housePath(c, "#c8452e", () => c.arc(x, 88, 4, 0, Math.PI * 2), 1.5);
    }
    houseBox(c, 10, 52, 112, 30, 4, "#e2453c");
    houseBox(c, 14, 12, 104, 42, 1, "#dff3fb");
    for (let i = 0; i < 34; i++) housePath(c, i % 3 ? "#fff6d2" : "#ffe59a", () => c.arc(21 + ((i * 29) % 90), 50 - ((i * 7) % 20) * (1 - Math.abs(((i * 29) % 90) - 45) / 70), 5, 0, Math.PI * 2), 1);
    housePath(c, null, () => { c.moveTo(66, 13); c.lineTo(66, 26); }, 2);
    housePath(c, "#aeb8be", () => { c.moveTo(56, 26); c.lineTo(76, 26); c.lineTo(72, 36); c.lineTo(60, 36); c.closePath(); }, 1.5);
    for (const x of [10, 116]) houseBox(c, x, 8, 7, 48, 1, "#f0a52e", 1.6);
    c.fillStyle = "#fff6e4";
    c.font = "900 17px 'Roboto', system-ui";
    c.textAlign = "center";
    c.fillText("POPCORN", 66, 73);
    paintFairAwning(c, 130, 16, ["#e2453c", "#fff6e4"]);
  }],
  cotton: [170, 92, 152, (c) => {
    houseBox(c, 12, 24, 146, 124, 2, "#f6a8c6");
    houseBox(c, 26, 42, 118, 56, 4, "#7a3a62");
    c.save();
    c.beginPath();
    c.rect(28, 36, 114, 62);
    c.clip();
    paintFairPerson(c, 3, 60, 102, 0.95);
    c.restore();
    for (const [x, color] of [[98, "#ffd1e4"], [124, "#bfe6ff"]]) {
      housePath(c, "#fff6e4", () => { c.moveTo(x - 4, 76); c.lineTo(x + 4, 76); c.lineTo(x, 98); c.closePath(); }, 1.4);
      for (const [dx, dy, r] of [[-7, 68, 8], [7, 68, 8], [0, 58, 9]]) housePath(c, color, () => c.arc(x + dx, dy, r, 0, Math.PI * 2), 1.5);
      casinoDot(c, x, 66, 8, 7, color);
    }
    houseBox(c, 16, 96, 138, 10, 3, "#fff6e4");
    fairStripes(c, 16, 154, 108, 146, 7, ["#f6a8c6", "#ffe3ef"]);
    paintFairAwning(c, 170, 26, ["#f0628f", "#fff6e4"]);
    paintFairSign(c, 14, -40, 142, 30, "COTTON CANDY", 17, "#fff6dc", "#b83672");
  }],
  lemonade: [150, 60, 130, (c) => {
    houseBox(c, 12, 24, 126, 100, 2, "#ffe066");
    houseBox(c, 24, 36, 102, 46, 3, "#4f7a3a");
    c.save();
    c.beginPath();
    c.rect(26, 30, 98, 52);
    c.clip();
    paintFairPerson(c, 1, 54, 92, 0.86);
    c.restore();
    houseBox(c, 84, 50, 26, 32, [3, 3, 8, 8], "#fff2a0", 1.8);
    for (const [x, y] of [[92, 64], [101, 72]]) housePath(c, "#ffd000", () => c.arc(x, y, 5, 0, Math.PI * 2), 1.2);
    houseBox(c, 18, 80, 114, 10, 3, "#fff6e4");
    for (const x of [40, 75, 110]) { housePath(c, "#ffd000", () => c.ellipse(x, 107, 12, 9, 0, 0, Math.PI * 2), 1.6); casinoDot(c, x - 3, 104, 4, 2.4, "rgba(255,255,255,0.7)"); }
    paintFairAwning(c, 150, 24, ["#f5b800", "#fff6e4"]);
    paintFairSign(c, 20, -40, 110, 30, "LEMONADE", 18, "#fff6dc", "#4f7a3a");
  }],
  hay: [110, 20, 58, (c) => paintHayBale(c, 0, 0, 110, 52)],
  haystack: [120, 20, 110, (c) => { paintHayBale(c, 0, 52, 120, 52); paintHayBale(c, 4, 0, 112, 52); }],
  station: [200, 20, 76, (c) => {
    for (const x of [8, 62, 116, 164]) houseBox(c, x, 10, 10, 60, 1, "#a5622f");
    for (const x of [14, 68, 122]) housePath(c, null, () => { c.moveTo(x, 16); c.lineTo(x + 46, 66); c.moveTo(x + 46, 16); c.lineTo(x, 66); }, 2.4);
    houseBox(c, -4, 0, 184, 13, 3, "#e2453c");
    for (let x = 4; x < 176; x += 22) casinoDot(c, x + 4, 6.5, 3, 3, "#ffe59a");
  }],
  stage: [440, 290, 74, (c) => {
    // The exhibit's back wall, with the record holder across all of it
    for (const x of [14, 412]) houseBox(c, x, -250, 14, 254, 2, "#fff6e4");
    houseBox(c, 26, -196, 388, 158, 2, "#2c6f8f");
    c.save();
    c.beginPath();
    c.rect(27, -195, 386, 156);
    c.clip();
    for (let i = 0; i < 20; i++) {
      c.fillStyle = "rgba(255, 246, 228, 0.1)";
      c.beginPath();
      c.moveTo(220, -110);
      c.arc(220, -110, 300, (i * Math.PI) / 10, ((i + 0.5) * Math.PI) / 10);
      c.fill();
    }
    c.restore();
    const game = ctx;
    ctx = c; // the figure painters draw on the game's context
    drawStretchedHenry(62, -150, 1.25, 176, 0);
    ctx = game;
    houseBox(c, 50, -84, 340, 16, 2, "#ffe066", 1.6);
    c.strokeStyle = "#3a241a";
    c.lineWidth = 1.5;
    for (let i = 1; i < 34; i++) { c.beginPath(); c.moveTo(50 + i * 10, -84); c.lineTo(50 + i * 10, i % 5 ? -78 : -72); c.stroke(); }
    c.fillStyle = "#fff6e4";
    c.font = "900 21px 'Roboto', system-ui";
    c.textAlign = "center";
    c.fillText("EAT ALL 3 HOT DOGS!", 220, -47);
    paintFairSign(c, 0, -262, 440, 54, "WORLD'S LONGEST DOG", 35, "#ffd83d", "#a5262c");
    for (let i = 0; i < 22; i++) housePath(c, FAIR_BULBS[i % 5], () => c.arc(10 + i * 20, -208, 4.4, 0, Math.PI * 2), 1.3);
    // The stage
    houseBox(c, 4, 10, 432, 60, 2, "#8f2f3a");
    fairStripes(c, 6, 434, 12, 68, 22, ["#c8323c", "#a5262f"]);
    for (let i = 0; i < 11; i++) housePath(c, "#ffd83d", () => { c.moveTo(4 + i * 39.3, 12); c.quadraticCurveTo(23.6 + i * 39.3, 36, 43.3 + i * 39.3, 12); c.closePath(); }, 1.5);
    houseBox(c, 0, 0, 440, 14, 3, "#d79a58");
    for (const x of FAIR_HOT_DOGS) {
      houseBox(c, x - FAIR_STAGE.x - 17, -20, 34, 20, 2, "#fff6e4", 1.8);
      houseBox(c, x - FAIR_STAGE.x - 24, -25, 48, 7, 3, "#f0a52e", 1.8);
    }
  }],
  arch: [330, 400, 10, (c) => {
    for (const x of [0, 296]) {
      houseBox(c, x, -300, 34, 304, 3, "#fff6e4");
      c.save();
      c.beginPath();
      c.rect(x + 1, -299, 32, 302);
      c.clip();
      c.fillStyle = "#e2453c";
      for (let y = -330; y < 20; y += 48) { mailPoly(c, [[x, y + 30], [x + 34, y], [x + 34, y + 24], [x, y + 54]]); c.fill(); }
      c.restore();
      houseBox(c, x, -300, 34, 304, 3, null);
      housePath(c, "#ffd83d", () => c.arc(x + 17, -310, 15, 0, Math.PI * 2));
    }
    housePath(c, "#2f6fa8", () => { c.moveTo(-14, -250); c.quadraticCurveTo(165, -372, 344, -250); c.lineTo(344, -200); c.quadraticCurveTo(165, -318, -14, -200); c.closePath(); });
    c.fillStyle = "#fff6dc";
    c.font = "900 38px 'Roboto', system-ui";
    c.textAlign = "center";
    [..."STATE FAIR"].forEach((letter, i) => {
      const t = (i - 4.5) / 4.5;
      c.save();
      c.translate(165 + t * 134, -272 + t * t * 40);
      c.rotate(t * 0.46);
      c.strokeStyle = "#1c3c60";
      c.lineWidth = 6;
      c.lineJoin = "round";
      c.strokeText(letter, 0, 0);
      c.fillText(letter, 0, 0);
      c.restore();
    });
    for (let i = 0; i <= 16; i++) { const t = i / 8 - 1; housePath(c, FAIR_BULBS[i % 5], () => c.arc(165 + t * 172, -317 + t * t * 60, 4.6, 0, Math.PI * 2), 1.3); }
  }],
  signpost: [120, 230, 10, (c) => paintFairSignpost(c, "BRIDGE OUT", "#ffd83d")],
  signpostFixed: [120, 230, 10, (c) => paintFairSignpost(c, "BRIDGE OPEN", "#a8e08a")],
  strength: [110, 360, 10, (c) => {
    houseBox(c, 30, -300, 42, 300, 4, "#fff6e4");
    for (let i = 0; i < 9; i++) houseBox(c, 36, -284 + i * 29, 30, 22, 2, ["#e2453c", "#f0752e", "#f5a52e", "#ffd83d", "#c6dd4a", "#8fd068", "#62bd88", "#4fa9c0", "#4f83c0"][i], 1.3);
    housePath(c, "#ffd83d", () => c.arc(51, -318, 24, 0, Math.PI * 2));
    casinoDot(c, 44, -325, 8, 6, "rgba(255,255,255,0.6)");
    houseBox(c, 14, -14, 76, 18, 4, "#c8323c");
  }],
  balloons: [90, 220, 10, (c) => {
    [[20, -150, "#e2453c"], [46, -172, "#ffd83d"], [72, -150, "#2f8fb8"], [32, -122, "#8fd068"], [60, -120, "#f0628f"]].forEach(([x, y, color]) => {
      housePath(c, null, () => { c.moveTo(x, y + 20); c.lineTo(45, -40); }, 1.3);
      housePath(c, color, () => c.ellipse(x, y, 16, 20, 0, 0, Math.PI * 2), 1.8);
      casinoDot(c, x - 5, y - 7, 4, 6, "rgba(255,255,255,0.55)");
    });
    houseBox(c, 26, -42, 38, 44, 4, "#8a5ab0");
  }],
  barn: [360, 330, 10, (c) => {
    housePath(c, "#c13a34", () => { c.moveTo(20, 2); c.lineTo(20, -180); c.lineTo(80, -262); c.lineTo(180, -306); c.lineTo(280, -262); c.lineTo(340, -180); c.lineTo(340, 2); c.closePath(); });
    c.strokeStyle = "rgba(80, 12, 12, 0.35)";
    c.lineWidth = 1.6;
    for (let x = 44; x < 340; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -184 - Math.max(0, 60 - Math.abs(x - 180) * 0.4)); c.stroke(); }
    housePath(c, "#5d4a5c", () => { c.moveTo(4, -172); c.lineTo(68, -274); c.lineTo(180, -324); c.lineTo(292, -274); c.lineTo(356, -172); c.lineTo(336, -166); c.lineTo(278, -256); c.lineTo(180, -300); c.lineTo(82, -256); c.lineTo(24, -166); c.closePath(); });
    houseBox(c, 104, -128, 152, 130, 1, "#3a1c16");
    casinoDot(c, 180, -4, 70, 14, "#e0b24c");
    for (const x of [30, 258]) {
      houseBox(c, x, -130, 72, 130, 1, "#d2544a");
      housePath(c, null, () => { c.moveTo(x + 2, -128); c.lineTo(x + 70, -2); c.moveTo(x + 70, -128); c.lineTo(x + 2, -2); }, 5);
      c.strokeStyle = "#fff6e4";
      c.lineWidth = 3;
      c.stroke();
    }
    houseBox(c, 152, -262, 56, 48, [28, 28, 0, 0], "#3a1c16");
    paintHayBale(c, 156, -232, 48, 18);
    paintFairSign(c, 88, -196, 184, 44, "PIG BARN", 30);
  }],
  ribbons: [130, 110, 10, (c) => {
    houseBox(c, 6, -64, 118, 66, 2, "#b57a3c");
    houseBox(c, 0, -70, 130, 10, 3, "#fff6e4");
    for (const [x, color, r] of [[28, "#2f6fd0", 15], [66, "#e2453c", 15], [102, "#f4f1e6", 15]]) {
      for (const d of [-6, 2]) housePath(c, color, () => { c.moveTo(x + d, -34); c.lineTo(x + d + 6, -34); c.lineTo(x + d + 7, -8); c.lineTo(x + d + 2, -13); c.lineTo(x + d - 2, -8); c.closePath(); }, 1.3);
      housePath(c, color, () => { for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12; const q = i % 2 ? r : r - 3; c.lineTo(x + Math.cos(a) * q, -38 + Math.sin(a) * q); } c.closePath(); }, 1.5);
      housePath(c, "#fff6e4", () => c.arc(x, -38, 7, 0, Math.PI * 2), 1.2);
    }
    for (const [x, color] of [[28, "#f0752e"], [70, "#8fd068"], [104, "#f0752e"]]) housePath(c, color, () => c.ellipse(x, -80, 17, 12, 0, 0, Math.PI * 2));
  }],
};

// Scenery Henry walks past: [look, x, height of its base].
const FAIR_SCENERY = [
  ["arch", 30, 486], ["signpost", 420, 490], ["strength", 870, 484], ["balloons", 1290, 478], ["strength", 1820, 480],
  ["balloons", 2700, 480], ["ribbons", 5690, 486], ["signpost", 5990, 488], ["balloons", 5600, 480],
  ["barn", 6960, 490], ["ribbons", 7630, 484],
];

function drawFairArt(look, x, y) {
  const [w, above, below, paint] = FAIR_ART[look];
  const pad = 30;
  if (x - pad > state.cameraX + canvas.width || x + w + pad < state.cameraX) return;
  const width = w + pad * 2;
  const layer = casinoLayer(`fair-${look}`, width, above + below, (c) => {
    c.translate(pad, above);
    c.lineJoin = "round";
    c.lineCap = "round";
    paint(c);
  });
  ctx.drawImage(layer, x - pad, y - above, width, above + below);
}

// Hills and tents on the horizon, softened by the evening light.
function paintFairHorizon(c) {
  housePath(c, "#8db77a", () => { c.moveTo(-10, 340); c.lineTo(-10, 210); c.lineTo(0, 205); c.bezierCurveTo(180, 120, 380, 220, 560, 180); c.bezierCurveTo(760, 120, 1100, 290, 1280, 205); c.lineTo(1290, 200); c.lineTo(1290, 340); c.closePath(); }, 1.6);
  [[90, 150, 130], [330, 190, 170], [590, 140, 120], [800, 200, 180], [1080, 150, 140]].forEach(([x, w, h], i) => {
    const colors = FAIR_TENTS[i % FAIR_TENTS.length];
    const top = 300 - h;
    for (let k = 0; k < 8; k++) {
      c.fillStyle = colors[k % 2];
      mailPoly(c, [[x + w / 2, top], [x - 14 + ((w + 28) * k) / 8, 240], [x - 14 + ((w + 28) * (k + 1)) / 8, 240]]);
      c.fill();
    }
    fairStripes(c, x, x + w, 240, 320, 8, colors);
    housePath(c, null, () => { c.moveTo(x + w / 2, top); c.lineTo(x - 14, 240); c.lineTo(x + w + 14, 240); c.closePath(); }, 2);
    housePath(c, "#ffd83d", () => { c.moveTo(x + w / 2, top); c.lineTo(x + w / 2, top - 30); c.lineTo(x + w / 2 + 24, top - 22); c.lineTo(x + w / 2, top - 14); }, 1.8);
  });
  c.fillStyle = "rgba(255, 222, 176, 0.42)";
  c.globalCompositeOperation = "source-atop";
  c.fillRect(0, 0, 1280, 330);
}

// Crowd, fence, lights and sawdust: one 960-wide tile.
function paintFairMidway(c) {
  [[70, 0], [126, 3], [215, 2], [330, 5], [388, 1], [560, 4], [622, 6], [700, 0], [812, 3], [884, 2]].forEach(([x, look], i) => paintFairPerson(c, look + i, x, 420 + (i % 3) * 5, 0.95));
  c.fillStyle = "rgba(255, 220, 172, 0.34)";
  c.globalCompositeOperation = "source-atop";
  c.fillRect(0, 300, 960, 160);
  c.globalCompositeOperation = "source-over";
  for (const x of [0, 480, 960]) houseBox(c, x - 5, 210, 10, 250, 2, "#a5622f");
  for (const span of [0, 480]) {
    housePath(c, null, () => { c.moveTo(span, 222); c.quadraticCurveTo(span + 240, 322, span + 480, 222); }, 1.8);
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = span + 480 * t;
      const y = 222 + 200 * t * (1 - t);
      if (i % 2) housePath(c, FAIR_BULBS[i % 5], () => c.arc(x, y + 6, 5, 0, Math.PI * 2), 1.4);
      else housePath(c, ["#e2453c", "#2f8fb8", "#f0a52e"][(i / 2) % 3], () => { c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.lineTo(x, y + 20); c.closePath(); }, 1.4);
    }
  }
  for (const y of [414, 436]) houseBox(c, -10, y, 980, 7, 0, "#fbf3e2", 1.6);
  for (let x = 8; x < 960; x += 24) housePath(c, "#fffaf0", () => { c.moveTo(x, 458); c.lineTo(x, 404); c.lineTo(x + 6, 396); c.lineTo(x + 12, 404); c.lineTo(x + 12, 458); c.closePath(); }, 1.5);
  const dirt = casinoGradient(c, 0, 450, 0, 540, "#e6c48c", "#d8ae72", "#b98a52");
  housePath(c, dirt, () => { c.moveTo(-10, 456); c.lineTo(970, 456); c.lineTo(970, 560); c.lineTo(-10, 560); c.closePath(); }, 1.5);
  c.fillStyle = "#86bb62";
  c.beginPath();
  c.moveTo(-10, 464);
  for (let x = -10; x < 970; x += 10) { c.lineTo(x + 4, 448); c.lineTo(x + 10, 462); }
  c.lineTo(970, 464);
  c.closePath();
  c.fill();
  c.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const x = (i * 131) % 950;
    const y = 474 + ((i * 47) % 64);
    c.strokeStyle = i % 2 ? "rgba(255, 238, 170, 0.9)" : "rgba(130, 84, 36, 0.35)";
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 9, y + ((i * 7) % 7) - 3);
    c.stroke();
  }
  // Dropped popcorn and a ticket stub or two
  for (let i = 0; i < 16; i++) casinoDot(c, 30 + ((i * 211) % 900), 482 + ((i * 31) % 50), 2.6, 2.2, "#fffbe6");
  for (const [x, y] of [[240, 514], [690, 492]]) { c.save(); c.translate(x, y); c.rotate(0.3); houseBox(c, -9, -4, 18, 8, 1, "#f0628f", 1); c.restore(); }
}

function drawFairBackdrop(level, cam) {
  const now = Date.now();
  const lift = -state.cameraY; // how far the ground has dropped out of view
  ctx.fillStyle = casinoGradient(ctx, 0, -80 + lift * 0.3, 0, 400 + lift * 0.3, "#5f9fe0", "#a9cdea", "#ffe3b8", "#ffc994");
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 6; i++) {
    const x = ((((i * 270 - cam * 0.06 + now * 0.004) % 1620) + 1620) % 1620) - 240;
    const y = 96 + (i % 3) * 52 + lift * 0.3;
    for (const [dx, dy, rx, ry] of [[0, 0, 58, 13], [-22, -10, 24, 15], [16, -14, 30, 19]]) casinoDot(ctx, x + dx, y + dy, rx, ry, "rgba(255, 244, 226, 0.8)");
  }
  const far = casinoLayer("fair-far", 1280, 330, paintFairHorizon);
  for (let x = -((cam * 0.3) % 1280); x < canvas.width; x += 1280) ctx.drawImage(far, x, 130 + lift * 0.8, 1280, 330);
  const midway = casinoLayer("fair-midway", 960, 560, paintFairMidway);
  for (let x = -(cam % 960); x < canvas.width; x += 960) ctx.drawImage(midway, x, lift, 960, 560);

  ctx.save();
  ctx.translate(-cam, lift);
  drawCreek(level, now);
  drawFairWheel(now);
  drawFairRail();
  const fixed = level.fair.repair > FAIR_REPAIR_TICKS;
  for (const [look, x, y] of FAIR_SCENERY) drawFairArt(fixed && look === "signpost" ? "signpostFixed" : look, x, y);
  ctx.restore();
}

// The creek, cut through the fairground, and what is left of its footbridge.
function drawCreek(level, now) {
  const left = FAIR_CREEK.x;
  const right = left + FAIR_CREEK.w;
  if (right < state.cameraX - 40 || left > state.cameraX + canvas.width + 40) return;
  const layer = casinoLayer("fair-creek", FAIR_CREEK.w + 80, 170, (c) => {
    const w = FAIR_CREEK.w;
    c.translate(40, 0);
    // The far bank and the trees along the water replace the midway fence here
    c.fillStyle = casinoGradient(c, 0, 0, 0, 70, "#a3cf78", "#6fae57");
    c.fillRect(0, 62, w, 30);
    housePath(c, "#8a5a36", () => { c.moveTo(0, 84); c.lineTo(w, 84); c.lineTo(w, 170); c.lineTo(0, 170); c.closePath(); }, 1.5);
    c.fillStyle = "#6f4526";
    for (let i = 0; i < 16; i++) { c.beginPath(); c.roundRect(20 + ((i * 97) % (w - 60)), 94 + ((i * 17) % 24), 22, 7, 3); c.fill(); }
    for (const [x, dir] of [[0, 1], [w, -1]]) {
      housePath(c, "#9a6a3c", () => { c.moveTo(x - dir * 40, 110); c.lineTo(x + dir * 2, 110); c.quadraticCurveTo(x + dir * 14, 130, x + dir * 4, 172); c.lineTo(x - dir * 40, 172); c.closePath(); }, 2);
      c.fillStyle = "#86bb62";
      c.beginPath();
      c.ellipse(x - dir * 18, 110, 26, 6, 0, 0, Math.PI * 2);
      c.fill();
      // Snapped planks and the posts that held them
      for (const back of [0, 1]) houseBox(c, x - dir * 14 - 5, 52 + back * 24, 10, 58, 2, back ? "#b5703e" : "#8f5429", 1.8);
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(x + dir * (4 + i * 13), 108 + i * i * 7);
        c.rotate(dir * (0.15 + i * 0.35));
        houseBox(c, -7, -4, 14, 8, 1, ["#c98a50", "#b5703e", "#dba566"][i], 1.5);
        c.restore();
      }
    }
  });
  ctx.drawImage(layer, left - 40, 390, FAIR_CREEK.w + 80, 170);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left + 8, 515, FAIR_CREEK.w - 16, 200);
  ctx.clip();
  ctx.fillStyle = casinoGradient(ctx, 0, 515, 0, 560, "#58b8dc", "#2b7fb0");
  ctx.fillRect(left, 515, FAIR_CREEK.w, 200);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 18; i++) {
    const x = left + ((i * 83 + now * 0.03) % FAIR_CREEK.w);
    const y = 519 + (i % 3) * 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10, y - 4, x + 20, y);
    ctx.stroke();
  }
  ctx.restore();

  // The new footbridge goes up plank by plank once the piglet is home.
  const planks = Math.round(FAIR_CREEK.w / 20);
  const laid = level.fair.repair / FAIR_REPAIR_TICKS;
  for (let i = 0; i < planks; i++) {
    const t = Math.min(1, Math.max(0, laid * (planks + 6) - i) / 6);
    if (!t) break;
    ctx.globalAlpha = t;
    houseBox(ctx, left + i * 20, 500 - (1 - t) * 60, 20, 12, 1, ["#dba566", "#c98a50", "#e2b683"][i % 3], 1.6);
  }
  ctx.globalAlpha = 1;
}

// ---- Ferris wheel ----
function fairWheelOnScreen() {
  return FAIR_WHEEL.x + FAIR_WHEEL.r + 90 > state.cameraX && FAIR_WHEEL.x - FAIR_WHEEL.r - 90 < state.cameraX + canvas.width;
}

function drawFairWheel(now) {
  if (!fairWheelOnScreen()) return;
  const { x, y, r, carts } = FAIR_WHEEL;
  const turn = levelRuntime.fair.turn;
  ctx.save();
  ctx.lineCap = "round";
  const beam = (x0, y0, x1, y1, width, color) => {
    for (const [stroke, extra] of [[MAIL_ART_OUTLINE, 4], [color, 0]]) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width + extra;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  };
  beam(x, y, x - 130, 488, 13, "#c8323c");
  beam(x, y, x + 130, 488, 13, "#c8323c");
  beam(x - 68, 340, x + 68, 340, 8, "#c8323c");
  for (let i = 0; i < carts; i++) {
    const a = turn + (i / carts) * Math.PI * 2;
    beam(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 5, "#fff6e4");
  }
  for (const [radius, width, color] of [[r, 8, "#2f8fb8"], [r * 0.62, 5, "#f0a52e"]]) {
    for (const [stroke, extra] of [[MAIL_ART_OUTLINE, 4], [color, 0]]) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width + extra;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 40; i++) {
    const a = turn + (i / 40) * Math.PI * 2;
    const lit = (i + Math.floor(now / 260)) % 3 === 0;
    casinoDot(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, lit ? 5 : 3.6, lit ? 5 : 3.6, lit ? "#fff9d0" : FAIR_BULBS[i % 5]);
  }
  housePath(ctx, "#ffd83d", () => ctx.arc(x, y, 30, 0, Math.PI * 2), 3);
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.fillStyle = "#e2453c";
  drawMailStar(0, 0, 17);
  ctx.restore();
}

// Canopy, poles and back rest. The front panel is drawn later, over whoever is sitting in the cart.
function drawFairCartBack(p) {
  const [color, pale] = FAIR_TENTS[p.cart % FAIR_TENTS.length];
  const top = p.y - FAIR_WHEEL.hang;
  const mid = p.x + p.w / 2;
  houseBox(ctx, p.x + 4, p.y - 24, p.w - 8, 26, 4, pale, 1.8);
  for (const x of [p.x + 8, p.x + p.w - 13]) houseBox(ctx, x, top - 4, 5, 46, 1, "#d9c9a8", 1.5);
  housePath(ctx, color, () => {
    ctx.moveTo(p.x - 8, top);
    ctx.quadraticCurveTo(mid, top - 44, p.x + p.w + 8, top);
    ctx.closePath();
  });
  housePath(ctx, pale, () => {
    ctx.moveTo(mid - 20, top);
    ctx.quadraticCurveTo(mid, top - 40, mid + 20, top);
    ctx.closePath();
  }, 1.5);
  housePath(ctx, "#ffd83d", () => ctx.arc(mid, top - 21, 5, 0, Math.PI * 2), 1.8);
}

function drawFairCartFront(p) {
  const [color, pale] = FAIR_TENTS[p.cart % FAIR_TENTS.length];
  housePath(ctx, color, () => {
    ctx.moveTo(p.x - 3, p.y - 13);
    ctx.lineTo(p.x + p.w + 3, p.y - 13);
    ctx.quadraticCurveTo(p.x + p.w, p.y + 15, p.x + p.w - 22, p.y + 15);
    ctx.lineTo(p.x + 22, p.y + 15);
    ctx.quadraticCurveTo(p.x, p.y + 15, p.x - 3, p.y - 13);
    ctx.closePath();
  });
  houseBox(ctx, p.x - 6, p.y - 17, p.w + 12, 7, 3, pale, 1.8);
  ctx.fillStyle = pale;
  drawMailStar(p.x + p.w / 2, p.y + 2, 8);
}

// ---- Roller coaster ----
function drawFairRail() {
  const first = FAIR_TRACK.points[0];
  const last = FAIR_TRACK.points[FAIR_TRACK.points.length - 1];
  if (first.x > state.cameraX + canvas.width + 60 || last.x < state.cameraX - 60) return;
  const pad = 40;
  const top = -20;
  const width = last.x - first.x + pad * 2;
  const layer = casinoLayer("fair-rail", width, 530, (c) => {
    c.translate(pad - first.x, -top);
    c.lineCap = "round";
    const loop = FAIR_RAIL[FAIR_LOOP.after];
    // White timber under the hills, and two steel legs for the loop
    const heightAt = (x) => {
      const on = FAIR_TRACK.points.filter((p) => Math.abs(p.x - x) < 9);
      return on.length ? Math.max(...on.map((p) => p.y)) : null;
    };
    const timber = (x0, y0, x1, y1, lineWidth) => {
      for (const [color, extra] of [["rgba(90, 58, 40, 0.75)", 2.4], ["#f4e7cd", 0]]) {
        c.strokeStyle = color;
        c.lineWidth = lineWidth + extra;
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
      }
    };
    let prev = null;
    for (let x = first.x + 20; x < last.x; x += 40) {
      const y = heightAt(x);
      if (y === null) continue;
      if (prev) {
        const from = Math.max(y, prev.y);
        for (let row = 490; row - 46 > from; row -= 62) {
          timber(prev.x, row, x, row - 46, 2.2);
          timber(prev.x, row - 46, x, row - 46, 2.2);
        }
      }
      prev = { x, y };
    }
    for (let x = first.x + 20; x < last.x; x += 40) {
      const y = heightAt(x);
      if (y !== null) timber(x, y, x, 492, 4);
    }
    const mid = loop[0] + FAIR_LOOP.drift / 2;
    for (const side of [-1, 1]) timber(mid + side * 20, loop[1] - FAIR_LOOP.r * 2, mid + side * 165, 490, 7);

    const trace = (offset) => {
      c.beginPath();
      FAIR_TRACK.points.forEach((p, i, all) => {
        const q = all[Math.min(all.length - 1, i + 1)];
        const o = all[Math.max(0, i - 1)];
        const a = Math.atan2(q.y - o.y, q.x - o.x);
        c.lineTo(p.x - Math.sin(a) * offset, p.y + Math.cos(a) * offset);
      });
    };
    c.strokeStyle = MAIL_ART_OUTLINE;
    c.lineWidth = 2.4;
    for (let s = 0; s < FAIR_TRACK.length; s += 16) {
      const p = fairTrackAt(s);
      const nx = -Math.sin(p.angle);
      const ny = Math.cos(p.angle);
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x + nx * 11, p.y + ny * 11);
      c.stroke();
    }
    for (const [offset, width, color] of [[11, 7, MAIL_ART_OUTLINE], [11, 3.4, "#f0a52e"], [2, 9, MAIL_ART_OUTLINE], [2, 5, "#e2453c"]]) {
      trace(offset);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
  });
  ctx.drawImage(layer, first.x - pad, top, width, 530);
}

function inFairCoaster(spot, paint) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.angle);
  paint();
  ctx.restore();
}

function drawFairCoasterCart(front) {
  inFairCoaster(fairTrackAt(levelRuntime.fair.coaster.s), () => {
    if (!front) {
      houseBox(ctx, -64, -44, 10, 36, 4, "#8f1f2a");
      houseBox(ctx, -6, -40, 8, 32, 4, "#8f1f2a");
      return;
    }
    for (const x of [-44, 40]) housePath(ctx, "#4a4450", () => ctx.arc(x, -5, 7, 0, Math.PI * 2));
    housePath(ctx, "#2f8fb8", () => {
      ctx.moveTo(-66, -28);
      ctx.lineTo(50, -28);
      ctx.quadraticCurveTo(76, -24, 74, -8);
      ctx.lineTo(-60, -8);
      ctx.quadraticCurveTo(-68, -14, -66, -28);
      ctx.closePath();
    });
    houseBox(ctx, -68, -32, 122, 7, 3, "#ffd83d", 1.8);
    ctx.fillStyle = "#fff6e4";
    drawMailStar(-30, -17, 7);
    drawMailStar(26, -17, 7);
    housePath(ctx, "#fff3b0", () => ctx.arc(67, -17, 5, 0, Math.PI * 2), 1.6);
  });
}

// ---- Animals ----
// A pig facing right. Origin between its feet; the piglet is 38 x 28, its mama is drawn 2.3 times as big.
function drawFairPig(x, y, scale, facing, { stride = 0, moving = false, mama = false, happy = false, angle = 0 } = {}) {
  const pink = "#f7a9b4";
  const deep = "#e07f92";
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 1.7 / Math.sqrt(scale);
  const step = (k) => (moving ? Math.sin(stride + k) * 3 : 0);
  for (const [lx, k] of [[-9, 0], [7, 2.2]]) villainShape(() => ctx.roundRect(lx + step(k) - 2.6, -8, 5.2, 8, 2), deep);
  ctx.beginPath();
  ctx.moveTo(-15, -15);
  ctx.bezierCurveTo(-22, -14, -21, -22, -17, -20);
  ctx.bezierCurveTo(-14, -18, -20, -15, -22, -18);
  ctx.stroke();
  villainShape(() => ctx.ellipse(-2, -14, 15, 10.5, 0, 0, Math.PI * 2), pink);
  for (const [lx, k] of [[-5, 3.1], [3, 5.3]]) villainShape(() => ctx.roundRect(lx + step(k) - 2.6, -8, 5.2, 8, 2), pink);
  casinoDot(ctx, -5, -19, 7, 3, "rgba(255, 255, 255, 0.35)");
  villainShape(() => ctx.ellipse(11, -18, 9.5, 9, 0, 0, Math.PI * 2), pink);
  villainShape(() => { ctx.moveTo(4, -24); ctx.lineTo(3, -32); ctx.quadraticCurveTo(10, -32, 11, -26); ctx.closePath(); }, deep);
  villainShape(() => { ctx.moveTo(12, -26); ctx.lineTo(17, -32); ctx.quadraticCurveTo(20, -27, 17, -23); ctx.closePath(); }, deep);
  villainShape(() => ctx.ellipse(19, -16, 4, 4.6, 0, 0, Math.PI * 2), "#f08fa2");
  for (const dx of [-1, 1.6]) casinoDot(ctx, 19 + dx, -16, 0.8, 1.4, "#7a2f40");
  casinoDot(ctx, 7, -14, 2.6, 1.8, "rgba(240, 90, 120, 0.5)");
  if (happy) {
    ctx.beginPath();
    ctx.arc(11.5, -19, 2.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    casinoDot(ctx, 11.5, -20, 2.2, 2.8, "#1a0f0a");
    casinoDot(ctx, 12.2, -21, 0.8, 0.9, "#fff");
  }
  ctx.beginPath();
  ctx.arc(13, -13.5, 3, 0.3, Math.PI * 0.8);
  ctx.stroke();
  if (mama) {
    for (const d of [0, 2.2]) { ctx.beginPath(); ctx.moveTo(10 + d, -22.4); ctx.lineTo(9 + d, -25); ctx.stroke(); }
    for (const side of [-1, 1]) villainShape(() => { ctx.moveTo(6, -30); ctx.lineTo(6 + side * 8, -35); ctx.lineTo(6 + side * 8, -26); ctx.closePath(); }, "#e2453c");
    villainShape(() => ctx.arc(6, -30, 2, 0, Math.PI * 2), "#ffd83d");
  } else {
    // First prize, and so small
    for (const dx of [-3, 1]) villainShape(() => ctx.rect(-4 + dx, -13, 3, 8), "#2f6fd0");
    villainShape(() => ctx.arc(-4, -15, 4.6, 0, Math.PI * 2), "#2f6fd0");
    casinoDot(ctx, -4, -15, 2.4, 2.4, "#ffe59a");
  }
  ctx.restore();
}

// An angry goose, 50 x 48.
function drawGooseFigure(phase, dying) {
  const flap = dying ? 0 : Math.sin(phase * 0.9) * 5;
  for (const [x, k] of [[18, 0], [27, Math.PI]]) {
    const step = dying ? 0 : Math.sin(phase + k) * 4;
    villainShape(() => { ctx.moveTo(x, 34); ctx.lineTo(x + 3, 34); ctx.lineTo(x + 3 + step, 45); ctx.lineTo(x + 8 + step, 48); ctx.lineTo(x - 2 + step, 48); ctx.closePath(); }, "#f0922e");
  }
  villainShape(() => {
    ctx.moveTo(0, 20);
    ctx.quadraticCurveTo(10, 20, 18, 17);
    ctx.quadraticCurveTo(28, 15, 31, 20);
    ctx.bezierCurveTo(33, 12, 29, 9, 32, 4);
    ctx.bezierCurveTo(35, -2, 44, 0, 43, 7);
    ctx.bezierCurveTo(42, 14, 39, 16, 40, 24);
    ctx.bezierCurveTo(40, 36, 28, 39, 19, 37);
    ctx.bezierCurveTo(9, 35, 4, 30, 0, 20);
    ctx.closePath();
  }, dying ? "#d9d6cf" : "#fffdf6");
  villainShape(() => { ctx.moveTo(28, 21); ctx.quadraticCurveTo(14, 12 - flap, 3, 15 - flap * 1.6); ctx.quadraticCurveTo(6, 30, 20, 32); ctx.quadraticCurveTo(29, 31, 28, 21); ctx.closePath(); }, "#dfe4ea");
  // Beak wide open, tongue out
  villainShape(() => { ctx.moveTo(42, 3); ctx.lineTo(50, 2); ctx.lineTo(43, 7); ctx.closePath(); }, "#f0922e");
  villainShape(() => { ctx.moveTo(42, 7); ctx.lineTo(49, 11); ctx.lineTo(41, 11); ctx.closePath(); }, "#f0922e");
  villainEye(37.5, 5.5, 2.4, dying, 0.7);
}

// A billy goat, 62 x 50. Head down when it charges.
function drawGoatFigure(phase, dying, e) {
  const coat = dying ? "#b5a894" : "#e9dcc4";
  const butt = e.charging && !dying;
  yardLegs([12, 20, 34, 42], 32, 18, phase, dying, "#cbb994");
  villainShape(() => { ctx.moveTo(8, 18); ctx.quadraticCurveTo(0, 8, 3, 5); ctx.quadraticCurveTo(9, 8, 12, 16); ctx.closePath(); }, coat);
  villainShape(() => ctx.ellipse(27, 25, 21, 11.5, 0, 0, Math.PI * 2), coat);
  ctx.save();
  ctx.translate(44, 20);
  ctx.rotate(butt ? 0.6 : 0);
  villainShape(() => { ctx.moveTo(-2, 1); ctx.lineTo(4, 14); ctx.lineTo(9, 1); ctx.closePath(); }, "#a98f68");
  for (const d of [0, 4]) villainShape(() => { ctx.moveTo(-1 + d, -11); ctx.quadraticCurveTo(-4 + d, -23, -13 + d, -21); ctx.quadraticCurveTo(-7 + d, -18, -6 + d, -9); ctx.closePath(); }, "#8d7a5c");
  villainShape(() => { ctx.moveTo(-9, -5); ctx.quadraticCurveTo(-6, -14, 3, -12); ctx.lineTo(15, -5); ctx.quadraticCurveTo(18, 1, 12, 3); ctx.lineTo(0, 4); ctx.quadraticCurveTo(-9, 4, -9, -5); ctx.closePath(); }, coat);
  villainShape(() => ctx.ellipse(-8, -5, 6, 2.8, -0.4, 0, Math.PI * 2), "#cbb994");
  casinoDot(ctx, 14, -2, 1.2, 1.5, "#3a241a");
  villainEye(3, -5.5, 2.7, dying, 0.7);
  ctx.restore();
}

// A pitchfork left standing in loose hay.
function drawPitchforks(s) {
  const base = s.y + s.h;
  const mid = s.x + s.w / 2;
  for (const dx of [-s.w * 0.22, s.w * 0.22]) {
    const x = mid + dx;
    for (const [color, width] of [[MAIL_ART_OUTLINE, 5.4], ["#c3ccd2", 2.6]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (const t of [-8, 0, 8]) { ctx.moveTo(x + t, base - 32); ctx.lineTo(x + t, base - 14); }
      ctx.moveTo(x - 8, base - 15);
      ctx.lineTo(x + 8, base - 15);
      ctx.stroke();
    }
  }
  housePath(ctx, "#edc55a", () => {
    ctx.moveTo(s.x - 6, base);
    for (let i = 0; i <= 8; i++) ctx.lineTo(s.x - 4 + ((s.w + 8) * i) / 8, base - 8 - Math.sin((i / 8) * Math.PI) * 8 - (i % 2) * 5);
    ctx.lineTo(s.x + s.w + 6, base);
    ctx.closePath();
  }, 1.8);
}

// ---- Long Henry ----
// His two ends with as much dog as it takes in between. back and front are where a normal-sized Henry's
// top left corner would be for each end, in world coordinates.
function drawLongHenry(back, front, sag, pose) {
  const rearCut = 26;
  const frontCut = 42;
  const end = (at, clipX) => {
    ctx.save();
    ctx.translate(at.x, at.y);
    ctx.beginPath();
    ctx.rect(clipX, -60, 110, 92.6);
    ctx.rect(clipX - 9, 32.6, 128, 60);
    ctx.clip();
    drawHenryFigure(pose);
    ctx.restore();
  };
  const bob = pose.moving && !pose.airborne ? Math.abs(Math.sin(pose.runPhase)) * -1.2 : 0;
  const x0 = back.x + rearCut;
  const x1 = front.x + frontCut;
  const line = (x) => fairBackY({ back, front, sag }, x) + bob;
  const scallops = Math.max(1, Math.round((x1 - x0) / 8));
  const step = (x1 - x0) / scallops;
  const top = () => { for (let i = 0; i <= scallops; i++) ctx.lineTo(x0 + i * step, line(x0 + i * step)); };
  const belly = () => {
    for (let i = scallops; i > 0; i--) {
      const mid = x0 + (i - 0.5) * step;
      ctx.quadraticCurveTo(mid, line(mid) + 24.1, x0 + (i - 1) * step, line(x0 + (i - 1) * step) + 20.6);
    }
  };
  ctx.save();
  ctx.lineJoin = "round";
  ctx.fillStyle = HENRY_FUR;
  ctx.beginPath();
  ctx.moveTo(x0 - 1.5, line(x0));
  top();
  ctx.lineTo(x1 + 1.5, line(x1));
  ctx.lineTo(x1 + 1.5, line(x1) + 20.6);
  ctx.lineTo(x1, line(x1) + 20.6);
  belly();
  ctx.lineTo(x0 - 1.5, line(x0) + 20.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = HENRY_OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  top();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x1, line(x1) + 20.6);
  belly();
  ctx.stroke();
  ctx.strokeStyle = HENRY_FUR_HI;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= scallops; i++) ctx.lineTo(x0 + i * step, line(x0 + i * step) + 2.3);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = x0 + 6; x < x1 - 4; x += 11) {
    const y = line(x);
    ctx.moveTo(x, y + 7.6);
    ctx.quadraticCurveTo(x + 4, y + 9.6, x + 2, y + 14.6);
  }
  ctx.stroke();
  ctx.restore();
  end(back, rearCut - 110);
  end(front, frontCut);
}

// Henry in the coaster cart, stretched, or being a bridge. False when he is his usual self.
function drawFairDog(fair, dog) {
  const now = Date.now();
  const pose = {
    runPhase: now * 0.02,
    moving: Math.abs(dog.vx) > 0.05,
    airborne: !dog.onGround,
    vy: dog.vy || 0,
    wag: Math.sin(now * 0.03) * 0.7,
    barkFlash: now < state.combat.barkFlashUntil,
    now,
  };
  if (fair.coaster.phase === "ride") {
    inFairCoaster(fairTrackAt(fair.coaster.s), () => {
      ctx.translate(14 - dog.w / 2, -30 - dog.h / 2);
      drawHenryFigure({ ...pose, moving: false, airborne: false, vy: Math.min(16, fair.coaster.v * 1.3) + Math.sin(now * 0.05) * 3, barkFlash: fair.coaster.v > 8 });
    });
    return true;
  }
  if (!fair.bridge && dog.w <= FAIR_DOG_W + 0.5) return false;
  ctx.save();
  if (now < state.invulnerableUntil && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha *= 0.45;
  if (fair.bridge) {
    const b = fair.bridge;
    drawLongHenry(b.back, b.front, b.sag, { ...pose, moving: false, airborne: b.phase !== "hold", vy: 0 });
  } else {
    if (dog.facing < 0) {
      ctx.translate(dog.x * 2 + dog.w, 0);
      ctx.scale(-1, 1);
    }
    const wobble = dog.onGround ? 0 : Math.max(-10, Math.min(10, dog.vy * -0.9));
    drawLongHenry({ x: dog.x, y: dog.y }, { x: dog.x + dog.w - FAIR_DOG_W, y: dog.y }, wobble, pose);
  }
  ctx.restore();
  return true;
}

// ---- Everything that moves ----
function drawFairPickups(level) {
  const fair = level.fair;
  const now = Date.now();
  for (const h of fair.hotDogs) {
    if (h.taken) continue;
    const y = h.y + Math.sin(now * 0.004 + h.x) * 3;
    casinoDot(ctx, h.x, y, 38, 24, "rgba(255, 244, 180, 0.5)");
    paintHotDog(ctx, h.x, y, 1);
  }
  drawFairCoasterCart(false);
  const pig = fair.pig;
  const mama = fair.mama;
  const worried = pigletLost(level);
  drawFairPig(mama.x + 44, FAIR_GROUND + Math.min(0, Math.sin(now * (worried ? 0.008 : 0.005))) * (worried ? 3 : 1.5), 2.1, -1, { mama: true, happy: !worried });
  if (pig.riding) {
    inFairCoaster(fairTrackAt(fair.coaster.s), () => drawFairPig(-38, -19, 1, 1, { happy: true }));
  } else if (pig.phase !== "cross" && pig.phase !== "land") drawFairPiglet(pig);
}

function drawFairPiglet(pig) {
  const moving = Math.abs(pig.vx) > 0.3;
  drawFairPig(pig.x + FAIR_PIG.w / 2, pig.y + FAIR_PIG.h, 1, pig.facing || 1, {
    moving,
    stride: Date.now() * 0.025,
    happy: pig.phase === "home",
    angle: pig.onGround || !pig.vy ? 0 : Math.max(-0.3, Math.min(0.3, pig.vy * 0.03)) * pig.facing,
  });
}

// Drawn over Henry: cart fronts, the piglet on his back, and speech.
function drawFairFront(level) {
  const fair = level.fair;
  for (const p of level.platforms) if (p.cart !== undefined) drawFairCartFront(p);
  drawFairCoasterCart(true);
  const pig = fair.pig;
  if (pig.phase === "cross" || pig.phase === "land") drawFairPiglet(pig);
  for (const b of fair.bits) {
    const fade = Math.min(1, ((b.life - b.age) / b.life) * 2);
    ctx.save();
    ctx.globalAlpha *= fade;
    if (b.kind === "heart") {
      ctx.translate(b.x, b.y);
      ctx.scale(0.7, 0.7);
      drawHeartShape();
    } else if (b.kind === "spark") casinoDot(ctx, b.x, b.y, 2.4, 2.4, "#ffe27a");
    else if (b.kind === "drop") casinoDot(ctx, b.x, b.y, 3.4, 4.4, "#8fd8ff");
    else casinoDot(ctx, b.x, b.y, 3.2, 2.8, b.color);
    ctx.restore();
  }
  if (pig.sayTicks) drawFairSpeech(pig.line, pig.x + FAIR_PIG.w / 2, pig.riding ? state.dog.y - 20 : pig.y - 12, pig.sayTicks);
  if (fair.mama.sayTicks) drawFairSpeech(fair.mama.line, fair.mama.x + 30, FAIR_GROUND - 78, fair.mama.sayTicks);
}

function drawFairSpeech(text, x, y, ticks) {
  const left = state.cameraX + 12;
  const right = state.cameraX + canvas.width - 12;
  if (x < left - 30 || x > right + 30) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, ticks / 12);
  ctx.font = "bold 18px 'Roboto', system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 30;
  const h = 36;
  const cx = Math.max(left + w / 2, Math.min(right - w / 2, x));
  const dog = state.dog;
  const hidesHenry = dog.x < cx + w / 2 && dog.x + dog.w > cx - w / 2 && dog.y < y && dog.y + dog.h > y - 18 - h;
  const top = Math.max(state.cameraY + 84, (hidesHenry ? Math.min(y, dog.y - 14) : y) - 18 - h);
  const tip = Math.max(cx - w / 2 + 20, Math.min(cx + w / 2 - 20, x));
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, top, w, h, 14);
  ctx.moveTo(tip - 9, top + h - 1);
  ctx.lineTo(tip, top + h + 13);
  ctx.lineTo(tip + 9, top + h - 1);
  ctx.closePath();
  ctx.strokeStyle = VILLAIN_OUTLINE;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#fffdf6";
  ctx.fill();
  ctx.fillStyle = "#2a1712";
  ctx.fillText(text, cx, top + h / 2 + 1);
  ctx.restore();
}

function drawFairHUD(fair) {
  const { count, ticks } = fair.long;
  if (state.mode !== "playing" || !count || fair.bridge) return;
  const full = count === fair.hotDogs.length;
  const label = full ? `LONG DOG! ${Math.ceil(ticks / 60)}` : `Hot dogs ${count} of ${fair.hotDogs.length}`;
  const w = 250;
  const x = canvas.width / 2 - w / 2;
  const y = 66;
  ctx.save();
  ctx.font = "900 17px 'Roboto', system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  casinoBox(ctx, x, y, w, 32, 16, "rgba(20, 24, 40, 0.86)", "#ffd766", 2);
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, 24, 12);
  ctx.clip();
  ctx.fillStyle = casinoGradient(ctx, x, 0, x + w, 0, "#c8452e", "#ffc53d");
  ctx.fillRect(x + 4, y + 4, ((w - 8) * ticks) / FAIR_LONG_TICKS, 24);
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(20, 14, 10, 0.75)";
  ctx.strokeText(label, canvas.width / 2, y + 17);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, canvas.width / 2, y + 17);
  ctx.restore();
}

// Movement is tuned in pixels per update, so update() must run 60 times a second
// no matter how often the screen refreshes.
const STEP_MS = 1000 / 60;
const STEP_TOLERANCE_MS = 1.5; // absorbs refresh-timestamp jitter
const MAX_STEPS_PER_FRAME = 5; // after a long stall, drop time instead of racing to catch up
let lastFrameAt = null;
let pendingStepMs = 0;

function loop(frameAt) {
  requestAnimationFrame(loop);
  const elapsed = lastFrameAt === null ? STEP_MS : Math.max(0, frameAt - lastFrameAt);
  lastFrameAt = frameAt;
  // Treat a roughly 60 Hz frame as exactly one step so motion stays even.
  pendingStepMs += Math.abs(elapsed - STEP_MS) <= STEP_TOLERANCE_MS ? STEP_MS : elapsed;
  pendingStepMs = Math.min(pendingStepMs, STEP_MS * MAX_STEPS_PER_FRAME);

  let stepped = false;
  while (pendingStepMs >= STEP_MS - STEP_TOLERANCE_MS) {
    pendingStepMs -= STEP_MS;
    update();
    stepped = true;
  }
  if (!stepped) return;
  render();
  document.body.classList.toggle("start-screen", state.mode === "start");
}

function setKey(code, value) {
  if (["ArrowLeft", "KeyA"].includes(code)) state.keys.left = value;
  if (["ArrowRight", "KeyD"].includes(code)) state.keys.right = value;
  if (["ArrowUp", "Space", "KeyW"].includes(code)) {
    state.keys.jump = value;
    if (!value) {
      state.jumpHeld = false;
    } else {
      if (!state.jumpHeld) {
        state.jumpHeld = true;
        state.jumpFreshAt = Date.now();
      }
      state.jumpPressedThisFrame = true;
      state.jumpBufferedUntil = Date.now() + JUMP_BUFFER_MS;
      state.lastJumpTapAt = Date.now();
      startBgMusic();
    }
  }
  if (["ArrowDown", "KeyS"].includes(code)) state.keys.down = value;
  if (value) startBgMusic();
}

function showCheatNotice(text) {
  state.cheatNotice = text;
  state.invincibilityNoticeUntil = Date.now() + 2600;
  statusEl.textContent = text;
}

function activateRainbow() {
  state.debugInvincible = true;
  state.rainbowInvincible = true;
  playSecretSound();
  showCheatNotice("Invincibility Mode Activated!");
}

// Each runs only while a level is loaded: title card, playing, paused or celebrating.
const LEVEL_CHEATS = {
  h3nry() {
    state.debugInvincible = true;
    showCheatNotice("Invincibility Activated!");
  },
  supafek: activateRainbow,
  superfek: activateRainbow,
  henvincible: activateRainbow,
  henergy() {
    state.lives += 1;
    renderLives();
    playHeartSound();
    showCheatNotice("Extra Heart!");
  },
  henvisible() {
    state.outlineOnly = true;
    playSecretSound();
    showCheatNotice("Henry Vanished!");
  },
};
const CHEAT_CODES = ["henry", ...Object.keys(LEVEL_CHEATS)];
let swallowedCheatKey = null;

// True when the key belongs to a code being typed, so it must not also bark, pause or restart.
// A code's first letter still works as a normal control.
function typeCheatKey(e) {
  if (e.repeat) return e.code === swallowedCheatKey;
  swallowedCheatKey = null;
  const match = /^(?:Key([A-Z])|Digit([0-9]))$/.exec(e.code);
  if (!match) return false;
  state.cheatBuffer = (state.cheatBuffer + (match[1] || match[2]).toLowerCase()).slice(-12);

  const typed = CHEAT_CODES.find((code) => state.cheatBuffer.endsWith(code));
  if (typed) {
    state.cheatBuffer = "";
    swallowedCheatKey = e.code;
    if (typed !== "henry") {
      if (["title", "playing", "paused", "celebrating"].includes(state.mode)) LEVEL_CHEATS[typed]();
    } else if (state.mode !== "paused") {
      stopBgMusic();
      playSecretSound();
      openLevelSelect();
    }
    return true;
  }

  const pending = CHEAT_CODES.some((code) => {
    for (let length = Math.min(state.cheatBuffer.length, code.length - 1); length >= 2; length--) {
      if (code.startsWith(state.cheatBuffer.slice(-length))) return true;
    }
    return false;
  });
  if (pending) swallowedCheatKey = e.code;
  return pending;
}

window.addEventListener("keydown", (e) => {
  if (state.levelSelectOpen) {
    if (e.code === "Escape") {
      closeLevelSelect();
      e.preventDefault();
      return;
    }

    if (e.code === "ArrowLeft" && moveLevelSelectFocus("left")) {
      e.preventDefault();
      return;
    }
    if (e.code === "ArrowRight" && moveLevelSelectFocus("right")) {
      e.preventDefault();
      return;
    }
    if (e.code === "ArrowUp" && moveLevelSelectFocus("up")) {
      e.preventDefault();
      return;
    }
    if (e.code === "ArrowDown" && moveLevelSelectFocus("down")) {
      e.preventDefault();
      return;
    }
    if (e.code === "Home" && moveLevelSelectFocus("home")) {
      e.preventDefault();
      return;
    }
    if (e.code === "End" && moveLevelSelectFocus("end")) {
      e.preventDefault();
      return;
    }
    if (["Enter", "Space"].includes(e.code)) {
      getLevelSelectFocusedButton()?.click();
      e.preventDefault();
      return;
    }
  }

  if (e.code === "KeyM") {
    toggleAudioMute();
    e.preventDefault();
    return;
  }

  if (typeCheatKey(e)) {
    e.preventDefault();
    return;
  }

  if (state.mode === "dead") {
    if (["KeyC", "Enter", "Space"].includes(e.code)) {
      continueRun();
      e.preventDefault();
      return;
    }
    if (["KeyQ", "Escape"].includes(e.code)) {
      quitToStart();
      e.preventDefault();
      return;
    }
  }

  if (state.mode === "gameover") {
    if (["KeyQ", "Enter", "Space", "Escape"].includes(e.code)) {
      quitToStart();
      e.preventDefault();
      return;
    }
  }

  if (state.mode === "paused") {
    if (["KeyP", "Escape"].includes(e.code)) {
      resumeGame();
      e.preventDefault();
      return;
    }
    if (state.pauseMenu === "main") {
      const opts = ["continue", "options"];
      if (["ArrowUp", "KeyW"].includes(e.code)) {
        state.pauseOptionIndex = (state.pauseOptionIndex + opts.length - 1) % opts.length;
        e.preventDefault();
        return;
      }
      if (["ArrowDown", "KeyS"].includes(e.code)) {
        state.pauseOptionIndex = (state.pauseOptionIndex + 1) % opts.length;
        e.preventDefault();
        return;
      }
      if (["KeyC", "Enter", "Space"].includes(e.code)) {
        if ((state.pauseOptionIndex || 0) === 1) {
          state.pauseMenu = "options";
          state.pauseOptionIndex = 0;
        } else {
          resumeGame();
        }
        e.preventDefault();
        return;
      }
      if (e.code === "KeyO") {
        state.pauseMenu = "options";
        state.pauseOptionIndex = 0;
        e.preventDefault();
        return;
      }
    } else if (state.pauseMenu === "options") {
      const opts = ["music", "sfx"];
      if (["ArrowUp", "KeyW"].includes(e.code)) {
        state.pauseOptionIndex = (state.pauseOptionIndex + opts.length - 1) % opts.length;
        e.preventDefault();
        return;
      }
      if (["ArrowDown", "KeyS"].includes(e.code)) {
        state.pauseOptionIndex = (state.pauseOptionIndex + 1) % opts.length;
        e.preventDefault();
        return;
      }
      const delta = (["ArrowLeft", "KeyA"].includes(e.code) ? -5 : 0) + (["ArrowRight", "KeyD"].includes(e.code) ? 5 : 0);
      if (delta !== 0) {
        const key = opts[state.pauseOptionIndex];
        if (key === "music") AUDIO.musicVol = Math.max(0, Math.min(100, AUDIO.musicVol + delta));
        if (key === "sfx") AUDIO.sfxVol = Math.max(0, Math.min(100, AUDIO.sfxVol + delta));
        applyMusicVolume(true);
        e.preventDefault();
        return;
      }
      if (["Enter", "Space"].includes(e.code)) {
        state.pauseMenu = "main";
        e.preventDefault();
        return;
      }
      if (["Escape", "KeyB"].includes(e.code)) {
        state.pauseMenu = "main";
        e.preventDefault();
        return;
      }
    }
    return;
  }

  if (e.code === "KeyP") {
    if (state.mode === "playing") {
      pauseGame();
    } else if (state.mode === "paused") {
      resumeGame();
    }
    e.preventDefault();
    return;
  }

  if (["Space", "Enter", "KeyW", "ArrowUp"].includes(e.code)) {
    if (state.mode === "start") {
      startGame();
      e.preventDefault();
      return;
    }
    if (state.mode === "title") {
      beginLevelPlay();
      e.preventDefault();
      return;
    }
  }

  if (state.levelSelectOpen) return;

  if (e.code === "KeyR") {
    resetGame();
    return;
  }

  if (e.code === "Slash") {
    triggerBark();
    e.preventDefault();
  }

  if (["KeyF", "KeyK", "ShiftRight"].includes(e.code)) {
    if (!triggerTunnelDigBoost()) triggerSuperBark();
    e.preventDefault();
  }

  setKey(e.code, true);
  if (["ArrowUp", "ArrowLeft", "ArrowRight", "Space", "ArrowDown"].includes(e.code)) e.preventDefault();
});

window.addEventListener("keyup", (e) => setKey(e.code, false));

function isMobileDevice() {
  return Boolean(
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0) ||
      /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent || "")
  );
}

function isLandscapeOrientation() {
  return window.innerWidth > window.innerHeight;
}

function clearMobileJumpReleaseTimeout() {
  if (!mobileControlState.jumpReleaseTimeout) return;
  window.clearTimeout(mobileControlState.jumpReleaseTimeout);
  mobileControlState.jumpReleaseTimeout = null;
}

function clearMobileCenterTapTimeout() {
  if (!mobileControlState.centerTapTimeout) return;
  window.clearTimeout(mobileControlState.centerTapTimeout);
  mobileControlState.centerTapTimeout = null;
}

function clearMobileCenterHoldTimeout() {
  if (!mobileControlState.centerHoldTimeout) return;
  window.clearTimeout(mobileControlState.centerHoldTimeout);
  mobileControlState.centerHoldTimeout = null;
  mobileControlState.centerHoldTouchId = null;
}

function releaseMobileDigInput() {
  state.keys.down = false;
}

function clearMobileDirectionalInput() {
  mobileControlState.movementSide = null;
  mobileControlState.movementTouchId = null;
  if (state.mode === "paused") return;
  state.keys.left = false;
  state.keys.right = false;
}

function resetMobileTrackedTouches() {
  mobileControlState.activeTouches.clear();
  mobileControlState.movementTouchId = null;
  mobileControlState.movementSide = null;
  clearMobileCenterHoldTimeout();
  releaseMobileDigInput();
}

function getMobileBottomZone(x, y) {
  if (y < window.innerHeight / 2) return null;
  const leftEdge = window.innerWidth * 0.35;
  const rightEdge = window.innerWidth * 0.65;
  if (x < leftEdge) return "left";
  if (x > rightEdge) return "right";
  return "center";
}

function applyMobileDirectionalInput(side) {
  if (!mobileControlState.enabled || !mobileControlState.immersive || state.mode === "paused") {
    clearMobileDirectionalInput();
    return;
  }

  mobileControlState.movementSide = side;
  state.keys.left = side === "left";
  state.keys.right = side === "right";
  if (side === "left") state.dog.facing = -1;
  if (side === "right") state.dog.facing = 1;
}

function getTrackedMobileTouch(touchId) {
  return mobileControlState.activeTouches.get(touchId) || null;
}

function trackMobileTouch(touch) {
  const tracked = {
    id: touch.identifier,
    startX: touch.clientX,
    startY: touch.clientY,
    startAt: Date.now(),
    zone: getMobileBottomZone(touch.clientX, touch.clientY),
    jumpSwipeTriggered: false,
    centerHoldTriggered: false,
  };
  mobileControlState.activeTouches.set(touch.identifier, tracked);
  return tracked;
}

function updateTrackedMobileTouch(tracked, touch) {
  if (!tracked) return null;
  tracked.zone = getMobileBottomZone(touch.clientX, touch.clientY) || tracked.zone;
  tracked.lastX = touch.clientX;
  tracked.lastY = touch.clientY;
  return tracked;
}

function syncMobileMovementTouch() {
  const currentMovementTouch = getTrackedMobileTouch(mobileControlState.movementTouchId);
  if (currentMovementTouch && (currentMovementTouch.zone === "left" || currentMovementTouch.zone === "right")) {
    applyMobileDirectionalInput(currentMovementTouch.zone);
    return;
  }

  const nextMovementTouch = [...mobileControlState.activeTouches.values()]
    .filter((touch) => touch.zone === "left" || touch.zone === "right")
    .sort((a, b) => a.startAt - b.startAt)[0];

  if (!nextMovementTouch) {
    clearMobileDirectionalInput();
    return;
  }

  mobileControlState.movementTouchId = nextMovementTouch.id;
  applyMobileDirectionalInput(nextMovementTouch.zone);
}

function triggerMobileSwipeJump(tracked) {
  if (tracked) tracked.jumpSwipeTriggered = true;
  clearMobileJumpReleaseTimeout();
  handleJumpPress();
  mobileControlState.jumpReleaseTimeout = window.setTimeout(() => {
    handleJumpRelease();
    mobileControlState.jumpReleaseTimeout = null;
  }, 90);
}

function triggerMobileTapJump() {
  clearMobileJumpReleaseTimeout();
  handleJumpPress();
  mobileControlState.jumpReleaseTimeout = window.setTimeout(() => {
    handleJumpRelease();
    mobileControlState.jumpReleaseTimeout = null;
  }, 90);
}

function startMobileCenterHold(tracked) {
  if (!tracked || tracked.zone !== "center") return;
  clearMobileCenterHoldTimeout();
  mobileControlState.centerHoldTouchId = tracked.id;
  mobileControlState.centerHoldTimeout = window.setTimeout(() => {
    const liveTouch = getTrackedMobileTouch(tracked.id);
    if (!liveTouch || liveTouch.zone !== "center" || state.mode !== "playing") return;
    liveTouch.centerHoldTriggered = true;
    state.keys.down = true;
    mobileControlState.centerHoldTimeout = null;
  }, MOBILE_CENTER_HOLD_DIG_MS);
}

async function requestGameFullscreen() {
  if (!mobileControlState.enabled) return false;
  const targetEl = document.querySelector("main.game-shell") || canvas;
  try {
    if (document.fullscreenElement !== targetEl && targetEl.requestFullscreen) {
      await targetEl.requestFullscreen();
      return true;
    }
  } catch (_) {}
  return document.fullscreenElement === targetEl;
}

function syncMobileExperience() {
  mobileControlState.enabled = isMobileDevice();
  mobileControlState.landscape = isLandscapeOrientation();
  mobileControlState.immersive = mobileControlState.enabled && mobileControlState.landscape;

  document.body.classList.toggle("mobile-device", mobileControlState.enabled);
  document.body.classList.toggle("mobile-portrait", mobileControlState.enabled && !mobileControlState.landscape);
  document.body.classList.toggle("mobile-motion-prompt", mobileControlState.enabled && !mobileControlState.landscape);
  document.body.classList.toggle("mobile-immersive", mobileControlState.immersive);

  if (!mobileControlState.immersive) {
    resetMobileTrackedTouches();
    clearMobileDirectionalInput();
    clearMobileJumpReleaseTimeout();
    clearMobileCenterTapTimeout();
    clearMobileCenterHoldTimeout();
    mobileControlState.lastCenterTapAt = 0;
    handleJumpRelease();
    releaseMobileDigInput();
  }

  if (mobileOverlayEl) {
    mobileOverlayEl.classList.toggle("hidden", !mobileControlState.enabled || mobileControlState.landscape);
  }
  if (mobileOverlayTitleEl) {
    mobileOverlayTitleEl.textContent = "Rotate to landscape";
  }
  if (mobileOverlayMessageEl) {
    mobileOverlayMessageEl.textContent = mobileControlState.landscape
      ? ""
      : "Turn your phone sideways. Bottom left/right move Henry, tap or swipe up there to jump, hold the bottom center to dig, and double tap there for the HENRY portal on the start screen.";
  }
  if (mobileMotionBtn) {
    mobileMotionBtn.classList.add("hidden");
  }

  if (mobileControlState.enabled && mobileControlState.immersive && mobileControlsPanelEl) {
    setTouchControlsVisible(false);
  }
}

function handleJumpPress() {
  startBgMusic();
  if (state.mode === "start") {
    startGame();
  } else if (state.mode === "title") {
    beginLevelPlay();
  } else if (state.mode === "won" || state.mode === "lost" || state.mode === "gameover") {
    resetGame();
  } else if (state.mode === "dead") {
    continueRun();
  } else if (state.mode === "paused") {
    confirmPauseSelection();
  } else {
    state.keys.jump = true;
    state.jumpHeld = true;
    noteJumpTap();
  }
}

function handleJumpRelease() {
  state.keys.jump = false;
  state.jumpHeld = false;
}

function handleMobilePortalAction() {
  if (state.levelSelectOpen) return;
  startBgMusic();
  openLevelSelect();
}

function handleSingleBarkAction() {
  startBgMusic();
  if (state.mode === "dead") {
    quitToStart();
    return;
  }
  if (state.mode === "paused") {
    cyclePauseSelection(1);
    return;
  }
  if (state.mode === "playing") triggerBark();
}

function handleSuperBarkAction() {
  startBgMusic();
  if (state.mode === "start" || state.mode === "title") {
    handleMobilePortalAction();
    return;
  }
  if (state.mode === "dead") {
    quitToStart();
    return;
  }
  if (state.mode === "paused") {
    cyclePauseSelection(1);
    return;
  }
  if (triggerTunnelDigBoost()) return;
  triggerSuperBark();
}

async function primeMobileExperience() {
  unlockAudio();
  if (!mobileControlState.enabled) return;
  syncMobileExperience();
  if (!mobileControlState.landscape) return;
  await requestGameFullscreen();
  syncMobileExperience();
}

function eventToCanvasPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * canvas.width,
    y: ((clientY - rect.top) / rect.height) * canvas.height,
  };
}

function isInsideMobilePortalChip(clientX, clientY) {
  if (!mobilePortalChipVisible()) return false;
  const point = eventToCanvasPoint(clientX, clientY);
  const rect = getMobilePortalChipRect();
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

canvas.addEventListener("pointerdown", (e) => {
  unlockAudio();
  if (mobileControlState.enabled && e.pointerType !== "mouse") primeMobileExperience();
  if (mobileControlState.enabled && e.pointerType !== "mouse" && isInsideMobilePortalChip(e.clientX, e.clientY)) {
    e.preventDefault();
    handleMobilePortalAction();
    return;
  }
  startBgMusic();
  if (state.mode === "start") {
    e.preventDefault();
    startGame();
  } else if (state.mode === "title") {
    e.preventDefault();
    beginLevelPlay();
  }
});

function setMobileButtonPressed(id, pressed, pulseMs = 0) {
  const btn = document.getElementById(id);
  if (!btn) return;
  const item = btn.closest(".mobile-control-item");

  if (btn._mobilePressedTimeout) {
    window.clearTimeout(btn._mobilePressedTimeout);
    btn._mobilePressedTimeout = null;
  }

  const apply = (active) => {
    btn.classList.toggle("is-held", active);
    item?.classList.toggle("is-held", active);
  };

  apply(pressed);
  if (pressed && pulseMs > 0) {
    btn._mobilePressedTimeout = window.setTimeout(() => {
      apply(false);
      btn._mobilePressedTimeout = null;
    }, pulseMs);
  }
}

function bindHoldButton(id, onPress, onRelease = onPress) {
  const btn = document.getElementById(id);
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setMobileButtonPressed(id, true);
    onPress(true);
  });
  const stop = (e) => {
    e.preventDefault();
    setMobileButtonPressed(id, false);
    onRelease(false);
  };
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointerleave", stop);
  btn.addEventListener("pointercancel", stop);
}

bindHoldButton(
  "btn-left",
  (v) => {
    if (state.mode === "paused") {
      if (!v) return;
      if (state.pauseMenu === "options") adjustPauseOption(-5);
      else cyclePauseSelection(-1);
      return;
    }
    state.keys.left = v;
  },
  () => {
    if (state.mode !== "paused") state.keys.left = false;
  }
);
bindHoldButton(
  "btn-right",
  (v) => {
    if (state.mode === "paused") {
      if (!v) return;
      if (state.pauseMenu === "options") adjustPauseOption(5);
      else cyclePauseSelection(1);
      return;
    }
    state.keys.right = v;
  },
  () => {
    if (state.mode !== "paused") state.keys.right = false;
  }
);

const jumpBtn = document.getElementById("btn-jump");
jumpBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  setMobileButtonPressed("btn-jump", true);
  handleJumpPress();
});
jumpBtn.addEventListener("pointerup", (e) => {
  setMobileButtonPressed("btn-jump", false);
  handleJumpRelease(e);
});
jumpBtn.addEventListener("pointerleave", (e) => {
  setMobileButtonPressed("btn-jump", false);
  handleJumpRelease(e);
});
jumpBtn.addEventListener("pointercancel", (e) => {
  setMobileButtonPressed("btn-jump", false);
  handleJumpRelease(e);
});

const barkBtn = document.getElementById("btn-bark");
if (barkBtn) {
  barkBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setMobileButtonPressed("btn-bark", true, 180);
    handleSuperBarkAction();
  });
}

const digBtn = document.getElementById("btn-dig");
if (digBtn) {
  bindHoldButton(
    "btn-dig",
    (v) => {
      if (state.mode === "playing") state.keys.down = v;
    },
    () => releaseMobileDigInput()
  );
}

const henryBtn = document.getElementById("btn-henry");
if (henryBtn) {
  henryBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setMobileButtonPressed("btn-henry", true, 220);
    handleMobilePortalAction();
  });
}

const pauseBtn = document.getElementById("btn-pause");
if (pauseBtn) {
  pauseBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setMobileButtonPressed("btn-pause", true, 220);
    startBgMusic();
    if (state.mode === "playing") {
      pauseGame();
    } else if (state.mode === "paused") {
      resumeGame();
    }
  });
}

if (startDesktopBtn) {
  startDesktopBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    startBgMusic();
    if (state.mode === "start") {
      startGame();
    } else if (state.mode === "title") {
      beginLevelPlay();
    } else if (state.mode === "paused") {
      resumeGame();
    } else if (state.mode === "dead") {
      continueRun();
    } else if (state.mode === "gameover") {
      resetGame();
    }
  });
}

if (pauseDesktopBtn) {
  pauseDesktopBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    startBgMusic();
    if (state.mode === "playing") {
      pauseGame();
    } else if (state.mode === "paused") {
      resumeGame();
    }
  });
}

// For the icon buttons under the game, which share the keyboard with it.
function keepGameKeysFrom(button) {
  // After a mouse click or tap, give the keyboard back to the game so Space still jumps.
  button.addEventListener("click", (e) => {
    if (e.detail > 0) button.blur();
  });
  // Tabbed to the button, Enter and Space press it instead of reaching the game.
  button.addEventListener("keydown", (e) => {
    if (e.code === "Enter" || e.code === "Space") e.stopPropagation();
  });
}

// The panel starts hidden on every visit (is-collapsed in index.html).
function setTouchControlsVisible(visible) {
  if (!mobileControlsPanelEl || !touchControlsBtn) return;

  const label = visible ? "Hide controls" : "Show controls";
  mobileControlsPanelEl.classList.toggle("is-collapsed", !visible);
  touchControlsBtn.title = label;
  touchControlsBtn.setAttribute("aria-label", label);
  touchControlsBtn.setAttribute("aria-expanded", visible ? "true" : "false");
}

function noteJumpTap() {
  state.jumpFreshAt = Date.now();
  state.jumpPressedThisFrame = true;
  state.lastJumpTapAt = Date.now();
  state.jumpBufferedUntil = Date.now() + JUMP_BUFFER_MS;
}

if (closeLevelSelectEl) {
  closeLevelSelectEl.addEventListener("click", () => closeLevelSelect());
}
if (levelSelectEl) {
  levelSelectEl.addEventListener("click", (e) => {
    if (e.target === levelSelectEl) closeLevelSelect();
  });
}

// Browsers hold sound until the player's first key press, click or tap, so the game asks
// for one before the start screen. That way the title music plays from the first frame.
function openIntroGate() {
  if (!introGateEl) {
    setBgTrack(TITLE_MUSIC_PROFILE.src);
    return;
  }
  state.introGateOpen = true;
  introGateEl.classList.remove("hidden");
  loadAudioBuffer(TITLE_MUSIC_PROFILE.src).catch(() => {});

  let heldKey = null;
  const dismiss = () => {
    if (!state.introGateOpen) return;
    state.introGateOpen = false;
    introGateEl.classList.add("hidden");
    state.gatePanAt = Date.now();
    state.startScreenAt = state.gatePanAt + GATE_VIEW.digDelayMs;
    setBgTrack(TITLE_MUSIC_PROFILE.src);
    primeMobileExperience();
  };
  // A click arrives once the whole press is over, so none of it reaches the canvas and Start.
  introGateEl.addEventListener("click", dismiss);

  // Captured first, so the key only opens the start screen, even if it is Enter or held down.
  const onKeyDown = (e) => {
    if (!state.introGateOpen) {
      if (e.repeat && e.code === heldKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
      } else {
        window.removeEventListener("keydown", onKeyDown, true);
      }
      return;
    }
    e.stopImmediatePropagation();
    // Browser shortcuts still work, and browsers don't count Escape or modifiers as a press.
    if (e.ctrlKey || e.metaKey || e.altKey || /^(Escape|Shift|F\d+)$/.test(e.key)) return;
    e.preventDefault();
    heldKey = e.code;
    dismiss();
  };
  window.addEventListener("keydown", onKeyDown, true);
}

function startAfterFonts() {
  const begin = () => {
    goToStartScreen();
    openIntroGate();
    requestAnimationFrame(loop);
  };
  if (document.fonts && document.fonts.load) {
    document.fonts
      .load("16px 'Roboto'")
      .then(() => document.fonts.ready)
      .then(begin)
      .catch(begin);
  } else {
    begin();
  }
}

if (fullscreenBtn) {
  const targetEl = document.querySelector("main.game-shell") || canvas;
  const updateLabel = () => {
    const active = document.fullscreenElement === targetEl;
    fullscreenBtn.textContent = active ? "⛶ Exit Fullscreen" : "⛶ Play Fullscreen";
    fullscreenBtn.dataset.shortcut = active ? "Esc" : "";
    const fullscreenLabel = active ? "Exit fullscreen" : "Enter fullscreen";
    fullscreenBtn.setAttribute("aria-label", fullscreenLabel);
    fullscreenBtn.title = active ? "Press Esc or click to exit fullscreen" : "Click to enter fullscreen";
    const hintEl = fullscreenBtn.parentElement?.querySelector(".utility-btn-hint");
    if (hintEl) {
      hintEl.innerHTML = active
        ? "Fullscreen active — press <kbd>Esc</kbd> or click to exit."
        : "Stretch the playfield for distraction-free play, then press <kbd>Esc</kbd> to exit.";
    }
    document.body.classList.toggle("fullscreen-mode", active);
    syncMobileExperience();
  };
  updateLabel();
  fullscreenBtn.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement !== targetEl) {
        await targetEl.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {}
    updateLabel();
  });
  document.addEventListener("fullscreenchange", updateLabel);
}

const fullscreenMobileBtn = document.getElementById("btn-fullscreen-mobile");
if (fullscreenMobileBtn) {
  const targetEl = document.querySelector("main.game-shell") || canvas;
  fullscreenMobileBtn.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement !== targetEl) {
        await targetEl.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {}
  });
  keepGameKeysFrom(fullscreenMobileBtn);
}

if (touchControlsBtn) {
  touchControlsBtn.addEventListener("click", () => {
    setTouchControlsVisible(mobileControlsPanelEl?.classList.contains("is-collapsed"));
  });
  keepGameKeysFrom(touchControlsBtn);
}

if (mobileMotionBtn) {
  mobileMotionBtn.addEventListener("click", async () => {
    unlockAudio();
    await primeMobileExperience();
  });
}

canvas.addEventListener(
  "touchstart",
  async (e) => {
    unlockAudio();
    if (!mobileControlState.enabled) return;
    if (!mobileControlState.immersive) {
      await primeMobileExperience();
    }
    if (!mobileControlState.immersive) return;
    if (!e.changedTouches.length) return;
    e.preventDefault();

    for (const touch of e.changedTouches) {
      const tracked = trackMobileTouch(touch);
      if ((tracked.zone === "left" || tracked.zone === "right") && mobileControlState.movementTouchId == null) {
        mobileControlState.movementTouchId = tracked.id;
      }
      if (tracked.zone === "center") {
        startMobileCenterHold(tracked);
      }
    }

    syncMobileMovementTouch();
  },
  { passive: false }
);

canvas.addEventListener(
  "touchmove",
  (e) => {
    if (!mobileControlState.enabled || !mobileControlState.immersive) return;
    if (!e.changedTouches.length) return;
    e.preventDefault();

    for (const touch of e.changedTouches) {
      const tracked = updateTrackedMobileTouch(getTrackedMobileTouch(touch.identifier), touch);
      if (!tracked || (tracked.zone !== "left" && tracked.zone !== "right" && tracked.zone !== "center")) continue;

      const deltaY = touch.clientY - tracked.startY;
      if ((tracked.zone === "left" || tracked.zone === "right") && !tracked.jumpSwipeTriggered && deltaY <= -MOBILE_SWIPE_JUMP_MIN) {
        triggerMobileSwipeJump(tracked);
      }
      if (tracked.zone !== "center" && mobileControlState.centerHoldTouchId === tracked.id) {
        clearMobileCenterHoldTimeout();
      }
    }

    syncMobileMovementTouch();
  },
  { passive: false }
);

canvas.addEventListener(
  "touchend",
  (e) => {
    if (!mobileControlState.enabled || !mobileControlState.immersive) return;
    if (!e.changedTouches.length) return;
    e.preventDefault();

    for (const touch of e.changedTouches) {
      const tracked = getTrackedMobileTouch(touch.identifier);
      if (!tracked) continue;

      const touchDuration = Date.now() - tracked.startAt;
      const deltaX = touch.clientX - tracked.startX;
      const deltaY = touch.clientY - tracked.startY;
      const isTap = Math.abs(deltaX) < 20 && Math.abs(deltaY) < 20 && touchDuration <= MOBILE_TAP_JUMP_MAX_MS;

      if (mobileControlState.centerHoldTouchId === touch.identifier) {
        clearMobileCenterHoldTimeout();
      }

      if (tracked.zone === "left" || tracked.zone === "right") {
        if (isTap && !tracked.jumpSwipeTriggered) {
          triggerMobileTapJump();
        }
      } else if (tracked.zone === "center") {
        if (tracked.centerHoldTriggered) {
          releaseMobileDigInput();
        } else if (isTap) {
          const now = Date.now();
          if (now - mobileControlState.lastCenterTapAt <= MOBILE_DOUBLE_TAP_MS) {
            clearMobileCenterTapTimeout();
            mobileControlState.lastCenterTapAt = 0;
            handleSuperBarkAction();
          } else {
            mobileControlState.lastCenterTapAt = now;
            clearMobileCenterTapTimeout();
            mobileControlState.centerTapTimeout = window.setTimeout(() => {
              handleSingleBarkAction();
              mobileControlState.centerTapTimeout = null;
              mobileControlState.lastCenterTapAt = 0;
            }, MOBILE_DOUBLE_TAP_MS);
          }
        }
      }

      mobileControlState.activeTouches.delete(touch.identifier);
      if (mobileControlState.movementTouchId === touch.identifier) {
        mobileControlState.movementTouchId = null;
      }
    }

    syncMobileMovementTouch();
  },
  { passive: false }
);

canvas.addEventListener(
  "touchcancel",
  (e) => {
    if (!mobileControlState.enabled) return;
    clearMobileJumpReleaseTimeout();
    clearMobileCenterHoldTimeout();
    handleJumpRelease();
    releaseMobileDigInput();
    if (e.changedTouches.length) {
      for (const touch of e.changedTouches) {
        mobileControlState.activeTouches.delete(touch.identifier);
        if (mobileControlState.movementTouchId === touch.identifier) {
          mobileControlState.movementTouchId = null;
        }
      }
    }
    syncMobileMovementTouch();
    e.preventDefault();
  },
  { passive: false }
);

window.addEventListener("resize", syncMobileExperience);
window.addEventListener("orientationchange", syncMobileExperience);

if (audioBtn) {
  audioBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    toggleAudioMute();
  });
}

syncMobileExperience();
startAfterFonts();
