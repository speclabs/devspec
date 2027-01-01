# devspec Lifecycle

This document owns the route graph: which command may follow which. The contracts in `devspec/contracts/` own what each command does, `devspec/protocols/state.xml` owns the shared state vocabulary, and `devspec/protocols/run.xml` owns where each state record lives.

## Work-item stages

| Stage | Next command | Also accepts |
|---|---|---|
| `intake` | `devspec.story`, to finish an intake that stopped part way | a withdrawal |
| `refinement` | `devspec.refine` | a withdrawal |
| `tasks` | `devspec.tasks` | `devspec.refine` to add related scope or try a prototype before planning; a withdrawal |
| `implementation` | `devspec.implement`, or `devspec.tasks` to correct the plan | `devspec.changerequest`; `devspec.tasks` while no task has started; a withdrawal |
| `review` | `devspec.review` | `devspec.implement` to rename or move something this work built; `devspec.changerequest`; a withdrawal |
| `complete` | none, final | a change opens a new linked work item through `devspec.story` |
| `withdrawn` | none, final | the same request opens a new work item |

- `devspec.review`'s `accepted` outcome is the only route to `complete`, and `devspec.changerequest withdraw: <reason>` the only route to `withdrawn`.
- A stage that records a material blocker sets `run: blocked` and goes to `devspec.clarify`, which returns it to the command it saved. When the answer is new scope or a withdrawal, clarify saves the command that owns it instead.
- Without an ID, `devspec/protocols/current-work-item.xml` selects the work item. That selection is private and never evidence.

## Quickfix stages

| Stage | Next command |
|---|---|
| `triage` | `devspec.investigate` while the cause is unknown, otherwise `devspec.quickfix` |
| `routed` | `devspec.story`; it stays open until a work item takes it over |
| `complete`, `withdrawn` | none, final |

## Route graph

- Existing repository: `devspec.extract → devspec.story`.
- New repository: `devspec.projectcontext → devspec.techstack → devspec.codebase-structure → devspec.coding-standards → devspec.rules → devspec.story`. A targeted update of any of them returns to its caller.
- Work item: `devspec.story → devspec.refine → devspec.tasks → devspec.implement → devspec.review`.
- Several work items at once: `devspec.to-stories → devspec.refine`, one work item at a time. `devspec.story` takes in one work item; `devspec.to-stories` splits work into several, or publishes work items to a tracker. A request that gives only one item and needs no issue goes to `devspec.story`. It runs at any point, and creating an issue for an existing work item changes no stage, run state, or next action.
- Back along that route: `devspec.tasks → devspec.refine` for an open requirement gap; `devspec.implement → devspec.tasks` for a plan gap, before or after editing began; `devspec.review → devspec.implement` for rework; `devspec.review → devspec.tasks` for a plan correction, which returns to `devspec.implement`, or straight to `devspec.review` when it added no work, or goes to `devspec.changerequest` when a requirement is missing or has to change.
- Change request: `devspec.changerequest → devspec.refine → devspec.tasks → devspec.implement → devspec.review`, at a new scope revision.
- Sorting a request: a `devspec.story` request the developer adds to an open work item goes to `devspec.refine` before planning, or `devspec.changerequest` after it. An independent request given to `devspec.changerequest` goes to `devspec.story`.
- Defect with an unknown cause: `devspec.investigate → devspec.quickfix`, or `devspec.investigate → devspec.story` when the fix is wider. `devspec.quickfix` sends it back to `devspec.investigate` when the recorded cause does not hold. A defect in a work item that is still being built goes into that item's implement.md and returns to its saved stage.
- Quickfix: `devspec.quickfix` ends complete or withdrawn, or `devspec.quickfix → devspec.story`.
- `devspec.diagram`, `devspec.commit`, `devspec.pullrequest`, `devspec.postmerge`, `devspec.peerreview`, and `devspec.walkthrough` run at any point, with or without a work item, and change no work item's or quickfix's stage, run state, or next action. A directly requested diagram that lacks evidence goes to `devspec.clarify`.
- `through: <command>` on a request runs several of these steps in one go, as `devspec/protocols/run.xml` defines. It always stops before `devspec.review`.
