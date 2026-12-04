# devspec.implement

Implement pending ready tasks with focused checkpoints and validation.

Invocation: `/devspec.implement [work-item-id]`

<workflow command="devspec.implement">
  <purpose>Implement pending ready tasks with focused checkpoints and validation.</purpose>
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
  </protocols>
  <scope>Use to execute the ordered pending tasks of the current scope revision. This command does not re-plan, widen scope, or review its own output.</scope>
  <input>An optional work-item ID with a ready current-revision plan and pending or reopened rework task records.</input>
  <rules>
    <rule>Read only the tasks being implemented, the current brief and validation plan, the brief's traces they cite with the coding standards and examples those traces name, the decisions the tasks cite and the visual samples those decisions link, the code area and direct dependencies each task names, the repository access records in codebase structure, and the work item's attachments under the attachments protocol. Do not scan unrelated work items, unrelated code areas, or decision records the tasks do not cite.</rule>
    <rule>Confirm every task is in planned scope and ordered before editing code. A blocker never changes a task's status: the task stays in-progress, and when devspec.clarify resumes this command, continue that task first.</rule>
    <rule>Checkpoint before edits and focused validation; stop for a material ambiguity instead of expanding scope.</rule>
    <rule>Implementation choices inside an approved task are made under the work protocol, not asked. A material ambiguity becomes one recorded blocker; never ask a requirement question mid-edit.</rule>
    <rule>Use a mockup, document, or other file the developer supplies for the task being implemented in that same task, under the attachments protocol's task-fit rule: confirm the items to build and the deviations before editing, record that confirmation in decisions.md, build only the confirmed items, and list each deviation in implement.md's Attachments Applied table for devspec.changerequest. A supplied file never widens scope or reopens planning.</rule>
    <rule>Build the difference a linked visual sample illustrates with the project's own components and coding standards; the sample is an illustrative reference, never a pixel-perfect specification, and an acceptance criterion or recorded decision wins over it.</rule>
    <rule>Before editing, apply the relevant foundation trace from the brief: coding standards and their follow examples, owned code areas and boundaries, canonical rules, and applicable OWASP controls.</rule>
    <rule>Record changed areas, applied decision or canonical rule IDs, and validation evidence after each meaningful task.</rule>
    <rule>Express a business or validation decision through named code and tests. Add a developer comment only when its rationale is not evident from the code or test; reference the canonical rule ID, never an old work-item decision as the sole authority.</rule>
  </rules>
  <entry>Active work item at implementation with a current-revision ready brief and ordered pending, in-progress, or rework tasks; reject stale plans or changed scope.</entry>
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
    <transition outcome="implementation-complete" stage="review" run="active" next="devspec.review" />
    <transition outcome="material-blocker" stage="implementation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Record the changed-work baseline and mark a task complete only after its recorded validation passes.</closure>
</workflow>
