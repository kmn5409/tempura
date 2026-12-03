/* TEMPURA project page: data + small, dependency-free interactions.
   All numbers come from the main paper and supplementary as submitted (see internal/VERIFICATION.md).
   Data are inline (no fetch) so the page also works when opened from disk. */
"use strict";

/* ---------------- links: fill in at release ---------------- */
const LINKS = {
  paper: null,   // e.g. "https://arxiv.org/abs/XXXX.XXXXX"
  code: null,    // e.g. "https://github.com/OWNER/REPO"
  hf: null,      // e.g. "https://huggingface.co/OWNER/tempura"
};

/* ---------------- data ---------------- */
const BENCH = ["AoT-PPB", "VCR-MC", "TVBench", "PhysicalAI", "TOMATO", "MotionBench", "AoTBench", "Vinoground", "Avg-8"];
const BENCH_FULL = {
  "AoT-PPB": "AoT-PsyPhyBench", "VCR-MC": "VCR-Bench (MC)", "TVBench": "TVBench", "PhysicalAI": "PhysicalAI",
  "TOMATO": "TOMATO", "MotionBench": "MotionBench", "AoTBench": "AoTBench (V2T)", "Vinoground": "Vinoground", "Avg-8": "Average (8)",
};
// Table 1 (main paper), verbatim.
const T1 = {
  iv2: {
    label: "InternVideo2-Chat-8B", layer: "L11",
    native: [48.49, 30.98, 32.24, 37.15, 26.82, 35.61, 7.53, 23.00, 30.23],
    budgets: {
      "≈1M": [
        { name: "Frame-MLP", p: 1.06, v: [75.13, 33.73, 36.73, 43.16, 24.19, 40.29, 14.96, 28.60, 37.10] },
        { name: "LQCA", p: 1.09, v: [85.68, 34.51, 37.08, 39.21, 26.68, 38.97, 15.46, 27.60, 38.15] },
        { name: "Attn-Pool", p: 1.08, v: [84.20, 35.29, 36.90, 42.26, 27.76, 36.64, 13.96, 30.00, 38.38] },
      ],
      "≈4M": [
        { name: "Frame-MLP", p: 4.23, v: [78.14, 34.51, 36.47, 38.96, 27.22, 40.19, 9.94, 28.40, 36.73] },
        { name: "LQCA", p: 4.26, v: [76.13, 33.92, 37.00, 43.57, 25.61, 40.17, 15.16, 28.80, 37.55] },
      ],
      "≈11M": [
        { name: "Frame-MLP", p: 11.28, v: [81.41, 36.86, 34.82, 40.36, 25.13, 38.25, 14.06, 27.80, 37.34] },
        { name: "LQCA", p: 11.31, v: [87.94, 34.90, 34.58, 40.69, 26.28, 39.35, 9.54, 29.40, 37.84] },
      ],
    },
  },
  vc2: {
    label: "VideoChat2-Mistral-7B", layer: "L5",
    native: [48.49, 37.45, 35.69, 39.62, 25.20, 41.84, 2.31, 29.20, 32.48],
    budgets: { "≈4M": [
      { name: "Frame-MLP", p: 3.94, v: [66.83, 37.84, 40.22, 44.23, 26.48, 41.44, 12.55, 31.00, 37.58] },
      { name: "LQCA", p: 3.97, v: [52.26, 36.47, 39.67, 41.02, 26.42, 40.00, 10.74, 28.40, 34.37] },
    ] },
  },
  qwen: {
    label: "Qwen2.5-VL-7B", layer: "L15",
    native: [47.74, 43.92, 43.05, 46.87, 20.22, 50.47, 14.86, 27.40, 36.82],
    budgets: { "≈4M": [
      { name: "Frame-MLP (L15)", p: 3.74, v: [57.29, 42.55, 43.22, 48.76, 24.93, 48.53, 19.88, 33.80, 39.87] },
    ] },
  },
};
const ZERO_SHOT = [
  { name: "Qwen3-VL-8B-Instruct", v: [50.25, 48.63, 53.09, 53.29, 33.49, 59.73, 35.64, 40.00, 46.77] },
  { name: "VideoLLaMA3-7B", v: [50.00, 46.67, 45.95, 50.41, 28.23, 57.42, 29.82, 43.80, 44.04] },
  { name: "LLaVA-OneVision-2-8B", v: [47.74, 49.22, 51.76, 56.18, 32.82, 58.84, 40.26, 50.20, 48.38] },
];
const AUG = { name: "Attn-Pool + Aug.", p: 1.08, v: [88.20, 33.73, 38.03, 42.01, 27.36, 38.97, 13.76, 32.00, 39.26] };

