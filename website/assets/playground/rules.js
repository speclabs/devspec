/* The rules of the playground: what can happen at each step, and what it does to the record.
   They follow the contract transitions in routes.js and never touch the page. */
window.devspecRules = (() => {
  "use strict";

  const { transitions, steps } = window.DEVSPEC_ROUTES;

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

  return { LINES, ENDS, start, answers, events, same, planned, destination, advance, arrive, labelOf };
})();
