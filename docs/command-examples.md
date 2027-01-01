# Command examples

A first prompt for every command. Copy one, change the words after the command, and run it in your agent host. In Codex, type `$` instead of `/`, such as `$devspec-story`. Is devspec not set up yet? See [Get started](quickstart.md).

| Command | Use it when | Example |
|---|---|---|
| `/devspec-extract` | An existing project needs its first records. | `/devspec-extract` |
| `/devspec-projectcontext` | A new project needs its purpose recorded, or a role, workflow, or term changed. | `/devspec-projectcontext We are creating an internal inventory service for warehouse staff.` |
| `/devspec-techstack` | The technology, how to build and test, or a devspec setting changed. | `/devspec-techstack Use .NET 10, PostgreSQL, Docker, and GitHub Actions; no source exists yet.` |
| `/devspec-codebase-structure` | Folders, module boundaries, or integrations need recording. | `/devspec-codebase-structure Add a layout for the database repository: solution → sqlproj → dbo/Tables, Stored Procedures, and MigrationScripts.` |
| `/devspec-coding-standards` | A coding or screen convention needs recording. | `/devspec-coding-standards Validate command inputs at the boundary; source: user directive` |
| `/devspec-rules` | An engineering, security, or business rule must always hold. | `/devspec-rules Require pull-request review, secret scanning, and OWASP controls with test evidence.` |
| `/devspec-story` | You have one feature, bug, or migration to take in. | `/devspec-story Add CSV export for warehouse stock with manager authorization.` |
| `/devspec-to-stories` | Work needs splitting into several work items, or publishing to a tracker. | `/devspec-to-stories Add CSV export, fix the login timeout, and archive old orders` |
| `/devspec-refine` | A story needs its open questions answered. | `/devspec-refine Analyze export limits, authorization behavior, and CSV compatibility.` |
| `/devspec-tasks` | A refined story needs its plan, or the plan needs correcting. | `/devspec-tasks` |
| `/devspec-implement` | A plan is ready to build, a review asked for rework, or a new name needs changing. | `/devspec-implement` or `/devspec-implement Rename add_customer to register_customer` |
| `/devspec-review` | The work is built. Run it in a new session. | `/devspec-review` |
| `/devspec-clarify` | A step is blocked by an open question. | `/devspec-clarify The retention period is seven years.` |
| `/devspec-changerequest` | A requirement arrives after planning, or the work is no longer wanted. | `/devspec-changerequest Also support JSON export.` or `/devspec-changerequest 26122601-customer-export withdraw: product cancelled the export` |
| `/devspec-quickfix` | One small, low-risk change is needed. | `/devspec-quickfix Fix the misspelled Orders label` |
| `/devspec-investigate` | Something is broken and nobody knows why. | `/devspec-investigate Orders export fails for managers. Log: C:\logs\export.txt` |
| `/devspec-walkthrough` | You want to understand code, or what a change would affect. | `/devspec-walkthrough How does order export work?` |
| `/devspec-peerreview` | A branch or pull request needs a review. | `/devspec-peerreview feature/export` |
| `/devspec-diagram` | You want a picture of one subject. | `/devspec-diagram DIA-002` |
| `/devspec-commit` | Uncommitted changes are ready. | `/devspec-commit` |
| `/devspec-pullrequest` | A change is ready to share. | `/devspec-pullrequest` |
| `/devspec-postmerge` | Your pull requests were merged. | `/devspec-postmerge` |

The [how-to guides](how-to.md) show the options of each command. For a longer job in one prompt, see [Cheat prompts](cheat-prompts.md).

## Confirm repository scope before every command

The first time a command needs a repository, it asks **What access requirement applies to this repository?** Your answer is recorded for the team in `devspec/foundation/codebase-structure.md`, and later commands do not ask again unless they need more.

| Choice | The agent may |
|---|---|
| `edit-and-test`, recommended for normal work | read, change, and run focused checks |
| `edit` | read and change approved files, but run nothing |
| `validation-only` | read what it needs and run approved checks, but change nothing |
| `reference-only` | read it as evidence |
| `release-coordination` | coordinate release information only, without opening the repository |
| `unavailable` | nothing; it cannot be reached now |

Choose Custom Answer for a narrower limit, such as one approved folder. For any repository other than the one that holds `devspec/`, the agent also asks for its folder on your machine. That path stays private and is never committed.

## Choose where the scaffold lives

The scaffold is the `devspec/` folder with your records.

| Layout | Use it when | What to do |
|---|---|---|
| In the project repository | One repository holds the code. | Follow [Get started](quickstart.md). |
| In a repository of its own | Several repositories share one record, or the team keeps specifications apart. | Create a Git repository such as `D:\Code\orders-spec` and set up devspec there, with `--repo-state existing` when the code repositories already hold code. Open it in your agent host, and name each code repository in your request. |

Keep one record per change. See [Work across several repositories](how-to.md#work-across-several-repositories).

## Start from a tracker item

When your agent host has a connector for GitHub, Azure DevOps, Jira, GitLab, or another tracker, or `gh`, `glab`, or `az boards` is signed in, give `/devspec-story` one link or ID:

```text
/devspec-story https://github.com/acme/orders/issues/42

/devspec-story JIRA-123

/devspec-story https://dev.azure.com/acme/commerce/_workitems/edit/12345
```

It asks before it reads the item, shows what it found, and asks again before it creates the work item. When an open work item already has that link, it names that one and asks whether to continue with it or open another, such as the backend and frontend parts of one issue. `/devspec-story` never changes anything in the tracker.

To go the other way, from work items to issues, see [Split a request into several stories](how-to.md#split-a-request-into-several-stories).

Before a team enables a connector, copy `devspec/foundation/_template/provider-integrations.md` to `devspec/foundation/provider-integrations.md` and record the approved hosts there. Never put a password or token in a devspec file.
