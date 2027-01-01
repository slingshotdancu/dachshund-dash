// Saved copy of the original Level 2 (classic run with a cape), replaced on 2027-01-01 by the bathtub house.
// The game does not load this file. To bring the level back:
//   1. In index.html, add <script src="saved-levels/level-2-classic.js"></script> above game.js.
//   2. In game.js, right after the LEVELS array, add:
//        LEVELS[1] = SAVED_LEVEL_2_CLASSIC;
const SAVED_LEVEL_2_CLASSIC = {
  id: 2,
  name: "Level 2",
  worldWidth: 3000,
  totalBones: 7,
  platforms: [
    { x: 0, y: 500, w: 420, h: 40 },
    { x: 500, y: 448, w: 170, h: 22 },
    { x: 760, y: 390, w: 170, h: 22 },
    { x: 1020, y: 340, w: 190, h: 22 },
    { x: 1290, y: 390, w: 170, h: 22 },
    { x: 1540, y: 450, w: 210, h: 22 },
    { x: 1830, y: 388, w: 210, h: 22 },
    { x: 2120, y: 332, w: 190, h: 22 },
    { x: 2400, y: 390, w: 180, h: 22 },
    { x: 2660, y: 455, w: 180, h: 22 },
    { x: 2870, y: 500, w: 130, h: 40 },
  ],
  spikes: [
    { x: 430, y: 500, w: 60, h: 24 },
    { x: 680, y: 500, w: 70, h: 24 },
    { x: 1210, y: 500, w: 80, h: 24 },
    { x: 1460, y: 500, w: 70, h: 24 },
    { x: 2050, y: 500, w: 85, h: 24 },
    { x: 2580, y: 500, w: 70, h: 24 },
  ],
  enemies: [
    { x: 530, y: 418, w: 38, h: 30, dir: 1, minX: 500, maxX: 660, speed: 2.0 },
    { x: 1060, y: 310, w: 38, h: 30, dir: -1, minX: 1020, maxX: 1210, speed: 2.2 },
    { x: 1870, y: 358, w: 38, h: 30, dir: 1, minX: 1830, maxX: 2040, speed: 2.1 },
    { x: 2430, y: 360, w: 38, h: 30, dir: -1, minX: 2400, maxX: 2580, speed: 2.35 },
  ],
  bones: [
    { x: 320, y: 450, r: 11 },
    { x: 560, y: 398, r: 11 },
    { x: 840, y: 340, r: 11 },
    { x: 1120, y: 290, r: 11 },
    { x: 1920, y: 338, r: 11 },
    { x: 2200, y: 282, r: 11 },
    { x: 2730, y: 408, r: 11 },
  ],
  hearts: [{ x: 1700, y: 420, w: 24, h: 24 }],
  capes: [{ x: 2325, y: 294, w: 28, h: 30 }],
  sirens: [],
  toys: [],
  finishFlag: { x: 2940, y: 420, w: 16, h: 80 },
  boss: null,
};
