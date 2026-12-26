# devspec.investigate

Reproduce one defect, prove its cause with evidence, and hand it to the command that fixes it.

Invocation: `/devspec.investigate Orders export fails for managers`

<workflow command="devspec.investigate">
  <purpose>Reproduce one defect, prove its cause with evidence, and hand it to the command that fixes it.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="baseline" load-when="the defect may come from a work item in progress" />
    <protocol ref="repo-access" />
    <protocol ref="attachments" load-when="the developer supplies a file or pasted block, or the record has a docs/index.md" />
    <protocol ref="quickfix-record" />
  </protocols>
  <scope>Use when something behaves wrongly and its cause is not known. This command finds and proves the cause; it never fixes it. Use devspec.quickfix directly when the cause is already evident and the fix is local, and devspec.story for new or changed behavior.</scope>
  <input>One defect: what goes wrong, with any steps, error text, logs, or screenshots, the ID of a quickfix record at triage whose fix has not started, or a Defects Found row that names no proven cause.</input>
  <rules>
    <rule>Read only the request, its attachments, the quickfix record, the foundation records that describe the failing area, the code on the failing path with its direct callers and dependencies, the tests, logs, and configuration that cover it, the version history of those files, the open quickfix records and work items in progress as far as needed to see whether one already covers the defect, the repository access records in codebase structure, and, for a work item at implementation or review, its meta.md, criteria, and changed-work baseline. Widen the reading only when evidence points outside it, and record what pointed there.</rule>
    <rule>State the defect before looking for its cause: what was expected, what happened, the steps, the environment, and when it last worked. Take each from the request, code, tests, logs, and history first, and ask only for what they cannot show.</rule>
    <rule>Before opening a record, check two things. When an open quickfix record already covers this defect, continue that record. When the defect comes from the uncommitted changes or changed paths of a work item at implementation or review, or is an open row of its Defects Found table, new behavior included, open no quickfix: investigate under the same rules, and keep the evidence in one row of the Defects Found table in the current pass of that work item's implement.md, with the proven cause, the check that fails, the task it belongs to, and any temporary change. When evidence is missing, write in the row what is needed and who can give it. Either way, end with the in-progress-work outcome, which leaves the work item's stage and next action as they are: devspec.implement fixes an open row before its handover, and devspec.review treats one as a finding.</rule>
    <rule>Otherwise name and number a new record as the quickfix-record protocol directs. Its number question runs before the folder exists, and an investigation of work in progress uses that work item's implement.md; this is this command's only exemption from the ask and run protocol checkpoint locations. Keep `stage: triage`, `next: devspec.investigate`, and `resume: devspec.investigate` until the outcome is known; a blocker keeps that resume reference, and every other outcome sets `resume: none`. Checkpoint the Cause section after each finding so another session can continue it. Do not investigate a record whose `last` is implemented or validated: report its recorded next action instead.</rule>
    <rule>Reproduce the failure before explaining it. Run the smallest check, command, or request that shows it, record the exact steps and the observed result, and then take away whatever is not needed until only what causes the failure is left. For a failure that comes and goes, record how many runs failed out of how many, and what changed between them.</rule>
    <rule>Reproduce only in a local or test environment, with placeholder data. Never reproduce against production, and never run a step that changes shared data or cannot be undone.</rule>
    <rule>List each cause the evidence supports in the Causes Considered table, then test them one at a time, starting with the test that rules out the most for the least effort. Before each test, write down the result the cause predicts; after it, write down the result seen. Mark a cause ruled out only on evidence against it. When the tests stop narrowing the failure, go back to the reproduction and question what it takes for granted.</rule>
    <rule>A cause is proven when it accounts for every recorded symptom and changing that one thing alone makes the failure go away or come back. Record it as confirmed, with its `file:line`, how it leads to the failure, the change that introduced it when history shows one, and other places that share the flaw. A cause that only fits the symptoms is inferred and is never handed over as proven. A reported detail the evidence cannot settle, such as how the application is run, stays labelled inferred and does not hold back a cause that passes this test.</rule>
    <rule>Fill in the record's Request, Scope, Risk basis, Evidence, and Cause section. Leave Changed areas, Proof, and Validation to the command that makes the fix, and set Route only when this command routes or closes the record.</rule>
    <rule>Leave source exactly as it was found. Prefer a probe that touches no source, such as one run in memory or on a copy in a temporary folder outside the repository; delete the copy afterwards. Add temporary logging, probes, or tests to source only where that cannot show the cause and the recorded access is `edit-and-test`, list each in the record's Temporary changes, or in the Defects Found row, before making it, and remove all of them before every outcome, a blocker included. Undo only this run's own edits; never discard, stash, or reset a file, because it may hold the developer's uncommitted work. Compare version control before and after, and report the comparison.</rule>
    <rule>Where the recorded access does not allow running checks, trace the cause in the code, then record as the material blocker the exact command for the developer to run and the result that would prove or rule out each remaining cause.</rule>
    <rule>Describe in the record the check that fails now and must pass once the defect is fixed: what it runs, where it belongs, and the result it gives today. Run it as a probe to get that result. Do not add it to source; the command that makes the fix writes it.</rule>
    <rule>Route by the quickfix-record protocol's boundary. Inside it, set `last: investigated` and hand over to devspec.quickfix. Outside it, set `last: investigated` and route the record to devspec.story. A security weakness is always outside it: record what is needed to fix it, never a secret or a ready-to-run attack.</rule>
    <rule>Close the record without a fix when the behavior is intended, no longer occurs in the current code, or belongs to another open record or to a work item in progress. Name the evidence and the record that owns it in Outcome. Unless an approved rule, criterion, or document states that the behavior is intended, ask the developer to confirm it before closing. Changing intended behavior is a new request for devspec.quickfix or devspec.story.</rule>
  </rules>
  <entry stages="triage any">One defect in confirmed repository scope, or a quickfix record at triage whose fix has not started, named by its ID or resumed by devspec.clarify; send a request for new behavior to devspec.story or devspec.quickfix instead.</entry>
  <outputs>
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/quickfix.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/index.md" />
    <artifact path="devspec/quickfixes/QF-&lt;number&gt;-&lt;slug&gt;/docs/&lt;attachment&gt;" />
    <artifact path="devspec/work-items/&lt;id&gt;/implement.md" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="cause-proven" stage="triage" run="active" next="devspec.quickfix" />
    <transition outcome="routed" stage="routed" run="active" next="devspec.story" />
    <transition outcome="evidence-needed" stage="triage" run="blocked" next="devspec.clarify" />
    <transition outcome="closed-without-fix" stage="complete" run="complete" next="none" />
    <transition outcome="in-progress-work" stage="caller" run="active" next="return-to-caller" />
  </transitions>
  <closure>Report the reproduction, the proven cause with its `file:line`, the causes ruled out, the check that should fail until the fix, and that source is unchanged. Closing without a fix deletes the rejected visual samples under the visual-samples protocol's cleanup rule.</closure>
</workflow>
