# Manage an installation

Use this page after [setup](quickstart.md) to check an installation, or to add or remove an agent host. To move to a newer version, see [Upgrade devspec in a project](upgrade.md). A manual copy has [its own steps](manual-copy.md#5-update-a-manual-copy).

![Install and upgrade with the CLI](assets/maintenance-flow.svg)

Run every command in the project's root folder, or add `--target <path>` to name another one. Without an installed CLI, type `uvx devspec@latest` instead of `devspec`.

## CLI commands

| Command | What it does |
|---|---|
| `devspec init --repo-state <new\|existing> --profile <hosts>` | Installs the framework, or adds an agent host to it |
| `devspec doctor` | Checks the installed files and saved records. Writes nothing |
| `devspec diff` | Lists the files that differ from this version. Writes nothing |
| `devspec sync` | Updates the files to this version. `--dry-run` previews, `--prune` also deletes retired files, and `--force` replaces framework files you changed |
| `devspec --version` | Shows the version of the CLI |

`<hosts>` is `all`, or one or more of `copilot`, `codex`, `claude`, `cursor`, `gemini`, and `antigravity` separated by commas. `init` defaults to `all`. The other commands use the hosts you installed. Name only the hosts your team uses: some editors read the skill folder of more than one host, and then list a command twice.

A script can rely on the [exit codes](versioning.md#what-1x-keeps-stable).

## Add an agent host

Run `init` with the new host. The ones already installed stay:

```powershell
devspec init --repo-state existing --profile codex
```

When it says that the files are from another version, [upgrade](upgrade.md) first.

## Remove an agent host

Name the hosts to keep. Preview first, then run it without `--dry-run`:

```powershell
devspec sync --profile claude,codex --prune --dry-run
devspec sync --profile claude,codex --prune
```

## Check an installation

Run `devspec doctor` when a command does not behave as described. It reports as errors:

- a framework file that is missing, or a contract, protocol, or host file someone changed. Restore it with `devspec sync --force`, and record your own rules with `/devspec-rules`.
- a work item or quickfix saved in a state no command accepts, such as a misspelled stage.
- a record from an older release that `sync` still has to convert.

Warnings are for a person to look at, such as a changed template, or an ID that two branches both used.

## Who owns which file

| Files | Owner | On `init` and `sync` |
|---|---|---|
| `devspec/contracts/`, `devspec/protocols/`, templates, and the files of your agent hosts | devspec | Updated. A file you changed is never replaced without `--force` |
| `devspec/constitution.md`, `devspec/foundation/repository-state.md`, `devspec/architecture/overview.md`, `devspec/architecture/artifact-queue.md` | You | Created once, then never replaced, even with `--force` |
| Work items, quickfixes, and foundation records | You | Kept. `sync` only converts the format of older ones |
| `AGENTS.md` | Both | Only the block between `<!-- devspec:start -->` and `<!-- devspec:end -->` changes |

Commit all of them, including `devspec/.install-manifest.json`: `sync` uses it to tell an outdated file from one you changed.

Attachments are committed with their record. For large binary files consider Git LFS. When `.gitattributes` forces text conversion on every file, exempt them with `devspec/**/docs/** -text`.
