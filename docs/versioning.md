# Versioning and compatibility

devspec follows [semantic versioning](https://semver.org/) from 1.0.0. One version number covers both the `devspec` CLI and the framework files it installs. The [changelog](../CHANGELOG.md) records every release.

## What 1.x keeps stable

Within 1.x, a minor or patch release does not break any of the following. Changing one of them needs 2.0.0.

| Surface | Stable in 1.x |
|---|---|
| CLI commands | `init`, `doctor`, `diff`, `sync`, and `version`, with their current options. |
| Exit codes | `0` on success. `1` when `doctor` finds errors, when `diff` finds drift, or when `sync` finds conflicts. `2` when a command cannot run, such as a wrong option, a damaged install manifest, files a newer CLI installed, or `init` meeting files from another version. |
| Profiles | `all`, `copilot`, `codex`, `claude`, `cursor`, `gemini`, and `antigravity`, alone or several separated by commas. |
| Workflow commands | The 21 commands in `devspec/command-registry.md` keep their names, their wrappers keep their install locations, and each starts as `/devspec-<command>`, or as `$devspec-<command>` where the host starts skills with `$`. |
| Ownership | `init` and `sync` never overwrite project-owned files (`devspec/constitution.md`, `devspec/foundation/repository-state.md`, `devspec/architecture/overview.md`, `devspec/architecture/artifact-queue.md`), even with `--force`. In `AGENTS.md`, they change only the block between the devspec markers. `sync` changes your work-item and quickfix records only to apply a listed migration, and keeps their content. It deletes a file only with `--prune`, and then only a retired framework file nobody changed. |
| Record layout | Work items in `devspec/work-items/<id>/`, the `meta.md` keys and stage values, `## Revision <n>` / `### Pass <k>` sections, quickfixes in `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`, and attachments in each record's `docs/` folder. |
| Install manifest | `devspec/.install-manifest.json` with `schema_version` 1. |

## What can change in any release

- The wording of contracts, protocols, templates, and wrappers. These are framework-owned files that `sync` updates. A change never makes an existing record invalid.
- New workflow commands, new profiles, new optional `meta.md` keys, new templates, and new `doctor` checks.
- The text of CLI output and `doctor` messages. Scripts should rely on exit codes, not output text.
- The `devspec` Python modules. They are not a library API; use the CLI.

## Upgrades

- Any 1.x release upgrades any earlier 1.x installation with `devspec sync` and no manual steps. See [Upgrade devspec in a project](upgrade.md).
- Installations from 0.2.x and 0.3.x stay upgradable throughout 1.x. `sync` keeps their migrations, and tests upgrade real installations made by those published releases.
- When a release retires a framework file, `sync` keeps it and `diff` lists it as a retained obsolete file until you run `sync --prune` or delete it.

## Deprecation

A CLI option or workflow command is marked deprecated in the changelog and the docs for at least one minor release, and keeps working until the next major release.

## Python support

The CLI requires Python 3.11 or later. CI tests the oldest supported version and a current one on Windows, macOS, and Linux. A minor release may drop a Python version after its end of life; the changelog announces it.
