# CLI lifecycle

Use this guide only after installing the devspec CLI through `uvx`, `uv tool`, `pipx`, WinGet, or Homebrew. It covers CLI initialization, validation, upgrades, canonical-artifact synchronization, and profile changes. Manual copying has its own [manual-copy lifecycle](manual-copy.md) and does not require this CLI flow.

## Lifecycle at a glance

![CLI installation and maintenance flow](assets/maintenance-flow.svg)

The terminal CLI is `devspec`. After initialization, the installed agent wrappers add the workflow commands, such as `/devspec-story`. They are intentionally different interfaces.

## Command map

With `uvx`, type `uvx devspec` wherever this guide says `devspec`.

| Goal | Use | Notes |
|---|---|---|
| Install the CLI | `uvx`, `uv tool`, `pipx`, WinGet, or Homebrew | Choose one package-manager route below. |
| Check version | `devspec --version` | Confirms the installed CLI. `devspec version` prints the same output. |
| Initialize, or add an agent host | `devspec init --target <path> --profile <hosts> --repo-state <new\|existing>` | Copies canonical artifacts and the files each host needs. `--profile` defaults to `all`. |
| Validate | `devspec doctor --target <path>` | Read-only check of the installed files and of every saved work-item and quickfix state. Exits 1 on errors. |
| Compare installed framework files | `devspec diff --target <path>` | Read-only drift report. Exits 1 when files are missing, modified, stale, obsolete, or recorded under another profile. |
| Synchronize canonical artifacts | `devspec sync --target <path> --dry-run` | Preview, then run without `--dry-run`. `--force` replaces framework files you changed, and `--prune` deletes retired ones you did not. |
| Run delivery work | Agent command such as `/devspec-story` or `/devspec-quickfix` | Use after initialization; see the [workflow guide](workflows.md). |

`--profile` takes `all`, one agent host, or several separated by commas, such as `claude,codex`. Leave it out of `doctor`, `diff`, and `sync` to use the hosts recorded in `devspec/.install-manifest.json`.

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

`all` installs the files for every supported host. Name only the hosts your team uses when you can: some editors read more than one host's skill folder, and may then list a command twice. Both entries do the same.

Commit the installed files, including `devspec/.install-manifest.json`. `sync` compares against that manifest to tell a stale packaged file from a local edit.

When your repository already has an `AGENTS.md`, your text stays as it is. devspec adds one block between `<!-- devspec:start -->` and `<!-- devspec:end -->`, and later changes only that block. Write your own instructions anywhere outside it.

## 3. Validate the CLI installation

Run Doctor after CLI initialization, after an upgrade, and before reporting a CLI setup problem:

```powershell
devspec doctor --target D:\Code\orders --profile all
```

Doctor reports as errors:

- a missing framework file, or a contract, protocol, or host file that someone changed after it was installed, because that changes what an agent is allowed to do. Keep project rules in `devspec/foundation/rules.md` instead.
- a work item or quickfix saved in a state no command accepts, such as a misspelled stage, which would leave the work stuck.
- records an earlier release wrote that `sync` still has to migrate.

