# devspec.refine

Make one draft story buildable through scoped review and material questions.

Invocation: `/devspec.refine [work-item-id]`

<workflow command="devspec.refine">
  <purpose>Make one draft story buildable through scoped review and material questions.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="current-work-item" />
    <protocol ref="revision" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="attachments" />
    <protocol ref="parallel" />
  </protocols>
  <scope>Use to make a draft story, or the requirement a change request added, buildable through scoped analysis and material questions; this is the only route out of intake and out of an accepted change request, because neither devspec.story nor devspec.changerequest reads the code, compatibility, or risk evidence readiness depends on. devspec.tasks returns work here when a requirement gap is open.</scope>
  <input>An optional work-item ID or clear current draft, optionally with one related requirement to add before planning.</input>
  <rules>
    <rule>Read only the draft, the work item's decisions and meta record, the visual-samples setting in foundation preferences.md, the work item's attachments under the attachments protocol, workflow rules, codebase structure to locate the code area, the foundation rules that constrain behavior such as accessibility and compliance rules, the selected code area, and its direct dependencies. Do not read coding standards: they shape how code is written rather than what it does, and devspec.tasks applies them. Do not scan unrelated historical work-item decisions.</rule>
    <rule>Run the ask protocol's discovery across every refinement dimension before advancing: behavior, acceptance criteria, scope boundaries, technical constraints, edge cases, dependencies, compatibility risks, data and integration impact, validation gaps, and the behavior rules in workflow rules and foundation rules, such as accessibility, that apply to the affected areas. Scrutinize every acceptance criterion, including those the source supplied: question it when it is not observable, is ambiguous, conflicts with another criterion, a recorded decision, or an applicable rule, or leaves its bounds or failure behavior unstated. Queue every open entry in story.md's Open Requirement Gaps table, whether devspec.story, devspec.changerequest, or devspec.tasks raised it, add every gap the scoped reading exposes, and re-run discovery after each answer. When the source already carried confirmed acceptance criteria and no entry is open, still run discovery across the code-area dimensions, and close with no questions when none apply. This command owns every requirement question.</rule>
    <rule>Record what the work must do, never how it is designed. For data and integration, record which data and integrations the behavior touches and what consumers must keep working; for validation, make every acceptance criterion observable and testable; record edge cases as criteria, compatibility as who must not break, and only the technical constraints that change behavior or scope. Schemas, migrations, contracts, rollout, edge-case handling, and the validation plan are devspec.tasks's design. Security, compliance, and delivery constraints are devspec.tasks's; raise one only when it materially changes the behavior being refined. Turn each applicable behavior rule into an acceptance criterion that cites the rule ID and is scoped to what this story changes, such as which controls must meet an accessibility rule, or into an open gap when its scope is unclear, so devspec.tasks plans its evidence and a review never judges the work against a rule refinement never applied.</rule>
    <rule>Record every code area, module, interface, and data store the criteria touch in story.md's Affected Areas table with the criteria it serves and its evidence label. devspec.tasks reads only these areas, so an area missing here comes back as a requirement gap.</rule>
    <rule>Under the parallel protocol, a subagent may gather the evidence for each candidate code area of the Affected Areas table. Every question stays with this command.</rule>
    <rule>Close story.md's Open Requirement Gaps table before advancing: set every entry resolved with the criteria or constraint it produced, or skipped with its reason, and write that in the entry's Resolution or skip reason column. devspec.tasks returns the work item here while an entry is neither.</rule>
    <rule>Own the story's visual-samples override in meta.md `visual_samples`. When the project setting is `ask-per-story`, meta.md records `inherit` or lacks the field, and the scoped reading shows the story touches a UI layer, ask once whether this story shows visual samples, offering `on` and `off`: as the first question of the queue, or next when the project value becomes `ask-per-story` during this run. Record it as a decision row, then set meta.md. Ask nothing when the story touches no UI, and record a developer's explicit request to override the project setting for this story as `on` or `off`, or `inherit` to clear it, in meta.md without a question. When samples are on and meta.md `html_samples` is `ask`, the ask protocol's HTML-samples confirmation comes before the story's first visual question.</rule>
    <rule>Do not re-ask intake identity questions. The work-item number, provider reference, and type are settled in story.md and meta.md; correct type in meta.md from better evidence without asking.</rule>
    <rule>Before planning, add a related requirement supplied with this command to story.md as acceptance criteria and open requirement gaps at the current scope revision, then refine it with the rest of the draft. This command owns related scope until devspec.tasks plans the revision; devspec.changerequest owns it after.</rule>
    <rule>Improve behavior, acceptance criteria, scope, technical constraints, edge cases, dependencies, compatibility risks, and blockers in place under story.md's matching sections, and resolve each answered question into the artifact it affects rather than leaving it only in decisions.md.</rule>
    <rule>At a scope revision above 1, limit discovery to the current revision's CR-### criteria, every open entry in the Open Requirement Gaps table whoever raised it, and the areas they touch. Never edit criteria or gaps a planned revision recorded; route a new requirement after planning to changerequest.</rule>
  </rules>
  <entry>Active work item at refinement for the current scope revision, whether routed from intake or a change request, or returned by devspec.tasks with an open requirement gap, or at tasks before planning when the developer adds related scope; reject a planned revision, stale, or unrelated scope, and reject blocked work unless devspec.clarify routed here because the answer to its active blocker is new scope; then record that blocker as answered by this scope in decisions.md, set the run active, and refine the scope.</entry>
  <outputs>
    <artifact path="devspec/work-items/&lt;id&gt;/story.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/meta.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/index.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="ready-for-planning" stage="tasks" run="active" next="devspec.tasks" />
    <transition outcome="material-blocker" stage="refinement" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Do not advance while any applicable material question remains unanswered or explicitly skipped with its reason, and do not treat an empty queue as completeness without re-running discovery. Record the one blocker and resume reference.</closure>
</workflow>
