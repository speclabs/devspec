# devspec.projectcontext

Capture product purpose, users, outcomes, and scope boundaries.

Invocation: `/devspec-projectcontext`, or `/devspec-projectcontext Managers now approve refunds`

<workflow command="devspec.projectcontext">
  <purpose>Capture product purpose, users, outcomes, and scope boundaries.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
  </protocols>
  <scope>Use for new-repository foundation authoring or an explicitly requested targeted update. Use devspec.extract, not this command, to establish an existing-system baseline.</scope>
  <input>Product context, a term, a role, a business workflow, a confirmed source, or an explicit durable-principle promotion or retirement.</input>
  <rules>
    <rule>For a new foundation chain, read foundation repository-state.md first: `new` starts it here, and `existing` starts it at devspec.extract. Do not infer the state from the presence of source.</rule>
    <rule>Capture purpose, users, outcomes, boundaries, delivery context, and the project's own terms only. When the developer explicitly promotes or retires a rare cross-work-item principle, update `devspec/constitution.md` with its stable `CP-###` ID, evidence, state, and append-only history; do not infer a promotion.</rule>
    <rule>Record a role with its responsibilities and permission boundary in roles.md, and a business workflow with its trigger, outcome, and participating roles in workflows.md, when the developer describes one or a targeted update corrects one. In the new foundation chain, ask for the main roles and workflows once, and record none when the developer has none to give yet.</rule>
  </rules>
  <entry stages="foundation">New foundation chain with project context absent, an explicit targeted update, or this command's own unfinished run in its Run State row, resumed directly or by devspec.clarify; reject an existing-system baseline request.</entry>
  <outputs>
    <artifact path="devspec/foundation/project-context.md" />
    <artifact path="devspec/foundation/roles.md" />
    <artifact path="devspec/foundation/workflows.md" />
    <artifact path="devspec/constitution.md" />
    <artifact path="devspec/foundation/decisions.md" />
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="foundation-updated" stage="foundation" run="active" next="devspec.techstack" />
    <transition outcome="targeted-update-complete" stage="foundation" run="active" next="return-to-caller" />
    <transition outcome="evidence-blocked" stage="foundation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Record the foundation state and one registered next command.</closure>
</workflow>
