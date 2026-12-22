const stage = document.querySelector("[data-stage]");
const canvas = stage.querySelector("canvas");
const pen = canvas.getContext("2d");
const scoreDisplay = document.querySelector("[data-score]");
const bestDisplay = document.querySelector("[data-best]");
const panel = document.querySelector("[data-panel]");
const panelTitle = panel.querySelector("[data-panel-title]");
const panelText = panel.querySelector("[data-panel-text]");
const panelAction = panel.querySelector("[data-panel-action]");
const pads = document.querySelector("[data-pads]");
const soundButton = document.querySelector("[data-sound]");
const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
const touchScreen = matchMedia("(pointer: coarse)");

const STEP = 1 / 120;
const GROUND_DEPTH = 24;
const PADS_CLEARANCE = 3;
const MIN_VIEW_WIDTH = 228;
const MIN_VIEW_HEIGHT = 150;
const DINO_X = 24;
const DINO_HEIGHT = 24;
const START_SPEED = 135;
const TOP_SPEED = 285;
const ACCELERATION = 2.6;
const GRAVITY = 1333;
const JUMP_VELOCITY = 400;
const SHORT_JUMP_VELOCITY = 210;
const DIVE_FACTOR = 3.2;
const AIR_TIME = (2 * JUMP_VELOCITY) / GRAVITY;
const REACTION_TIME = 0.36;
const JUMP_BUFFER = 0.12;
const PIXELS_PER_POINT = 10;
const MILESTONE = 100;
const POINTS_PER_SCENE = 400;
const SCENE_FADE = 2.5;
const RESTART_DELAY = 0.45;
const SWIPE_DISTANCE = 22;
const SCENERY_WIDTH = 480;
const BEST_KEY = "grupap-dino-best";
const SOUND_KEY = "grupap-dino-sound";

const DINO_BOXES = {
  upright: [
    { x: 10, y: 1, width: 11, height: 9 },
    { x: 6, y: 10, width: 11, height: 13 },
  ],
  low: [{ x: 5, y: 3, width: 22, height: 10 }],
};

const OBSTACLES = [
  { sprite: "rock", from: 0, box: [3, 2, 14, 8], crash: "Tropezaste con una piedra" },
  { sprite: "cactus", from: 0, box: [2, 2, 12, 18], crash: "Abrazaste un cactus" },
  { sprite: "laptop", from: 40, box: [2, 1, 18, 14], crash: "Pisaste la laptop del proyecto" },
  { sprite: "beetle", from: 90, box: [2, 1, 13, 7], drift: 22, crash: "Te tumbó un bug" },
  { sprite: "cactusPair", from: 140, box: [2, 2, 23, 17], crash: "Abrazaste dos cactus" },
  { sprite: "moth", from: 180, box: [2, 4, 12, 5], drift: 14, altitudes: [2, 17, 17, 38], crash: "Un bug volador te bajó" },
  { sprite: "server", from: 240, box: [1, 1, 14, 27], crash: "Chocaste con un servidor caído" },
];

const SCENES = [
  { sky: ["#0b0a09", "#160f0c", "#25150e", "#3a1d10"], far: "#1d1511", near: "#120d0b", light: "#ffcb2e", orb: "#fff3cf", stars: 1 },
  { sky: ["#1b0f14", "#47191b", "#87301f", "#c65a26"], far: "#341619", near: "#1e0e10", light: "#ffd98a", orb: "#ffcb2e", stars: 0.25 },
  { sky: ["#06100f", "#0a1f1e", "#103432", "#184b45"], far: "#0b2321", near: "#071514", light: "#7cf0c0", orb: "#d8f6ff", stars: 0.8 },
];

const memory = {
  read(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      return;
    }
  },
};

const seededRandom = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const makeCanvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const padScore = (points) => String(points).padStart(5, "0");

const view = { width: 0, height: 0, ground: 0, backdrops: [] };