/* ---------------- helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const fmt = (x) => x.toFixed(2);
const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k === "style") el.setAttribute("style", v);
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
}

/* ---------------- links ---------------- */
function initLinks() {
  $$("[data-link]").forEach((a) => {
    const url = LINKS[a.dataset.link];
    if (url) { a.href = url; a.classList.remove("soon"); const em = $("em", a); if (em) em.remove(); a.removeAttribute("aria-disabled"); }
    else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.title = "Coming soon"; }
  });
}

/* ---------------- nav highlighting ---------------- */
function initNav() {
  const bar = $(".topnav"), btn = $(".navtoggle"), cur = $(".navtoggle .current");
  const links = $$(".topnav nav a");
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const setOpen = (open) => { bar.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); };
  if (btn) {
    btn.addEventListener("click", () => setOpen(!bar.classList.contains("open")));
    links.forEach((l) => l.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    document.addEventListener("click", (e) => { if (!bar.contains(e.target)) setOpen(false); });
  }
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((l) => l.classList.remove("active"));
        const a = map.get(e.target.id);
        if (a) {
          a.classList.add("active");
          if (cur) cur.textContent = a.textContent;
          const menuMode = btn && getComputedStyle(btn).display !== "none";
          if (!menuMode) a.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion ? "auto" : "smooth" });
        }
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* ---------------- autoplay muted videos only while visible ---------------- */
const vio = "IntersectionObserver" in window ? new IntersectionObserver((ents) => {
  ents.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && !reduceMotion) { v.play().catch(() => {}); } else { v.pause(); }
  });
}, { threshold: 0.4 }) : null;
function watchVideo(v) { if (vio) vio.observe(v); }

/* ---------------- arrow-of-time illustration ---------------- */
const AOT_DEMOS = [
  { id: "pour", label: "Pouring", fwdIs: "B" },
  { id: "roll", label: "Rolling ball", fwdIs: "A" },
  { id: "tear", label: "Tearing", fwdIs: "B" },
];
function initAoTDemo() {
  const tabs = $("#aot-tabs"), stage = $("#aot-stage"), fb = $("#aot-feedback");
  if (!tabs) return;
  function show(i) {
    const d = AOT_DEMOS[i];
    $$(".chip", tabs).forEach((c, k) => c.setAttribute("aria-selected", k === i ? "true" : "false"));
    stage.classList.remove("revealed"); fb.textContent = "";
    const box = (letter) => {
      const isFwd = d.fwdIs === letter, kind = isFwd ? "forward" : "reversed";
      const v = h("video", { muted: "", loop: "", playsinline: "", preload: "metadata",
        poster: `static/img/aot_${d.id}_${kind}.jpg`, "aria-label": `Clip ${letter}` });
      v.muted = true;
      v.append(h("source", { src: `static/video/aot/${d.id}_${kind}.mp4`, type: "video/mp4" }));
      watchVideo(v);
      return h("div", { class: "clipbox" }, v, h("span", { class: "tag" }, `Clip ${letter}`),
        h("div", { class: "verdict " + (isFwd ? "fwd" : "rev") }, isFwd ? "▶ Forward (original recording)" : "◀ Reversed (same frames, backwards)"));
    };
    stage.querySelector(".duo").replaceChildren(box("A"), box("B"));
    stage.dataset.answer = d.fwdIs;
  }
  AOT_DEMOS.forEach((d, i) => tabs.append(h("button", { class: "chip", role: "tab", onclick: () => show(i) }, d.label)));
  $$(".pick", stage).forEach((b) => b.addEventListener("click", () => {
    const ok = b.dataset.pick === stage.dataset.answer;
    stage.classList.add("revealed");
    fb.textContent = ok ? "Correct! Most people find this easy." : `Not quite: clip ${stage.dataset.answer} is the original recording.`;
    fb.style.color = ok ? "var(--good)" : "var(--bad)";
  }));
  show(0);
}

