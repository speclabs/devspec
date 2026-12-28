# Implementation

## Revision <n>

### Pass <k>

- Scope revision: <n>
- Changed-work baseline: base <revision, recorded before the work item's first edit>; already changed then: <list or none>; compared <revision or working-tree>; changed paths: <list>; outside this work item: <path and what owns it, or none>; repeat this line for each repository
- Status: active | blocked | complete | superseded

#### Approach Pre-pass

Recorded once before the first edit of the pass. It never adds, drops, or merges tasks or breaks a task dependency.

| Topic | Tasks | Approach |
|---|---|---|
| Reuse | | |
| Overlapping edits | | |
| Order | | |

Every rule, principle, and decision the review will verify, with the check that proves it. A row without one is a plan gap for `devspec.tasks`.

| Rule, principle, or decision | Validation-plan check |
|---|---|

#### Tasks

| Task | Decision or rule IDs | Changed areas | Before the change | Validation | Outcome |
|---|---|---|---|---|---|

Before the change holds the failing result of each check the plan marks `Fails first: yes`, or the passing result when the change keeps behavior the same. Validation holds the result after the change.

#### Defects Found

One row per defect found in this work before the review, by `devspec.investigate` or by `devspec.implement` itself, and per name or place the developer asks to correct, written as `rename <old> to <new>`. Status is open or fixed. `devspec.implement` fixes every open row before the handover, and `devspec.review` treats one that is still open as a finding.

| ID | Defect and proven cause (`file:line`) | Check that fails until the fix | Temporary changes | Task | Status |
|---|---|---|---|---|---|

#### Attachments Applied

One row per attachment confirmed for a task under the attachments protocol's task-fit rule. Deviations are not built in that task; raise them with `devspec.changerequest`.

| Task | Attachment | Built items and criteria | Deviations not built | Decision ID |
|---|---|---|---|---|

#### Handover

Recorded once every task is complete. devspec.implement never reviews its own work: devspec.review reviews it, records the security review in review.md's Security Verification table, asks the developer to attest each manual check below, and is the only command that completes the work item.

The change protocol's final check, one row per project check and per changed screen. Result says passed, failed before this work too, or not checked and why.

| Project check or screen | How it was run or opened | Result |
|---|---|---|

The change outline as built, taken from version control, in the layout `devspec/protocols/change.xml` defines. What differs from finalize.md's Change Outline comes first, with the reason.

**Names built (<n>), <n> different from the plan**

| # | Change | Name | Difference |
|---|---|---|---|

**Files (<n>), <n> different from the plan: <n> new, <n> changed, <n> moved, <n> deleted**

```text
<folder>/
  <new, changed, moved, or deleted>  <file>  <its name numbers, where it moved from, or what differs and why>
```

Manual checks for the developer to attest:

| Manual check | Rule or criterion it proves | Changed paths | Pass result |
|---|---|---|---|
