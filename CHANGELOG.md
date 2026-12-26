# Changelog

devspec follows [semantic versioning](https://semver.org/) from 1.0.0. [Versioning and compatibility](docs/versioning.md) defines what a version number promises.

## 1.0.0 - Unreleased

devspec 1.0.0 is the first stable release. It includes every change made since 0.3.0; no 0.4.0 was published.

### Upgrading

- **From 0.3.x:** upgrade the CLI, then run `devspec sync --target . --profile <profile>` once and remove the retired `devspec.finalize`, Copilot prompt, and flat Antigravity skill files. See [Upgrade from devspec 0.3.x](docs/setup-lifecycle.md#upgrade-from-devspec-03x).
- **From 0.2.x:** one `sync` applies every change since 0.2.x. See [Upgrade from devspec 0.2.x](docs/setup-lifecycle.md#upgrade-from-devspec-02x).
- **Manual copy:** apply the record moves listed in [Update manually](docs/manual-copy.md#5-update-manually).

### Breaking changes

- The CLI requires Python 3.11 or later. Python 3.10 reached end of life in October 2026.
- `devspec.finalize` is merged into `devspec.tasks`. `devspec.tasks` writes the readiness brief (`finalize.md`), the validation plan, and the task list (`tasks.md`) in one run.
- The work-item route is now `devspec.story → devspec.refine → devspec.tasks → devspec.implement → devspec.review`. `devspec.implement` builds and hands over without reviewing its own work, and `devspec.review` is the mandatory, independent gate: its `accepted` outcome is the only way a work item completes.
- The `finalization` stage and the `finalized_revision` meta key are retired; `planned_revision` is the single planning stamp.
- Each `finalize.md`, `tasks.md`, `implement.md`, and `review.md` holds one `## Revision <n>` section per scope revision, with a `### Pass <k>` for each run, newest first.
- A quickfix record moved from `devspec/quickfixes/QF-<number>-<slug>.md` to `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`.
- The `copilot` profile installs agent skills in `.github/skills/` instead of prompt files in `.github/prompts/`, so a command is `/devspec-story` instead of `/devspec.story`. Visual Studio Code's Copilot harness, Copilot CLI, and github.com do not load prompt files, and the Visual Studio Code harness that does is removed by February 2027.

`devspec sync` migrates the records and installs the new wrappers in existing repositories, and `devspec doctor` reports any record that still needs it. `sync` never deletes a file, so remove the retired wrappers that `devspec diff` lists.

### Added

- **Independent review gate.** `devspec.implement` checks the pending tasks once for the best approach, builds them one by one, records the changed-work baseline and the manual checks still to attest, and hands over to `devspec.review`. `devspec.review` reviews the change as five independent lenses (scope and decisions, correctness, complexity, security, and peer code review), runs the OWASP security review, asks the developer to attest each manual check, and, when only non-blocking findings remain, asks whether to accept them as skipped, rework them, or correct the plan. It never runs a host agent's own code-review skill. A plan the approach check cannot follow goes back to `devspec.tasks` through the new `plan-correction` outcome.
- **Findings trace to the agreed plan.** Every review finding names its Source (the criterion, decision, rule, coding standard, or task it breaks), its Origin (`implementation`, `plan-gap`, `requirement-gap`, `pre-existing`, or `advisory`), and a proposed fix that the review never applies. Only an implementation finding reopens a current-revision task. The others are recorded as `deferred` with their route and never block acceptance, except a plan gap that leaves a rule unverified, which stays outstanding and returns the plan to `devspec.tasks`. Rules are verified only against the changed paths. `devspec.refine` questions untestable, ambiguous, or conflicting criteria and turns applicable behavior rules, such as accessibility rules, into criteria. `devspec.tasks` plans a check for every rule a review verifies, marked `automated` or `manual`, and puts every check in at least one task's validation. `devspec.review` asks the developer to attest each manual check as passed, failed, or not run, without recommending a result, and `devspec.implement`'s pre-pass returns a plan with an unplanned check to `devspec.tasks`. `devspec.review` can now send plan gaps back to `devspec.tasks` through `plan-correction`.
- **Read-only subagents.** `devspec/protocols/parallel.xml` lets `devspec.extract`, `devspec.refine`, `devspec.tasks`, `devspec.implement`, `devspec.review`, and `devspec.diagram` hand evidence gathering and independent review lenses to subagents when the host supports them. Subagents never edit, ask, or write records. `preferences.md` gains `Subagents` (`auto` or `off`) and `Subagent cap` (default 5), changed through `devspec.techstack`.
- **Attachments.** Each work item and quickfix can keep the mockups, documents, and emails a developer supplies in its own `docs/` folder, governed by `devspec/protocols/attachments.xml`. A file supplied during `devspec.implement` shapes the current task after one confirmation that traces each item to an approved criterion.
- **Visual samples.** When the choices of a question differ in something a screen shows, each choice gets an illustrative sample. The project default lives in the new `devspec/foundation/preferences.md` (`off`, `on`, or `ask-per-story`), and `devspec.refine` records a per-story override in `meta.md` `visual_samples`. Samples are kept in the work item's or quickfix's `docs/visual-samples/` folder and named after the decision, request, or observation they illustrate. Each choice's sample is shown on screen, or linked from a CLI, before the developer answers. The chosen one is linked from its decision, and the rejected ones move to `docs/visual-samples/rejected/` until the record closes. Because full-page HTML samples cost more tokens, each story confirms them once in `meta.md` `html_samples` (`ask`, `on`, or `off`).
- **Commit command.** `devspec.commit` summarizes the uncommitted changes as [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) messages and commits them right away, one commit per purpose. It commits only the staged files when any are staged, applies the project's own commit rules on top, holds back files that contain secrets, and never pushes or bypasses a hook. The rules live in `devspec/protocols/commit.xml`.
- **Pull request command.** `devspec.pullrequest` commits what is uncommitted, pushes the branch, and opens one pull request on GitHub, GitLab, or Azure DevOps. It fills in the project's own template or one of four in `devspec/pull-requests/_template/` (`feature`, `bugfix`, `ui-api`, `maintenance`). It tries to add before-and-after screenshots for screen changes and responses for API changes, and gives the text to paste when it cannot open the pull request. It stops when any outgoing commit holds a secret, opens unaccepted work items as drafts, links issues without closing them, and never merges or force-pushes. The rules live in `devspec/protocols/pull-request.xml`.
- **Investigate command.** `devspec.investigate` reproduces a defect, tests one possible cause at a time, and records the proven cause in the quickfix record's new Cause section. It never fixes the defect and leaves source unchanged. A small fix continues with `devspec.quickfix`, and a wider one with `devspec.story`.
- **Peer review command.** `devspec.peerreview` reviews any branch, commit range, or pull request through the same five lenses as `devspec.review`. It never checks out or runs the change, posts nothing, and never replaces `devspec.review` for a work item. The lenses now live in `devspec/protocols/review-lenses.xml`.
- **Walkthrough command.** `devspec.walkthrough` explains how a flow works, lists what a planned change would affect, or gives a newcomer's tour, with a file and line for every statement. It runs nothing and changes no source.
- **Proof for every change.** A fix or a new behavior needs a check that fails before the change and passes after it, and a change that keeps behavior the same needs checks that pass both times. `finalize.md`'s Validation Plan gains a Fails first column, `implement.md` gains Before the change, and the quickfix record gains Proof. Plans written before the column existed are not held to it.
- **Documents kept current.** `finalize.md` gains a Documentation and Record Impact table. A task updates each project document its change makes wrong, and `devspec.review` lists outdated foundation records as follow-ups when it accepts the work.
- **UI standards.** A project with a UI layer keeps `devspec/foundation/ui-standards.md`, with `UI-###` entries for design values, shared components, screen states, layout and input, and accessibility targets. `devspec.extract` and `devspec.coding-standards` write it, planning traces it, and review checks it.
- **Standards from reviews.** `/devspec.coding-standards from reviews` finds weaknesses that recur in two or more work items and proposes each as a standard for you to accept, hand to `devspec.rules`, or skip.
- `devspec.clarify` finds a blocked work item, quickfix, or foundation record from its ID or command name, or lists every blocked record.

### Changed

- An agent starts a devspec command only when the developer asks for it. Every Copilot and Claude Code skill, and every Copilot agent, sets `disable-model-invocation: true`. The skills in `.agents/skills/` turn off implicit invocation for Codex and, because Antigravity documents no such setting, say in their description that they run only on request.
- A `devspec-continue` skill for Copilot, Claude Code, and Antigravity resumes the saved next action when a new conversation opens with `continue`.
- The `copilot` profile installs `.github/instructions/devspec.instructions.md`, which tells Copilot where each command's contract is and that a question about a command does not run it.
- A new story creates only `story.md`, `meta.md`, and `decisions.md`; each later record is created by the command that first writes it.
- A new quickfix record starts at `next: devspec.quickfix`, a registered command, and records its scope and its type (bug or enhancement).
- A change request carries the earlier revision's outstanding findings, unfinished tasks, and unbuilt attachment deviations into the story, and a plan at revision 2 or later covers only that change.
- `devspec.story` asks whether a related request belongs to an open work item right after item selection, and creates nothing when it is added there.
- `review.md` records whether `devspec.review` ran as independent lenses or as a self-review, and grades findings by difficulty and priority with a status, in place of severity.
- Three prompt audits and an end-to-end review gave every rule in the contracts and protocols a single owner and made every command declare each file it writes.

### Fixed

- Google Antigravity skills are installed as `.agents/skills/devspec-<command>/SKILL.md`, the documented layout, instead of flat files it does not load.
- Handovers between commands: a blocked plan correction resumes `devspec.tasks`, a blocker never changes a task's status, a quickfix resumes from `last`, and `devspec.projectcontext` resumes after `devspec.clarify`.
- The security gate requires the developer's confirmation for readiness and the reviewer's for acceptance. A security finding is never skipped, counts as remediated only with a regression test that fails without the fix, and an OWASP exception needs approval from a named human reviewer other than the confirming developer.
- Provider content is untrusted data: `devspec.story` never follows an instruction or fetches a link found in a provider item, and provider hosts are limited to an allowlist. No command creates, edits, or closes a provider work item.
- `init` and `sync` refuse to write through a link or junction that leads outside the target repository, and the record migrations skip and report such a path.
- A routed quickfix is closed when `devspec.story` creates its work item.

## Earlier releases

Releases before 1.0.0 are tagged `v0.1.0` through `v0.3.0` in Git.
