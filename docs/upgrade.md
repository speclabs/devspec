# Upgrade devspec in a project

One command moves a project from 0.2.x or any later release to the newest one. Commit your own changes first, so the upgrade is a commit of its own. Then, in the project's root folder:

1. **Preview the upgrade.** This writes nothing:

   ```powershell
   uvx devspec@latest sync --prune --dry-run
   ```

2. **Apply it and check the result:**

   ```powershell
   uvx devspec@latest sync --prune
   uvx devspec@latest doctor
   ```

3. **Commit everything** with `git add -A` and `git commit`, so that Git records moved files as renames.

That is the whole upgrade. `sync` replaces the framework files, converts records an older release wrote, and with `--prune` deletes retired framework files. It never replaces your own records, such as work items, foundation records, and the constitution, and it keeps your text in `AGENTS.md`.

**Did you install the CLI yourself?** Upgrade it first:

| Installed with | Upgrade the CLI |
|---|---|
| uv | `uv tool upgrade devspec` |
| pipx | `pipx upgrade devspec` |
| WinGet | `winget upgrade --id SpecLabs.Devspec --exact` |

Then check that `devspec --version` shows the [newest version](https://pypi.org/project/devspec/), and type `devspec` instead of `uvx devspec@latest` in the steps above. When it still shows the old version, your package manager does not have the new one yet: use the `uvx` commands as they are, or wait.

**Did you copy the files by hand?** Follow [Update a manual copy](manual-copy.md#5-update-a-manual-copy).

## If the upgrade stops

| Message | What to do |
|---|---|
| `Sync conflicts` | Nothing was written. Someone edited the framework files it lists. Run the command again with `--force` to replace them, and use `git diff` to see what was replaced. Record a rule you want to keep with `/devspec-rules`. |
| `no usable install manifest here` | Name your agent hosts, such as `--profile claude,codex`. This happens with the old `core` profile from 0.2.x. |
| `this CLI is <older version>` | A newer devspec installed these files. Use `uvx devspec@latest`, or upgrade the CLI. Do not add `--force`: it puts the older files back. |
| `devspec doctor found errors` | Each line names the file and what is wrong with it. When it says to run `devspec sync`, do that. |

Did you merge a branch that was still on the old version? Run the three steps again.

## Upgrade from 0.3.x

What your team will notice in 1.0.0:

- **One command form.** Type `/devspec-story` in every agent host, instead of `/devspec.story` in Copilot and `/devspec:story` in Gemini CLI. Codex uses `$devspec-story`. Gemini CLI must be 0.34.0 or later.
- **Commands start only when you ask.** Type one, or say `continue`.
- **The route is one command shorter.** `devspec.tasks` now includes `devspec.finalize`.
- **The review checks more.** It looks at the change through five independent lenses, and can send a gap in the plan back to `devspec.tasks`.
- **A security exception needs a second person.** One that only an agent, or only the developer who raised it, confirmed stays proposed until a named reviewer approves it.
- **Codex, Cursor, and Gemini CLI read their commands from `.agents/skills/`.** Commit that folder.

What `sync --prune` changes in your files:

| File or record | Change |
|---|---|
| Work items at `finalization` or `devspec.finalize` | Move to `tasks` and `devspec.tasks` |
| `finalize.md`, `tasks.md`, `implement.md`, `review.md` | The old content is kept under `## Revision <n>` and `### Pass 1` |
| `devspec/quickfixes/QF-<number>-<slug>.md` | Moves to `QF-<number>-<slug>/quickfix.md`. When that file already exists, both stay; merge them by hand |
| `AGENTS.md` | devspec's text moves into a marked block, and yours stays |
| `.github/prompts/devspec.*.prompt.md`, `.agents/skills/devspec-*.md`, `.gemini/commands/devspec/`, and other retired files | Deleted, unless you changed them |

Open work carries on. A work item at `stage: review` continues there, and one whose tasks are all complete runs `/devspec-implement` once more to record its handover. Plans and repository paths written by 0.3.x stay valid.

`sync` never creates a foundation record. To add the new UI standards to a project with screens, run `/devspec-coding-standards`.

## Upgrade from 0.2.x

The three steps also apply every change listed for 0.3.x. In addition:

- **The `core` profile is gone.** Name your agent hosts with `--profile`, as the table above says.
- **`devspec/glossary.md` belongs to the framework now.** When you added terms to it, `sync` reports a conflict: copy your terms aside, run `sync --prune --force`, and record them with `/devspec-projectcontext`.
- **An old block may stay in `AGENTS.md`.** When you had edited the file, remove its 0.2.x instructions by hand; `sync` cannot tell them from yours.
- **A 0.2.x work item cannot be continued.** `doctor` lists it as a warning. Open a new one with `/devspec-story` for any work left in it.

See the [changelog](../CHANGELOG.md) for every change.
