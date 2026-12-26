# Developer workflow routes

Use the smallest route that preserves a durable, reviewable record. Git-tracked canonical `devspec/` artifacts are the source of truth; chat history is only supporting context.

## 1. Establish project foundation

![Foundation routes](assets/foundation-routes.svg)

- New repository: start with `devspec.projectcontext`.
- Before every command, confirm the single-repository or multi-repository scope, including the scaffold location and each source repository's role, path, and permissions, unless current canonical evidence records it. The current workspace alone is not proof of scope.
- Existing repository: run `devspec.extract` once with confirmed scope. It completes the evidence-backed technical, workflow, and rule baseline, prepares the applicable diagram list, and asks whether to generate all, selected, or no diagrams. A prepared item can later be generated with `/devspec.diagram DIA-###`; do not rerun individual foundation commands afterward.
- New repository: run `devspec.projectcontext`, `devspec.techstack`, `devspec.codebase-structure`, `devspec.coding-standards`, and `devspec.rules` in order. Each one confirms repository access before it reads any source. `devspec.techstack`, `devspec.codebase-structure`, and `devspec.coding-standards` draw on source evidence; `devspec.projectcontext` and `devspec.rules` are mostly input-driven and read source only when you point them at it. `devspec.diagram` is not part of the chain; call it separately and it returns to its caller.

## 2. Deliver a change

![Delivery routes](assets/delivery-routes.svg)

Use `devspec.quickfix` only when the request is one localized enhancement or bug fix with one primary scope. Examples: a UI copy correction, focused test adjustment, or local configuration fix.

When a defect's cause is unknown, run `devspec.investigate` first. It works on a quickfix record: it reproduces the failure, tests one possible cause at a time, and records the proven cause without changing source. A small, low-risk fix then continues with `devspec.quickfix QF-<number>`, and a wider one with `devspec.story QF-<number>`. See [Find the cause of a bug](how-to.md#find-the-cause-of-a-bug).

Every command that changes source proves the change: a fix or a new behavior has a check that fails before the change and passes after it, and a change that keeps behavior the same has checks that pass both times. Where no automated check is practical, the reason and the evidence used instead are recorded. `devspec/protocols/work.xml` owns this rule.