/* ---------------- horizontal bar chart ---------------- */
function hbars(el, rows, { max = 100, chance = null } = {}) {
  const head = chance == null ? [] : [h("div", { class: "bar-row chance-head", "aria-hidden": "true" }, h("div", { class: "name" }),
    h("div", { class: "chance-axis" }, h("span", { style: `left:${(100 * chance) / max}%` }, `Chance (${chance}%)`)))];
  el.replaceChildren(...head, ...rows.map((r) => {
    if (r.group) return h("div", { class: "bar-group" }, r.group);
    const pct = (100 * r.v) / max;
    const txt = r.text ?? `${fmt(r.v)}%`, short = pct < 18;
    const fill = h("div", { class: `fill ${r.cls}`, style: `width:0%` }, short ? "" : txt);
    const track = h("div", { class: "track", role: "img", "aria-label": `${r.label}: ${txt}` }, fill);
    if (short) track.append(h("span", { class: "outlbl", style: `left:calc(${pct}% + 6px)` }, txt));
    if (chance != null) track.append(h("div", { class: "chance", style: `left:${(100 * chance) / max}%` }));
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = pct + "%"; }));
    return h("div", { class: "bar-row" }, h("div", { class: "name" }, r.labelNode || r.label), track);
  }));
}

function initMotivationChart() {
  const el = $("#chance-chart");
  if (!el) return;
  const rows = [
    ...ZERO_SHOT.map((m) => ({ label: m.name, v: m.v[0], cls: "other" })),
    { label: "Qwen2.5-VL-7B", v: T1.qwen.native[0], cls: "native" },
    { label: "VideoChat2-Mistral-7B", v: T1.vc2.native[0], cls: "native" },
    { label: "InternVideo2-Chat-8B", v: T1.iv2.native[0], cls: "native" },
  ];
  rows.push({ labelNode: h("span", {}, h("b", {}, "+ TEMPURA"), " (LQCA, 1.09M)"), label: "InternVideo2-Chat-8B + TEMPURA", v: 85.68, cls: "tempura" });
  hbars(el, rows, { max: 100, chance: 50 });
}

/* ---------------- evidence charts ---------------- */
function initEvidence() {
  const sw = $("#swap-chart");
  if (sw) hbars(sw, [
    { labelNode: h("span", {}, h("b", {}, "LQCA"), " · original"), label: "LQCA original", v: 85.68, cls: "tempura" },
    { labelNode: h("span", {}, "LQCA · ", h("b", {}, "swapped")), label: "LQCA swapped", v: 13.82, cls: "native" },
    { labelNode: h("span", {}, h("b", {}, "Frame-MLP"), " · original"), label: "Frame-MLP original", v: 75.13, cls: "tempura" },
    { labelNode: h("span", {}, "Frame-MLP · ", h("b", {}, "swapped")), label: "Frame-MLP swapped", v: 22.61, cls: "native" },
  ], { max: 100, chance: 50 });
  const ly = $("#layer-chart");
  if (ly) hbars(ly, [
    { label: "L5 (early)", v: 72.36, cls: "other" },
    { labelNode: h("b", {}, "L11 (probe-selected)"), label: "L11 (probe-selected)", v: 76.13, cls: "tempura" },
    { label: "L38 (final)", v: 51.76, cls: "native" },
  ], { max: 100, chance: 50 });
}

