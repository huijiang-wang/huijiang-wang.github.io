// Each 150 x 314 window in Fig. 7C is registered to the same texture around
// the cut. The last frame shifts to the right by about 25 source pixels.
// Approximate remaining scar lengths (mm) read at the eight markers in Fig. 7A.
const frames = [
  { time: "00:00", x: 440, y: 6, length: 6.3 },
  { time: "05:10", x: 647.1, y: 5.7, length: 6.2 },
  { time: "06:00", x: 849.4, y: 5.7, length: 5.8 },
  { time: "06:36", x: 20.2, y: 334.4, length: 5.3 },
  { time: "07:10", x: 227, y: 334.8, length: 4.1 },
  { time: "08:04", x: 434.4, y: 334.8, length: 2.6 },
  { time: "08:26", x: 642.8, y: 334.6, length: 1.8 },
  { time: "09:00", x: 875, y: 335.1, length: 0 },
];
const closure = document.querySelector("#closure");
const closureValue = document.querySelector("#closure-value");
const slider = document.querySelector("#time");
const sample = document.querySelector("#sample");
const elapsed = document.querySelector("#elapsed");
const run = document.querySelector("#run");
let timer;
let visible = false;
let dragging = false;
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let resumeAfter = 0;

function showFrame(index) {
  const { time, x, y, length } = frames[index];
  const percent = Math.round(100 * (1 - length / frames[0].length));
  slider.value = index;
  slider.setAttribute("aria-valuetext", `${time}, ${percent}% closed`);
  elapsed.value = time;
  sample.setAttribute("viewBox", `${x} ${y} 150 314`);
  sample.setAttribute("aria-label", "Polymer sample after " + time + " of heating");
  closure.value = percent;
  closureValue.textContent = percent + "% closed";
}

function scheduleFrame() {
  clearTimeout(timer);
  if (paused || !visible || dragging || document.hidden) return;
  const delay = slider.valueAsNumber === frames.length - 1 ? 2000 : 1000;
  timer = setTimeout(
    () => {
      showFrame((slider.valueAsNumber + 1) % frames.length);
      scheduleFrame();
    },
    Math.max(delay, resumeAfter - performance.now())
  );
}

function setPaused(value) {
  paused = value;
  resumeAfter = 0;
  run.querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
  run.setAttribute("aria-label", (paused ? "Play" : "Pause") + " healing sequence");
  scheduleFrame();
}

function holdFrame() {
  resumeAfter = performance.now() + 4200;
  scheduleFrame();
}

run.addEventListener("click", () => setPaused(!paused));
slider.addEventListener("pointerdown", (event) => {
  slider.setPointerCapture(event.pointerId);
  dragging = true;
  clearTimeout(timer);
});
slider.addEventListener("lostpointercapture", () => {
  dragging = false;
  holdFrame();
});
slider.addEventListener("input", () => {
  showFrame(slider.valueAsNumber);
  holdFrame();
});
document.addEventListener("visibilitychange", scheduleFrame);
showFrame(paused ? frames.length - 1 : 0);
setPaused(paused);
document.querySelector(".controls").hidden = false;
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  scheduleFrame();
}).observe(document.querySelector(".experiment"));

const movie = document.querySelector("#movie");
const chapters = [...document.querySelectorAll(".chapters button")];
function playDemo() {
  // The native controls remain available when browser policy prevents playback.
  movie.play().catch(() => movie.focus({ preventScroll: true }));
}
document.querySelector('a[href="#demo"]').addEventListener("click", playDemo);
chapters.forEach((button) => {
  button.addEventListener("click", () => {
    movie.currentTime = Number(button.dataset.time);
    playDemo();
  });
});
movie.addEventListener("timeupdate", () => {
  const current = chapters.findLast((button) => movie.currentTime >= Number(button.dataset.time));
  for (const button of chapters) {
    if (button === current) button.setAttribute("aria-current", "time");
    else button.removeAttribute("aria-current");
  }
});
document.querySelector(".chapters").hidden = false;

