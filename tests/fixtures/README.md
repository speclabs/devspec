# Published-release install fixtures

`tests/test_published_upgrades.py` upgrades these installations with the current CLI. Each zip is the unmodified output of one published release's wheel from PyPI, run against an empty directory:

| Fixture | Release wheel | Wheel SHA-256 (PyPI) | Command |
|---|---|---|---|
| `install-0.2.0-all.zip` | `devspec-0.2.0-py3-none-any.whl` | `ce512eea62e74f952f49b6997242fb5f5d1e99f258f7f9ac214764bc75731b9a` | `devspec init --target <dir> --profile all --repo-state existing` |
| `install-0.3.0-all.zip` | `devspec-0.3.0-py3-none-any.whl` | `615894ec8792c524ca64d44a6425412d8606ba9a1c7b422fcce3230da47d463d` | `devspec init --target <dir> --profile all --repo-state existing` |
| `install-1.0.0-all.zip` | `devspec-1.0.0-py3-none-any.whl` | `7c68dddd89a1ba8a88db666f33b62dd9310d37485e2b5232e439d87094639f0a` | `devspec init --target <dir> --profile all --repo-state existing` |
| `install-1.0.1-all.zip` | `devspec-1.0.1-py3-none-any.whl` | `01191eb4aed37dd4035138b92b7bde8eb141feaf0cac29f6afbef82672962605` | `devspec init --target <dir> --profile all --repo-state existing` |
| `install-1.1.0-all.zip` | `devspec-1.1.0-py3-none-any.whl` | `f06c84ad951076af3cc7e5b506694754793bd403dd5264b8fe52e4369dad42fb` | `devspec init --target <dir> --profile all --repo-state existing` |

The installs are zipped so that their `AGENTS.md`, `.claude/`, `.github/`, and other agent files are not picked up as instructions for this repository.

Do not edit a fixture. The tests add any work in progress to a temporary copy. To add a fixture for a new release, install that release's published wheel, for example with `uvx --from devspec==X.Y.Z devspec init --target <empty dir> --profile all --repo-state existing`, zip the directory's contents, add a row here, and add the version to `RELEASES_1_X` in the test file, which runs every 1.x test for it.
