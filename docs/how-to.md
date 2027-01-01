# How-to guides

Each guide takes one task from start to finish. To set up a project first, see [Get started](quickstart.md). To find the command for your situation, see [Choose a command](workflows.md).

Type `/devspec-<command>` in every agent host. The one exception is Codex, where a skill starts with a dollar sign: `$devspec-<command>`.

| Goal | Guides |
|---|---|
| Build | [Deliver a feature](#deliver-a-feature) · [Split a request](#split-a-request-into-several-stories) · [Answer the refinement questions](#answer-the-refinement-questions) · [Try a new screen](#try-a-new-screen-before-it-is-planned) · [Check files and names](#check-files-and-names-before-the-code-is-written) · [Attach a file](#attach-a-mockup-document-or-email) · [Compare screen choices](#compare-screen-choices-with-samples) · [Work across repositories](#work-across-several-repositories) |
| Fix | [Make a small fix](#make-a-small-fix) · [Find the cause of a bug](#find-the-cause-of-a-bug) |
| Continue or change course | [Continue](#continue-current-work-without-an-id) · [Resolve a blocker](#resolve-a-blocker) · [Add a requirement](#add-a-requirement-after-planning) · [Drop a work item](#drop-a-work-item) |
| Read and review | [Understand code](#understand-code-before-you-change-it) · [Review a pull request](#review-a-branch-or-a-pull-request) |
| Share | [Commit](#commit-changes-with-a-clear-message) · [Open a pull request](#open-a-pull-request) · [Clean up after a merge](#clean-up-after-a-merge) |
| Keep project records right | [Draw diagrams](#draw-diagrams) · [Run and check](#tell-the-agent-how-to-run-and-check-your-project) · [Coding and screen standards](#record-coding-and-screen-standards) · [Terms](#keep-one-word-for-one-thing) · [Fewer tokens](#use-fewer-tokens) |

## Build

### Deliver a feature

1. **Open a work item:** `/devspec-story Add customer export API with authorization`. It records what you asked for. To start from a tracker item, give its link instead; see [Start from a tracker item](command-examples.md#start-from-a-tracker-item).
2. **Settle the requirements:** `/devspec-refine`. It asks about anything unclear, then reads the result back to you with everything it assumed.
3. **Plan:** `/devspec-tasks`. It writes how each part will be proven and the ordered tasks, then shows the [files and names](#check-files-and-names-before-the-code-is-written) it is going to use. A step that cannot be undone needs your approval.
4. **Build:** `/devspec-implement`. It builds the tasks one by one, runs the project's own build and full tests on the whole change, opens each changed screen, and lists what differs from the plan.
5. **Review:** `/devspec-review`, in a new session. It checks the change for scope, correctness, complexity, security, and code quality, and asks you for the result of each manual check. It never edits code.

| Review outcome | What happens next |
|---|---|
| `accepted` | The work item is complete. The report lists what you may want to follow up. |
| `rework-required` | Run `/devspec-implement`. Only the tasks its findings name are reopened. |
| `plan-correction` | Run `/devspec-tasks`. The plan lacked something, such as a check for a rule. |
| `blocked` | Run `/devspec-clarify`. For example, a manual check has not been run yet. |

When only findings remain that do not stop acceptance, the review asks you to accept them, rework them, or correct the plan. It never offers to accept a serious one, such as a security finding in the change, a demonstrated defect, or an unmet criterion.

**In fewer prompts:** add `through: implement` to the first one, such as `/devspec-story Add customer export through: implement`. It still asks its questions, and always stops before the review.

**Going back:** a command that finds a gap sends the work to the step that owns it, and names the command to run. To correct a plan before any task has started, run `/devspec-tasks` again.

### Split a request into several stories

`/devspec-story` takes in one work item. `/devspec-to-stories` splits work into several, or publishes work items to a tracker.

1. Run `/devspec-to-stories Add CSV export, fix the login timeout, and archive old orders`. You can also name a document, such as `/devspec-to-stories docs/backlog.md`.
2. Check the list: the stories, their folder names, and which one waits on which. Correct it, or approve it. The agent then writes each one to `devspec/work-items/`, in the order they depend on each other.
3. Choose where they go: only in devspec, or also as issues in GitHub, GitLab, Azure DevOps, Jira, or another tracker your agent can reach.
4. For issues, the agent first asks whether it may read that project: who can see it, its labels, and whether an issue already exists. Then you see the project, the full text of each one, and the label a bug would get. Nothing is created until you approve it. If you don't allow the reading, you get the texts to copy. Either way, your work items stay as they are.
5. Run the `/devspec-refine <work-item-id>` command it recommends. The work item you were on stays the current one.

| You want | Type |
|---|---|
| No question about issues | `/devspec-to-stories local` and your request |
| Issues in a tracker you already know | `/devspec-to-stories to: github` and your request |
| Issues for work items you already have | `/devspec-to-stories <work-item-id> <work-item-id>` |
| One new story published as an issue | `/devspec-to-stories to: github` and the story |
| The later parts of a work item opened together | `/devspec-to-stories <work-item-id> later parts` |

Each issue's link is saved in its `story.md`, and a work item that has one is skipped, so you can run the command again. When creating stops part way, the report lists which issues exist, which do not, and the command that finishes the rest. It uses the sign-in your tools already have, and never edits, assigns, or closes an issue. To start from an issue that already exists, use `/devspec-story` with its link. A story about a security weakness gets no issue unless you ask for it by name.

### Answer the refinement questions

- **You do not know an answer.** Say so, and say who does. The agent goes on with the other questions and lists what is still open. Run `/devspec-clarify` when you have the answer.
- **You want to go faster.** Say `take your recommendations for the rest`. You still get the read-back to correct.
- **The request is too big for one review.** The agent offers to build the most useful part first and lists the others in `story.md`, each with the request that opens it. `/devspec-to-stories <work-item-id> later parts` opens them all.

### Try a new screen before it is planned

When a story adds or rebuilds a screen, `/devspec-refine` offers a prototype: one page you open in a browser and click through, with made-up data and the states your criteria name.

1. Try it, and say what is wrong with it. The agent changes the prototype and the criteria.
2. Confirm the read-back. The criteria, not the prototype, are what gets built.

You can also ask for one until the work is planned: `/devspec-refine Show me a prototype of the export dialog`. It is kept in the work item's `docs/prototype/` folder, never in your source code, and deleted when the work item closes. With visual samples set to `off`, none is offered.

### Check files and names before the code is written

At the end of `/devspec-tasks` you see the files the change touches, and the names other code or your users will see. Each new name cites the existing one it follows. One with nothing similar in the project says `new pattern` and comes first.

> **Names to check (2)**
>
> | # | Change | Name | Follows, or used by |
> |---|---|---|---|
> | 1 | new | `add_customer(con, customer_id, name, contact_email, login)` | follows `cancel_order(con, order_id)` |
> | 2 | changed | `list_orders(con)` returns `contact_email` instead of `mail` | used by `app/pages.py` |
>
> **Files (4): 1 new, 3 changed**
>
> ```text
> app/
>   changed  db.py           name 1
>   changed  orders.py       name 2
>   changed  pages.py
> tests/
>   new      test_db.py
> ```

- **Correct it by number or in your own words:** `1: call it register_customer`, or `put it in app/customers.py`.
- **After the build,** `/devspec-implement` shows the same list as built, with each difference and its reason first.
- **To rename or move something then,** ask before you run the review: `/devspec-implement Rename add_customer to register_customer`. A name that existed before this work, or that a criterion states, needs `/devspec-changerequest`.

### Attach a mockup, document, or email

1. Add the file paths to the command, or paste the text:

   ```text
   /devspec-story Add bulk order export. Mockup: D:\Design\export-dialog.png. Thread: C:\Users\me\Downloads\export-request.eml
   ```

2. Answer the one storage question. It lists each file with its size and any flag for personal data or secrets. Check them: stored files are committed with the record.

Files are copied into the record's `docs/` folder. Give later files the same way to the command you are running.

**A mockup for the task being built:** `/devspec-implement Use the attached mockup. Mockup: D:\Design\export-dialog.png`. Before any code changes, you confirm what will be built from it. An approved criterion always wins over the mockup. To build something the criteria do not cover, run `/devspec-changerequest`.

### Compare screen choices with samples

When the choices of a question look different on screen, the agent shows a sample of each. The first such question of a story asks whether you want full-page HTML samples, which use many more tokens than text wireframes.

- To see something outside a question, ask: `/devspec-refine Show the filter layout as a sample`.
- To change the default for the project, run `/devspec-techstack Set Visual samples to off`, or to `on` or `ask-per-story`.

Samples are kept in the record's `docs/visual-samples/` folder. The one you choose is linked from its decision. The others move to `rejected/` and are deleted when the work closes. A sample is an illustration, never an exact specification.

### Work across several repositories

1. Choose one repository to hold the record: the main code repository, or one [of its own](command-examples.md#choose-where-the-scaffold-lives). [Set up](quickstart.md) devspec there and open it in your agent host.
2. Name each repository's role, folder, and [access](command-examples.md#confirm-repository-scope-before-every-command) in the request:

   ```text
   /devspec-story Add checkout address validation. Primary: orders-api at D:\Code\orders-api (`edit-and-test`). Dependent UI: orders-web at D:\Code\orders-web (`edit-and-test`).
   ```

3. Continue as for [any feature](#deliver-a-feature).

Roles and access are shared with your team in `devspec/foundation/codebase-structure.md`. Folder paths stay private on each machine.

## Fix

### Make a small fix

1. Run `/devspec-quickfix Fix Orders empty-state text`, and take the recommended record number.
2. Check the changed files, the proof, and the validation in the closing report. The record is `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`.

When the change turns out to touch security, stored data, a public API, or several concerns, the command undoes its own edits and sends you to `/devspec-story`. To drop a quickfix, run `/devspec-quickfix QF-<number> drop it: <reason>`.

### Find the cause of a bug

1. Run `/devspec-investigate Orders export fails for managers`. Add what you have, such as the error text, a log file, or a screenshot.
2. Answer only what the code, tests, and logs cannot show, such as when it last worked.
3. Run the command it reports:

| What it finds | Next |
|---|---|
| A proven cause with a small, low-risk fix | `/devspec-quickfix QF-<number>` |
| A proven cause with a wider or riskier fix, or a security weakness | `/devspec-story QF-<number>` |
| It cannot reproduce the failure, or needs a result only you can get | `/devspec-clarify` |
| The behavior is intended, or already fixed | Nothing; the record closes with the evidence |
| The defect is in a story you are still building | `/devspec-implement`, before the handover |

It never fixes the bug, never tests against production, and removes any temporary logging or test it adds.

## Continue or change course

### Continue current work without an ID

Say `continue`, or type `/devspec-continue`. The agent reads the selected `meta.md` next action and runs only that. Without a selected work item, it takes the only open work item or quickfix, and asks when there are several.

To switch, name the record, such as `/devspec-refine 26122601-customer-export` or `/devspec-quickfix QF-<number>`.

### Resolve a blocker

Run `/devspec-clarify` and answer its question. The work then resumes at the step that was blocked. When several records are blocked, it lists them and asks which one.

### Add a requirement after planning

1. Run `/devspec-changerequest Add JSON export`.
2. Follow the route again: `/devspec-refine`, `/devspec-tasks`, `/devspec-implement`, and `/devspec-review`.

This is the post-planning route. Before the work is planned, use `/devspec-refine` instead. What you already built stays, unfinished tasks and open findings are carried over, and the earlier records are kept as history.

### Drop a work item

Run `/devspec-changerequest 26122601-customer-export withdraw: product cancelled the export`, with the ID of your own work item: its folder name in `devspec/work-items/`. **Without an ID, the command withdraws the selected work item,** so always give one when more than one is open.

The records stay, and the report lists the code changes left behind. Nothing is reverted for you, and a withdrawn work item is never reopened.

## Read and review

### Understand code before you change it

| You want | Type |
|---|---|
| How one flow works | `/devspec-walkthrough How does order export work?` |
| What a change would affect | `/devspec-walkthrough impact: add a currency to order totals` |
| A newcomer's tour of the repository | `/devspec-walkthrough` |

Every statement cites a file and line, or says that it could not be determined. It runs nothing and changes no source.

### Review a branch or a pull request

| You want to review | Type |
|---|---|
| Your current branch, uncommitted changes included | `/devspec-peerreview` |
| Only your uncommitted changes | `/devspec-peerreview uncommitted` |
| A branch | `/devspec-peerreview feature/export` |
| A pull request, with comments to paste | `/devspec-peerreview 128 with comments` |

It lists the findings with the highest priority first, each with its evidence and a proposed fix. It posts nothing and changes nothing. A work item still needs `/devspec-review`.

## Share

### Commit changes with a clear message

Run `/devspec-commit`. It commits right away, one commit per purpose, with [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) messages such as:

```text
fix(export): return a header row for an empty export

An export with no matching rows produced a zero-byte file, which
spreadsheet tools reject. Write the header row before checking for rows.

Refs: QF-26122601
```

- **To commit only some changes,** stage them first with `git add`, or say which: `/devspec-commit only the docs changes`.
- **To change the last message,** use `git commit --amend` before you push.

It follows your project's own commit rules, holds back files that contain a secret, and never pushes or skips a hook.

### Open a pull request

1. Run `/devspec-pullrequest`. It commits what is uncommitted, pushes the branch, and opens the pull request on GitHub, GitLab, or Azure DevOps.
2. Open the link it reports, and add reviewers.

| You want | Add to the command |
|---|---|
| Only the title and description, to paste yourself | `text only` |
| Another target branch | `base: release/2.0` |
| Your own screenshots | `Screenshots: C:\shots\before.png, C:\shots\after.png` |
| A specific template | `template: feature`, `bugfix`, `ui-api`, or `maintenance` |
| A draft, or a ready pull request | `draft` or `ready` |
| The text of an open pull request rewritten | `update the description` |

It uses your project's own template when there is one, and tries to add before-and-after screenshots or responses. It uses the sign-in of `gh`, `glab`, or `az repos`; without one, you get the text to paste. A work item that is not accepted yet opens as a draft. It stops when a commit holds a secret, and never merges or force-pushes.

### Clean up after a merge

1. Commit or set aside your changes to tracked files.
2. Run `/devspec-postmerge`. It switches to the default branch, pulls, and deletes the local branches that were merged.

| You want | Add to the command |
|---|---|
| The merged branches on the remote deleted too | `remote` |
| Another branch than the default one | `base: develop` |

It deletes a branch only when Git or its merged pull request proves that every commit was merged, and reports the last commit of each one: `git branch <branch> <commit>` brings it back.

**Release branches,** such as `3.5.x` or `release/2.0`, are deleted only after you confirm it. To keep one without being asked, record it once: `/devspec-rules Never delete the branch 3.5.x`.

## Keep project records right

### Draw diagrams

`/devspec-extract` lists the diagrams it could draw and asks which ones you want. Later, or for a new subject:

| You want | Type |
|---|---|
| A diagram from the list | `/devspec-diagram DIA-002` |
| A new diagram | `/devspec-diagram <subject>` |
| Motion that explains a sequence, flow, or state change | `/devspec-diagram DIA-002 motion=explain` |
| An HTML page as well | `/devspec-diagram DIA-002 format=html` |

Diagrams are indexed in `devspec/architecture/overview.md`. An animated one runs once and ends with the complete picture, also for readers who turned motion off.

### Tell the agent how to run and check your project

Run `/devspec-techstack Record how to build, start, and test this project`. It reads your scripts and pipeline and fills the Run and Check table in `devspec/foundation/technical-baseline.md`. `/devspec-extract` fills the same table for an existing project.

Do this when the agent runs only part of your tests or never opens the page it changed. It needs `edit-and-test` access, and a host with a browser to open a screen.

### Record coding and screen standards

| You want to | Type |
|---|---|
| Add a coding standard | `/devspec-coding-standards Validate command inputs at the boundary; source: user directive` |
| Add a screen standard | `/devspec-coding-standards Every table shows the shared empty-state component; source: user directive` |
| Turn weaknesses that reviews keep finding into standards | `/devspec-coding-standards from reviews` |

Plans cite the standards a change touches, and reviews check them. Screen standards are kept in `devspec/foundation/ui-standards.md`. `from reviews` proposes each weakness found in two or more work items, and writes only what you accept.

### Keep one word for one thing

When one story says "account" for the customer and another for the login, run `/devspec-projectcontext An account is a customer's billing record; do not use it for a login`. Refinement then writes criteria in your words, and asks when a request uses one differently.

### Use fewer tokens

Agents already batch their reads, keep test output short, and review a small change with one independent reviewer instead of five. You can save more:

- For a small fix, use [`/devspec-quickfix`](#make-a-small-fix) instead of the five work-item commands.
- Start each command in a new session, so it does not carry the previous one's context. `/devspec-continue` finds the saved next step.
- Answer `off` when a story asks about full-page HTML samples. Text wireframes cost far less.
- Change how many subagents run:

| You want | Type |
|---|---|
| No subagents; every step runs in order | `/devspec-techstack Set Subagents to off` |
| Fewer subagents at once, from 1 to 5 | `/devspec-techstack Set Subagent cap to 2` |
| The default: up to five for read-only work | `/devspec-techstack Set Subagents to auto` |

With `off`, a review is recorded as a self-review, because no independent reviewer runs.
