# Review

## Revision <n>

### Pass <k>

- Scope revision: <n>
- Reviewed by: devspec.review | devspec.review (self-review)
- Changed-work baseline: <same baseline recorded by implementation>
- Outcome: accepted | rework-required | plan-correction | blocked | superseded
- Next action:

#### Foundation, Decision and Rule Verification

| Foundation reference, decision, or rule ID | Expected intentional outcome | Evidence | Status | Finding or action |
|---|---|---|---|---|

#### Architecture and Diagram Verification

| Architecture or diagram reference | Expected implementation or validation impact | Evidence | Status | Finding or action |
|---|---|---|---|---|

Use `implemented-as-decided`, `intentionally-superseded` with a recorded replacement, or `not-verified`. Treat an unrecorded contradiction as rework-required.

#### Security Verification

| Finding ID | OWASP category | Disposition | Developer confirmation | Rationale and enforceable evidence | Reviewer confirmation | Revalidate when | Status or action |
|---|---|---|---|---|---|---|---|

Use `remediated`, `proposed-not-applicable`, `proposed-false-positive`, `confirmed-not-applicable`, `confirmed-false-positive`, or `unresolved`. A suspected exception is recorded as proposed with Reviewer confirmation empty. devspec.review fills it, as `<reviewer name>, <date>, <approval evidence>`, only after a named human reviewer other than the confirming developer approves the exception. `remediated` needs a regression test that fails without the fix. A confirmed exception requires both confirmations and enforceable evidence. Do not use an exception disposition for a known unresolved vulnerability.

#### Findings

| Finding | Source | Origin | Task | Location | Difficulty | Priority | Evidence | Proposed fix | Required action | Status |
|---|---|---|---|---|---|---|---|---|---|---|

Start each Finding cell with a stable ID such as `F-01`. Difficulty is low, medium, or high; priority is high, medium, or low. Source is the ID of the criterion, decision, rule, principle, `CS-###` coding standard, `UI-###` UI standard, task, validation check, OWASP category, or protocol rule the finding breaks. Evidence states what was observed and its impact. Proposed fix is the specific change that would resolve the finding; the review never applies it. Required action is the next step or route. Origin is `implementation`, `plan-gap`, `requirement-gap`, `pre-existing`, or `advisory`; only an `implementation` finding names a task, and only a current-revision task. Status is fixed, outstanding, deferred, skipped, or dropped. Deferred records a finding whose Origin is not `implementation`, with its route in Required action; it never blocks the close or acceptance and is never used for a security finding or for a `plan-gap` finding that leaves a verification `not-verified`, which stays outstanding. Verify a rule or decision only against the changed paths; a violation outside them is `pre-existing`. A manual check's evidence is the developer's attestation, labelled developer-attested; a check the developer has not attested is an outstanding `implementation` finding with no task. Fixed records an earlier pass's finding that rework resolved; skipped records the developer's Accept close decision and is never used for a security finding. A finding dropped during verification stays in the table with Status dropped and the reason in Evidence.
