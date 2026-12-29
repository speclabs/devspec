# Glossary

Run states, work-item and quickfix stages, task statuses, evidence labels, and resume semantics are defined once in `devspec/protocols/state.xml`. `devspec/lifecycle.md` owns the route graph. This file covers the remaining terms.

- Work item: one change that goes through the full route, recorded in `devspec/work-items/<id>/`. The guides also call it a story.
- Work-item ID: the full name of its folder, such as `26122901-customer-export`. `meta.md` records it as `id`.
- Quickfix: one small, low-risk change recorded in `devspec/quickfixes/`.
- Foundation: the records in `devspec/foundation/` that describe the project itself, such as its technology, structure, standards, and rules.
- Targeted update: running a foundation command to correct one of those records, outside the first setup.
- Scaffold: the `devspec/` folder and the repository that holds it.
- Readiness brief: the part of `finalize.md` that says how a change will be built and proven.
- Attest: to tell the agent the result of a check only a person can perform.
- Scope revision: a monotonic work-item number identifying which generation of approved scope a record belongs to. `devspec/protocols/revision.xml` owns its rules.
- Current work-item context: a private, per-worktree Git-metadata selection used to resolve an omitted work-item ID. It is never a Git-tracked artifact and never replaces `meta.md` as canonical state.
- Material question: a question whose answer can change implementation, validation, or scope. Only material questions enter the ask queue; anything else is decided without asking.
- Material decision: the recorded answer to a material question, held in the command's decision record.
- Material blocker: a material question that must be answered before the command can continue. It sets run state `blocked` and makes `devspec.clarify` the next command. Exactly one may be active at a time.
- Developer: the person the agent asks. Every interactive question in this framework is addressed to the developer; the agent never answers its own material question.
- Registered next action: the single next command recorded in the state record. A command reports exactly one, and `none` is a valid registered next action for terminal work.
- Attachment: a file or pasted block the developer supplies as source material, such as a mockup, document, or email, copied into the `docs/` folder of its work item or quickfix and listed in that folder's `index.md`. `devspec/protocols/attachments.xml` owns how it is confirmed, stored, indexed, and read.
- Withdrawn: a final stage for a work item or quickfix the developer dropped. It is not accepted work, and the reason is recorded.
- Verification task: the one task a plan at scope revision 2 or later adds for work an earlier revision built, so that work is reviewed too.
- Visual sample: an illustrative wireframe or HTML page shown with each choice of a question whose choices differ on screen, or built on request. `devspec/protocols/visual-samples.xml` owns when samples are shown, how they are built, and where they are kept.
- Prototype: a working page of a new or restructured screen that the developer tries before planning, kept in the work item's `docs/prototype/` folder and deleted when the work item closes. `devspec/protocols/visual-samples.xml` owns the rule.
- Change outline: the files a change touches and the names others can see in them, checked by the developer before coding and shown as built afterwards. `devspec/protocols/change.xml` owns the rule.
- Subagent: a read-only helper a command may hand evidence gathering or a review lens to under `devspec/protocols/parallel.xml`. It never edits code or records and never asks the developer anything; the invoking agent verifies what it returns before recording it.
- Review lens: one of the five separate viewpoints a review reads a change from, defined in `devspec/protocols/review-lenses.xml` and used by `devspec.review` and `devspec.peerreview`. Each runs in its own subagent, or all five in one for a small change.
- Proof: the recorded result of the same check before and after a change, failing then passing for a fix or new behavior, and passing both times for a change that keeps behavior the same. `devspec/protocols/change.xml` owns the rule.
- Final check: running the project's own checks and opening each changed screen once all of a change is there, before it is handed over or closed. `devspec/protocols/change.xml` owns the rule.
- Changed-work baseline: what a work item changed, measured from the revision before its first edit. `devspec/protocols/baseline.xml` owns its rules.
- Term: a word this project gives a meaning of its own, kept in the Terms table of `devspec/foundation/project-context.md`.
- UI standard: a `UI-###` entry in `devspec/foundation/ui-standards.md` that records how the project's screens look and behave. Only a project with a UI layer keeps this record.
- Proven cause: the one thing that accounts for every recorded symptom of a defect and whose change alone makes the failure go away or come back. `devspec.investigate` records it in the Cause section of `quickfix.md`; a cause that only fits the symptoms is inferred, not proven.
- OWASP exception: a false-positive or not-applicable finding supported by enforceable evidence, confirmed by the developer and approved by a named human reviewer other than that developer; it is distinct from an unresolved vulnerability. `devspec/protocols/security.xml` owns its confirmation rules.

## Repository access requirements

| Value | Meaning |
|---|---|
| `reference-only` | Read repository content as evidence only; do not edit or validate it. |
| `edit` | Read and edit approved repository files; do not run validation there. |
| `edit-and-test` | Read and edit approved repository files and run approved validations. |
| `validation-only` | Read required files and run approved validations; do not edit repository files. |
| `release-coordination` | Coordinate release information only; do not inspect, edit, or validate repository contents. |
| `unavailable` | The repository cannot currently be accessed; record the impact as a blocker. |

These lowercase values are the recorded form. `devspec/protocols/repo-access.xml` owns how they are collected, recommended, recorded, and enforced.
