# Release guide

This guide is for maintainers who build and publish the `devspec` CLI. Users start with [Get started](../docs/quickstart.md).

## Release checklist

`X.Y.Z` is the new version.

### 1. Prepare

1. Set `__version__` in `src/devspec/__init__.py`. It is the only place that holds the version.
2. In `CHANGELOG.md`, replace `Unreleased` with the release date.
3. Write `docs/releases/X.Y.Z.md`, the short version for users. Use full `https://` links, because GitHub shows it outside the repository. Link it from the README.
4. [Try the commands with a real agent](#try-the-commands-with-a-real-agent).
5. Merge to `main`, and confirm that `Python Package CI` passes there. When a macOS job fails with `The job was not acquired by Runner`, GitHub had no free machine: run `gh run rerun <run-id> --failed`.

**Optional rehearsal.** Run `WinGet Package Publish` by hand on `main` to prove that the executable builds, and `Python Package Publish` with `testpypi` to rehearse the upload.

### 2. Publish

1. Tag the merged commit. The tag starts the three publishing workflows, and must equal `__version__`:

   ```bash
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```

2. Confirm that the three workflows pass and that [PyPI](https://pypi.org/project/devspec/) shows the version. The GitHub release must hold the wheel, the sdist, their checksums, `devspec.exe`, `devspec.exe.sha256`, and three WinGet manifests.
3. Add the release notes:

   ```bash
   gh release edit vX.Y.Z --title vX.Y.Z --notes-file docs/releases/X.Y.Z.md
   ```

### 3. Submit to the package managers

1. **WinGet.** Download the `devspec-winget-package` artifact and check its `manifests/s/SpecLabs/Devspec/X.Y.Z/` folder. Installing from a folder needs `winget settings --enable LocalManifestFiles` once, from an administrator terminal:

   ```powershell
   winget validate --manifest <folder>
   winget install --manifest <folder>
   ```

   Then open a pull request that adds the folder to `microsoft/winget-pkgs`.
2. **Homebrew.** Needs the [tap](#one-time-setup). Download the `devspec-homebrew-package` artifact, copy its formula into the tap, and check it:

   ```bash
   brew tap speclabs/tap
   cp Formula/devspec.rb "$(brew --repo speclabs/tap)/Formula/devspec.rb"
   brew audit --strict speclabs/tap/devspec
   brew install --build-from-source speclabs/tap/devspec
   brew test speclabs/tap/devspec
   ```

   Then commit and push from `$(brew --repo speclabs/tap)`. After the first publication, remove "not available yet" from `README.md` and `docs/setup-homebrew.md`.

### 4. Check

1. On a clean machine, install from each channel, then run `devspec --version`, and `devspec init` and `devspec doctor` in an empty folder.
2. Add an [upgrade fixture](../tests/fixtures/README.md) for the new version, so that the tests upgrade a real installation of it from now on.

## Try the commands with a real agent

The tests follow the written routes. Only this shows whether an agent can.

1. In a throwaway repository with a planted bug, run `investigate` then `quickfix`, one small work item from `story` to an accepted `review`, and a change request half way through another.
2. In each agent host you support, check that:
   - `/devspec-walkthrough How does this work?` starts the command, and the question reaches it. In Codex, type `$devspec-walkthrough`.
   - asking "what does devspec-commit do?" explains the command without running it.
3. Repeat step 2 with `--profile all`, where a host may read the skills of several others. Each command must keep its plain name.

## If something fails

- **The tag does not match the version.** The workflows stop before they build. Delete the tag, correct `__version__` on `main`, and tag again.
- **The Python or WinGet workflow failed on the GitHub release.** Both attach files to the same release and can collide while it is created. Run only the failed job again: `gh run rerun <run-id> --failed`. It uses the files that are already built, and PyPI ignores a file it already has. Do not run the whole Python workflow again: it builds new files, and PyPI refuses a different file for the same version.
- **The published package has a mistake.** Correct it in a new patch version.
- **The Homebrew workflow did not find the version.** It waits up to ten minutes for PyPI. Run `Homebrew Package Publish` by hand from the `vX.Y.Z` tag once PyPI has it.

## One-time setup

- **PyPI.** The trusted publisher of the `devspec` project must name the repository `speclabs/devspec` and the workflow `python-package-publish.yml`. Register the same one on TestPyPI before the first rehearsal.
- **WinGet.** The package identifier is `SpecLabs.Devspec`.
- **Homebrew.** Create the public repository `speclabs/homebrew-tap` with an empty `Formula/` folder. It does not exist yet.

## Workflows

| Workflow | Runs on | Produces | Publishes to |
|---|---|---|---|
| `python-package-ci.yml` | Push to `main`, pull request, manual | Tests on Ubuntu, macOS, and Windows with Python 3.11 and 3.14, and a checked wheel and sdist | Nothing |
| `python-package-publish.yml` | `v*` tag, manual | Wheel, sdist, and `devspec-python-package-checksums.txt` | PyPI and the GitHub release on a tag. TestPyPI when a manual run selects it |
| `winget-package-publish.yml` | `v*` tag, manual | `devspec.exe`, `devspec.exe.sha256`, and the WinGet manifests | The GitHub release on a tag |
| `homebrew-package-publish.yml` | `v*` tag, manual | `Formula/devspec.rb`, built from the PyPI sdist | Nothing |

- One job builds and tests with read-only permissions, and a second one publishes what it built.
- Third-party actions are pinned to a commit. Update the pin and its version comment together.
- The templates are in `packaging/`. The workflows replace their `REPLACE_WITH_*` placeholders and fail when one remains.
- The formula pins `setuptools`, because Homebrew builds without isolation. When `pyproject.toml` raises the minimum, update its URL and SHA-256 from the [files on PyPI](https://pypi.org/project/setuptools/#files).

## Build locally

```bash
uv run python -m unittest discover -s tests
uv build
uvx --from dist/devspec-X.Y.Z-py3-none-any.whl devspec --version
```

`uv build` builds the wheel from the sdist, which proves that `MANIFEST.in` ships the `devspec/` files.
