# Install with WinGet

This works on Windows and needs no Python.

```powershell
winget install --id SpecLabs.Devspec --exact
devspec --version
```

If `devspec` is not found, open a new terminal.

| | WinGet |
|---|---|
| Upgrade | `winget upgrade --id SpecLabs.Devspec --exact` |
| Uninstall | `winget uninstall --id SpecLabs.Devspec --exact` |

A new release reaches WinGet later than PyPI. These guides describe 1.0.0 and later: when `devspec --version` shows an earlier version, use [uvx](setup-python.md) until then. Uninstalling the CLI never removes files from a project.

## Next

- [Get started](quickstart.md) in an existing or a new project
- [Upgrade](upgrade.md) a project that already uses devspec
- [Manual copy](manual-copy.md), when your organization blocks the package
