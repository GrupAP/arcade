const PALETTE = {
  g: "#b9ec4b",
  d: "#6f9e24",
  c: "#fff3cf",
  k: "#17110a",
  w: "#ffffff",
  p: "#ff6ec7",
  t: "#35c986",
  T: "#1c7d55",
  f: "#ffcb2e",
  s: "#e2d8c4",
  S: "#8f8372",
  b: "#1d3a8a",
  B: "#0f1f4d",
  r: "#ff4a2b",
  R: "#a3210f",
  a: "#a9927a",
  A: "#66543f",
  h: "#d1bda3",
  n: "#3a332c",
  N: "#201b17",
  l: "#4be37f",
  y: "#d8f6ff",
  Y: "#7cc9e0",
};

const DINO_TORSO = [
  "...........pppppp",
  "..........pgggggggg",
  ".........pggggggggggg",
  ".........pgggggwwkggg",
  "........pppggggwkkgggg",
  "........pppggggwkkggggg",
  "........pppggggggggggkg",
  ".........gggggggggggggg",
  ".........gggggggkkkkkk",
  "......p..gggggggggggg",
  ".....pp.gggggggggg",
  "......ppggggccccg",
  "p......pgggccccccg",
  "gg...ppggggcccccgggg",
  "ggg...pgggccccccg.gg",
  ".ggg.ppggggccccccg",
  "..ggggggggggccccccg",
  "...gggggggggcccccgg",
  "....dggggggggccccg",
  ".....ddgggggggggg",
];

const DINO_TORSO_HURT = [
  ...DINO_TORSO.slice(0, 3),
  ".........pgggggkgkggg",
  "........pppgggggkggggg",
  "........pppggggkgkggggg",
  ...DINO_TORSO.slice(6),
];

const LEGS_STANDING = [".......gggg..gggg", ".......ggg....ggg", ".......gg......gg", ".......ggg.....ggg"];
const LEGS_LEFT_DOWN = [".......gggg..dddd", ".......ggg....ddd", ".......gg.....dd", ".......ggg"];
const LEGS_RIGHT_DOWN = [".......dddd..gggg", ".......ddd....ggg", "........dd.....gg", "...............ggg"];

const DINO_LOW = [
  "..................pppppp",
  ".................pgggggggg",
  "......p...p...p.pggggggggggg",
  ".....pp..pp..pp.pggggggwwkggg",
  "p...gggggggggggpppggggwkkgggg",
  "gg.ggggggggggggpppggggwkkggggg",
  "gggggggggggggggpppggggggggggkg",
  ".ggggggggggggggggggggggkkkkkk",
  "..gggggccccccccggggggggggggg",
  "...dggggccccccccggggg",
  "....ddgggggggggggggg",
];
const LOW_LEFT_DOWN = [".....gggg.....dddd", ".....ggg.......ddd", ".....ggg"];
const LOW_RIGHT_DOWN = [".....dddd.....gggg", "......ddd......ggg", "...............ggg"];

const ROCK = [
  "......hhhhh",
  "....hhaaaaahh",
  "...haaaaaaaaah",
  "..haaaaaAaaaaaa.hh",
  ".haaaaaaaaaaaaahaaa",
  ".haaAaaaaaaaAaaaaaaA",
  "haaaaaaaaaaaaaaaaaaA",
  "aaaaaaaAAaaaaaaAaaAA",
  "aaAaaaaaaaaaaaaaaAAA",
  "AAAAAAAAAAAAAAAAAAAA",
];

const CACTUS = [
  "......ff",
  ".....tttt",
  ".....tttT",
  ".....ttTT...tt",
  ".tt..tttT..tttT",
  "tttT.tttT..tttT",
  "tttT.ttTT..ttTT",
  "ttTT.tttT..tttT",
  "tttT.tttT.ttttT",
  "ttttttttTttttT",
  ".ttttttTTtttT",
  "..tttttttT",
  ".....tttT",
  ".....ttTT",
  ".....tttT",
  ".....tttT",
  ".....ttTT",
  ".....tttT",
  ".....tttT",
  ".....tttT",
];

const CACTUS_PAIR = [
  "...................ff",
  "......ff..........tttt",
  ".....tttt.........tttT",
  ".....tttT.....tt..ttTT",
  ".....ttTT....tttT.tttT..tt",
  ".tt..tttT....tttT.tttT.tttT",
  "tttT.tttT....ttTT.ttTT.tttT",
  "tttT.ttTT..t.tttT.tttT.ttTT",
  "ttTT.tttT.tttttttttttT.tttT",
  "tttttttttttttT.tttttTtttttT",
  ".ttttttTTttTT....ttttttttT",
  "...ttttttTT.......tttT",
  ".....ttTT.........ttTT",
  ".....tttT.........tttT",
  ".....tttT.........tttT",
  ".....ttTT.........ttTT",
  ".....tttT.........tttT",
  ".....tttT.........tttT",
  ".....tttT.........tttT",
];

