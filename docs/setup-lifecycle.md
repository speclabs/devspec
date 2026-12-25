# CLI lifecycle

Use this guide only after installing the devspec CLI through `uvx`, `uv tool`, `pipx`, WinGet, or Homebrew. It covers CLI initialization, validation, upgrades, canonical-artifact synchronization, and profile changes. Manual copying has its own [manual-copy lifecycle](manual-copy.md) and does not require this CLI flow.

## Lifecycle at a glance

![CLI installation and maintenance flow](assets/maintenance-flow.svg)

The terminal CLI is `devspec`. After initialization, the installed agent wrappers expose the `devspec.*` workflow commands. They are intentionally different interfaces.

## Command map

| Goal | Use | Notes |
|---|---|---|
| Install the CLI | `uvx`, `uv tool`, `pipx`, WinGet, or Homebrew | Choose one package-manager route below. |
| Check version | `devspec --version` | Confirms the installed CLI. `devspec version` prints the same output. |
| Initialize | `devspec init --target <path> --profile <profile> --repo-state <new\|existing>` | Copies canonical artifacts and selected wrappers. `--profile` defaults to `all`. |
| Validate | `devspec doctor --target <path> --profile <profile>` | Read-only check of contracts, protocols, templates, and wrappers. Exits 1 on errors. |
| Compare installed framework files | `devspec diff --target <path>` | Read-only drift report. Exits 1 when files are missing, modified, stale, obsolete, or recorded under another profile. |
| Synchronize canonical artifacts | `devspec sync --target <path> --profile <profile> --dry-run` | Preview, then run without `--dry-run`; use `--force` only for reviewed framework-owned edits. |
| Run delivery work | Agent command such as `devspec.story` or `devspec.quickfix` | Use after initialization; see the [workflow guide](workflows.md). |

`sync` requires `--profile`. `doctor` and `diff` use the profile recorded in `devspec/.install-manifest.json` when you omit it, or `all` when there is no manifest.

`devspec upgrade` is not a CLI command; upgrade the package with its package manager, then use `diff` and `sync` to update the installed framework files.

## 1. Install devspec

Choose one supported CLI route:

| Platform or preference | Example |
|---|---|
| One-off, any OS | `uvx devspec --help` |
| Persistent Python install | `uv tool install devspec` or `pipx install devspec` |
| Windows package manager | `winget install --id SpecLabs.Devspec --exact` |
| Homebrew tap | `brew install speclabs/tap/devspec` |

For a no-installer setup, use [manual copy from `main`](manual-copy.md).

## 2. Initialize a repository

Use `existing` when source code already exists:

```powershell
devspec init --target D:\Code\orders --profile all --repo-state existing
devspec doctor --target D:\Code\orders --profile all
```

Use `new` before the first foundation workflow in a blank repository:

```powershell
devspec init --target D:\Code\orders --profile copilot --repo-state new
devspec doctor --target D:\Code\orders --profile copilot
```

`all` installs every supported wrapper. Use `copilot`, `codex`, `claude`, `cursor`, `gemini`, or `antigravity` when the repository uses only that agent host.

Commit the installed files, including `devspec/.install-manifest.json`. `sync` compares against that manifest to tell a stale packaged file from a local edit.

## 3. Validate the CLI installation

Run Doctor after CLI initialization, after an upgrade, and before reporting a CLI setup problem:

```powershell
devspec doctor --target D:\Code\orders --profile all
```

Doctor checks that each canonical contract, XML protocol, and selected adapter wrapper exists and that wrappers point to their matching contract. It does not modify repository code.

## 4. Upgrade the CLI

Upgrade using the same installation method:

```powershell
# uvx: use the latest package for the next command
uvx devspec@latest --help

# uv tool
uv tool upgrade devspec

# pipx
pipx upgrade devspec

# WinGet
winget upgrade --id SpecLabs.Devspec --exact

# Homebrew
brew update
brew upgrade devspec
```

After upgrading, synchronize and validate the target repository.

