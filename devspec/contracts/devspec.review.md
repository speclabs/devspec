# devspec.review

Review changed work against readiness, tasks, and validation evidence.

Invocation: `/devspec.review [work-item-id]`

<workflow command="devspec.review">
  <purpose>Review changed work against readiness, tasks, and validation evidence.</purpose>
  <protocols>
    <protocol ref="ask" queue="single-blocker" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="current-work-item" />
    <protocol ref="revision" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="security" />
    <protocol ref="attachments" mode="support" />
    <protocol ref="parallel" />
  </protocols>
  <scope>Use to judge completed implementation against the current scope revision's approved scope and recorded evidence. It runs when the developer keeps a work item open after devspec.implement's built-in review, and reads that built-in pass as an earlier pass of the current revision before writing its own. This command records findings; devspec.implement applies them.</scope>
  <input>An optional work-item ID with a brief, tasks, implementation record, and changed work.</input>
  <rules>
    <rule>Read only the changed-work baseline's changed paths and their direct callers, the current-revision brief, tasks, implementation, and earlier review records, including devspec.implement's built-in pass, the work item's decisions and the visual samples they link, the canonical rules and the foundation and architecture entries those records cite, the repository access records in codebase structure, and the work item's attachments under the attachments protocol. Do not re-review unchanged code or unrelated work items.</rule>
    <rule>Compare changed work to approved scope, task source coverage, the brief's foundation and architecture traces, validation evidence, and every applicable accepted material decision or canonical rule. Verify a decision or rule only against the changed paths and the behavior the current revision's criteria cover; a violation in code outside them, such as an untouched part of the same screen, is a `pre-existing` finding, not a failed verification.</rule>
    <rule>Under the parallel protocol, run the review as independent lenses, one subagent each: scope, task coverage, and decisions; correctness and validation evidence; complexity under the work protocol; and security. Each sees the changed-work baseline and the records it checks against, not the implementing agent's reasoning; verify, merge, and record their findings yourself.</rule>
    <rule>Check work built from an attachment against the confirmed items in implement.md's Attachments Applied table, not against the whole attachment. A listed deviation that was built anyway is a scope finding; an unbuilt deviation is not.</rule>
    <rule>Check UI work built from a decision with a linked visual sample against the difference that decision chose, not against the sample's exact pixels, spacing, or placeholder content. Built work that contradicts the chosen difference is a finding; a visual detail the sample merely illustrates is not.</rule>
    <rule>Verify the work against every protocol this work item loaded, and report a violation as a finding: evidence labels and changed-work baseline from state, revision currency from revision, scope and change discipline from work, access boundaries from repo-access, and the security gate from security.</rule>
    <rule>Check changed source against the shared work protocol for duplicated capabilities, unjustified dependencies, speculative abstractions, and unused configuration. Evaluate the choices against approved requirements, project conventions, and any recorded justification.</rule>
    <rule>Record actionable complexity findings in the existing Findings table with the location, supporting evidence, and a suitable simpler alternative or removal that preserves required behavior and safeguards.</rule>
    <rule>Give every finding a stable ID, a difficulty (low, medium, or high), and a priority (high, medium, or low), as devspec.implement's built-in review does. Give it a Source: the acceptance criterion, decision, canonical rule, `CP-###` principle, task done condition, validation-plan check, OWASP category, or protocol rule it breaks, by ID. Give it one Origin: `implementation` when the changed paths break that Source or a planned check of them has not produced its evidence; `plan-gap` when the brief, its traces, the validation plan, or the tasks lack what the change needs, such as a rule with no planned evidence; `requirement-gap` when no criterion covers the behavior; `pre-existing` when the issue lies outside the changed paths or in work an earlier revision completed; and `advisory` when no Source applies. Only an `implementation` finding names a task, and only a current-revision task; a planned `manual` check the developer has not attested names none. A `plan-gap` finding that leaves a decision or rule verification `not-verified` stays outstanding, because that verification blocks acceptance and the close; its route is plan-correction to devspec.tasks. Record every other finding whose Origin is not `implementation` with Status `deferred` and its route in Required action: devspec.tasks for `plan-gap`, which devspec.implement's close decision offers as Correct the plan while the work item is open, devspec.changerequest for `requirement-gap` and for earlier-revision work, devspec.quickfix or a new story for `pre-existing`, and none for `advisory`. A deferred finding never blocks acceptance or the close. A security finding is never deferred: it keeps its Origin and the security protocol's gate. Re-check each finding the built-in pass left outstanding or dropped. A built-in pass recorded as a self-review gets no weight as independent evidence.</rule>
    <rule>Require rework for demonstrated violations of approved scope or the shared implementation rule. Do not block acceptance solely because a different stylistic implementation is shorter.</rule>
    <rule>Record each decision or rule verification as implemented-as-decided, intentionally-superseded with a recorded replacement, or not-verified. Treat an unrecorded contradiction as rework-required. A not-verified entry blocks acceptance: record it as an outstanding finding with what evidence is missing, with Origin `plan-gap` when the validation plan planned no evidence for it, and Origin `implementation` with no task when the planned evidence is a `manual` check the developer has not attested. Return plan-correction when an outstanding finding is a plan gap; blocked when the missing evidence needs a developer decision or a planned `manual` check the developer has not attested, so devspec.clarify asks the developer for the result and its evidence; and otherwise rework-required. Never attest a manual check yourself.</rule>
    <rule>A judgment this command cannot make from the recorded evidence becomes a finding or one blocker, never an interactive question to the developer; the attachments protocol's storage confirmation is the only question this command asks outside its one blocker.</rule>
    <rule>Write findings only; do not silently edit implementation code. On rework-required, set only the current-revision tasks an `implementation` finding names to `rework` in tasks.md and leave every other task complete; name those task IDs in the Task column of the review's Findings table.</rule>
    <rule>Record exactly one outcome: accepted, rework-required, plan-correction, or blocked; record exactly one next action. On plan-correction, record the plan gaps in decisions.md and set no task to `rework`, so devspec.tasks corrects the plan.</rule>
  </rules>
  <entry>Active work item at review with complete implementation and matching brief and task records for the current scope revision; reject an unknown changed-work baseline.</entry>
  <outputs>
    <artifact path="devspec/work-items/&lt;id&gt;/review.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/tasks.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/meta.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/story.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/index.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="accepted" stage="complete" run="complete" next="none" />
    <transition outcome="rework-required" stage="implementation" run="active" next="devspec.implement" />
    <transition outcome="plan-correction" stage="implementation" run="active" next="devspec.tasks" />
    <transition outcome="blocked" stage="review" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Verify the recorded changed-work baseline. Accepted is terminal, deletes the rejected visual samples under the ask protocol's cleanup rule, and clears current-work-item context; rework returns only affected tasks to implementation, plan-correction returns the plan to devspec.tasks, and blocked work preserves context.</closure>
</workflow>
