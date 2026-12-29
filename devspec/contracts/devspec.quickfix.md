# devspec.quickfix

Implement and validate one localized, low-risk enhancement or bug fix.

Invocation: `/devspec-quickfix Fix Orders empty-state text`

<workflow command="devspec.quickfix">
  <purpose>Implement and validate one localized, low-risk enhancement or bug fix.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="change" />
    <protocol ref="repo-access" />
    <protocol ref="attachments" load-when="the developer supplies a file or pasted block, or the record has a docs/index.md" />
    <protocol ref="quickfix-record" />
  </protocols>
  <scope>Use only for one localized, low-risk change that needs no work item. Anything outside that boundary goes to devspec.story.</scope>
  <input>One localized bug fix or small enhancement, or the ID of an existing quickfix record to continue.</input>
  <rules>
    <rule>Select one primary scope: UI, internal API, function/job, library, configuration, tests, or a user-defined bounded scope. Record it in the record's Scope field and the front-matter `type` as `bug` or `enhancement`. A user-defined scope is allowed only when it is documented as localized and low risk; otherwise route it to story before editing code.</rule>
    <rule>Create a QF record, implement, and run focused validation in the same command. When the change protocol's branch suggestion is due, make it beside the number question, or for an existing record in a message before the first edit. List each file in Changed areas before editing it, with each name others can see that it adds or renames, chosen by the change protocol's outline rule, and checkpoint each step in `last`.</rule>
    <rule>Continue an existing record as the quickfix-record protocol directs, from investigated, triaged, implemented, or validated. Never re-triage code already implemented.</rule>
    <rule>For a record at `last: investigated`, start from its Cause section: confirm that the recorded reproduction still fails, then fix the proven cause instead of searching for it again. Keep `last: investigated` until the fix is implemented. When the check it describes rests on an expectation the section labels inferred, ask the developer to confirm that expectation before editing. When the reproduction no longer fails, stop before editing and record that as the material blocker. When it still fails but the cause does not hold, mark that cause ruled out with the evidence and send the record back to devspec.investigate. A record whose `next` is devspec.investigate is still being investigated: report that instead.</rule>
    <rule>Before editing, read and follow the entries that apply to the changed area in coding-standards.md, rules.md, and workflow-rules.md, and in ui-standards.md when a screen changes, where those records exist. Update a project document the change makes wrong.</rule>
    <rule>Prove the change as the change protocol's proof rule defines, and record both results in the record's Proof line. When the record has a Cause section, the check it describes is the one to write and see fail first. When its three fixes have failed, record them in Causes Considered, set `last: triaged`, and take the cause-disproved transition for a bug; route an enhancement to devspec.story as unresolved risk. Before completing, run that protocol's final check and record it in Validation.</rule>
    <rule>Name and number a new record as the quickfix-record protocol directs. Its number question runs before the folder exists; this is this command's only exemption from the ask and run protocol checkpoint locations.</rule>
    <rule>Route a request outside the quickfix-record protocol's boundary before editing code. When only the work itself shows that it is outside, follow that protocol's outgrown rule before routing. When the developer drops the quickfix, follow its withdraw rule.</rule>
  </rules>
  <entry stages="triage">One documented localized low-risk request at triage with one primary scope, or an existing quickfix record at triage with `run: active` continued by its ID or resumed by devspec.clarify, or a request to drop a record at any stage that is not final, blocked or not; route any request outside that boundary to devspec.story.</entry>
  <outputs>
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/quickfix.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/index.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="complete" stage="complete" run="complete" next="none" />
    <transition outcome="material-blocker" stage="triage" run="blocked" next="devspec.clarify" />
    <transition outcome="cause-disproved" stage="triage" run="active" next="devspec.investigate" />
    <transition outcome="routed" stage="routed" run="active" next="devspec.story" />
    <transition outcome="withdrawn" stage="withdrawn" run="complete" next="none" />
  </transitions>
  <closure>Record the selected route, validation evidence, and terminal next action. Report the files and names Changed areas lists in the change protocol's outline layout. Complete and withdrawn delete the rejected visual samples under the visual-samples protocol's cleanup rule. Direct implementation is allowed only for the declared low-risk scope.</closure>
</workflow>
