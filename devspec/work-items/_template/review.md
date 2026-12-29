# Review

## Revision <n>

### Pass <k>

- Scope revision: <n>
- Reviewed by: devspec.review | devspec.review (self-review) | devspec.review (one reviewer)
- Changed-work baseline: <same baseline recorded by implementation>
- Outcome: in-progress | accepted | rework-required | plan-correction | blocked | superseded
- Final check: <project checks and changed screens you ran or opened, with the result; what nobody could check>
- Lenses that found nothing: <lens and what it checked, or none>
- Next action:

#### Criterion, Foundation, Decision and Rule Verification

| Criterion, foundation reference, decision, or rule ID | Expected intentional outcome | Evidence | Status | Finding or action |
|---|---|---|---|---|

#### Architecture and Diagram Verification

| Architecture or diagram reference | Expected implementation or validation impact | Evidence | Status | Finding or action |
|---|---|---|---|---|

Use `implemented-as-decided`, `intentionally-superseded` with a recorded replacement, or `not-verified`; in the architecture table also `not-affected`. Treat an unrecorded contradiction as rework-required.

#### Security Verification

| Finding ID | OWASP category | Disposition | Developer confirmation | Rationale and enforceable evidence | Reviewer confirmation | Revalidate when | Status or action |
|---|---|---|---|---|---|---|---|

Write one row per category the change touches. Use `no-finding`, `remediated`, `pre-existing` for a weakness in code the change does not touch, `proposed-not-applicable`, `proposed-false-positive`, `confirmed-not-applicable`, `confirmed-false-positive`, or `unresolved`. Developer confirmation is `<name>, <date>`. A suspected exception is recorded as proposed with Reviewer confirmation empty. devspec.review fills it, as `<reviewer name>, <date>, <approval evidence>`, only after a named human reviewer other than the confirming developer approves the exception. `remediated` needs a regression test that fails without the fix, or the attested `manual` check the plan names when no automated check is possible. A confirmed exception requires both confirmations and enforceable evidence. Do not use an exception disposition for a known unresolved vulnerability.

#### Findings

| Finding | Source | Origin | Task | Location | Difficulty | Priority | Evidence | Proposed fix | Required action | Status |
|---|---|---|---|---|---|---|---|---|---|---|

Start each Finding cell with a stable ID such as `F-01`. Difficulty is low, medium, or high; priority is high, medium, or low. Source is the ID of the criterion, decision, rule, principle, `CS-###` coding standard, `UI-###` UI standard, task, validation check, OWASP category, or protocol rule the finding breaks. Evidence states what was observed and its impact. Proposed fix is the specific change that would resolve the finding; the review never applies it. Required action is the next step or route. Origin is `implementation`, `plan-gap`, `requirement-gap`, `pre-existing`, or `advisory`; only an `implementation` finding names a task, and only a current-revision task. Status is fixed, outstanding, deferred, skipped, or dropped. Deferred records a finding whose Origin is not `implementation`, with its route in Required action; it never blocks the close or acceptance, and is never used for a security finding in the change or for a `plan-gap` finding devspec.review keeps outstanding. Verify a rule or decision only against the changed paths; a violation outside them is `pre-existing`. A manual check's evidence is the developer's attestation, labelled developer-attested; a check the developer has not attested is an outstanding `implementation` finding with no task. Fixed records an earlier pass's finding that rework resolved; skipped records the developer's Accept close decision and is never used for a security finding. A finding dropped during verification stays in the table with Status dropped and the reason in Evidence.
