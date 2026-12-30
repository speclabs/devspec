# Contributing to devspec

Thank you for helping improve devspec. This page covers what a pull request needs.

## Before you start: sign the CLA

Every contributor accepts the [Contributor License Agreement](CLA.md) once, on their first pull request. A check on the pull request asks you to sign: add a comment of its own that says exactly

```
I have read the CLA Document and I hereby sign the CLA
```

The pull request can be merged once the person who opened it and every other author of its commits have signed. An AI agent does not sign: you sign for the work it did for you.

## Opening a pull request

1. Fork the repository and create a branch from `main`.
2. Keep each pull request to one change.
3. In the description, say what changed and why, and which checks you ran.
4. Make sure the tests pass.

## Test

```
uv run python -m unittest discover -s tests
```

To change the website, follow the [website guide](website/README.md).

## Reporting a security issue

[Report it privately on GitHub](https://github.com/speclabs/devspec/security/advisories/new) instead of opening a public issue, so the problem can be fixed before it is known.
