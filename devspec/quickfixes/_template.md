---
id: QF-<number>-<slug>
type: bug
stage: triage
run: active
last: none
resume: none
next: devspec.quickfix
updated: <yyyy-mm-dd>
---

# Quickfix

- Request:
- Scope: UI | internal API | function/job | library | configuration | tests | <bounded scope>
- Risk basis: <why the change is localized and low risk>
- Evidence:
- Attachments: none | `docs/index.md` (N files)
- HTML samples: ask | on | off
- Changed areas:
  - `<file>`: <new, changed, moved, or deleted, with the names others can see that it adds or renames>
- Proof: <check: result before the change, result after> | not practical: <reason and the evidence used instead>
- Validation: <focused checks; the project's own checks; a changed screen as seen running; what was not checked and why>
- Outcome:

- Route: open | complete | routed (`devspec.story`) | withdrawn; a blocker sets `run: blocked` and keeps the route open
- Routed to work item: <id or none>

## Cause

Filled in by `devspec.investigate`. Leave it as it is when the cause was evident without an investigation.

- Expected and actual:
- Reproduction: <steps or command, and the result it gave>
- Proven cause: <`file:line`, how it leads to the failure, and what introduced it>
- Also affected: <other places that share the flaw, or none>
- Check that fails until the fix: <what it runs, where it belongs, and its result today>
- Temporary changes: none | <each one, and confirmation that it was removed>

### Causes Considered

| Possible cause | Test and predicted result | Result seen | Status |
|---|---|---|---|

Status is `proven`, `ruled out`, or `open`.

## Decisions

One row per material question, in the shape `devspec/protocols/ask.xml` requires. When the visual-samples protocol saves a sample for the chosen answer, link it in Answer or skip reason as `docs/visual-samples/<file>`.

Status is `open`, `blocker` (the one active material blocker devspec.clarify resolves), `answered`, or `skipped`.

| ID | Material question | Evidence | Impact | Choices | Recommended | Recommendation justification | Applicability | Canonical rule link | Answer or skip reason | Status |
|---|---|---|---|---|---|---|---|---|---|---|
