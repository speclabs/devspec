# devspec.techstack

Capture evidence-backed runtime, frameworks, data, tooling, and delivery constraints.

Invocation: `/devspec.techstack`

<workflow command="devspec.techstack">
  <purpose>Capture evidence-backed runtime, frameworks, data, tooling, and delivery constraints.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
  </protocols>
  <scope>Use for new-repository foundation authoring or an explicitly requested targeted update. Use devspec.extract, not this command, to establish an existing-system baseline.</scope>
  <input>Stack evidence, target stack, or delivery constraint.</input>
  <rules>
    <rule>Inspect manifests, lockfiles, runtime configuration, and CI before asking material questions.</rule>
    <rule>Record runtime, languages, frameworks, data stores, tooling, supported versions, and material constraints in tech-stack.md, and the applications, the commands that run and check them, infrastructure components, and integrations with their contracts in technical-baseline.md.</rule>
    <rule>Record the visual-samples project default in `devspec/foundation/preferences.md` once during the new foundation chain. When the recorded stack includes a UI layer, such as a web, desktop, or mobile front end or server-rendered views, ask one material question offering `off`, `on`, and `ask-per-story` and recommending `on`; when it has no UI layer, record `off` as inferred without asking. Link the value to its decision, or to its evidence when inferred. Never re-ask a recorded value except in a targeted update that asks to change it or that records a new UI layer over an inferred `off`.</rule>
    <rule>Change the `Subagents` or `Subagent cap` preference only in a targeted update that asks for it: set `Subagents` to `auto` or `off` and `Subagent cap` to a whole number from 1 to 5, add the row from the template when it is missing, and link the value to the decision that records the request. Never ask about either in the foundation chain; the template default applies until the developer asks to change it.</rule>
  </rules>
  <entry stages="foundation">Completed project context in the new foundation chain, or an explicit targeted update, including a visual-samples or subagents preference change in a repository devspec.extract baselined; reject an existing-system baseline request.</entry>
  <outputs>
    <artifact path="devspec/foundation/tech-stack.md" />
    <artifact path="devspec/foundation/technical-baseline.md" />
    <artifact path="devspec/foundation/decisions.md" />
    <artifact path="devspec/foundation/codebase-structure.md" />
    <artifact path="devspec/foundation/preferences.md" />
  </outputs>
  <transitions>
    <transition outcome="foundation-updated" stage="foundation" run="active" next="devspec.codebase-structure" />
    <transition outcome="targeted-update-complete" stage="foundation" run="active" next="return-to-caller" />
    <transition outcome="evidence-blocked" stage="foundation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Record inspected evidence and one registered next command.</closure>
</workflow>
