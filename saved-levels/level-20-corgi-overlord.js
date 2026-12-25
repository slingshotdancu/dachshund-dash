// Saved copy of the original Level 20 (Corgi Overlord boss), replaced on 2026-12-25 by the mailman level.
// The game does not load this file. To bring the level back:
//   1. In index.html, add <script src="saved-levels/level-20-corgi-overlord.js"></script> above game.js.
//   2. In game.js, right after the "Level 20: the mailman" block, add one of:
//        LEVELS[19] = SAVED_LEVEL_20_CORGI_OVERLORD;                          // put it back as Level 20
//        LEVELS.push({ ...SAVED_LEVEL_20_CORGI_OVERLORD, id: 21, name: "Level 21" }); // or add it as a new level
// The Corgi Overlord drawing and attack code is still in game.js (Level 10 shares it).
const SAVED_LEVEL_20_CORGI_OVERLORD = {
  "id": 20,
  "name": "Level 20",
  "worldWidth": 4895,
  "totalBones": 14,
  "platforms": [
    {
      "x": 0,
      "y": 500,
      "w": 420,
      "h": 40
    },
    {
      "x": 460,
      "y": 410,
      "w": 150,
      "h": 22
    },
    {
      "x": 720,
      "y": 376,
      "w": 170,
      "h": 22
    },
    {
      "x": 980,
      "y": 342,
      "w": 160,
      "h": 22
    },
    {
      "x": 1070,
      "y": 290,
      "w": 120,
      "h": 20
    },
    {
      "x": 1240,
      "y": 444,
      "w": 150,
      "h": 22
    },
    {
      "x": 1500,
      "y": 410,
      "w": 170,
      "h": 22
    },
    {
      "x": 1760,
      "y": 376,
      "w": 160,
      "h": 22
    },
    {
      "x": 1850,
      "y": 324,
      "w": 120,
      "h": 20
    },
    {
      "x": 2020,
      "y": 342,
      "w": 150,
      "h": 22
    },
    {
      "x": 2280,
      "y": 444,
      "w": 170,
      "h": 22
    },
    {
      "x": 2540,
      "y": 410,
      "w": 160,
      "h": 22
    },
    {
      "x": 2630,
      "y": 358,
      "w": 120,
      "h": 20
    },
    {
      "x": 2800,
      "y": 376,
      "w": 150,
      "h": 22
    },
    {
      "x": 3060,
      "y": 342,
      "w": 170,
      "h": 22
    },
    {
      "x": 3320,
      "y": 444,
      "w": 160,
      "h": 22
    },
    {
      "x": 3410,
      "y": 392,
      "w": 120,
      "h": 20
    },
    {
      "x": 3580,
      "y": 410,
      "w": 150,
      "h": 22
    },
    {
      "x": 4745,
      "y": 500,
      "w": 150,
      "h": 40
    },
    {
      "x": 4375,
      "y": 440,
      "w": 440,
      "h": 26
    }
  ],
  "spikes": [
    {
      "x": 465,
      "y": 500,
      "w": 86,
      "h": 24
    },
    {
      "x": 603,
      "y": 500,
      "w": 58,
      "h": 24
    },
    {
      "x": 811,
      "y": 500,
      "w": 72,
      "h": 24
    },
    {
      "x": 949,
      "y": 500,
      "w": 86,
      "h": 24
    },
    {
      "x": 1157,
      "y": 500,
      "w": 58,
      "h": 24
    },
    {
      "x": 1295,
      "y": 500,
      "w": 72,
      "h": 24
    },
    {
      "x": 1503,
      "y": 500,
      "w": 86,
      "h": 24
    },
    {
      "x": 1641,
      "y": 500,
      "w": 58,
      "h": 24
    },
    {
      "x": 1849,
      "y": 500,
      "w": 72,
      "h": 24
    },
    {
      "x": 1987,
      "y": 500,
      "w": 86,
      "h": 24
    },
    {
      "x": 2195,
      "y": 500,
      "w": 58,
      "h": 24
    },
    {
      "x": 2333,
      "y": 500,
      "w": 72,
      "h": 24
    },
    {
      "x": 2541,
      "y": 500,
      "w": 86,
      "h": 24
    },
    {
      "x": 2679,
      "y": 500,
      "w": 58,
      "h": 24
    }
  ],
  "enemies": [
    {
      "x": 480,
      "y": 382,
      "w": 42,
      "h": 28,
      "dir": 1,
      "minX": 420,
      "maxX": 640,
      "speed": 3,
      "kind": "mole"
    },
    {
      "x": 780,
      "y": 352,
      "w": 34,
      "h": 24,
      "dir": -1,
      "minX": 720,
      "maxX": 980,
      "speed": 3.1,
      "kind": "mouse"
    },
    {
      "x": 1080,
      "y": 314,
      "w": 42,
      "h": 28,
      "dir": 1,
      "minX": 1020,
      "maxX": 1240,
      "speed": 3.2,
      "kind": "mole"
    },
    {
      "x": 1380,
      "y": 266,
      "w": 34,
      "h": 24,
      "dir": -1,
      "minX": 1320,
      "maxX": 1580,
      "speed": 3,
      "kind": "mouse"
    },
    {
      "x": 1680,
      "y": 416,
      "w": 42,
      "h": 28,
      "dir": 1,
      "minX": 1620,
      "maxX": 1840,
      "speed": 3.1,
      "kind": "mole"
    },
    {
      "x": 1980,
      "y": 386,
      "w": 34,
      "h": 24,
      "dir": -1,
      "minX": 1920,
      "maxX": 2180,
      "speed": 3.2,
      "kind": "mouse"
    },
    {
      "x": 2280,
      "y": 348,
      "w": 42,
      "h": 28,
      "dir": 1,
      "minX": 2220,
      "maxX": 2440,
      "speed": 3,
      "kind": "mole"
    },
    {
      "x": 2580,
      "y": 300,
      "w": 34,
      "h": 24,
      "dir": -1,
      "minX": 2520,
      "maxX": 2780,
      "speed": 3.1,
      "kind": "mouse"
    },
    {
      "x": 2880,
      "y": 314,
      "w": 42,
      "h": 28,
      "dir": 1,
      "minX": 2820,
      "maxX": 3040,
      "speed": 3.2,
      "kind": "mole"
    },
    {
      "x": 3180,
      "y": 420,
      "w": 34,
      "h": 24,
      "dir": -1,
      "minX": 3120,
      "maxX": 3380,
      "speed": 3,
      "kind": "mouse"
    },
    {
      "x": 3480,
      "y": 382,
      "w": 42,
      "h": 28,
      "dir": 1,
      "minX": 3420,
      "maxX": 3640,
      "speed": 3.1,
      "kind": "mole"
    },
    {
      "x": 3780,
      "y": 334,
      "w": 34,
      "h": 24,
      "dir": -1,
      "minX": 3720,
      "maxX": 3980,
      "speed": 3.2,
      "kind": "mouse"
    }
  ],
  "bones": [
    {
      "x": 488,
      "y": 372,
      "r": 11
    },
    {
      "x": 782,
      "y": 338,
      "r": 11
    },
    {
      "x": 1076,
      "y": 304,
      "r": 11
    },
    {
      "x": 1098,
      "y": 252,
      "r": 11
    },
    {
      "x": 1302,
      "y": 406,
      "r": 11
    },
    {
      "x": 1596,
      "y": 372,
      "r": 11
    },
    {
      "x": 1788,
      "y": 338,
      "r": 11
    },
    {
      "x": 1912,
      "y": 286,
      "r": 11
    },
    {
      "x": 2116,
      "y": 304,
      "r": 11
    },
    {
      "x": 2308,
      "y": 406,
      "r": 11
    },
    {
      "x": 2602,
      "y": 372,
      "r": 11
    },
    {
      "x": 2726,
      "y": 320,
      "r": 11
    },
    {
      "x": 2828,
      "y": 338,
      "r": 11
    },
    {
      "x": 3122,
      "y": 304,
      "r": 11
    }
  ],
  "hearts": [
    {
      "x": 1820,
      "y": 420,
      "w": 24,
      "h": 24
    }
  ],
  "capes": [
    {
      "x": 1380,
      "y": 322,
      "w": 28,
      "h": 30
    }
  ],
  "sirens": [
    {
      "x": 2447.5,
      "y": 360,
      "w": 38,
      "h": 140,
      "countdownStart": null,
      "soundingUntil": 0,
      "disabled": false
    }
  ],
  "toys": [
    {
      "x": 2307.5,
      "y": 380,
      "w": 26,
      "h": 18,
      "taken": false
    }
  ],
  "lavaPools": [],
  "finishFlag": {
    "x": 4835,
    "y": 360,
    "w": 16,
    "h": 140
  },
  "boss": {
    "name": "Corgi Overlord",
    "x": 4535,
    "y": 392,
    "w": 88,
    "h": 48,
    "minX": 4395,
    "maxX": 4765,
    "dir": -1,
    "speed": 2.1,
    "maxHealth": 12
  }
};
