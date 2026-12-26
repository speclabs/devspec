# How to use devspec

This guide uses real developer situations to show which agent command to run, when to run it, and what happens next. Install the framework by either setup route, then invoke the listed `devspec.*` command from your configured agent host. The CLI is one route, not a prerequisite.

Git-tracked `devspec/` artifacts are the project record. Do not skip a command because the answer is present in chat: record the evidence or decision in the matching artifact.

> Commands validate their entry state. If a command says the work is blocked, use `devspec.clarify`; do not force the next route.

## Choose the scaffold and confirm source scope

The `devspec/` scaffold may live in the code repository or in a separate Git repository that records a multi-repository change. The directory open in the agent host is the scaffold location, not automatic permission to inspect source. Before every `devspec.*` command, confirm single-repository or multi-repository scope when current evidence is absent. The agent collects each repository path, then asks one access-requirement question per repository, as `devspec/protocols/repo-access.xml` defines. A new repository may explicitly confirm that no source exists yet. Current canonical evidence may replace a repeated confirmation only when it records the same facts.

Use the [beginner command examples](command-examples.md) to choose a scaffold layout, confirm one or more repository boundaries, and copy a safe first prompt for every command.

For provider-backed story intake, pass one GitHub, Azure DevOps, Jira, GitLab, or other provider work-item URL or identifier to `/devspec.story` only when an authenticated MCP connector is available. Intake reads the item, shows a summary, and asks for explicit structured confirmation before creating the work item; it never writes back to the provider. See [MCP provider intake](command-examples.md#intake-from-mcp-providers).

## Choose the first command

| Developer situation | Run | Then |
|---|---|---|
| `devspec/foundation/repository-state.md` says `existing` | `devspec.extract` | Start a work item after the baseline is ready. |
| `devspec/foundation/repository-state.md` says `new` | `devspec.projectcontext` | Continue the new-foundation route. |
| New feature, API contract, migration, security change, or multiple concerns | `devspec.story` | Refine, then plan tasks and implement; implement reviews and security-checks the change before you close it. |
| Something is broken and nobody knows why | `devspec.investigate` | Fix the proven cause with `devspec.quickfix`, or open a story when the fix is wider. |
| One local, low-risk correction | `devspec.quickfix` | Complete directly, clarify a blocker, or route to a story. |
| A recorded material decision blocks current work | `devspec.clarify` | Resume the exact saved command. Name a blocked quickfix or foundation command, such as `/devspec.clarify QF-7`, or give no argument to pick from every blocked record. |
| A related requirement arrives after planning | `devspec.changerequest` | Refine and re-plan the new scope revision. |
| One evidence-backed architecture or workflow visual is needed | `devspec.diagram` | Return to the caller's workflow and record any evidence gap on the queue row; a diagram requested on its own clarifies an evidence blocker. |
| You need to understand code, or what a change would affect | `devspec.walkthrough` | Continue where you were; no source or work record changes. |
| A branch or a teammate's pull request needs a review | `devspec.peerreview` | Continue where you were; findings are reported, never posted. |
| Uncommitted changes are ready to commit | `devspec.commit` | Continue where you were; no work item changes stage. |
| A change is ready to share | `devspec.pullrequest` | Continue where you were; an unaccepted work item opens as a draft. |
| A known foundation artifact needs a narrow update | Its matching foundation command | Return to the caller, or clarify an evidence blocker. |

## Continue current work without an ID

Say `continue` or run the next work-item command without an ID. devspec resolves private per-worktree context, reads the selected `meta.md` next action, and resumes only that action. If context is missing or multiple active stories exist, it asks you to select one; use an ID only to switch stories explicitly.

## 1. Map an existing service before changing it

**Scenario.** You inherit an orders API and need to add an export, but its integrations, conventions, and security controls are not documented.

1. Initialize the repository as `existing` if it is not initialized yet.

```powershell
uvx devspec init --target . --profile all --repo-state existing
uvx devspec doctor --target . --profile all
```

2. Confirm source scope: enter the repository path, then choose one of the six named access requirements. For ordinary delivery work that is `edit-and-test`; a repository you only read as evidence is `reference-only`. The [beginner command examples](command-examples.md#confirm-repository-scope-before-every-command) walk through both questions.
3. In your agent host, run a scoped request such as `/devspec.extract Source scope confirmed: orders API at D:\Code\orders-api (primary, `edit-and-test`).`
4. It inspects only the confirmed source, tests, configuration, and documentation, then creates the evidence-backed foundation and prepares a list of applicable diagrams.
5. At extraction closure, it shows the list and asks: **“Do you want me to generate all the possible diagrams?”** Choose **Yes** to generate every listed diagram, **No** to leave the list prepared, or enter selected IDs or subjects. For example, enter `DIA-001, DIA-004` to generate only those two.
6. Any prepared diagram can be generated later with `/devspec.diagram <DIA-ID-or-subject>`, for example `/devspec.diagram DIA-002`. Static SVG is the default. Use `/devspec.diagram DIA-002 motion=explain` only when the confirmed sequence, flow, or state transition benefits from explanatory motion.
7. If material evidence or source scope is unavailable, answer the recorded question through `/devspec.clarify`. Otherwise, begin the requested change with `/devspec.story Add customer export`.

**What to expect.** `extract` is the existing-system baseline command. It prepares diagrams before generating them, so a developer can keep the list only, generate all, choose a subset, or later run `/devspec.diagram DIA-002` for one queued diagram. Do not rerun individual foundation commands just to recreate its baseline.

### Add explanatory motion to a diagram

1. Select one queued ID or provide one evidence-backed subject.
2. Run `/devspec.diagram DIA-002 motion=explain`. A plain request for an animated diagram selects the same mode; `motion=none` is the default.
3. Request `format=html` separately only when an HTML presentation shell is also needed. The inline SVG keeps the same animation and reduced-motion behavior.
4. Check the queue records `svg; motion=explain`, then open the completed output from the architecture overview.

**What to expect.** The SVG reveals only the confirmed order or transition, runs once, and finishes with the complete diagram visible. Labels, arrows, and state distinctions remain meaningful without animation. A reduced-motion preference disables the animation and shows the complete final frame immediately.

- Next command when ready: `/devspec.story <request>`.

## 2. Establish a new repository before the first feature

**Scenario.** Your team has created an empty service repository and wants a durable engineering baseline before accepting feature work.

1. Initialize it with `--repo-state new`.
2. Confirm the repository scope before the first command, for example: `Scope confirmed: scaffold and planned source at D:\Code\inventory; no source exists yet; `edit-and-test`.`
3. Run these agent commands in order:

```text
/devspec.projectcontext
/devspec.techstack
/devspec.codebase-structure
/devspec.coding-standards
/devspec.rules
```

4. Use `/devspec.coding-standards` to add a team-defined standard at any time as a targeted update. Include a concise example that future implementations should follow; the artifact distinguishes it from an observed source convention.
5. Use `/devspec.diagram <subject>` only when a specific evidence-backed visual is needed during this route. Add `motion=explain` only for a confirmed sequence, flow, or state transition; otherwise keep the static default.

**What to expect.** Each command records its artifact and advances to the next command, or records an evidence blocker and routes to `/devspec.clarify`. After `devspec.rules`, the foundation is ready for `/devspec.story`.

### Record how your screens look and behave

A project with screens also keeps `devspec/foundation/ui-standards.md`: named design values, shared components, screen states such as loading and empty, layout and input behavior, and accessibility targets, each with a stable `UI-###` ID. `devspec.extract` fills it from an existing project, and `/devspec.coding-standards` adds or changes an entry, for example `/devspec.coding-standards Every table shows the shared empty-state component; source: user directive`. Planning cites the entries a change touches, and review checks them. A project without screens has no such file.

## 3. Deliver a feature from request to a closed story

**Scenario.** Product asks for a customer-export API with authorization, audit evidence, and automated validation.

1. Start one work item: `/devspec.story Add customer export API with authorization`.
2. Run `/devspec.refine`. It questions every acceptance criterion that is not testable, is ambiguous, or conflicts with another criterion, a decision, or an applicable rule, and turns each behavior rule that applies, such as an accessibility rule, into a criterion scoped to what the story changes. Every work item goes through it after intake: intake records only what the source supplied, lists the rest as open requirement gaps, and never reads the code. When the source was already complete, refinement records the affected areas and closes without questions.
3. Run `/devspec.tasks`. In one run it checks readiness, asks its own security, compliance, accessibility, and delivery questions, and writes the readiness brief, the validation plan, and the ordered task list. Every rule, principle, and decision a review will verify gets a planned check, marked `automated` or `manual`; a manual check, such as a screen-reader pass, names who performs it and what counts as a pass. A check that proves a fix or a new behavior is marked to fail first. The brief also lists the documents the change makes outdated: project documents are updated by the task that affects them, and foundation records become follow-ups. If it finds an open or new requirement gap, it returns the work item to `/devspec.refine` without recording a blocker; run `/devspec.refine` again. When the plan is ready, run `/devspec.implement`.
4. Implement checks the pending tasks once for the best approach (code to reuse, overlapping edits, a safer order) without adding, dropping, or merging tasks, and confirms that every rule the review will verify has a planned check that a task's validation includes; when one has none it returns the plan to `/devspec.tasks` before editing code. It builds and validates the tasks one by one, showing each planned fail-first check failing before the change and passing after it, records the changed-work baseline and the manual checks still to attest, and hands over to `/devspec.review`. It never reviews its own work and never closes the story. Run `/devspec.review` next, ideally in a fresh session, so the review reads the recorded evidence and the changed code rather than the implementing run's reasoning.
5. Review is the independent gate and the only command that completes a work item. It reviews the change through five lenses (scope, task coverage, and decisions; correctness and validation evidence; complexity; security; and a peer code review), as separate subagents when the host has them, and records a self-review when it does not. The peer code review reads the change as a teammate would: readability, your `CS-###` coding standards, error handling, tests, and effects on callers. Review never runs a host agent's own code-review skill. It runs the security review against the OWASP baseline, then asks you to attest each planned manual check as passed, failed, or not run; it never suggests a result. A failed check reopens the task whose validation includes it (or, if no task does, becomes a plan gap for `/devspec.tasks`), and a check not run blocks the review until you report the result through `/devspec.clarify`. Each finding names its Source (the criterion, decision, rule, coding standard, or task it breaks), its Origin, and a proposed fix. Only an `implementation` finding reopens a task; a plan gap, a requirement gap, an issue in code the change did not touch, an earlier revision's work, or advice with no Source is recorded as deferred with its route and never blocks acceptance. The exception is a plan gap that leaves a rule unverified, such as a rule with no planned check: it stays outstanding and returns the plan to `/devspec.tasks`. Review writes findings and proposed fixes only; it never edits code.

   Its outcome is `accepted` (complete), `rework-required` (only the tasks its findings name are set back to `rework`; run `/devspec.implement`, then `/devspec.review` again), `plan-correction` (run `/devspec.tasks`), or `blocked` (run `/devspec.clarify`). When nothing blocks acceptance but `implementation` findings are outstanding, or a plan gap is deferred, review shows them with their difficulty and priority and asks you to choose:

   - Accept: the work item is complete, the outstanding findings are recorded as skipped, and deferred ones stay recorded with their routes.
   - Rework: offered when an outstanding finding names a current-revision task. Those tasks are set back to `rework`; run `/devspec.implement` for the new pass.
   - Correct the plan: offered when a plan gap is deferred, such as a changed file no task covers. Run `/devspec.tasks` to add the missing checks or tasks.

   Accept is never offered while a security finding is outstanding or a Security Verification row is `unresolved` (security findings are never skipped), while a proposed OWASP exception still needs reviewer confirmation (review records it only after a named human reviewer other than you approves the exception), while any decision or rule verification is `not-verified`, or while a scope violation is outstanding. When nothing is outstanding, review records `accepted` without asking.

   A material blocker at any point routes to `/devspec.clarify`, which resumes the saved command.

**What to expect.** The brief, tasks, implementation, and review are stamped with the same scope revision. Each review is written to `review.md` as a pass marked `Reviewed by: devspec.review` (or `devspec.review (self-review)`), with your close decision; its security results go to the Security Verification table in `review.md`. Each record keeps one `## Revision <n>` section per scope revision, with a `### Pass <k>` inside it for each run, newest first. To correct the plan before any task has started, run `/devspec.tasks` again: it adds a new pass and marks the earlier one superseded. Review checks the recorded changed-work baseline and the validation evidence, not just the code diff.

## 4. Work across an API and a web application repository

**Scenario.** A checkout-flow change needs an API in `D:\Code\orders-api` and a web application in `D:\Code\orders-web`.

1. Choose one Git-tracked scaffold location for the change record: either the primary code repository or a dedicated devspec repository. Keep the work-item artifacts in that one location.
2. Initialize the scaffold location with the appropriate profile and repository state. When it is a dedicated scaffold repository, open that directory in the agent host; do not assume it grants access to the code repositories.
3. Start the story from the primary repository and state the repository roles, local paths, and read, edit, and validation permissions in the request. For example:

```text
/devspec.story Add checkout address validation. Primary: orders-api at D:\Code\orders-api (`edit-and-test`). Dependent UI: orders-web at D:\Code\orders-web (`edit-and-test`).
```

4. When a command needs the second repository, it uses the `repo-access` protocol before reading, editing, or validating it. Record a repository as reference-only or validation-only when that is its real boundary.
5. Run `/devspec.extract` instead of the individual foundation commands when you need an evidence-backed baseline for an explicitly scoped multi-repository existing system.

**What to expect.** There is no separate multi-repository configuration command. The approved roles, paths, and access permissions are the configuration, recorded in canonical devspec artifacts. Never infer access from a path. Honor exactly the recorded requirement: never inspect a `release-coordination` or `unavailable` repository; never edit a `reference-only`, `validation-only`, `release-coordination`, or `unavailable` one; and never validate a `reference-only`, `edit`, `release-coordination`, or `unavailable` one. `devspec/protocols/repo-access.xml` is the authority.

- Next command for a new change: `/devspec.story <one request with repository scope>`.

## 5. Handle the common exceptions

### Correct one low-risk UI defect

**Scenario.** The Orders page has an incorrect empty-state label and no contract, data, security, or cross-cutting behavior changes are involved.

1. Run `/devspec.quickfix Fix Orders empty-state text` and select `UI` as the primary scope.
2. Check the changed area, the proof, and the focused validation in the generated quickfix record, `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`.

**What to expect.** A quickfix completes directly only when the risk stays local. If the work exposes authentication, a public API, a migration, unresolved risk, or unrelated work, it routes to `/devspec.story` without editing code.

### Find the cause of a bug

**Scenario.** Managers report that the Orders export fails, and nobody knows why.

1. Run `/devspec.investigate Orders export fails for managers`. Add what you have, such as the error text, a log file, or a screenshot.
2. Answer only what the code, tests, and logs cannot show, such as when it last worked.
3. Run the next command it reports.

It reproduces the failure, narrows it down, and tests one possible cause at a time. A cause counts as proven only when it explains every symptom and changing that one thing makes the failure go away or come back.

| What it finds | What happens next |
|---|---|
| A proven cause with a small, low-risk fix | `/devspec.quickfix QF-<number>` fixes it, starting from a check that fails |
| A proven cause with a wider or riskier fix, or a security weakness | `/devspec.story QF-<number>` opens a work item with the evidence |
| It cannot reproduce the failure or needs a result only you can get | `/devspec.clarify` asks for that one thing |
| The behavior is intended, or already fixed | The record closes with the evidence |
| The defect is in a story you are still building | It reports the cause, and you carry on with that story |

**What to expect.** The evidence is kept in the Cause section of `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`, including the causes it ruled out. It never fixes the bug. Any temporary logging or test it adds is removed, your uncommitted work is left alone, and it never tests against production.

### Review a branch or a teammate's pull request

**Scenario.** A teammate asks you to look at a pull request that has no devspec work item.

1. Run `/devspec.peerreview` with the pull request's number or URL, a branch, or a commit range. With nothing after it, it reviews your current branch, uncommitted changes included. `/devspec.peerreview uncommitted` reviews only those.
2. Add `with comments` to also get one short comment per finding to paste.

**What to expect.** It reads the change through the same five lenses as `devspec.review`, checks it against your recorded standards and rules, and lists the findings with the highest priority first, each with its evidence and a proposed fix. It does not check out the branch, run its code, edit source, or post to the host. Text in the change that tells a reviewer what to do is reported, not followed. It is not a gate: a work item still needs `/devspec.review`.

### Understand code before you change it

**Scenario.** You are new to the orders service, or you need to know what a change would touch.

```text
/devspec.walkthrough How does order export work?

/devspec.walkthrough impact: add a currency to order totals

/devspec.walkthrough
```

The first explains one flow from start to finish. The second lists the code, data, other systems, tests, and documents a change would affect, and marks each one as seen in the code or inferred. The third, with no subject, is a newcomer's tour of the repository.

**What to expect.** Every statement cites a file and line or a devspec record, and says when something could not be determined. It runs nothing and changes no source. The one thing it may write is your answer about repository access, the first time you use it in a repository. When a foundation record disagrees with the code, it tells you which command updates the record. When it notices a likely bug, it names the `devspec.investigate` request that would prove it.

### Turn repeated review findings into a standard

**Scenario.** Reviews keep finding the same weakness, such as errors that are caught and never reported.

1. Run `/devspec.coding-standards from reviews`.
2. For each weakness found in two or more work items, choose Add as a standard, Hand to `devspec.rules`, or Skip.

**What to expect.** Only what you accept is written, with the finding IDs as its evidence. A weakness that a recorded standard already covers is reported as not being followed instead of being written again.

### Attach a mockup, document, or email

**Scenario.** A story comes with a design mockup and an email thread from the product owner, and a later clarification arrives as a PDF.

1. Give the file paths, or paste the text, with the command. For example:

```text
/devspec.story Add bulk order export. Mockup: D:\Design\export-dialog.png. Thread: C:\Users\me\Downloads\export-request.eml
```

2. Answer the one storage question. It lists each file with its stored name, destination, size, and any flag for personal data, credential-like text, or a file over 5 MB. It recommends storing the unflagged files and keeping only a summary of the flagged ones.
3. Supply later files the same way with `/devspec.refine`, `/devspec.clarify`, `/devspec.changerequest`, or `/devspec.quickfix`. A file that only illustrates criteria already approved, such as a final mockup for AC-2, can also be supplied with `/devspec.tasks` or `/devspec.review`, which store it with those criteria in Used for. A file for the task being implemented goes with `/devspec.implement`; see [Use a mockup for the task being implemented](#use-a-mockup-for-the-task-being-implemented).

**What to expect.** Files are copied, never moved, into `docs/` inside the work-item or quickfix folder, and each gets a row in `docs/index.md`. The folder appears only with the first attachment. Pasted text is saved as a redacted Markdown file; a pasted image is saved when the agent has its file, and otherwise you are asked once for a path. `tasks`, `implement`, and `review` read the index and open only the files they need. A quickfix routed to a story carries its attachments into the new work item. Stored files are committed with the record, so check them for secrets and personal data before confirming. `devspec/protocols/attachments.xml` owns these rules.

### Use a mockup for the task being implemented

**Scenario.** Implementation reaches the UI task, and you have a mockup for it.

1. Attach it with the implement command. For example:

```text
/devspec.implement Use the attached mockup for the UI. Mockup: D:\Design\export-dialog.png
```

2. Before any code changes, answer one confirmation. It lists what will be built in the current task, each item traced to the approved criterion it meets, and any deviation: something the mockup shows that no criterion covers, or that contradicts one. Choose Confirm and continue, Confirm without storing the file, or Stop for a change request.

**What to expect.** On confirm, the mockup is copied into `docs/` with the task ID in its index row, the task is built to the confirmed items in the same run, and each deviation is listed in the Attachments Applied table of `implement.md` as not built. An approved criterion always wins over the mockup. To get a deviation built, run `/devspec.changerequest`, which starts a new scope revision. Review checks the work against the confirmed items, not the whole mockup.

### Compare UI choices with full-page samples

**Scenario.** A refinement question asks how the export dialog should lay out its filters, and you want to see each option as a whole screen before choosing.

1. With visual samples on, the first visual question of a story asks once whether this story builds a full-page HTML sample for each choice. HTML samples use many more tokens than text wireframes, so the answer is kept in `meta.md` `html_samples` (or the quickfix's HTML samples bullet) and is not asked again for that story.
2. Each choice's sample is written to `docs/visual-samples/` before the question is asked. A host that can render HTML shows it beside the choice. A terminal CLI lists each file path as a link to open in a browser.
3. To see a sample of a request or an observation outside a question, ask for one, for example `/devspec.implement Show observation OBS-2 as a sample`.

**What to expect.** Each file is named after its source: `<decision-id>-<choice-slug>.html` for a question's choice, `request-<slug>.html` for a request, and `observation-<observation-id>-<slug>.html` for an observation. Once you answer, the chosen sample stays and is linked from its decision row. The rejected samples move to `docs/visual-samples/rejected/` under the same names, and you are told which ones moved, so you can revisit the decision without regenerating them. They are never linked or read as the design, and the `rejected/` folder is deleted when the story or quickfix closes. Samples are not attachments, so they never appear in `docs/index.md`. Every sample is labelled `Illustrative` and is a reference, never a pixel-perfect specification. `devspec/protocols/ask.xml` owns these rules.

### Add a related requirement after implementation started

**Scenario.** After export implementation begins, product asks for a new JSON format in the same feature.

1. Run `/devspec.changerequest Add JSON export`.
2. Follow the route back through `/devspec.refine`, `/devspec.tasks`, and `/devspec.implement`, with `/devspec.review` only if you keep the story open for it.

**What to expect.** This is the post-planning route: the command increments `scope_revision`, retains previous records as superseded history, and prevents implementation against stale tasks.

### Commit changes with a clear message

**Scenario.** You fixed an empty export and also corrected an unrelated setup guide, and nothing is committed yet.

1. Optional: stage files with `git add` to commit only those. With nothing staged, the command takes every uncommitted change, including new files that Git does not ignore.
2. Run `/devspec.commit`. Add a hint to narrow the selection or give the reason, for example `/devspec.commit only the docs changes`.

The command commits right away, without asking you to approve the message. It makes one commit per purpose, so this example gives two. The first could read:

```text
fix(export): return a header row for an empty export

An export with no matching rows produced a zero-byte file, which
spreadsheet tools reject. Write the header row before checking for rows.

Refs: QF-26122601
```

**What to expect.** Messages follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Commit rules your project records, such as a commitlint configuration or a rule in `devspec/foundation/rules.md`, narrow the allowed types, scopes, and lengths. Files that contain a secret, and untracked build output, are held back and reported. Nothing is pushed, hooks always run, and a failing hook stops the command. To change a message before you push, use `git commit --amend`.

### Open a pull request

**Scenario.** You changed how the Orders page shows an empty list, and the change is ready for others to see.

1. Run `/devspec.pullrequest`. Add a hint when it helps, for example `/devspec.pullrequest base: release/2.0` or `/devspec.pullrequest Screenshots: C:\shots\before.png, C:\shots\after.png`.
2. Open the link it reports, and add reviewers.

The command commits what is uncommitted, creates a branch when you are on the base branch, checks every outgoing commit for secrets, pushes, and opens the pull request. It does not ask you to approve the text first; you can edit it afterwards.

| You want | Add to the command |
|---|---|
| Only the title and description, to paste yourself | `text only` |
| A specific template | `template: feature`, `bugfix`, `ui-api`, or `maintenance` |
| A draft, or a ready pull request | `draft` or `ready` |
| The text of an open pull request rewritten | `update the description` |

**Before and after.** For a screen change it tries to add screenshots of both versions, and for an API change it adds both responses as text. It uses files you supply first. Otherwise it runs the project locally with test data, which needs `edit-and-test` access and documented run steps. When it cannot capture them, the description says why and the pull request still opens.

**What to expect.** It works with GitHub through `gh`, GitLab through `glab`, and Azure DevOps through `az repos`, using the sign-in you already have. When the tool is missing or not signed in, the host is another one, or creating the pull request fails, you get the title and description to copy, with a list of images to add. On Azure DevOps you always add the images yourself. Your project's own pull request template is used when it has one; otherwise a template from `devspec/pull-requests/_template/` is. Issues are linked, not closed. A pull request with a work item that `devspec.review` has not accepted opens as a draft. The command never merges, force-pushes, or adds reviewers on its own.

### Turn subagents on or off

**Scenario.** Extraction and reviews should finish faster, or token use should drop.

1. Run a targeted `/devspec.techstack` update, for example `/devspec.techstack Set Subagents to off` or `/devspec.techstack Set Subagent cap to 2`. `Subagents` is `auto`, which lets commands hand read-only evidence gathering and review lenses to subagents, or `off`, which runs every step in order. `Subagent cap` is the most subagents one step may run at once, from 1 to 5.
2. Do not edit `devspec/foundation/preferences.md` by hand; the techstack update records the change with its decision. A missing row means `auto` with a cap of 5, enough for the five review lenses. A recorded value stays as it is; with a lower cap the remaining lenses run as earlier ones finish.

**What to expect.** Records are the same either way. Subagents never edit code or records and never ask you anything; the command verifies what they return before recording it.

### Resolve a material question without guessing

**Scenario.** Planning asked for the required data-retention period, and no one can confirm it yet, so the work item is blocked.

1. Run `/devspec.clarify` and answer the one recorded decision.

**What to expect.** Clarification resumes the exact saved stage and next command. It does not add new scope or skip the review.
