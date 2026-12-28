# Get started

Set up devspec in a project and make your first change. Choose the section that fits: [existing project](#existing-project) or [new project](#new-project). Does the project already use devspec? [Upgrade it](upgrade.md) instead.

![Set up an existing or a new project](assets/foundation-routes.svg)

## Before you start

You need three things:

- **A Git repository.** For a new project, run `git init` in an empty folder.
- **An agent host**, the tool you run your agent in. Note its profile name: `copilot`, `codex`, `claude`, `cursor`, `gemini`, or `antigravity`.
- **[uv](https://docs.astral.sh/uv/getting-started/installation/)**, which runs devspec without installing it. You can also install it with [Python](setup-python.md) or [WinGet](setup-winget.md), and then type `devspec` instead of `uvx devspec@latest`. To install nothing at all, use [manual copy](manual-copy.md).

## Existing project

Use this when the project already has code.

1. **Install devspec.** In the project's root folder, run this with your own profile name, then commit the new files, including `devspec/.install-manifest.json`:

   ```powershell
   uvx devspec@latest init --repo-state existing --profile claude
   ```

2. **Record how the project works.** In your agent host, run:

   ```text
   /devspec-extract
   ```

   It asks [what it may do in this repository](command-examples.md#confirm-repository-scope-before-every-command). For normal work, answer `edit-and-test`. Then it reads the code, tests, and configuration, and records the technology, structure, conventions, and rules it finds. At the end it lists diagrams it could draw: answer `Yes`, `No`, or the IDs you want.

3. **[Make your first change](#make-your-first-change).**

## New project

Use this when there is no code yet.

1. **Install devspec.** In the project's root folder, run this with your own profile name, then commit the new files, including `devspec/.install-manifest.json`:

   ```powershell
   uvx devspec@latest init --repo-state new --profile claude
   ```

2. **Describe the project.** In your agent host, run:

   ```text
   /devspec-projectcontext through: rules
   ```

   It asks [what it may do in this repository](command-examples.md#confirm-repository-scope-before-every-command). For normal work, answer `edit-and-test`. Then it asks about the product, the technology, the structure, the coding standards, and the rules. To do one topic at a time, leave out `through: rules` and run the command each step names.

3. **[Make your first change](#make-your-first-change).**

## Make your first change

| Your change | Type |
|---|---|
| Small and low risk | `/devspec-quickfix Fix the misspelled Orders label` |
| Something is broken and nobody knows why | `/devspec-investigate Orders export fails for managers` |
| Anything bigger | `/devspec-story Add customer export through: implement`, then `/devspec-review` in a new session |

`through: implement` runs refinement, planning, and implementation in one go. Leave it out to run each step yourself. The work is complete only when `/devspec-review` accepts it.

- **To carry on later,** say `continue`.
- **When a step is blocked,** run `/devspec-clarify` and answer its question.

## Good to know

- **Codex starts a skill with a dollar sign:** type `$devspec-story`, not `/devspec-story`.
- **Several agent hosts?** Separate the profiles with commas, such as `--profile claude,codex`, or use `all`.
- **You can skip step 2 at first.** `/devspec-quickfix`, `/devspec-investigate`, `/devspec-walkthrough`, `/devspec-peerreview`, `/devspec-commit`, `/devspec-pullrequest`, and `/devspec-postmerge` work without it.
- **Your `AGENTS.md` keeps its text.** devspec adds one marked block to it, for Codex only.
- **Wrong `--repo-state`?** Correct both lines in `devspec/foundation/repository-state.md`. Running `init` again does not change them.
- **To check an installation,** run `uvx devspec@latest doctor`. It changes nothing.

## Next

- [Choose a command](workflows.md): which command fits which situation
- [How-to guides](how-to.md): tasks from start to finish
- [Command examples](command-examples.md): a first prompt for every command
