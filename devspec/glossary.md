# Glossary

Run states, work-item and quickfix stages, task statuses, evidence labels, the changed-work baseline, and resume semantics are defined once in `devspec/protocols/state.xml`. `devspec/lifecycle.md` owns the route graph. This file covers the remaining terms.

- Scope revision: a monotonic work-item number identifying which generation of approved scope a record belongs to. `devspec/protocols/revision.xml` owns its rules.
- Current work-item context: a private, per-worktree Git-metadata selection used to resolve an omitted work-item ID. It is never a Git-tracked artifact and never replaces `meta.md` as canonical state.
- Material question: a question whose answer can change implementation, validation, or scope. Only material questions enter the ask queue; anything else is decided without asking.
- Material decision: the recorded answer to a material question, held in the command's decision record.
- Material blocker: a material question that must be answered before the command can continue. It sets run state `blocked` and makes `devspec.clarify` the next command. Exactly one may be active at a time.
- Developer: the person the agent asks. Every interactive question in this framework is addressed to the developer; the agent never answers its own material question.
- Registered next action: the single next command recorded in the state record. A command reports exactly one, and `none` is a valid registered next action for terminal work.
- Attachment: a file or pasted block the developer supplies as source material, such as a mockup, document, or email, copied into the `docs/` folder of its work item or quickfix and listed in that folder's `index.md`. `devspec/protocols/attachments.xml` owns how it is confirmed, stored, indexed, and read.
- Visual sample: an illustrative wireframe or full-page HTML sample shown with each choice of a question whose choices differ in something a screen shows, or built on request for a request or observation. It is labelled `Illustrative` and named after the decision, request, or observation it illustrates. Only the chosen choice's sample is linked and kept, in the work item's or quickfix's `docs/visual-samples/` folder; rejected samples wait in its `rejected/` subfolder until the record closes, and later commands treat it as a reference, never a pixel-perfect specification. `devspec/protocols/ask.xml` owns when samples are shown, how they are built, and where they are saved; `devspec/foundation/preferences.md` holds the project setting, a work item's meta.md `visual_samples` overrides it, and meta.md `html_samples`, confirmed once per story, decides whether each choice gets a full-page HTML sample.
- Subagent: a read-only helper a command may hand evidence gathering or a review lens to under `devspec/protocols/parallel.xml`. It never edits code or records and never asks the developer anything; the invoking agent verifies what it returns before recording it.
- Review lens: one of the five separate viewpoints a review reads a change from, defined in `devspec/protocols/review-lenses.xml` and used by `devspec.review` and `devspec.peerreview`.
- Proof: the recorded result of the same check before and after a change, failing then passing for a fix or new behavior, and passing both times for a change that keeps behavior the same. `devspec/protocols/work.xml` owns the rule.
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
