const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
const cabinetsOnFloor = [...document.querySelectorAll(".cabinet")];

const FRAME_MS = 2600;
const SWITCH_MS = 140;
const SPEECH_MS = 3600;
const BOMB_SECONDS = 300;

const restartClass = (element, name) => {
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
};

function speak(buddy) {
  const bubble = buddy.closest(".cabinet").querySelector(".bubble");
  clearTimeout(bubble.closing);
  bubble.textContent = buddy.dataset.line;
  bubble.classList.toggle("is-left", buddy.classList.contains("buddy--left"));
  bubble.classList.add("is-open");
  bubble.closing = setTimeout(() => bubble.classList.remove("is-open"), SPEECH_MS);
}

const hop = (buddy) => restartClass(buddy, "is-hopping");

function setUpBuddies(cabinet) {
  for (const buddy of cabinet.querySelectorAll(".buddy")) {
    buddy.addEventListener("click", () => {
      hop(buddy);
      speak(buddy);
    });
  }
}

async function loadFrame(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return source;
}

function setUpAttractMode(cabinet) {
  const picture = cabinet.querySelector(".cabinet__screen img");
  const screen = picture.parentElement;
  const sources = [picture.getAttribute("src"), ...picture.dataset.frames.split(" ")];
  let position = 0;
  let timer = 0;

  const showNext = async () => {
    const next = (position + 1) % sources.length;
    try {
      await loadFrame(sources[next]);
    } catch {
      return;
    }
    position = next;
    screen.classList.add("is-switching");
    setTimeout(() => {
      picture.src = sources[position];
      screen.classList.remove("is-switching");
    }, SWITCH_MS);
  };

  return {
    start() {
      if (!timer && !calmMotion.matches) timer = setInterval(showNext, FRAME_MS);
    },
    stop() {
      clearInterval(timer);
      timer = 0;
    },
  };
}

function setUpFloor() {
  const attractModes = new Map(cabinetsOnFloor.map((cabinet) => [cabinet, setUpAttractMode(cabinet)]));
  const greeted = new Set();
  const watcher = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const attractMode = attractModes.get(target);
        if (!isIntersecting) {
          attractMode.stop();
          continue;
        }
        attractMode.start();
        if (greeted.has(target)) continue;
        greeted.add(target);
        speak(target.querySelector(".buddy"));
      }
    },
    { threshold: 0.35 },
  );
  for (const cabinet of cabinetsOnFloor) {
    setUpBuddies(cabinet);
    watcher.observe(cabinet);
  }
}

function setUpBombTimer() {
  const display = document.querySelector("[data-timer]");
  let remaining = BOMB_SECONDS;
  setInterval(() => {
    remaining = remaining === 0 ? BOMB_SECONDS : remaining - 1;
    const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
    const seconds = String(remaining % 60).padStart(2, "0");
    display.textContent = `${minutes}:${seconds}`;
  }, 1000);
}

function showDinoBest() {
  try {
    const best = Number(localStorage.getItem("grupap-dino-best")) || 0;
    document.querySelector("[data-dino-best]").textContent = String(best).padStart(5, "0");
  } catch {
    return;
  }
}

const COIN_LINES = [
  "Gracias, pero es gratis",
  "En serio, es gratis",
  "Guarda para el encebollado",
  "Ya, ñaño. Anda a jugar",
];

function playCoinSound(audio) {
  const start = audio.currentTime;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.06, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
  gain.connect(audio.destination);
  const tone = audio.createOscillator();
  tone.type = "square";
  tone.frequency.setValueAtTime(740, start);
  tone.frequency.setValueAtTime(1110, start + 0.09);
  tone.connect(gain);
  tone.start(start);
  tone.stop(start + 0.5);
}

function setUpCoinSlot() {
  const slot = document.querySelector("[data-slot]");
  const text = slot.querySelector(".slot__text");
  const sign = slot.closest(".marquee");
  let coins = 0;
  let audio;
  let partyEnd;
  slot.addEventListener("click", () => {
    audio ??= new AudioContext();
    playCoinSound(audio);
    text.textContent = COIN_LINES[Math.min(coins, COIN_LINES.length - 1)];
    coins += 1;
    restartClass(slot, "is-paid");
    sign.classList.add("is-party");
    clearTimeout(partyEnd);
    partyEnd = setTimeout(() => sign.classList.remove("is-party"), 1800);
    document.querySelectorAll(".buddy").forEach(hop);
  });
}

setUpFloor();
setUpBombTimer();
showDinoBest();
addEventListener("pageshow", showDinoBest);
setUpCoinSlot();
