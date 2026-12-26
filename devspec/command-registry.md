# Command Registry

Purpose and next route are the contract's own `<purpose>` and `<transition next>` values. Change the contract, not this table.

| Command | Purpose | Next route |
|---|---|---|
| `devspec.extract` | Inspect the approved existing system end-to-end, produce its technical, business, workflow, and rule baseline, and prepare an evidence-backed diagram candidate list for explicit generation approval. | `devspec.story`, `devspec.clarify` |
| `devspec.projectcontext` | Capture product purpose, users, outcomes, and scope boundaries. | `devspec.techstack`, `return-to-caller`, `devspec.clarify` |
| `devspec.techstack` | Capture evidence-backed runtime, frameworks, data, tooling, and delivery constraints. | `devspec.codebase-structure`, `return-to-caller`, `devspec.clarify` |
| `devspec.codebase-structure` | Capture or customize owned source roots, repository layouts, module boundaries, integrations, and repository access. | `devspec.coding-standards`, `return-to-caller`, `devspec.clarify` |
| `devspec.coding-standards` | Capture concise, reusable coding and UI conventions, followable examples, and anti-patterns from source evidence, developer-defined standards, or repeated review findings. | `devspec.rules`, `return-to-caller`, `devspec.clarify` |
| `devspec.rules` | Capture non-negotiable engineering, security, compliance, delivery, and accessibility rules. | `devspec.story`, `return-to-caller`, `devspec.clarify` |
| `devspec.story` | Create one concise work-item intake from a request or provider reference. | `devspec.refine` |
| `devspec.refine` | Make one draft story buildable through scoped review and material questions. | `devspec.tasks`, `devspec.clarify` |
| `devspec.clarify` | Resolve one active blocker and resume its originating stage. | `resume-origin` |
| `devspec.changerequest` | Append one related post-planning requirement without rewriting history. | `devspec.refine` |
| `devspec.tasks` | Produce the readiness brief, validation plan, and ordered, independently verifiable implementation tasks. | `devspec.implement`, `devspec.refine`, `devspec.clarify` |
| `devspec.implement` | Implement ready tasks one by one with focused validation and hand the changed work to devspec.review. | `devspec.review`, `devspec.tasks`, `devspec.clarify` |
| `devspec.review` | Independently review and security-check changed work against readiness, tasks, and validation evidence, and close the work item on acceptance. | `none`, `devspec.implement`, `devspec.tasks`, `devspec.clarify` |
| `devspec.diagram` | Create one evidence-backed diagram with duplicate checks and durable queue state. | `return-to-caller`, `none`, `devspec.clarify` |
| `devspec.investigate` | Reproduce one defect, prove its cause with evidence, and hand it to the command that fixes it. | `devspec.quickfix`, `devspec.story`, `devspec.clarify`, `none`, `return-to-caller` |
| `devspec.quickfix` | Implement and validate one localized, low-risk enhancement or bug fix. | `none`, `devspec.clarify`, `devspec.story` |
| `devspec.peerreview` | Review any branch, commit range, or pull request through the review lenses and report findings without changing anything. | `return-to-caller` |
| `devspec.commit` | Summarize the current uncommitted changes as Conventional Commits messages and commit them. | `return-to-caller` |
| `devspec.pullrequest` | Push the current branch and open one pull request with a clear title, description, and evidence. | `return-to-caller` |
| `devspec.walkthrough` | Explain how a feature or code area works, or what a planned change would affect, with evidence and without changing anything. | `return-to-caller` |

Work-item IDs are optional for `refine`, `tasks`, `implement`, `review`, `clarify`, and `changerequest`. Without an ID, resolve the private per-worktree current context and run only the work item's recorded `next` action. Use an explicit ID to switch stories; when several eligible work items exist, ask the developer to choose. `clarify` also accepts a QF ID or a foundation command name, and with none it lists every blocked work item, quickfix, and foundation record and resolves the one that is blocked.