const LAPTOP = [
  "..ssssssssssssssssss",
  "..sBBBBBBBBBBBBBBBBs",
  "..sBrrBBrrBwwwwwwBBs",
  "..sBBrrrrBBBBBBBBBBs",
  "..sBBBrrBBBwwwwBBBBs",
  "..sBBrrrrBBBBBBBBBBs",
  "..sBrrBBrrBwwwwwBBBs",
  "..sBBBBBBBBBBBBBBBBs",
  "..sBwwwwBBwwwwwwwBBs",
  "..sBBBBBBBBBBBBBBBBs",
  "..ssssssssssssssssss",
  "...SSSSSSSSSSSSSSSS",
  ".ssSsSsSsSsSsSsSsSss",
  "ssssssssSSSSSSssssssss",
  "SSSSSSSSSSSSSSSSSSSSSS",
];

const serverRack = (firstLight, secondLight) => [
  "SSSSSSSSSSSSSSSS",
  "SnnnnnnnnnnnnnnS",
  ...[firstLight, secondLight, firstLight, secondLight].flatMap((light) => [
    "SNNNNNNNNNNNNNNS",
    `SN${light}NrNNSSSSSSNNS`,
    "SNNNNNNSSSSSSNNS",
    "SNNNNNNNNNNNNNNS",
    "SnnnnnnnnnnnnnnS",
  ]),
  "SNNrrrNNNNrrrNNS",
  "SNNNNNrrrrNNNNNS",
  "SNNNrrNNNNrrNNNS",
  "SSSSSSSSSSSSSSSS",
  ".nnn........nnn",
];

const BEETLE_SHELL = [
  "k.k...rrrrrr",
  ".k.k.rrrrkrrrr",
  "..nnnrkrrkrrkrR",
  ".nwnnrrrrkrrrrRR",
  ".nnnnrrkrkrkrrRR",
  "..nnnRRRRkRRRRRR",
];
const BEETLE_LEGS_WIDE = ["....S...S...S..S", "...S...S....S...S"];
const BEETLE_LEGS_TIGHT = ["....S...S...S..S", "....S....S...S.S"];

const BEETLE_ANTENNAE = { k: "p", n: "S" };
const recolor = (rows, changes, columns) =>
  rows.map((row) => [...row].map((pixel, column) => (column < columns ? (changes[pixel] ?? pixel) : pixel)).join(""));

const MOTH_UP = [
  "........yy...yyy",
  "........yyy.yyYy",
  ".........yyyyYy",
  "p..p......yyYYy",
  ".pp.nnn...yYYy",
  "..rrrrnnnrrrrr",
  ".rwkrrrrRrrRrrrR",
  ".rkkrrrrRrrRrrRR",
  "..rrrrRRRRRRRRR",
  "....S...S...S",
];
const MOTH_DOWN = [
  "",
  "",
  "",
  "p..p",
  ".pp.nnn",
  "..rrrrnnnrrrrr",
  ".rwkrrrrRrrRrrrR",
  ".rkkrrryyyyRrrRR",
  "..rrrRyyYYyyRRR",
  "....S.yyYYYyy",
  ".......yyYYYy",
  ".........yyyy",
];

function paintSprite(rows) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(...rows.map((row) => row.length));
  canvas.height = rows.length;
  const pen = canvas.getContext("2d");
  rows.forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (pixel === ".") return;
      pen.fillStyle = PALETTE[pixel];
      pen.fillRect(x, y, 1, 1);
    }),
  );
  return canvas;
}

const beetle = (legs) => paintSprite(recolor([...BEETLE_SHELL, ...legs], BEETLE_ANTENNAE, 5));

const SPRITES = {
  dinoStanding: [paintSprite([...DINO_TORSO, ...LEGS_STANDING])],
  dinoRunning: [LEGS_LEFT_DOWN, LEGS_RIGHT_DOWN].map((legs) => paintSprite([...DINO_TORSO, ...legs])),
  dinoDucking: [LOW_LEFT_DOWN, LOW_RIGHT_DOWN].map((legs) => paintSprite([...DINO_LOW, ...legs])),
  dinoHurt: [paintSprite([...DINO_TORSO_HURT, ...LEGS_STANDING])],
  rock: [paintSprite(ROCK)],
  cactus: [paintSprite(CACTUS)],
  cactusPair: [paintSprite(CACTUS_PAIR)],
  laptop: [paintSprite(LAPTOP)],
  server: [paintSprite(serverRack("l", "f")), paintSprite(serverRack("N", "l"))],
  beetle: [beetle(BEETLE_LEGS_WIDE), beetle(BEETLE_LEGS_TIGHT)],
  moth: [paintSprite(MOTH_UP), paintSprite(MOTH_DOWN)],
};