## 5. Compare and synchronize canonical framework files

Preview the exact upgrade first, then apply it:

```powershell
devspec diff --target D:\Code\orders
devspec sync --target D:\Code\orders --profile all --dry-run
devspec sync --target D:\Code\orders --profile all
devspec doctor --target D:\Code\orders --profile all
```

`sync` adds missing files and replaces packaged files that have not been locally edited. It never overwrites a locally modified framework-owned file unless `--force` is supplied, never overwrites project-owned artifacts, and never deletes retained obsolete wrappers. It also updates work-item `meta.md` stage, next, and resume values that a renamed or merged command left behind and drops retired `meta.md` keys, wraps each work-item record written before 1.0.0 in `## Revision <n>` and `### Pass 1`, and moves each flat `devspec/quickfixes/QF-<number>-<slug>.md` record into its own folder as `quickfix.md`; `doctor` reports any record or quickfix that still needs it. When `sync` reports a conflict it writes nothing at all, so review every listed file before using `--force`, which replaces all of them.

## 6. Change or add a profile

The install manifest records one profile: the one used by the latest `init` or `sync`. To add an agent host, re-run `init` with a profile that covers every host the repository uses, which is usually `all`:

```powershell
devspec init --target D:\Code\orders --profile all --repo-state existing
devspec doctor --target D:\Code\orders --profile all
```

Re-running `init` is safe: it skips unchanged files and never overwrites project-owned files. When a framework file differs from the packaged one, for example after a CLI upgrade, `init` refuses with exit code 2 and writes nothing; run `devspec sync --target . --profile all` first, which also adds a new host's wrappers. Do not add a host with its single profile. For example, `init --profile codex` in a Copilot repository adds `AGENTS.md` but records only `codex`, so `diff` then reports the Copilot wrappers as retained obsolete files and later `sync --profile codex` stops updating them.

Changing to a narrower profile does not delete wrappers from other agents. `diff` lists them as retained obsolete files. Remove them manually only after confirming no team member needs them.

## 7. Start using the workflow

For a new repository, start with `devspec.projectcontext`. For an existing repository, start with `devspec.extract`. Then follow the route in [the workflow guide](workflows.md). Use `devspec.quickfix` only for one localized, low-risk change.

## Upgrade from devspec 0.3.x

devspec 1.0.0 merges `devspec.finalize` into `devspec.tasks`, makes `devspec.review` the mandatory, independent gate after `devspec.implement`, and adds attachments and read-only subagents. A repository copied from `main` before the 1.0.0 release upgrades the same way; `sync` applies only what it still lacks.

The work-item route is now `devspec.story → devspec.refine → devspec.tasks → devspec.implement → devspec.review`; `devspec.review`'s `accepted` outcome is the only way a work item completes. `devspec.tasks` writes the readiness brief (still `finalize.md`), the validation plan, and the ordered task list (`tasks.md`) in one run, and corrects that plan before any task has started. The `finalization` stage and the `finalized_revision` key are gone; `planned_revision` is the one planning stamp. Each `finalize.md`, `tasks.md`, `implement.md`, and `review.md` now holds one `## Revision <n>` section per scope revision with a `### Pass <k>` inside it for each run, newest first.

`devspec.implement` checks the pending tasks once for the best approach, builds them one by one, and hands over to `devspec.review` without reviewing its own work. `devspec.review` reviews the change as independent lenses, runs the security review, asks the developer to attest each planned manual check, and, when only non-blocking findings remain, asks whether to accept them as skipped, rework them, or correct the plan.

