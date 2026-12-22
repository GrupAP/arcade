const FONT = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "010", "010", "010"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"],
  ":": ["0", "1", "0", "1", "0"],
};

const HEADS = {
  devil: {
    palette: { h: "#f3d9a0", r: "#e0322e", d: "#8f1420", y: "#ffd23f", w: "#fff6df", k: "#1b0b1e" },
    rows: [
      "h.........h",
      "hh.......hh",
      ".hh.....hh.",
      "..hrrrrrh..",
      "..rrrrrrr..",
      ".rryyrryyr.",
      ".rrykrrykr.",
      ".rrrrddrrr.",
      ".drwkwkwrd.",
      "..drrrrrd..",
    ],
  },
  farmer: {
    palette: { s: "#ffe9b0", b: "#c98a2b", f: "#c5794b", k: "#1b0b1e", m: "#6a3523" },
    rows: [
      "...sssss...",
      "...sssss...",
      "...bbbbb...",
      "sssssssssss",
      "..fffffff..",
      "..fkffkff..",
      "..fffffff..",
      "..fmmmmff..",
      "...fffff...",
      "....fff....",
    ],
  },
};

const wave = (time, speed, size) => Math.round(Math.sin(time * speed) * size);

function pen(context) {
  const box = (x, y, width, height, color) => {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  };
  const sprite = ({ rows, palette }, x, y, flipped = false) => {
    rows.forEach((row, rowIndex) => {
      [...row].forEach((key, column) => {
        if (key === ".") return;
        const offset = flipped ? row.length - 1 - column : column;
        box(x + offset, y + rowIndex, 1, 1, palette[key]);
      });
    });
  };
  const text = (value, x, y, size, color) => {
    let cursor = x;
    for (const character of value) {
      const rows = FONT[character];
      rows.forEach((row, rowIndex) => {
        [...row].forEach((bit, column) => {
          if (bit === "1") box(cursor + column * size, y + rowIndex * size, size, size, color);
        });
      });
      cursor += (rows[0].length + 1) * size;
    }
  };
  const disc = (x, y, radius, color) => {
    for (let row = -radius; row <= radius; row += 1) {
      const half = Math.round(Math.sqrt(radius * radius - row * row));
      box(x - half, y + row, half * 2 + 1, 1, color);
    }
  };
  return { box, sprite, text, disc };
}

function fighter({ box, sprite }, { x, ground, head, shirt, trousers, skin, facing, strike, bounce, recoil }) {
  const flipped = facing < 0;
  const at = (offset, width) => (flipped ? x - offset - width : x + offset);
  const lean = recoil * -facing * 3;
  const top = ground - 42 + bounce;
  box(at(-9, 20), ground, 20, 2, "#0006");
  box(at(-7, 5), ground - 16, 5, 16, trousers);
  box(at(2, 5), ground - 16, 5, 16, trousers);
  box(at(-7, 7), ground - 2, 7, 2, "#160f24");
  box(at(2, 7), ground - 2, 7, 2, "#160f24");
  box(at(-7, 14) + lean, top + 12, 14, 16, shirt);
  box(at(-7, 14) + lean, top + 25, 14, 2, "#160f24");
  if (strike === "punch") {
    box(at(5, 17) + lean, top + 14, 17, 4, shirt);
    box(at(21, 6) + lean, top + 13, 6, 6, skin);
  } else if (strike === "kick") {
    box(at(4, 17), ground - 20, 17, 5, trousers);
    box(at(20, 5), ground - 22, 5, 8, "#160f24");
    box(at(5, 6) + lean, top + 15, 6, 4, shirt);
  } else {
    box(at(4, 7) + lean, top + 17, 7, 4, shirt);
    box(at(9, 5) + lean, top + 12, 5, 6, skin);
  }
  box(at(-9, 4) + lean, top + 13, 4, 9, shirt);
  sprite(HEADS[head], at(-5, 11) + lean, top + 2, flipped);
}

