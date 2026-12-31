# Cheat prompts

A cheat prompt does a longer job in one go. Copy it, paste it into a new session of your agent host in the project's root folder, and answer its questions. For a first prompt for a single command, see [Command examples](command-examples.md).

| Prompt | Who runs it |
|---|---|
| [Set up devspec](#set-up-devspec) | One person, once for each project, and again to upgrade |
| [Choose models and effort](#choose-models-and-effort) | Optional. Any developer who wants set models for some commands |

## Set up devspec

**Use it to** install devspec in a project, or to upgrade it to the newest release. It sets no model or effort.

**What it does**

1. Checks that nothing is uncommitted, and creates a branch.
2. Installs or upgrades devspec, and checks the result.
3. Reports what changed. It commits nothing until you say so.

```text
Set up this project with the latest devspec (https://github.com/speclabs/devspec).

1. Prepare
- Stop if this is not a Git repository with a commit, anything is uncommitted, or a merge or rebase is in progress.
- Without a devspec/ folder, ask me in one message which agents I use and whether the project has code.
- Fetch, and create the branch devspec/setup from the remote's default branch, or the local one without a remote. If the name is taken, add a number.

2. Install or upgrade devspec
- No devspec/ folder: uvx devspec@latest init --repo-state <new|existing> --profile <agents>
- Otherwise: uvx devspec@latest sync --prune --dry-run, and without a conflict the same command without --dry-run. With a conflict, show me the files and skip this step. Never use --force without my approval.
- Check the result: uvx devspec@latest doctor
- Without uvx, use an installed devspec if it is the newest release. Otherwise, ask before you install or upgrade a tool. If I may not install any, follow https://github.com/speclabs/devspec/blob/main/docs/manual-copy.md

3. Finish
- If you may not write a file or run a command, give it to me to do. If something else fails, show me the error, skip that step, and do not work around it.
- Report the devspec version before and after, the files changed, the checks, and what was skipped and why. Confirm that my own devspec records did not change.
- After a new installation, name the next command: devspec-extract with code, otherwise devspec-projectcontext.
- If nothing changed, go back to my branch and delete the new one. Otherwise, do not commit or push until I say so.
```

## Choose models and effort

**Use it to** choose which model and effort run three common commands. Set up devspec and commit the result first.

**What it does**

1. Checks that nothing is uncommitted, and creates a branch if you are on the default one.
2. Adds your model and branch rules to `AGENTS.md`, outside devspec's own block, and makes sure Claude Code reads them. Everyone who works in the project shares these rules.
3. Offers to pin the models in your personal agent files, which apply only to you. It asks first.
4. Reports what changed. It commits nothing until you say so.

**Before you copy it,** change the table to the models you can use. The names were checked on 30 December 2026. To save tokens, the table prefers a cheaper model for writing down a request and for cleaning up after a merge, and a stronger one for changing code.

```text
Set which model and effort my devspec commands use in this project.

1. Prepare
- Stop if this is not a Git repository with a commit, anything is uncommitted, or a merge or rebase is in progress.
- Stop if there is no devspec/ folder, and tell me to set up devspec first.
- Ask me in one message whether to pin the models on this machine (step 3), and which models in the table I can use.
- On the default branch, create the branch devspec/models. If the name is taken, add a number. On any other branch, stay there.

2. Add this section to AGENTS.md, outside devspec's marked block. If it exists, keep my changes and ask before you change a model. If there is a CLAUDE.md without `@AGENTS.md`, add that line to it, because Claude Code otherwise skips AGENTS.md.

## Model and branch rules

Never delete `gh-pages` or a release or version branch, such as `v3.5.x`, even when it is merged.

| Command | 1st choice | 2nd choice | In Codex |
|---|---|---|---|
| devspec-story | Claude Sonnet 5.6, medium | Claude Sonnet 5.5, medium | GPT-6.2-Sol, medium |
| devspec-postmerge | Claude Sonnet 5.6, medium | Claude Sonnet 5.5, medium | GPT-6.2-Sol, low |
| devspec-quickfix | Claude Opus 5.6, medium | Claude Opus 5.5, medium | GPT-6.3-Astra, medium |

- Use the 2nd choice when the 1st is not offered, not in my plan, over its limit, or retired. In Codex, use its own column.
- When no choice is left, stop, suggest the closest model and the other tool, and ask me. Never use a model outside the table without my answer.
- When an effort is not offered, use the next lower one. Always ask before using a higher one.
- You cannot switch models yourself: name the right one and wait. But a command whose skill or agent sets the model is already right, so just run it. When you cannot tell which model is in use, name the right one in one line and go on.
- Start each of these commands in a new session, to save tokens.

3. Pin the models, only if I said yes. Copy devspec's file to my personal folder, add the settings to its header, and show me the difference before you replace a file.
- Claude Code: .claude/skills/<command>/SKILL.md to ~/.claude/skills/, with the command's model and effort from the table, such as `model: claude-sonnet-5-6` and `effort: medium`. A pinned command does not start when its model is unavailable, so pin the first choice I can use, or none.
- GitHub Copilot: .github/agents/devspec.<name>.agent.md to ~/.copilot/agents/, with both choices from the table, such as `model: [claude-sonnet-5.6, claude-sonnet-5.5]`, `model-policy: required` and `reasoning-effort: medium`. It takes the first one available.
- Other agents: tell me what to choose in the model picker.

4. Finish
- If you may not write a file or run a command, give it to me to do. If something else fails, show me the error, skip that step, and do not work around it.
- Report the files changed, in the project and in my personal folder, and what was skipped and why.
- If nothing changed in the project and you created a branch, go back to mine and delete the new one. Otherwise, do not commit or push until I say so.
```

**When a model is not available**

| Situation | What happens |
|---|---|
| The 1st choice is not offered, not in your plan, over its limit, or retired | The agent names the 2nd choice, and you switch. A pinned Copilot agent takes it by itself. |
| Neither choice is available | The agent stops, suggests the closest model and the other tool, and asks you. |
| A model pinned in Claude Code becomes unavailable | The command does not start. Change `model` in `~/.claude/skills/<command>/SKILL.md`, or delete that file to use the session's model. |
| The effort is not offered | The agent uses the next lower one, and asks before a higher one. |

**Good to know**

- **An agent cannot switch the model or the tool itself.** Only a pin can, which is why the prompt offers it.
- **Codex cannot pin a model in a skill.** Choose the model in its picker before you start.
- **A pinned model costs more in a long session.** The new model has to read the whole conversation again, so start these commands in a new session.
- **Your agent host may refuse to write personal files.** The prompt then gives you the files or a command to run.
- **A pinned command is a copy of devspec's file.** After you upgrade devspec, run this prompt again to refresh it.
