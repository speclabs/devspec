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
| Codex | `devspec/`, `AGENTS.md` | `devspec/`, `AGENTS.md` |
| Claude | `devspec/`, `.claude/` | `devspec/`, `.claude/` |
| Cursor | `devspec/`, `.cursor/` | `devspec/`, `.cursor/` |
| Gemini | `devspec/`, `.gemini/` | `devspec/`, `.gemini/` |
| Antigravity | `devspec/`, `.agents/` | `devspec/`, `.agents/` |

Do not pre-copy individual foundation or work-item templates. When an agent needs a missing target artifact, the shared `work` protocol creates it from the matching `_template`; creating a work item initializes `story.md`, `meta.md`, and `decisions.md` from `devspec/work-items/_template`, and each later file, such as `tasks.md`, is created when the command that owns it first writes it. A `docs/` folder is added to a work item or quickfix only when the developer supplies an attachment.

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

Pull the latest `main` branch, or make a fresh `main` checkout. Compare the incoming files with the target repository, copy the approved changes, preserve local customizations, and retain the target's own `repository-state.md`. The CLI `doctor`, `init`, and package-manager upgrade paths are optional alternatives; they are not prerequisites for manual setup.

When updating from a release before 1.0.0:

- Move each `devspec/quickfixes/QF-<number>-<slug>.md` to `devspec/quickfixes/QF-<number>-<slug>/quickfix.md` without changing its content.
- Delete `devspec/contracts/devspec.finalize.md` and the copied `devspec.finalize` wrappers; `devspec.tasks` replaces it. Keep `devspec/work-items/_template/finalize.md`.
- Delete the copied `.github/prompts/devspec.*.prompt.md` files; `.github/skills/` replaces them. Delete the copied `.agents/skills/devspec-*.md` files; each Antigravity skill now has its own folder.
- In each work item's `meta.md`, change `stage: finalization` to `stage: tasks` and `devspec.finalize` to `devspec.tasks` in `next` and `resume`, and delete the `finalized_revision` line.
- In each `finalize.md`, `tasks.md`, `implement.md`, and `review.md` without a `## Revision` heading, add `## Revision <n>` and `### Pass 1` under the title and move the existing headings down two levels.