function paintSky(brush, scene, width, height) {
  const band = Math.ceil(height / scene.sky.length);
  scene.sky.forEach((color, index) => {
    brush.fillStyle = color;
    brush.fillRect(0, index * band, width, band);
    if (index === 0) return;
    for (let row = 1; row <= 6; row += 1) {
      const spacing = row <= 2 ? 2 : row <= 4 ? 4 : 8;
      for (let x = (row % 2) * (spacing / 2); x < width; x += spacing) brush.fillRect(x, index * band - row, 1, 1);
    }
  });
  const random = seededRandom(77);
  brush.fillStyle = scene.orb;
  brush.globalAlpha = scene.stars;
  for (let star = 0; star < (width * height) / 1100; star += 1) {
    const size = random() > 0.88 ? 2 : 1;
    brush.fillRect(Math.floor(random() * width), Math.floor(random() * height * 0.62), size, size);
  }
  brush.globalAlpha = 1;
  const orbX = Math.floor(width * 0.9);
  const orbY = Math.floor(height * 0.3);
  const radius = 13;
  for (let y = -radius; y <= radius; y += 1) {
    const reach = Math.floor(Math.sqrt(radius * radius - y * y));
    brush.fillRect(orbX - reach, orbY + y, reach * 2, 1);
  }
  brush.fillStyle = scene.sky[1];
  brush.fillRect(orbX - 6, orbY - 5, 4, 3);
  brush.fillRect(orbX + 3, orbY + 2, 5, 4);
  brush.fillRect(orbX - 3, orbY + 7, 3, 2);
}

function paintFerrisWheel(brush, scene, centerX, centerY) {
  const radius = 21;
  brush.fillStyle = scene.far;
  for (let angle = 0; angle < Math.PI * 2; angle += 0.02) {
    brush.fillRect(Math.round(centerX + Math.cos(angle) * radius), Math.round(centerY + Math.sin(angle) * radius), 2, 2);
  }
  for (let spoke = 0; spoke < 12; spoke += 1) {
    const angle = (spoke * Math.PI) / 6;
    for (let reach = 0; reach < radius; reach += 1) {
      brush.fillRect(Math.round(centerX + Math.cos(angle) * reach), Math.round(centerY + Math.sin(angle) * reach), 1, 1);
    }
  }
  for (let drop = 0; drop < 32; drop += 1) {
    brush.fillRect(Math.round(centerX - drop * 0.4), centerY + drop, 2, 1);
    brush.fillRect(Math.round(centerX + drop * 0.4), centerY + drop, 2, 1);
  }
  brush.fillStyle = scene.light;
  for (let cabin = 0; cabin < 12; cabin += 1) {
    const angle = (cabin * Math.PI) / 6;
    brush.fillRect(Math.round(centerX + Math.cos(angle) * radius), Math.round(centerY + Math.sin(angle) * radius), 2, 2);
  }
}

function paintSkyline(scene) {
  const layer = makeCanvas(SCENERY_WIDTH, 64);
  const brush = layer.getContext("2d");
  const random = seededRandom(2031);
  for (let x = 0; x < SCENERY_WIDTH - 8; ) {
    const width = 12 + Math.floor(random() * 16);
    const height = 12 + Math.floor(random() * 26);
    const top = 64 - height;
    brush.fillStyle = scene.far;
    brush.fillRect(x, top, width, height);
    if (random() > 0.6) brush.fillRect(x + Math.floor(width / 2), top - 6, 1, 6);
    brush.fillStyle = scene.light;
    brush.globalAlpha = 0.55;
    for (let row = top + 3; row < 60; row += 4) {
      for (let column = x + 2; column < x + width - 2; column += 3) if (random() > 0.72) brush.fillRect(column, row, 1, 2);
    }
    brush.globalAlpha = 1;
    x += width + (random() > 0.75 ? 6 : 0);
  }
  paintFerrisWheel(brush, scene, 330, 26);
  return layer;
}