const stages = document.querySelectorAll(".cycle button");
const cycleDetail = document.querySelector("#cycle-detail");
const descriptions = cycleDetail.querySelectorAll("p");
const preview = document.querySelector(".stage-preview");
const cycleToggle = document.querySelector("#cycle-toggle");
let stageIndex = 0;
let cycleTimer;
let cycleVisible = false;
let cyclePaused = matchMedia("(prefers-reduced-motion: reduce)").matches;

function showStage(index) {
  stageIndex = index;
  preview.replaceChildren(stages[index].querySelector("svg").cloneNode(true));
  stages.forEach((stage, i) => {
    stage.setAttribute("aria-pressed", i === index);
    descriptions[i].hidden = i !== index;
  });
}

function scheduleCycle() {
  clearInterval(cycleTimer);
  if (cyclePaused || !cycleVisible || document.hidden) return;
  cycleTimer = setInterval(() => showStage((stageIndex + 1) % stages.length), 2000);
}

function setCyclePaused(value) {
  cyclePaused = value;
  cycleDetail.setAttribute("aria-live", value ? "polite" : "off");
  cycleToggle.querySelector("use").setAttribute("href", value ? "#play" : "#pause");
  cycleToggle.querySelector("span").textContent = value ? "Play" : "Pause";
  scheduleCycle();
}

stages.forEach((button, index) => {
  button.addEventListener("click", () => {
    setCyclePaused(true);
    showStage(index);
  });
});
cycleToggle.addEventListener("click", () => setCyclePaused(!cyclePaused));
cycleToggle.hidden = false;
showStage(0);
setCyclePaused(cyclePaused);
document.addEventListener("visibilitychange", scheduleCycle);
new IntersectionObserver(
  ([entry]) => {
    cycleVisible = entry.intersectionRatio >= 0.4;
    scheduleCycle();
  },
  { threshold: 0.4 }
).observe(document.querySelector(".cycle"));

const copy = document.querySelector("#copy-bib");
const citation = document.querySelector("#citation");
const feedback = copy.querySelector("span");
let reset;
copy.hidden = false;
copy.addEventListener("click", async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(citation.textContent);
    feedback.textContent = "Copied";
  } catch {
    // Leave the citation selected for a manual copy if access is denied.
    const selection = window.getSelection();
    selection.selectAllChildren(citation);
    feedback.textContent = "Text selected";
    if (document.execCommand("copy")) {
      selection.removeAllRanges();
      feedback.textContent = "Copied";
    }
  }
  reset = setTimeout(() => (feedback.textContent = "Copy"), 2200);
});

const sections = [...document.querySelectorAll("main section[id]")];
const links = document.querySelectorAll("nav a");
const progress = document.querySelector(".progress");
let active = -1;
function updateNavigation() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const index = atBottom
    ? sections.length - 1
    : sections.findLastIndex((section) => section.getBoundingClientRect().top <= Math.max(115, window.innerHeight * 0.35));
  if (index === active || index < 0) return;
  active = index;
  progress.style.setProperty("--position", index / (sections.length - 1));
  for (const link of links) {
    if (link.hash === "#" + sections[index].id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();

// Keep a separate session number for SHUG, using the personal site's counter service.
async function displayVisitorNumber() {
  if (location.hostname !== "huijiang-wang.github.io") return;
  const key = "huijiang-wang-github-io-shug-visits";
  const visitor = document.querySelector("#visitor");
  let number;
  try {
    number = Number(sessionStorage.getItem(key));
  } catch {
    // Storage may be disabled in private browsing.
  }
  if (!Number.isSafeInteger(number) || number <= 0) {
    const response = await fetch(`https://countapi.mileshilliard.com/api/v1/hit/${key}`, {
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    if (!response.ok) return;
    number = Number((await response.json()).value);
    if (!Number.isSafeInteger(number) || number <= 0) return;
    try {
      sessionStorage.setItem(key, String(number));
    } catch {
      // The current number can still be shown.
    }
  }
  visitor.querySelector("strong").textContent = number.toLocaleString("en-US");
  visitor.hidden = false;
}
displayVisitorNumber().catch(() => {
  // Leave the counter hidden when its service is unreachable.
});