The `review.md` template gains a `Reviewed by:` line (`devspec.review`, or `devspec.review (self-review)` when the review lenses could not run as subagents), the `plan-correction` outcome, the `proposed-not-applicable` and `proposed-false-positive` dispositions, and Source, Origin, Difficulty, Priority, Proposed fix, and Status columns in place of Severity in its Findings table, with a `deferred` status for findings that are not implementation defects. `finalize.md` gains a Planned verification column in Foundation Traceability and a Validation Plan table that marks each check `automated` or `manual`. The `implement.md` template gains Approach Pre-pass and Handover sections and no longer has its own security table; security results live in `review.md`. `finalize.md` gains a Proposed Exceptions table, `decisions.md` defines its Status values with `blocker` marking the active blocker, and the quickfix record gains Scope and Risk basis fields. A new `plan-correction` outcome lets the pre-pass hand a plan that needs changing back to `devspec.tasks`. A security finding counts as fixed only with a regression test that fails without the fix. An OWASP false-positive or not-applicable exception now needs approval from a named human reviewer other than the developer who confirmed it; `devspec.review` asks for the reviewer's name and approval evidence through `devspec.clarify`, so an existing exception confirmed only by an agent stays proposed until a person approves it. A change request carries the earlier revision's outstanding findings, unfinished tasks, and unbuilt attachment deviations into the story, and a revision 2 or later plan covers only that change. These changes migrate no record: a work item already at `stage: review` still runs `devspec.review`, a work item whose tasks are all complete resumes `devspec.implement` to record its handover, and an earlier review pass keeps its old columns and outcomes.

Each work item and quickfix can hold a `docs/` folder for the mockups, documents, and emails a developer supplies, governed by the new `devspec/protocols/attachments.xml`. To give a quickfix somewhere to keep them, its record moved from the flat file `devspec/quickfixes/QF-<number>-<slug>.md` to `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`. Work items need no migration.

The upgrade also adds `devspec/protocols/parallel.xml`. `devspec.extract`, `devspec.refine`, `devspec.tasks`, `devspec.implement`, `devspec.review`, and `devspec.diagram` may hand read-only evidence gathering and review lenses to subagents when the host supports them. `sync` never writes `foundation/preferences.md`, which commands create from its template, so an existing file has no `Subagents` or `Subagent cap` row; a missing row means `auto` with a cap of 5. A file that already records a cap, such as 4 from an earlier copy of `main`, keeps it. To turn subagents off or change the cap, run a targeted `/devspec.techstack` update, such as `/devspec.techstack Set Subagents to off`; do not edit `preferences.md` by hand.

The upgrade adds three commands. `devspec.investigate` proves the cause of a defect in a quickfix record without fixing it, `devspec.peerreview` reviews any branch or pull request, and `devspec.walkthrough` explains code or what a change would affect. It also adds `devspec/protocols/review-lenses.xml` and `devspec/protocols/quickfix-record.xml`, which hold rules that `devspec.review` and `devspec.quickfix` used to hold themselves.

`finalize.md` gains a Documentation and Record Impact table and a Fails first column in its Validation Plan, `implement.md` gains a Before the change column, and the quickfix record gains a Proof line and a Cause section. Records you already have need no change: a plan without the Fails first column is not held to it. A project with a UI layer can start its `foundation/ui-standards.md` with a targeted `/devspec.coding-standards` update; `sync` never creates it.

GitHub Copilot commands are now agent skills in `.github/skills/`, so type `/devspec-story` instead of `/devspec.story`. Visual Studio Code's Copilot harness, Copilot CLI, and github.com do not load the prompt files earlier releases installed. The `devspec.*` agents stay in the agent picker. Copilot and Claude Code no longer start a devspec command by themselves: type each one, or say `continue` to resume the saved next action. Google Antigravity skills moved from `.agents/skills/devspec-<command>.md` to `.agents/skills/devspec-<command>/SKILL.md`, the layout Antigravity loads.

1. Upgrade the CLI with its package manager, and confirm `devspec --version` reports 1.0.0 or later.
2. From a clean Git working tree in the target repository, preview the upgrade:

   ```powershell
   devspec doctor --target . --profile all
   devspec sync --target . --profile all --dry-run
   ```

   `doctor` lists each flat quickfix record and each record that still has the old layout. The dry run lists them under "Quickfix records that would be moved" and "Work-item records that would be wrapped", and lists every `meta.md` value it would change.
