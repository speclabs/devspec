# Codebase Structure

| Area | Ownership | Boundary | Integration points | Validation location | Evidence |
|---|---|---|---|---|---|

## Repositories

| Repository | Role | Location | Access requirement | Evidence | Work guidance |
|---|---|---|---|---|---|

Use `devspec/glossary.md#repository-access-requirements` for the access value. Location is `.` for the repository that holds `devspec/`, and the remote address or name for any other. Never write a folder on someone's machine here; `devspec/protocols/repo-access.xml` says where that is kept. Do not infer access from a location.

## Repository Layouts

For every repository above, record a representative tree rooted at the repository's own folder. Include solution or manifest files, owned source and test roots, meaningful modules, configuration, and integration or migration locations. Exclude dependencies, caches, generated output, and secrets. Use **Observed** for extracted source evidence and **Developer-defined** for a later custom layout or change.

### Repository: <name or role>

- **Origin:** Observed | Developer-defined
- **Evidence:** <source location or developer request/approval>

```text
<repository name>/
|-- <solution-or-manifest>
|-- <owned-source-root>/
|   `-- <meaningful-module>/
|-- <test-root>/
`-- <configuration-or-migration-location>/
```
