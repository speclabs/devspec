# CLI quick start

Use this guide after choosing a CLI installation route. For a no-installer workflow, use [manual copy from `main`](manual-copy.md) instead.

## 1. Initialize and validate

Choose the repository state that matches the target:

```powershell
# New repository: no source code to inspect
uvx devspec init --target . --profile all --repo-state new
uvx devspec doctor --target . --profile all

# Existing repository: source code is already present
uvx devspec init --target . --profile all --repo-state existing
uvx devspec doctor --target . --profile all
```

`all` installs every supported wrapper. Use `copilot`, `codex`, `claude`, `cursor`, `gemini`, or `antigravity` when the repository uses only that agent host.

## 2. Start the right workflow

Every `devspec.*` command begins by confirming repository scope: unless current canonical evidence already records it, it asks for each repository path, then one named access requirement per repository. Answer those before the command inspects any source. The route itself comes from `devspec/foundation/repository-state.md`, which `init` writes from `--repo-state`.

- New repository: author the foundation intentionally with `devspec.projectcontext → devspec.techstack → devspec.codebase-structure → devspec.coding-standards → devspec.rules`.
- Existing repository: run `devspec.extract` once. It creates the evidence-backed technical, business, workflow, and rule baseline, then asks whether to generate all the candidate diagrams, none, or a chosen subset. Any candidate left in the queue can be generated later with `/devspec.diagram DIA-002`, or `/devspec.diagram DIA-002 motion=explain` for an evidence-backed animated sequence.

Work route: `devspec.story → devspec.refine → devspec.tasks → devspec.implement → devspec.review`. `devspec.tasks` writes the readiness brief, the validation plan, and the ordered tasks in one run. `devspec.implement` builds the tasks one by one after an approach pre-pass and hands the change over without reviewing it. `devspec.review` is the independent gate and the only command that closes a story: run it next, ideally in a fresh session. It reviews and security-checks the change, asks you to attest each planned manual check, and then accepts the story, reopens the tasks its findings name for rework, or returns the plan to `devspec.tasks`. When only minor findings remain, it asks whether to accept or rework them. Every work item goes through refinement after intake, even when the source carried acceptance criteria.

When a command reports a blocker, run `devspec.clarify`: it resolves the one recorded decision and resumes the exact saved command. When a related requirement arrives after planning, run `devspec.changerequest` to append it, then refine and re-plan the new scope revision.

Use `devspec.quickfix` only for one localized, low-risk change. It routes API contracts, migrations, authentication/security, and breaking changes to the full route.

When something is broken and the cause is unknown, start with `devspec.investigate`. It reproduces the failure, proves the cause, leaves your source unchanged, and hands over to `devspec.quickfix` or `devspec.story`.

Two commands only read and report. `devspec.walkthrough` explains how code works or what a change would affect, and `devspec.peerreview` reviews any branch or pull request that is not a devspec work item.

Use `devspec.commit` at any time to commit your uncommitted changes. It writes [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) messages, makes one commit per purpose, and commits right away without pushing. Stage files first to commit only those.

Use `devspec.pullrequest` to share a change. It commits what is left, pushes the branch, and opens a pull request on GitHub, GitLab, or Azure DevOps, with before-and-after evidence for screen and API changes when it can capture it. Add `text only` to get the title and description to paste yourself.

## Workflow routes

![Foundation route](assets/foundation-routes.svg)

![Delivery route](assets/delivery-routes.svg)

For scenarios and examples, see the [developer workflow guide](workflows.md).

## Setup routes

- [Manual copy from `main`](manual-copy.md)
- [Python and uvx](setup-python.md)
- [WinGet](setup-winget.md)
- [Homebrew](setup-homebrew.md)
- [CLI lifecycle](setup-lifecycle.md)