3. Apply the upgrade and validate it:

   ```powershell
   devspec sync --target . --profile all
   devspec doctor --target . --profile all
   ```

   `sync` moves each quickfix record unchanged. A record whose folder already holds a `quickfix.md` is left in place and reported; merge those two files by hand. It changes `stage: finalization` to `stage: tasks` and `next: devspec.finalize` to `next: devspec.tasks`, removes `finalized_revision`, and wraps each old record under the revision it was stamped with; the body is kept as it was, with its headings moved down two levels.
4. Remove the retired files. `sync` never deletes a file, and `diff` keeps listing them as retained obsolete files until they are gone: `devspec/contracts/devspec.finalize.md` and, for the hosts you installed, `.agents/skills/devspec-finalize.md`, `.claude/skills/devspec-finalize/`, `.gemini/commands/devspec/finalize.toml`, `.github/agents/devspec.finalize.agent.md`, and `.github/prompts/devspec.finalize.prompt.md`. Keep `devspec/work-items/_template/finalize.md`: it is the brief template. Also delete every `.github/prompts/devspec.*.prompt.md` and `.agents/skills/devspec-*.md` file; a leftover prompt file shows a duplicate command in editors that still load prompt files.
5. Stage the result with `git add -A devspec` so Git records the moves as renames, then commit it, including `devspec/.install-manifest.json`.

Run `sync` again after merging a branch that still carried flat quickfix records or old-layout work items. A manual-copy installation has no `sync`: move each record by hand as the [manual copy guide](manual-copy.md#5-update-manually) describes.

Attachments are committed with their record. For large binary files consider Git LFS. devspec does not edit `.gitattributes` or `.gitignore`: when `.gitattributes` forces text conversion on every file, exempt stored attachments with `devspec/**/docs/** -text`, and a stored file that `.gitignore` excludes is reported by the command instead of being stored.

## Upgrade from devspec 0.2.x

devspec 0.3.0 replaced the 0.2.x framework. Commands are now contracts in `devspec/contracts/` that load shared `devspec/protocols/`, every wrapper was regenerated, the CLI reports its version with `devspec --version` (the 0.2.x `devspec version` still works as an alias), and the `core` profile no longer exists. A 0.2.x installation upgrades in place, and one `sync` from 0.2.x to 1.0.0 also applies every 0.3.x change:

1. Upgrade the CLI with its package manager, and confirm `devspec --version` reports 1.0.0 or later.
2. From a clean Git working tree in the target repository, preview the upgrade:

   ```powershell
   devspec diff --target .
   devspec sync --target . --profile all --dry-run
   ```

   Use the profile the repository needs. A `core` installation has no direct equivalent: use `all`, or `copilot` if the repository does not rely on `AGENTS.md`. Untouched 0.2.x framework files are reported as stale and will be replaced, and work-item `meta.md` values left by the `devspec.grooming` to `devspec.refine` rename will be rewritten.
3. Apply the upgrade and validate it:

   ```powershell
   devspec sync --target . --profile all
   devspec doctor --target . --profile all
   ```

4. Review the retained obsolete files that `sync` lists; it never deletes them. They are framework files that 0.3.0 no longer ships, such as `devspec/adapters/`, `GEMINI.md`, `.agents/rules/`, `.github/skills/exploration-recovery/`, `.github/prompts/README.md`, `.github/prompts/PATTERNS.md`, the `.github/prompts/devspec.*.prompt.md` files, and the flat `.agents/skills/devspec-*.md` files. Keep any prompt file your team wrote. Delete them once nothing references them. Project records that 0.2.x tracked, such as `devspec/foundation/*.md` outside `_template/` and your work items, stay in place and are not reported.
5. Commit the result, including `devspec/.install-manifest.json`.

If `sync` reports a conflict, that file differs from what 0.2.x installed. `devspec/glossary.md` was project-owned in 0.2.x and is framework-owned now, so a customized glossary conflicts: copy your terms aside, resolve every other listed conflict the same way, run `sync --force`, and merge your terms back.
