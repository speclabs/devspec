/* The playground: you answer an agent, and a train carries the record along the route.
   rules.js says what can happen, scene.js draws it, and this file runs the conversation and the playing. */
(() => {
  "use strict";

  const { steps, scenarios } = window.DEVSPEC_ROUTES;
  const { host, typed, element, show, copyButton, onChange } = window.devspecSite;
  const { LINES, ENDS, start, answers, events, same, planned, destination, advance, arrive, labelOf } = window.devspecRules;
  const {
    FIRST, SIGNALS, shape, xOf, buildLine, dress, drawScene, drawHead, placeTrain, sendPage, setProgress, thinking, spinner,
    shows, forget, isLeaving, boxesLoading,
  } = window.devspecScene;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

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
    const frames = spinner();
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
        await wait(isLeaving() ? 480 : node.time + (entry.command ? 250 : 200));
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
        const word = saves ? "Saving" : thinking(state.line, stop, Math.floor(index / 2));
        setProgress(stop, part, word.toLowerCase());
        node.querySelector(".doing").textContent = `${word}…`;
        box.scrollTop = box.scrollHeight;
        setMeter(part);
        const loads = saves && index === writes;
        if (loads) onWrite?.();
        const boxes = loads ? Math.max(1, boxesLoading()) : 1;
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
    if (!shows(line)) return;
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
    if (!shows(state.line)) buildLine(state.line);
    if (between.moved) {
      const [from, to] = between.moved;
      const boarded = isLeaving();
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
    forget();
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
    forget();
    settle();
    renderChat(state.chat, true);
    drawHead();
  });
  drawHead();
})();
