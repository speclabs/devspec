# devspec.clarify

Resolve one active blocker and resume its originating stage.

Invocation: `/devspec.clarify [work-item-id]`, or name a blocked quickfix or foundation command: `/devspec.clarify QF-7`, `/devspec.clarify devspec.rules`

<workflow command="devspec.clarify">
  <purpose>Resolve one active blocker and resume its originating stage.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="current-work-item" />
    <protocol ref="revision" />
    <protocol ref="work" />
    <protocol ref="attachments" />
  </protocols>
  <scope>Use only to resolve one recorded material blocker and resume the command that recorded it. This command never advances a stage, changes scope, or answers a question its originating command has not recorded, apart from the attachments protocol's storage confirmation. It records the answer; the resumed command applies it to the affected artifact.</scope>
  <input>An optional work-item ID, QF ID, or foundation command name naming the blocked record.</input>
  <rules>
    <rule>Resolve the one question the originating command recorded as its active material blocker, never another queued question and never a question the originating command did not record, and append its answer to the originating command's decision record as the ask protocol maps it for a work item, foundation, or quickfix. When the originating command keeps a wider queue, leave the remaining questions to that command's own re-discovery on resume. For a work item, append the origin command, question, resolution, evidence, and exact resume command to clarify.md. A file supplied with the answer is stored under the attachments protocol in the blocked record's folder, and that confirmation is recorded in the same decision record.</rule>
    <rule>Find the blocked record before anything else. A work-item ID, QF ID, or foundation command name selects that record. With none, list every blocked record: work-item meta.md, quickfix.md front matter, and foundation decisions.md Run State rows with `run: blocked`. Resolve the record when exactly one is blocked; otherwise ask the developer to pick one, a selection that is outside the material-question queue. This lookup replaces the current-work-item protocol's selection; that protocol only preserves the local context when the selected record is a work item.</rule>
    <rule>Accept no scope change: route it to devspec.refine before planning and devspec.changerequest after, which accept the blocked work item and close its blocker with that scope.</rule>
    <rule>Return to the saved stage and next action after resolution.</rule>
  </rules>
  <entry>Exactly one active material blocker in a foundation, work-item, or quickfix decision record with a saved originating command; reject unblocked or ambiguous records.</entry>
  <outputs>
    <artifact path="devspec/foundation/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/clarify.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/quickfix.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/meta.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/story.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/index.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/index.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/&lt;attachment&gt;" />
  </outputs>
  <transitions>
    <transition outcome="decision-resolved" stage="origin" run="active" next="resume-origin" />
  </transitions>
  <closure>Append the resolution, restore the exact saved stage and next command, and do not change scope while resolving a blocker.</closure>
</workflow>
