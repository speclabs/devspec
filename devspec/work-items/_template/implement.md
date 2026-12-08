# Implementation

## Revision <n>

### Pass <k>

- Scope revision: <n>
- Changed-work baseline: base <revision>; compared <revision or working-tree>; changed paths: <list>
- Status: active | blocked | complete | superseded

#### Approach Pre-pass

Recorded once before the first edit of the pass. It never adds, drops, or merges tasks or breaks a task dependency.

| Topic | Tasks | Approach |
|---|---|---|
| Reuse | | |
| Overlapping edits | | |
| Order | | |

#### Tasks

| Task | Decision or rule IDs | Changed areas | Validation | Outcome |
|---|---|---|---|---|

#### Attachments Applied

One row per attachment confirmed for a task under the attachments protocol's task-fit rule. Deviations are not built in that task; raise them with `devspec.changerequest`.

| Task | Attachment | Built items and criteria | Deviations not built | Decision ID |
|---|---|---|---|---|

#### Security Evidence and Proposed Exceptions

| Finding ID | OWASP category | Disposition | Developer confirmation | Rationale and enforceable evidence | Validation evidence | Revalidate when |
|---|---|---|---|---|---|---|

Use `proposed-not-applicable` or `proposed-false-positive` only for a suspected finding. A real unresolved vulnerability remains `unresolved`; do not relabel it as an exception.
