# devspec.walkthrough

Explain how a feature or code area works, or what a planned change would affect, with evidence and without changing anything.

Invocation: `/devspec-walkthrough How does order export work?`, `/devspec-walkthrough impact: add a currency to order totals`, or no subject for a tour of the repository

<workflow command="devspec.walkthrough">
  <purpose>Explain how a feature or code area works, or what a planned change would affect, with evidence and without changing anything.</purpose>
  <protocols>
    <protocol ref="ask" queue="single-blocker" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="parallel" load-when="the host can run subagents and a step here may use them" />
  </protocols>
  <scope>Use to understand code before working on it. This command answers one question and keeps no record. Use devspec.extract for the baseline of an existing system, devspec.diagram for a picture, devspec.investigate for a defect, and devspec.story or devspec.quickfix to make a change.</scope>
  <input>A question about a feature, flow, or code area; `impact:` with one planned change; or nothing, for a newcomer's tour.</input>
  <rules>
    <rule>Read the foundation and architecture records about the subject first, then only the code, tests, configuration, and project documents the answer needs, and the repository access records in codebase structure. Follow the behavior, not the folder tree, and stop when the question is answered. Run nothing: no application code, tests, or builds.</rule>
    <rule>For a question, open with the answer in two or three plain sentences. Then trace the behavior in the order it happens: what starts it, the steps it takes, the data it reads and writes, the systems it calls, what happens when a step fails, and what the user or caller gets back. Leave out a part that does not apply.</rule>
    <rule>For `impact:`, list what the change would touch, grouped as code that calls or depends on it, stored data and its shape, contracts with other systems, tests that cover the behavior and behavior no test covers, and the foundation records and project documents it would make outdated. Say for each why it is affected. Do not design the change, plan tasks, or estimate effort; name devspec.quickfix or devspec.story as where the change starts.</rule>
    <rule>For a tour, cover what the system is for and who uses it, how to run and test it as its documents describe, its main areas and what each owns, one representative flow from start to finish, and the coding standards, UI standards, and rules a newcomer's first change will be held to. Keep it to what a first day needs, and end with the areas worth a question of their own.</rule>
    <rule>Cite a `file:line` or a record for every statement about the system, and label it observed or inferred as the state protocol defines; an effect the code does not show directly is inferred. Say what was not read or could not be determined; never fill a gap with what such systems usually do.</rule>
    <rule>When a foundation record, an architecture record, or a project document disagrees with the code, trust the code for the answer and report the disagreement. For a record, name the targeted command the foundation template map gives for it. Do not correct the record or the document.</rule>
    <rule>Report a likely defect noticed on the way in one or two sentences, with its `file:line` and labelled inferred, and name the devspec.investigate request that would prove it. Do not look for its cause or its extent.</rule>
    <rule>Under the parallel protocol, a subagent may gather the evidence for each separate area a tour or an impact list covers. Check their evidence and write the answer yourself.</rule>
    <rule>When a picture would explain it better, name the devspec.diagram request that would create one instead of drawing it here.</rule>
    <rule>Write no state or decision record: the answer in the conversation is the result, and an interrupted run starts again. This is this command's only exemption from the ask and run protocol checkpoint locations. Beyond the run preflight and repo-access questions, ask nothing and record no blocker. When the question has more than one plausible subject, answer the likeliest one and name the others.</rule>
    <rule>Never change a work item's or quickfix's stage, run state, or next action. When one is in progress, report its saved next action and do not run it.</rule>
  </rules>
  <entry stages="any">A repository whose recorded access allows reading it, with confirmed scope; `reference-only` access is enough. When the subject cannot be found, say where it was looked for and end with the not-explained outcome.</entry>
  <outputs>
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="explained" stage="caller" run="active" next="return-to-caller" />
    <transition outcome="not-explained" stage="caller" run="active" next="return-to-caller" />
  </transitions>
  <closure>Report the answer with its evidence, what remains uncertain, any record or document found outdated, and that nothing was changed except a repository access row this run recorded.</closure>
</workflow>
