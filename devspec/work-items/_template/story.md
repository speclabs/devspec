# Story

## Source Record

| Field | Value |
|---|---|
| External reference | |
| Routed from quickfix | none, or the QF ID |
| Provider and work-item type | |
| Immutable provider ID | |
| Canonical URL | |
| Retrieved at (UTC) | |
| Resolution method | connected tool or CLI, or not applicable |
| Retrieval consent | granted, declined, not applicable |
| Type basis | mapped, confirmed, inferred |
| Fields used | |
| Resolved summary shown | |
| Confirmation basis | `devspec/foundation/provider-integrations.md`, or not applicable for a manual request |
| User confirmation | confirmed, rejected, pending, not applicable |
| Manual intake used | yes, no |
| Manual description | |
| Manual acceptance criteria | |
| Attachments | none, or `docs/index.md` (N files) |

Record a concise, redacted summary of the provider title, description, acceptance criteria, state, and relevant links used for intake. When devspec.to-stories creates an issue for this work item, it fills External reference, Provider and work-item type, Immutable provider ID, and Canonical URL. Do not record credentials, access tokens, or unnecessary personal data.

## Summary

## Acceptance Criteria

| ID | Observable outcome | Scope |
|---|---|---|

Scope says where a criterion comes from: `developer-supplied` when the developer asked for it or decided it, `provider-supplied` when a provider item states it, or `inferred` when an agent added it, also when the developer left the choice to the agent. Confirming a criterion does not change its Scope. One from a change request adds that ID, such as `developer-supplied (CR-001)`.

## Scope Boundaries

devspec.refine records what is in and out of scope.

### Later Parts

Parts of the request the developer chose to deliver as separate work items, listed by devspec.story or devspec.refine. devspec.to-stories opens them together and adds `opened as <work-item-id>` to the last column; a part without it has no work item yet.

| Part | Criteria moved here | Request that opens it |
|---|---|---|

## Constraints, Dependencies, and Compatibility

devspec.refine records only the technical constraints that change behavior or scope, the dependencies the work relies on, and who must not break. devspec.to-stories adds the work items this one waits on. Edge cases are recorded as acceptance criteria.

## Open Requirement Gaps

Intake records what the source supplies and lists every remaining requirement gap here. devspec.changerequest adds the gaps a change request leaves open, and devspec.tasks adds a requirement gap its readiness check exposes. Raised by is devspec.story, devspec.to-stories, devspec.refine, a CR-### ID, or devspec.tasks (devspec.finalize in records older than devspec 1.0); an entry older than this column was raised by devspec.story. devspec.refine queues each open entry as a material question and clears it. A change request also adds the work already built, as one `resolved` entry to be verified; devspec.tasks plans that verification.

| ID | Gap | Dimension | Raised by | Status | Resolution or skip reason |
|---|---|---|---|---|---|

## Affected Areas

devspec.refine records where the behavior lands, not how it is designed. devspec.tasks reads only these areas and their direct interfaces, so an area missing here comes back as a requirement gap.

| Area, module, or boundary | Interface or data touched | Criteria | Evidence label |
|---|---|---|---|

## Risks and Blockers

## Change Requests

Status is `open` while devspec.changerequest is still recording the change, then `accepted`.

| ID | Request | Status |
|---|---|---|
