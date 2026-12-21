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

// Keep a separate session number for Piano Octaves, using the personal site's counter service.
async function displayVisitorNumber() {
  if (location.hostname !== "huijiang-wang.github.io") return;
  const key = "huijiang-wang-github-io-piano-octaves-visits";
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
