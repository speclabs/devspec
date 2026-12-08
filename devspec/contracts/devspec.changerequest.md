# devspec.changerequest

Append one related post-planning requirement without rewriting history.

Invocation: `/devspec.changerequest [work-item-id] Add JSON export`

<workflow command="devspec.changerequest">
  <purpose>Append one related post-planning requirement without rewriting history.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="current-work-item" />
    <protocol ref="revision" />
    <protocol ref="work" />
    <protocol ref="attachments" />
  </protocols>
  <scope>Use only for a requirement related to a work item whose current revision is already planned. Use devspec.story for independent scope or for a change to a complete work item, and devspec.refine for related scope before planning.</scope>
  <input>An optional work-item ID and one related missing requirement.</input>
  <rules>
    <rule>Append the next CR-### entry and CR-scoped criteria; never rewrite baseline evidence.</rule>
    <rule>List every requirement gap the change leaves open in story.md's Open Requirement Gaps table, raised by its CR-### ID, and ask none of them; devspec.refine owns those questions.</rule>
    <rule>Increment the scope revision and supersede the earlier records as the revision protocol defines. Before superseding, carry forward into story.md's Open Requirement Gaps, raised by this CR-### ID and citing where each came from, every finding the superseded revision's newest review pass left outstanding, every task it left pending or in rework, and every deviation implement.md's Attachments Applied table lists as not built, so nothing open is lost when that revision becomes history.</rule>
    <rule>Ask one material classification question when it is unclear whether the request is related or a new linked work item. Until the request is classified related, leave the work item's stage and next action unchanged: route an independent request to devspec.story as a linked work item by reporting devspec.story with the request as the one next action, writing nothing to this work item, and when the developer cannot answer yet, record the question in decisions.md with status `pending classification` and stop without changing stage, run, or next action. This is not a blocker: the work item's current stage carries on, and devspec.changerequest re-asks that question first the next time it runs for the same request. No other command asks or resolves a pending classification question.</rule>
    <rule>Store attachments under the attachments protocol only after the request is classified related; an independent request takes them to devspec.story unstored.</rule>
  </rules>
  <entry>Related requirement for a planned work item that is not complete, with an active current scope revision; route an independent request, or a change to a complete work item, to devspec.story as a new linked work item, route a request made before planning to devspec.refine, and reject blocked work unless devspec.clarify routed here because the answer to its active blocker is new scope; then record that blocker as answered by this change request in decisions.md and set the run active.</entry>
  <outputs>
    <artifact path="devspec/work-items/&lt;id&gt;/story.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/meta.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/finalize.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/tasks.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/implement.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/review.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/index.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/&lt;attachment&gt;" />
  </outputs>
  <transitions>
    <transition outcome="related-change-accepted" stage="refinement" run="active" next="devspec.refine" />  </transitions>
  <closure>Append the CR and record the classification that justified it.</closure>
</workflow>
