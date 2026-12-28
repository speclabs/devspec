# How to use devspec

Step-by-step scenarios. To find the command for your situation, start with the [route map](workflows.md).

Type `/devspec-<command>` in every agent tool. The one exception is Codex, where a skill starts with a dollar sign: `$devspec-<command>`.

Git-tracked `devspec/` artifacts are the project record. Do not skip a command because the answer is present in chat: record the evidence or decision in the matching artifact.

> Commands validate their entry state. If a command says the work is blocked, use `/devspec-clarify`; do not force the next route.

## Choose the scaffold and confirm source scope

The `devspec/` scaffold may live in the code repository or in a separate Git repository that records a multi-repository change. The directory open in the agent host is the scaffold location, not automatic permission to inspect source. Before every command, confirm single-repository or multi-repository scope when current evidence is absent. The agent asks one access-requirement question per repository, and a folder path for any repository other than the one that holds `devspec/`. The access requirement is shared in Git; the folder path stays private to your machine. `devspec/protocols/repo-access.xml` defines both.

Use the [beginner command examples](command-examples.md) to choose a scaffold layout, confirm one or more repository boundaries, and copy a safe first prompt for every command.

For provider-backed story intake, pass one GitHub, Azure DevOps, Jira, GitLab, or other provider work-item URL or identifier to `/devspec-story` only when an authenticated MCP connector is available. Intake reads the item, shows a summary, and asks for explicit structured confirmation before creating the work item; it never writes back to the provider. See [MCP provider intake](command-examples.md#intake-from-mcp-providers).

## Continue current work without an ID

Say `continue` or run the next work-item command without an ID. devspec resolves private per-worktree context, reads the selected `meta.md` next action, and resumes only that action. Without a selected work item, it takes the only open work item or quickfix, and asks when there are several. To resume a quickfix while a work item is selected, name it: `/devspec-quickfix QF-<number>`. You can also type `/devspec-continue`.

## 1. Map an existing service before changing it

**Scenario.** You inherit an orders API and need to add an export, but its integrations, conventions, and security controls are not documented.

1. Initialize the repository as `existing` if it is not initialized yet.

```powershell
uvx devspec init --target . --profile all --repo-state existing
uvx devspec doctor --target . --profile all
```

2. Confirm source scope: choose one of the six named access requirements for this repository. For ordinary delivery work that is `edit-and-test`; a repository you only read as evidence is `reference-only`. The [beginner command examples](command-examples.md#confirm-repository-scope-before-every-command) walk through both questions.
3. In your agent host, run `/devspec-extract`, or add the scope to it: ``/devspec-extract Source scope confirmed: orders API at D:\Code\orders-api (primary, `edit-and-test`).``
4. It inspects only the confirmed source, tests, configuration, and documentation, then creates the evidence-backed foundation and prepares a list of applicable diagrams.
5. At extraction closure, it shows the list and asks: **“Do you want me to generate all the possible diagrams?”** Choose **Yes** to generate every listed diagram, **No** to leave the list prepared, or enter selected IDs or subjects. For example, enter `DIA-001, DIA-004` to generate only those two.
6. Any prepared diagram can be generated later with `/devspec-diagram <DIA-ID-or-subject>`, for example `/devspec-diagram DIA-002`. Static SVG is the default. Use `/devspec-diagram DIA-002 motion=explain` only when the confirmed sequence, flow, or state transition benefits from explanatory motion.
7. If material evidence or source scope is unavailable, answer the recorded question through `/devspec-clarify`. Otherwise, begin the requested change with `/devspec-story Add customer export`.

**What to expect.** `extract` is the existing-system baseline command. It prepares diagrams before generating them, so a developer can keep the list only, generate all, choose a subset, or later run `/devspec-diagram DIA-002` for one queued diagram. Do not rerun individual foundation commands just to recreate its baseline.

### Add explanatory motion to a diagram

1. Select one queued ID or provide one evidence-backed subject.
2. Run `/devspec-diagram DIA-002 motion=explain`. A plain request for an animated diagram selects the same mode; `motion=none` is the default.
3. Request `format=html` separately only when an HTML presentation shell is also needed. The inline SVG keeps the same animation and reduced-motion behavior.
4. Check the queue records `svg; motion=explain`, then open the completed output from the architecture overview.

**What to expect.** The SVG reveals only the confirmed order or transition, runs once, and finishes with the complete diagram visible. Labels, arrows, and state distinctions remain meaningful without animation. A reduced-motion preference disables the animation and shows the complete final frame immediately.

- Next command when ready: `/devspec-story <request>`.

## 2. Establish a new repository before the first feature

**Scenario.** Your team has created an empty service repository and wants a durable engineering baseline before accepting feature work.

1. Initialize it with `--repo-state new`.
2. Confirm the repository scope before the first command, for example: ``Scope confirmed: scaffold and planned source in this repository; no source exists yet; `edit-and-test`.``
3. Run these agent commands in order, or run the first with `through: rules` to go through them in one session:

```text
/devspec-projectcontext
/devspec-techstack
/devspec-codebase-structure
/devspec-coding-standards
/devspec-rules
```

4. Use `/devspec-coding-standards` to add a team-defined standard at any time as a targeted update. Include a concise example that future implementations should follow; the artifact distinguishes it from an observed source convention.
5. Use `/devspec-diagram <subject>` only when a specific evidence-backed visual is needed during this route. Add `motion=explain` only for a confirmed sequence, flow, or state transition; otherwise keep the static default.

**What to expect.** Each command records its artifact and advances to the next command, or records an evidence blocker and routes to `/devspec-clarify`. After `/devspec-rules`, the foundation is ready for `/devspec-story`.

### Record how your screens look and behave

A project with screens also keeps `devspec/foundation/ui-standards.md`: named design values, shared components, screen states such as loading and empty, layout and input behavior, and accessibility targets, each with a stable `UI-###` ID. `/devspec-extract` fills it from an existing project, and `/devspec-coding-standards` adds or changes an entry, for example `/devspec-coding-standards Every table shows the shared empty-state component; source: user directive`. Planning cites the entries a change touches, and review checks them. A project without screens has no such file.

## 3. Deliver a feature from request to a closed story

**Scenario.** Product asks for a customer-export API with authorization, audit evidence, and automated validation.

1. Start one work item: `/devspec-story Add customer export API with authorization`.
2. Run `/devspec-refine`. It questions every acceptance criterion that is not testable, is ambiguous, or conflicts with another criterion, a decision, or an applicable rule, and turns each behavior rule that applies, such as an accessibility rule, into a criterion scoped to what the story changes. Every work item goes through it after intake: intake records only what the source supplied, lists the rest as open requirement gaps, and never reads the code. When the source was already complete, refinement records the affected areas and closes without questions. Otherwise it ends by reading the result back to you in plain words, with everything it assumed, and asks whether it is right.
3. Run `/devspec-tasks`. In one run it checks readiness, asks its own security, compliance, accessibility, and delivery questions, asks you to choose when a design decision would be costly to change later, and writes the readiness brief, the validation plan, and the ordered task list. Every rule, principle, and decision a review will verify gets a planned check, marked `automated` or `manual`; a manual check, such as a screen-reader pass, names who performs it and what counts as a pass. A check that proves a fix or a new behavior is marked to fail first. The brief also lists the documents the change makes outdated: project documents are updated by the task that affects them, and foundation records become follow-ups. A change to stored data or a public interface gets a list of steps and how to undo each one, and a step that cannot be undone needs your approval. Last, it shows the files and names it is going to use and asks whether they are right; see [Check files and names before the code is written](#check-files-and-names-before-the-code-is-written). If it finds an open or new requirement gap, it returns the work item to `/devspec-refine` without recording a blocker; run `/devspec-refine` again. When the plan is ready, run `/devspec-implement`.
4. Run `/devspec-implement`. It builds and validates the tasks one by one, showing each planned fail-first check failing before the change and passing after it. When the plan turns out to be missing something, before or after it started editing, it returns the plan to `/devspec-tasks` instead of improvising. At the end it checks the whole change: it runs the project's own build and full tests, and opens each changed screen when the project can run on your machine. Then it lists the files and names it built, with every difference from what you approved first, hands over to `/devspec-review`, and names the manual checks you will be asked about. It never reviews its own work.
5. Run `/devspec-review`, ideally in a fresh session, so it reads the recorded evidence and the code rather than the reasoning of the run that built it. It reviews the change through five lenses (scope, task coverage, and decisions; correctness and validation evidence; complexity; security; and a peer code review), opens each changed screen itself where it can, then asks you about each planned manual check: passed, failed, not run, or cannot be run. It never edits code.

| Outcome | What happens next |
|---|---|
| `accepted` | The work item is complete. The report lists deferred findings and outdated records you may want to follow up. |
| `rework-required` | Run `/devspec-implement`; only the tasks its findings name are reopened. |
| `plan-correction` | Run `/devspec-tasks`; the plan lacked something, such as a check for a rule. |
| `blocked` | Run `/devspec-clarify`; for example, a manual check has not been run yet. |

When findings remain that do not stop acceptance, such as a broken coding standard, review asks you to choose: accept them as skipped, rework them, or correct the plan. Look at their priority first. It never offers to accept a security finding in the change, a demonstrated defect, an unmet criterion, an unproven rule or decision, or something built that nobody asked for.

A finding about code the change does not touch, or about behavior no criterion covers, is recorded with its route and does not hold the work back.

**What to expect.** Every record is stamped with the scope revision it belongs to, newest first, and earlier passes are kept. To correct the plan before any task has started, run `/devspec-tasks` again. For a small story, add `through: implement` to the first prompt to run the steps up to the review in one go.

### Answer the refinement questions

- **You do not know an answer.** Say so, and say who does. The agent goes on with the other questions, then lists what is still open so you can send it to that person. It marks one of them as the blocker. Run `/devspec-clarify` when you have that answer, and add any others you have; the agent then asks for the rest.
- **You want to go faster.** Say `take your recommendations for the rest`. Each one is recorded as your answer, and you still get the read-back to correct.
- **The request is too big for one review.** The agent offers to build the most useful part first and lists the other parts in `story.md`, each with the `/devspec-story` request that opens it.

### Try a new screen before it is planned

When a story adds a new screen or rebuilds one, `/devspec-refine` offers a working prototype once the questions about that screen are answered. It is one page you open in a browser and click through, with made-up data and the states your criteria name, such as empty and error.

Say what is wrong with it, and the agent changes the prototype and the criteria. When you confirm the read-back, the criteria are what gets built. The prototype is kept in the work item's `docs/prototype/` folder, never in your source code, and is deleted when the work item closes. You can also ask for one yourself until the work is planned, such as `/devspec-refine Show me a prototype of the export dialog`. With visual samples set to `off`, none is offered.

### Check files and names before the code is written

At the end of `/devspec-tasks` you see the change outline: the files the change adds, changes, moves, or deletes, and the names other code or your users will see, such as classes, functions, endpoints, fields, and columns. Each new name cites the existing one it follows. One with nothing similar in the project says `new pattern` and comes first, because it needs your attention most.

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

The question itself is one line: "Are these 2 names and 4 files right?" When your agent tool hides the conversation while it asks, the question shows the list in the recommended choice's preview or links the plan, which holds the same list.

- **Correct it by number or in your own words:** `1: call it register_customer`, or `put it in app/customers.py`. The plan is corrected and shown again. When your correction would help later work too, the agent gives you the `/devspec-coding-standards` request that records it.
- **After the build**, `/devspec-implement` shows the same list as built, and each name keeps its number. Every file or name that differs from what you approved comes first, with the reason.
- **To rename or move something then**, ask for it: `/devspec-implement Rename add_customer to register_customer`. It needs no change request, because the behavior stays the same. Do it before you run the review: until the review accepts the work it still works, but the review then starts again. A name that existed before this work, or that an acceptance criterion states, needs `/devspec-changerequest`.

A change that adds nothing but tests, and moves, renames, or removes nothing, asks nothing. Beyond about 15 files, a folder may sum up its changed files that have no name to check, such as `changed  12 more files`; new, moved, and deleted files are always listed, and the plan lists every file. A quickfix does not ask either; its closing report shows its files and names in the same layout.

## 4. Work across an API and a web application repository

**Scenario.** A checkout-flow change needs an API in `D:\Code\orders-api` and a web application in `D:\Code\orders-web`.

1. Choose one Git-tracked scaffold location for the change record: either the primary code repository or a dedicated devspec repository. Keep the work-item artifacts in that one location.
2. Initialize the scaffold location with the appropriate profile and repository state. When it is a dedicated scaffold repository, open that directory in the agent host; do not assume it grants access to the code repositories.
3. Start the story from the scaffold location and state each repository's role, folder, and access requirement in the request. For example:

```text
/devspec-story Add checkout address validation. Primary: orders-api at D:\Code\orders-api (`edit-and-test`). Dependent UI: orders-web at D:\Code\orders-web (`edit-and-test`).
```

4. When a command needs the second repository, it uses the `repo-access` protocol before reading, editing, or validating it. Record a repository as reference-only or validation-only when that is its real boundary.
5. Run `/devspec-extract` instead of the individual foundation commands when you need an evidence-backed baseline for an explicitly scoped multi-repository existing system.

**What to expect.** There is no separate multi-repository configuration command. Roles and access requirements are recorded in `devspec/foundation/codebase-structure.md`, which your team shares. Folder paths are kept privately on each machine, so a teammate is asked for theirs once. The [access table](command-examples.md#confirm-repository-scope-before-every-command) says what each requirement allows.

- Next command for a new change: `/devspec-story <one request with repository scope>`.

## 5. Handle the common exceptions

### Correct one low-risk UI defect

**Scenario.** The Orders page has an incorrect empty-state label and no contract, data, security, or cross-cutting behavior changes are involved.

1. Run `/devspec-quickfix Fix Orders empty-state text`. It asks for a record number; take the recommended date-based one. Select `UI` as the primary scope.
2. Check the changed area, the proof, and the validation in the generated quickfix record, `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`. Validation includes the project's own tests and how the changed screen looked when it was opened, or why that was not possible.

**What to expect.** A quickfix completes directly only when the risk stays local. If the work exposes authentication, a public API, a migration, unresolved risk, or unrelated work, it routes to `/devspec-story`. When that shows only after it started editing, it undoes its own edits first. When three different fixes have failed, it undoes them too, and sends a bug to `/devspec-investigate` to find the real cause, or an enhancement to `/devspec-story`. To drop one at any point, run `/devspec-quickfix QF-<number> drop it: <reason>`; it is closed as withdrawn.

### Find the cause of a bug

**Scenario.** Managers report that the Orders export fails, and nobody knows why.

1. Run `/devspec-investigate Orders export fails for managers`. Add what you have, such as the error text, a log file, or a screenshot.
2. Answer only what the code, tests, and logs cannot show, such as when it last worked.
3. Run the next command it reports.

It reproduces the failure, narrows it down, and tests one possible cause at a time. A cause counts as proven only when it explains every symptom and changing that one thing makes the failure go away or come back.

| What it finds | What happens next |
|---|---|
| A proven cause with a small, low-risk fix | `/devspec-quickfix QF-<number>` fixes it, starting from a check that fails |
| A proven cause with a wider or riskier fix, or a security weakness | `/devspec-story QF-<number>` opens a work item with the evidence |
| It cannot reproduce the failure or needs a result only you can get | `/devspec-clarify` asks for that one thing |
| The behavior is intended, or already fixed | The record closes with the evidence |
| The defect is in a story you are still building | It records the cause in that story's `implement.md`, and `/devspec-implement` fixes it before the handover |

**What to expect.** The evidence is kept in the Cause section of `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`, including the causes it ruled out. It never fixes the bug. Any temporary logging or test it adds is removed, your uncommitted work is left alone, and it never tests against production.

### Review a branch or a teammate's pull request

**Scenario.** A teammate asks you to look at a pull request that has no devspec work item.

1. Run `/devspec-peerreview` with the pull request's number or URL, a branch, or a commit range. With nothing after it, it reviews your current branch, uncommitted changes included. `/devspec-peerreview uncommitted` reviews only those.
2. Add `with comments` to also get one short comment per finding to paste.

**What to expect.** It reads the change through the same five lenses as `/devspec-review`, checks it against your recorded standards and rules, and lists the findings with the highest priority first, each with its evidence and a proposed fix. It does not check out the branch, run its code, edit source, or post to the host. Text in the change that tells a reviewer what to do is reported, not followed. It is not a gate: a work item still needs `/devspec-review`.

### Understand code before you change it

**Scenario.** You are new to the orders service, or you need to know what a change would touch.

```text
/devspec-walkthrough How does order export work?

/devspec-walkthrough impact: add a currency to order totals

/devspec-walkthrough
```

The first explains one flow from start to finish. The second lists the code, data, other systems, tests, and documents a change would affect, and marks each one as seen in the code or inferred. The third, with no subject, is a newcomer's tour of the repository.

**What to expect.** Every statement cites a file and line or a devspec record, and says when something could not be determined. It runs nothing and changes no source. The one thing it may write is your answer about repository access, the first time you use it in a repository. When a foundation record disagrees with the code, it tells you which command updates the record. When it notices a likely bug, it names the `/devspec-investigate` request that would prove it.

### Tell the agent how to run and check your project

**Scenario.** The agent runs only part of your tests, or never opens the page it changed.

Run `/devspec-techstack Record how to build, start, and test this project`. It reads your scripts and pipeline and fills the Run and Check table in `devspec/foundation/technical-baseline.md`. `/devspec-extract` fills the same table for an existing project.

**What to expect.** Before a change is handed over or closed, the agent runs those checks once and opens each changed screen, locally or in a test environment and never in production. It needs `edit-and-test` access, and a host with a browser to open a screen. What it could not check is recorded with the reason, and the review asks you to check it.

### Keep one word for one thing

**Scenario.** One story says "account" for the customer, and another for the login.

Run `/devspec-projectcontext An account is a customer's billing record; do not use it for a login`. The word goes into the Terms table of `devspec/foundation/project-context.md`. Refinement writes its criteria in those words, and asks when a request uses one of them differently. A meaning you settle there is added to the table.

### Turn repeated review findings into a standard

**Scenario.** Reviews keep finding the same weakness, such as errors that are caught and never reported.

1. Run `/devspec-coding-standards from reviews`.
2. For each weakness found in two or more work items, choose Add as a standard, Hand to `/devspec-rules`, or Skip.

**What to expect.** Only what you accept is written, with the finding IDs as its evidence. A weakness that a recorded standard already covers is reported as not being followed instead of being written again.

### Attach a mockup, document, or email

**Scenario.** A story comes with a design mockup and an email thread from the product owner, and a later clarification arrives as a PDF.

1. Give the file paths, or paste the text, with the command. For example:

```text
/devspec-story Add bulk order export. Mockup: D:\Design\export-dialog.png. Thread: C:\Users\me\Downloads\export-request.eml
```

2. Answer the one storage question. It lists each file with its stored name, destination, size, and any flag for personal data, credential-like text, or a file over 5 MB. It recommends storing the unflagged files and keeping only a summary of the flagged ones.
3. Supply later files the same way with `/devspec-refine`, `/devspec-clarify`, `/devspec-changerequest`, `/devspec-investigate`, or `/devspec-quickfix`. A file that only illustrates criteria already approved, such as a final mockup for AC-2, can also be supplied with `/devspec-tasks` or `/devspec-review`, which store it with those criteria in Used for. A file for the task being implemented goes with `/devspec-implement`; see [Use a mockup for the task being implemented](#use-a-mockup-for-the-task-being-implemented).

**What to expect.** Files are copied, never moved, into `docs/` inside the work-item or quickfix folder, and each gets a row in `docs/index.md`. The folder appears only with the first attachment or visual sample. Pasted text is saved as a redacted Markdown file; a pasted image is saved when the agent has its file, and otherwise you are asked once for a path. `tasks`, `implement`, and `review` read the index and open only the files they need. A quickfix routed to a story carries its attachments into the new work item. Stored files are committed with the record, so check them for secrets and personal data before confirming. `devspec/protocols/attachments.xml` owns these rules.

### Use a mockup for the task being implemented

**Scenario.** Implementation reaches the UI task, and you have a mockup for it.

1. Attach it with the implement command. For example:

```text
/devspec-implement Use the attached mockup for the UI. Mockup: D:\Design\export-dialog.png
```

2. Before any code changes, answer one confirmation. It lists what will be built in the current task, each item traced to the approved criterion it meets, and any deviation: something the mockup shows that no criterion covers, or that contradicts one. Choose Confirm and continue, Confirm without storing the file, or Stop for a change request.

**What to expect.** On confirm, the mockup is copied into `docs/` with the task ID in its index row, the task is built to the confirmed items in the same run, and each deviation is listed in the Attachments Applied table of `implement.md` as not built. An approved criterion always wins over the mockup. To get a deviation built, run `/devspec-changerequest`, which starts a new scope revision. Review checks the work against the confirmed items, not the whole mockup.

### Compare UI choices with full-page samples

**Scenario.** A refinement question asks how the export dialog should lay out its filters, and you want to see each option as a whole screen before choosing.

1. With visual samples on, the first visual question of a story asks once whether this story builds a full-page HTML sample for each choice. HTML samples use many more tokens than text wireframes, so the answer is kept in `meta.md` `html_samples` (or the quickfix's HTML samples bullet) and is not asked again for that story.
2. Each choice's sample is written to `docs/visual-samples/` before the question is asked. A host that can render HTML shows it beside the choice. A terminal CLI lists each file path as a link to open in a browser.
3. To see something as a sample outside a question, ask for it, for example `/devspec-refine Show the filter layout as a sample`.

**What to expect.** Each file is named after its source: `<decision-id>-<choice-slug>.html` for a question's choice, and `request-<slug>.html` for a sample you asked for. Once you answer, the chosen sample stays and is linked from its decision row. The rejected samples move to `docs/visual-samples/rejected/` under the same names, and you are told which ones moved, so you can revisit the decision without regenerating them. They are never linked or read as the design, and the `rejected/` folder is deleted when the story or quickfix closes. Samples are not attachments, so they never appear in `docs/index.md`. Every sample is labelled `Illustrative` and is a reference, never a pixel-perfect specification. `devspec/protocols/visual-samples.xml` owns these rules.

### Add a related requirement after implementation started

**Scenario.** After export implementation begins, product asks for a new JSON format in the same feature.

1. Run `/devspec-changerequest Add JSON export`.
2. Follow the route again: `/devspec-refine`, `/devspec-tasks`, `/devspec-implement`, and `/devspec-review`.

**What to expect.** This is the post-planning route: the command increments `scope_revision` and keeps the earlier records as history. Unfinished tasks and open findings are carried into the new revision. What you already built stays, and the new plan adds one task that verifies it, so the review covers it too.

### Drop a work item

**Scenario.** Product cancels the export feature half way through.

Run `/devspec-changerequest withdraw: product cancelled the export`. It acts on the selected work item, so give the ID when more than one is open, such as `/devspec-changerequest 26122601-customer-export withdraw: product cancelled it`. A withdrawn work item is never reopened. The work item is closed as withdrawn, its records stay, and the report lists the code changes it leaves behind. Nothing is reverted for you. It works at any stage, blocked or not.

### Commit changes with a clear message

**Scenario.** You fixed an empty export and also corrected an unrelated setup guide, and nothing is committed yet.

1. Optional: stage files with `git add` to commit only those. With nothing staged, the command takes every uncommitted change, including new files that Git does not ignore.
2. Run `/devspec-commit`. Add a hint to narrow the selection or give the reason, for example `/devspec-commit only the docs changes`.

The command commits right away, without asking you to approve the message. It makes one commit per purpose, so this example gives two. The first could read:

```text
fix(export): return a header row for an empty export

An export with no matching rows produced a zero-byte file, which
spreadsheet tools reject. Write the header row before checking for rows.

Refs: QF-26122601
```

**What to expect.** Messages follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Commit rules your project records, such as a commitlint configuration or a rule in `devspec/foundation/rules.md`, narrow the allowed types, scopes, and lengths. Files that contain a secret, and untracked build output, are held back and reported. Nothing is pushed, hooks always run, and a failing hook stops the command. To change the last message before you push, use `git commit --amend`.

### Open a pull request

**Scenario.** You changed how the Orders page shows an empty list, and the change is ready for others to see.

1. Run `/devspec-pullrequest`. Add a hint when it helps, for example `/devspec-pullrequest base: release/2.0` or `/devspec-pullrequest Screenshots: C:\shots\before.png, C:\shots\after.png`.
2. Open the link it reports, and add reviewers.

The command commits what is uncommitted, creates a branch when you are on the base branch, checks every outgoing commit for secrets, pushes, and opens the pull request. It does not ask you to approve the text first; you can edit it afterwards.

| You want | Add to the command |
|---|---|
| Only the title and description, to paste yourself | `text only` |
| A specific template | `template: feature`, `bugfix`, `ui-api`, or `maintenance` |
| A draft, or a ready pull request | `draft` or `ready` |
| The text of an open pull request rewritten | `update the description` |

**Before and after.** For a screen change it tries to add screenshots of both versions, and for an API change it adds both responses as text. It uses files you supply first. Otherwise it runs the project locally with test data, which needs `edit-and-test` access and documented run steps. When it cannot capture them, the description says why and the pull request still opens.

**What to expect.** It works with GitHub through `gh`, GitLab through `glab`, and Azure DevOps through `az repos`, using the sign-in you already have. When the tool is missing or not signed in, the host is another one, or creating the pull request fails, you get the title and description to copy, with a list of images to add. On Azure DevOps you always add the images yourself. Your project's own pull request template is used when it has one; otherwise a template from `devspec/pull-requests/_template/` is. Issues are linked, not closed. A pull request with a work item that `/devspec-review` has not accepted opens as a draft. The command never merges, force-pushes, or adds reviewers on its own.

### Clean up after a merge

**Scenario.** Your pull requests were merged, and your checkout is still on an old branch.

1. Commit or set aside your changes to tracked files. The command stops when there are any; new files that Git does not track can stay.
2. Run `/devspec-postmerge`.

The command fetches, switches to the default branch, pulls, and deletes each local branch that was merged. It asks the remote which branch is the default, so it works with `main`, `master`, or any other name.

| You want | Add to the command |
|---|---|
| The merged branches on the remote deleted too | `remote` |
| Another branch than the default one, because your pull requests merge there | `base: develop` |

**What to expect.** Each branch is checked, not assumed merged. After a squash or rebase merge, Git cannot see that a branch was merged, so the command deletes it only when its merged pull request ended at the same commit. It keeps, and reports, a branch with work that was not merged, one that another worktree uses, and a shared one such as `develop`. The report gives the last commit of each deleted branch, and `git branch <branch> <commit>` brings it back. The command never resets, rebases, or forces anything. When your local default branch has commits the remote lacks and the two have diverged, it stops and tells you.

**Old release branches.** A branch such as `3.x.x`, `3.5.x`, `release/2.0`, or `legacy` may be there on purpose, for an older version or as a reference. The command never deletes one on its own, even when Git lists it as merged. It shows these branches in a numbered list and asks whether to keep them all, which it recommends, delete them all, or delete only the numbers you give. To keep a branch without being asked each time, record it once: `/devspec-rules Never delete the branches 3.x.x and 3.5.x`.

### Turn subagents on or off

**Scenario.** Extraction and reviews should finish faster, or token use should drop.

1. Run a targeted `/devspec-techstack` update, for example `/devspec-techstack Set Subagents to off` or `/devspec-techstack Set Subagent cap to 2`. `Subagents` is `auto`, which lets commands hand read-only evidence gathering and review lenses to subagents, or `off`, which runs every step in order. `Subagent cap` is the most subagents one step may run at once, from 1 to 5.
2. Do not edit `devspec/foundation/preferences.md` by hand; the techstack update records the change with its decision. A missing row means `auto` with a cap of 5, enough for the five review lenses. A recorded value stays as it is; with a lower cap the remaining lenses run as earlier ones finish.

**What to expect.** With `off`, every `/devspec-review` is recorded as a self-review, because its five lenses no longer run independently of each other. Everything else is recorded the same way. Subagents never edit code or records and never ask you anything; the command verifies what they return before recording it.

### Resolve a material question without guessing

**Scenario.** Planning asked for the required data-retention period, and no one can confirm it yet, so the work item is blocked.

1. Run `/devspec-clarify` and answer the one recorded decision.

**What to expect.** Clarification resumes the exact saved stage and next command. It does not add new scope or skip the review.
