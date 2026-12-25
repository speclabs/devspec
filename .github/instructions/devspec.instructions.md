---
description: devspec workflow
applyTo: "**"
---
Use Git-tracked `devspec/` artifacts as canonical state. For a clear work-item continuation, resolve the per-worktree current context and run only its saved next action; ask before switching among multiple stories.

When the developer asks to run a `devspec.<command>`, read and execute `devspec/contracts/devspec.<command>.md`. A question about a command does not run it.
