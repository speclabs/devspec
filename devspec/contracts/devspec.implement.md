# devspec.implement

Implement ready tasks one by one with focused validation and hand the changed work to devspec.review.

Invocation: `/devspec-implement [work-item-id]`, or `/devspec-implement Rename add_customer to register_customer`

<workflow command="devspec.implement">
  <purpose>Implement ready tasks one by one with focused validation and hand the changed work to devspec.review.</purpose>
  <protocols>
    <protocol ref="ask" queue="single-blocker" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="current-work-item" />
    <protocol ref="revision" />
    <protocol ref="work" />
    <protocol ref="change" />
    <protocol ref="baseline" />
    <protocol ref="repo-access" />
    <protocol ref="security" />
    <protocol ref="attachments" mode="task" load-when="the developer supplies a file or pasted block, or the record has a docs/index.md" />
    <protocol ref="parallel" load-when="the host can run subagents and a step here may use them" />
  </protocols>
  <scope>Use to execute the ordered pending and rework tasks of the current scope revision: an approach pre-pass, the tasks one by one with focused validation, then a handover to devspec.review. This command does not re-plan, widen scope, review its own work, or close the work item.</scope>
  <input>An optional work-item ID with a ready current-revision plan and pending or reopened rework task records, or a name or place to correct in what this work item built.</input>
  <rules>
    <rule>Read only the tasks being implemented, the current brief and validation plan, the brief's traces they cite with the coding standards and examples those traces name, the decisions the tasks cite and the visual samples those decisions link, the code area and direct dependencies each task names, the repository access records in codebase structure, and the work item's attachments under the attachments protocol. Do not scan unrelated work items, unrelated code areas, or decision records the tasks do not cite.</rule>
    <rule>Before the work item's first edit in a repository, make the change protocol's branch suggestion when it is due and planning in this session has not made it, and record its base revision and every path already changed and uncommitted there in the pass's Changed-work baseline line. A later pass or scope revision copies that base and never takes a newer one.</rule>
    <rule>Confirm every task is in planned scope and ordered before editing code. A blocker never changes a task's status: the task stays in-progress, and when devspec.clarify resumes this command, continue that task first.</rule>
    <rule>Approach pre-pass: before the first edit of a pass, read every pending and rework task once and record in implement.md's Approach Pre-pass the existing code to reuse, edits that overlap across tasks, and any order inside the plan's dependencies that lowers risk. Also list, once, every row the review will verify: each canonical rule, `CP-###` principle, and decision the brief's traces and the tasks cite, with the validation-plan check that proves it. A row with no planned check, a check no agent step or developer attestation can produce, or a check no task's validation includes, is a plan gap. The pre-pass never adds, drops, or merges tasks or breaks a task dependency. When the plan needs any of those, or a plan gap is listed, end the run before code is edited as the next rule says. Under the parallel protocol, a subagent may read each task's code area for the pre-pass.</rule>
    <rule>A plan gap goes to devspec.tasks, never to the developer as a blocker and never into a task you add yourself. When one shows only after editing began, finish the current task when it does not depend on the gap, and otherwise leave it in-progress. Then record what must change in decisions.md and end the run with the plan-correction outcome; the corrected plan continues the same pass.</rule>
    <rule>Build the files and names of the brief's approved Change Outline. When a task turns out to need another file or another name others can see, choose it by the change protocol's outline rule and keep the reason for the handover.</rule>
    <rule>Implement the tasks one by one, in plan order or the pre-pass order, each with its own checkpoint, edits, and focused validation, before starting the next.</rule>
    <rule>For each check the plan marks `Fails first: yes`, follow the change protocol's proof rule: run it before the task's change, see it fail for the reason the task addresses, and record that result in the Tasks table's Before the change column. A check that already passes proves nothing yet: when it tests the wrong thing, correct it inside the task's scope, and when the behavior already exists, record that as the material blocker instead of making a change nobody needs.</rule>
    <rule>When the proof rule's three fixes have failed, add the failure to Defects Found with what was tried and no proven cause, and name devspec.investigate in the blocker as the way to find it.</rule>
    <rule>Implementation choices inside an approved task are made under the change protocol, not asked. A material ambiguity becomes one recorded blocker; never ask a requirement question mid-edit.</rule>
    <rule>Use a mockup, document, or other file the developer supplies for the task being implemented in that same task, under the attachments protocol's task-fit rule: confirm the items to build and the deviations before editing, record that confirmation in decisions.md, build only the confirmed items, and list each deviation in implement.md's Attachments Applied table for devspec.changerequest. A supplied file never widens scope or reopens planning.</rule>
    <rule>Build the difference a linked visual sample illustrates with the project's own components and coding standards; the sample is an illustrative reference, never a pixel-perfect specification, and an acceptance criterion or recorded decision wins over it.</rule>
    <rule>Before editing, apply the relevant foundation trace from the brief: coding standards and their follow examples, the UI standards when a screen changes, owned code areas and boundaries, canonical rules, and applicable OWASP controls.</rule>
    <rule>Record changed areas, applied decision or canonical rule IDs, and validation evidence after each meaningful task.</rule>
    <rule>Before the handover, resolve every open row of implement.md's Defects Found table. devspec.investigate records there a defect it proved in this work, and you add one when something this work item built, at this or an earlier revision, does not meet its criteria or makes a project check fail. Fix it in the task it names, setting that task to `rework` first when it is complete, remove any temporary change the row lists, and set the row fixed. A defect whose row names no proven cause is the material blocker until the evidence it asks for is there.</rule>
    <rule>Express a business or validation decision through named code and tests. Add a developer comment only when its rationale is not evident from the code or test; reference the canonical rule ID, never an old work-item decision as the sole authority.</rule>
    <rule>Handover: after every task is complete, run the change protocol's final check and record it in implement.md's Handover; what this work broke goes into Defects Found and is fixed first. Then write the change outline as built, taken from version control, marking what an earlier revision built with that revision instead of as a difference, complete the changed-work baseline, set the pass Status to complete, and list in Handover the planned `manual` checks devspec.review will ask the developer to attest. Do not review the changed work, run the security review, ask for a manual-check attestation, or close the work item: devspec.review is the independent gate and the only command that completes a work item. Recommend running devspec.review in a fresh session or context, so the review reads the recorded evidence and changed work rather than this run's reasoning.</rule>
    <rule>Rename or move: when the developer asks for another name or place for something this work item built or plans, and no behavior changes, do it here instead of through a change request, until the review accepts the work. Add it to Defects Found as an open row with the old and the new name; after the handover, first set the stage to implementation and start a new pass. Resolve the row like any other, proven as a change that keeps behavior the same, leave the approved outline as it is, name the request as the reason in the outline as built, and hand over again. A name a criterion states, or one that existed before this work, goes to devspec.changerequest. Run a saved next action other than devspec.implement or devspec.review first.</rule>
    <rule>Rework: when devspec.review set tasks to `rework`, start a new pass, read the newest review pass's findings that name those tasks, and implement only the pending and rework tasks against them. A finding's proposed fix is a suggestion: apply it, or a smaller safe change that satisfies the finding's Source, inside the task's scope. Never change a finding's Status or a review record; devspec.review re-checks each finding in its next pass.</rule>
  </rules>
  <entry stages="implementation review">Active work item at review when the developer asks to rename or move something it built, or at implementation with a current-revision ready brief and ordered pending, in-progress, or rework tasks, or with every task complete and either the current pass's handover not yet recorded or the stage not yet moved to review, which resumes at the first unrecorded step whether this command is invoked directly or resumed by devspec.clarify; reject stale plans or changed scope.</entry>
  <outputs>
    <artifact path="devspec/work-items/&lt;id&gt;/implement.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/tasks.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/meta.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/story.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/index.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="implemented" stage="review" run="active" next="devspec.review" />
    <transition outcome="plan-correction" stage="implementation" run="active" next="devspec.tasks" />
    <transition outcome="material-blocker" stage="implementation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Mark a task complete as the state protocol defines. The implemented outcome stamps `implemented_revision`; a plan correction and a blocker do not. On that outcome, report the change outline as built in the change protocol's layout, with each difference from the approved one first, and say that another name or place can still be asked for. This command never completes a work item and always preserves current-work-item context.</closure>
</workflow>
