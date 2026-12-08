# Review

## Revision <n>

### Pass <k>

- Scope revision: <n>
- Reviewed by: devspec.implement (built-in) | devspec.review
- Changed-work baseline: <same baseline recorded by implementation>
- Outcome: accepted | rework-required | blocked | superseded
- Next action:
- Developer decision: close | keep-open-for-review | rework-now (built-in review only)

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

Use `remediated`, `confirmed-not-applicable`, `confirmed-false-positive`, or `unresolved`. A confirmed exception requires both confirmations and enforceable evidence. Do not use an exception disposition for a known unresolved vulnerability.

#### Findings

| Finding | Task | Location | Severity | Difficulty | Priority | Evidence | Required action | Status |
|---|---|---|---|---|---|---|---|---|

Difficulty is low, medium, or high; priority is high, medium, or low. Status is fixed, outstanding, or skipped. The built-in review fixes only a low-difficulty finding inside an approved task's scope that needs no new requirement, dependency, or decision; skipped records the developer's Close story decision.
