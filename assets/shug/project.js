// The eight frames in Fig. 7C are at unequal time intervals. Step through the
// recorded images only. The two preceding panels show the intact skin and blade.
const times = ["00:00", "05:10", "06:00", "06:36", "07:10", "08:04", "08:26", "09:00"];
const slider = document.querySelector("#time");
const sample = document.querySelector("#sample");
const elapsed = document.querySelector("#elapsed");
const run = document.querySelector("#run");
let timer;

function showFrame(index) {
  slider.value = index;
  slider.setAttribute("aria-valuetext", times[index]);
  elapsed.value = times[index];
  sample.style.backgroundPosition = `${0.3 + ((index + 2) % 5) * 24.86}% ${index < 3 ? 6 : 94}%`;
  sample.setAttribute("aria-label", "Polymer sample after " + times[index] + " of heating");
}

function stop() {
  clearInterval(timer);
  timer = null;
  run.querySelector("use").setAttribute("href", "#play");
  run.setAttribute("aria-label", "Play healing sequence");
}

run.addEventListener("click", () => {
  if (timer) return stop();
  if (slider.valueAsNumber === times.length - 1) showFrame(0);
  run.querySelector("use").setAttribute("href", "#pause");
  run.setAttribute("aria-label", "Pause healing sequence");
  timer = setInterval(() => {
    showFrame(slider.valueAsNumber + 1);
    if (slider.valueAsNumber === times.length - 1) stop();
  }, 900);
});
slider.addEventListener("input", () => {
  stop();
  showFrame(slider.valueAsNumber);
});
showFrame(slider.valueAsNumber);
document.querySelector(".controls").hidden = false;
document.querySelector("#hint").hidden = false;

const sections = Array.from(document.querySelectorAll("main section[id]"));
const links = document.querySelectorAll("nav a");
function updateNavigation() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atBottom ? sections.at(-1) : sections.findLast((section) => section.getBoundingClientRect().top <= 130);
  for (const link of links) {
    if (link.hash === "#" + current?.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();
