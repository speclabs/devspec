# devspec Lifecycle

Canonical contracts in `devspec/contracts/` own command behavior. This document owns the legal route graph those contracts use. The shared state vocabulary — run states, stages, task statuses, evidence labels, the changed-work baseline, and resume semantics — lives in `devspec/protocols/state.xml`, and `devspec/protocols/run.xml` owns where each state record lives and which fields it holds.

## State records

- A diagram that serves a calling command records queue status, and its queue row is its state record; a directly requested diagram uses the foundation decision record. It then returns to its invoking workflow without changing that workflow's state.
- The selected current work item is private convenience state, never workflow evidence and never committed. `devspec/protocols/current-work-item.xml` owns where it is stored and how it is selected, validated, and cleared.

## Work-item stages

| Stage | Required next command or terminal outcome |
|---|---|
| `intake` | `devspec.story` |
| `refinement` | `devspec.refine` or `devspec.clarify` |
| `tasks` | `devspec.tasks` or `devspec.clarify` |
| `implementation` | `devspec.implement`, `devspec.clarify`, or `devspec.tasks` to correct the current-revision plan before any task has started or when `devspec.implement` or `devspec.review` requests a plan correction; a correction that blocks stays at `implementation` and resumes `devspec.tasks` |
| `review` | `devspec.review` or `devspec.clarify` |
| `complete` | terminal (`next: none`) |

Besides its saved next action, a work item at the `tasks` stage also accepts `devspec.refine` to add related scope before planning, and a planned work item that is not complete also accepts `devspec.changerequest` at the `implementation` and `review` stages; these off-route commands keep the current-work-item selection. A `complete` work item is never reopened: a change to it opens a new linked work item through `devspec.story`. Intake has no blocked state, because no record exists before the developer confirms it.

A work-item stage that records a material blocker routes to `devspec.clarify` and nowhere else. The foundation and quickfix triage stages do the same; the quickfix `routed` stage is non-terminal and routes only to `devspec.story`, which closes the record (`run: complete`, `next: none`) once the work item exists. `devspec/protocols/revision.xml` owns which revision each stage may read and write.

## Route graph

- Existing repository: `devspec.extract → devspec.story`.
- New repository: `devspec.projectcontext → devspec.techstack → devspec.codebase-structure → devspec.coding-standards → devspec.rules → devspec.story`. A targeted foundation update returns to its caller after completing its declared artifact.
- Work item: `devspec.story → devspec.refine → devspec.tasks → devspec.implement → devspec.review`. `devspec.review` is mandatory: its `accepted` outcome is the only route to `complete`. `devspec.tasks` writes the readiness brief, validation plan, and task list in one run. From `tasks`, it returns a story with an open or newly exposed requirement gap to `devspec.refine` as an active route, not a blocker. From `implementation`, it may re-run to correct its own plan at the same scope revision while no task is in-progress or complete, adding a new pass as `devspec/protocols/revision.xml` lays out. A new or widened requirement is not a correction and goes to `devspec.changerequest`. `devspec.implement` implements the tasks one by one and hands over without reviewing its own work: `implemented → devspec.review`; a pre-pass that finds the plan needs changing, such as a traced rule with no planned check, ends with `plan-correction → devspec.tasks`. `devspec.review` reviews and security-checks the change, asks the developer to attest each planned manual check, and, when only non-blocking findings remain, asks the developer to accept, rework, or correct the plan. Its results are `accepted → complete`, `rework-required → devspec.implement`, `plan-correction → devspec.tasks`, or `blocked → devspec.clarify`. Every finding names its Source and Origin; only an `implementation` finding reopens a task, and a finding about a plan gap, a requirement gap, code outside the change, or an earlier revision is deferred to its route instead of blocking acceptance.
- Work-item IDs are optional selectors for switching or resolving ambiguity. Without one, the current-work-item protocol resolves which work item a command acts on.
- `devspec.clarify` resolves one decision and resumes its saved originating command. It finds the blocked work item, quickfix, or foundation record itself, from an ID, a QF ID, or a foundation command name, or by listing every blocked record when none is given. `devspec.changerequest` is allowed only after planning and before the work item is complete, and always routes to `devspec.refine` with a new revision before `devspec.tasks` runs again. `devspec.quickfix` ends complete, blocks to `devspec.clarify`, or routes to `devspec.story`. `devspec.investigate` works on the same quickfix record before any fix: a proven cause goes to `devspec.quickfix`, or to `devspec.story` when the fix is not localized and low risk; missing evidence blocks to `devspec.clarify`; and a defect that needs no fix completes the record. It opens no record for a defect in a work item that is still being implemented or reviewed, and returns to that work item's saved stage. `devspec.diagram` returns to its caller, recording an evidence gap on its queue row instead of blocking the caller; a directly requested diagram ends terminal or blocks to `devspec.clarify`.
- `devspec.commit` may run at any point, with or without a work item. It commits the uncommitted changes, changes no record's stage, run state, or next action, and returns to its caller; it never blocks.
- `devspec.pullrequest` may run at any point under the same limits: it commits what is uncommitted, pushes the branch, and opens or updates its one pull request. A pull request that holds a work item `devspec.review` has not accepted opens as a draft; opening or merging one never completes a work item.
- `devspec.peerreview` and `devspec.walkthrough` may run at any point, with or without a work item. They read and report, change no stage, run state, or next action, and return to their caller. The one thing they may write is a repository's access row in `devspec/foundation/codebase-structure.md`, the first time that repository is used. `devspec.peerreview` never counts as the `devspec.review` a work item needs.
