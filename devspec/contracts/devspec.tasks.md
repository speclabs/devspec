# devspec.tasks

Produce the readiness brief, validation plan, and ordered, independently verifiable implementation tasks.

Invocation: `/devspec.tasks [work-item-id]`

<workflow command="devspec.tasks">
  <purpose>Produce the readiness brief, validation plan, and ordered, independently verifiable implementation tasks.</purpose>
  <protocols>
    <protocol ref="ask" />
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
  <scope>Use to decide whether the current scope revision is buildable, record its brief and validation plan, and turn them into an ordered, independently verifiable task list. This command plans only: devspec.refine owns requirements and devspec.implement changes code.</scope>
  <input>An optional work-item ID with a refined current draft, or a planned work item whose plan the developer corrects before any task has started.</input>
  <rules>
    <rule>Read only the current-revision story and decisions, the work item's attachments under the attachments protocol, the visual samples its decisions link, the code areas story.md's Affected Areas table records and their direct interfaces, the current pass of finalize.md and tasks.md when correcting them, and the direct sources of the foundation traces in coding standards, codebase structure, rules, workflow rules, constitution, and the architecture queue or overview. Do not scan unrelated work items, code areas the Affected Areas table does not record, or earlier revisions; devspec.changerequest carries what an earlier revision left open into story.md. When correcting a story that predates the Affected Areas table, read the areas the current brief names instead.</rule>
    <rule>devspec.refine owns every requirement question; ask none. At the tasks stage, check story.md's Open Requirement Gaps table before any other reading, and return the work item to devspec.refine when an entry is neither resolved nor explicitly skipped with its reason, or when the readiness check exposes a requirement gap: a missing behavior, criterion, edge case, compatibility requirement, or behavior-changing constraint, or an area the brief needs that the Affected Areas table does not record. Append each exposed gap to that table as raised by devspec.tasks before returning. This is a routing outcome, not a blocker: write no brief or tasks, leave `planned_revision` unchanged, and record the open gap IDs in meta.md `last`.</rule>
    <rule>Check only material readiness gaps, judging buildability and verifiability rather than re-deriving requirements. Build on what devspec.refine recorded and own the design and the proof: for data and integration, the schemas, migrations, contracts, and rollout order; for validation, the plan and evidence for each acceptance criterion; handling for the edge cases story.md records, and only those; the rollout and compatibility plan for the compatibility story.md requires; and foundation trace entries for the recorded technical constraints. A missing refine-owned item is a requirement gap for devspec.refine, never a design decision this command makes silently. Security, compliance, and delivery constraints are this command's own, and the security protocol's gate applies here rather than in refinement.</rule>
    <rule>Run the ask protocol's discovery only across this command's own topics: security, compliance, accessibility, and delivery constraints, including every rules.md rule the change touches that a review will verify, the buildability of the recorded scope, and the developer confirmation the security protocol requires for each suspected false-positive or not-applicable finding, which leaves that exception proposed for devspec.review. Ask them one at a time, resolve each answer into finalize.md or decisions.md, and record a material blocker for devspec.clarify only when the developer cannot answer yet.</rule>
    <rule>Mark the brief ready only when no remaining gap can materially change implementation or validation. Record every gap judged immaterial in the brief's Assumptions and Open Items section with its basis, impact if wrong, and status, rather than discarding it. Reference a gap devspec.refine skipped by its Open Requirement Gaps ID instead of restating or re-judging it; when that skipped gap turns out to change buildability, append a new entry that cites it, raised by devspec.tasks, and return the work item to devspec.refine.</rule>
    <rule>Classify every accepted material decision as work-item-local or reusable. Promote a reusable business or validation decision to devspec/foundation/workflow-rules.md with a stable rule ID and source decision link; promote a reusable engineering constraint to devspec/foundation/rules.md. Record the resulting canonical rule link in decisions.md.</rule>
    <rule>Record one compact foundation trace for the relevant coding conventions, owned areas and boundaries, canonical rules, applicable active `CP-###` principles, and the OWASP categories the change touches. Give every canonical rule, decision, and `CP-###` principle in that trace the planned evidence that will prove it, scoped to the paths the change touches, and the validation-plan step that produces it. Do not mark the brief ready while a traced rule, principle, or accepted decision has no planned evidence: a review records it `not-verified`, which blocks the close. Record a separate architecture and diagram trace for relevant overview entries, completed diagrams, or queued candidates, including implementation and validation impact; no diagram is required.</rule>
    <rule>Under the parallel protocol, subagents may gather the foundation trace, the architecture and diagram trace, and each affected area's direct interfaces at the same time. Every question and every planning decision stays with this command.</rule>
    <rule>Write a concise implementation brief and validation plan in finalize.md, not implementation code. Write it under its template sections so a developer can review the plan section by section, recording a section as not applicable with its reason rather than omitting it, and name the concrete components, interfaces, contracts, schemas, and migrations the work will touch instead of describing them in general terms. Mark each validation-plan check `automated` or `manual`. Prefer an automated check the project can run, such as a test, linter, or audit tool; plan a `manual` check only when no automated check can prove it, name who performs it and what result counts as a pass, and plan it as the developer's attestation, because devspec.implement asks the developer to attest it and never attests it itself.</rule>
    <rule>Treat a visual sample a decision links as an illustrative reference for the decided difference, never a pixel-perfect specification: cite it in the brief and in the task it shapes by its `docs/visual-samples/` path, and plan the project's own components rather than the sample's markup.</rule>
    <rule>Then write the task list in tasks.md from the ready brief. Each task names scope, dependency, source justification, applicable decision or canonical rule IDs, validation, and done condition. Cite the brief's foundation and architecture traces for coding standards, codebase boundaries, diagrams, and OWASP controls instead of duplicating them per task. Order dependencies before dependents and split only work too broad to validate safely. Sequencing, splitting, and validation choices are this command's own judgment, recorded as source justification rather than asked.</rule>
    <rule>At a scope revision above 1, plan only the delta: the current revision's CR-### criteria, the gaps refine resolved for them, and the items devspec.changerequest carried forward. Work completed at an earlier revision stays valid and is not planned again unless a current criterion changes it; name each such dependency in the brief.</rule>
    <rule>Accept a correction request at the implementation stage only while `implemented_revision` is behind `scope_revision` and no task is in-progress or complete, or when devspec.implement ended its run with the plan-correction outcome, from its pre-pass or its close decision, or devspec.review recorded it; a correction from a close decision or a review closes the plan gaps its findings name, adding pending tasks, validation-plan checks, and trace entries for the current revision's scope only; on a rework pass that correction may change only the pending and rework tasks and leaves every complete task unchanged. Add a new pass to the current revision of finalize.md and tasks.md as the revision protocol lays it out, record what changed and why in decisions.md, and keep the work item at implementation with `next: devspec.implement`. This is a correction, not a change request: reject a new or widened requirement, including a requirement gap the correction exposes, and route it to devspec.changerequest, which increments the revision instead. A correction may repeat while these conditions hold. When a correction records a material blocker, take the correction-blocker transition: the work item stays at implementation with devspec.tasks saved as its resume reference, and the resumed run continues the same correction pass.</rule>
    <rule>For a work item upgraded from devspec 0.3.x whose current revision already has a ready brief written by the former devspec.finalize, keep that brief and write only the task list from it.</rule>
  </rules>
  <entry>Active work item at tasks with a current-revision story, or at implementation when the developer asks to correct the current-revision plan before any task has started or devspec.implement or devspec.review requested a plan correction; return a story whose Open Requirement Gaps table is not closed to devspec.refine, and reject stale plans, blocked work, and a correction once any task for the current revision is in-progress or complete unless devspec.implement or devspec.review requested it.</entry>
  <outputs>
    <artifact path="devspec/work-items/&lt;id&gt;/finalize.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/tasks.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/story.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/meta.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/index.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/foundation/workflow-rules.md" />
    <artifact path="devspec/foundation/rules.md" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="planned" stage="implementation" run="active" next="devspec.implement" />
    <transition outcome="requirement-gaps-open" stage="refinement" run="active" next="devspec.refine" />
    <transition outcome="material-blocker" stage="tasks" run="blocked" next="devspec.clarify" />
    <transition outcome="correction-blocker" stage="implementation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Stamp the brief and the task list with the current scope revision, each in its own revision and pass section as the revision protocol lays them out, and set `planned_revision`. Each task has source justification, validation, done condition, and a controlled initial status.</closure>
</workflow>
