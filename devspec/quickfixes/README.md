# Quickfix Records

Each accepted quickfix has its own folder, `QF-<number>-<slug>/`. Its `quickfix.md` preserves scope, checkpoint, the cause `devspec.investigate` proved when it ran, validation, and outcome; `docs/` appears only when the developer supplied attachments.

A record from an earlier release that is still a flat `QF-<number>-<slug>.md` file is moved into its folder by `devspec sync`.
