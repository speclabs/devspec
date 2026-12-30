/* Platform choices, install steps and copy buttons. Loaded before the playground, which uses its settings. */
(() => {
  "use strict";

  const HOSTS = {
    all: { name: "all agent hosts", files: ".agents/skills .claude/skills .cursor/rules .github/agents .github/instructions .github/skills AGENTS.md" },
    claude: { name: "Claude Code", files: ".claude/skills" },
    copilot: { name: "GitHub Copilot", files: ".github/skills .github/agents .github/instructions" },
    codex: { name: "OpenAI Codex", files: ".agents/skills AGENTS.md" },
    cursor: { name: "Cursor", files: ".agents/skills .cursor/rules" },
    gemini: { name: "Gemini CLI", files: ".agents/skills" },
    antigravity: { name: "Google Antigravity", files: ".agents/skills" },
  };
  const SYSTEMS = { windows: "Windows", macos: "macOS", linux: "Linux" };
  const PROJECTS = { existing: "Existing project", new: "New project", upgrade: "Upgrade" };
  const METHODS = {
    uvx: { cli: "uvx devspec@latest" },
    uv: { cli: "devspec", install: "uv tool install devspec", upgrade: "uv tool upgrade devspec" },
    pipx: { cli: "devspec", install: "pipx install devspec", upgrade: "pipx upgrade devspec" },
    winget: {
      cli: "devspec",
      install: "winget install --id SpecLabs.Devspec --exact",
      upgrade: "winget upgrade --id SpecLabs.Devspec --exact",
      note: "A new release reaches WinGet later than PyPI. If this shows a version before 1.0.0, use uvx until then.",
    },
  };
  const GET_UV = {
    windows: { command: "winget install --id astral-sh.uv --exact" },
    macos: { command: "brew install uv" },
    linux: { command: "pipx install uv" },
  };
  const UV_GUIDE = "https://docs.astral.sh/uv/getting-started/installation/";
  const DOCS = "https://github.com/speclabs/devspec/blob/main/docs/";

  const $ = (id) => document.getElementById(id);

  /* ---------- Settings ---------- */

  const settings = { host: "copilot", os: detectSystem(), project: "existing", method: "uvx" };
  const allowed = { host: HOSTS, os: SYSTEMS, project: PROJECTS, method: METHODS };
  const listeners = [];

  function detectSystem() {
    const name = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "").toLowerCase();
    if (name.includes("mac") || name.includes("iphone") || name.includes("ipad")) return "macos";
    if (name.includes("linux") || name.includes("android") || name.includes("x11")) return "linux";
    return "windows";
  }

  function restore() {
    for (const key of ["host", "os", "method"]) {
      let saved = null;
      try { saved = localStorage.getItem(`devspec-${key}`); } catch { /* Storage can be switched off. */ }
      if (saved && Object.hasOwn(allowed[key], saved)) settings[key] = saved;
    }
  }

  function change(key, value) {
    settings[key] = value;
    try { localStorage.setItem(`devspec-${key}`, value); } catch { /* The choice still holds on this page. */ }
    apply(true);
  }

  const prefix = () => (settings.host === "codex" ? "$" : "/");
  const typed = (command) => `${prefix()}devspec-${command}`;

  /* ---------- Install steps ---------- */

  function installSteps() {
    const { host, os, project, method } = settings;
    const way = METHODS[method];
    const inHost = host === "all" ? "your agent host" : HOSTS[host].name;
    const only = host === "all" ? " Some editors read the folders of more than one agent host and then list a command twice, so name only the ones your team uses if you can." : "";
    const steps = [];
    if (method === "uvx" || method === "uv") {
      steps.push({ title: "Get uv, if you do not have it", text: "uv downloads and runs devspec.", link: [UV_GUIDE, "Other ways to install uv"], command: GET_UV[os].command });
    }
    if (way.install) {
      steps.push(project === "upgrade"
        ? { title: "Upgrade the devspec command", text: way.note, command: `${way.upgrade}\ndevspec --version` }
        : { title: "Install the devspec command", text: way.note || "If devspec is not found afterwards, open a new terminal.", command: `${way.install}\ndevspec --version` });
    }
    if (project === "upgrade") {
      steps.push(
        { title: "Commit your own changes, then preview", text: "Run this in the project's root folder. It writes nothing.", command: `${way.cli} sync --prune --dry-run` },
        { title: "Apply the upgrade and check it", text: "Your work items, records and rules are kept.", command: `${way.cli} sync --prune\n${way.cli} doctor` },
        { title: "Commit the result", command: 'git add -A\ngit commit -m "Upgrade devspec"' },
        { title: "Carry on where you were", text: "Say this in your agent host.", command: "continue" },
      );
      return steps;
    }
    if (project === "new") {
      steps.push({ title: "Start a Git repository", text: "Run this in an empty folder. Skip it when the folder is a repository already.", command: "git init" });
    }
    steps.push(
      { title: "Add devspec to the project", text: `Run this in the project's root folder.${only}`, command: `${way.cli} init --repo-state ${project} --profile ${host}` },
      { title: "Commit the new files", command: `git add devspec ${HOSTS[host].files}\ngit commit -m "Add devspec"` },
      project === "new"
        ? { title: "Describe the project", text: `Type this in ${inHost}, not in the terminal. It asks about the product, the technology, the structure, the standards and the rules.`, command: typed("projectcontext through: rules") }
        : { title: "Record how the project works", text: `Type this in ${inHost}, not in the terminal.`, command: typed("extract") },
      { title: "Ask for your first change", command: typed("story Add customer export") },
    );
    return steps;
  }

  function element(tag, properties = {}, ...children) {
    const node = Object.assign(document.createElement(tag), properties);
    node.append(...children.filter((child) => child !== null && child !== undefined && child !== ""));
    return node;
  }

  /** Show a command so that a line can only break between its words, never inside an option such as --profile. */
  function show(code, command) {
    code.replaceChildren(...command.split(/(\s+)/).filter(Boolean).map((part) => (/\s/.test(part) ? part : element("span", { className: "word" }, part))));
    return code;
  }

  function copyButton(target, hidden) {
    const button = element("button", { type: "button", className: "copy" }, "Copy", element("span", { className: "vh" }, ` ${hidden}`));
    button.dataset.copy = target;
    return button;
  }

  function renderSteps() {
    const list = $("steps-list");
    list.replaceChildren(...installSteps().map((step, index) => {
      const item = element("li", {}, element("h4", {}, step.title));
      if (step.text || step.link) {
        const text = element("p", {}, step.text || "");
        if (step.link) text.append(" ", element("a", { href: step.link[0] }, step.link[1]), ".");
        item.append(text);
      }
      const id = `step-${index + 1}`;
      item.append(element("div", { className: "command" }, show(element("code", { id }), step.command), copyButton(id, `step ${index + 1}`)));
      return item;
    }));
    $("steps-title").textContent = `${PROJECTS[settings.project]} on ${SYSTEMS[settings.os]} with ${HOSTS[settings.host].name}`;
  }

  /* ---------- Applying a choice everywhere ---------- */

  function apply(announce) {
    // WinGet exists on Windows only, so another system falls back to uvx.
    if (settings.method === "winget" && settings.os !== "windows") settings.method = "uvx";
    for (const node of document.querySelectorAll("[data-os]")) node.hidden = !node.dataset.os.split(" ").includes(settings.os);
    for (const select of document.querySelectorAll("select[data-setting]")) select.value = settings[select.dataset.setting];
    for (const radio of document.querySelectorAll("#choices input[type=radio]")) radio.checked = settings[radio.name] === radio.value;
    for (const code of document.querySelectorAll("[data-devspec]")) show(code, typed(code.dataset.devspec));
    show($("quick-command"), `uvx devspec@latest init --repo-state existing --profile ${settings.host}`);
    renderSteps();
    if (announce) {
      $("steps-status").textContent = `Commands now fit ${HOSTS[settings.host].name} on ${SYSTEMS[settings.os]}.`;
      for (const listener of listeners) listener();
    }
  }

  document.addEventListener("change", (event) => {
    const { target } = event;
    if (target.matches("select[data-setting]")) change(target.dataset.setting, target.value);
    else if (target.matches("#choices input[type=radio]")) change(target.name, target.value);
  });

  /* ---------- Copy ---------- */

  async function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch { /* A browser can refuse; try the older way. */ }
    }
    const area = element("textarea", { value: text, readOnly: true, className: "vh" });
    document.body.append(area);
    area.select();
    let done = false;
    try { done = document.execCommand("copy"); } catch { done = false; }
    area.remove();
    return done;
  }

  const timers = new WeakMap();

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-copy]");
    if (!button) return;
    const source = $(button.dataset.copy);
    const text = source.textContent;
    const done = await writeClipboard(text);
    button.focus({ preventScroll: true });
    const status = $("copy-status");
    status.textContent = "";
    if (!done) {
      getSelection().selectAllChildren(source);
      status.textContent = "Copying is blocked here. The text is selected, so press Ctrl+C or Command+C.";
    }
    const label = button.firstChild;
    label.data = done ? "Copied" : "Selected";
    button.classList.toggle("is-copied", done);
    if (done) requestAnimationFrame(() => { status.textContent = text.length > 300 ? "Copied the whole prompt" : `Copied: ${text}`; });
    clearTimeout(timers.get(button));
    timers.set(button, setTimeout(() => {
      label.data = "Copy";
      button.classList.remove("is-copied");
    }, 2400));
  });

  restore();
  apply(false);

  window.devspecSite = { host: () => ({ id: settings.host, name: settings.host === "all" ? "The agent" : HOSTS[settings.host].name }), typed, element, show, copyButton, onChange: (listener) => listeners.push(listener) };
})();
