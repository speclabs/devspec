# Project Preferences

Settings the developer switches on and off. Nothing here is a non-negotiable constraint; those belong in `rules.md`. Each value links the decision that set it in Decision, or its evidence labelled inferred when nothing was asked, and only a targeted `devspec.techstack` update changes a recorded value, apart from the visual-samples protocol's one-time replacement of an inferred visual-samples `off`.

| Preference | Value | Allowed values | Set by | Decision | Updated |
|---|---|---|---|---|---|
| Visual samples | unset | `off`, `on` (only for questions whose choices differ visibly), `ask-per-story` | | | |
| Subagents | auto | `auto` (delegate read-only work when the host can run subagents), `off` | template default | | |
| Subagent cap | 5 | a whole number from 1 to 5 | template default | | |

- Visual samples: whether a question whose choices differ in something a screen shows offers an illustrative sample per choice, and whether a new screen is offered as a prototype to try. `devspec/protocols/visual-samples.xml` owns how samples are shown and saved. A work item's meta.md `visual_samples` overrides this value for that story.
- Subagents and Subagent cap: whether commands that load `devspec/protocols/parallel.xml` hand read-only evidence gathering and review lenses to subagents, and how many run at once in one step. Subagents never edit code or records and never ask questions; the invoking agent verifies everything they return. A missing row means `auto` with a cap of 5. Set `off` to trade speed for lower token use.