/* ---------------- qualitative gallery ---------------- */
const QUAL = [  // verified list; see internal/VERIFICATION.md
  { id: "clevrer_12261", cat: "motion", title: "Motion direction",
    q: "Which direction does the purple sphere move in the video?",
    opts: ["Down and to the left.", "Up and to the left.", "Down and to the right.", "Up and to the right."], gt: "B",
    native: { p: "D", raw: "The answer is D. Up and to the right." }, tempura: { p: "B", raw: "The answer is B. Up and to the left." },
    why: "Both models see the sphere rise; only TEMPURA gets the horizontal direction right.",
    src: "TVBench (Moving Direction) · video: CLEVRER video_12261 (CC0)" },
  { id: "clevrer_13825", cat: "motion", title: "Motion direction",
    q: "Which direction does the blue cube move in the video?",
    opts: ["Down and to the left.", "Up and to the left.", "Up and to the right.", "Down and to the right."], gt: "B",
    native: { p: "D", raw: "The answer is D. Down and to the right." }, tempura: { p: "B", raw: "The answer is B. Up and to the left." },
    why: "The native model reverses both components of the motion; TEMPURA identifies the correct direction.",
    src: "TVBench (Moving Direction) · video: CLEVRER video_13825 (CC0)" },
  { id: "pt_1604", cat: "order", title: "Event ordering",
    q: "In the video, after the lettuce is placed on the bread, what action does the operator take next?",
    opts: ["Cover the bread.", "Place the ham.", "Put on the tomato.", "Add cheese."], gt: "A",
    native: { p: "B", raw: "The answer is B. Place the ham." }, tempura: { p: "A", raw: "Answer: A. Cover the bread." },
    why: "Answering requires knowing which step follows another in a 35-second sandwich-making sequence.",
    src: "VCR-Bench (Fundamental Temporal Reasoning) · video: Perception Test video_1604 (CC BY 4.0)" },
  { id: "pt_10585", cat: "interaction", title: "Object interactions",
    q: "How many items in the video came into contact with the tomato on the table?",
    opts: ["0", "1", "2", "3"], gt: "A",
    native: { p: "B", raw: "The answer is B. 1" }, tempura: { p: "A", raw: "A. 0" },
    why: "An object passes close to the tomato without touching it; TEMPURA correctly answers that nothing made contact.",
    src: "VCR-Bench (Video Temporal Counting) · video: Perception Test video_10585 (CC BY 4.0)" },
  { id: "pt_9472", cat: "state", title: "State after an event",
    q: "In the video, after the black cloth bag is placed on the table, how many red books are completely or partially covered by the bag?",
    opts: ["1", "2", "3", "4"], gt: "B",
    native: { p: "A", raw: "The answer is A." }, tempura: { p: "B", raw: "The answer is 2", note: "parsed by matching the option text “2”" },
    why: "Requires tracking the scene after a specific event rather than describing a single frame.",
    src: "VCR-Bench (Video Temporal Counting) · video: Perception Test video_9472 (CC BY 4.0)" },
];

// Four diverse examples shown by default (motion, ordering, interactions, state); all on request.
const FEATURED = ["clevrer_12261", "pt_1604", "pt_10585", "pt_9472"];

function initGallery() {
  const grid = $("#qgrid"), chips = $("#qfilter");
  if (!grid) return;
  const letters = ["A", "B", "C", "D"];
  QUAL.forEach((e) => {
    const vid = h("video", { muted: "", loop: "", playsinline: "", controls: "", preload: "none", poster: `static/img/qual/${e.id}_poster.jpg`, "aria-label": e.title });
    vid.muted = true;
    vid.append(h("source", { src: `static/video/qual/${e.id}.mp4`, type: "video/mp4" }));
    const frames = h("img", { src: `static/img/qual/${e.id}_frames.jpg`, alt: "The 8 frames sampled by the model (resized and center-cropped as in evaluation)", loading: "lazy", hidden: "" });
    const tog = h("button", { class: "toggle", type: "button" }, "Model’s 8 frames");
    tog.addEventListener("click", () => {
      const showFrames = frames.hidden;
      frames.hidden = !showFrames; vid.hidden = showFrames;
      if (showFrames) vid.pause();
      tog.textContent = showFrames ? "Play video" : "Model’s 8 frames";
    });
    watchVideo(vid);
    const ans = (who, a, cls) => {
      const ok = a.p === e.gt;
      return h("div", { class: `ans ${ok ? "ok" : "no"}` }, h("span", { class: "who" }, who),
        `${ok ? "✓" : "✗"} ${a.p}. ${e.opts[letters.indexOf(a.p)]}`,
        h("span", { class: "raw" }, `“${a.raw}”${a.note ? " — " + a.note : ""}`));
    };
    const tags = [e.cat];
    grid.append(h("article", { class: "qcard", "data-tags": tags.join(" "), "data-featured": FEATURED.includes(e.id) ? "1" : "0" },
      h("div", { class: "media" }, vid, frames, h("span", { class: "badge" }, e.title), tog),
      h("div", { class: "body" },
        h("div", { class: "qtext" }, e.q),
        h("ol", {}, e.opts.map((o, i) => h("li", { class: letters[i] === e.gt ? "gt" : "" }, h("b", {}, letters[i] + "."), o, letters[i] === e.gt ? "  ← ground truth" : ""))),
        h("div", { class: "answers" }, ans("Native", e.native), ans("TEMPURA", e.tempura)),
        h("div", { class: "why" }, e.why),
        h("div", { class: "src" }, e.src))));
  });
  const cats = [["all", "All"], ["motion", "Motion direction"], ["order", "Event ordering"], ["interaction", "Object interactions"], ["state", "State"]];
  const cards = $$(".qcard", grid);
  const more = h("button", { class: "btn more-btn", type: "button" });
  let filter = "all", expanded = false;
  const render = () => {
    cards.forEach((c) => {
      const match = filter === "all" || c.dataset.tags.split(" ").includes(filter);
      c.hidden = !match || (filter === "all" && !expanded && c.dataset.featured !== "1");
    });
    more.hidden = filter !== "all";
    more.textContent = expanded ? "Show featured examples only" : `Show all ${cards.length} examples`;
  };
  more.addEventListener("click", () => {
    expanded = !expanded; render();
    if (!expanded) grid.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
  });
  grid.after(h("div", { class: "more-row" }, more));
  cats.forEach(([k, lbl]) => {
    const n = k === "all" ? cards.length : cards.filter((c) => c.dataset.tags.split(" ").includes(k)).length;
    chips.append(h("button", { class: "chip", type: "button", "aria-pressed": k === "all" ? "true" : "false", onclick: (ev) => {
      $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", "false"));
      ev.currentTarget.setAttribute("aria-pressed", "true");
      filter = k; render();
    } }, lbl, h("span", { class: "count" }, String(n))));
  });
  render();
}

