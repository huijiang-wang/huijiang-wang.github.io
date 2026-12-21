"use strict";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const header = $("header"),
  burger = $("#burger"),
  nav = all("nav a"),
  sections = all("main section");
let english = false;
const logo = new URLSearchParams(location.search).get("logo");
if (["1", "2"].includes(logo)) {
  const src = logo === "1" ? "assets/mark.svg" : "assets/mark-2.svg";
  all(".brand img").forEach((img) => (img.src = src));
  $("link[rel=icon]").href = src;
}
const t = (zh, en) => (english ? en : zh);
function menu(open) {
  header.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.querySelector("use").setAttribute("href", open ? "#close" : "#menu");
}
burger.onclick = () => menu(!header.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!burger.contains(e.target)) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
function scrollState() {
  header.classList.toggle("solid", scrollY > 28);
  let index = sections.findLastIndex((s) => s.getBoundingClientRect().top <= header.offsetHeight + Math.min(innerHeight * 0.18, 135));
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) index = sections.length - 1;
  nav.forEach((a, i) => {
    a.classList.toggle("active", index === i);
    if (i === index) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", scrollState, { passive: true });
window.addEventListener("resize", scrollState);
scrollState();
const media = {
  assembly: ["仿真图", "Simulation"],
  pool: ["现场试验图　2016年3月31日 · 北航游泳馆", "Pool test · 31 March 2016 · Beihang University Swimming Pool"],
  side: ["侧视图", "Side view"],
  video: ["摆尾与升潜演示", "Propulsion and depth control"],
};
const modal = $("dialog"),
  movie = $("dialog video"),
  picture = $("dialog img");
// The two comparison videos have their own timelines and controls.
const comparisons = all(".design-films video");
const inView = new Set(),
  manuallyPaused = new Set();
function updateComparison(video) {
  const active = inView.has(video) && !modal.open && !document.hidden;
  if (active && !manuallyPaused.has(video)) video.play().catch(() => {});
  else if (!active) video.pause();
}
function updateComparisons() {
  comparisons.forEach(updateComparison);
}
const watchVideos = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) inView.add(target);
    else inView.delete(target);
    updateComparison(target);
  }
});
for (const video of comparisons) {
  video.addEventListener("pause", () => {
    if (inView.has(video) && !modal.open && !document.hidden && video.paused) manuallyPaused.add(video);
  });
  video.addEventListener("play", () => {
    manuallyPaused.delete(video);
    if (modal.open || document.hidden) video.pause();
  });
  watchVideos.observe(video);
}
document.addEventListener("visibilitychange", updateComparisons);
function show(id) {
  const play = id === "video";
  $("#caption").textContent = t(...media[id]);
  movie.hidden = !play;
  picture.hidden = play;
  if (!play) {
    picture.src = "assets/" + id + ".png";
    picture.dataset.kind = id;
    picture.alt = $("#caption").textContent;
  }
  modal.showModal();
  updateComparisons();
  if (play) {
    movie.currentTime = 0;
    movie.play().catch(() => {});
  }
}
all("[data-show]").forEach((b) => (b.onclick = () => show(b.dataset.show)));
$("dialog button").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
modal.onclose = () => {
  movie.pause();
  updateComparisons();
};
const translated = all("[data-en]");
translated.forEach((el) => (el.dataset.zh = el.textContent));
$("#lang").onclick = () => {
  english = !english;
  document.documentElement.lang = t("zh-CN", "en");
  document.title = t("RheoFin 流鳍 | 双舵机仿生机器鱼", "RheoFin | A dual-servo biomimetic robotic fish");
  translated.forEach((el) => (el.textContent = t(el.dataset.zh, el.dataset.en)));
  $("#lang span").textContent = t("EN", "中文");
  $("#lang").ariaLabel = t("Switch to English", "切换至中文");
  scrollState();
};
async function visitorNumber() {
  const count = $("#visitor"),
    key = "rheofin.visits";
  if (!location.hostname.endsWith(".github.io") && (location.protocol === "https:" || location.protocol === "http:")) {
    try {
      const response = await fetch("./api/visitor", {
        method: "POST",
        headers: { "X-RheoFin": "visitor" },
        cache: "no-store",
        signal: AbortSignal.timeout(4500),
      });
      if (response.ok) {
        const { number } = await response.json();
        if (Number.isSafeInteger(number) && number > 0) {
          count.textContent = String(number).padStart(3, "0");
          return;
        }
      }
    } catch {
      /* Fall back to local sessions on static hosting. */
    }
  }
  $("#scope").hidden = false;
  try {
    if (!sessionStorage.getItem(key)) {
      const n = Number(localStorage.getItem(key) || 0) + 1;
      localStorage.setItem(key, String(n));
      sessionStorage.setItem(key, String(n));
    }
    count.textContent = sessionStorage.getItem(key).padStart(3, "0");
  } catch {
    count.textContent = "—";
  }
}
visitorNumber();
const stage = $("#stage"),
  wave = $("#wave"),
  ctx = wave.getContext("2d");
