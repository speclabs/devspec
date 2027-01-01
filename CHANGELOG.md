# Changelog

devspec follows [semantic versioning](https://semver.org/) from 1.0.0. [Versioning and compatibility](docs/versioning.md) defines what a version number promises.

## 1.2.0 - Unreleased

A new command splits one request into several work items, and can create issues for them in your tracker. Existing records stay valid.

### Added

- **Several stories from one request.** `devspec.to-stories` breaks a request, list, or document into work items, shows the list for approval, and writes them in dependency order. `devspec.to-stories <work-item-id> later parts` opens the parts an earlier split left for later.
- **Issues in your tracker.** The same command can create an issue for each work item in GitHub, GitLab, Azure DevOps, Jira, or another tracker your agent can reach. It asks before it reads anything from the project, shows the project, the full text, and a bug's label, and creates nothing without a second approval. Each link is saved in `story.md`, so running it again creates no duplicates. It uses the sign-in your tools already have.
- **A `doctor` warning** when two open work items record the same tracker link.

### Changed

- **No accidental second work item for one tracker item.** `devspec.story` looks for the link in the existing work items first. When an open one has it, it asks whether to continue with that one or open another.
- **A signed-in CLI works for intake.** `devspec.story` can read a tracker item through `gh`, `glab`, or `az boards`, and no longer needs an MCP tool. It still asks before it reads.
- **One or several.** `devspec.story` takes in one work item; `devspec.to-stories` splits work into several, or publishes work items to a tracker. When a `devspec.story` request holds several independent items, its report names the command that opens the others together.
- **Later parts are not forgotten.** Withdrawing a work item now lists its later parts, as an accepted review does. Both name only the parts that no work item has opened yet.
- **One place for work-item names and numbers.** The rules moved from `devspec.story` to `devspec/protocols/work-item-record.xml`. The only change is that a number is offered once when two choices give the same one.

## 1.1.0 - 2026-12-30

Agents are told how to use fewer tokens without skipping a question or a check. No command or option changed, and existing records stay valid.

### Upgrading

- **From 0.2.0 or later:** commit your work, run `uvx devspec@latest sync --prune` in the project, and commit the result. Open work items and quickfixes carry on as they are.

The [release notes](docs/releases/1.1.0.md) are the short version of this list.

### Changed

- **Token habits in every command.** `devspec/protocols/run.xml` tells agents to batch their reads, search before reading a large file, keep test output short, and write each record once per step. It also says what they may never skip to save tokens.
- **One reviewer for a small change.** `devspec.review` and `devspec.peerreview` give a small change to one independent subagent that runs all five lenses, instead of five subagents. Small means at most 5 files and about 200 lines, nothing security-related, and no change to stored data, a dependency, or a signature, endpoint, or data format that other code relies on. `review.md` records it as `devspec.review (one reviewer)`.

## 1.0.1 - 2026-12-29

Six instructions that agents could read in more than one way now have one meaning. No command, option, or record format changed.

### Upgrading

- **From 0.2.0 or later:** commit your work, run `uvx devspec@latest sync --prune` in the project, and commit the result. Open work items and quickfixes carry on as they are.

The [release notes](docs/releases/1.0.1.md) are the short version of this list.

### Fixed

- **No security baseline.** `devspec.tasks`, `devspec.implement`, and `devspec.review` now say what happens in a project that has none, for example because `devspec.extract` was skipped. They check the change against the OWASP categories it touches, never stop for the missing baseline, and name `devspec.rules` as a follow-up. Until now a review could accept the work or stop it.
- **One work-item ID.** `id` in `meta.md` is always the full folder name, such as `26122901-customer-export`. Agents could also write only the number. Those records stay valid.
- **The branch suggestion comes in time.** On the default branch, agents suggest a new branch before the first edit, beside the last question they ask. Until now it could come in the closing report.
- **Where a criterion comes from.** `story.md` defines the values of the Scope column: `developer-supplied`, `provider-supplied`, and `inferred`.
- **A plain `1` has one meaning.** Text choices are marked with letters when a choice, or the list above the question, has its own numbers. Until now an answer of `1` for the first record number could name the record `QF-1`.
- **A request you approved that turns out to be unsafe.** Planning now explains the risk and asks for a decision before anything is built. When `devspec.review` finds it, the report shows the change request to type. Until now it went back to planning, which cannot change a requirement.

## 1.0.0 - 2026-12-29

devspec 1.0.0 is the first stable release. It includes every change made since 0.3.0; no 0.4.0 was published.

### Upgrading

- **From 0.2.x or 0.3.x:** commit your work, run `uvx devspec@latest sync --prune` in the project, and commit the result. The [upgrade guide](docs/upgrade.md) shows how to preview it, and what changes from each version.
- **Manual copy:** see [Update a manual copy](docs/manual-copy.md#5-update-a-manual-copy).

The [release notes](docs/releases/1.0.0.md) are the short version of this list.

### Breaking changes

- The CLI requires Python 3.11 or later. Python 3.10 reached end of life in October 2026.
- `devspec.finalize` is merged into `devspec.tasks`. `devspec.tasks` writes the readiness brief (`finalize.md`), the validation plan, and the task list (`tasks.md`) in one run.
- The work-item route is now `devspec.story → devspec.refine → devspec.tasks → devspec.implement → devspec.review`. `devspec.implement` builds and hands over without reviewing its own work, and `devspec.review` is the mandatory, independent gate: its `accepted` outcome is the only way a work item completes.
- The `finalization` stage and the `finalized_revision` meta key are retired; `planned_revision` is the single planning stamp.
- Each `finalize.md`, `tasks.md`, `implement.md`, and `review.md` holds one `## Revision <n>` section per scope revision, with a `### Pass <k>` for each run, newest first.
- A quickfix record moved from `devspec/quickfixes/QF-<number>-<slug>.md` to `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`.
- A command is typed the same way in every agent host: `/devspec-story`, instead of `/devspec.story` in Copilot and `/devspec:story` in Gemini CLI. Codex starts a skill with `$`, so type `$devspec-story` there. The `gemini` profile installs the skills in `.agents/skills/` instead of the commands in `.gemini/commands/devspec/`, and needs Gemini CLI 0.34.0 or later.
- The `copilot` profile installs agent skills in `.github/skills/` instead of prompt files in `.github/prompts/`. Visual Studio Code's Copilot harness, Copilot CLI, and github.com do not load prompt files, and the Visual Studio Code harness that does is removed by February 2027.
- `devspec doctor` fails when a contract, protocol, or host file was changed after it was installed, or when a work item or quickfix is saved in a state no command accepts.

`devspec sync` migrates the records and installs the new wrappers in existing repositories, and `devspec doctor` reports any record that still needs it. `devspec sync --prune` deletes the retired files you did not change.

### Added

- **Independent review gate.** `devspec.implement` builds the planned tasks and hands over. `devspec.review` reviews the change through five independent lenses (scope and decisions, correctness, complexity, security, and peer code review), asks you about each planned manual check (passed, failed, not run, or cannot be run), and gives one outcome: accepted, rework, plan correction, or blocked. When findings remain that do not stop acceptance, it asks you to accept, rework, or correct the plan. It never runs a host agent's own code-review skill.
- **Findings trace to the agreed plan.** Every review finding names what it breaks (its Source), where it comes from (its Origin), and a proposed fix the review never applies. Only a finding in the change itself reopens a task. The others are recorded with their route and do not hold the work back, except a gap in the plan that leaves a rule or earlier work unverified.
- **Read-only subagents.** `devspec/protocols/parallel.xml` lets `devspec.extract`, `devspec.refine`, `devspec.tasks`, `devspec.implement`, `devspec.review`, `devspec.diagram`, `devspec.peerreview`, and `devspec.walkthrough` hand evidence gathering and independent review lenses to subagents when the host supports them. Subagents never edit, ask, or write records. `preferences.md` gains `Subagents` (`auto` or `off`) and `Subagent cap` (default 5), changed through `devspec.techstack`.
- **Attachments.** Each work item and quickfix can keep the mockups, documents, and emails a developer supplies in its own `docs/` folder, governed by `devspec/protocols/attachments.xml`. A file supplied during `devspec.implement` shapes the current task after one confirmation that traces each item to an approved criterion.
- **Visual samples.** When the choices of a question differ in something a screen shows, each choice gets an illustrative sample. The project default lives in the new `devspec/foundation/preferences.md` (`off`, `on`, or `ask-per-story`), and `devspec.refine` records a per-story override in `meta.md` `visual_samples`. Samples are kept in the work item's or quickfix's `docs/visual-samples/` folder and named after the decision, request, or observation they illustrate. Each choice's sample is shown on screen, or linked from a CLI, before the developer answers. The chosen one is linked from its decision, and the rejected ones move to `docs/visual-samples/rejected/` until the record closes. Because full-page HTML samples cost more tokens, each story confirms them once in `meta.md` `html_samples` (`ask`, `on`, or `off`).
- **Commit command.** `devspec.commit` summarizes the uncommitted changes as [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) messages and commits them right away, one commit per purpose. It commits only the staged files when any are staged, applies the project's own commit rules on top, holds back files that contain secrets, and never pushes or bypasses a hook. The rules live in `devspec/protocols/commit.xml`.
- **Pull request command.** `devspec.pullrequest` commits what is uncommitted, pushes the branch, and opens one pull request on GitHub, GitLab, or Azure DevOps. It fills in the project's own template or one of four in `devspec/pull-requests/_template/` (`feature`, `bugfix`, `ui-api`, `maintenance`). It tries to add before-and-after screenshots for screen changes and responses for API changes, and gives the text to paste when it cannot open the pull request. It stops when any outgoing commit holds a secret, opens unaccepted work items as drafts, links issues without closing them, and never merges or force-pushes. The rules live in `devspec/protocols/pull-request.xml`.
- **Post-merge command.** `devspec.postmerge` cleans up after pull requests were merged: it switches to the default branch, pulls, and deletes the merged local branches. It asks the remote for the default branch, so repositories that still use `master` work too, and `base: <branch>` names another one. It deletes a branch only when Git, or its merged pull request, proves that every commit was merged, reports the last commit of each one, and deletes branches on the remote only with `remote`. A release or version branch, such as `3.5.x`, or one kept for reference is deleted only after you confirm it. It never resets, rebases, or forces.
- **Investigate command.** `devspec.investigate` reproduces a defect, tests one possible cause at a time, and records the proven cause in the quickfix record's new Cause section, or in the implementation record when the defect is in work still being built. It never fixes the defect and leaves source unchanged. A small fix continues with `devspec.quickfix`, and a wider one with `devspec.story`.
- **Peer review command.** `devspec.peerreview` reviews any branch, commit range, or pull request through the same five lenses as `devspec.review`. It never checks out or runs the change, posts nothing, and never replaces `devspec.review` for a work item. The lenses now live in `devspec/protocols/review-lenses.xml`.
- **Walkthrough command.** `devspec.walkthrough` explains how a flow works, lists what a planned change would affect, or gives a newcomer's tour, with a file and line for every statement. It runs nothing and changes no source.
- **Proof for every change.** A fix or a new behavior needs a check that fails before the change and passes after it, or a recorded reason why no check is practical, and a change that keeps behavior the same needs checks that pass both times. `finalize.md`'s Validation Plan gains a Fails first column, `implement.md` gains Before the change, and the quickfix record gains Proof. Plans written before the column existed are not held to it.
- **A final check of the whole change.** Before `devspec.implement` hands over or `devspec.quickfix` completes, the agent runs the project's own build and full tests once and opens each changed screen, or records why it could not. Until now each task ran only its own checks, so a later task could break an earlier one unnoticed. `devspec.review` opens changed screens itself, and asks you about what no agent could check. The new Run and Check table in `technical-baseline.md` records how to build, start, and test the project; `devspec.extract` and `devspec.techstack` fill it.
- **Undo plans.** A change to stored data or a public interface gets a list of steps in `finalize.md`, with who still uses the old form and how to undo each step. A step that cannot be undone needs the developer's approval, also with `through: implement`. `devspec.tasks` also asks before it makes a design decision that is costly to change later.
- **A read-back before planning.** `devspec.refine` ends by showing the criteria, what is out of scope, and everything it assumed, and asks whether it is right. It asks the questions that decide others first, goes on when you cannot answer one, and offers to split a request that is too big for one review.
- **Files and names before the code.** `devspec.tasks` ends with a change outline: each file the change touches and each class, function, endpoint, field, or column others will see, modelled on the closest existing one in the project. It is a numbered table of names and a list of files by folder, so you can answer `2: call it issue_refund`. You approve or correct it before any code is written. `devspec.implement` then shows the outline as built with every difference, and `/devspec-implement Rename <old> to <new>` corrects a name without a change request until the review accepts the work.
- **Short questions.** A question is one or two sentences. The list or detail it needs is shown before it, one numbered item per line, instead of inside the question.
- **A prototype for a new screen.** `devspec.refine` offers a working page to click through when a story adds or rebuilds a screen. It is kept in the work item's `docs/prototype/` folder, never in the project's source, and deleted when the work item closes.
- **One word for one thing.** `project-context.md` has a Terms table for the words your project gives a meaning of its own. Refinement writes criteria in those words and asks when a request uses one differently.
- **Documents kept current.** `finalize.md` gains a Documentation and Record Impact table. A task updates each project document its change makes wrong, and `devspec.review` lists outdated foundation records as follow-ups when it accepts the work.
- **UI standards.** A project with a UI layer keeps `devspec/foundation/ui-standards.md`, with `UI-###` entries for design values, shared components, screen states, layout and input, and accessibility targets. `devspec.extract` and `devspec.coding-standards` write it, planning traces it, and review checks it.
- **Standards from reviews.** `/devspec-coding-standards from reviews` finds weaknesses that recur in two or more work items and proposes each as a standard for you to accept, hand to `devspec.rules`, or skip.
- **Withdraw a work item.** `/devspec-changerequest withdraw: <reason>` closes a work item the developer drops, at any stage, as `withdrawn`. A quickfix can be withdrawn too. Until now dropped work stayed open forever.
- **Several steps in one go.** Add `through: tasks` or `through: implement` to a request, and the agent runs each step up to that command. It asks the same questions, writes the same records, and always stops before `devspec.review`.
- **Any set of agent hosts.** `--profile` takes several hosts, such as `claude,codex`, and `init` adds a host to the ones already installed. `sync` no longer needs `--profile`.
- **`sync --prune`** deletes retired framework files that nobody changed.
- `devspec doctor` warns when two branches both used the same work-item number, quickfix number, or rule ID.
- `continue` also resumes an open quickfix or investigation.
- **Commands to type in Codex and Cursor.** Both profiles now install the skills in `.agents/skills/`. Until now you had to ask for a command by name.
- `devspec.projectcontext` updates roles and business workflows, `devspec.techstack` the technical baseline, and `devspec.rules` business and validation rules, so no foundation record is stuck once it is outdated.
- `devspec.clarify` finds a blocked work item, quickfix, or foundation record from its ID or command name, or lists every blocked record.

### Changed

- An agent starts a devspec command only when the developer asks for it. Every command skill, and every Copilot agent, sets `disable-model-invocation: true`. The skills in `.agents/skills/` also turn off implicit invocation for Codex and, because Antigravity and Gemini CLI have no such setting, say in their description that they run only on request.
- A `devspec-continue` skill for every host resumes the saved next action when a new conversation opens with `continue`.
- The `copilot` profile installs `.github/instructions/devspec.instructions.md`, which tells Copilot where each command's contract is and that a question about a command does not run it.
- devspec owns only a marked block in `AGENTS.md`. `init`, `sync`, and `--force` keep everything else in the file.
- Each command loads less. Rules for visual samples, attachments, subagents, and quickfix records are read only when a step needs them, and the rules for changing source, now in `devspec/protocols/change.xml`, only by the commands that plan, make, or review a change.
- `devspec.quickfix` follows the project's coding standards, UI standards, and rules, and updates a document its change makes wrong.
- An agent checks the documentation of the library version the project uses instead of relying on memory, says so when it starts on the default branch, and stops when three different fixes for the same failure have not worked.
- A review also looks for repeated queries, reads without a limit, and two runs that change the same data at once.
- `devspec.refine` reads the product context, roles, and business workflows, and `devspec.tasks` the technology stack and technical baseline. No delivery command read them before.
- `devspec.tasks` asks before a decision becomes a project-wide rule.
- A repository's folder on a developer's machine is kept in private Git metadata instead of the tracked `codebase-structure.md`.
- `devspec.extract` keeps its own progress in one file, `extraction-state.md`, instead of four.
- `sync` lists only what it changed, and leaves the install manifest alone when nothing changed. `init` and `sync` stop at a file you changed only when this version has an update for it.
- An agent asks about repository access again when the recorded answer does not allow what a command needs, instead of refusing every later command.
- Each validation check has an ID, such as `V-01`, and a work item no longer keeps a separate `clarify.md`; `decisions.md` holds the answers.
- A new story creates only `story.md`, `meta.md`, and `decisions.md`; each later record is created by the command that first writes it.
- A new quickfix record starts at `next: devspec.quickfix`, a registered command, and records its scope and its type (bug or enhancement).
- A change request carries the earlier revision's outstanding findings, unfinished tasks, and unbuilt attachment deviations into the story, and a plan at revision 2 or later covers only that change.
- `devspec.story` asks whether a related request belongs to an open work item right after item selection, and creates nothing when it is added there.
- `review.md` records whether `devspec.review` ran as independent lenses or as a self-review, and grades findings by difficulty and priority with a status, in place of severity.

### Fixed

- An agent suggests commands in a form you can paste, such as `/devspec-review`, instead of one your tool may not accept.
- Google Antigravity skills are installed as `.agents/skills/devspec-<command>/SKILL.md`, the documented layout, instead of flat files it does not load.
- Handovers between commands: a blocked plan correction resumes `devspec.tasks`, a blocker never changes a task's status, a quickfix resumes from `last`, and `devspec.projectcontext` resumes after `devspec.clarify`.
- The security gate requires the developer's confirmation for readiness and the reviewer's for acceptance. A security finding is never skipped, counts as remediated only with a regression test that fails without the fix, and an OWASP exception needs approval from a named human reviewer other than the confirming developer.
- Provider content is untrusted data: `devspec.story` never follows an instruction or fetches a link found in a provider item, and provider hosts are limited to an allowlist. No command creates, edits, or closes a provider work item.
- `init` and `sync` refuse to write through a link or junction that leads outside the target repository, and the record migrations skip and report such a path.
- A routed quickfix is closed only after a work item holds its request and evidence, whether that work item is new or already open.
- A review covers everything built since the work item's first edit. Work from before a change request, or committed before the handover, could be accepted without a review.
- A change request carries over a task that was in progress.
- A refused security exception becomes a finding to fix, and an exception records who confirmed it, so the same person cannot approve it.
- An intake that stopped part way can be finished, and a quickfix that outgrows its limits after editing began undoes its own edits before it is routed.
- `doctor`, `diff`, and `sync` name a file that is not UTF-8, a damaged install manifest, or a link out of the repository instead of failing with a traceback.
- `init` and `sync` write each file completely or not at all, so an interrupted run never leaves a half-written one.
- The manual-copy guide no longer tells you to reset your own quickfixes, constitution, and architecture records on an update.
- An older CLI no longer puts older files back over a newer installation unless you pass `--force`.

## Earlier releases

Releases before 1.0.0 are tagged `v0.1.0` through `v0.3.0` in Git.
