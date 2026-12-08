# Review

## Revision <n>

### Pass <k>

- Scope revision: <n>
- Reviewed by: devspec.implement (built-in) | devspec.implement (built-in, self-review) | devspec.review
- Changed-work baseline: <same baseline recorded by implementation>
- Outcome: accepted | rework-required | blocked | superseded (devspec.review); closed | kept-open-for-review | rework-now | blocked | superseded (built-in review in devspec.implement)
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

Use `remediated`, `proposed-not-applicable`, `proposed-false-positive`, `confirmed-not-applicable`, `confirmed-false-positive`, or `unresolved`. The built-in review records a suspected exception as proposed and leaves Reviewer confirmation empty. Only devspec.review fills it, as `<reviewer name>, <date>, <approval evidence>`, after a named human reviewer other than the confirming developer approves the exception. `remediated` needs a regression test that fails without the fix. A confirmed exception requires both confirmations and enforceable evidence. Do not use an exception disposition for a known unresolved vulnerability.

#### Findings

| Finding | Task | Location | Difficulty | Priority | Evidence | Required action | Status |
|---|---|---|---|---|---|---|---|

Start each Finding cell with a stable ID such as `F-01`. Difficulty is low, medium, or high; priority is high, medium, or low. Status is fixed, outstanding, skipped, or dropped. The built-in review fixes only a low-difficulty finding inside an approved task's scope that needs no new requirement, dependency, or decision; skipped records the developer's Close story decision and is never used for a security finding. A finding dropped during verification stays in the table with Status dropped and the reason in Evidence.
