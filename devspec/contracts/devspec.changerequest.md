# devspec.changerequest

Append one related post-planning requirement without rewriting history, or withdraw a work item the developer drops.

Invocation: `/devspec-changerequest [work-item-id] Add JSON export`, or `/devspec-changerequest [work-item-id] withdraw: <reason>`

<workflow command="devspec.changerequest">
  <purpose>Append one related post-planning requirement without rewriting history, or withdraw a work item the developer drops.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="current-work-item" />
    <protocol ref="revision" />
    <protocol ref="work" />
    <protocol ref="baseline" load-when="the work item has built work" />
    <protocol ref="attachments" load-when="the developer supplies a file or pasted block, or the record has a docs/index.md" />
    <protocol ref="quickfix-record" load-when="the request or the record names a quickfix" />
  </protocols>
  <scope>Use for a requirement related to a work item whose current revision is already planned, or to withdraw any open work item the developer no longer wants. Use devspec.story for independent scope or for a change to a complete work item, and devspec.refine for related scope before planning.</scope>
  <input>An optional work-item ID, and one related missing requirement or `withdraw:` with the reason.</input>
  <rules>
    <rule>Ask one material classification question when it is unclear whether the request is related or a new linked work item. Until the request is classified related, leave the work item's stage unchanged and write nothing to it. Route an independent request to devspec.story as a new linked work item. When the developer cannot answer yet, record the question in decisions.md with status `pending classification` and stop. This is not a blocker: the work item's current stage carries on, and devspec.changerequest re-asks that question first the next time it runs for the same request. No other command asks or resolves a pending classification question. When devspec.clarify sent the request here, these two outcomes restore the saved resume reference as the next action.</rule>
    <rule>Once the request is classified related, first write the next CR-### row in story.md with status `open` and save `next: devspec.changerequest`. A run that finds an open row finishes that change instead of adding another. Append the CR-scoped criteria and never rewrite baseline evidence. Save the move to refinement, then set the row `accepted`; a row still open on an item already at refinement only needs that.</rule>
    <rule>List every requirement gap the change leaves open in story.md's Open Requirement Gaps table, raised by its CR-### ID, and ask none of them; devspec.refine owns those questions.</rule>
    <rule>Increment the scope revision and supersede the earlier records as the revision protocol defines. Before superseding, carry forward what is still open, raised by this CR-### ID and citing where each came from, so nothing is lost when that revision becomes history: into story.md's Open Requirement Gaps, every finding the newest review pass left outstanding or deferred to this work item, every task that is not complete, every open row of implement.md's Defects Found table, every deviation its Attachments Applied table lists as not built, and every open item and record follow-up its brief lists.</rule>
    <rule>No review has accepted the work already built. Add it to the same table as one entry with status `resolved` whose resolution is `built at revision &lt;n&gt;, to be verified`, naming its criteria, its changed paths, its planned checks, `automated` and `manual`, and the decision, rule, and OWASP IDs its brief traced, so devspec.tasks plans their verification. It is not a question for devspec.refine.</rule>
    <rule>Take over a routed quickfix the developer adds to this work item as the quickfix-record protocol directs.</rule>
    <rule>Withdraw a work item only when the developer asks for it in this request, never because it is old, blocked, or hard. A withdrawal gets no CR-### row. Record the reason and the date in decisions.md's Notes first, name every changed path and commit it leaves behind, without reverting any of them, and every quickfix it took over, whose defect no open record now holds, name each later part story.md lists that no work item has opened, and each open item or deferred finding about something other than the dropped work, with the command that would take it up, clean up its samples and prototype as the visual-samples protocol's cleanup rule says, and clear the current-work-item context. A withdrawn work item is never reopened; the same request later opens a new one.</rule>
    <rule>Store attachments under the attachments protocol only after the request is classified related; an independent request takes them to devspec.story unstored.</rule>
  </rules>
  <entry stages="intake refinement tasks implementation review">Related requirement for a planned work item at implementation or review with an active run; route a change to a complete or withdrawn work item to devspec.story, and a request made before planning to devspec.refine. Reject a requirement for blocked work: devspec.clarify settles the blocker and sends new scope here. A withdrawal is accepted at any stage that is not final, blocked or not.</entry>
  <outputs>
    <artifact path="devspec/work-items/&lt;id&gt;/story.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/meta.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/decisions.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/finalize.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/tasks.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/implement.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/review.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/quickfix.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/index.md" />
    <artifact path="devspec/work-items/&lt;id&gt;/docs/&lt;attachment&gt;" />
  </outputs>
  <transitions>
    <transition outcome="related-change-accepted" stage="refinement" run="active" next="devspec.refine" />
    <transition outcome="independent-request" stage="caller" run="active" next="devspec.story" />
    <transition outcome="classification-pending" stage="caller" run="active" next="return-to-caller" />
    <transition outcome="withdrawn" stage="withdrawn" run="complete" next="none" />
  </transitions>
  <closure>Report the CR and the classification that justified it, or the withdrawal with the changes it leaves in the repository.</closure>
</workflow>
