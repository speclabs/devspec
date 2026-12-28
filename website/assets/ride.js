/* The playground: you answer an agent, and a train carries the record along the route.
   The rules come from the contract transitions in routes.js. */
(() => {
  "use strict";

  const { transitions, steps, scenarios } = window.DEVSPEC_ROUTES;
  const { host, typed, element, show, copyButton, onChange } = window.devspecSite;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- The rules: what can happen, and what it does to the record ---------- */

  const LINES = {
    work: ["story", "refine", "tasks", "implement", "review", "complete"],
    bug: ["investigate", "quickfix", "complete"],
    small: ["quickfix", "complete"],
    existing: ["extract", "story"],
    new: ["projectcontext", "techstack", "codebase-structure", "coding-standards", "rules", "story"],
    share: ["commit", "pullrequest", "postmerge", "ready"],
  };
  const ENDS = { complete: "nothing left to run", ready: "for the next change" };
  const FOUNDATION = ["extract", ...LINES.new.slice(0, -1)];
  const QF = "QF-26122901";

  const workItem = (number, slug) => ({
    kind: "work", id: `${number}-${slug}`, stage: "intake", run: "active", scope_revision: 1,
    planned_revision: "none", implemented_revision: "none", reviewed_revision: "none", resume: "none", next: "devspec.story",
  });
  const quickfix = (slug) => ({ kind: "quickfix", id: `${QF}-${slug}`, stage: "triage", run: "active", last: "none", resume: "none", next: "devspec.quickfix" });
  const foundation = (command) => ({ kind: "foundation", command: `devspec.${command}`, stage: "foundation", run: "active", resume: "none", next: `devspec.${command}` });

  function recordFor(command, { record }) {
    if (FOUNDATION.includes(command)) return record ? { ...record, command: `devspec.${command}` } : foundation(command);
    if (command === "story") return record?.kind === "quickfix" ? workItem("26122902", "orders-export") : workItem("26122901", "customer-export");
    if (!record && command === "investigate") return quickfix("orders-export-403");
    if (!record && command === "quickfix") return quickfix("orders-label");
    return { ...record };
  }

  function start(scenario) {
    const [{ run: first }] = scenario.steps;
    const line = Object.keys(LINES).find((name) => (name === "bug" ? first === "investigate" : LINES[name][0] === first));
    let state = {
      line, stop: first, at: first, record: null, before: null, files: [], chat: [], session: true, blocker: null, correctionFrom: null,
      variant: null, resumed: false, closed: null, plan: scenario.steps, done: 0, arrived: false, moved: null, pause: false,
    };
    if (first === "commit") {
      const record = { ...workItem("26122901", "customer-export"), stage: "complete", run: "complete", planned_revision: 1, implemented_revision: 1, reviewed_revision: 1, next: "none" };
      Object.assign(state, { record, before: record });
    }
    state = arrive(state);
    for (let i = 0; i < (scenario.skip ?? 0); i += 1) state = arrive(advance(state, planned(state)));
    if (scenario.skip) state.chat = state.chat.slice(-2);
    return state;
  }

  /** The answers the contract allows here, given how the work arrived. */
  function answers(state) {
    const { at, record, session, variant } = state;
    if (!at || !session) return [];
    const stage = record?.stage;
    const possible = {
      "tasks/requirement-gaps-open": stage === "tasks",
      "tasks/material-blocker": stage === "tasks",
      "tasks/requirement-found": stage === "implementation",
      "tasks/correction-blocker": stage === "implementation",
      "tasks/plan-only-corrected": state.correctionFrom === "review",
      "quickfix/cause-disproved": record?.last === "investigated",
      "changerequest/related-change-accepted": stage === "implementation" || stage === "review",
      // The one open question of this example is answered already.
      "refine/material-blocker": !variant,
    };
    return Object.keys(steps[at].outcomes)
      .filter((outcome) => (possible[`${at}/${outcome}`] ?? true) && !(state.resumed && steps[at].outcomes[outcome].kind === "stop"))
      .map((outcome) => ({ run: at, outcome }));
  }

  /** What the developer can do besides answering. */
  function events(state) {
    const { at, record, session, line } = state;
    if (!session) return [{ event: "continue" }];
    if (!record || state.closed) return [];
    if (!at) return line === "work" ? [{ event: "share" }] : [];
    const list = [];
    if (record.kind === "work" && record.run === "active" && ["refine", "tasks", "implement", "review"].includes(at)) list.push({ event: "change" });
    if (record.next === `devspec.${at}`) list.push({ event: "close" });
    return list;
  }

  const same = (a, b) => Boolean(a && b) && a.run === b.run && a.outcome === b.outcome && a.event === b.event;

  function planned(state) {
    if (state.plan) return state.plan[state.done];
    return state.session ? answers(state)[0] : { event: "continue" };
  }

  function destination(state, { run, outcome }) {
    const { next, stage } = transitions[run].find((step) => step.outcome === outcome);
    if (next === "resume-origin") return state.record.resume.replace("devspec.", "");
    if (next === "return-to-caller") return LINES.share[LINES.share.indexOf(run) + 1];
    if (next !== "none") return next.replace("devspec.", "");
    return stage === "withdrawn" ? "withdrawn" : "complete";
  }

  function variantAfter({ run, outcome }, target, record) {
    if (outcome === "requirement-gaps-open") return "gap";
    if (target === "refine" && record.scope_revision > 1) return "revision";
    if (["story", "refine"].includes(target) && (outcome === "routed" || record.id?.endsWith("orders-export"))) return "bug";
    if (outcome === "plan-correction") return "correction";
    if (target === "tasks" && record.scope_revision > 1) return "revision";
    if (outcome === "rework-required") return "rework";
    if (target === "implement" && record.scope_revision > 1) return "added";
    if (target === "review" && record.reviewedBefore) return "again";
    return outcome === "cause-disproved" ? "again" : null;
  }

  function advance(state, action) {
    const next = structuredClone(state);
    Object.assign(next, { pause: false, moved: null, arrived: false, reopened: false, before: state.record });
    if (next.plan) {
      if (same(planned(state), action)) {
        next.done += 1;
        if (next.done === next.plan.length) Object.assign(next, { plan: null, pause: true });
      } else next.plan = null;
    }
    for (const file of next.files) file.mark = "";
    const say = (who, text) => next.chat.push({ who, text });

    if (action.event === "close") {
      Object.assign(next, { session: false, chat: [{ who: "note", text: "You closed the session. The whole chat is gone." }] });
      return next;
    }
    if (action.event === "continue") {
      Object.assign(next, { session: true, reopened: true });
      next.chat = [{ who: "you", command: "continue" }, { who: "work", items: ["Read the record", "Find the next action"] }, { who: "agent", text: `I have never seen this work, but the record says next: ${next.record.next}. I run only that.` }];
      return next;
    }
    if (action.event === "share") {
      Object.assign(next, { line: "share", stop: "commit", at: "commit" });
      return next;
    }
    if (action.event === "change") {
      Object.assign(next, { at: "changerequest", variant: ["implementation", "review"].includes(next.record.stage) ? null : "drop", resumed: false });
      return next;
    }

    const { run: command, outcome } = action;
    const step = transitions[command].find((item) => item.outcome === outcome);
    const detail = steps[command].outcomes[outcome];
    const target = destination(state, action);
    const record = recordFor(command, state);

    if (command === "clarify") next.chat.push({ who: "you", command: `clarify ${state.blocker.answer}` });
    else say(steps[command].prompt === "Your answer" ? "you" : "note", labelOf(state, action));

    if (step.next !== "return-to-caller") {
      if (step.stage !== "origin") record.stage = step.stage;
      record.run = step.run;
      record.next = step.next === "resume-origin" ? record.resume : step.next;
      record.resume = step.run === "blocked" ? `devspec.${command}` : "none";
      if (command === "tasks" && ["planned", "plan-only-corrected"].includes(outcome)) record.planned_revision = record.scope_revision;
      if (outcome === "implemented") record.implemented_revision = record.scope_revision;
      if (outcome === "accepted") record.reviewed_revision = record.scope_revision;
      if (outcome === "related-change-accepted") record.scope_revision += 1;
      if (command === "review") record.reviewedBefore = true;
      if (command === "investigate" && ["cause-proven", "routed"].includes(outcome)) record.last = "investigated";
      if (outcome === "cause-disproved") record.last = "triaged";
      if (command === "quickfix" && outcome === "complete") record.last = "validated";
      if (state.record?.kind !== record.kind) Object.assign(next, { files: [], before: null });

      let writes = steps[command].writes;
      if (step.run === "blocked" || command === "clarify") writes = record.kind === "quickfix" ? ["quickfix.md"] : ["decisions.md"];
      for (const name of writes) {
        if (outcome === "routed" && name === "your code") continue;
        const known = next.files.find((file) => file.name === name);
        if (known) known.mark = "updated";
        else next.files.push({ name, mark: "new" });
      }
    } else next.files.push({ name: { commit: "2 commits", pullrequest: outcome === "opened" ? "pull request" : "text to paste", postmerge: "" }[command], mark: "new" });
    next.files = next.files.filter((file) => file.name);
    next.record = record;
    next.blocker = step.run === "blocked" ? { from: command, question: detail.question, answer: detail.answer } : null;
    next.resumed = command === "clarify";
    next.variant = command === "tasks" && outcome === "planned" && state.correctionFrom ? "added" : variantAfter(action, target, record);
    if (outcome === "plan-correction") next.correctionFrom = command;
    else if (command === "tasks" && step.run !== "blocked") next.correctionFrom = null;
    const written = next.files.filter((file) => file.mark && file.name !== "your code").map((file) => file.name);
    const saving = [...(step.run === "blocked" ? [] : steps[command].then ?? [])];
    if (step.next !== "return-to-caller") {
      if (written.length) saving.push(`Write ${written.length > 2 ? `${written.length} records` : written.join(" and ")}`);
      saving.push(`Save next: ${record.next.replace("devspec.", "")}`);
    }
    if (saving.length) next.chat.push({ who: "work", items: saving, saving: state.stop });
    say("agent", detail.said);

    next.at = target in steps ? target : null;
    if (target === "withdrawn") next.closed = "withdrawn";
    else if (command === "story" && state.line !== "work") Object.assign(next, { line: "work", stop: "refine", moved: ["story", "refine"] });
    else if (target === "story" && !LINES[state.line].includes("story")) Object.assign(next, { line: "work", stop: "story" });
    else if (!["clarify", "changerequest"].includes(target) && target !== state.stop) Object.assign(next, { stop: target, moved: [state.stop, target] });
    return next;
  }

  /** What the developer types, and what the agent says first, at the step the work has reached. */
  function arrive(state) {
    const next = structuredClone(state);
    const { at, record, variant, blocker, resumed, session } = next;
    next.arrived = true;
    if (!at || !session) return next;
    const step = steps[at];
    if (at === "clarify") {
      next.chat.push({ who: "agent", text: blocker.question });
      return next;
    }
    if (!resumed && !next.reopened) next.chat.push({ who: "you", command: commandAt(at, record, variant) });
    const items = resumed && step.prompt === "Your answer" ? ["Read the answer", "Look for anything else"] : step.variants?.[variant]?.work ?? step.work;
    if (items.length) next.chat.push({ who: "work", items });
    let text = step.variants?.[variant]?.agent ?? step.agent;
    if (resumed && step.prompt === "Your answer") text = next.reopened ? "The record says that every question is answered. Shall I go on?" : "With that answered, nothing is left open. Shall I go on?";
    next.chat.push({ who: "agent", text });
    return next;
  }

  function commandAt(at, record, variant) {
    if (record?.kind === "quickfix" && ["quickfix", "investigate", "story"].includes(at)) return `${at} ${QF}`;
    if (at === "changerequest" && variant === "drop") return `changerequest ${record.id} withdraw: no longer needed`;
    return `${at} ${steps[at].say}`.trim();
  }

  function labelOf(state, action) {
    const step = steps[action.run];
    if (action.run === "clarify") return state.blocker.answer;
    const own = step.variants?.[state.variant]?.answer;
    if (same(answers(state)[0], action)) {
      if (state.resumed && step.prompt === "Your answer") return "Yes, go on";
      if (own) return own;
    }
    return step.outcomes[action.outcome].label;
  }

  /* ---------- The scene ---------- */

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

  /* What each agent host looks like while it works. An icon is its owner's artwork, and its file is never
     redrawn or recoloured; it only moves as a whole while the agent works. See agents/credits.txt. A host without an
     icon gets a picture or a badge drawn for this site: a quill, an open book, or its letters. */
  const AGENTS = {
    all: { letters: "AI", fill: "#ffffff", outline: "M0 -20A20 20 0 1 1 0 20A20 20 0 1 1 0 -20Z", words: ["Thinking", "Checking", "Sorting", "Weighing"], spinner: "◐◓◑◒" },
    claude: { letters: "C", fill: "#ffb98a", picture: ["M12 -14C-1 -13 -9 -5 -9 6V8H-7C4 8 11 0 12 -14Z", "M6 -7L-13 13M-3 13H11"], words: ["Thinking", "Pondering", "Musing", "Puzzling"], spinner: "·✢✳✶✻✽✻✶✳✢" },
    cursor: { letters: "Cu", fill: "#dfe5ea", outline: "M0 -23L23 0L0 23L-23 0Z", words: ["Thinking", "Tracing", "Shaping", "Pointing"], spinner: "▌▌▌ ▌▌▌ " },
    gemini: { letters: "G", icon: "gemini.svg", fill: "#b9d8ff", outline: "M0 -22L14 -14L22 0L14 14L0 22L-14 14L-22 0L-14 -14Z", words: ["Thinking", "Exploring", "Pairing", "Mapping"], spinner: "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏" },
    copilot: { letters: "Co", icon: "copilot.svg", fill: "#d9c8ff", outline: "M-11 -20H11L22 0L11 20H-11L-22 0Z", words: ["Thinking", "Navigating", "Charting", "Steering"], spinner: "○◔◑◕●◕◑◔" },
    antigravity: { letters: "A", fill: "#f3e3a1", outline: "M0 -22L21 -12V6Q18 16 0 22Q-18 16 -21 6V-12Z", words: ["Thinking", "Floating", "Orbiting", "Lifting"], spinner: "▁▂▃▄▅▆▅▄▃▂" },
    codex: { letters: "Cx", fill: "#a9e8c5", picture: ["M0 -8C-4 -12 -9 -12 -14 -11V9C-9 8 -4 8 0 12C4 8 9 8 14 9V-11C9 -12 4 -12 0 -8Z", "M0 -8V12M-10 -4L-6 -1L-10 2M4 2H10"], words: ["Thinking", "Reasoning", "Drafting", "Untangling"], spinner: "◜◠◝◞◡◟" },
  };

  function drawBadge(parent) {
    const { letters, icon: file, picture, fill, outline } = AGENTS[host().id];
    const mark = shape("g", {}, parent);
    const tile = () => shape("rect", { x: -20, y: -20, width: 40, height: 40, rx: 9, class: "badge-shape", fill: "#fff" }, mark);
    if (picture) {
      tile();
      const live = shape("g", { class: `live live-${host().id}` }, mark);
      const [body, lines] = picture;
      shape("path", { d: body, class: "badge-shape", fill }, live);
      shape("path", { d: lines, class: "badge-lines" }, live);
      return;
    }
    const drawn = () => {
      mark.replaceChildren();
      const live = shape("g", { class: `live live-${host().id}` }, mark);
      shape("path", { d: outline, class: "badge-shape", fill }, live);
      shape("text", { y: 6.5, class: "badge-letters", "text-anchor": "middle" }, live, letters);
    };
    if (!file) { drawn(); return; }
    tile();
    const live = shape("g", { class: `live live-${host().id}` }, mark);
    shape("image", { href: `assets/agents/${file}`, x: -13, y: -13, width: 26, height: 26 }, live).addEventListener("error", drawn);
  }

  /** The thinking word for a moment of work; it changes with the step and with the agent host. */
  function thinking(stop, moment) {
    const { words } = AGENTS[host().id];
    return words[(Math.max(0, LINES[state.line].indexOf(stop)) + moment) % words.length];
  }

  /* The agent steps onto the platform to work, asks its question, and rides along to the next stop. */
  function drawAgent(agent) {
    const badge = shape("g", { transform: "translate(0 -24)" }, agent);
    drawBadge(badge);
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

  /* The newest file rides next to the engine, so it is in view on a phone as well. */
  function drawWagons(files) {
    const names = new Set(files.map((file) => file.name));
    for (const [name, wagon] of wagons) if (!names.has(name)) { wagon.remove(); wagons.delete(name); }
    let edge = -100;
    for (const { name, mark } of files.toReversed()) {
      const width = Math.round(name.length * 7.7 + 24);
      let wagon = wagons.get(name);
      if (!wagon) {
        wagon = shape("g", { class: "wagon" }, layers.wagons);
        const box = shape("g", { class: "wagon-box" }, wagon);
        shape("path", { d: `M0 -20h10`, class: "coupling" }, box);
        shape("rect", { x: -width, y: -58, width, height: 42, rx: 3, class: "wagon-body" }, box);
        shape("text", { x: -width / 2, y: -32, class: "wagon-name", "text-anchor": "middle" }, box, name);
        wheel(box, -18, 9);
        wheel(box, -width + 18, 9);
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
    drawWagons(state.files);
  }

  function drawScene(state) {
    if (drawn !== state.line) buildLine(state.line);
    dress(state);
    placeTrain(xOf(state.line, state.stop));
    const carried = state.files.map((file) => file.name);
    const where = state.closed ? "The work is closed as withdrawn" : state.stop in ENDS ? `The train has reached ${state.stop}` : `The train stands at ${state.stop}. The signal is at stop${state.blocker ? ", because a question is open" : ""}`;
    svg.setAttribute("aria-label", `${where}. ${carried.length ? `It carries ${carried.join(", ")}.` : "It carries no files yet."}`);
  }

  /* ---------- Motion ---------- */

  let run = 0; // Starting anything new raises this number, which ends whatever was still moving.
  // A browser stops drawing frames for a covered tab; the timer keeps the ride from getting stuck there.
  const frame = () => new Promise((resolve) => { requestAnimationFrame(resolve); setTimeout(resolve, 120); });
  const wait = (time) => new Promise((resolve) => setTimeout(resolve, calm.matches ? Math.min(time, 1) : time));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  function setMeter(part) {
    const meter = document.querySelector(".meter span");
    if (meter) meter.style.width = `${part * 100}%`;
  }

  async function travel(from, to, id) {
    const time = calm.matches ? 0 : Math.min(2400, 700 + Math.abs(to - from) * 1.2);
    const began = performance.now();
    while (id === run) {
      const t = time ? Math.max(0, Math.min(1, (performance.now() - began) / time)) : 1;
      placeTrain(from + (to - from) * ease(t));
      setMeter(t);
      if (t === 1) return;
      await frame();
    }
  }

  /* ---------- The conversation, the record and the controls ---------- */

  let scenario = scenarios[0];
  let state = start(scenario);
  let past = [];
  let playing = false;
  let shown = [];
  let copies = 0;

  /* Text that appears piece by piece, as in an editor. A screen reader gets the whole text at once instead. */
  function stream(node, text, pattern, pace) {
    const pieces = text.split(pattern).filter(Boolean);
    const step = Math.min(pace, 950 / pieces.length);
    node.replaceChildren(...pieces.map((piece, index) => {
      const span = element("span", { className: "typed" }, piece);
      span.style.animationDelay = `${Math.round(index * step)}ms`;
      span.style.animationDuration = `${Math.round(step)}ms`; // One caret at a time.
      return span;
    }));
    return pieces.length * step;
  }

  function message(entry, running) {
    const node = element("div", { className: `message from-${entry.who}` });
    node.time = 0;
    if (entry.who === "work") {
      node.append(element("span", { className: "vh" }, "The agent works: "),
        ...(running ? [element("p", { className: "thinking", ariaHidden: "true" }, element("span", { className: "spinner" }), element("span", { className: "doing" }), element("span", { className: "seconds" }))] : []),
        element("ul", {}, ...entry.items.map((item) => element("li", { className: running ? "" : "is-done" }, item))));
      return node;
    }
    if (entry.command) {
      const id = `said-${copies += 1}`;
      const text = entry.command === "continue" ? "continue" : typed(entry.command);
      const code = show(element("code", { id, ariaHidden: "true" }), text);
      if (running) for (const word of code.querySelectorAll(".word")) {
        const before = node.time;
        const time = stream(word, word.textContent, "", Math.min(26, 900 / text.length));
        for (const letter of word.children) letter.style.animationDelay = `${before + parseFloat(letter.style.animationDelay)}ms`;
        node.time += time;
      }
      node.append(element("span", { className: "vh" }, `You type: ${text}`), element("div", { className: "command" }, code, copyButton(id, "this command")));
      return node;
    }
    const who = { you: "You: ", agent: "Agent: ", note: "" }[entry.who];
    const words = element("span", { ariaHidden: "true" }, entry.text);
    if (running && entry.who === "agent") node.time = stream(words, entry.text, /(?<=\s)/, 45);
    node.append(element("p", {}, element("span", { className: "vh" }, who + entry.text), words));
    return node;
  }

  /** Turn the agent's spinner and count the seconds until its thinking line is gone. */
  function spin(line) {
    const frames = [...AGENTS[host().id].spinner];
    const [turning, , seconds] = line.children;
    let tick = 0;
    const turn = () => {
      if (!line.isConnected) { clearInterval(timer); return; }
      turning.textContent = frames[tick % frames.length];
      seconds.textContent = `${Math.floor(tick * 0.12) + 1}s`;
      tick += 1;
    };
    const timer = setInterval(turn, 120);
    turn();
  }

  /* Adding only what is new lets a screen reader hear each message once. */
  function renderChat(chat, again) {
    const box = $("chat");
    const key = (entry) => JSON.stringify(entry);
    const grows = !again && shown.length <= chat.length && shown.every((item, index) => item === key(chat[index]));
    if (!grows) { box.replaceChildren(); shown = []; }
    for (const entry of chat.slice(shown.length)) box.append(message(entry));
    shown = chat.map(key);
    box.scrollTop = box.scrollHeight;
  }

  const FIELDS = {
    work: ["stage", "run", "scope_revision", "planned_revision", "implemented_revision", "reviewed_revision", "resume", "next"],
    quickfix: ["stage", "run", "last", "resume", "next"],
    foundation: ["command", "stage", "run", "resume", "next"],
  };

  let recorded = "";

  function renderRecord({ record, before, files, line, session }) {
    // The same record is drawn once, so its changed lines light up only when they change.
    const key = JSON.stringify([record, before, files, line, session]);
    if (key === recorded) return;
    recorded = key;
    $("repo").classList.toggle("is-kept", !session);
    $("repo-title").textContent = session ? "Your repository" : "Your repository, still here";
    const body = $("record-body");
    if (!record) {
      $("record-path").textContent = "Nothing is recorded yet. Answer the agent to create the record.";
      body.replaceChildren();
      $("record-files").textContent = "";
      return;
    }
    $("record-path").textContent = {
      work: `devspec/work-items/${record.id}/meta.md`, quickfix: `devspec/quickfixes/${record.id}/quickfix.md`, foundation: "devspec/foundation/decisions.md, Run State",
    }[record.kind];
    const list = element("ul", { className: "diff" });
    const row = (kind, sign, word, text) => list.append(element("li", { className: kind }, element("span", { className: "sign", ariaHidden: "true" }, sign), word ? element("span", { className: "vh" }, word) : null, text));
    for (const field of FIELDS[record.kind]) {
      const now = `${field}: ${record[field]}`;
      if (before && before[field] === record[field]) row("", " ", "", now);
      else {
        if (before) row("removed", "-", "Was ", `${field}: ${before[field]}`);
        row("added", "+", "Now ", now);
      }
    }
    // The lines are written one after another, like an edit in progress.
    for (const [index, line] of [...list.querySelectorAll(".added, .removed")].entries()) line.style.animationDelay = `${index * 55}ms`;
    body.replaceChildren(list);
    const names = files.map(({ name, mark }) => (mark ? `${name} (${mark})` : name)).join(", ");
    $("record-files").textContent = line === "share" ? "These commands never move the work item." : names && `On the train: ${names}`;
  }

  const ICONS = {
    go: "M2 8h10M8 3l5 5-5 5", back: "M14 8H4M8 3L3 8l5 5", stop: "M5 2h6l3 3v6l-3 3H5l-3-3V5z", end: "M3 8.5l3.5 3.5L13 4", event: "M8 3v10M3 8h10",
  };

  function icon(kind) {
    const node = shape("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", class: `icon icon-${kind}` });
    shape("path", { d: ICONS[kind] }, node);
    return node;
  }

  function consequence(action) {
    const { kind } = steps[action.run].outcomes[action.outcome];
    const target = destination(state, action);
    if (kind === "stop") return "The work waits here";
    if (action.run === "clarify") return `Resumes ${target}`;
    if (target === "withdrawn") return "Closes the work item";
    if (target in ENDS) return target === "complete" ? "Finishes the work" : "Finished";
    return `${kind === "back" ? "Goes back to" : "Goes on to"} ${target}`;
  }

  function answerButton(action, isFirst) {
    const { kind } = steps[action.run].outcomes[action.outcome];
    const button = element("button", { type: "button", className: `answer answer-${kind}${isFirst ? " is-first" : ""}` },
      icon(kind), element("span", {}, element("strong", {}, labelOf(state, action)), element("span", { className: "effect" }, consequence(action))));
    button.action = action;
    button.addEventListener("click", () => { stop(); move(action, true); });
    return element("li", {}, button);
  }

  function eventButton(action) {
    const text = {
      close: "Close the session", continue: "Open a new session and say continue", share: "Share the change",
      change: ["implementation", "review"].includes(state.record?.stage) ? "I need one thing more" : "Drop this work",
    }[action.event];
    const big = !state.session || !state.at;
    const button = element("button", { type: "button", className: big ? "answer is-first" : "aside" }, big ? icon("go") : null, big ? element("strong", {}, text) : text);
    button.action = action;
    button.addEventListener("click", () => { stop(); move(action, true); });
    return element("li", {}, button);
  }

  /** Replace what is in the answer panel without losing the place of a keyboard user. */
  function fillPanel(signal, title, choices, others, othersClass) {
    const panel = $("answers");
    const inside = panel.contains(document.activeElement);
    $("answers-title").replaceChildren(...(signal ? [element("span", { className: `chip chip-${signal}` }, SIGNALS[signal][0]), " "] : []), title);
    $("answer-list").replaceChildren(...choices);
    $("event-list").className = othersClass;
    $("event-list").replaceChildren(...others);
    if (inside) panel.focus({ preventScroll: true });
  }

  function renderAnswers() {
    const { at, session, closed } = state;
    const finished = !at && session;
    const own = events(state).map(eventButton);
    if (finished) {
      const again = element("button", { type: "button", className: "answer" }, icon("back"), element("strong", {}, "Ride it again"));
      again.addEventListener("click", () => { restart(); $("answers").focus({ preventScroll: true }); });
      own.push(element("li", {}, again), element("li", {}, element("a", { className: "answer", href: "#install" }, icon("go"), element("strong", {}, "Install devspec"))));
    }
    const title = !session ? "It is tomorrow" : finished ? (closed ? "Closed as withdrawn" : "Finished. What now?") : steps[at].prompt;
    fillPanel(session && !finished ? "stop" : null, title, answers(state).map((action, index) => answerButton(action, index === 0)), own, !session || finished ? "choices-big" : "asides");
  }

  /** While the agent works or the train moves, there is nothing to answer, only a way to skip ahead. */
  function renderBusy(signal, title) {
    const skip = element("button", { type: "button", className: "aside" }, "Skip ahead");
    skip.addEventListener("click", settle);
    fillPanel(signal, title, [element("li", { className: "meter", ariaHidden: "true" }, element("span", {}))], [element("li", {}, skip)], "asides");
  }

  function renderStops() {
    const { line, stop, blocker } = state;
    const here = LINES[line].indexOf(stop);
    $("stops").replaceChildren(...LINES[line].map((name, index) => {
      const item = element("li", { className: index < here || stop in ENDS ? "is-done" : index === here ? (blocker ? "is-blocked" : "is-here") : "" }, element("span", {}, name));
      if (index === here) item.setAttribute("aria-current", "step");
      if (index < here) item.append(element("span", { className: "vh" }, ", done"));
      if (index === here && blocker) item.append(element("span", { className: "vh" }, ", blocked"));
      return item;
    }));
  }

  function renderAll(again) {
    renderStops();
    renderChat(state.chat, again);
    renderRecord(state);
    renderAnswers();
    $("step-back").setAttribute("aria-disabled", String(!past.length));
  }

  function settle() {
    run += 1;
    drawScene(state);
    renderAll();
  }

  /** Show the new messages one after another. The agent's work is ticked off item by item. */
  async function tell(chat, id, stop, onLast) {
    const box = $("chat");
    if (shown.length > chat.length || !shown.every((item, index) => item === JSON.stringify(chat[index]))) renderChat([]);
    for (const entry of chat.slice(shown.length)) {
      const node = message(entry, true);
      box.append(node);
      shown.push(JSON.stringify(entry));
      box.scrollTop = box.scrollHeight;
      if (entry.who !== "work") {
        await wait(node.time + (entry.command ? 250 : 200));
        if (id !== run) return;
        continue;
      }
      const items = [...node.querySelectorAll("li")];
      spin(node.querySelector(".thinking"));
      for (const [index, item] of items.entries()) {
        const part = (index + 1) / items.length;
        item.classList.add("is-running");
        // A new word about once a second, which is slow enough to read.
        const word = stop === entry.saving ? "Saving" : thinking(stop, Math.floor(index / 2));
        setProgress(stop, part, word.toLowerCase());
        node.querySelector(".doing").textContent = `${word}…`;
        box.scrollTop = box.scrollHeight;
        setMeter(part);
        if (index === items.length - 1) onLast?.();
        await wait(items.length > 3 ? 430 : 560);
        if (id !== run) return;
        item.className = "is-done";
      }
      node.querySelector(".thinking").remove();
      setProgress(stop, null);
    }
  }

  /** At a stop: the agent steps out, works, and then asks. */
  async function halt(id) {
    const { stop, line, at } = state;
    if (at && state.session) {
      dress(state, "work");
      renderStops();
      renderBusy("stop", `${host().name} is working`);
      await tell(state.chat, id, stop);
      if (id !== run) return;
    }
    if (line !== drawn) return;
    drawScene(state);
    renderAll();
  }

  async function move(action, byHand) {
    const picked = [...$("answers").querySelectorAll("button")].find((button) => same(button.action, action));
    const id = run += 1;
    past.push(state);
    const between = advance(state, action);
    const stayed = { ...state, line: state.line, stop: state.stop };
    state = arrive(between);
    if (calm.matches) { settle(); return; }
    $("step-back").setAttribute("aria-disabled", "false");
    picked?.classList.add("is-picked");
    await wait(byHand ? 160 : 700);
    if (id !== run) return;

    // The answer is saved first: the signal gets ready, the agent writes, and the new files come on board.
    if (between.chat.length && action.run) {
      renderBusy("ready", "Saving your answer");
      dress(stayed, "save");
      await tell(between.chat, id, stayed.stop, () => {
        renderRecord(state);
        if (between.line === stayed.line) dress({ ...state, line: stayed.line, stop: stayed.stop, blocker: null }, "save");
      });
      if (id !== run) return;
    }

    // Then the signal opens and the train leaves.
    if (drawn !== state.line) buildLine(state.line);
    if (between.moved) {
      const [from, to] = between.moved;
      dress({ ...state, stop: from, blocker: null }, "leave");
      placeTrain(xOf(state.line, from));
      renderBusy("go", `On the way to ${to}`);
      await wait(500);
      if (id !== run) return;
      await travel(xOf(state.line, from), xOf(state.line, to), id);
      if (id !== run) return;
    } else placeTrain(xOf(state.line, state.stop));
    await halt(id);
  }

  /* ---------- Playing ---------- */

  function setPlaying(value) {
    playing = value;
    $("play-toggle").classList.toggle("is-playing", value);
    $("play-toggle").querySelector("span").textContent = value ? "Pause" : "Play";
  }

  const stop = () => setPlaying(false);
  const pauseFor = (time) => new Promise((resolve) => setTimeout(resolve, time));

  async function play() {
    if (!planned(state)) restart();
    state.pause = false;
    setPlaying(true);
    settle();
    const mine = Symbol("play");
    play.current = mine;
    const alive = () => playing && play.current === mine;
    while (alive()) {
      // Long enough to read the last message, also without any motion.
      await pauseFor(1400 + (state.chat.at(-1)?.text?.length ?? 0) * 34);
      if (!alive()) return;
      const action = planned(state);
      if (!action) break;
      await move(action, false);
      if (state.pause) break;
    }
    if (alive()) stop();
  }

  function load(id) {
    stop();
    scenario = scenarios.find((item) => item.id === id);
    past = [];
    state = start(scenario);
    drawn = null;
    settle();
  }
  const restart = () => load(scenario.id);

  $("play-toggle").addEventListener("click", () => (playing ? stop() : play()));
  $("restart").addEventListener("click", restart);
  $("step-back").addEventListener("click", () => {
    stop();
    if (!past.length) return;
    state = past.pop();
    settle();
  });

  /* ---------- Choosing a ride ---------- */

  function choose(id) {
    for (const radio of document.querySelectorAll("#wants input")) radio.checked = radio.value === id;
    load(id);
    if (!calm.matches) { renderChat([]); halt(run); }
  }

  for (const { id, title, kind } of scenarios) {
    if (kind === "want") {
      $("wants").querySelector("fieldset").append(element("label", {}, element("input", { type: "radio", name: "route", value: id }), element("span", {}, title)));
    } else {
      const button = element("button", { type: "button" }, title);
      button.addEventListener("click", () => {
        choose(id);
        $("ride").scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
        play();
      });
      $("what-if-list").append(element("li", {}, button));
    }
  }
  $("wants").addEventListener("change", (event) => choose(event.target.value));
  $("wants").addEventListener("submit", (event) => event.preventDefault());

  /** The train arrives once when the page opens, and then waits for the reader. */
  async function arriveOnce() {
    const id = run += 1;
    dress(state, "leave");
    renderChat([]);
    renderBusy("go", `On the way to ${state.stop}`);
    placeTrain(FIRST - 700);
    await wait(250);
    if (id !== run) return;
    await travel(FIRST - 700, FIRST, id);
    if (id === run) await halt(id);
  }

  choose("feature");
  onChange(() => {
    // Another agent host takes over: its badge, its words, and its way to type a command.
    drawn = null;
    settle();
    renderChat(state.chat, true);
    drawHead();
  });
  drawHead();
  new ResizeObserver(() => placeTrain(trainX)).observe(scene);
  if (!calm.matches && document.visibilityState === "visible") arriveOnce();
})();
