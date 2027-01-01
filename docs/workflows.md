# Choose a command

Type `/devspec-<command>` in every agent host. The one exception is Codex, where a skill starts with a dollar sign: `$devspec-<command>`.

## Set up

Do this once per project. [Get started](quickstart.md) explains each step.

| Your project | Route |
|---|---|
| Existing project with code | `/devspec-extract` |
| New project without code | `/devspec-projectcontext → /devspec-techstack → /devspec-codebase-structure → /devspec-coding-standards → /devspec-rules`, or `/devspec-projectcontext through: rules` in one go |

![Set up an existing or a new project](assets/foundation-routes.svg)

## Change something

| Your change | Route |
|---|---|
| Small and low risk, such as a wrong label | `/devspec-quickfix` |
| Broken, and nobody knows why | `/devspec-investigate → /devspec-quickfix`, or `/devspec-investigate → /devspec-story` when the fix is wider |
| Anything bigger, such as a new export API | `/devspec-story → /devspec-refine → /devspec-tasks → /devspec-implement → /devspec-review` |
| Several changes in one request | `/devspec-to-stories → /devspec-refine`, then the rest of that route for each story |

**One or several?** `/devspec-story` takes in one work item. `/devspec-to-stories` splits work into several, or publishes work items to a tracker.

**Which size is it?** Use a quickfix for one localized change. Use a work item for anything that touches a public contract, stored data, security, several concerns, or a risk nobody has settled. For a small work item, add `through: implement` to run every step before the review in one go, such as `/devspec-story Add CSV export through: implement`.

![Choose a route for a change](assets/delivery-routes.svg)

## When something changes or stops

| Situation | Command |
|---|---|
| You come back later | Say `continue` |
| A step is blocked by an open question | `/devspec-clarify` |
| A related requirement arrives after planning | `/devspec-changerequest → /devspec-refine → /devspec-tasks → /devspec-implement → /devspec-review` |
| The work is no longer wanted | `/devspec-changerequest <work-item-id> withdraw: <reason>` |

## At any time

These run at any point and never move a work item.

| You want to | Command |
|---|---|
| Understand code, or what a change would affect | `/devspec-walkthrough` |
| Review a branch or a teammate's pull request | `/devspec-peerreview` |
| Draw a diagram | `/devspec-diagram` |
| Commit your changes | `/devspec-commit` |
| Open a pull request | `/devspec-pullrequest` |
| Pull the default branch and delete merged branches | `/devspec-postmerge` |

![How a diagram is made](assets/diagram-route.svg)

## Correct a project record

Run the command that owns the record, with what changed:

| What changed | Command |
|---|---|
| Product, roles, business workflows, or terms | `/devspec-projectcontext Managers now approve refunds` |
| Technology, how to build and test, or a devspec setting | `/devspec-techstack Record how to build, start, and test this project` |
| Folders, modules, integrations, or repository access | `/devspec-codebase-structure` |
| Coding or screen standards | `/devspec-coding-standards` |
| Engineering, security, or business rules | `/devspec-rules` |

## What the route guarantees

- **Nothing is built on a guess.** The requirements are read back to you before planning. A question nobody can answer blocks the work until `/devspec-clarify` records the answer.
- **You see it before it is built.** You can try a new screen as a prototype, and you check the files and names of a change before any code is written.
- **Every change is proven.** A fix or a new behavior has a check that fails before the change and passes after it, or a recorded reason why not.
- **The builder does not approve its own work.** Only `/devspec-review` completes a work item. A security exception needs a named human reviewer other than the developer who confirmed it.
- **History is kept.** A correction adds a new section and never rewrites an earlier one.

The exact rules of each command are in `devspec/contracts/`.
