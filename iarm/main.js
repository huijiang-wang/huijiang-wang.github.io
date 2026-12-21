(() => {
  "use strict";
  const $ = (q) => document.querySelector(q),
    all = (q) => [...document.querySelectorAll(q)];
  let english = false;
  const tr = (a, b) => (english ? b : a);
  const lang = $("#language"),
    nav = $("nav"),
    burger = $("#burger"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  const phrases = all("[data-en]").map((node) => [node, node.textContent, node.dataset.en]);
  const icon = (button, id) => button.querySelector("use").setAttribute("href", "#" + id);
  function menu(show) {
    nav.classList.toggle("open", show);
    burger.setAttribute("aria-expanded", String(show));
    icon(burger, show ? "close" : "menu");
  }
  burger.onclick = () => menu(!nav.classList.contains("open"));
  document.addEventListener("click", (e) => {
    if (!burger.contains(e.target)) menu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") menu(false);
  });
  const targets = all("#links a").map((a) => [a, $(a.hash)]);
  function scrollSpy() {
    const current = targets.filter(([, s]) => s.getBoundingClientRect().top < innerHeight * 0.33).at(-1) || targets[0];
    for (const pair of targets) {
      if (pair === current) pair[0].setAttribute("aria-current", "location");
      else pair[0].removeAttribute("aria-current");
    }
  }
  document.addEventListener("scroll", scrollSpy, { passive: true });
  scrollSpy();
  const film = $("#film"),
    feature = $("#feature"),
    hero = $(".orbit video"),
    viewer = $("#viewer"),
    photo = $("#viewer img"),
    loopButton = $("#motion");
  const chapters = all("[data-at]");
  function play(v) {
    v.play().catch(() => {});
  }
  function selectChapter() {
    const at = chapters.filter((b) => Number(b.dataset.at) <= film.currentTime + 0.015).at(-1);
    chapters.forEach((b) => {
      if (b === at) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }
  chapters.forEach(
    (b) =>
      (b.onclick = () => {
        film.currentTime = Number(b.dataset.at);
        play(film);
        selectChapter();
      })
  );
  film.addEventListener("timeupdate", selectChapter);
  selectChapter();

  all("[data-photo]").forEach(
    (button) =>
      (button.onclick = () => {
        const title = (button.querySelector("span") || button.closest("figure").querySelector("figcaption")).textContent;
        $("#caption").textContent = photo.alt = title;
        photo.src = button.querySelector("img").src;
        photo.hidden = false;
        viewer.showModal();
        sync();
      })
  );
  viewer.onclick = (e) => {
    if (e.target === viewer) viewer.close();
  };
  viewer.onclose = () => sync();
  function caption() {
    const t = hero.currentTime;
    $("#progress").style.setProperty("--playhead", (t / (hero.duration || 16)).toFixed(4));
    $("#step").textContent =
      t < 3.1
        ? tr("六关节协同抬升", "Six joints lift together")
        : t < 6.4
          ? tr("反向弯曲形成 S 形", "Reversing the bend")
          : t < 9.6
            ? tr("第 4 节 · 钢丝穿出银色外管", "Link 4 · Cores exit the silver sheaths")
            : t < 13.5
              ? tr("三根钢丝穿过相隔 120° 的导向孔", "Three guides spaced 120° apart")
              : tr("远端关节带动夹爪", "Distal joints steer the gripper");
  }
  hero.ontimeupdate = caption;
  hero.onseeking = caption;
  hero.onseeked = caption;
  const visible = new Set();
  let runHero = !motion.matches,
    runFeature = !motion.matches;
  loopButton.onclick = () => {
    runHero = !runHero;
    sync();
  };
  feature.onpause = () => {
    if (allowed(feature)) runFeature = false;
  };
  feature.onplay = () => {
    runFeature = true;
    film.pause();
  };
  film.onplay = () => feature.pause();
  const allowed = (el) => !document.hidden && !viewer.open && visible.has(el);
  function sync() {
    if (!allowed(film)) film.pause();
    for (const el of [hero, feature]) {
      if (allowed(el) && (el === hero ? runHero : runFeature)) {
        if (el.paused) play(el);
      } else if (!el.paused) el.pause();
    }
    icon(loopButton, runHero ? "stop" : "play");
    loopButton.setAttribute("aria-label", runHero ? tr("暂停动画", "Pause animation") : tr("播放动画", "Play animation"));
    animate();
  }
  document.addEventListener("visibilitychange", sync);
  // Last four-group step of the horizontal and vertical tables in the 12° worksheet.
  const driveData = [
    [
      [3.64, 3.65, -7.01],
      [1.93, 5.11, -6.76],
      [0.1, 6.24, -6.05],
      [-1.74, 6.95, -4.92],
    ],
    [
      [-6.05, 6.24, 0.1],
      [-6.76, 5.11, 1.94],
      [-7.01, 3.64, 3.64],
      [-6.76, 1.93, 5.12],
    ],
  ];
  const directions = all(".directions button");
  function worksheet(i) {
    directions.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    const table = $("#drive-data tbody");
    table.replaceChildren();
    driveData[i].forEach((triple, n) => {
      const row = table.insertRow();
      const label = document.createElement("th");
      label.textContent = 7 - n;
      row.append(label);
      for (const raw of triple) {
        const cell = row.insertCell();
        cell.textContent = (raw > 0 ? "+" : "") + raw.toFixed(2);
        cell.style.setProperty("--len", Math.abs(raw) * 6.7 + "%");
        cell.className = raw < 0 ? "negative" : "positive";
      }
    });
  }
  directions.forEach((b, i) => (b.onclick = () => worksheet(i)));
  worksheet(0);
  const script = (src) =>
    new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.append(s);
    });

  const canvas = $("#model"),
    pause = $("#pause"),
    xray = $("#xray"),
    buttons = all("[data-move]");
  let scene,
    failed = false,
    active = "wave",
    playing = !motion.matches,
    elapsed = 0,
    last = 0,
    frame = 0;
  const straight = () => Array.from({ length: 6 }, () => [0, 0]);
  let angles = straight(),
    start = straight();
  function labels() {
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.move === active));
    icon(pause, playing ? "stop" : "play");
    pause.querySelector("span").textContent = playing ? tr("暂停", "Pause") : tr("播放", "Play");
    $("#status").textContent = failed
      ? tr("六节运动重建", "Reconstruction")
      : scene?.schematic
        ? tr("运动示意图", "Kinematic diagram")
        : xray.checked
          ? tr("末端线组 · 三线透视", "Distal cable paths")
          : tr("三维运动学模型", "3D kinematics");
  }
  function draw() {
    if (!scene) return;
    scene.update(angles, 5, xray.checked);
    scene.render();
  }
  function tick(now) {
    frame = 0;
    if (!playing || !allowed(canvas) || !scene) return;
    if (last && now - last < 39) {
      frame = requestAnimationFrame(tick);
      return;
    }
    elapsed += last ? Math.min(0.09, (now - last) / 1000) : 0;
    last = now;
    const time = elapsed * 1.15,
      blend = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, elapsed / 0.65));
    angles = start.map(([x, y], i) => {
      let a, b;
      if (active === "wave") {
        a = -15 * Math.sin(time + 0.9 - 1.18 * i);
        b = 4 * Math.sin(0.72 * time - 0.82 * i);
      } else if (active === "bend") {
        a = [-11, -13, -7, 16, 17, 16][i] * Math.sin(time + 0.57);
        b = 0;
      } else {
        a = [0, 0, 0, 12, 16, 18][i] * Math.sin(time + 0.9);
        b = [0, 0, 0, 10, 12, 16][i] * Math.cos(time + 0.9);
      }
      return [x + (a - x) * blend, y + (b - y) * blend];
    });
    draw();
    frame = requestAnimationFrame(tick);
  }
  function animate() {
    cancelAnimationFrame(frame);
    last = 0;
    if (scene && playing && allowed(canvas)) frame = requestAnimationFrame(tick);
  }
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        start = angles;
        active = b.dataset.move;
        playing = true;
        elapsed = 0;
        labels();
        animate();
      })
  );
  pause.onclick = () => {
    playing = !playing;
    active ||= "wave";
    labels();
    animate();
  };
  $("#reset").onclick = () => {
    playing = false;
    active = "";
    elapsed = 0;
    start = angles = straight();
    draw();
    labels();
    animate();
  };
  xray.onchange = () => {
    labels();
    draw();
  };
  const init = new IntersectionObserver(
    async (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      init.disconnect();
      try {
        await Promise.all([script("lib/three.min.js"), script("model/segments.js")]);
        await script("model/arm.js");
        scene = window.iArmScene(canvas);
        draw();
        new ResizeObserver(draw).observe(canvas);
        animate();
      } catch {
        failed = true;
        canvas.hidden = true;
        $(".fallback").hidden = false;
        $(".panel").hidden = true;
      }
      labels();
    },
    { rootMargin: "720px" }
  );
  init.observe(canvas);
  const watch = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting && e.intersectionRatio >= 0.18) visible.add(e.target);
        else visible.delete(e.target);
      }
      sync();
    },
    { threshold: [0, 0.18] }
  );
  for (const el of [hero, feature, film, canvas]) watch.observe(el);
  try {
    const key = "iarm-visits";
    let n = Number(localStorage.getItem(key)) || 0;
    if (!sessionStorage.getItem(key)) {
      localStorage.setItem(key, ++n);
      sessionStorage.setItem(key, "1");
    }
    $("#count").textContent = String(n).padStart(3, "0");
  } catch {
    $("#count").textContent = "—";
  }
  function translate() {
    for (const [node, zh, en] of phrases) node.textContent = english ? en : zh;
    document.documentElement.lang = english ? "en" : "zh-CN";
    document.title = tr("iArm · 多自由度线驱动机械臂 | Huijiang Wang", "iArm · Cable-driven robotic arm | Huijiang Wang");
    lang.querySelector("span").textContent = tr("EN", "中文");
    lang.setAttribute("aria-label", tr("Switch to English", "切换为中文"));
    caption();
    labels();
    sync();
    scrollSpy();
  }
  lang.onclick = () => {
    english = !english;
    translate();
  };
  english = new URLSearchParams(location.search).get("lang") === "en";
  translate();
})();
