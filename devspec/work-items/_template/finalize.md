# Readiness Brief

## Revision <n>

### Pass <k>

- Scope revision: <n>
- Status: ready | blocked | superseded

#### Readiness

#### Foundation Traceability

| Foundation artifact or `CP-###` principle | Relevant convention, area, boundary, or rule | Applicability or boundary | Evidence | Planned verification |
|---|---|---|---|---|

Every canonical rule, principle, and accepted decision a review will verify names the Validation Plan check that proves it, scoped to the paths the change touches. A row without one keeps the brief from being ready.

#### Architecture and Diagram Trace

| Architecture artifact, diagram, or queue candidate | Implementation impact | Validation impact | Status |
|---|---|---|---|

#### OWASP Security Assessment

| OWASP category | Applicability | Required control | Planned evidence | Status or blocker |
|---|---|---|---|---|

##### Proposed Exceptions

One row per suspected false-positive or not-applicable finding, recorded under the security protocol before the brief can be ready. A real unresolved vulnerability is never recorded here.

| OWASP category | Disposition | Developer confirmation (`<name>, <date>`) | Rationale and enforceable evidence | Revalidate when |
|---|---|---|---|---|

#### Implementation Brief

##### Approach

##### Affected Components

| Component, module, or boundary | Change | Owned area or boundary evidence |
|---|---|---|

##### Interfaces and Data

| Interface, contract, schema, or migration | Change | Compatibility impact |
|---|---|---|

##### Error and Edge Handling

##### Rollout and Compatibility

One row per step that changes stored data or a public interface, or removes something others may use. Write `none` when the change does neither. A step that cannot be undone names the decision that approved it.

| Order | Step | Who still uses the old form, and how that was checked | How to undo it |
|---|---|---|---|

#### Change Outline

The files and names the developer checks before any code is written, in the layout `devspec/protocols/change.xml` defines. It lists every file, also those the conversation sums up.

- Approved in: <decision ID, or not asked: no new, moved, or removed file or name>

**Names to check (<n>)**

| # | Change | Name | Follows, or used by |
|---|---|---|---|

**Files (<n>): <n> new, <n> changed, <n> moved, <n> deleted**

```text
<folder>/
  <new, changed, moved, or deleted>  <file>  <its name numbers, or where it moved from>
```

#### Documentation and Record Impact

What the change makes outdated. A project document is updated by the task that changes the behavior it describes. A foundation or architecture record is a follow-up after acceptance, because only its own command updates it. Write one row with `none` and the basis when nothing becomes outdated.

| Document or record | What becomes outdated | Task or follow-up command |
|---|---|---|

#### Validation Plan

| ID | Check | Proves | Kind | Fails first | Performed by | Pass result |
|---|---|---|---|---|---|---|

Give each check an ID such as `V-01`; tasks and findings cite it. Fails first is `yes` for an automated check that proves a fixed defect or a new behavior: `devspec.implement` runs it before the change, sees it fail for the expected reason, and records that result. Otherwise it is `no` with the reason, such as `no: keeps behavior the same`. Kind is `automated` or `manual`. Plan `manual` only when no automated check can prove it; `devspec.review` asks the developer to attest each manual check and never attests one itself. When a correction replaces a check, start the old one's Pass result with `replaced by V-<n>`.

#### Assumptions and Open Items

Gaps judged immaterial are recorded here rather than discarded, so a developer reviewing the brief can see what was assumed and challenge it. Reference a gap refinement skipped by its story.md gap ID in Basis rather than restating it.

| ID | Assumption or open item | Basis | Impact if wrong | Status |
|---|---|---|---|---|

#### Blockers
