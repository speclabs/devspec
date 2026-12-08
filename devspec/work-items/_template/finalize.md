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

One row per suspected false-positive or not-applicable category, recorded under the security protocol before the brief can be ready. A real unresolved vulnerability is never recorded here.

| OWASP category | Disposition | Developer confirmation | Rationale and enforceable evidence | Revalidate when |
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

#### Validation Plan

| Check | Proves | Kind | Performed by | Pass result |
|---|---|---|---|---|

Kind is `automated` or `manual`. Plan `manual` only when no automated check can prove it; `devspec.implement` asks the developer to attest each manual check and never attests one itself.

#### Assumptions and Open Items

Gaps judged immaterial are recorded here rather than discarded, so a developer reviewing the brief can see what was assumed and challenge it. Reference a gap refinement skipped by its story.md gap ID in Basis rather than restating it.

| ID | Assumption or open item | Basis | Impact if wrong | Status |
|---|---|---|---|---|

#### Blockers
