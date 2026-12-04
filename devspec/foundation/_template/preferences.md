# Project Preferences

Settings the developer switches on and off. Nothing here is a non-negotiable constraint; those belong in `rules.md`. Each value links the decision that set it in Decision, or its evidence labelled inferred when nothing was asked, and only a targeted `devspec.techstack` update changes a recorded value.

| Preference | Value | Allowed values | Set by | Decision | Updated |
|---|---|---|---|---|---|
| Visual samples | unset | `off`, `on` (only for questions whose choices differ visibly), `ask-per-story` | | | |

- Visual samples: whether a question whose choices differ in something a screen shows offers an illustrative sample per choice. `devspec/protocols/ask.xml` owns how samples are shown and saved. A work item's meta.md `visual_samples` overrides this value for that story.
