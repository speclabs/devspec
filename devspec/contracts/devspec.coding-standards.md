# devspec.coding-standards

Capture concise, reusable coding and UI conventions, followable examples, and anti-patterns from source evidence, developer-defined standards, or repeated review findings.

Invocation: `/devspec-coding-standards`, or `/devspec-coding-standards from reviews`

<workflow command="devspec.coding-standards">
  <purpose>Capture concise, reusable coding and UI conventions, followable examples, and anti-patterns from source evidence, developer-defined standards, or repeated review findings.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
  </protocols>
  <scope>Use for new-repository foundation authoring or an explicitly requested targeted update. Use devspec.extract, not this command, to establish an existing-system baseline.</scope>
  <input>Observed conventions, approved standards, or developer-defined custom standards with followable numbered examples or example updates, UI conventions for a project with a UI layer, or `from reviews`.</input>
  <rules>
    <rule>Keep only conventions that change implementation or review behavior.</rule>
    <rule>For an observed convention, assign a stable `CS-###` ID, cite its local source evidence, and record concise fenced code or test snippets as linked `EX-###` entries under `## Standards Examples`. Record an anti-pattern when repository evidence supports one.</rule>
    <rule>Accept a custom standard explicitly supplied or approved by a developer even when no local source example exists. Mark it developer-defined rather than observed, record its approval or request as evidence, assign or retain a stable `CS-###` ID, and include a concise illustrative `EX-###` entry for future implementations. For a developer-defined example, identify its source as the developer directive and date.</rule>
    <rule>For an explicit targeted update, accept added, replaced, or retired standards examples without rerunning extraction. Preserve existing `CS-###` and `EX-###` IDs, create new IDs without renumbering historical entries, and reconcile each standard's linked example IDs and origin.</rule>
    <rule>When the technology stack has a UI layer, also record its design values, shared components, screen states, layout and input behavior, and accessibility targets in `devspec/foundation/ui-standards.md`, as `UI-###` entries under the same origin, evidence, and ID rules as a coding standard. Record a value only when the source shows it or the developer decides it; never suggest a palette, scale, or style of your own as an observed one. Link an accessibility target to its rule in rules.md, and when no such rule exists, name devspec.rules as the command that records it. Without a UI layer, create no file and ask nothing about it.</rule>
    <rule>With `from reviews`, look for lessons the project keeps relearning. Read only the Findings tables of each work item's review.md and the standards and rules already recorded. Group findings that share one underlying weakness, leaving out those that are dropped, `advisory`, or `pre-existing`, and keep a group only when its findings come from two or more work items. When a recorded standard or rule already covers a group, report that it is not being followed instead of writing it again.</rule>
    <rule>Propose each remaining group as one material question, showing its finding IDs, the proposed wording, and an example, and offering Add as a standard, Hand to devspec.rules, and Skip. Write only what the developer accepts, as developer-defined with those finding IDs as evidence. Recommend Hand to devspec.rules for a group that must never be broken, such as a security one, and report the devspec.rules request that would record it; never write rules.md here. Do not propose a skipped group again until a newer finding joins it. When nothing repeats, say so and change no standard.</rule>
  </rules>
  <entry stages="foundation">Completed codebase structure in the new foundation chain, or an explicit targeted update; reject an existing-system baseline request.</entry>
  <outputs>
    <artifact path="devspec/foundation/coding-standards.md" />
    <artifact path="devspec/foundation/ui-standards.md" />
    <artifact path="devspec/foundation/decisions.md" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="foundation-updated" stage="foundation" run="active" next="devspec.rules" />
    <transition outcome="targeted-update-complete" stage="foundation" run="active" next="return-to-caller" />
    <transition outcome="evidence-blocked" stage="foundation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Record each retained standard with its stable ID, origin, linked numbered examples, and an anti-pattern when applicable and register one next command.</closure>
</workflow>
