// Figure 7C contains eight measured frames at unequal intervals. The two
// panels before these frames show the intact sample and the blade.
const times = ["00:00", "05:10", "06:00", "06:36", "07:10", "08:04", "08:26", "09:00"];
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
  slider.value = index;
  slider.setAttribute("aria-valuetext", times[index]);
  elapsed.value = times[index];
  sample.style.backgroundPosition = `${0.3 + ((index + 2) % 5) * 24.86}% ${index < 3 ? 6 : 94}%`;
  sample.setAttribute("aria-label", "Polymer sample after " + times[index] + " of heating");
}

function scheduleFrame() {
  clearTimeout(timer);
  if (paused || !visible || dragging || document.hidden) return;
  const delay = slider.valueAsNumber === times.length - 1 ? 2000 : 1000;
  timer = setTimeout(
    () => {
      showFrame((slider.valueAsNumber + 1) % times.length);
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
showFrame(paused ? times.length - 1 : 0);
setPaused(paused);
document.querySelector(".controls").hidden = false;
document.querySelector("#hint").hidden = false;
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
const descriptions = document.querySelectorAll("#cycle-detail p");
stages.forEach((button, index) => {
  button.addEventListener("click", () => {
    stages.forEach((stage, i) => {
      stage.setAttribute("aria-pressed", i === index);
      descriptions[i].hidden = i !== index;
    });
  });
});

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
