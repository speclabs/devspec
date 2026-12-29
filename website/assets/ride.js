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

  /** The example a record is about. Its words differ from those of the customer export. */
  const topicOf = (record) => (/orders-(title|rename)/.test(record?.id) ? "orders-rename" : /orders-export/.test(record?.id) ? "orders-export" : "customer-export");

  /** The words of a step, from the most specific to the general: this example, how the work arrived, the step itself. */
  function sources(at, { record, variant }) {
    const step = steps[at];
    const topic = step.topics?.[topicOf(record)];
    return [topic?.variants?.[variant], step.variants?.[variant], topic, step].filter(Boolean);
  }
  const words = (at, state, field) => sources(at, state).find((source) => source[field] !== undefined)?.[field];
  const wordsOf = (at, state, outcome) => Object.assign({}, ...sources(at, state).toReversed().map((source) => source.outcomes?.[outcome]));

  function recordFor(command, { record }) {
    if (FOUNDATION.includes(command)) return record ? { ...record, command: `devspec.${command}` } : foundation(command);
    if (command === "story") return record?.kind === "quickfix" ? workItem("26122902", topicOf(record)) : workItem("26122901", "customer-export");
    if (!record && command === "investigate") return quickfix("orders-export-403");
    if (!record && command === "quickfix") return quickfix("orders-title");
    return { ...record };
  }

  function start(scenario) {
    const [{ run: first }] = scenario.steps;
    const line = Object.keys(LINES).find((name) => (name === "bug" ? first === "investigate" : LINES[name][0] === first));
    let state = {
      line, stop: first, at: first, record: null, before: null, files: [], chat: [], session: true, blocker: null, correctionFrom: null,
      variant: null, resumed: false, closed: null, plan: scenario.steps, done: 0, over: false, arrived: false, moved: null, pause: false,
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
    const extended = record?.scope_revision > 1; // One late request is enough to show how it works.
    const possible = {
      "tasks/requirement-gaps-open": stage === "tasks",
      "tasks/material-blocker": stage === "tasks",
      "tasks/requirement-found": stage === "implementation" && !extended,
      "tasks/correction-blocker": stage === "implementation",
      "tasks/plan-only-corrected": state.correctionFrom === "review",
      "quickfix/cause-disproved": record?.last === "investigated",
      "changerequest/related-change-accepted": variant !== "drop",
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
    const late = ["implementation", "review"].includes(record.stage);
    if (record.kind === "work" && record.run === "active" && ["refine", "tasks", "implement", "review"].includes(at) && !(late && record.scope_revision > 1)) list.push({ event: "change" });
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
    if (target === "story" && record.kind === "quickfix") return "bug";
    if (target === "quickfix" && record.last === "investigated") return "cause";
    if (outcome === "plan-correction") return "correction";
    if (target === "tasks" && record.scope_revision > 1) return "revision";
    if (outcome === "rework-required") return "rework";
    if (target === "implement" && record.scope_revision > 1) return "added";
    if (target === "review" && record.reviewedBefore) return "again";
    return outcome === "cause-disproved" ? "again" : null;
  }

  function advance(state, action) {
    const next = structuredClone(state);
    Object.assign(next, { pause: false, over: false, moved: null, arrived: false, reopened: false, before: state.record });
    if (next.plan) {
      if (same(planned(state), action)) {
        next.done += 1;
        if (next.done === next.plan.length) Object.assign(next, { plan: null, pause: true, over: true });
      } else next.plan = null;
    }
    for (const file of next.files) file.mark = "";
    const say = (who, text, more) => next.chat.push({ who, text: text.replace("{id}", state.record?.id), ...more });

    if (action.event === "close") {
      Object.assign(next, { session: false, chat: [{ who: "note", text: "You closed the session, and the chat is gone." }] });
      return next;
    }
    if (action.event === "continue") {
      Object.assign(next, { session: true, reopened: true });
      next.chat = [{ who: "you", command: "continue" }, { who: "work", items: ["Read the saved record", "Find the next step"] }, { who: "agent", text: `I wasn't part of that chat, but the record tells me where we are. ${next.record.next.replace("devspec.", "")} is next, so I'll do that and nothing else.` }];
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
    const detail = wordsOf(command, state, outcome);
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
    const saving = [...(detail.then ?? (step.run === "blocked" ? [] : steps[command].then ?? []))];
    if (step.next !== "return-to-caller") {
      if (written.length) saving.push(`Write ${written.length > 2 ? `${written.length} records` : written.join(" and ")}`);
      saving.push(`Save next: ${record.next.replace("devspec.", "")}`);
    }
    if (saving.length) next.chat.push({ who: "work", items: saving, saving: state.stop });
    // As the contracts ask, the agent closes with one next command. A clarified step simply carries on.
    const follows = step.next.startsWith("devspec.") && command !== "clarify" ? { next: step.next.replace("devspec.", "") } : {};
    say("agent", detail.said, follows);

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
    const { at, record, blocker, resumed, session } = next;
    next.arrived = true;
    if (!at || !session) return next;
    const step = steps[at];
    if (at === "clarify") {
      next.chat.push({ who: "agent", text: `Whenever you know: ${blocker.question}` });
      return next;
    }
    if (!resumed && !next.reopened) next.chat.push({ who: "you", command: commandAt(at, next) });
    const items = resumed && step.prompt === "Your answer" ? ["Read your answer", "Look for other open questions"] : words(at, next, "work").map((item) => item.replace("{id}", record?.id));
    if (items.length) next.chat.push({ who: "work", items });
    let text = words(at, next, "agent");
    if (resumed && step.prompt === "Your answer") text = next.reopened ? "Every question in the record has an answer. Shall I carry on?" : "That was the last open question. Shall I carry on?";
    next.chat.push({ who: "agent", text: text.replace("{id}", record?.id) });
    return next;
  }

  function commandAt(at, state) {
    const { record, variant } = state;
    if (record?.kind === "quickfix" && ["quickfix", "investigate", "story"].includes(at)) return `${at} ${QF}`;
    if (at === "changerequest" && variant === "drop") return `changerequest ${record.id} withdraw: we don't need it anymore`;
    return `${at} ${words(at, state, "say")}`.trim();
  }

  function labelOf(state, action) {
    const step = steps[action.run];
    if (action.run === "clarify") return state.blocker.answer;
    if (same(answers(state)[0], action)) {
      if (state.resumed && step.prompt === "Your answer") return "Yes, carry on";
      const own = words(action.run, state, "answer");
      if (own) return own;
    }
    return wordsOf(action.run, state, action.outcome).label;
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
  function thinking(stop, moment) {
    const { words } = AGENTS[host().id];
    return words[(Math.max(0, LINES[state.line].indexOf(stop)) + moment) % words.length];
  }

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
  let touring = false; // The page started playing by itself, and nobody has taken over yet.
  let learned = false; // The visitor has answered once and knows how it works.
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
    const spoken = element("span", { ariaHidden: "true" }, entry.text);
    if (running && entry.who === "agent") node.time = stream(spoken, entry.text, /(?<=\s)/, 45);
    const next = entry.next ? element("span", { className: "next", ariaHidden: "true" }, "Next: ", element("code", {}, typed(entry.next))) : null;
    if (next && running) next.style.animationDelay = `${Math.round(node.time)}ms`;
    node.append(element("p", {}, element("span", { className: "vh" }, who + entry.text + (entry.next ? ` Next: ${typed(entry.next)}` : "")), spoken, next));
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

  /* A signalman's glove points at the next thing to click, and taps it while the ride plays by itself. */
  function guide(button) {
    for (const old of document.querySelectorAll(".hand")) old.remove();
    if (!button) return;
    const hand = shape("svg", { viewBox: "-5 -5 34 38", "aria-hidden": "true", class: "hand" });
    shape("circle", { cx: 8, cy: 3, r: 5, class: "hand-ring" }, hand);
    shape("path", { d: "M7 24.5h11v5H7z", class: "hand-cuff" }, hand);
    shape("path", { d: "M8 24.5C5 21 2.4 17 1.5 15.2C.8 13.6 2.7 12.4 4 13.6L6.2 15.8V3.4C6.2 1.2 9.8 1.2 9.8 3.4V11C9.8 9 13 9 13 11V12C13 10.2 16.2 10.2 16.2 12.2V13.2C16.2 11.5 19.2 11.6 19.2 13.6V18.5C19.2 21.5 17.6 23 17 24.5Z", class: "hand-glove" }, hand);
    button.classList.add("is-guided");
    button.append(hand);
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
    button.addEventListener("click", () => { learned = true; stop(); move(action, true); });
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
    button.addEventListener("click", () => { learned = true; stop(); move(action, true); });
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
    const buttons = [...panel.querySelectorAll("button")];
    guide(buttons.find((button) => same(button.action, planned(state))) ?? buttons.find((button) => button.matches(".is-first")));
    renderHint();
    if (inside) panel.focus({ preventScroll: true });
  }

  function renderHint() {
    const asks = Boolean(document.querySelector("#answers .hand"));
    $("hint").textContent = playing ? "Playing by itself. Pick any answer to take over." : asks && !learned ? "Your turn. Pick an answer, or press Play and watch." : "";
  }

  function renderAnswers() {
    const { at, session, closed } = state;
    const finished = !at && session;
    const own = events(state).map(eventButton);
    const next = upNext();
    if (next && (finished || state.over)) {
      const go = element("button", { type: "button", className: finished ? "answer is-first" : "aside", id: "next-ride" }, finished ? icon("go") : null,
        finished ? element("span", {}, element("strong", {}, `Next: ${next.title}`), element("span", { className: "effect" }, "Plays the next example")) : `Next example: ${next.title}`);
      go.addEventListener("click", () => ride(next.id));
      own.unshift(element("li", {}, go));
    }
    if (finished) {
      if (next) for (const item of own.slice(1)) item.firstChild.classList.remove("is-first");
      const again = element("button", { type: "button", className: "answer" }, icon("back"), element("strong", {}, "Ride it again"));
      again.addEventListener("click", () => { stop(); load(scenario.id); $("answers").focus({ preventScroll: true }); });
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
    $("stops").classList.toggle("is-long", LINES[line].join("").length > 50); // Its names do not fit beside each other on a tablet.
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

  /** Show the new messages one after another. The agent's work is ticked off item by item, and its files are loaded as it writes them. */
  async function tell(chat, id, stop, onWrite, onSaved) {
    const box = $("chat");
    if (shown.length > chat.length || !shown.every((item, index) => item === JSON.stringify(chat[index]))) renderChat([]);
    for (const entry of chat.slice(shown.length)) {
      const node = message(entry, true);
      box.append(node);
      shown.push(JSON.stringify(entry));
      box.scrollTop = box.scrollHeight;
      if (entry.who !== "work") {
        // Once the signal is open the train does not wait for the last words; they keep appearing while it leaves.
        await wait(scene.classList.contains("is-leaving") ? 480 : node.time + (entry.command ? 250 : 200));
        if (id !== run) return;
        continue;
      }
      const items = [...node.querySelectorAll("li")];
      const saves = stop === entry.saving;
      const writes = Math.max(entry.items.findIndex((item) => item.startsWith("Write ")), saves ? 0 : -1);
      spin(node.querySelector(".thinking"));
      for (const [index, item] of items.entries()) {
        const part = (index + 1) / items.length;
        item.classList.add("is-running");
        // A new word about once a second, which is slow enough to read.
        const word = saves ? "Saving" : thinking(stop, Math.floor(index / 2));
        setProgress(stop, part, word.toLowerCase());
        node.querySelector(".doing").textContent = `${word}…`;
        box.scrollTop = box.scrollHeight;
        setMeter(part);
        const loads = saves && index === writes;
        if (loads) onWrite?.();
        const boxes = loads ? Math.max(1, svg.querySelectorAll(".is-loading").length) : 1;
        for (let page = 0; page < boxes; page += 1) wait(page * 170).then(() => id === run && sendPage(stop, saves && index >= writes));
        await wait(loads ? 930 + boxes * 170 : items.length > 3 ? 520 : 640);
        if (id !== run) return;
        item.className = "is-done";
      }
      node.querySelector(".thinking").remove();
      setProgress(stop, null);
      if (saves) onSaved?.();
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

  function leave([from, to]) {
    dress({ ...state, stop: from, blocker: null }, "leave");
    renderBusy("go", `On the way to ${to}`);
  }

  async function move(action, byHand) {
    const picked = [...$("answers").querySelectorAll("button")].find((button) => same(button.action, action));
    if (!byHand) guide(picked);
    const id = run += 1;
    past.push(state);
    const between = advance(state, action);
    const stayed = { ...state, line: state.line, stop: state.stop };
    state = arrive(between);
    if (calm.matches) { settle(); return; }
    $("step-back").setAttribute("aria-disabled", "false");
    picked?.classList.add("is-picked");
    await wait(byHand ? 160 : 900);
    if (id !== run) return;

    // The answer is saved first: the signal gets ready, the agent writes, and the new files come on board.
    if (between.chat.length && action.run) {
      renderBusy("ready", "Saving your answer");
      dress(stayed, "save");
      await tell(between.chat, id, stayed.stop, () => {
        renderRecord(state);
        if (between.line === stayed.line) dress({ ...state, line: stayed.line, stop: stayed.stop, blocker: null }, "save");
      }, () => {
        // The signal opens and the agent gets on while it says its last words, so the train can leave right after.
        if (between.moved && between.line === stayed.line) leave(between.moved);
      });
      if (id !== run) return;
    }

    // Then the signal opens and the train leaves.
    if (drawn !== state.line) buildLine(state.line);
    if (between.moved) {
      const [from, to] = between.moved;
      const boarded = scene.classList.contains("is-leaving");
      if (!boarded) leave(between.moved);
      placeTrain(xOf(state.line, from));
      await wait(boarded ? 120 : 500);
      if (id !== run) return;
      await travel(xOf(state.line, from), xOf(state.line, to), id);
      if (id !== run) return;
    } else placeTrain(xOf(state.line, state.stop));
    await halt(id);
  }

  /* ---------- Playing ---------- */

  function setPlaying(value, byItself = false) {
    playing = value;
    touring = value && byItself;
    $("play-toggle").classList.toggle("is-playing", value);
    $("play-toggle").querySelector("span").textContent = value ? "Pause" : "Play";
    // A screen reader is not interrupted by a ride that nobody asked for.
    $("chat").setAttribute("aria-live", touring ? "off" : "polite");
    renderHint();
  }

  const stop = () => setPlaying(false);
  const pauseFor = (time) => new Promise((resolve) => setTimeout(resolve, time));
  /** The example after this one, among those of the same kind. */
  const upNext = () => scenarios.filter((item) => item.kind === scenario.kind)[scenarios.filter((item) => item.kind === scenario.kind).indexOf(scenario) + 1];

  /** Play from here on. A tour goes on with the next example, and waits while the ride is out of view. */
  async function play({ byItself = false, after } = {}) {
    const mine = Symbol("play");
    play.current = mine;
    const alive = () => playing && play.current === mine;
    if (!planned(state)) load(scenario.id);
    state.pause = false;
    setPlaying(true, byItself);
    if (after) await after;
    else settle();
    while (alive()) {
      // Long enough to read the last message, also without any motion.
      await pauseFor(1500 + Math.min(6000, (state.chat.at(-1)?.text?.length ?? 0) * 34));
      while (alive() && byItself && !inView) await pauseFor(300);
      if (!alive()) return;
      if (state.pause) {
        const next = byItself && upNext();
        if (!next) break;
        guide($("next-ride"));
        $("next-ride")?.classList.add("is-picked");
        await pauseFor(900);
        if (!alive()) return;
        await choose(next.id);
        continue;
      }
      const action = planned(state);
      if (!action) break;
      await move(action, false);
      if (state.pause && !byItself) break;
    }
    if (alive()) stop();
  }

  function load(id) {
    scenario = scenarios.find((item) => item.id === id);
    past = [];
    state = start(scenario);
    drawn = null;
    settle();
  }

  $("play-toggle").addEventListener("click", () => (playing ? stop() : play()));
  $("restart").addEventListener("click", () => { stop(); load(scenario.id); });
  $("step-back").addEventListener("click", () => {
    stop();
    if (!past.length) return;
    state = past.pop();
    settle();
  });

  /* ---------- Choosing a ride ---------- */

  /** Set the train at the start of an example. Resolves when the agent has asked its first question. */
  async function choose(id) {
    for (const radio of document.querySelectorAll("#wants input")) radio.checked = radio.value === id;
    load(id);
    if (!calm.matches) { renderChat([]); await halt(run); }
  }

  /** The visitor picked an example, so it plays. */
  function ride(id) {
    stop();
    play({ after: choose(id) });
  }

  for (const { id, title, kind } of scenarios) {
    if (kind === "want") {
      $("wants").querySelector("fieldset").append(element("label", {}, element("input", { type: "radio", name: "route", value: id }), element("span", {}, title)));
    } else {
      const button = element("button", { type: "button" }, title);
      button.addEventListener("click", () => {
        ride(id);
        $("ride").scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
      });
      $("what-if-list").append(element("li", {}, button));
    }
  }
  $("wants").addEventListener("change", (event) => {
    // With reduced motion nothing moves until the visitor presses Play or an answer.
    if (calm.matches) { stop(); choose(event.target.value); } else ride(event.target.value);
  });
  $("wants").addEventListener("submit", (event) => event.preventDefault());

  /** The train arrives when the ride first comes into view. */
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

  /* The page plays the examples by itself, until the visitor touches the ride or presses Pause. */
  let inView = false;
  let touched = false;
  for (const kind of ["pointerdown", "focusin"]) {
    $("ride").addEventListener(kind, (event) => {
      touched = true;
      if (touring && !$("play-toggle").contains(event.target)) stop();
    });
  }
  $("wants").addEventListener("change", () => { touched = true; });
  new IntersectionObserver(([entry]) => {
    const first = entry.isIntersecting && !inView;
    inView = entry.isIntersecting;
    if (!first || touched || calm.matches) return;
    touched = true;
    play({ byItself: true, after: arriveOnce() });
  }, { rootMargin: "0px 0px -30% 0px" }).observe($("ride"));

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
})();
