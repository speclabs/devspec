---
name: devspec-continue
description: Resume the current devspec work item. Use when a new conversation opens with "continue", "resume", or "where were we", or when the developer asks to continue a devspec work item. Do not use it to carry on with other work already under way in this conversation.
---
Follow `devspec/protocols/current-work-item.xml` to find the current work item, then run only the next action saved in its `meta.md` by reading and executing that command's contract in `devspec/contracts/`. Ask before switching among multiple stories. When no work item is in progress, say so and start nothing.
