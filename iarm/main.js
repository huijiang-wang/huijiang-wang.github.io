(() => {
  "use strict";
  const $ = (q) => document.querySelector(q),
    all = (q) => [...document.querySelectorAll(q)];
  let english = false,
    mode = 0;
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
    viewer = $("#viewer"),
    demo = viewer.querySelector("video"),
    photo = viewer.querySelector("img");
  const chapters = all("[data-at]");
  const modes = $("#modes");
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
  function showMedia(src, title, video) {
    film.pause();
    modes.pause();
    $("#caption").textContent = title;
    demo.hidden = !video;
    photo.hidden = video;
    if (video) {
      demo.src = src;
      demo.currentTime = 0;
    } else {
      photo.src = src;
      photo.alt = title;
    }
    viewer.showModal();
    if (video) play(demo);
    updateVideos();
  }
  $("#watch").onclick = () =>
    showMedia(film.src, tr("样机实测 · 2017 年 5 月 · 加速剪辑", "Bench experiments · May 2017 · Time-compressed footage"), true);
  all("[data-photo]").forEach(
    (button) =>
      (button.onclick = () =>
        showMedia(
          button.querySelector("img").src,
          (button.querySelector("span") || button.closest("figure").querySelector("figcaption")).textContent,
          false
        ))
  );
  viewer.addEventListener("click", (e) => {
    if (e.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => {
    demo.pause();
    demo.removeAttribute("src");
    demo.load();
    updateVideos();
  });
  const hero = $(".orbit video"),
    pair = all(".comparison video"),
    loopButton = $("#motion"),
    compare = $("#compare");
  let runHero = !motion.matches,
    runPair = !motion.matches;
  const visible = new Set();
  function updateVideos() {
    const allow = !document.hidden && !viewer.open;
    for (const el of [hero, ...pair]) {
      const run = allow && (el === hero ? runHero && visible.has(el) : runPair && pair.some((v) => visible.has(v)));
      if (run && el.paused) play(el);
      if (!run && !el.paused) el.pause();
    }
    icon(loopButton, runHero ? "stop" : "play");
    loopButton.setAttribute("aria-label", runHero ? tr("暂停动画", "Pause animation") : tr("播放动画", "Play animation"));
    icon(compare, runPair ? "stop" : "play");
    compare.querySelector("span").textContent = runPair ? tr("同步暂停", "Pause both") : tr("同步播放", "Play both");
  }
  const monitor = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target);
      else {
        visible.delete(e.target);
        if (e.target === film || e.target === modes) e.target.pause();
      }
    }
    updateVideos();
  });
  [hero, ...pair, film, modes].forEach((v) => monitor.observe(v));
  pair[0].addEventListener("timeupdate", () => {
    if (!pair[0].paused && pair[1].readyState >= 2 && Math.abs(pair[0].currentTime - pair[1].currentTime) > 0.1)
      pair[1].currentTime = pair[0].currentTime;
  });
  motion.addEventListener("change", () => {
    runHero = runPair = !motion.matches;
    updateVideos();
  });
  loopButton.onclick = () => {
    runHero = !runHero;
    updateVideos();
  };
  compare.onclick = () => {
    runPair = !runPair;
    updateVideos();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      film.pause();
      modes.pause();
      demo.pause();
    }
    updateVideos();
  });
  for (const v of [film, modes, demo])
    v.onplay = () => {
      for (const other of [film, modes, demo]) if (other !== v) other.pause();
    };
  const tabs = all(".archive .tab");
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
  function modeCaption() {
    if (!mode) return;
    const hz = tabs[mode].textContent.trim().slice(2).trim();
    $("#analysis-caption").textContent = "ANSYS · " + tr("第 " + mode + " 阶振型", "Mode " + mode) + " · " + hz;
  }
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        mode = i;
        tabs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        if (!i) modes.poster = "media/adams.webp";
        else if (i === 1) modes.poster = "media/mode-1.webp";
        else modes.removeAttribute("poster");
        modes.src = i ? "media/mode-" + i + ".mp4" : "media/adams.mp4";
        $("#analysis-caption").textContent = tr("ADAMS · 2017 年虚拟样机", "ADAMS · Virtual prototype, 2017");
        modeCaption();
        play(modes);
      })
  );
  const canvas = $("#model"),
    axes = [$("#axisX"), $("#axisY")],
    xray = $("#xray");
  let selected = 7,
    scene,
    failed = false,
    az = -0.34,
    el = 0.15,
    activePose = "arc";
  const angles = Array.from({ length: 8 }, () => [0, -10]),
    jointButtons = [];
  for (let i = 0; i < 8; i++) {
    const button = document.createElement("button");
    button.textContent = i + 1;
    button.setAttribute("aria-label", "J0" + (i + 1));
    $("#joints").append(button);
    jointButtons.push(button);
    button.onclick = () => {
      selected = i;
      update();
    };
  }
  function render() {
    if (!scene) return;
    if (scene.schematic) $("#status").textContent = tr("三维运动学简图", "Kinematic diagram");
    const data = scene.update(angles, selected, xray.checked);
    // Frame the entire articulated centre line, including the base and tool.
    const { center, radius } = data;
    const aspect = canvas.clientWidth / canvas.clientHeight;
    const distance = (radius + 90) / Math.sin(Math.atan(Math.tan((13.5 * Math.PI) / 180) * Math.min(1, aspect)));
    scene.render(az, el, center, distance);
    all("#lengths td").forEach((cell, i) => {
      let v = [data.local, data.upstream, data.total][i % 3][Math.floor(i / 3)];
      cell.textContent = Math.abs(v) < 0.005 ? "0.00" : (v > 0 ? "+" : "") + v.toFixed(2);
    });
  }
  function update() {
    jointButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(selected === i)));
    $("#index").textContent = "J0" + (selected + 1);
    all("[data-pose]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pose === activePose)));
    axes.forEach((a, i) => {
      a.value = angles[selected][i];
      $("#out" + (i ? "Y" : "X")).textContent = a.value + "°";
    });
    render();
  }
  axes.forEach(
    (a, i) =>
      (a.oninput = () => {
        const other = angles[selected][1 - i];
        const limit = Math.floor(Math.sqrt(Math.max(0, 400 - other * other)) * 2) / 2;
        angles[selected][i] = Math.min(limit, Math.max(-limit, +a.value));
        activePose = "";
        update();
      })
  );
  function pose(key) {
    activePose = key;
    angles.forEach((a, i) => {
      a[0] = key === "tip" && i >= 5 ? 8 : 0;
      a[1] = key === "arc" ? -10 : key === "s" ? (i < 4 ? -13 : 16) : 0;
    });
    update();
  }
  all("[data-pose]").forEach((b) => (b.onclick = () => pose(b.dataset.pose)));
  $("#reset").onclick = () => pose("straight");
  xray.onchange = render;
  $("#view-reset").onclick = () => {
    az = -0.34;
    el = 0.15;
    render();
  };
  let drag;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, az, el];
  };
  canvas.onlostpointercapture = () => (drag = null);
  function orbit(angle, elevation) {
    az = angle;
    el = Math.max(-1.45, Math.min(1.45, elevation));
    render();
  }
  canvas.onpointermove = (e) => {
    if (drag) orbit(drag[2] - (e.clientX - drag[0]) * 0.008, drag[3] + (e.clientY - drag[1]) * 0.008);
  };
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    orbit(
      az + (e.key === "ArrowRight" ? -0.16 : e.key === "ArrowLeft" ? 0.16 : 0),
      el + (e.key === "ArrowUp" ? 0.12 : e.key === "ArrowDown" ? -0.12 : 0)
    );
  };
  const script = (src) =>
    new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.append(s);
    });
  function fallback() {
    failed = true;
    $("#status").textContent = tr("三维视图不可用 · 查看重建动画", "3D unavailable · Watch reconstruction");
    $(".fallback").hidden = false;
    canvas.hidden = true;
    all(".panel button, .panel input, #view-reset").forEach((b) => (b.disabled = true));
    $(".fallback").onclick = () => showMedia(hero.src, tr("三维重建", "CAD reconstruction"), true);
  }
  const init = new IntersectionObserver(
    async (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      init.disconnect();
      try {
        await Promise.all([script("lib/three.min.js"), script("model/segments.js")]);
        await script("model/arm.js");
        scene = window.iArmScene(canvas);
        update();
        $(".fallback").hidden = true;
        new ResizeObserver(render).observe(canvas.parentElement);
      } catch {
        fallback();
      }
    },
    { rootMargin: "700px" }
  );
  init.observe(canvas);
  function translate() {
    for (const [node, zh, en] of phrases) node.textContent = english ? en : zh;
    document.documentElement.lang = english ? "en" : "zh-CN";
    document.title = tr("iArm · 多自由度线驱动机械臂 | Huijiang Wang", "iArm · Cable-driven robotic arm | Huijiang Wang");
    lang.querySelector("span").textContent = tr("EN", "中文");
    lang.setAttribute("aria-label", tr("Switch to English", "切换为中文"));
    modeCaption();
    updateVideos();
    if (failed) fallback();
    else if (scene?.schematic) render();
    scrollSpy();
  }
  lang.onclick = () => {
    english = !english;
    translate();
  };
  english = new URLSearchParams(location.search).get("lang") === "en";
  translate();
  update();
})();
