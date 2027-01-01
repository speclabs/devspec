# devspec

devspec records how this project is planned, built, and reviewed with a coding agent. Everything it knows is in this folder, so a teammate or a new session can continue the work.

**Run a command** as `/devspec-<command>`, or as `$devspec-<command>` in Codex. Records and contracts name it `devspec.<command>`. **Say `continue`** to resume open work. The full guide is at https://github.com/speclabs/devspec#readme.

## Which command

| You want to | Command |
|---|---|
| Record an existing project, once | `extract` |
| Describe a new project | `projectcontext`, `techstack`, `codebase-structure`, `coding-standards`, `rules` |
| Make a small, low-risk change | `quickfix` |
| Find out why something is broken | `investigate`, then `quickfix` or `story` |
| Make any bigger change | `story`, `refine`, `tasks`, `implement`, `review` |
| Split a big request into several work items, or create issues for them in your tracker | `to-stories` |
| Answer the question that blocks a step | `clarify` |
| Add a requirement after planning, or drop the work | `changerequest` |
| Understand code, or review a branch | `walkthrough`, `peerreview` |
| Draw a diagram | `diagram` |
| Commit, open a pull request, or clean up after a merge | `commit`, `pullrequest`, `postmerge` |

Add `through: implement` to a `story` request to run every step before the review in one go. Only `review` completes a work item. `lifecycle.md` holds every transition.

## What is in this folder

| Path | Holds | Who changes it |
|---|---|---|
| `foundation/` | What is true for the whole project: technology, structure, standards, and rules | The foundation commands |
| `work-items/`, `quickfixes/` | One folder for each change | The delivery commands |
| `architecture/` | The diagram list, the overview, and the diagrams | `extract` and `diagram` |
| `constitution.md` | Rare principles that hold across all work, with `CP-###` IDs | `projectcontext`, only when you ask |
| `contracts/` | What each command does | A devspec update |
| `protocols/` | Rules that several commands share. Each file says when it applies | A devspec update |
| `_template/` folders, `glossary.md`, `command-registry.md`, `lifecycle.md` | Templates and reference | A devspec update |

Keep your team's own rules in `foundation/rules.md`, not in `contracts/` or `protocols/`: an update replaces those.
