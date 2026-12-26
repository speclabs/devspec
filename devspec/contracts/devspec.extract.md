# devspec.extract

Inspect the approved existing system end-to-end, produce its technical, business, workflow, and rule baseline, and prepare an evidence-backed diagram candidate list for explicit generation approval.

Invocation: `/devspec.extract`

<workflow command="devspec.extract">
  <purpose>Inspect the approved existing system end-to-end, produce its technical, business, workflow, and rule baseline, and prepare an evidence-backed diagram candidate list for explicit generation approval.</purpose>
  <protocols>
    <protocol ref="ask" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="security" />
    <protocol ref="parallel" load-when="the host can run subagents and a step here may use them" />
  </protocols>
  <scope>Use for the existing-system baseline of an approved source scope. This command completes the whole foundation chain in one run; do not also run the individual foundation commands for the same repository. It prepares diagram candidates and offers generation once; devspec.diagram owns every later diagram.</scope>
  <input>Explicitly confirmed source repository scope, or current canonical evidence that names each repository's role and allowed access.</input>
  <rules>
    <rule>Read foundation repository-state.md first: `existing` starts the foundation here, and `new` starts it at devspec.projectcontext. Do not infer the state from the presence of source.</rule>
    <rule>Complete repo-access before inspecting source, then record the accepted source scope in `devspec/foundation/codebase-structure.md`. Later commands may use that record as scope evidence.</rule>
    <rule>Inspect owned source, tests, manifests, configuration, infrastructure, scripts, and docs; exclude dependencies, caches, generated output, and repositories outside approved scope.</rule>
    <rule>For every approved repository, record an observed repository layout in `devspec/foundation/codebase-structure.md`: a readable `text` tree rooted at the repository's own folder that includes solution or manifest files, owned source and test roots, meaningful modules, configuration, and integration or migration locations. Keep the tree representative rather than exhaustive; exclude dependencies, caches, generated output, and secrets.</rule>
    <rule>Do not invent roles, workflows, business rules, validation rules, integrations, or diagrams; label an absent fact blocked in its record and go on. Ask about a missing fact only when a rule, an access boundary, or the source scope depends on it, and end with the evidence-blocked outcome only when a whole area cannot be read.</rule>
    <rule>Initialize and complete every listed foundation artifact from its template when missing: project context, technology stack, preferences, codebase structure, coding standards with followable local examples, UI standards when the observed stack has a UI layer, rules, technical baseline, roles, workflows, workflow rules, and extraction state. Record rare cross-work-item principle candidates in `devspec/constitution.md` with stable `CP-###` IDs, evidence, and candidate state; do not promote inferred candidates.</rule>
    <rule>For each observed coding convention that changes implementation or review behavior, assign a stable `CS-###` ID and capture one or more concise, concrete local code or test snippets as `EX-###` entries under `## Standards Examples`. Each entry names the applicable standard IDs, source location, and fenced language-appropriate code; one example may apply to multiple standards. Record a relevant anti-pattern when repository evidence supports one.</rule>
    <rule>When the observed stack has a UI layer, record the design values, shared components, screen states, layout and input behavior, and accessibility targets its source shows in `devspec/foundation/ui-standards.md`, each with a stable `UI-###` ID and its source path. Where screens disagree, record the form most of them use as inferred and name the exceptions; never fill a gap with a value the source does not hold.</rule>
    <rule>Record the visual-samples project default in `devspec/foundation/preferences.md` once, after the technology stack is recorded. When the observed stack includes a UI layer, such as a web, desktop, or mobile front end or server-rendered views, ask one material question offering `off`, `on`, and `ask-per-story` and recommending `on`; when it has no UI layer, record `off` as inferred without asking. Link the value to its decision, or to its evidence when inferred. Never re-ask a recorded value, apart from the visual-samples protocol's one-time replacement of an `off` labelled inferred; a later change goes through a targeted devspec.techstack update, which is allowed after this command.</rule>
    <rule>Fill technical-baseline.md's Run and Check table from the scripts, manifests, documents, and pipeline that build, start, and check each application; do not run them.</rule>
    <rule>Populate the OWASP baseline in rules.md from observed code, dependency, configuration, deployment, and access evidence.</rule>
    <rule>Record in project-context.md's Terms table the few words the source and documents give a meaning of their own. Where they use two words for one thing, or one word for two, record what each place uses and choose none.</rule>
    <rule>For every confirmed business workflow, record its business area, participating roles, trigger, outcome, business rules, validation rules, evidence, and applicable exceptions.</rule>
    <rule>Identify applicable evidence-backed diagram candidates: system architecture, application landscape, infrastructure topology, integration sequence or context, and a journey or process-flow diagram for every confirmed workflow. Add domain-model or state-lifecycle candidates only when evidence supports them. Record each in the diagram queue with its stable ID, type, subject, evidence, output format, duplicate-check result, status, and next action, and do not generate an SVG or add an overview entry before the developer answers the question below.</rule>
    <rule>After all foundation extraction outputs are complete, show the developer the complete candidate list. When one or more candidates exist, ask exactly one interactive confirmation, "Do you want me to generate all the possible diagrams?", offering `Yes — generate all listed diagrams`, `No — prepare the list only`, `Choose diagrams — enter the IDs or subjects to generate`, and `Custom Answer`, each with a concise example, and recommend `No — prepare the list only` when no generation preference is already confirmed. Whenever the list is shown, say that any listed diagram can be generated later with `devspec.diagram &lt;DIA-ID-or-subject&gt;`, for example for DIA-002, and write that command the way this agent host invokes it, such as `/devspec-diagram DIA-002` where commands are skills.</rule>
    <rule>Generate exactly what the answer selects — every listed non-duplicate candidate, none, or only the entered IDs or subjects — validate each SVG XML file, update its queue status, and index completed durable output in the overview. Leave every ungenerated candidate listed in the queue, and keep the overview limited to completed diagram links.</rule>
    <rule>Keep this command's own progress in `devspec/foundation/extraction-state.md`: what is covered, which discovery methods were tried and what they gave, and every path deliberately left out of inspection with its reason, so a later run does not re-explore it or mistake the gap for missing evidence. Leave a separate state, coverage, or exclusions file an earlier release wrote as it is.</rule>
    <rule>Keep one coverage item active and write discovered facts to their destination artifact, not queue state. Reuse recorded discovery methods and do not repeat a failed method unless its condition changed.</rule>
    <rule>Under the parallel protocol, a subagent may gather the evidence for each foundation area, inside the approved source scope: technology stack, codebase structure and layout, coding standards and their examples, UI standards, OWASP baseline evidence, and roles and workflows; and gather each approved diagram candidate's evidence the same way. Verify and write each area's findings yourself.</rule>
  </rules>
  <entry stages="foundation">Existing system with confirmed source scope and no active incompatible extraction run; reject new-repository foundation authoring or an assumed workspace target.</entry>
  <outputs>
    <artifact path="devspec/constitution.md" />
    <artifact path="devspec/foundation/project-context.md" />
    <artifact path="devspec/foundation/tech-stack.md" />
    <artifact path="devspec/foundation/codebase-structure.md" />
    <artifact path="devspec/foundation/coding-standards.md" />
    <artifact path="devspec/foundation/ui-standards.md" />
    <artifact path="devspec/foundation/rules.md" />
    <artifact path="devspec/foundation/technical-baseline.md" />
    <artifact path="devspec/foundation/roles.md" />
    <artifact path="devspec/foundation/workflows.md" />
    <artifact path="devspec/foundation/workflow-rules.md" />
    <artifact path="devspec/foundation/extraction-state.md" />
    <artifact path="devspec/foundation/preferences.md" />
    <artifact path="devspec/architecture/artifact-queue.md" />
    <artifact path="devspec/architecture/overview.md" />
    <artifact path="devspec/architecture/diagrams/dia-###-&lt;name&gt;.svg" />
    <artifact path="devspec/foundation/decisions.md" />
  </outputs>
  <transitions>
    <transition outcome="foundation-ready" stage="foundation" run="active" next="devspec.story" />
    <transition outcome="evidence-blocked" stage="foundation" run="blocked" next="devspec.clarify" />
  </transitions>
  <closure>Complete the listed baseline outputs and present the diagram candidate list before routing to story. Name the facts labelled blocked, suggest committing the foundation records before the first story so they stay out of its changes, and preserve ungenerated candidates for `devspec.diagram`.</closure>
</workflow>
