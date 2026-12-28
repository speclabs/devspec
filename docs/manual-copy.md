# Manual copy

Use this route when you cannot or do not want to install anything. You copy the framework files from the `main` branch. If you can run [uv](setup-python.md), [get started](quickstart.md) is shorter.

![Manual copy flow](assets/manual-copy-flow.svg)

## 1. Get the files

```powershell
git clone --depth 1 --branch main https://github.com/speclabs/devspec.git
```

## 2. Copy them into your project

Copy only the paths listed for your agent host. In particular do not copy `.github/workflows/`: those are devspec's own release pipelines, and one of them requests publishing credentials.

| Profile | Copy from the checkout | To the same path in your project |
|---|---|---|
| Copilot | `devspec/`, `.github/skills/devspec-*/`, `.github/agents/devspec.*`, `.github/instructions/devspec.instructions.md` | `devspec/`, `.github/skills/`, `.github/agents/`, `.github/instructions/` |
| Codex | `devspec/`, `.agents/`, `AGENTS.md` | `devspec/`, `.agents/`, `AGENTS.md`; when you already have one, copy only the block between the devspec markers into it |
| Claude | `devspec/`, `.claude/skills/devspec-*/` | `devspec/`, `.claude/skills/` |
| Cursor | `devspec/`, `.agents/`, `.cursor/` | `devspec/`, `.agents/`, `.cursor/` |
| Gemini | `devspec/`, `.agents/` | `devspec/`, `.agents/` |
| Antigravity | `devspec/`, `.agents/` | `devspec/`, `.agents/` |

## 3. Reset devspec's own records

The checkout also holds records of the devspec project itself. On this first copy only, change these in your project:

| Path | Action |
|---|---|
| `devspec/architecture/artifact-queue.md` | Replace with `devspec/architecture/_template/artifact-queue.md` |
| `devspec/architecture/overview.md` | Replace with `devspec/architecture/_template/overview.md` |
| `devspec/quickfixes/QF-*/` | Delete; keep `README.md` and `_template.md` |
| `devspec/foundation/repository-state.md` | Replace with the text below |

For a project that already has code:

```text
# Repository State

- State: existing
- Start with: `devspec.extract`
```

For a new project without code:

```text
# Repository State

- State: new
- Start with: `devspec.projectcontext`
```

## 4. Commit and start

Commit the copied files, then go on with step 2 of [Existing project](quickstart.md#existing-project) or [New project](quickstart.md#new-project). Do not create work-item or foundation files yourself: each command creates its own from a template.

## 5. Update a manual copy

Commit your own work first.

**With uv, once.** This updates every framework file, converts older records, keeps your own, and lets you [upgrade in three steps](upgrade.md) from then on:

```powershell
uvx devspec@latest sync --profile <hosts> --force
```

Then delete the [retired files](#retired-files), and commit.

**By hand.** Get the latest `main`, then copy the files that `devspec/install-manifest.txt` lists, except `constitution.md`, and the files of your agent host. Compare before you replace a file you changed. Never copy over your team's own work:

- `devspec/constitution.md`
- `devspec/foundation/`, apart from `_template/` and `template-map.md`
- `devspec/architecture/overview.md`, `devspec/architecture/artifact-queue.md`, and `devspec/architecture/diagrams/`
- `devspec/quickfixes/QF-*/`
- `devspec/work-items/`, apart from `_template/`

When you update from 0.3.x by hand, also delete the retired files and convert the older records.

### Retired files

- `devspec/contracts/devspec.finalize.md` and every `devspec.finalize` or `devspec-finalize` file of your agent host. Keep `devspec/work-items/_template/finalize.md`.
- `.github/prompts/devspec.*.prompt.md`, `.agents/skills/devspec-*.md`, and `.gemini/commands/devspec/`.
- `discovery-exclusions.md`, `exploration-state.md`, and `extraction-coverage.md` in `devspec/foundation/_template/`, and `clarify.md` in `devspec/work-items/_template/`.

A 0.2.x copy has more of them. Delete these too, because agents still read some of them:

- `GEMINI.md`, `.agents/rules/devspec-workflow.md`, `devspec/adapters/`, and `.github/skills/exploration-recovery/`. Keep any text of your own in `GEMINI.md`.
- `README.md` and `PATTERNS.md` in `.github/prompts/`, and `.github/agents/devspec.implement-task.agent.md`.
- `README.md` in `devspec/architecture/diagrams/`, `html/`, and `images/`, `decision.md` in `devspec/architecture/_template/`, and `diagrams.md` and `notes.md` in `devspec/work-items/_template/`.
- In `AGENTS.md`, the old instructions that start with `# Devspec Agent Instructions`, up to `<!-- devspec:start -->`. Keep any text of your own.

### Older records

- Move each `devspec/quickfixes/QF-<number>-<slug>.md` to `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`.
- In each work item's `meta.md`, change `stage: finalization` to `stage: tasks` and `devspec.finalize` to `devspec.tasks` in `next` and `resume`, and delete the `finalized_revision` line.
- In each `finalize.md`, `tasks.md`, `implement.md`, and `review.md` without a `## Revision` heading, add `## Revision <n>` and `### Pass 1` under the title and move the existing headings down two levels.
- In `AGENTS.md`, delete the old devspec heading, sentence, and command list before you add the marked block.

A 0.2.x copy has a different layout. Update it with uv, then delete everything both lists of retired files name.