Supply a mockup, document, email, or screenshot with `devspec.story`, `devspec.refine`, `devspec.clarify`, `devspec.changerequest`, or `devspec.quickfix`. `devspec.tasks` and `devspec.review` also keep a file that only illustrates criteria already approved. After one storage confirmation the file is copied into `docs/` inside the work-item or quickfix folder and listed in `docs/index.md`, which the later stages read. A file supplied to `devspec.implement` serves the task in progress: one confirmation before editing lists what will be built from it and any deviation, which is left unbuilt for `devspec.changerequest`. See [Attach a mockup, document, or email](how-to.md#attach-a-mockup-document-or-email) and [Use a mockup for the task being implemented](how-to.md#use-a-mockup-for-the-task-being-implemented).

Use the work-item route for public contracts, data migrations, authentication/security work, breaking changes, unresolved risk, or multiple concerns. Every work item goes through refinement after intake, even when the source carried acceptance criteria, because intake does not read the code. If `devspec.tasks` finds an open or new requirement gap, it returns the work item to `refine` instead of recording a blocker. `clarify` asks one interactive material blocker question, records the decision, and resumes the originating stage.

Every command validates its declared entry state and records one explicit transition in the canonical artifact. Work items use a monotonic `scope_revision`; a related change request increments it, retains the older brief, task, implementation, and review evidence as superseded history, and requires refinement and a new plan from `devspec.tasks`. Each of those records keeps one `## Revision <n>` section per scope revision, newest first, with a `### Pass <k>` inside it for each run, so history is never overwritten. `devspec.implement` builds the tasks one by one after an approach pre-pass, records the changed-work baseline, and hands over to `devspec.review`; it never reviews its own work or closes the story. `devspec.review` is the independent gate and the only command that completes a work item. It reviews the change as independent lenses, runs the security review, asks the developer to attest each planned manual check, and accepts only a matching revision and changed-work baseline. Accepted work is terminal; rework reopens only the current-revision tasks an implementation finding names; plan-correction returns the plan to `devspec.tasks`; and blocked work routes through `clarify`. A finding that is not an implementation defect is deferred to its route and never blocks acceptance, except a plan gap that leaves a rule unverified, which stays outstanding. When nothing blocks acceptance but implementation findings are outstanding or a plan gap is deferred, review asks whether to accept (recording them as skipped), rework, or correct the plan. Accept is never offered while a security finding, an unconfirmed OWASP exception, a `not-verified` decision or rule, or a scope violation is outstanding; see [Deliver a feature](how-to.md#3-deliver-a-feature-from-request-to-a-closed-story).

After `devspec.story` selects a work item, continue with `devspec.refine`, `devspec.tasks`, `devspec.implement`, `devspec.review`, `devspec.clarify`, or `devspec.changerequest` without an ID. The private per-worktree selection resolves the current story only when it matches the branch and `meta.md`; `continue` dispatches only its recorded `next` action. Provide an ID to switch stories. If several active stories are eligible, devspec asks you to choose rather than inferring.

A material decision is work-item-local unless it applies beyond that story. During planning, `devspec.tasks` promotes a reusable business or validation decision to `foundation/workflow-rules.md` with a stable rule ID and a reusable engineering constraint to `foundation/rules.md`. New stories read only relevant foundation rules and the affected code area, not every historic decision file. Code and tests are the primary enforcement; add a developer comment only for non-obvious rationale and cite the canonical rule ID.

Commands that read widely run read-only work in parallel when the host agent supports subagents: `devspec.extract` per foundation area, `devspec.refine` and `devspec.tasks` per affected area and trace, `devspec.diagram` per diagram in a process-flow batch, and `devspec.review` as independent lenses for scope and decisions, correctness, complexity, security, and peer code review. Subagents never edit code or records and never ask questions; the invoking agent verifies their findings and writes everything. The `Subagents` and `Subagent cap` rows of `foundation/preferences.md` turn this off or limit it; change them only through a targeted `/devspec.techstack` update, such as `/devspec.techstack Set Subagents to off`. On a host without subagents the same steps run in order.

Every project maintains one OWASP Top 10:2025 baseline in `foundation/rules.md`. The readiness brief cites only the relevant coding standards, codebase boundaries, and OWASP controls; implementation runs targeted tests, and `devspec.review` records the security results in the Security Verification table of `review.md`. A developer may propose a false-positive or not-applicable finding, but it is accepted only after a named human reviewer other than that developer approves the rationale and enforceable evidence, and `devspec.review` records that approval; an agent never counts as the reviewer. A security fix counts as remediated only with a regression test that fails without the fix. “Internal-only”, authenticated-only, or limited access is not enough by itself; a configuration, network, deployment, or access-control proof is required. Revalidate any confirmed exception after a material change to its code, access, deployment, integration, or exposure.

`devspec.walkthrough` and `devspec.peerreview` only read and report, so they can run at any point and never change a work item or quickfix. The one thing they may write is the repository's access answer, the first time you use them in a repository. `devspec.walkthrough` explains a flow, lists what a planned change would affect, or gives a newcomer's tour. `devspec.peerreview` reviews a branch, commit range, or pull request through the same five lenses as `devspec.review`, defined in `devspec/protocols/review-lenses.xml`; it never replaces that gate for a work item. See [Review a branch or a teammate's pull request](how-to.md#review-a-branch-or-a-teammates-pull-request) and [Understand code before you change it](how-to.md#understand-code-before-you-change-it).

Planning also keeps documents current. The brief lists what the change makes outdated: a project document is updated by the task that affects it, and a foundation record is listed as a follow-up with the command that updates it, which review repeats when it accepts the work.

Run `devspec.commit` whenever changes are ready to commit, with or without a work item. It commits the staged files, or every uncommitted change when nothing is staged, as one commit per purpose with a Conventional Commits message. It commits without asking, never pushes, and leaves every work item at its saved stage and next action. `devspec/protocols/commit.xml` owns the message format and the safety limits. See [Commit changes with a clear message](how-to.md#commit-changes-with-a-clear-message).

Run `devspec.pullrequest` when a change is ready to share. It commits what is uncommitted, creates a branch when you are on the base branch, pushes, and opens one pull request from a template in `devspec/pull-requests/_template/` or the project's own. A work item that `devspec.review` has not accepted opens as a draft, and merging a pull request never completes a work item. `devspec/protocols/pull-request.xml` owns the text, evidence, checks, and limits. See [Open a pull request](how-to.md#open-a-pull-request).

## 3. Install and maintain the framework

![Install and maintenance flow](assets/maintenance-flow.svg)

## 4. Generate one diagram

![Diagram route](assets/diagram-route.svg)

For an evidence-backed architecture or workflow visual, choose a pattern from the [diagram type guide](../devspec/architecture/_template/diagram-types.md). That guide maps each of the eleven diagram types to its own SVG family template in `devspec/architecture/_template/`; start the SVG from the template it names.

For an example of how one diagram's choices are reasoned, see the compact [diagram sample](../devspec/architecture/_template/diagram-sample.md) and its worked [SVG sample](../devspec/architecture/_template/diagram-sample.svg). The opt-in [motion sample](../devspec/architecture/_template/diagram-motion-sample.svg) shows the animation pattern, and the [HTML presentation sample](../devspec/architecture/_template/diagram-sample.html) shows the optional presentation shell.

Assign a stable `DIA-###` ID, keep status in the queue, and add only completed diagram links to the overview index.

Diagram output defaults to static SVG with `motion=none`. Use `/devspec.diagram DIA-### motion=explain` when a confirmed sequence, flow, or state transition benefits from motion. The queue records `svg; motion=explain`; the animation must be finite, preserve a complete static final frame, and expose the same information when reduced motion is enabled. Request HTML separately when its presentation shell is needed.

`init` is idempotent for unchanged managed files. It will not overwrite a changed contract or wrapper. For CLI-managed repositories, use `diff`, then `sync --dry-run`, followed by `sync` and `doctor` after an upgrade or profile addition. Manual-copy updates follow the [manual-copy guide](manual-copy.md). `sync` never deletes retained obsolete files.

## Examples

| Situation | Route |
|---|---|
| New service repository | `devspec.projectcontext → devspec.techstack → devspec.codebase-structure → devspec.coding-standards → devspec.rules` |
| Existing service with unknown conventions | `devspec.extract` — complete baseline extraction |
| Find out why an export fails | `devspec.investigate → devspec.quickfix`, or `→ devspec.story` when the fix is wider |
| Learn how a flow works before changing it | `devspec.walkthrough`, then continue the saved stage |
| Review a teammate's pull request | `devspec.peerreview`, then continue the saved stage |
| Correct a known empty-state label | `devspec.quickfix` with `UI` scope |
| Add a customer-export API and authorization | `devspec.story → devspec.refine → devspec.tasks → devspec.implement` |
| Commit finished changes with a clear message | `devspec.commit`, then continue the saved stage |
| Share a change for review by others | `devspec.pullrequest`, then continue the saved stage |
| A requirement is blocked by a data-retention decision | `devspec.clarify`, then resume the saved stage |
| Add a related requirement after planning | `devspec.changerequest → devspec.refine → devspec.tasks → devspec.implement` |
