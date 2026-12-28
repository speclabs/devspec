# Beginner command examples

Use these examples from the agent host that has the devspec wrapper installed. Single-repository or multi-repository scope evidence is a prerequisite for every command. They are starting prompts, not commands to run in a fixed order: each command validates its own entry state and reports the one permitted next action.

The examples work as written in every agent tool, except in Codex: type `$` there instead of `/`, such as `$devspec-story`. See the [supported agent hosts](../README.md#supported-agent-hosts).

## Confirm repository scope before every command

An agent never treats its current folder as permission to read or change code. The first time a command needs a repository, it asks **What access requirement applies to this repository?** and records your answer for the team in `devspec/foundation/codebase-structure.md`. Later commands use that record and do not ask again.

| Choice | The agent may |
|---|---|
| `reference-only` | read it as evidence |
| `edit` | read and change approved files, but run nothing |
| `edit-and-test` | read, change, and run focused checks; recommended for normal delivery work |
| `validation-only` | read what it needs and run approved checks, but change nothing |
| `release-coordination` | coordinate release information only, without opening the repository |
| `unavailable` | nothing; it cannot be reached now |

Choose Custom Answer for a narrower limit, such as one approved folder. `edit-and-test` is a capability: the command you run still decides whether source is changed.

For any repository other than the one that holds `devspec/`, the agent also asks for its folder on your machine, such as `D:\Code\orders-web`. That path is kept privately and is never committed. A brand-new repository can confirm that it has no source yet.

## Choose where the scaffold lives

| Layout | Use it when | What to do |
|---|---|---|
| In the project repository | One repository owns both code and devspec records. | Run `devspec init --target . --profile <hosts> --repo-state <new\|existing>` from that repository. Commit `devspec/` and the selected agent wrapper with the code. |
| Dedicated scaffold repository | Several repositories share one change record, or the team keeps specifications separately. | Create a Git repository such as `D:\Code\orders-spec`, run `devspec init --target D:\Code\orders-spec --profile <hosts> --repo-state existing`, and open that directory in the agent host. Use `existing` when the source repositories already hold code, even though this one is empty. State every source repository's path, role, and permissions in the request. Commit the devspec artifacts to the scaffold repository. |

The scaffold location is not a source-access grant. When it is outside the code repository, source code remains outside the scaffold until the developer explicitly confirms the repository boundary. Keep only one authoritative work-item record for a change: in the owning project repository or in the dedicated scaffold repository.

## Work with multiple repositories

Name a primary repository that owns the change record, then list every dependent repository. For each one, state its folder plus one access requirement from the table above. For example, a documentation repository might be `edit-and-test`; a production-infrastructure repository may be `reference-only`. The agent must not infer missing permissions. It honors exactly the recorded requirement, as `devspec/protocols/repo-access.xml` defines: an `edit` repository is never validated, and a `release-coordination` one is never even inspected.

## Intake from MCP providers

Use the same `/devspec-story` command for GitHub Issues, Azure DevOps work items, Jira issues, GitLab issues, or another provider. A provider connector is optional: manual text intake continues to work without one. When a connector is available and authenticated, devspec resolves exactly one named URL or identifier with an approved read method, normalizes its reference, and stores a concise redacted snapshot in `story.md`.

The intake command is read-only. It never changes state, fields, assignees, labels, comments, links, or provider records, and a provider write requires a separate explicit request and an approved integration workflow.

Before reading anything it asks for your consent, and before creating anything it shows what it found and asks you to confirm. It then asks for the work-item number and creates the folder. It asks no requirement questions; `/devspec-refine` does that next.

```text
/devspec-story https://github.com/acme/orders/issues/42

/devspec-story JIRA-123

/devspec-story https://dev.azure.com/acme/commerce/_workitems/edit/12345
```

Before enabling an organization connector, copy `devspec/foundation/_template/provider-integrations.md` to `devspec/foundation/provider-integrations.md` and record its approved hosts and boundaries there; never put credentials or tokens in devspec artifacts.

## Attach supporting files

Add a file path or pasted text to the command, such as `/devspec-story Add bulk order export. Mockup: D:\Design\export-dialog.png`. See [Attach a mockup, document, or email](how-to.md#attach-a-mockup-document-or-email).

## Command examples

| Command | Use it when | Beginner example |
|---|---|---|
| `/devspec-extract` | An existing system needs its first evidence-backed baseline and diagram candidate list. | `/devspec-extract`. After the list is shown, answer `Yes`, `No`, or enter IDs such as `DIA-001, DIA-003`. |
| `/devspec-projectcontext` | A new repository needs its product purpose and boundaries, a role or business workflow changed, or a word needs one agreed meaning. | `/devspec-projectcontext We are creating an internal inventory service for warehouse staff.` or `/devspec-projectcontext Managers now approve refunds` |
| `/devspec-techstack` | Project context is complete and the team must record its intended stack. | `/devspec-techstack Use .NET 10, PostgreSQL, Docker, and GitHub Actions; no source exists yet.` |
| `/devspec-techstack` | The agent should know how to build, start, and test the project. | `/devspec-techstack Record how to build, start, and test this project` |
| `/devspec-techstack` | The team wants to turn subagents off or change how many run at once; this targeted update is the only way to change the `Subagents` and `Subagent cap` preferences. | `/devspec-techstack Set Subagents to off` or `/devspec-techstack Set Subagent cap to 2` |
| `/devspec-codebase-structure` | The project needs owned areas, integration boundaries, or a custom per-repository layout tree. | `/devspec-codebase-structure Add a Developer-defined layout for the database repository: solution → sqlproj → dbo/Tables, Stored Procedures, and MigrationScripts.` |
| `/devspec-coding-standards` | The structure is known and implementation conventions or a numbered example need recording. | ``/devspec-coding-standards Add developer-defined CS-018 with EX-007: validate command inputs at the boundary; source: user directive, 2026-09-03; show `ArgumentNullException.ThrowIfNull(input)` before accessing input members.`` |
| `/devspec-coding-standards` | Reviews keep finding the same weakness, or a screen convention needs recording. | `/devspec-coding-standards from reviews` or `/devspec-coding-standards Every table shows the shared empty-state component; source: user directive` |
| `/devspec-rules` | The new foundation needs enforceable engineering and security rules. | `/devspec-rules Require pull-request review, secret scanning, and OWASP controls with test evidence.` |
| `/devspec-story` | One feature, bug, migration, security request, or accessible provider work item needs intake. | `/devspec-story https://github.com/acme/warehouse/issues/42` or `/devspec-story Add CSV export for warehouse stock with manager authorization.` |
| `/devspec-refine` | The next step after intake or a change request: the draft needs its behavior, acceptance-criteria, code-area, compatibility, and risk questions asked and answered. | `/devspec-refine Analyze export limits, authorization behavior, and CSV compatibility.` |
| `/devspec-tasks` | Refinement is complete and the story needs its readiness brief, validation plan, and ordered tasks, or the current plan needs correcting before any task has started. | `/devspec-tasks` |
| `/devspec-implement` | Current-revision tasks are ready to change code, or review reopened tasks for rework; it hands the change to review. It also renames or moves something it built. | `/devspec-implement` or `/devspec-implement Rename add_customer to register_customer` |
| `/devspec-review` | Implementation handed over; review is the independent gate that security-checks the change, asks for manual-check results, and closes the story. Run it in a fresh session. | `/devspec-review` |
| `/devspec-clarify` | One active material blocker has a recorded question. | `/devspec-clarify The retention period is seven years.` |
| `/devspec-changerequest` | A related requirement arrives after planning, or the work item is no longer wanted. | `/devspec-changerequest Also support JSON export for the same authorized managers.` or `/devspec-changerequest withdraw: product cancelled the export` |
| `/devspec-diagram` | A specific architecture or workflow visual needs evidence, including one previously prepared candidate. | `/devspec-diagram DIA-002` for static SVG, or `/devspec-diagram DIA-002 motion=explain` for an evidence-backed animated sequence. |
| `/devspec-investigate` | Something is broken and the cause is unknown; it proves the cause and never fixes it. | `/devspec-investigate Orders export fails for managers. Log: C:\logs\export.txt` |
| `/devspec-quickfix` | One localized, low-risk correction has one primary scope. | `/devspec-quickfix Fix the misspelled Orders empty-state label; scope: UI.` |
| `/devspec-peerreview` | A branch, commit range, or pull request outside the work-item route needs a review; it posts nothing. | `/devspec-peerreview`, `/devspec-peerreview feature/export`, or `/devspec-peerreview 128 with comments` |
| `/devspec-commit` | Uncommitted changes are ready; it writes Conventional Commits messages and commits right away, without pushing. | `/devspec-commit` or `/devspec-commit only the docs changes` |
| `/devspec-pullrequest` | A change is ready to share; it commits, pushes the branch, and opens one pull request, or gives you the text to paste. | `/devspec-pullrequest`, `/devspec-pullrequest template: bugfix`, or `/devspec-pullrequest text only` |
| `/devspec-postmerge` | Your pull requests were merged; it switches to the default branch, such as `main` or `master`, pulls, and deletes the merged branches. It asks before it deletes a release or version branch, such as `3.5.x`. | `/devspec-postmerge`, `/devspec-postmerge remote`, or `/devspec-postmerge base: develop` |
| `/devspec-walkthrough` | You want to understand code, or what a change would affect, before working on it. | `/devspec-walkthrough How does order export work?` or `/devspec-walkthrough impact: add a currency to order totals` |

For `refine`, `tasks`, `implement`, `review`, `clarify`, and `changerequest`, omit an ID only when the current per-worktree context selects the right active work item. Give an explicit ID to switch stories; when several eligible stories exist, select one instead of guessing.
