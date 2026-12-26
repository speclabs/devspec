# Homebrew setup

Use this route on macOS or Linux when the `devspec` formula is published to the SpecLabs tap, `speclabs/homebrew-tap`. These guides describe devspec 1.0.0 and later. If `devspec --version` reports an earlier version, upgrade the CLI and follow [Upgrade from 0.3.x](setup-lifecycle.md#upgrade-from-devspec-03x) or [0.2.x](setup-lifecycle.md#upgrade-from-devspec-02x). If the tap or formula is unavailable, use the [Python route](setup-python.md) or [manual copy from `main`](manual-copy.md).

## Install

```bash
brew install speclabs/tap/devspec
devspec --version
```

The formula builds from the source package on PyPI, so the install needs network access to PyPI.

Upgrade with `brew update && brew upgrade devspec`, and uninstall with `brew uninstall devspec`. Uninstalling the CLI never removes the files it copied into a repository.

## Next steps

Initialize and validate the repository with the [CLI quick start](quickstart.md). For upgrades, synchronization, and profile changes, see the [CLI lifecycle guide](setup-lifecycle.md).
