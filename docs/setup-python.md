# Install with Python

This works on Windows, macOS, and Linux. Choose one of the two:

| Choice | Needs | You type |
|---|---|---|
| [Run without installing](#run-without-installing), recommended | [uv](https://docs.astral.sh/uv/getting-started/installation/) | `uvx devspec@latest` |
| [Install permanently](#install-permanently) | uv or pipx, and Python 3.11 or later | `devspec` |

## Run without installing

```text
uvx devspec@latest --version
```

Keep `@latest` in every command. Without it, `uvx` goes on using the version it downloaded first.

## Install permanently

With uv:

```text
uv tool install devspec
devspec --version
```

Or with [pipx](https://pipx.pypa.io/stable/installation/):

```text
pipx install devspec
devspec --version
```

If `devspec` is not found, open a new terminal.

| | uv | pipx |
|---|---|---|
| Upgrade | `uv tool upgrade devspec` | `pipx upgrade devspec` |
| Uninstall | `uv tool uninstall devspec` | `pipx uninstall devspec` |

Uninstalling the CLI never removes files from a project.

## Next

- [Get started](quickstart.md) in an existing or a new project
- [Upgrade](upgrade.md) a project that already uses devspec
- [Manual copy](manual-copy.md), when PyPI is unreachable
