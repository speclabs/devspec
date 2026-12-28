# Install with Homebrew

> **Not available yet.** The SpecLabs tap is not published. Until it is, use [uvx](setup-python.md) on macOS and Linux.

```bash
brew install speclabs/tap/devspec
devspec --version
```

| | Homebrew |
|---|---|
| Upgrade | `brew update`, then `brew upgrade devspec` |
| Uninstall | `brew uninstall devspec` |

The formula builds from the source package on PyPI, so the installation needs access to PyPI. Uninstalling the CLI never removes files from a project.

## Next

- [Get started](quickstart.md) in an existing or a new project
- [Upgrade](upgrade.md) a project that already uses devspec
- [Manual copy](manual-copy.md), when the installation is not possible
