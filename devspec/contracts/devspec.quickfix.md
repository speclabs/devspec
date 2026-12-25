# devspec.quickfix

Implement and validate one localized, low-risk enhancement or bug fix.

Invocation: `/devspec.quickfix Fix Orders empty-state text`

<workflow command="devspec.quickfix">
  <purpose>Implement and validate one localized, low-risk enhancement or bug fix.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="attachments" />
    <protocol ref="quickfix-record" />
  </protocols>
  <scope>Use only for one localized, low-risk change that needs no work item. Route anything outside that boundary to devspec.story before editing code.</scope>
  <input>One localized bug fix or small enhancement, or the ID of an existing quickfix record to continue.</input>
  <rules>
    <rule>Select one primary scope: UI, internal API, function/job, library, configuration, tests, or a user-defined bounded scope. Record it in the record's Scope field and the front-matter `type` as `bug` or `enhancement`.</rule>
    <rule>A user-defined scope is allowed only when it is documented as localized and low risk; otherwise route it to story before editing code.</rule>
    <rule>Create a QF record, implement, and run focused validation in the same command. Keep `stage: triage` until the record ends complete or routed, and checkpoint each step in `last` as triaged, implemented, or validated.</rule>
    <rule>Continue an existing record as the quickfix-record protocol directs, from investigated, triaged, implemented, or validated. Never re-triage code already implemented.</rule>
    <rule>For a record at `last: investigated`, start from its Cause section: confirm that the recorded reproduction still fails, then fix the proven cause instead of searching for it again. Keep `last: investigated` until the fix is implemented, so an interrupted run confirms the reproduction again. When the check it describes rests on an expectation the section labels inferred, ask the developer to confirm that expectation before editing. When the reproduction no longer fails or the cause does not hold, stop before editing and record that as the material blocker. A record whose `next` is devspec.investigate is still being investigated: report that next action instead.</rule>
    <rule>Prove the change as the work protocol's proof rule defines, and record both results in the record's Proof line. When the record has a Cause section, the check it describes is the one to write and see fail first.</rule>
    <rule>Name and number a new record as the quickfix-record protocol directs. Its number question runs before the folder exists; this is this command's only exemption from the ask and run protocol checkpoint locations, and it ends the moment the folder exists.</rule>
    <rule>Route a request outside the quickfix-record protocol's boundary without editing code, and hand its record over as that protocol directs.</rule>
  </rules>
  <entry>One documented localized low-risk request at triage with one primary scope, or an existing quickfix record at triage with `run: active` continued by its ID or resumed by devspec.clarify; route any request outside that boundary to devspec.story without editing code.</entry>
  <outputs>
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/quickfix.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/index.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="complete" stage="complete" run="complete" next="none" />
    <transition outcome="material-blocker" stage="triage" run="blocked" next="devspec.clarify" />
    <transition outcome="routed" stage="routed" run="active" next="devspec.story" />
  </transitions>
  <closure>Record the selected route, validation evidence, and terminal next action. Complete deletes the rejected visual samples under the ask protocol's cleanup rule. Direct implementation is allowed only for the declared low-risk scope.</closure>
</workflow>
