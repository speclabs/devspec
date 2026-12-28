from __future__ import annotations

import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from devspec import __version__


ROOT = Path(__file__).resolve().parents[1]
WORKFLOWS = ROOT / ".github" / "workflows"


class ReleaseMetadataTests(unittest.TestCase):
    def test_pyproject_reads_the_single_cli_version(self) -> None:
        pyproject = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
        self.assertIn('dynamic = ["version"]', pyproject)
        self.assertIn('version = {attr = "devspec.__version__"}', pyproject)
        self.assertNotIn('\nversion = "', pyproject)

    def test_release_tag_must_match_package_version(self) -> None:
        command = [sys.executable, str(ROOT / "scripts" / "verify_release_version.py")]
        matching = subprocess.run([*command, "--tag", f"v{__version__}"], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(0, matching.returncode, matching.stderr)
        mismatched = subprocess.run([*command, "--tag", "v9.9.9"], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(2, mismatched.returncode)
        self.assertIn("does not match package version", mismatched.stderr)
        unprefixed = subprocess.run([*command, "--tag", __version__], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(2, unprefixed.returncode)
        self.assertIn("must start with 'v'", unprefixed.stderr)

    def test_the_version_has_a_changelog_section_and_release_notes(self) -> None:
        changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
        self.assertRegex(changelog, rf"(?m)^## {re.escape(__version__)} - (Unreleased|\d{{4}}-\d{{2}}-\d{{2}})$")
        self.assertTrue((ROOT / f"docs/releases/{__version__}.md").is_file())
        self.assertIn(f"docs/releases/{__version__}.md", (ROOT / "README.md").read_text(encoding="utf-8"))

    def test_release_templates_are_parameterized(self) -> None:
        winget = ROOT / "packaging" / "winget"
        for name in ("SpecLabs.Devspec.yaml", "SpecLabs.Devspec.installer.yaml", "SpecLabs.Devspec.locale.en-US.yaml"):
            with self.subTest(manifest=name):
                text = (winget / name).read_text(encoding="utf-8")
                self.assertIn("PackageIdentifier: SpecLabs.Devspec", text)
                self.assertIn("PackageVersion: REPLACE_WITH_VERSION", text)
                self.assertIn("ManifestVersion:", text)
        installer = (winget / "SpecLabs.Devspec.installer.yaml").read_text(encoding="utf-8")
        homebrew = (ROOT / "packaging" / "homebrew" / "devspec.rb").read_text(encoding="utf-8")
        self.assertIn("REPLACE_WITH_RELEASE_URL", installer)
        self.assertIn("REPLACE_WITH_RELEASE_SHA256", installer)
        self.assertIn('url "REPLACE_WITH_SDIST_URL"', homebrew, "The formula builds from the PyPI sdist, whose checksum is stable")
        self.assertIn("REPLACE_WITH_RELEASE_SHA256", homebrew)
        self.assertIn('resource "setuptools"', homebrew, "Homebrew builds without isolation and needs the build backend")

    def test_release_workflows_generate_and_publish_artifacts(self) -> None:
        python_publish = (WORKFLOWS / "python-package-publish.yml").read_text(encoding="utf-8")
        winget_publish = (WORKFLOWS / "winget-package-publish.yml").read_text(encoding="utf-8")
        homebrew_publish = (WORKFLOWS / "homebrew-package-publish.yml").read_text(encoding="utf-8")
        for workflow in (python_publish, winget_publish, homebrew_publish):
            self.assertIn("verify_release_version.py", workflow)
            self.assertNotIn("devspec-lite", workflow)
        self.assertIn("devspec-python-package-checksums.txt", python_publish)
        self.assertIn("uv publish dist/*.tar.gz dist/*.whl", python_publish)
        self.assertIn("Get-FileHash", winget_publish)
        self.assertIn("devspec.exe.sha256", winget_publish)
        self.assertIn("REPLACE_WITH_RELEASE_SHA256", winget_publish)
        self.assertIn("curl -fsSL", homebrew_publish)
        self.assertIn("https://pypi.org/pypi/devspec/${version}/json", homebrew_publish)
        self.assertIn("REPLACE_WITH_SDIST_URL", homebrew_publish)
        self.assertIn("REPLACE_WITH_RELEASE_SHA256", homebrew_publish)
        # A dispatch input interpolated straight into a run script is a script-injection path.
        self.assertNotIn("${{ inputs.version }}\"", homebrew_publish)

    def test_third_party_actions_are_pinned_to_a_commit(self) -> None:
        for path in sorted(WORKFLOWS.glob("*.yml")):
            for owner, reference in re.findall(r"uses: ([\w.-]+)/[\w./-]+@(\S+)", path.read_text(encoding="utf-8")):
                with self.subTest(workflow=path.name, owner=owner):
                    if owner != "actions":
                        self.assertRegex(reference, r"^[0-9a-f]{40}$", "a moved tag would run with this workflow's permissions")

    def test_a_job_that_builds_never_holds_publishing_permissions(self) -> None:
        for path in sorted(WORKFLOWS.glob("*.yml")):
            head, *jobs = re.split(r"^  (?=[\w-]+:\n    name: )", path.read_text(encoding="utf-8"), flags=re.MULTILINE)
            self.assertIn("permissions:\n  contents: read\n", head, path.name)
            self.assertNotIn(": write", head, path.name)
            self.assertTrue(jobs, path.name)
            for job in jobs:
                with self.subTest(workflow=path.name, job=job.split(":")[0]):
                    if ": write" in job:
                        for command in ("uv build", "uv run", "pyinstaller", "actions/checkout"):
                            self.assertNotIn(command, job)

    def test_pypi_publish_is_limited_to_release_tags(self) -> None:
        python_publish = (WORKFLOWS / "python-package-publish.yml").read_text(encoding="utf-8")
        step = python_publish[python_publish.index("- name: Publish Python package to PyPI"):]
        self.assertIn("if: github.event_name == 'push' && startsWith(github.ref, 'refs/tags/v')", step.split("\n", 2)[1])

    def test_the_checksum_list_can_be_checked_where_it_is_downloaded(self) -> None:
        # `uv build` also writes dist/.gitignore, which the artifact upload leaves out. A list that named
        # it, or that held paths under dist/, would fail the check and stop every release.
        workflow = (WORKFLOWS / "python-package-publish.yml").read_text(encoding="utf-8")
        create = re.search(r"working-directory: dist\n +run: (sha256sum -- .*)\n", workflow).group(1)
        check = re.search(r"working-directory: dist\n +run: (sha256sum --check .*)\n", workflow).group(1)
        bash = shutil.which("bash")
        if not bash or subprocess.run([bash, "-c", "command -v sha256sum"], capture_output=True).returncode:
            self.skipTest("needs bash and sha256sum")
        with tempfile.TemporaryDirectory() as raw:
            built, downloaded = Path(raw) / "built", Path(raw) / "downloaded"
            built.mkdir()
            downloaded.mkdir()
            for name in ("devspec-1.0.0.tar.gz", "devspec-1.0.0-py3-none-any.whl", ".gitignore"):
                (built / name).write_text(name, encoding="utf-8")
            subprocess.run([bash, "-c", create], cwd=built, check=True)
            for path in built.iterdir():
                if not path.name.startswith("."):
                    shutil.copy2(path, downloaded)
            result = subprocess.run([bash, "-c", check], cwd=downloaded, capture_output=True, text=True)
            self.assertEqual(0, result.returncode, result.stdout + result.stderr)
            self.assertEqual(2, result.stdout.count(": OK"))


if __name__ == "__main__":
    unittest.main()
