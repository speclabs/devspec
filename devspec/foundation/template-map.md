# Foundation Template Map

Create a missing canonical artifact from its matching template before editing it. Preserve every existing canonical artifact and template.

To correct one record that has become outdated, run a targeted update of the command listed for it other than `devspec.extract`, which is not run again for this. A record that lists only `devspec.extract` has no targeted update: report it as outdated and leave it unchanged.

| Template | Canonical artifact | Command |
|---|---|---|
| `_template/decisions.md` | `decisions.md` | foundation and extraction commands |
| `_template/project-context.md` | `project-context.md` | `devspec.projectcontext` or `devspec.extract` |
| `_template/tech-stack.md` | `tech-stack.md` | `devspec.techstack` or `devspec.extract` |
| `_template/codebase-structure.md` | `codebase-structure.md` | `devspec.codebase-structure` or `devspec.extract` |
| `_template/coding-standards.md` | `coding-standards.md` | `devspec.coding-standards` or `devspec.extract` |
| `_template/ui-standards.md` | `ui-standards.md` | `devspec.coding-standards` or `devspec.extract`, only when the technology stack has a UI layer |
| `_template/rules.md` | `rules.md` | `devspec.rules`, `devspec.extract`, or reusable engineering-decision promotion |
| `_template/technical-baseline.md` | `technical-baseline.md` | `devspec.extract` |
| `_template/roles.md` | `roles.md` | `devspec.extract` |
| `_template/workflows.md` | `workflows.md` | `devspec.extract` |
| `_template/workflow-rules.md` | `workflow-rules.md` | `devspec.extract` or reusable business/validation-decision promotion |
| `_template/extraction-state.md` | `extraction-state.md` | `devspec.extract` |
| `_template/exploration-state.md` | `exploration-state.md` | `devspec.extract` |
| `_template/extraction-coverage.md` | `extraction-coverage.md` | `devspec.extract` |
| `_template/discovery-exclusions.md` | `discovery-exclusions.md` | `devspec.extract` |
| `_template/provider-integrations.md` | `provider-integrations.md` | provider-backed work |
| `_template/preferences.md` | `preferences.md` | `devspec.techstack`, `devspec.extract`, or the ask protocol's first visible-choice question |
