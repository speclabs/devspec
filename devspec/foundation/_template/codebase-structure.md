# Codebase Structure

| Area | Ownership | Boundary | Integration points | Validation location | Evidence |
|---|---|---|---|---|---|

## Repositories

| Repository | Role | Local path | In current workspace | Access requirement | Evidence | Work guidance |
|---|---|---|---|---|---|---|

Use `devspec/glossary.md#repository-access-requirements` for the access value. Do not infer access from a repository path. For missing or ambiguous access, first collect the repository path as free text, then ask for one access requirement before relying on that repository.

## Repository Layouts

For every repository above, record a representative tree rooted at its confirmed local path. Include solution or manifest files, owned source and test roots, meaningful modules, configuration, and integration or migration locations. Exclude dependencies, caches, generated output, and secrets. Use **Observed** for extracted source evidence and **Developer-defined** for a later custom layout or change.

### Repository: <name or role>

- **Root:** `<confirmed local path>`
- **Origin:** Observed | Developer-defined
- **Evidence:** <source location or developer request/approval>

```text
<confirmed local path>/
|-- <solution-or-manifest>
|-- <owned-source-root>/
|   `-- <meaningful-module>/
|-- <test-root>/
`-- <configuration-or-migration-location>/
```
