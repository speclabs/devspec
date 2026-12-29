/* The scene of the playground: the line, its signals, the train with its boxes, and the agent on the platform.
   It draws the state it is given and decides nothing. */
window.devspecScene = (() => {
  "use strict";

  const { steps } = window.DEVSPEC_ROUTES;
  const { LINES, ENDS } = window.devspecRules;
  const { host } = window.devspecSite;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const FIRST = 420;
  const GAP = 430;
  const RAIL = 212;
  const HEIGHT = 240;
  const svg = $("scene-svg");
  const scene = $("scene");
  let layers = {};
  let stations = {};
  let wagons = new Map();
  let drawn = null;
  let trainX = FIRST;

  function shape(tag, attributes, parent, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (text !== undefined) node.textContent = text;
    parent?.append(node);
    return node;
  }

  const xOf = (line, stop) => FIRST + Math.max(0, LINES[line].indexOf(stop)) * GAP;
  const worldWidth = (line) => FIRST + (LINES[line].length - 1) * GAP + 330;

  function pattern(parent, id, width, height, draw) {
    const node = shape("pattern", { id, width, height, patternUnits: "userSpaceOnUse" }, parent);
    draw(node);
  }

  function buildLine(line) {
    drawn = line;
    svg.replaceChildren();
    stations = {};
    wagons = new Map();
    const defs = shape("defs", {}, svg);
    pattern(defs, "tiles", 40, 40, (tile) => shape("path", { d: "M40 0H0V40", class: "seam" }, tile));
    pattern(defs, "sleepers", 26, 12, (tile) => shape("rect", { width: 14, height: 7, class: "sleeper" }, tile));
    const left = -1600;
    const wide = worldWidth(line) + 3200;
    shape("rect", { x: left, y: 0, width: wide, height: HEIGHT, fill: "url(#tiles)" }, svg);
    shape("rect", { x: left, y: RAIL + 12, width: wide, height: 60, class: "ground" }, svg);
    shape("rect", { x: left, y: RAIL + 4, width: wide, height: 7, fill: "url(#sleepers)" }, svg);
    const end = xOf(line, LINES[line].at(-1)) + 182;
    shape("rect", { x: left, y: RAIL, width: (LINES[line].at(-1) === "story" ? wide : end - left), height: 5, class: "rail" }, svg);

    for (const stop of LINES[line]) {
      const x = xOf(line, stop);
      const isEnd = stop in ENDS;
      const group = shape("g", { class: `station${isEnd ? " station-end" : ""}`, transform: `translate(${x} 0)` }, svg);
      const width = Math.max(150, stop.length * 12.5 + 40, (isEnd ? ENDS[stop] : steps[stop].about).length * 7.6 + 36);
      shape("rect", { x: -width / 2 + 16, y: 84, width: 6, height: RAIL - 84, class: "post" }, group);
      shape("rect", { x: width / 2 - 22, y: 84, width: 6, height: RAIL - 84, class: "post" }, group);
      shape("rect", { x: -190, y: RAIL - 14, width: 334, height: 14, class: "platform" }, group);
      shape("rect", { x: -width / 2, y: 26, width, height: 62, rx: 4, class: "board" }, group);
      shape("text", { x: 0, y: 51, class: "board-name", "text-anchor": "middle" }, group, stop);
      const about = shape("text", { x: 0, y: 70, class: "board-about", "text-anchor": "middle" }, group, isEnd ? ENDS[stop] : steps[stop].about);
      if (isEnd) shape("path", { d: `M176 ${RAIL - 34}h12v34h-12zM160 ${RAIL - 32}h16v12h-16z`, class: "buffer" }, group);
      else {
        const signal = shape("g", { class: "signal", transform: "translate(160 0)" }, group);
        shape("rect", { x: -3, y: 78, width: 6, height: RAIL - 78, class: "post" }, signal);
        shape("rect", { x: -11, y: 118, width: 22, height: 60, rx: 5, class: "lamps" }, signal);
        for (const [name, cy] of [["stop", 129], ["ready", 148], ["go", 167]]) shape("circle", { cx: 0, cy, r: 7, class: `lamp lamp-${name}` }, signal);
        const arm = shape("g", { class: "arm" }, signal);
        shape("path", { d: "M4 -8h-52v16h52z", class: "arm-blade" }, arm);
        shape("path", { d: "M-38 -8h9v16h-9z", class: "arm-stripe" }, arm);
        shape("circle", { cx: 0, cy: 0, r: 5, class: "arm-pin" }, arm);
      }
      const word = isEnd ? null : shape("text", { x: 175, y: 103, class: "signal-word" }, group, "");
      shape("rect", { x: -width / 2 + 10, y: 78, width: width - 20, height: 4, class: "bar-track" }, group);
      const bar = shape("rect", { x: -width / 2 + 10, y: 78, width: 0, height: 4, class: "bar" }, group);
      stations[stop] = { group, about, word, bar, room: width - 20 };
    }

    const agent = shape("g", { class: "worker" }, svg);
    drawAgent(agent);
    const train = shape("g", { class: "train" }, svg);
    layers = { agent, train, wagons: shape("g", {}, train), engine: shape("g", { class: "engine" }, train) };
    const { engine } = layers;
    shape("path", { d: "M-92 -17V-64H46Q74 -64 82 -34L85 -17Z", class: "engine-body" }, engine);
    shape("path", { d: "M52 -56Q66 -55 72 -38H52Z", class: "engine-window" }, engine);
    shape("path", { d: "M79 -26H85L86 -17H79Z", class: "engine-light" }, engine);
    shape("rect", { x: -85, y: -57, width: 130, height: 22, rx: 2, class: "blind" }, engine);
    layers.blind = shape("text", { x: -20, y: -41.5, class: "blind-text", "text-anchor": "middle" }, engine);
    layers.number = shape("text", { x: -20, y: -21.5, class: "engine-number", "text-anchor": "middle" }, engine);
    for (const x of [-72, -46, 30, 56]) wheel(engine, x, 10);
  }

  /* What each agent host looks like while it works: a fictional picture, drawn for this site. None of them is a
     logo or resembles one. A part with a name of its own moves by itself, such as the propeller of the plane. */
  const AGENTS = {
    all: { fill: "#e3e8ec", words: ["Thinking", "Checking", "Sorting", "Weighing"], spinner: "◐◓◑◒", picture: [ // A signpost.
      ["line", "M0 -15V15M-6 15H6"], ["fill sign-right", "M-3 -13H9L14 -8.5L9 -4H-3Z"], ["fill sign-left", "M3 -1H-9L-14 3.5L-9 8H3Z"]] },
    claude: { fill: "#bcd9f7", words: ["Thinking", "Pondering", "Musing", "Puzzling"], spinner: "·✢✳✶✻✽✻✶✳✢", picture: [ // A quill.
      ["fill", "M12 -14C-1 -13 -9 -5 -9 6V8H-7C4 8 11 0 12 -14Z"], ["line", "M6 -7L-13 13M-3 13H11"]] },
    cursor: { fill: "#ffe28a", words: ["Thinking", "Tracing", "Shaping", "Pointing"], spinner: "▌▌▌ ▌▌▌ ", picture: [ // A lighthouse.
      ["fill beam-left", "M-4 -8L-15 -13V-3Z"], ["fill beam-right", "M4 -8L15 -13V-3Z"], ["paper", "M-6 15L-4 -4H4L6 15Z"], ["line", "M-5 3H5M-5.5 9H5.5"],
      ["paper", "M-4 -11H4V-4H-4Z"], ["line", "M-7 -4H7M-6 -11L0 -16L6 -11Z"]] },
    gemini: { fill: "#bfe6b6", words: ["Thinking", "Exploring", "Pairing", "Mapping"], spinner: "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏", picture: [ // A telescope.
      ["line", "M0 1L-8 15M0 1L8 15M0 1V13"], ["fill tube", "M-14 1L-12 6L3 0L4 3L14 -1L10 -12L0 -8L1 -5Z"]] },
    copilot: { fill: "#ffc98f", words: ["Thinking", "Navigating", "Charting", "Steering"], spinner: "○◔◑◕●◕◑◔", picture: [ // A small plane.
      ["line", "M0 -10V-3M7 -10V-3M3 6V9"], ["fill", "M-15 -9H-11L-6 -3H8Q12 -3 12 1.5Q12 6 8 6H-3Q-12 5 -15 -9Z"], ["fill", "M-4 -13H11V-9.5H-4Z"],
      ["paper", "M0 11.5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z"], ["line propeller", "M15.5 -6V9"]] },
    antigravity: { fill: "#ffb3a6", words: ["Thinking", "Floating", "Orbiting", "Lifting"], spinner: "▁▂▃▄▅▆▅▄▃▂", picture: [ // A hot-air balloon.
      ["fill", "M0 -16C8 -16 12 -11 12 -5C12 1 6 4 4 8H-4C-6 4 -12 1 -12 -5C-12 -11 -8 -16 0 -16Z"], ["line", "M-3 -15.5C-7 -8 -5 2 -2 8M3 -15.5C7 -8 5 2 2 8"], ["paper", "M-4 11.5H4V16H-4Z"]] },
    codex: { fill: "#f4c3d9", words: ["Thinking", "Reasoning", "Drafting", "Untangling"], spinner: "◜◠◝◞◡◟", picture: [ // An open book.
      ["fill", "M0 -8C-4 -12 -9 -12 -14 -11V9C-9 8 -4 8 0 12C4 8 9 8 14 9V-11C9 -12 4 -12 0 -8Z"], ["line", "M0 -8V12M-10 -5H-5M-10 0H-5M5 -5H10M5 0H10"]] },
  };

  function drawBadge(parent) {
    const { picture, fill } = AGENTS[host().id];
    const mark = shape("g", {}, parent);
    shape("rect", { x: -20, y: -20, width: 40, height: 40, rx: 9, class: "badge-shape", fill: "#fff" }, mark);
    const live = shape("g", { class: `live live-${host().id}` }, mark);
    for (const [look, d] of picture) {
      const [kind, part] = look.split(" ");
      shape("path", { d, class: `${kind === "line" ? "badge-lines" : "badge-shape"} badge-fine${part ? ` part-${part}` : ""}`, ...(kind === "line" ? {} : { fill: kind === "paper" ? "#fff" : fill }) }, live);
    }
  }

  /** The thinking word for a moment of work; it changes with the step and with the agent host. */
  function thinking(line, stop, moment) {
    const { words } = AGENTS[host().id];
    return words[(Math.max(0, LINES[line].indexOf(stop)) + moment) % words.length];
  }

  const spinner = () => [...AGENTS[host().id].spinner];

  /* The agent steps onto the platform to work, asks its question, and rides along to the next stop. */
  function drawAgent(agent) {
    const stepping = shape("g", { class: "stepping" }, agent);
    drawBadge(shape("g", { transform: "translate(0 -24)" }, stepping));
    const bubble = shape("g", { class: "bubble", transform: "translate(0 -62)" }, agent);
    shape("circle", { r: 11 }, bubble);
    shape("text", { y: 6, "text-anchor": "middle" }, bubble, "?");
  }

  function drawHead() {
    const box = shape("svg", { viewBox: "-25 -25 50 50", class: "head-badge" });
    drawBadge(box);
    $("agent-badge").replaceChildren(box);
  }

  function wheel(parent, x, r) {
    const group = shape("g", { transform: `translate(${x} ${-r})` }, parent);
    const turning = shape("g", { class: "wheel" }, group);
    turning.radius = r;
    shape("circle", { r, class: "tyre" }, turning);
    shape("path", { d: `M0 ${-r + 3}V${r - 3}M${-r + 3} 0H${r - 3}`, class: "spokes" }, turning);
  }

  /* A page flies from the train to the agent when it reads, and back into the newest box when it writes. */
  function sendPage(stop, writes) {
    if (calm.matches || document.visibilityState !== "visible") return;
    const agent = [xOf(drawn, stop) + 115, RAIL - 50];
    const train = [trainX + (wagons.size || writes ? -150 : -20), RAIL - 44];
    const [from, to] = writes ? [agent, train] : [train, agent];
    const page = shape("g", { class: "page" }, svg);
    shape("path", { d: "M-7 -9H3L7 -5V9H-7Z" }, page);
    shape("path", { d: "M-4 -2H4M-4 2H4M-4 6H1" }, page);
    const at = ([x, y], turn, size) => ({ transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size})` });
    const top = [(from[0] + to[0]) / 2, RAIL - 122];
    page.animate([{ ...at(from, 0, 0.5), opacity: 0 }, { ...at([from[0] * 0.8 + top[0] * 0.2, from[1] * 0.45 + top[1] * 0.55], -14, 1), opacity: 1, offset: 0.2 }, { ...at(top, 8, 1.1), offset: 0.5 },
      { ...at([to[0] * 0.8 + top[0] * 0.2, to[1] * 0.45 + top[1] * 0.55], 20, 1), opacity: 1, offset: 0.8 }, { ...at(to, 4, 0.5), opacity: 0 }], { duration: 760, easing: "ease-in-out" }).finished.catch(() => {}).then(() => page.remove());
  }

  /* The newest file rides next to the engine, so it is in view on a phone as well. While the agent writes a new file,
     the wagons make room, a flat wagon rolls out, and a crane lowers the box onto it. */
  function drawWagons(files, writing) {
    let loading = 0;
    if (writing) for (const wagon of wagons.values()) wagon.classList.remove("is-loading");
    const names = new Set(files.map((file) => file.name));
    for (const [name, wagon] of wagons) if (!names.has(name)) { wagon.remove(); wagons.delete(name); }
    let edge = -100;
    for (const { name, mark } of files.toReversed()) {
      const width = Math.round(name.length * 7.7 + 24);
      let wagon = wagons.get(name);
      if (!wagon) {
        wagon = shape("g", { class: "wagon" }, layers.wagons);
        const flat = shape("g", { class: "wagon-flat" }, wagon);
        shape("path", { d: `M0 -20h10`, class: "coupling" }, flat);
        shape("path", { d: `M${-width} -18H0`, class: "wagon-floor" }, flat);
        const box = shape("g", { class: "wagon-box" }, wagon);
        shape("path", { d: `M${-width / 2} -300V-84M${-width + 10} -58L${-width / 2} -84L-10 -58`, class: "crane" }, box);
        shape("rect", { x: -width, y: -58, width, height: 41, rx: 3, class: "wagon-body" }, box);
        shape("text", { x: -width / 2, y: -32, class: "wagon-name", "text-anchor": "middle" }, box, name);
        wheel(flat, -18, 9);
        wheel(flat, -width + 18, 9);
        if (writing) {
          wagon.classList.add("is-loading");
          wagon.style.setProperty("--turn", `${loading * 170}ms`);
          loading += 1;
        }
        wagons.set(name, wagon);
      }
      wagon.style.transform = `translateX(${edge}px)`;
      wagon.classList.toggle("is-new", mark === "new");
      wagon.classList.toggle("is-updated", mark === "updated");
      edge -= width + 10;
    }
  }

  function placeTrain(x) {
    trainX = x;
    layers.train.setAttribute("transform", `translate(${x.toFixed(1)} ${RAIL})`);
    for (const node of layers.train.querySelectorAll(".wheel")) node.setAttribute("transform", `rotate(${((x / node.radius) * 57.3).toFixed(1)})`);
    // The scene grows with the text size, on a large monitor or when the reader enlarges the text.
    const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    const width = (scene.clientWidth || 1200) / scale;
    const spare = worldWidth(drawn) - width;
    const wanted = x - width * (width < 700 ? 0.48 : 0.6);
    const view = spare > 0 ? Math.max(0, Math.min(spare, wanted)) : spare / 2;
    svg.setAttribute("viewBox", `${view.toFixed(1)} 0 ${width.toFixed(1)} ${HEIGHT}`);
  }

  /* What the signal at the current station says. Position, angle and the word say it as well as the colour. */
  const SIGNALS = { stop: ["Stop", "stop"], ready: ["Ready", "ready"], go: ["Go", "go"] };

  function setSignal(stop, signal) {
    const { group, word } = stations[stop];
    for (const name of Object.keys(SIGNALS)) group.classList.toggle(`shows-${name}`, name === signal);
    if (word) word.textContent = signal ? SIGNALS[signal][1] : "";
  }

  function setProgress(stop, part, word) {
    const { group, bar, room, about } = stations[stop];
    group.classList.toggle("is-working", part !== null);
    bar.setAttribute("width", ((part ?? 0) * room).toFixed(1));
    if (part !== null && !(stop in ENDS)) about.textContent = `${word}…`;
  }

  function dress(state, phase = "ask") {
    const { line, stop, record, blocker, session, closed } = state;
    const here = LINES[line].indexOf(stop);
    LINES[line].forEach((name, index) => {
      const { group, about } = stations[name];
      const blocked = index === here && Boolean(blocker);
      group.classList.toggle("is-here", index === here);
      setProgress(name, null);
      setSignal(name, index < here ? "go" : index > here ? null : { ask: "stop", work: "stop", save: "ready", leave: "go" }[phase]);
      group.classList.toggle("is-blocked", blocked);
      about.textContent = blocked ? "waiting for you" : name in ENDS ? ENDS[name] : steps[name].about;
    });
    layers.agent.setAttribute("transform", `translate(${xOf(line, stop) + 115} ${RAIL - 14})`);
    const atWork = phase === "work" || phase === "save";
    layers.agent.setAttribute("class", `worker${atWork ? " is-busy" : ""}${phase === "leave" || !session || stop in ENDS ? " is-aboard" : ""}${phase === "ask" ? " is-asking" : ""}`);
    $("agent-badge").classList.toggle("is-busy", atWork);
    scene.classList.toggle("is-dark", !session);
    scene.classList.toggle("is-withdrawn", closed === "withdrawn");
    const label = line === "share" ? "your branch" : record ? `next: ${record.next.replace("devspec.", "")}` : "no record yet";
    layers.blind.textContent = label;
    layers.blind.style.fontSize = label.length > 16 ? "10px" : "13px";
    layers.number.textContent = line === "share" ? "" : record?.kind === "foundation" ? "setup" : record?.id.match(/^(QF-)?\d+/)[0] ?? "";
    scene.classList.toggle("is-active", atWork || phase === "leave");
    scene.classList.toggle("is-leaving", phase === "leave");
    drawWagons(state.files, phase === "save");
  }

  function drawScene(state) {
    if (drawn !== state.line) buildLine(state.line);
    dress(state);
    placeTrain(xOf(state.line, state.stop));
    const carried = state.files.map((file) => file.name);
    const where = state.closed ? "The work is closed as withdrawn" : state.stop in ENDS ? `The train has reached ${state.stop}` : `The train stands at ${state.stop}. The signal is at stop${state.blocker ? ", because a question is open" : ""}`;
    svg.setAttribute("aria-label", `${where}. ${carried.length ? `It carries ${carried.join(", ")}.` : "It carries no files yet."}`);
  }

  new ResizeObserver(() => { if (drawn) placeTrain(trainX); }).observe(scene);

  return {
    FIRST, SIGNALS, shape, xOf, buildLine, dress, drawScene, drawHead, placeTrain, sendPage, setProgress, thinking, spinner,
    shows: (line) => drawn === line,
    forget: () => { drawn = null; }, // The next drawing starts from an empty line.
    isLeaving: () => scene.classList.contains("is-leaving"),
    boxesLoading: () => svg.querySelectorAll(".is-loading").length,
  };
})();