function paintHills(scene) {
  const layer = makeCanvas(SCENERY_WIDTH, 30);
  const brush = layer.getContext("2d");
  brush.fillStyle = scene.near;
  const turn = (Math.PI * 2) / SCENERY_WIDTH;
  for (let x = 0; x < SCENERY_WIDTH; x += 1) {
    const height = Math.round(14 + Math.sin(x * turn * 3) * 7 + Math.sin(x * turn * 7 + 1) * 4);
    brush.fillRect(x, 30 - height, 1, height);
  }
  return layer;
}

function buildBackdrop(scene) {
  const sky = makeCanvas(view.width, view.height);
  paintSky(sky.getContext("2d"), scene, view.width, view.ground);
  return { sky, skyline: paintSkyline(scene), hills: paintHills(scene), soil: scene.near };
}

function heightCoveredByPads() {
  const area = pads.getBoundingClientRect();
  return area.height === 0 ? 0 : Math.max(0, stage.getBoundingClientRect().bottom - area.top);
}

function fitStage() {
  const density = window.devicePixelRatio || 1;
  const deviceWidth = stage.clientWidth * density;
  const deviceHeight = stage.clientHeight * density;
  const scale = Math.max(1, Math.floor(Math.min(deviceWidth / MIN_VIEW_WIDTH, deviceHeight / MIN_VIEW_HEIGHT)));
  view.width = Math.ceil(deviceWidth / scale);
  view.height = Math.ceil(deviceHeight / scale);
  const covered = Math.ceil((heightCoveredByPads() * density) / scale);
  view.ground = view.height - Math.max(GROUND_DEPTH, covered + PADS_CLEARANCE);
  canvas.width = view.width;
  canvas.height = view.height;
  canvas.style.width = `${(view.width * scale) / density}px`;
  canvas.style.height = `${(view.height * scale) / density}px`;
  view.backdrops = SCENES.map(buildBackdrop);
  draw();
}

const freshRun = () => ({
  speed: START_SPEED,
  distance: 0,
  clock: 0,
  altitude: 0,
  velocity: 0,
  buffered: 0,
  obstacles: [],
  upcoming: OBSTACLES[1],
  gap: 120,
  recent: [],
  scene: 0,
  previousScene: 0,
  sceneAge: SCENE_FADE,
  crashedInto: null,
});

const game = {
  state: "ready",
  best: Number(memory.read(BEST_KEY)) || 0,
  restartAt: 0,
  run: freshRun(),
};

const input = { jumping: false, duckSources: new Set() };
const isDucking = () => input.duckSources.size > 0;
const pointsOf = (run) => Math.floor(run.distance / PIXELS_PER_POINT);

const sound = {
  enabled: memory.read(SOUND_KEY) === "on",
  audio: null,
  wake() {
    if (!this.enabled) return;
    this.audio ??= new AudioContext();
    if (this.audio.state === "suspended") this.audio.resume();
  },
  tone(from, to, length, { shape = "square", volume = 0.05, delay = 0 } = {}) {
    if (!this.enabled || !this.audio) return;
    const start = this.audio.currentTime + delay;
    const gain = this.audio.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    gain.connect(this.audio.destination);
    const oscillator = this.audio.createOscillator();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    oscillator.connect(gain);
    oscillator.start(start);
    oscillator.stop(start + length);
  },
  jump() {
    this.tone(330, 720, 0.13);
  },
  milestone() {
    this.tone(784, 784, 0.09);
    this.tone(1175, 1175, 0.18, { delay: 0.09 });
  },
  crash() {
    this.tone(220, 45, 0.4, { shape: "sawtooth", volume: 0.09 });
  },
};

function showSoundState() {
  soundButton.setAttribute("aria-pressed", String(sound.enabled));
  soundButton.querySelector("[data-sound-state]").textContent = sound.enabled ? "sí" : "no";
}

function openPanel(title, text, action) {
  panelTitle.textContent = title;
  panelText.textContent = text;
  panelAction.textContent = `${touchScreen.matches ? "Toca" : "Espacio o clic"} para ${action}`;
  panel.hidden = false;
}

