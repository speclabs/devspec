# CLI quick start

For a setup without an installer, use [manual copy from `main`](manual-copy.md) instead.

## 1. Install the framework in your repository

Name the agent hosts your team uses: one or more of `copilot`, `codex`, `claude`, `cursor`, `gemini`, and `antigravity`, separated by commas, or `all`.

When the repository already holds source code:

```powershell
uvx devspec init --target . --profile claude,codex --repo-state existing
uvx devspec doctor --target .
```

When it holds no source yet, use this instead:

```powershell
uvx devspec init --target . --profile claude,codex --repo-state new
uvx devspec doctor --target .
```

Then commit the new files, including `devspec/.install-manifest.json`. An `AGENTS.md` you already have keeps its text; devspec adds one marked block to it.

Chose the wrong state? Change both lines in `devspec/foundation/repository-state.md` by hand. `init` keeps that file.

## 2. Run the first command

Commands are written `/devspec.<command>` on this page. Type `/devspec-<command>` in Claude Code and GitHub Copilot, and `/devspec:<command>` in Gemini CLI. In Codex, Cursor, and Antigravity, ask for the command by name.

The first command asks what the agent may do in this repository. For normal delivery work answer `edit-and-test`. The answer is recorded for your team and not asked again, unless a later command needs more than it allows.

- **Existing code:** run `/devspec.extract` once. It records how the system works, its conventions, and its rules, with evidence.
- **No code yet:** run `/devspec.projectcontext through: rules`. It asks about the product, the technology, the structure, and the rules.

For a small fix or a question you can skip this step. `devspec.quickfix`, `devspec.investigate`, `devspec.walkthrough`, `devspec.peerreview`, `devspec.commit`, and `devspec.pullrequest` work without it.

## 3. Make a change

- **A small, low-risk fix:** `/devspec.quickfix Fix the misspelled Orders empty-state label`
- **Something is broken and nobody knows why:** `/devspec.investigate Orders export fails for managers`
- **Anything bigger:** `/devspec.story Add customer export through: implement`, then `/devspec.review` in a fresh session. `through: implement` runs refinement, planning, and implementation in one go; leave it out to run each step yourself. The change is not complete until `devspec.review` accepts it.

When a command reports a blocker, run `/devspec.clarify` and answer the one question. When you come back later, say `continue`.

## Next

- [Developer workflow routes](workflows.md): which command for which situation
- [How to use devspec](how-to.md): step-by-step scenarios
- [Beginner command examples](command-examples.md): one first prompt for every command
- [CLI lifecycle](setup-lifecycle.md): upgrades, and adding or removing an agent host