/* ---------------- quantitative results ---------------- */
function initResults() {
  const chart = $("#bench-chart"), bbChips = $("#bb-chips"), budChips = $("#budget-chips"), legend = $("#res-legend");
  if (!chart) return;
  let bb = "iv2", budget = "≈1M";
  const colors = ["c1", "c2", "c3"];
  function render() {
    const cfg = T1[bb];
    const budgets = Object.keys(cfg.budgets);
    if (!budgets.includes(budget)) budget = budgets[0];
    budChips.replaceChildren(...budgets.map((b) => h("button", { class: "chip", "aria-pressed": b === budget ? "true" : "false", onclick: () => { budget = b; render(); } }, `${b} params`)));
    budChips.hidden = budgets.length < 2;
    const routers = cfg.budgets[budget];
    const series = [{ name: "Native (frozen)", cls: "native", v: cfg.native }, ...routers.map((r, i) => ({ name: `${r.name} (${r.p.toFixed(2)}M)`, cls: colors[routers.length === 1 ? 1 : i], v: r.v }))];
    legend.replaceChildren(...series.map((s) => h("span", {}, h("i", { class: `vbar ${s.cls}`, style: "display:inline-block;height:12px;width:12px;border-radius:3px" }), s.name)));
    chart.replaceChildren(...BENCH.map((b, j) => {
      const vals = series.map((s) => s.v[j]);
      const max = Math.max(...vals) * 1.18;
      const best = routers.reduce((a, r) => (r.v[j] > a.v[j] ? r : a), routers[0]);
      const d = best.v[j] - cfg.native[j];
      return h("div", { class: "bench" + (b === "Avg-8" ? " avg" : "") },
        h("h4", {}, BENCH_FULL[b]),
        h("div", { class: "vbars", role: "img", "aria-label": `${BENCH_FULL[b]}: ` + series.map((s) => `${s.name} ${fmt(s.v[j])}`).join(", ") },
          series.map((s) => { const bar = h("div", { class: `vbar ${s.cls}`, style: "height:0%" }, h("span", {}, s.v[j].toFixed(1)));
            requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.height = (100 * s.v[j]) / max + "%"; })); return bar; })),
        h("div", { class: "delta" }, "best router vs native: ", h("b", { class: d >= 0 ? "pos" : "neg" }, `${d >= 0 ? "+" : ""}${d.toFixed(2)}`)));
    }));
  }
  [["iv2", "InternVideo2-Chat-8B"], ["vc2", "VideoChat2-Mistral-7B"], ["qwen", "Qwen2.5-VL-7B"]].forEach(([k, lbl]) =>
    bbChips.append(h("button", { class: "chip", "aria-pressed": k === bb ? "true" : "false", onclick: (ev) => {
      bb = k; $$(".chip", bbChips).forEach((c) => c.setAttribute("aria-pressed", "false")); ev.currentTarget.setAttribute("aria-pressed", "true"); render();
    } }, lbl)));
  render();

  const lora = $("#lora-chart");
  // Avg-8 on InternVideo2-Chat-8B (main text Sec. 4; supp. Tables 11-12); LoRA r5 kept at the main-text 37.44 (ERRATA E4)
  const two = (a, b) => h("span", {}, a, h("small", { class: "sub" }, b));
  if (lora) hbars(lora, [
    { labelNode: two("Native (frozen)", "no training"), label: "Native InternVideo2-Chat-8B (frozen)", v: T1.iv2.native[8], cls: "native" },
    { group: "≈1M trainable parameters" },
    { labelNode: two(h("b", {}, "TEMPURA"), "LQCA · 1.09M"), label: "TEMPURA, LQCA, 1.09M parameters", v: 38.15, cls: "tempura" },
    { labelNode: two("LoRA", "rank 1 · 0.85M"), label: "LoRA rank 1, 0.85M parameters", v: 35.64, cls: "lora" },
    { group: "≈4M trainable parameters" },
    { labelNode: two(h("b", {}, "TEMPURA"), "LQCA · 4.26M"), label: "TEMPURA, LQCA, 4.26M parameters", v: 37.55, cls: "tempura" },
    { labelNode: two("LoRA", "rank 5 · 4.26M"), label: "LoRA rank 5, 4.26M parameters", v: 37.44, cls: "lora" },
  ], { max: 50 });

  // full table
  const tb = $("#t1-body");
  if (tb) {
    const row = (name, p, v, cls = "") => h("tr", { class: cls }, h("td", {}, name), h("td", {}, p), ...v.map((x) => h("td", {}, fmt(x))));
    const grp = (t) => h("tr", { class: "group" }, h("td", { colspan: "11" }, t));
    const rows = [grp("Off-the-shelf Video-MLLMs (zero-shot)"), ...ZERO_SHOT.map((m) => row(m.name, "–", m.v)),
      grp("InternVideo2-Chat-8B (TEMPURA routes from layer 11)"), row("Native (frozen)", "0.00", T1.iv2.native)];
    for (const [b, rs] of Object.entries(T1.iv2.budgets)) { rows.push(grp(`${b} trainable parameters`)); rs.forEach((r) => rows.push(row("+ " + r.name, r.p.toFixed(2), r.v, r.name === "LQCA" && b === "≈1M" ? "hl" : ""))); }
    rows.push(grp("Additional directional augmentation"), row("+ " + AUG.name, AUG.p.toFixed(2), AUG.v));
    rows.push(grp("VideoChat2-Mistral-7B (layer 5)"), row("Native (frozen)", "0.00", T1.vc2.native), ...T1.vc2.budgets["≈4M"].map((r) => row("+ " + r.name, r.p.toFixed(2), r.v)));
    rows.push(grp("Qwen2.5-VL-7B (fixed layer 15; four relay tokens)"), row("Native (frozen)", "0.00", T1.qwen.native), ...T1.qwen.budgets["≈4M"].map((r) => row("+ " + r.name, r.p.toFixed(2), r.v)));
    tb.replaceChildren(...rows);
  }
}

/* ---------------- BibTeX copy ---------------- */
function initCopy() {
  const b = $("#copy-bib");
  if (!b) return;
  b.addEventListener("click", async () => {
    const txt = $("#bibtex").innerText.replace(/^Copy\s*/, "");
    try { await navigator.clipboard.writeText(txt); b.textContent = "Copied!"; }
    catch (e) { const r = document.createRange(); r.selectNodeContents($("#bibtex-text")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected"; }
    setTimeout(() => { b.textContent = "Copy"; }, 1600);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (/[?&]noanim\b/.test(location.search)) {  // static rendering for screenshots
    document.documentElement.classList.add("noanim");
    $$("img[loading=lazy]").forEach((i) => i.setAttribute("loading", "eager"));
  }
  initLinks(); initNav(); initAoTDemo(); initMotivationChart(); initEvidence(); initGallery(); initResults(); initCopy();
  $$("video[data-watch]").forEach(watchVideo);
});