function showScore() {
  const points = pointsOf(game.run);
  scoreDisplay.textContent = padScore(points);
  bestDisplay.textContent = padScore(Math.max(game.best, points));
}

function setState(state) {
  game.state = state;
  stage.dataset.state = state;
}

function startRun() {
  game.run = freshRun();
  panel.hidden = true;
  stage.classList.remove("is-crashed");
  setState("running");
}

function pauseRun() {
  if (game.state !== "running") return;
  input.jumping = false;
  input.duckSources.clear();
  setState("paused");
  openPanel("Pausa", "El dino está tomando aire.", "seguir");
}

function resumeRun() {
  panel.hidden = true;
  setState("running");
}

function endRun(obstacle) {
  const { run } = game;
  const points = pointsOf(run);
  const isRecord = points > game.best;
  run.crashedInto = obstacle;
  if (isRecord) {
    game.best = points;
    memory.write(BEST_KEY, String(points));
  }
  game.restartAt = performance.now() + RESTART_DELAY * 1000;
  sound.crash();
  if (!calmMotion.matches) stage.classList.add("is-crashed");
  setState("over");
  openPanel(obstacle.kind.crash, isRecord ? `¡Nuevo récord! ${points} puntos` : `${points} puntos. Tu récord es ${game.best}`, "volver a correr");
}

function pressJump() {
  sound.wake();
  if (game.state === "ready") return startRun();
  if (game.state === "paused") return resumeRun();
  if (game.state === "over") return performance.now() >= game.restartAt ? startRun() : undefined;
  input.jumping = true;
  game.run.buffered = JUMP_BUFFER;
}

function releaseJump() {
  input.jumping = false;
}

function pressDuck(source) {
  if (game.state === "running") input.duckSources.add(source);
}

function releaseDuck(source) {
  input.duckSources.delete(source);
}

function moveDino(run) {
  run.buffered = Math.max(0, run.buffered - STEP);
  const grounded = run.altitude === 0 && run.velocity === 0;
  if (grounded && run.buffered > 0 && !isDucking()) {
    run.velocity = JUMP_VELOCITY;
    run.buffered = 0;
    sound.jump();
  } else if (grounded) {
    return;
  }
  if (!input.jumping && run.velocity > SHORT_JUMP_VELOCITY) run.velocity = SHORT_JUMP_VELOCITY;
  if (isDucking()) run.velocity = Math.min(run.velocity, 0);
  run.velocity -= GRAVITY * (isDucking() ? DIVE_FACTOR : 1) * STEP;
  run.altitude += run.velocity * STEP;
  if (run.altitude <= 0) {
    run.altitude = 0;
    run.velocity = 0;
  }
}

function chooseKind(run) {
  const points = pointsOf(run);
  const [last, beforeLast] = run.recent;
  return pick(OBSTACLES.filter((kind) => kind.from <= points && !(kind === last && kind === beforeLast)));
}

function spawnObstacle(run) {
  const kind = run.upcoming;
  const sprite = SPRITES[kind.sprite][0];
  run.obstacles.push({ kind, x: view.width + 4, altitude: kind.altitudes ? pick(kind.altitudes) : 0 });
  run.recent = [kind, ...run.recent].slice(0, 2);
  run.upcoming = chooseKind(run);
  const catchUp = ((run.upcoming.drift ?? 0) * view.width) / run.speed;
  const breathing = run.speed * (AIR_TIME + REACTION_TIME);
  run.gap = sprite.width + breathing + catchUp + Math.random() * run.speed * 0.9;
}

function moveObstacles(run) {
  const travelled = run.speed * STEP;
  for (const obstacle of run.obstacles) obstacle.x -= travelled + (obstacle.kind.drift ?? 0) * STEP;
  run.obstacles = run.obstacles.filter((obstacle) => obstacle.x > -40);
  run.gap -= travelled;
  if (run.gap <= 0) spawnObstacle(run);
}

const isLow = (run) => isDucking() && run.altitude === 0;

