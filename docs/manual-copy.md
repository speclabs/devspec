# Manual copy from `main`

Use this route when a developer does not want to install Python, UV, WinGet, Homebrew, or the devspec CLI. It copies the latest canonical files from the `main` branch.

![Manual copy flow](assets/manual-copy-flow.svg)

## 1. Check out `main`

Clone the repository at its latest `main` branch:

```powershell
git clone --depth 1 --branch main https://github.com/speclabs/devspec.git
```

The `main` checkout supplies the canonical `devspec/` directory and prebuilt agent-profile wrappers. No workflow content is generated during manual setup; repository state is target-specific setup metadata.

## 2. Copy one profile

Copy `devspec/` and the folder or file for the agent host into the target repository. Copy only the listed paths. In particular do not copy `.github/workflows/` — those are devspec's own release pipelines, and one of them requests publishing credentials.

| Profile | Copy from the `main` checkout | Copy into the target repository |
|---|---|---|
| Copilot | `devspec/`, `.github/skills/devspec-*/`, `.github/agents/devspec.*`, `.github/instructions/devspec.instructions.md` | `devspec/`, `.github/skills/devspec-*/`, `.github/agents/devspec.*`, `.github/instructions/devspec.instructions.md` |
| Codex | `devspec/`, `.agents/`, `AGENTS.md` | `devspec/`, `.agents/`, `AGENTS.md`; when the target already has one, copy only the block between the devspec markers into it |
| Claude | `devspec/`, `.claude/` | `devspec/`, `.claude/` |
| Cursor | `devspec/`, `.agents/`, `.cursor/` | `devspec/`, `.agents/`, `.cursor/` |
| Gemini | `devspec/`, `.agents/` | `devspec/`, `.agents/` |
| Antigravity | `devspec/`, `.agents/` | `devspec/`, `.agents/` |

Do not pre-copy individual foundation or work-item templates. When an agent needs a missing target artifact, the shared `work` protocol creates it from the matching `_template`; creating a work item initializes `story.md`, `meta.md`, and `decisions.md` from `devspec/work-items/_template`, and each later file, such as `tasks.md`, is created when the command that owns it first writes it. A `docs/` folder is added to a work item or quickfix only for an attachment or a visual sample.

The `main` checkout also carries devspec's own project records, which the CLI never installs. After copying, reset these in the target so it starts empty:

| Path | Action in the target repository |
|---|---|
| `devspec/architecture/artifact-queue.md` | Replace with `devspec/architecture/_template/artifact-queue.md` |
| `devspec/architecture/overview.md` | Replace with `devspec/architecture/_template/overview.md` |
| `devspec/quickfixes/QF-*/` | Delete; keep `README.md` and `_template.md` |
| `devspec/foundation/repository-state.md` | Replace as described in step 3 |

## 3. Set the target repository state

After copying `devspec/`, replace `devspec/foundation/repository-state.md` with the state that matches the target repository. Do not retain the state from the `main` checkout.

| Target repository | File contents |
|---|---|
| Existing source code | `State: existing` and `Start with: devspec.extract` |
| New or empty repository | `State: new` and `Start with: devspec.projectcontext` |

Use this exact Markdown structure:

```text
# Repository State

- State: <existing|new>
- Start with: `devspec.<extract|projectcontext>`
```

## 4. Verify and commit

Verify that every glob pattern in `devspec/install-manifest.txt` resolves to at least one copied file, that the selected agent wrapper is present, that `devspec/foundation/repository-state.md` has the target's intended state and start command, and that every row in step 2's reset table has been applied. Compare any same-named target wrapper before replacing it, then commit the copied files with the target repository.

## 5. Update manually

Pull the latest `main` branch, or make a fresh `main` checkout. Commit your own work first, then copy only the files `devspec/install-manifest.txt` lists, except `constitution.md`, and the files for your agent host. Compare before you replace a file you changed.

**Never copy over or reset these on an update. They hold your team's own work:**

- `devspec/constitution.md`
- `devspec/foundation/`, apart from `_template/` and `template-map.md`
- `devspec/architecture/overview.md`, `devspec/architecture/artifact-queue.md`, and `devspec/architecture/diagrams/`
- `devspec/quickfixes/QF-*/`
- `devspec/work-items/`, apart from `_template/`

The reset table in step 2 is for the first copy only.

To switch to the CLI later, commit everything, then run `devspec sync --target . --profile <hosts> --force`. It replaces the framework files with the packaged ones, keeps everything in the list above, and writes the manifest that later updates need.

When updating from 0.3.x:

- Move each `devspec/quickfixes/QF-<number>-<slug>.md` to `devspec/quickfixes/QF-<number>-<slug>/quickfix.md` without changing its content.
- Delete `devspec/contracts/devspec.finalize.md` and the copied `devspec.finalize` wrappers; `devspec.tasks` replaces it. Keep `devspec/work-items/_template/finalize.md`.
- Delete the copied `.github/prompts/devspec.*.prompt.md` files; `.github/skills/` replaces them. Delete the copied `.agents/skills/devspec-*.md` files; each skill now has its own folder. Delete the copied `.gemini/commands/devspec/` folder; Gemini CLI reads `.agents/skills/` now. Delete `discovery-exclusions.md`, `exploration-state.md`, and `extraction-coverage.md` from `devspec/foundation/_template/`; `extraction-state.md` there replaces them.
- In each work item's `meta.md`, change `stage: finalization` to `stage: tasks` and `devspec.finalize` to `devspec.tasks` in `next` and `resume`, and delete the `finalized_revision` line.
- In `AGENTS.md`, delete the old devspec heading, sentence, and command list before adding the marked block, so the commands are not listed twice.
- In each `finalize.md`, `tasks.md`, `implement.md`, and `review.md` without a `## Revision` heading, add `## Revision <n>` and `### Pass 1` under the title and move the existing headings down two levels.

An installation from 0.2.x has a different layout. Upgrade it with the CLI instead, as [Upgrade from devspec 0.2.x](setup-lifecycle.md#upgrade-from-devspec-02x) describes.