It lists as warnings what a person should look at, such as a changed template, or an ID that two branches both used. It never changes a file.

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
devspec sync --target D:\Code\orders --dry-run
devspec sync --target D:\Code\orders
devspec doctor --target D:\Code\orders
```

`sync`:

- adds missing files and replaces framework files you have not edited.
- keeps a framework file you changed. When this version has an update for that file, it reports a conflict instead of guessing. It never touches project-owned files or the text around its block in `AGENTS.md`.
- migrates records an earlier release wrote. `doctor` names each one first.
- never deletes a file, unless you pass `--prune`. That deletes retired framework files whose content is still what devspec installed, and keeps every other one. Add `--dry-run` to see the list first.
- refuses to run when a newer CLI installed the files. Upgrade the CLI; do not use `--force` here, because it puts the older files back.

When `sync` reports a conflict it writes nothing at all, so review every listed file before using `--force`, which replaces all of them.

## 6. Change or add a profile

To add an agent host, run `init` with it. The hosts already installed stay:

```powershell
devspec init --target D:\Code\orders --profile codex --repo-state existing
```

Re-running `init` is safe: it skips unchanged files and never overwrites project-owned files. When the installed files come from another version, `init` refuses with exit code 2 and writes nothing. Run `devspec sync` first.

To remove a host, name the hosts to keep, and delete the files only the removed one used:

```powershell
devspec sync --target D:\Code\orders --profile claude,codex --prune --dry-run
devspec sync --target D:\Code\orders --profile claude,codex --prune
```

## 7. Start using the workflow

For a new repository, start with `/devspec-projectcontext`. For an existing repository, start with `/devspec-extract`. Then follow the route in [the workflow guide](workflows.md). Use `/devspec-quickfix` only for one localized, low-risk change.

## Upgrade from devspec 0.3.x

One `sync` upgrades the files and migrates every record. The [changelog](../CHANGELOG.md) describes what each change does.

1. Upgrade the CLI with its package manager, and confirm `devspec --version` reports 1.0.0 or later.
2. From a clean Git working tree in the target repository, preview the upgrade:

   ```powershell
   devspec doctor --target .
   devspec sync --target . --prune --dry-run
   ```

3. Apply it and validate it:

   ```powershell
   devspec sync --target . --prune
   devspec doctor --target .
   ```

4. Stage the result with `git add -A` so Git records the moves as renames, check it, and commit it, including `devspec/.install-manifest.json`.

What changes in your repository:

| Record or file | What `sync` does |
|---|---|
| Work item at `stage: finalization` or `next: devspec.finalize` | Changes them to `tasks` and `devspec.tasks`, because `devspec.tasks` now does both, and removes `finalized_revision` |
| `finalize.md`, `tasks.md`, `implement.md`, `review.md` | Wraps the old content in `## Revision <n>` and `### Pass 1`, with its headings two levels lower and the rest unchanged |
| `devspec/quickfixes/QF-<number>-<slug>.md` | Moves it unchanged to `QF-<number>-<slug>/quickfix.md`. When that file already exists, it leaves both and tells you; merge them by hand |
| `AGENTS.md` | Moves devspec's instructions into a marked block and keeps everything you added |
| Retired files, such as `.github/prompts/devspec.*.prompt.md`, `.agents/skills/devspec-*.md`, and `.gemini/commands/devspec/` | Deletes the ones you did not change, with `--prune` |

What your team will notice:

- **The route ends in a review.** `devspec.implement` hands over and never reviews its own work. `devspec.review` is the only command that completes a work item. A work item already at `stage: review` carries on there, and one whose tasks are all complete runs `devspec.implement` once more to record its handover.
- **One command form.** Type `/devspec-story` in every agent tool, instead of `/devspec.story` in Copilot and `/devspec:story` in Gemini CLI. Codex uses `$devspec-story`. Codex, Cursor, and Gemini CLI now get skills in `.agents/skills/`, so commit that folder. Gemini CLI has to be 0.34.0 or later. Run `sync --prune` when you use it: its old commands in `.gemini/commands/devspec/` still answer to `/devspec:story` until then. Commands no longer start by themselves; type one, or say `continue`.
- **A security exception needs a second person.** One confirmed only by an agent, or only by the developer who raised it, stays proposed until a named reviewer approves it.
- **Older plans stay valid.** A plan written before the Fails first column is not held to it. Foundation records are never created by `sync`; run a targeted command to add one, such as `/devspec-coding-standards` for `ui-standards.md`.
- **Folder paths leave Git.** `codebase-structure.md` no longer needs the path of a repository on someone's machine. An old one still works and is replaced the next time that row is written.

Run `sync` again after merging a branch that still carried old records. A manual-copy installation has no `sync`; follow the [manual copy guide](manual-copy.md#5-update-manually).

Attachments are committed with their record. For large binary files consider Git LFS. When `.gitattributes` forces text conversion on every file, exempt them with `devspec/**/docs/** -text`.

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

4. Review the retained obsolete files that `sync` lists, then delete the unchanged ones with `devspec sync --target . --prune`. They are framework files that later releases no longer ship, such as `devspec/adapters/`, `GEMINI.md`, `.agents/rules/`, `.github/skills/exploration-recovery/`, `.github/prompts/README.md`, `.github/prompts/PATTERNS.md`, the `.github/prompts/devspec.*.prompt.md` files, the flat `.agents/skills/devspec-*.md` files, and the `.gemini/commands/devspec/` folder. A file you changed is kept; delete it yourself once nothing references it. When your `AGENTS.md` had local changes, remove its old 0.2.x instructions by hand: `sync` cannot tell them from yours. Project records that 0.2.x tracked, such as `devspec/foundation/*.md` outside `_template/` and your work items, stay in place. `doctor` lists a 0.2.x work item as a warning, because no command can continue it: open a new one with `/devspec-story` for any work left in it.
5. Commit the result, including `devspec/.install-manifest.json`.

If `sync` reports a conflict, that file differs from what 0.2.x installed. `devspec/glossary.md` was project-owned in 0.2.x and is framework-owned now, so a customized glossary conflicts: copy your terms aside, resolve every other listed conflict the same way, run `sync --force`, and merge your terms back.
