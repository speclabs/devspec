# devspec.implement

Implement ready tasks, review and security-check the change once, and close on developer confirmation.

Invocation: `/devspec.implement [work-item-id]`

<workflow command="devspec.implement">
  <purpose>Implement ready tasks, review and security-check the change once, and close on developer confirmation.</purpose>
  <protocols>
    <protocol ref="ask" queue="single-blocker" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="current-work-item" />
    <protocol ref="revision" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="security" />
    <protocol ref="attachments" mode="task" />
    <protocol ref="parallel" />
  </protocols>
  <scope>Use to execute the ordered pending tasks of the current scope revision and finish the work item in one run: an approach pre-pass, the tasks one by one, exactly one built-in review-and-fix round, a security review, and the developer's close decision. This command does not re-plan or widen scope. devspec.review stays available as an explicit review when the developer keeps the work item open for it.</scope>
  <input>An optional work-item ID with a ready current-revision plan and pending or reopened rework task records.</input>
  <rules>
    <rule>Read only the tasks being implemented, the current brief and validation plan, the brief's traces they cite with the coding standards and examples those traces name, the decisions the tasks cite and the visual samples those decisions link, the code area and direct dependencies each task names, the repository access records in codebase structure, and the work item's attachments under the attachments protocol. For the built-in review and security review, also read what devspec.review's read rule names for the changed-work baseline and the OWASP baseline in rules.md. Do not scan unrelated work items, unrelated code areas, or decision records the tasks do not cite.</rule>
    <rule>Confirm every task is in planned scope and ordered before editing code. A blocker never changes a task's status: the task stays in-progress, and when devspec.clarify resumes this command, continue that task first.</rule>
    <rule>Approach pre-pass: before the first edit of a pass, read every pending and rework task once and record in implement.md's Approach Pre-pass the existing code to reuse, edits that overlap across tasks, and any order inside the plan's dependencies that lowers risk. The pre-pass never adds, drops, or merges tasks or breaks a task dependency. When the plan needs any of those, record what must change in decisions.md and end the run before code is edited with the plan-correction outcome, so devspec.tasks corrects the plan. Under the parallel protocol, a subagent may read each task's code area for the pre-pass.</rule>
    <rule>Implement the tasks one by one, in plan order or the pre-pass order, each with its own checkpoint, edits, and focused validation, before starting the next.</rule>
    <rule>Checkpoint before edits and focused validation; stop for a material ambiguity instead of expanding scope.</rule>
    <rule>Implementation choices inside an approved task are made under the work protocol, not asked. A material ambiguity becomes one recorded blocker; never ask a requirement question mid-edit.</rule>
    <rule>Use a mockup, document, or other file the developer supplies for the task being implemented in that same task, under the attachments protocol's task-fit rule: confirm the items to build and the deviations before editing, record that confirmation in decisions.md, build only the confirmed items, and list each deviation in implement.md's Attachments Applied table for devspec.changerequest. A supplied file never widens scope or reopens planning.</rule>
    <rule>Build the difference a linked visual sample illustrates with the project's own components and coding standards; the sample is an illustrative reference, never a pixel-perfect specification, and an acceptance criterion or recorded decision wins over it.</rule>
    <rule>Before editing, apply the relevant foundation trace from the brief: coding standards and their follow examples, owned code areas and boundaries, canonical rules, and applicable OWASP controls.</rule>
    <rule>Record changed areas, applied decision or canonical rule IDs, and validation evidence after each meaningful task.</rule>
    <rule>Express a business or validation decision through named code and tests. Add a developer comment only when its rationale is not evident from the code or test; reference the canonical rule ID, never an old work-item decision as the sole authority.</rule>
    <rule>After every task is complete, record the changed-work baseline as the state protocol defines it and run exactly one built-in review round of it, applying every check devspec.review's rules name without restating them here. Write it as a new pass in review.md with `Reviewed by: devspec.implement (built-in)`, and give each finding a stable ID, a difficulty (low, medium, or high), and a priority (high, medium, or low). Under the parallel protocol, run the round as the same independent lenses devspec.review names, one subagent each: scope, task coverage, and decisions; correctness and validation evidence; complexity under the work protocol; and security. Each sees the changed-work baseline, not the implementing agent's reasoning; verify, merge, and grade their findings yourself, and record a lens finding you drop with the reason instead of deleting it. When the lenses did not run as separate subagents, the round is a self-review: record `Reviewed by: devspec.implement (built-in, self-review)`. There is no second review round in the same run.</rule>
    <rule>Fix a review or security finding inside the round only when its difficulty is low, the fix stays inside an approved task's scope and the baseline's changed paths, and it needs no new requirement, dependency, or decision; then re-run that task's recorded validation and have the fix's own diff checked once against the finding, by the lens that raised it or by yourself when the round was a self-review; this check of a fix is not a second review round. Mark the finding fixed only when that check passes, and a security finding only when a regression test that fails without the fix also passes with it. Every other finding stays outstanding with its suggested action. After the last fix, update the baseline's comparison and changed paths before the close decision.</rule>
    <rule>Then run the security review, using the security lens's verified findings when the round ran as lenses: check the changed work against every OWASP category in the rules.md baseline that it touches, record a touched category the brief's trace lacks as a finding, apply the security protocol's gate, record each result in review.md's Security Verification table, and fix quick findings under the same rule. Record a suspected false positive or not-applicable finding as `proposed-false-positive` or `proposed-not-applicable` with Reviewer confirmation left empty, and ask its developer confirmation as the security protocol directs. This command never records the reviewer confirmation of a proposed exception; the security protocol keeps that with devspec.review.</rule>
    <rule>Close decision: ask the developer one interactive question, which the ask protocol places outside the single-blocker limit. Before asking, show the tasks completed with their validation, the quick fixes applied, the security result, whether the review was a self-review, and every outstanding observation with its ID, location, difficulty, priority, and suggested action, plus what each choice does. Offer, with one recommended and justified: Close story, which records the outstanding observations as skipped and completes the work item; Keep open for devspec.review, which hands the recorded built-in review to an explicit devspec.review; and Rework outstanding now, which sets the tasks the outstanding observations name to `rework` and ends this run, so the next devspec.implement invocation starts a new pass. Recommend Keep open for devspec.review after a self-review. A Custom Answer must resolve to one of the three choices, such as reworking only some named tasks as Rework outstanding now; otherwise ask again. Record the question and answer in decisions.md and the choice as the pass's Outcome in review.md: `closed`, `kept-open-for-review`, or `rework-now`. Closing changes devspec records only, never a provider work item.</rule>
    <rule>Do not offer Close story while any security finding is outstanding, any Security Verification row is `unresolved` or proposed without the reviewer confirmation, the security protocol's gate is unresolved, any decision or rule verification is `not-verified`, or a scope violation is outstanding; a security finding is never recorded as skipped. Show why, and offer only Keep open for devspec.review and Rework outstanding now. Rework outstanding now is offered only when an outstanding observation names a task. When those limits leave a single choice, do not ask: show why, record the reason in decisions.md, and take Keep open for devspec.review.</rule>
  </rules>
  <entry>Active work item at implementation with a current-revision ready brief and ordered pending, in-progress, or rework tasks, or with every task complete and the current pass's built-in review, security review, or close decision not yet recorded, which resumes at the first unrecorded step whether this command is invoked directly or resumed by devspec.clarify; reject stale plans or changed scope.</entry>
  <outputs>
    <artifact path="devspec/work-items/&lt;id&gt;/implement.md" />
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
    <transition outcome="closed" stage="complete" run="complete" next="none" />
    <transition outcome="kept-open-for-review" stage="review" run="active" next="devspec.review" />
    <transition outcome="rework-now" stage="implementation" run="active" next="devspec.implement" />
    <transition outcome="plan-correction" stage="implementation" run="active" next="devspec.tasks" />
    <transition outcome="material-blocker" stage="implementation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Record the changed-work baseline, mark a task complete only after its recorded validation passes, and record the developer's close decision. Closed, kept-open, and rework stamp `implemented_revision`; a plan correction and a blocker do not. Closed also stamps `reviewed_revision`, deletes the rejected visual samples under the ask protocol's cleanup rule, and clears current-work-item context; every other outcome preserves it.</closure>
</workflow>
