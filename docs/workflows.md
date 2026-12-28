# Developer workflow routes

This page maps the routes. For step-by-step scenarios see [How to use devspec](how-to.md), for one first prompt per command see the [beginner command examples](command-examples.md), and for the exact rules read the contract in `devspec/contracts/`.

Type `/devspec-<command>` in every agent tool. The one exception is Codex, where a skill starts with a dollar sign: `$devspec-<command>`.

Everything is recorded in Git-tracked files under `devspec/`. Chat history is never the record, so another session or another developer can pick the work up.

## Pick a route

| Situation | Route |
|---|---|
| Existing service with unknown conventions | `/devspec-extract` once, then `/devspec-story` for the first change |
| New service repository | `/devspec-projectcontext → /devspec-techstack → /devspec-codebase-structure → /devspec-coding-standards → /devspec-rules` |
| Add a customer-export API and authorization | `/devspec-story → /devspec-refine → /devspec-tasks → /devspec-implement → /devspec-review` |
| Correct a known empty-state label | `/devspec-quickfix` |
| Find out why an export fails | `/devspec-investigate → /devspec-quickfix`, or `/devspec-investigate → /devspec-story` when the fix is wider |
| A requirement is blocked by a data-retention decision | `/devspec-clarify`, then the command it returns to |
| Add a related requirement after planning | `/devspec-changerequest → /devspec-refine → /devspec-tasks → /devspec-implement → /devspec-review` |
| Drop a work item | `/devspec-changerequest withdraw: <reason>` |
| Correct one outdated foundation record | The command `devspec/foundation/template-map.md` lists for it |
| Draw one diagram | `/devspec-diagram` |
| Learn how a flow works before changing it | `/devspec-walkthrough` |
| Review a teammate's pull request | `/devspec-peerreview` |
| Commit finished changes, or share them | `/devspec-commit`, or `/devspec-pullrequest` |
| Update your checkout after a merge and delete the merged branches | `/devspec-postmerge` |

The commands in the last five rows run at any point and never move a work item.

![Foundation routes](assets/foundation-routes.svg)

![Delivery routes](assets/delivery-routes.svg)

## Which size of change?

- **Quickfix:** one localized, low-risk change with one primary scope. It is built and checked in one command.
- **Work item:** anything that touches a public contract, stored data, security, several concerns, or a risk nobody has settled. It goes through refinement and an independent review.
- **Small work item:** the same route in fewer prompts. Add `through: tasks` or `through: implement`, such as `/devspec-story Add CSV export through: tasks`, and the agent runs each step in turn. It still asks its questions, writes every record, and stops at a blocker. It always stops before `/devspec-review`, which you run on its own.

## What the route guarantees

- **Nothing is built on a guess.** `/devspec-refine` settles what the work must do and reads it back to you, and `/devspec-tasks` plans how each part will be proven. A step that cannot be undone needs your approval first. A material question nobody can answer blocks the work until `/devspec-clarify` records the answer.
- **Every change is proven.** A fix or a new behavior has a check that fails before the change and passes after it, or a recorded reason why no check is practical.
- **You see it before it is built.** A new screen can be tried as a prototype before planning, and you check the files and names of a change before any code is written. After the build you see what differs.
- **The whole change is checked, not only its parts.** Before a handover, the project's own build and tests run once on everything, and each changed screen is opened. What could not be checked is recorded with the reason.
- **The builder does not approve its own work.** `/devspec-review` is the only command that completes a work item. It covers everything built since the work item's first edit, including work from before a change request.
- **Security findings in the change are never waved through.** An exception needs a named human reviewer other than the developer who confirmed it.
- **History is kept.** A change request or a correction adds a new section and never rewrites an earlier one.

## Continue later

Say `continue`. The agent resumes the work item you last used on this branch. Without one, it takes the only open work item or quickfix, and asks when there are several. To resume a quickfix while a work item is selected, name it: `/devspec-quickfix QF-<number>`.

## Settings

`devspec/foundation/preferences.md` records whether questions about screens show visual samples, and whether commands may hand read-only work to subagents. Change them with a targeted update, such as `/devspec-techstack Set Subagents to off`.

## Diagrams

`/devspec-extract` prepares a list of diagrams and asks which to generate. Later, generate one with `/devspec-diagram DIA-002`. Choose a pattern from the [diagram type guide](../devspec/architecture/_template/diagram-types.md), and see a [worked sample](../devspec/architecture/_template/diagram-sample.md). Output is a static SVG unless you ask for `motion=explain` or HTML.

![Diagram route](assets/diagram-route.svg)

## Install and maintain the framework

![Install and maintenance flow](assets/maintenance-flow.svg)

See the [CLI lifecycle](setup-lifecycle.md), or [manual copy](manual-copy.md) when you do not use the CLI.