function dinoBoxes(run) {
  const boxes = isLow(run) ? DINO_BOXES.low : DINO_BOXES.upright;
  const height = isLow(run) ? SPRITES.dinoDucking[0].height : DINO_HEIGHT;
  const top = view.ground - height - run.altitude;
  return boxes.map((box) => ({ ...box, x: DINO_X + box.x, y: top + box.y }));
}

function obstacleBox({ kind, x, altitude }) {
  const [left, top, width, height] = kind.box;
  return { x: x + left, y: view.ground - altitude - SPRITES[kind.sprite][0].height + top, width, height };
}

const overlaps = (one, other) =>
  one.x < other.x + other.width && other.x < one.x + one.width && one.y < other.y + other.height && other.y < one.y + one.height;

function changeScene(run) {
  run.sceneAge += STEP;
  const scene = Math.floor(pointsOf(run) / POINTS_PER_SCENE) % SCENES.length;
  if (scene === run.scene) return;
  run.previousScene = run.scene;
  run.scene = scene;
  run.sceneAge = 0;
}

function celebrate(before, after) {
  if (Math.floor(before / MILESTONE) === Math.floor(after / MILESTONE)) return;
  sound.milestone();
  scoreDisplay.classList.remove("is-milestone");
  void scoreDisplay.offsetWidth;
  scoreDisplay.classList.add("is-milestone");
}

function advance() {
  const { run } = game;
  const before = pointsOf(run);
  run.clock += STEP;
  run.speed = Math.min(TOP_SPEED, run.speed + ACCELERATION * STEP);
  run.distance += run.speed * STEP;
  moveDino(run);
  moveObstacles(run);
  changeScene(run);
  celebrate(before, pointsOf(run));
  const boxes = dinoBoxes(run);
  const hit = run.obstacles.find((obstacle) => boxes.some((box) => overlaps(box, obstacleBox(obstacle))));
  if (hit) endRun(hit);
}

function drawTiled(layer, offset, bottom) {
  const start = -(Math.floor(offset) % layer.width);
  for (let x = start; x < view.width; x += layer.width) pen.drawImage(layer, x, bottom - layer.height);
}

function drawBackdrop(backdrop, distance) {
  pen.drawImage(backdrop.sky, 0, 0);
  drawTiled(backdrop.skyline, distance * 0.08, view.ground);
  drawTiled(backdrop.hills, distance * 0.25, view.ground);
  pen.fillStyle = backdrop.soil;
  pen.fillRect(0, view.ground, view.width, view.height - view.ground);
}

function drawGround(distance) {
  pen.fillStyle = "#ff6ec7";
  pen.fillRect(0, view.ground, view.width, 1);
  pen.fillStyle = "#8d2f69";
  pen.fillRect(0, view.ground + 1, view.width, 1);
  const first = Math.floor(distance / 14);
  for (let mark = first; mark * 14 < distance + view.width; mark += 1) {
    const noise = (mark * 7919) % 97;
    pen.fillStyle = noise % 3 === 0 ? "#ff6ec7" : "#6b2751";
    pen.fillRect(Math.floor(mark * 14 - distance), view.ground + 5 + (noise % 15), 2 + (noise % 7), 1);
  }
}

function drawObstacle(obstacle, clock) {
  const frames = SPRITES[obstacle.kind.sprite];
  const frame = frames[Math.floor(clock * 7) % frames.length];
  const bottom = view.ground - obstacle.altitude;
  pen.drawImage(frame, Math.floor(obstacle.x), bottom - frames[0].height);
}

function dinoFrame(run) {
  if (game.state === "over") return SPRITES.dinoHurt[0];
  if (isLow(run)) return SPRITES.dinoDucking[Math.floor(run.clock * 12) % 2];
  if (game.state === "ready" || run.altitude > 0) return SPRITES.dinoStanding[0];
  return SPRITES.dinoRunning[Math.floor(run.clock * 12) % 2];
}