const ranges = all("input[type=range]"),
  rad = Math.PI / 180,
  tau = 2 * Math.PI;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let phase = 0,
  freq,
  amplitude,
  lag,
  playing = !reduceMotion,
  visible = false,
  dirty = true;
function parameters() {
  [freq, amplitude, lag] = ranges.map((el) => parseFloat(el.value));
  all("output").forEach((el, i) => (el.value = i === 0 ? freq.toFixed(2) + " Hz" : ranges[i].value + "°"));
  dirty = true;
}
ranges.forEach((el) => (el.oninput = parameters));
parameters();
function playback() {
  $("#playback use").setAttribute("href", playing ? "#pause" : "#play");
  $("#playback").ariaLabel = playing ? "暂停 Pause" : "播放 Play";
}
$("#playback").onclick = () => {
  playing = !playing;
  playback();
};
playback();
function angle(i, p) {
  return amplitude * Math.sin(p - i * lag * rad);
}
const readouts = all(".legend b");
function drawWave() {
  const w = wave.clientWidth,
    h = wave.clientHeight;
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#d8e3e8";
  ctx.beginPath();
  for (let u = 0; u <= 1; u += 0.25) {
    ctx.moveTo(w * u, 0);
    ctx.lineTo(w * u, h);
  }
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();
  ["#c73a64", "#364a88"].forEach((color, i) => {
    readouts[i].textContent = angle(i, phase).toFixed(1) + "°";
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    for (let x = 0; x <= w; x++) {
      ctx.lineTo(x, h / 2 - (angle(i, phase + tau * (x / w - 1)) * h) / 62);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(w - 3, h / 2 - (angle(i, phase) * h) / 62, 3, 0, tau);
    ctx.fill();
  });
}
let yaw = 0.36,
  elevation = 0.48;
const views = all("[data-angle]");
function selectView(i) {
  [yaw, elevation] = [
    [Math.PI - 0.3, 0.32],
    [Math.PI, 0],
    [Math.PI, Math.PI / 2 - 0.001],
  ][i];
  views.forEach((b, k) => {
    b.classList.toggle("selected", i === k);
    b.setAttribute("aria-pressed", i === k);
  });
  dirty = true;
}
views.forEach((b, k) => (b.onclick = () => selectView(k)));
let dragged;
function createModel(glCanvas, context) {
  const T = THREE,
    scene = new T.Scene();
  const renderer = new T.WebGLRenderer({ canvas: glCanvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  stage.appendChild(glCanvas);
  const camera = new T.PerspectiveCamera(25, 1, 0.1, 100);
  camera.up.set(0, 0, 1);
  const groups = fishData.pivots.map(() => new T.Group());
  groups.forEach((group, i) => {
    if (i) group.position.x = (fishData.pivots[i] - fishData.pivots[i - 1]) / 100;
    (i ? groups[i - 1] : scene).add(group);
  });
  const materials = {};
  for (const [key, [color, metalness, roughness]] of Object.entries(fishData.colors)) {
    materials[key] = new T.MeshStandardMaterial({ color, metalness: metalness * 0.55, roughness });
  }
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
  for (const [i, key, , v, f] of fishData.meshes) {
    const coords = new Int16Array(bytes(v)),
      pos = [],
      norm = [];
    for (let j = 0; j < coords.length; j += 6) {
      for (let k = 0; k < 3; k++) {
        pos.push(coords[j + k] / 3500);
        norm.push(coords[j + k + 3] / 30000);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(f)), 1));
    groups[i].add(new T.Mesh(geo, materials[key]));
  }
  const sky = new T.HemisphereLight(0xe8f7ff, 0x839fc3, 1.7);
  sky.position.set(0, 0, 1);
  scene.add(sky);
  for (const [x, y, z, c, intensity] of [
    [-5, -4, 6, 0xfffafa, 2.25],
    [4, 4, 3, 0x88d6ff, 2.7],
    [1, -3, -4, 0x9cbacc, 0.65],
  ]) {
    const light = new T.DirectionalLight(c, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  stage.onpointerdown = (e) => {
    stage.setPointerCapture(e.pointerId);
    dragged = [e.clientX, e.clientY, yaw, elevation];
  };
  stage.onpointermove = (e) => {
    if (!dragged) return;
    yaw = dragged[2] + (e.clientX - dragged[0]) * 0.009;
    elevation = Math.max(-1.566, Math.min(1.566, dragged[3] + (e.clientY - dragged[1]) * 0.009));
    views.forEach((b) => {
      b.classList.remove("selected");
      b.setAttribute("aria-pressed", "false");
    });
    dirty = true;
  };
  stage.onlostpointercapture = () => (dragged = null);
  selectView(0);
  return {
    resize(w, h) {
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    draw() {
      groups.slice(1).forEach((g, i) => (g.rotation.z = rad * angle(i, phase)));
      const r = Math.max(9.2 + Math.max(0, amplitude - 15) * 0.09 * Math.abs(Math.sin(elevation)), 17 / camera.aspect),
        xy = r * Math.cos(elevation);
      camera.position.set(3.175 - xy * Math.sin(yaw), -xy * Math.cos(yaw), r * Math.sin(elevation));
      camera.lookAt(3.175, 0, 0);
      renderer.render(scene, camera);
    },
  };
}
// A joint diagram keeps the same kinematics on systems without hardware WebGL.
function createPlan() {
  $(".views").hidden = true;
  $("#hint").dataset.zh = "俯视运动简图 · WebGL 不可用";
  $("#hint").dataset.en = "Plan view · WebGL unavailable";
  $("#hint").textContent = $("#hint").dataset.zh;
  stage.style.cursor = "default";
  stage.style.touchAction = "auto";
  const canvas = document.createElement("canvas"),
    g = canvas.getContext("2d");
  stage.appendChild(canvas);
  return {
    resize(w, h) {
      canvas.width = w * 2;
      canvas.height = h * 2;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
    },
    draw() {
      const w = canvas.width,
        h = canvas.height,
        k = Math.min(w / 766, h / 510);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      g.translate(w / 2 + 317.5 * k, h / 2);
      g.scale(-k, -k);
      g.fillStyle = "#e1f4fe";
      g.strokeStyle = "#88b9cc";
      g.lineWidth = 2;
      const body = new Path2D("M0 0Q100 -70 413 -42L434 -28V28L413 42Q100 70 0 0M144 -45L237 -101L212 -46M144 45L237 101L212 46");
      g.fill(body);
      g.stroke(body);
      g.fillStyle = "#83bbd7";
      g.fillRect(410, -14, 58, 28);
      g.translate(475.097, 0);
      for (let i = 0; i < 2; i++) {
        g.rotate(-angle(i, phase) * rad);
        g.fillStyle = "#caeaf9";
        g.fillRect(0, -12, 74, 24);
        g.beginPath();
        g.arc(0, 0, 19, 0, tau);
        g.fillStyle = ["#e25685", "#829fff"][i];
        g.fill();
        g.translate(fishData.pivots[2] - fishData.pivots[1], 0);
      }
      g.fillStyle = "#9beafa";
      g.fill(new Path2D("M-48 -8L22 -4L22 4L-48 8Z"));
    },
  };
}
let model;
function resize() {
  const d = Math.min(window.devicePixelRatio, 2);
  wave.width = wave.clientWidth * d;
  wave.height = wave.clientHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  model?.resize(stage.clientWidth, stage.clientHeight);
  dirty = true;
}
new ResizeObserver(resize).observe(stage);
new ResizeObserver(resize).observe(wave);
$("#reset-btn").onclick = () => {
  ranges.forEach((r) => (r.value = r.defaultValue));
  parameters();
  phase = 0;
  selectView(0);
  playing = !reduceMotion;
  playback();
};
let last = 0;
function step(now) {
  if (!visible) return;
  if (playing || dirty) {
    if (playing && last) phase = (phase + tau * freq * Math.min(0.066, (now - last) / 1000)) % tau;
    model.draw();
    drawWave();
    dirty = false;
  }
  last = now;
  requestAnimationFrame(step);
}
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !model) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    model = gl ? createModel(canvas, gl) : createPlan();
    resize();
  }
  if (entry.isIntersecting && !visible) {
    last = 0;
    visible = true;
    requestAnimationFrame(step);
  } else if (!entry.isIntersecting) visible = false;
}).observe($("#viewport"));