const scenes = {
  fight(tools, time) {
    const { box, text, disc } = tools;
    const beat = time % 5;
    const redPunch = beat > 1 && beat < 1.35;
    const creamKick = beat > 2.2 && beat < 2.6;
    const redFinish = beat > 3.6 && beat < 4.1;
    box(0, 0, 128, 96, "#2b1b5a");
    box(0, 24, 128, 14, "#7a2f6b");
    box(0, 38, 128, 12, "#d9544f");
    box(0, 50, 128, 8, "#ff9a4d");
    disc(64, 42, 13, "#ffe08a");
    for (let index = 0; index < 22; index += 1) {
      const height = Math.round(9 + 13 * Math.sin((index / 21) * Math.PI));
      box(index * 6 - 2, 66 - height, 6, height, "#3a1f55");
      if (index % 2) box(index * 6, 68 - height, 3, 3, index % 3 ? "#ff9a4d" : "#ffe08a");
    }
    box(108, 30, 6, 26, "#f4f1ff");
    box(108, 37, 6, 4, "#3f7fd6");
    box(108, 46, 6, 4, "#3f7fd6");
    box(109, 26, 4, 4, "#ffe08a");
    box(0, 66, 128, 30, "#4a2350");
    for (let index = 0; index < 9; index += 1) box(index * 16 - 4, 70, 1, 26, "#5d3062");
    box(0, 70, 128, 1, "#7d4478");
    fighter(tools, {
      x: 46 + (redPunch || redFinish ? 6 : 0), ground: 86, head: "devil", shirt: "#d8322e", trousers: "#6b1530", skin: "#e8a35a",
      facing: 1, strike: redPunch || redFinish ? "punch" : null, bounce: wave(time, 6, 1), recoil: creamKick ? 1 : 0,
    });
    fighter(tools, {
      x: 84 - (creamKick ? 6 : 0), ground: 86, head: "farmer", shirt: "#fff1cf", trousers: "#2f5fb5", skin: "#c5794b",
      facing: -1, strike: creamKick ? "kick" : null, bounce: wave(time + 0.5, 6, 1), recoil: redPunch || redFinish ? 1 : 0,
    });
    if (redPunch || redFinish || creamKick) {
      const x = creamKick ? 54 : 76;
      const y = creamKick ? 67 : 60;
      box(x - 6, y, 13, 1, "#fff");
      box(x, y - 6, 1, 13, "#fff");
      box(x - 2, y - 2, 5, 5, "#ffe45c");
    }
    const redHealth = beat > 2.2 ? 32 : 44;
    const creamHealth = beat > 3.6 ? 8 : beat > 1 ? 28 : 44;
    box(4, 5, 48, 8, "#160f24");
    box(6, 7, 44, 4, "#7a1f2b");
    box(50 - redHealth, 7, redHealth, 4, "#ffe45c");
    box(76, 5, 48, 8, "#160f24");
    box(78, 7, 44, 4, "#7a1f2b");
    box(78, 7, creamHealth, 4, "#ffe45c");
    box(54, 3, 20, 14, "#160f24");
    text(String(60 - (Math.floor(time) % 60)).padStart(2, "0"), 57, 5, 2, "#fff");
  },

  bomb({ box, text, disc }, time) {
    const remaining = 47 - (Math.floor(time) % 40);
    const cut = time % 8 > 4;
    const alarm = time % 1 < 0.5;
    box(0, 0, 128, 96, "#173239");
    for (let index = 0; index < 8; index += 1) box(0, index * 12, 128, 1, "#1f424a");
    box(10, 12, 108, 74, "#0b1a1e");
    box(8, 9, 108, 74, "#d98a3d");
    box(11, 12, 102, 68, "#8a4f22");
    box(14, 15, 96, 62, "#2b3b43");
    for (const [x, y] of [[10, 11], [112, 11], [10, 79], [112, 79]]) box(x, y, 2, 2, "#ffd9a0");
    box(17, 18, 56, 20, "#0b0f11");
    text(`00:${String(remaining).padStart(2, "0")}`, 20, 21, 3, "#ff4b3e");
    box(75, 18, 31, 20, "#1a262c");
    disc(84, 28, 5, alarm ? "#ff4b3e" : "#5b1b1b");
    disc(98, 28, 5, cut ? "#4fe08a" : "#1d4a35");
    box(18, 42, 40, 32, "#1a262c");
    ["#e04a4a", "#4f8fe8", "#ffd23f", "#f4f1ff"].forEach((color, index) => {
      const y = 46 + index * 7;
      box(20, y - 1, 3, 4, "#8fa1a9");
      box(53, y - 1, 3, 4, "#8fa1a9");
      if (index === 1 && cut) {
        box(23, y, 10, 2, color);
        box(33, y + 1, 2, 3, color);
        box(43, y, 10, 2, color);
        box(41, y + 1, 2, 3, color);
      } else {
        box(23, y, 30, 2, color);
      }
    });
    box(62, 42, 44, 32, "#0b0f11");
    const lines = [
      [[0, 8, "#ff7fb2"], [10, 14, "#f4f1ff"]],
      [[4, 6, "#ff7fb2"], [12, 10, "#6fe3ff"], [24, 8, "#ffd23f"]],
      [[8, 12, "#6fe3ff"], [22, 6, "#f4f1ff"]],
      [[4, 14, "#4fe08a"]],
      [[0, 10, "#ff7fb2"], [12, 6, "#ffd23f"]],
    ];
    const typed = Math.floor(time * 2) % 8;
    lines.forEach((segments, row) => {
      if (row > typed) return;
      for (const [offset, width, color] of segments) box(65 + offset, 45 + row * 5, width, 2, color);
    });
    if (alarm) box(65, 70, 3, 2, "#f4f1ff");
  },

  shadow({ box, disc }, time) {
    const middle = 50;
    const walk = (time * 16) % 150;
    const lightX = walk - 10;
    const shadowX = ((time * 16 + 128) % 150) - 10;
    const jump = (x) => (x > 44 && x < 76 ? Math.sin(((x - 44) / 32) * Math.PI) * 18 : 0);
    box(0, 0, 128, middle, "#2a2052");
    box(0, middle, 128, 46, "#0b0718");
    for (let index = 0; index < 4; index += 1) {
      const x = 12 + index * 32;
      disc(x + 4, 14, 5, "#7b62d9");
      box(x - 1, 14, 11, 20, "#7b62d9");
      box(x + 4, 9, 1, 25, "#2a2052");
      box(x - 1, 22, 11, 1, "#2a2052");
      disc(x + 4, 86, 5, "#1d1440");
      box(x - 1, 66, 11, 20, "#1d1440");
    }
    box(0, middle - 3, 54, 6, "#c9b8ff");
    box(68, middle - 3, 60, 6, "#c9b8ff");
    box(0, middle, 54, 3, "#4b3b8f");
    box(68, middle, 60, 3, "#4b3b8f");
    const gateOpen = shadowX > 84 && shadowX < 118;
    const gateHeight = gateOpen ? 4 : 20;
    box(104, middle - 3 - gateHeight, 5, gateHeight, "#ffcf5a");
    box(94, middle + 3, 10, gateOpen ? 1 : 3, "#ffcf5a");
    const lightY = middle - 3 - jump(lightX);
    glow(disc, lightX + 3, lightY - 8);
    box(lightX, lightY - 9, 6, 7, "#ffe08a");
    box(lightX - 1, lightY - 16, 8, 8, "#fff6df");
    box(lightX + 4, lightY - 13, 1, 2, "#2a2052");
    box(lightX + (Math.floor(time * 6) % 2 ? 0 : 1), lightY - 2, 2, 2, "#c98a2b");
    box(lightX + (Math.floor(time * 6) % 2 ? 4 : 3), lightY - 2, 2, 2, "#c98a2b");
    const shadowY = middle + 3 + jump(shadowX);
    box(shadowX, shadowY + 2, 6, 7, "#6d4fe0");
    box(shadowX - 1, shadowY + 8, 8, 8, "#8f72ff");
    box(shadowX + 4, shadowY + 11, 1, 2, "#fff");
    box(shadowX + (Math.floor(time * 6) % 2 ? 0 : 1), shadowY, 2, 2, "#6d4fe0");
    box(shadowX + (Math.floor(time * 6) % 2 ? 4 : 3), shadowY, 2, 2, "#6d4fe0");
  },

  campus({ box, disc }, time) {
    box(0, 0, 128, 96, "#3f9b56");
    for (let index = 0; index < 40; index += 1) box((index * 37) % 128, (index * 23) % 96, 2, 1, "#54b56a");
    box(0, 46, 128, 18, "#e2c48d");
    box(54, 20, 18, 76, "#e2c48d");
    box(0, 46, 54, 1, "#b8935a");
    box(72, 46, 56, 1, "#b8935a");
    const building = (x, y, width, wall, roof) => {
      box(x + 2, y + 28, width, 3, "#2c7540");
      box(x, y, width, 10, roof);
      box(x, y + 10, width, 18, wall);
      for (let offset = 4; offset < width - 6; offset += 9) box(x + offset, y + 14, 5, 5, "#7fd8ff");
      box(x + width / 2 - 3, y + 20, 7, 8, "#4a2b1c");
    };
    building(6, 12, 40, "#f6efdc", "#d9534a");
    building(80, 12, 42, "#ffffff", "#2f5fb5");
    const palm = (x, y) => {
      box(x, y, 3, 14, "#8a5a33");
      box(x - 7, y - 2, 17, 3, "#1f6b38");
      box(x - 4, y - 5, 11, 3, "#2f8a4a");
      box(x - 8, y + 1, 3, 3, "#1f6b38");
      box(x + 8, y + 1, 3, 3, "#1f6b38");
    };
    palm(14, 74);
    palm(112, 72);
    disc(92, 82, 9, "#8fd9ff");
    disc(92, 82, 6, "#4fb4ec");
    box(91, 74 + wave(time, 5, 1), 3, 7, "#fff");
    const student = (x, y, shirt, hair, phase) => {
      const step = Math.floor(time * 5 + phase) % 2;
      box(x - 1, y + 13, 9, 2, "#0003");
      box(x + 1, y + 10, 2, 3 + step, "#26305c");
      box(x + 4, y + 10, 2, 4 - step, "#26305c");
      box(x, y + 5, 7, 6, shirt);
      box(x, y, 7, 6, "#e0a070");
      box(x, y - 1, 7, 3, hair);
      box(x + 1, y + 3, 1, 1, "#26161a");
      box(x + 5, y + 3, 1, 1, "#26161a");
    };
    const bubble = (x, y, color) => {
      box(x, y, 15, 9, "#fff");
      box(x + 3, y + 9, 3, 2, "#fff");
      for (let dot = 0; dot <= Math.floor(time * 3) % 3; dot += 1) box(x + 3 + dot * 4, y + 4, 2, 2, color);
    };
    const strollX = 22 + wave(time, 0.6, 16);
    student(strollX, 47, "#ff5a4e", "#2b1b14", 0);
    student(58, 28 + wave(time, 0.5, 6), "#ffe45c", "#5a2f1a", 0.4);
    student(82, 48, "#a98bff", "#1b1420", 0.8);
    student(100 + wave(time, 0.8, 5), 47, "#3dd9ff", "#7a3a1c", 0.2);
    if (time % 4 < 2.4) bubble(80, 34, "#a98bff");
    else bubble(strollX - 2, 33, "#ff5a4e");
  },

  bootcamp({ box, disc }, time) {
    box(0, 0, 128, 96, "#05061a");
    const lane = 42;
    const dotsEaten = (time * 14) % 60;
    for (let row = 0; row < 5; row += 1) {
      const y = 8 + row * 18;
      box(3, y, 36, 2, "#7a5cff");
      if (row === 4) continue;
      for (let dot = 0; dot < 6; dot += 1) {
        if (row === 1 && dot * 6 + 6 < dotsEaten) continue;
        box(5 + dot * 6, y + 9, 2, 2, "#ffe9c4");
      }
    }
    const eaterX = Math.min(dotsEaten, 38) - 4;
    disc(eaterX, 36, 5, "#ffe45c");
    if (Math.floor(time * 6) % 2) box(eaterX + 1, 35, 6, 3, "#05061a");
    const ghostX = 20 + wave(time, 1.4, 12);
    box(ghostX - 4, 67, 9, 9, "#ff7fb2");
    box(ghostX - 3, 65, 7, 2, "#ff7fb2");
    box(ghostX - 2, 69, 2, 2, "#fff");
    box(ghostX + 2, 69, 2, 2, "#fff");
    box(41, 0, 3, 96, "#1c2069");
    box(84, 0, 3, 96, "#1c2069");
    const space = lane + 2;
    for (let star = 0; star < 14; star += 1) box(space + ((star * 17) % 40), (star * 29 + time * 18) % 96, 1, 1, "#8f94d6");
    const drift = wave(time, 1.2, 4);
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const x = space + 7 + column * 11 + drift;
        const y = 12 + row * 11;
        if (row === 2 && column === 1 && time % 3 > 1.6) continue;
        box(x, y, 6, 4, ["#ff5a4e", "#3dd9ff", "#4fe08a"][row]);
        box(x - 1, y + (Math.floor(time * 4) % 2 ? 0 : 3), 1, 3, "#f4f1ff");
        box(x + 6, y + (Math.floor(time * 4) % 2 ? 0 : 3), 1, 3, "#f4f1ff");
      }
    }
    const shipX = space + 20 + drift;
    box(shipX - 1, 77, 3, 4, "#f4f1ff");
    box(shipX - 4, 81, 9, 4, "#3dd9ff");
    box(shipX - 1, 85, 3, 2, "#ff9a4d");
    box(shipX, 74 - ((time * 60) % 40), 1, 5, "#ffe45c");
    const tower = 87;
    const floors = [26, 48, 70, 90];
    floors.forEach((y, index) => {
      box(tower + 1, y, 39, 3, "#e0453f");
      for (let rivet = 0; rivet < 6; rivet += 1) box(tower + 4 + rivet * 6, y + 1, 2, 1, "#ff9a8a");
      if (index === 0) return;
      const ladder = index % 2 ? tower + 32 : tower + 6;
      box(ladder, floors[index - 1] + 3, 1, y - floors[index - 1] - 3, "#4fe08a");
      box(ladder + 4, floors[index - 1] + 3, 1, y - floors[index - 1] - 3, "#4fe08a");
      for (let rung = floors[index - 1] + 5; rung < y; rung += 4) box(ladder, rung, 5, 1, "#4fe08a");
    });
    const chest = Math.floor(time * 3) % 2;
    box(tower + 4, 12, 14, 14, "#9a5a2c");
    box(tower + 7, 7, 8, 7, "#9a5a2c");
    box(tower + 8, 10, 6, 3, "#f0c08a");
    box(tower + 9, 9, 1, 1, "#fff");
    box(tower + 12, 9, 1, 1, "#fff");
    box(tower + 2, chest ? 12 : 16, 3, 8, "#7a4320");
    box(tower + 17, chest ? 16 : 12, 3, 8, "#7a4320");
    const roll = (time * 26) % 114;
    const floorIndex = Math.min(2, Math.floor(roll / 38));
    const along = roll % 38;
    const barrelX = tower + (floorIndex % 2 ? along : 38 - along);
    disc(barrelX, floors[floorIndex + 1] - 4, 3, "#ffb43d");
    box(barrelX - 1, floors[floorIndex + 1] - 5, 2, 2, "#8a4f22");
    const climberX = tower + 14 + wave(time, 1.1, 8);
    box(climberX, 82, 5, 5, "#3f7fd6");
    box(climberX, 77, 5, 5, "#f0c08a");
    box(climberX, 76, 5, 2, "#ff5a4e");
    box(climberX, 87, 2, 3, "#26305c");
    box(climberX + 3, 87, 2, 3, "#26305c");
  },
};

function glow(disc, x, y) {
  disc(x, y, 17, "#ffcf5a22");
  disc(x, y, 12, "#ffcf5a33");
}

const FRAME_MS = 1000 / 15;
const STILL_TIME = 2.35;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const visible = new Set();
const screens = [...document.querySelectorAll("canvas[data-scene]")].map((canvas) => ({
  canvas,
  tools: pen(canvas.getContext("2d")),
  draw: scenes[canvas.dataset.scene],
}));
let running = false;
let lastFrame = 0;

function tick(now) {
  if (reducedMotion.matches || visible.size === 0) {
    running = false;
    return;
  }
  if (now - lastFrame >= FRAME_MS) {
    lastFrame = now;
    for (const screen of visible) screen.draw(screen.tools, now / 1000);
  }
  requestAnimationFrame(tick);
}

function start() {
  if (running) return;
  running = true;
  requestAnimationFrame(tick);
}

for (const screen of screens) screen.draw(screen.tools, STILL_TIME);

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const screen = screens.find(({ canvas }) => canvas === target);
    if (isIntersecting) visible.add(screen);
    else visible.delete(screen);
  }
  start();
});
for (const { canvas } of screens) observer.observe(canvas);
reducedMotion.addEventListener("change", start);