function draw() {
  const { run } = game;
  drawBackdrop(view.backdrops[run.previousScene], run.distance);
  pen.globalAlpha = Math.min(1, run.sceneAge / SCENE_FADE);
  drawBackdrop(view.backdrops[run.scene], run.distance);
  pen.globalAlpha = 1;
  drawGround(run.distance);
  for (const obstacle of run.obstacles) drawObstacle(obstacle, run.clock);
  const frame = dinoFrame(run);
  pen.drawImage(frame, DINO_X, Math.round(view.ground - frame.height - run.altitude) + 1);
}

let lastTime = 0;
let pending = 0;
function tick(time) {
  const elapsed = Math.min(0.05, (time - lastTime) / 1000);
  lastTime = time;
  if (game.state === "running") {
    pending += elapsed;
    while (pending >= STEP && game.state === "running") {
      advance();
      pending -= STEP;
    }
    showScore();
    draw();
  }
  requestAnimationFrame(tick);
}

const JUMP_KEYS = new Set(["Space", "ArrowUp", "KeyW"]);
const DUCK_KEYS = new Set(["ArrowDown", "KeyS"]);

function setUpKeyboard() {
  addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const onControl = event.target instanceof Element && event.target.closest("a, button");
    if (onControl && (event.code === "Space" || event.code === "Enter")) return;
    if (JUMP_KEYS.has(event.code) || (event.code === "Enter" && game.state !== "running")) {
      event.preventDefault();
      if (!event.repeat) pressJump();
    } else if (DUCK_KEYS.has(event.code)) {
      event.preventDefault();
      pressDuck("keyboard");
    } else if (event.code === "KeyP" || event.code === "Escape") {
      if (game.state === "paused") resumeRun();
      else pauseRun();
    }
  });
  addEventListener("keyup", (event) => {
    if (JUMP_KEYS.has(event.code)) releaseJump();
    if (DUCK_KEYS.has(event.code)) releaseDuck("keyboard");
  });
}

function setUpStageTouch() {
  let swipe = null;
  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    swipe = { id: event.pointerId, y: event.clientY };
    pressJump();
  });
  stage.addEventListener("pointermove", (event) => {
    if (swipe?.id !== event.pointerId || event.clientY - swipe.y < SWIPE_DISTANCE) return;
    game.run.buffered = 0;
    pressDuck("swipe");
  });
  const finish = () => {
    swipe = null;
    releaseJump();
    releaseDuck("swipe");
  };
  stage.addEventListener("pointerup", finish);
  stage.addEventListener("pointercancel", finish);
}

function setUpPad(selector, press, release) {
  const pad = document.querySelector(selector);
  pad.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    pad.setPointerCapture(event.pointerId);
    pad.classList.add("is-held");
    press();
  });
  const finish = () => {
    pad.classList.remove("is-held");
    release();
  };
  pad.addEventListener("pointerup", finish);
  pad.addEventListener("pointercancel", finish);
}

function setUpSound() {
  showSoundState();
  soundButton.addEventListener("click", (event) => {
    sound.enabled = !sound.enabled;
    memory.write(SOUND_KEY, sound.enabled ? "on" : "off");
    sound.wake();
    sound.milestone();
    showSoundState();
    if (event.detail > 0) soundButton.blur();
  });
}

setUpKeyboard();
setUpStageTouch();
setUpPad("[data-pad=jump]", pressJump, releaseJump);
setUpPad("[data-pad=duck]", () => pressDuck("pad"), () => releaseDuck("pad"));
setUpSound();
addEventListener("blur", pauseRun);
document.addEventListener("visibilitychange", () => document.hidden && pauseRun());
document.addEventListener("contextmenu", (event) => event.target.closest("[data-stage], [data-pad]") && event.preventDefault());
new ResizeObserver(fitStage).observe(stage);
fitStage();
showScore();
setState("ready");
openPanel("GRUPAP Dino", "Salta cactus, laptops y servidores caídos. Agáchate cuando venga un bug volando.", "correr");
requestAnimationFrame(tick);
