# devspec

[![PyPI downloads per month](https://img.shields.io/pypi/dm/devspec?label=PyPI%20downloads)](https://pypistats.org/packages/devspec)
[![Windows downloads](https://img.shields.io/github/downloads/speclabs/devspec/devspec.exe?label=Windows%20downloads)](https://github.com/speclabs/devspec/releases)

devspec gives AI coding agents a repeatable way to plan, build, and review changes. Everything it records is a Git-tracked file in `devspec/`, so a teammate or a new session can pick up the work without the chat history.

[Try the workflows in your browser](https://speclabs.github.io/devspec/) before you install anything.

## Get started

You need a Git repository, an [agent host](#supported-agent-hosts) such as Claude Code or GitHub Copilot, and [uv](https://docs.astral.sh/uv/getting-started/installation/). Without uv, use [another way to install](#other-ways-to-install).

### Existing project: it already has code

1. In the project's root folder, install devspec, then commit the new files. Replace `claude` with [your agent host's profile](#supported-agent-hosts):

   ```powershell
   uvx devspec@latest init --repo-state existing --profile claude
   ```

2. In your agent host, run `/devspec-extract` once. It reads the code and records how the project works.
3. [Make a change](#make-a-change).

### New project: no code yet

1. In the project's root folder, install devspec, then commit the new files. Replace `claude` with [your agent host's profile](#supported-agent-hosts):

   ```powershell
   uvx devspec@latest init --repo-state new --profile claude
   ```

2. In your agent host, run `/devspec-projectcontext through: rules`. It asks about the product, the technology, the structure, the coding standards, and the rules.
3. [Make a change](#make-a-change).

The [get-started guide](https://github.com/speclabs/devspec/blob/main/docs/quickstart.md) explains each step and the questions you will be asked.

![Set up an existing or a new project](https://raw.githubusercontent.com/speclabs/devspec/main/docs/assets/foundation-routes.svg)

### Upgrade: the project already uses devspec

Commit your work, then run this in the project's root folder and commit the result. The [upgrade guide](https://github.com/speclabs/devspec/blob/main/docs/upgrade.md) shows how to preview it first.

```powershell
uvx devspec@latest sync --prune
```

## Make a change

| Your change | Type |
|---|---|
| Small and low risk | `/devspec-quickfix Fix the misspelled Orders label` |
| Something is broken and nobody knows why | `/devspec-investigate Orders export fails for managers` |
| Anything bigger | `/devspec-story Add customer export`, then the command each step names, until `/devspec-review` accepts the work |

Say `continue` at any time to run the next saved step. When a step is blocked, run `/devspec-clarify` and answer its question.

![Choose a route for a change](https://raw.githubusercontent.com/speclabs/devspec/main/docs/assets/delivery-routes.svg)

## Supported agent hosts

An agent host is the tool you run your agent in. Type `/devspec-<command>` in every host, or `$devspec-<command>` in Codex.

| Agent host | Profile | Installed files, besides `devspec/` | Type |
|---|---|---|---|
| GitHub Copilot | `copilot` | `.github/skills/`, `.github/agents/`, and `.github/instructions/devspec.instructions.md` | `/devspec-story`, or pick the `devspec.story` agent |
| OpenAI Codex | `codex` | `.agents/skills/` and `AGENTS.md` | `$devspec-story`; its app also lists `/devspec-story` |
| Claude Code | `claude` | `.claude/skills/` | `/devspec-story` |
| Cursor, now Grok Build | `cursor` | `.agents/skills/` and `.cursor/rules/devspec-workflow.mdc` | `/devspec-story` |
| Gemini CLI, 0.34.0 or later | `gemini` | `.agents/skills/` | `/devspec-story` |
| Google Antigravity | `antigravity` | `.agents/skills/` | `/devspec-story` |

For several hosts, separate the profiles with commas, such as `--profile claude,codex`, or use `all`. Every host runs the same workflow.

## Other ways to install

| You have | Guide |
|---|---|
| Python, and want a permanent installation | [Python](https://github.com/speclabs/devspec/blob/main/docs/setup-python.md) |
| Windows with WinGet | [WinGet](https://github.com/speclabs/devspec/blob/main/docs/setup-winget.md) |
| macOS or Linux with Homebrew | [Homebrew](https://github.com/speclabs/devspec/blob/main/docs/setup-homebrew.md), not available yet |
| None of these, or no permission to install tools | [Manual copy](https://github.com/speclabs/devspec/blob/main/docs/manual-copy.md) |

Once the CLI is installed, type `devspec` instead of `uvx devspec@latest`.

## Guides

| You want to | Read |
|---|---|
| Set up a project, step by step | [Get started](https://github.com/speclabs/devspec/blob/main/docs/quickstart.md) |
| Find the right command | [Choose a command](https://github.com/speclabs/devspec/blob/main/docs/workflows.md) |
| Follow a task from start to finish | [How-to guides](https://github.com/speclabs/devspec/blob/main/docs/how-to.md) |
| Copy a first prompt for any command | [Command examples](https://github.com/speclabs/devspec/blob/main/docs/command-examples.md) |
| Set up a project, or choose models and effort, in one prompt | [Cheat prompts](https://github.com/speclabs/devspec/blob/main/docs/cheat-prompts.md) |
| Upgrade a project to the newest version | [Upgrade in three steps](https://github.com/speclabs/devspec/blob/main/docs/upgrade.md) |
| Check an installation, or add or remove an agent host | [Manage an installation](https://github.com/speclabs/devspec/blob/main/docs/setup-lifecycle.md) |
| See what changed | Release notes for [1.1.0](https://github.com/speclabs/devspec/blob/main/docs/releases/1.1.0.md), [1.0.1](https://github.com/speclabs/devspec/blob/main/docs/releases/1.0.1.md), and [1.0.0](https://github.com/speclabs/devspec/blob/main/docs/releases/1.0.0.md), and the [changelog](https://github.com/speclabs/devspec/blob/main/CHANGELOG.md) |
| Know what a version number promises | [Versioning and compatibility](https://github.com/speclabs/devspec/blob/main/docs/versioning.md) |

## Contribute

The [contributing guide](https://github.com/speclabs/devspec/blob/main/CONTRIBUTING.md) explains how to open a pull request. Every contributor signs the [Contributor License Agreement](https://github.com/speclabs/devspec/blob/main/CLA.md) once, on their first pull request.

Run the tests with `uv run python -m unittest discover -s tests`. The [website guide](https://github.com/speclabs/devspec/blob/main/website/README.md) explains how to change the website. Maintainers release with the [release guide](https://github.com/speclabs/devspec/blob/main/packaging/README.md).

## License

devspec is released under the [Apache License 2.0](https://github.com/speclabs/devspec/blob/main/LICENSE).

Designed and built with love in India by Vikram Reddy for agentic developers around the world.
