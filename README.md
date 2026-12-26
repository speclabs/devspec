# devspec

devspec is a compact, resumable spec-driven workflow for AI coding agents. Git-tracked `devspec/` artifacts are the canonical project state, so planning, implementation, review, and recovery never depend on chat history.

## Choose a setup route

| Your situation | Use this guide |
|---|---|
| No installer, Python, package manager, or CLI | [Manual copy from `main`](docs/manual-copy.md) |
| Python is available; one-off or persistent CLI use | [Python and uvx](docs/setup-python.md) |
| Windows package-manager installation | [WinGet](docs/setup-winget.md) |
| macOS/Linux package-manager installation | [Homebrew](docs/setup-homebrew.md) |
| Already installed the CLI; need init, upgrade, or profile changes | [CLI lifecycle](docs/setup-lifecycle.md) |
| A repository already uses devspec 0.3.x | [Upgrade from devspec 0.3.x](docs/setup-lifecycle.md#upgrade-from-devspec-03x) |
| A repository already uses devspec 0.2.x | [Upgrade from devspec 0.2.x](docs/setup-lifecycle.md#upgrade-from-devspec-02x) |

Manual copying and CLI installation produce the same canonical `devspec/` content and agent wrappers, once the manual route resets the project records listed in its guide. In either route, set the target repository's `repository-state.md` to `new` or `existing`. Choose one setup route; the CLI is optional.

## CLI quick start

```powershell
uvx devspec init --target . --profile claude,codex --repo-state existing
uvx devspec doctor --target .
```

`--profile` names the agent hosts your team uses, or `all`. Use `--repo-state new` for a repository with no source yet. The [CLI quick start](docs/quickstart.md) covers both routes and the first command to run.

`init` copies the canonical contracts, protocols, and templates plus the wrappers for the selected agent profile, generates `devspec/foundation/repository-state.md` from `--repo-state`, and seeds empty `devspec/architecture/overview.md` and `artifact-queue.md`. Those three files and `devspec/constitution.md` are project-owned: `init` and `sync` never overwrite them, even with `--force`. In an existing `AGENTS.md`, devspec adds and updates only its own marked block.

With `uvx`, type `uvx devspec` wherever these pages say `devspec`. Before a framework upgrade, inspect drift with `devspec diff --target .` and preview it with `devspec sync --target . --dry-run`.

## Supported agent hosts

Type `/devspec-<command>` in every host, or `$devspec-<command>` in Codex.

| Agent host | Profile | Installed wrapper | Type |
|---|---|---|---|
| GitHub Copilot | `copilot` | `.github/skills/`, `.github/agents/`, and `.github/instructions/devspec.instructions.md` | `/devspec-story`, or pick the `devspec.story` agent |
| OpenAI Codex | `codex` | `.agents/skills/` and `AGENTS.md` | `$devspec-story`; its app also lists `/devspec-story` |
| Claude Code | `claude` | `.claude/skills/` | `/devspec-story` |
| Cursor, now Grok Build | `cursor` | `.agents/skills/` and `.cursor/rules/devspec-workflow.mdc` | `/devspec-story` |
| Gemini CLI, 0.34.0 or later | `gemini` | `.agents/skills/` | `/devspec-story` |
| Google Antigravity | `antigravity` | `.agents/skills/` | `/devspec-story` |

Each wrapper only points at its contract in `devspec/contracts/`, so every host runs the same workflow. Codex, Cursor, Gemini CLI, and Antigravity share the skills in `.agents/skills/`. The `all` profile installs every wrapper. Saved records name a command as `devspec.story`, whatever host wrote them.

## Choose a workflow route

![Foundation route for new and existing repositories](docs/assets/foundation-routes.svg)

![Delivery route for quickfix and work items](docs/assets/delivery-routes.svg)

The [developer workflow guide](docs/workflows.md) lists which command fits which situation.

## How to

Follow the scenario-based [how-to guide](docs/how-to.md) to choose the right command, establish a baseline, deliver a story, work across repositories, or route a small fix safely. The [beginner command examples](docs/command-examples.md) give a first prompt for every command.

Two things to know at the start. The first command asks what the agent may do in this repository, and records your answer. After that, say `continue` at any time to run the next action the open work saved.

## Versions, contributing, and releases

[Versioning and compatibility](docs/versioning.md) defines what a version number promises, and the [changelog](CHANGELOG.md) records every release.

Run the test suite with `uv run python -m unittest discover -s tests`. Release pipelines, one-time publishing setup, and the release checklist are in [packaging/README.md](packaging/README.md).

## License

devspec is released under the [Apache License 2.0](LICENSE).
