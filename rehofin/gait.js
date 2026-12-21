"use strict";
// Gait and measurement charts. Data: assets/gait-data.js (firmware replay + clip VID_20160421_124608).
(() => {
  const data = window.RHEOFIN_GAIT;
  if (!data) return;
  const NS = "http://www.w3.org/2000/svg";
  const color = {
    j1: "#c73a64",
    j1Light: "#ed80a7",
    j2: "#364a88",
    j2Light: "#8aa2c4",
    fit: "#647283",
    grid: "#e3ebef",
    axis: "#9aabb8",
    text: "#526579",
    band: "#edf2f5",
  };
  const english = () => document.documentElement.lang === "en";
  const tr = (zh, en) => (english() ? en : zh);
  const fixed = (v, d) => (v == null ? "—" : v.toFixed(d));

  function node(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  }

  function nearest(xs, x) {
    let lo = 0,
      hi = xs.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] < x) lo = mid;
      else hi = mid;
    }
    return x - xs[lo] < xs[hi] - x ? lo : hi;
  }

  // Draw one line chart into host. spec: x, xDomain, yDomain, xTicks, yTicks, xLabel, yLabel,
  // series [{y, color, width, dash, hover}], bands [[x0, x1]], bandLabel, refs [{x, label, strong, side}], tip(i).
  function lineChart(host, spec) {
    host.textContent = "";
    const W = Math.max(280, host.clientWidth),
      narrow = W < 520,
      H = narrow ? 230 : 290;
    const m = { l: narrow ? 38 : 46, r: 12, t: 30, b: 42 };
    const pw = W - m.l - m.r,
      ph = H - m.t - m.b;
    const [x0, x1] = spec.xDomain,
      [y0, y1] = spec.yDomain;
    const sx = (v) => m.l + ((v - x0) / (x1 - x0)) * pw,
      sy = (v) => m.t + (1 - (v - y0) / (y1 - y0)) * ph;
    const svg = node("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": spec.label });
    host.appendChild(svg);
    for (const [a, b] of spec.bands || []) {
      node("rect", { x: sx(a), y: m.t, width: Math.max(1, sx(b) - sx(a)), height: ph, fill: color.band }, svg);
    }
    if (spec.bands?.length && spec.bandLabel) {
      const t = node("text", { x: sx(spec.bands[0][1]) + 4, y: m.t + 12, class: "small" }, svg);
      t.textContent = spec.bandLabel;
    }
    const ticks = narrow && spec.xTicksNarrow ? spec.xTicksNarrow : spec.xTicks;
    for (const v of spec.yTicks) {
      node("line", { x1: m.l, x2: W - m.r, y1: sy(v), y2: sy(v), stroke: color.grid, "stroke-width": 1 }, svg);
      const t = node("text", { x: m.l - 7, y: sy(v) + 4, "text-anchor": "end" }, svg);
      t.textContent = spec.yFmt ? spec.yFmt(v) : v;
    }
    node("line", { x1: m.l, x2: W - m.r, y1: m.t + ph, y2: m.t + ph, stroke: color.axis, "stroke-width": 1 }, svg);
    for (const v of ticks) {
      node("line", { x1: sx(v), x2: sx(v), y1: m.t + ph, y2: m.t + ph + 5, stroke: color.axis, "stroke-width": 1 }, svg);
      const t = node("text", { x: sx(v), y: m.t + ph + 19, "text-anchor": "middle" }, svg);
      t.textContent = spec.xFmt ? spec.xFmt(v) : v;
    }
    const xl = node("text", { x: m.l + pw / 2, y: H - 4, "text-anchor": "middle", class: "label" }, svg);
    xl.textContent = spec.xLabel;
    const yl = node("text", { x: 0, y: 13, class: "label" }, svg);
    yl.textContent = spec.yLabel;
    for (const r of spec.refs || []) {
      const X = sx(r.x);
      node("line", { x1: X, x2: X, y1: m.t, y2: m.t + ph, stroke: r.strong ? "#7e8fa0" : "#c3d0d8", "stroke-width": r.strong ? 1.5 : 1, "stroke-dasharray": "4 3" }, svg);
      const t = node("text", { x: X + (r.side === "left" ? -5 : 5), y: m.t + 12 + (r.row || 0) * 14, "text-anchor": r.side === "left" ? "end" : "start", class: r.strong ? "ref strong" : "ref" }, svg);
      t.textContent = r.label;
    }
    const clip = "c" + Math.random().toString(36).slice(2);
    node("rect", { x: m.l, y: m.t - 4, width: pw, height: ph + 8 }, node("clipPath", { id: clip }, svg));
    const lines = node("g", { "clip-path": `url(#${clip})` }, svg);
    for (const s of spec.series) {
      let d = "",
        pen = false;
      spec.x.forEach((xv, i) => {
        const v = s.y[i];
        if (v == null || xv < x0 || xv > x1) {
          pen = false;
          return;
        }
        d += (pen ? "L" : "M") + sx(xv).toFixed(1) + " " + sy(v).toFixed(1);
        pen = true;
      });
      node("path", { d, fill: "none", stroke: s.color, "stroke-width": s.width || 2, "stroke-dasharray": s.dash || "none", "stroke-linejoin": "round", "stroke-linecap": "round" }, lines);
    }
    // Hover layer: crosshair, dots on the hovered series and a tooltip.
    const hover = node("g", { visibility: "hidden" }, svg);
    const cross = node("line", { y1: m.t, y2: m.t + ph, stroke: "#8798a8", "stroke-width": 1 }, hover);
    const dots = spec.series.filter((s) => s.hover).map((s) => [s, node("circle", { r: 4.5, fill: s.color, stroke: "white", "stroke-width": 2 }, hover)]);
    const tip = document.createElement("div");
    tip.className = "tip";
    tip.hidden = true;
    host.appendChild(tip);
    const hit = node("rect", { x: m.l, y: 0, width: pw, height: H, fill: "transparent" }, svg);
    hit.addEventListener("pointermove", (e) => {
      const box = svg.getBoundingClientRect();
      const px = ((e.clientX - box.left) / box.width) * W;
      const xv = x0 + ((px - m.l) / pw) * (x1 - x0);
      const i = nearest(spec.x, Math.min(x1, Math.max(x0, xv)));
      const X = sx(spec.x[i]);
      cross.setAttribute("x1", X);
      cross.setAttribute("x2", X);
      for (const [s, dot] of dots) {
        const v = s.y[i];
        dot.setAttribute("visibility", v == null ? "hidden" : "visible");
        if (v != null) {
          dot.setAttribute("cx", X);
          dot.setAttribute("cy", sy(Math.min(y1, Math.max(y0, v))));
        }
      }
      hover.setAttribute("visibility", "visible");
      const [title, rows] = spec.tip(i);
      tip.textContent = "";
      const head = document.createElement("strong");
      head.textContent = title;
      tip.appendChild(head);
      for (const [c, name, value, dash] of rows) {
        const row = document.createElement("div");
        const sw = document.createElement("i");
        sw.style.borderTopColor = c;
        if (dash) sw.style.borderTopStyle = "dashed";
        const label = document.createElement("span");
        label.textContent = name;
        const val = document.createElement("b");
        val.textContent = value;
        row.append(sw, label, val);
        tip.appendChild(row);
      }
      tip.hidden = false;
      const scale = box.width / W,
        tw = tip.offsetWidth;
      let left = X * scale + 14;
      if (left + tw > box.width) left = X * scale - tw - 14;
      tip.style.left = Math.max(0, left) + "px";
      tip.style.top = m.t * scale + "px";
    });
    hit.addEventListener("pointerleave", () => {
      hover.setAttribute("visibility", "hidden");
      tip.hidden = true;
    });
  }

  function legend(host, items) {
    host.textContent = "";
    for (const [c, name, dash] of items) {
      const span = document.createElement("span");
      const sw = document.createElement("i");
      sw.style.borderTopColor = c;
      if (dash) sw.style.borderTopStyle = "dashed";
      span.append(sw, name);
      host.appendChild(span);
    }
  }

  // ---- Firmware gait replay ----
  const gait = data.gait,
    times = gait.modes.sweep.j1.map((_, i) => i * gait.dt);
  const notes = {
    sweep: [
      "最早的扫摆程序（2016-03-16），也是 4 月 21 日泳池视频里运行的步态。J1 扫完一侧后停住，J2 再扫，两关节轮流运动。",
      "The earliest sweep program (16 March 2016), and the gait running in the 21 April pool clips. J1 sweeps across and stops, then J2 sweeps, so the joints take turns.",
    ],
    slow: [
      "指令摆幅 ±40°。Servo 库每 20 ms 才刷新一次，端点那次写入常被跳过，关节大多停在约 ±38°。",
      "Commanded to ±40°. The Servo library refreshes only every 20 ms, so the write at each end is often skipped and the joints mostly rest near ±38°.",
    ],
    normal: [
      "指令转速 333°/s 高于舵机空载额定的 300°/s，模型中舵机略落后于指令，但仍能走满 ±30°。",
      "The commanded 333°/s is faster than the servo's no-load rating of 300°/s, so in the model the servo trails the command but still reaches ±30°.",
    ],
    fast: [
      "6° 步长不能整除 40°：每次扫摆停在约 ±16°，下一次扫摆开始时先跳 4° 到 ±20°。结束时的回中循环条件写反（113 ≤ 93 恒不成立），尾部会停在偏离中位约 16° 处。",
      "The 6° step does not divide 40°: each sweep stops near ±16°, and the next one starts with a 4° jump to ±20°. The loop meant to re-centre the tail never runs (its condition, 113 ≤ 93, is never true), so the tail stops about 16° off centre.",
    ],
  };
  let mode = "sweep";
  function drawGait() {
    const g = gait.modes[mode];
    lineChart(document.getElementById("gait-chart"), {
      label: tr("两个关节的指令角与模型预测角随时间变化", "Commanded and modelled joint angles over time"),
      x: times,
      xDomain: [0, 2000],
      yDomain: [-45, 45],
      xTicks: [0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000],
      xTicksNarrow: [0, 500, 1000, 1500, 2000],
      yTicks: [-40, -20, 0, 20, 40],
      yFmt: (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + "°",
      xLabel: tr("时间（ms，自 J1 指令最大值起）", "Time from commanded J1 maximum (ms)"),
      yLabel: tr("关节角（相对中位）", "Joint angle from neutral"),
      series: [
        { y: g.cmd1, color: color.j1Light, width: 1.5, dash: "5 4" },
        { y: g.cmd2, color: color.j2Light, width: 1.5, dash: "5 4" },
        { y: g.j1, color: color.j1, width: 2, hover: true },
        { y: g.j2, color: color.j2, width: 2, hover: true },
      ],
      tip: (i) => [
        `t = ${times[i].toFixed(0)} ms`,
        [
          [color.j1, tr("J1 模型", "J1 model"), fixed(g.j1[i], 1) + "°"],
          [color.j1Light, tr("J1 指令", "J1 command"), g.cmd1[i] + "°", true],
          [color.j2, tr("J2 模型", "J2 model"), fixed(g.j2[i], 1) + "°"],
          [color.j2Light, tr("J2 指令", "J2 command"), g.cmd2[i] + "°", true],
        ],
      ],
    });
    legend(document.getElementById("gait-key"), [
      [color.j1, "J1"],
      [color.j2, "J2"],
      ["#7e8fa0", tr("实线：舵机运动（模型）", "Solid: servo motion (model)")],
      ["#7e8fa0", tr("虚线：固件指令（回放）", "Dashed: firmware command (replay)"), true],
    ]);
    document.getElementById("gait-note").textContent = tr(...notes[mode]);
  }

  // ---- Pool trial, clip of 21 April 2016 ----
  const clip = data.clip,
    stats = clip.stats;
  let view = "spectrum";
  function drawTrial() {
    const host = document.getElementById("trial-chart"),
      key = document.getElementById("trial-key"),
      note = document.getElementById("trial-note");
    if (view === "spectrum") {
      lineChart(host, {
        label: tr("尾鳍与前舱摆动的频谱", "Spectrum of the fin-tip and forebody motion"),
        x: clip.freq,
        xDomain: [0.3, 2.6],
        yDomain: [0, 1.2],
        xTicks: [0.5, 1, 1.5, 2, 2.5],
        yTicks: [0, 0.5, 1],
        xFmt: (v) => v.toFixed(1),
        yFmt: (v) => v.toFixed(1),
        xLabel: tr("频率（Hz）", "Frequency (Hz)"),
        yLabel: tr("功率（归一化）", "Power (normalised)"),
        refs: [
          { x: 0.794, label: tr("扫摆 0.79", "sweep 0.79"), strong: true, side: "left" },
          { x: 0.927, label: tr("慢速 0.93", "slow 0.93"), row: 1 },
          { x: 1.282, label: tr("常速 1.28", "normal 1.28") },
          { x: 2.385, label: tr("快速 2.39", "fast 2.39"), side: "left" },
        ],
        series: [
          { y: clip.pTip, color: color.j2, hover: true },
          { y: clip.pYaw, color: color.j1, hover: true },
        ],
        tip: (i) => [
          `f = ${clip.freq[i].toFixed(2)} Hz`,
          [
            [color.j2, tr("尾鳍尖横摆", "Fin-tip offset"), clip.pTip[i].toFixed(2)],
            [color.j1, tr("前舱航向", "Forebody heading"), clip.pYaw[i].toFixed(2)],
          ],
        ],
      });
      legend(key, [
        [color.j2, tr("尾鳍尖横向偏移", "Fin-tip lateral offset")],
        [color.j1, tr("前舱航向（反冲摆动）", "Forebody heading (recoil yaw)")],
        ["#7e8fa0", tr("固件指令频率", "Commanded frequencies"), true],
      ]);
      note.textContent = tr(
        `实测（视频追踪）。峰值 ${stats.fTip.toFixed(2)} Hz，频率分辨率约 ${stats.res.toFixed(2)} Hz；竖线为各固件模式的指令频率。`,
        `Measured by video tracking. Peak at ${stats.fTip.toFixed(2)} Hz, resolution about ${stats.res.toFixed(2)} Hz. Dashed lines mark the commanded frequencies of the firmware modes.`,
      );
    } else if (view === "distance") {
      const [k, b] = clip.fit,
        fit = clip.t.map((t) => k * t + b);
      lineChart(host, {
        label: tr("相对池底的前进距离", "Distance swum relative to the pool floor"),
        x: clip.t,
        xDomain: [0, 14],
        yDomain: [-100, 360],
        xTicks: [0, 2, 4, 6, 8, 10, 12, 14],
        yTicks: [-100, 0, 100, 200, 300],
        yFmt: (v) => (v < 0 ? "−" + Math.abs(v) : v),
        xLabel: tr("时间（s，自放入水中起）", "Time from release (s)"),
        yLabel: tr("前进距离（mm）", "Forward distance (mm)"),
        bands: clip.lost,
        bandLabel: tr("追踪丢失", "tracking lost"),
        series: [
          { y: fit, color: color.fit, width: 1.5, dash: "6 4" },
          { y: clip.x, color: color.j2, hover: true },
        ],
        tip: (i) => [
          `t = ${clip.t[i].toFixed(2)} s`,
          [
            [color.j2, tr("前进距离", "Distance"), fixed(clip.x[i], 0) + " mm"],
            [color.fit, tr("线性拟合", "Linear fit"), fit[i].toFixed(0) + " mm", true],
          ],
        ],
      });
      legend(key, [
        [color.j2, tr("实测前进距离", "Measured distance")],
        [color.fit, tr(`线性拟合 ${(k / 10).toFixed(1)} cm/s`, `Linear fit, ${(k / 10).toFixed(1)} cm/s`), true],
      ]);
      note.textContent = tr(
        `实测。平均游速 ${stats.U.toFixed(1)} cm/s（95% 区间 ${stats.Ulo.toFixed(1)}–${stats.Uhi.toFixed(1)} cm/s），约 ${stats.UBL.toFixed(2)} 倍体长每秒。`,
        `Measured. Mean speed ${stats.U.toFixed(1)} cm/s (95% interval ${stats.Ulo.toFixed(1)}–${stats.Uhi.toFixed(1)} cm/s), about ${stats.UBL.toFixed(2)} body lengths per second.`,
      );
    } else {
      lineChart(host, {
        label: tr("尾鳍尖相对前舱轴线的横向偏移", "Fin-tip offset from the forebody axis"),
        x: clip.t,
        xDomain: [0, 14],
        yDomain: [-60, 90],
        xTicks: [0, 2, 4, 6, 8, 10, 12, 14],
        yTicks: [-50, 0, 50],
        yFmt: (v) => (v < 0 ? "−" + Math.abs(v) : v),
        xLabel: tr("时间（s，自放入水中起）", "Time from release (s)"),
        yLabel: tr("横向偏移（mm，图像平面）", "Lateral offset (mm, image plane)"),
        bands: clip.lost,
        bandLabel: tr("追踪丢失", "tracking lost"),
        series: [{ y: clip.tip, color: color.j2, hover: true }],
        tip: (i) => [`t = ${clip.t[i].toFixed(2)} s`, [[color.j2, tr("横向偏移", "Offset"), fixed(clip.tip[i], 0) + " mm"]]],
      });
      legend(key, []);
      note.textContent = tr(
        "实测。斜视角拍摄会使摆幅产生透视缩短，这条曲线只适合看节奏，不宜读绝对摆幅。",
        "Measured. The oblique view foreshortens the stroke, so read this trace for timing, not for absolute amplitude.",
      );
    }
  }

  function bindTabs(selector, set) {
    const buttons = [...document.querySelectorAll(selector)];
    buttons.forEach((b) => {
      b.addEventListener("click", () => {
        buttons.forEach((o) => o.setAttribute("aria-pressed", o === b));
        set(b.dataset.key);
      });
    });
  }
  bindTabs("#gait-modes button", (k) => {
    mode = k;
    drawGait();
  });
  bindTabs("#trial-views button", (k) => {
    view = k;
    drawTrial();
  });

  let width = 0;
  function redraw(force) {
    const w = document.getElementById("gait-chart").clientWidth;
    if (!force && w === width) return;
    width = w;
    drawGait();
    drawTrial();
  }
  new ResizeObserver(() => redraw(false)).observe(document.getElementById("gait"));
  new MutationObserver(() => redraw(true)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  redraw(true);
})();
