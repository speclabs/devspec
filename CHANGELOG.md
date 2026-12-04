# Changelog

devspec follows [semantic versioning](https://semver.org/) from 1.0.0. [Versioning and compatibility](docs/versioning.md) defines what a version number promises.

## 1.0.0 - Unreleased

devspec 1.0.0 is the first stable release. It includes every change made since 0.3.0; no 0.4.0 was published.

### Upgrading

- **From 0.3.x:** upgrade the CLI, then run `devspec sync --target . --profile <profile>` once and remove the retired `devspec.finalize` files. See [Upgrade from devspec 0.3.x](docs/setup-lifecycle.md#upgrade-from-devspec-03x).
- **From 0.2.x:** one `sync` applies every change since 0.2.x. See [Upgrade from devspec 0.2.x](docs/setup-lifecycle.md#upgrade-from-devspec-02x).
- **Manual copy:** apply the record moves listed in [Update manually](docs/manual-copy.md#5-update-manually).

### Breaking changes

- The CLI requires Python 3.11 or later. Python 3.10 reached end of life in October 2026.
- `devspec.finalize` is merged into `devspec.tasks`. The work-item route is now `devspec.story → devspec.refine → devspec.tasks → devspec.implement → devspec.review`. `devspec.tasks` writes the readiness brief (`finalize.md`), the validation plan, and the task list (`tasks.md`) in one run.
- The `finalization` stage and the `finalized_revision` meta key are retired; `planned_revision` is the single planning stamp.
- Each `finalize.md`, `tasks.md`, `implement.md`, and `review.md` holds one `## Revision <n>` section per scope revision, with a `### Pass <k>` for each run, newest first.
- A quickfix record moved from `devspec/quickfixes/QF-<number>-<slug>.md` to `devspec/quickfixes/QF-<number>-<slug>/quickfix.md`.

`devspec sync` migrates all of these in existing repositories, and `devspec doctor` reports any record that still needs it.

### Added

- **Attachments.** Each work item and quickfix can keep the mockups, documents, and emails a developer supplies in its own `docs/` folder, governed by `devspec/protocols/attachments.xml`. A file supplied during `devspec.implement` shapes the current task after one confirmation that traces each item to an approved criterion.
- **Visual samples.** When the choices of a question differ in something a screen shows, each choice gets an illustrative sample. The project default lives in the new `devspec/foundation/preferences.md` (`off`, `on`, or `ask-per-story`), and `devspec.refine` records a per-story override in `meta.md` `visual_samples`.
- `devspec.clarify` finds a blocked work item, quickfix, or foundation record from its ID or command name, or lists every blocked record.

### Changed

- A new story creates only `story.md`, `meta.md`, and `decisions.md`; each later record is created by the command that first writes it.
- A new quickfix record starts at `next: devspec.quickfix`, a registered command.
- Three prompt audits and an end-to-end review gave every rule in the contracts and protocols a single owner and made every command declare each file it writes.

### Fixed

- Handovers between commands: a blocked plan correction resumes `devspec.tasks`, a blocker never changes a task's status, a quickfix resumes from `last`, and `devspec.projectcontext` resumes after `devspec.clarify`.
- The security gate requires the developer's confirmation for readiness and the reviewer's for acceptance.
- A routed quickfix is closed when `devspec.story` creates its work item.

## Earlier releases

Releases before 1.0.0 are tagged `v0.1.0` through `v0.3.0` in Git.
