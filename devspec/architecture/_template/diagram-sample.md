# Diagram Sample

This compact worked example shows how one diagram's choices are reasoned. It is an example, not a record devspec.diagram writes: the command writes the queue row, the diagram output, and, only for Mermaid output, a record from diagram.md. Queue state belongs only in artifact-queue.md.

The accompanying `diagram-sample.svg` is a completed worked example on the shared 1600 by 900 canvas, so it shows the visual contract a real diagram must meet. A real diagram still starts from the matching family template in this directory rather than from this sample.

## Brief

| Field | Example |
|---|---|
| ID | DIA-001 |
| Type | Process flow |
| Subject | Customer request routing |
| Outputs | SVG by default; HTML only when a presentation shell is requested |
| Evidence | quickfix and story contracts; observed routing rule |
| Evidence label | observed |

## Why this type

A process flow makes the one routing decision, its two outcomes, and the durable record visible without inventing system behavior.

## Queue row

| ID | Scope | Type | Subject | Output | Evidence | Duplicate check | Status | Next |
|---|---|---|---|---|---|---|---|---|
| DIA-001 | workflow | Process flow | customer-request-routing | `devspec/architecture/diagrams/dia-001-customer-request-routing.svg` | contracts above | no existing diagram covers this subject | complete | index in overview |

## Completion

Validate SVG XML and link the completed output in overview.md. Record any evidence gap on the diagram's queue row as status `blocked`, naming the missing evidence and the condition that unblocks it in Next.
