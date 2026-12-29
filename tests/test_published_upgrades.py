"""Upgrade real installations made by published devspec releases.

Each fixture zip is the unmodified output of `devspec init --profile all --repo-state existing` run
with the release's wheel from PyPI. See tests/fixtures/README.md for provenance and regeneration.
"""

from __future__ import annotations

import contextlib
import io
import re
import tempfile
import unittest
import zipfile
from pathlib import Path

from devspec import __version__
from devspec.cli import main
from devspec.framework import diff_framework, read_install_manifest


FIXTURES = Path(__file__).resolve().parent / "fixtures"
RETIRED_FINALIZE = (
    "devspec/contracts/devspec.finalize.md",
    ".agents/skills/devspec-finalize.md",
    ".claude/skills/devspec-finalize/SKILL.md",
    ".gemini/commands/devspec/finalize.toml",
    ".github/agents/devspec.finalize.agent.md",
    ".github/prompts/devspec.finalize.prompt.md",
)
# 1.0.0 replaced Copilot prompt files with skills and gave each Antigravity skill its own folder.
COMMANDS_0_3_0 = (
    "changerequest", "clarify", "codebase-structure", "coding-standards", "diagram", "extract", "implement",
    "projectcontext", "quickfix", "refine", "review", "rules", "story", "tasks", "techstack",
)
RETIRED_WRAPPERS = tuple(f".github/prompts/devspec.{name}.prompt.md" for name in COMMANDS_0_3_0) + tuple(
    f".agents/skills/devspec-{name}.md" for name in COMMANDS_0_3_0
) + tuple(f".gemini/commands/devspec/{name}.toml" for name in COMMANDS_0_3_0)  # they ran as /devspec:<command>
# 1.0.0 keeps the extraction progress in one record.
RETIRED_TEMPLATES = tuple(f"devspec/foundation/_template/{name}.md" for name in ("discovery-exclusions", "exploration-state", "extraction-coverage"))
RETIRED_TEMPLATES += ("devspec/work-items/_template/clarify.md",)  # it repeated decisions.md
RETIRED = RETIRED_FINALIZE + RETIRED_WRAPPERS + RETIRED_TEMPLATES

RELEASES_1_X = ("1.0.0", "1.0.1", "1.1.0")  # one fixture each
# Every stage and next command an open 1.0.0 record can hold; later 1.x releases added none. docs/versioning.md promises that they stay valid in 1.x.
WORK_ITEM_STATES_1_X = {
    "intake": ("story", "changerequest"),
    "refinement": ("refine", "changerequest"),
    "tasks": ("tasks", "refine", "changerequest"),
    "implementation": ("implement", "tasks", "changerequest"),
    "review": ("review", "implement", "changerequest"),
}
QUICKFIX_STATES_1_X = {"triage": ("quickfix", "investigate"), "routed": ("story",)}


def extract(version: str, target: Path) -> None:
    with zipfile.ZipFile(FIXTURES / f"install-{version}-all.zip") as archive:
        archive.extractall(target)


def run_cli(arguments: list[str]) -> tuple[int, str]:
    output = io.StringIO()
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        code = main(arguments)
    return code, output.getvalue()


class PublishedReleaseUpgradeTests(unittest.TestCase):
    def assert_upgrades_cleanly(self, target: Path) -> str:
        """Preview, apply, and validate an upgrade; return the sync output."""
        root = str(target)
        before = {path: path.read_bytes() for path in target.rglob("*") if path.is_file()}
        code, preview = run_cli(["sync", "--target", root, "--profile", "all", "--dry-run"])
        self.assertEqual(0, code, preview)
        after_preview = {path: path.read_bytes() for path in target.rglob("*") if path.is_file()}
        self.assertEqual(before, after_preview, "a dry run must not write")

        code, output = run_cli(["sync", "--target", root, "--profile", "all"])
        self.assertEqual(0, code, output)
        self.assertNotIn("Sync conflicts", output)

        code, report = run_cli(["doctor", "--target", root, "--profile", "all"])
        self.assertEqual(0, code, report)
        self.assertEqual(__version__, read_install_manifest(target)["devspec_version"])

        drift = diff_framework(target, "all")
        for key in ("profile", "missing", "modified", "stale"):
            self.assertEqual([], drift[key], f"{key} after upgrade")
        code, again = run_cli(["sync", "--target", root, "--profile", "all", "--dry-run"])
        self.assertEqual(0, code, again)
        self.assertNotIn("Files that would be written", again, "a second sync must have nothing left to do")
        return output

    def test_untouched_0_3_0_install_upgrades_in_one_sync(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            extract("0.3.0", target)
            self.assertEqual("0.3.0", read_install_manifest(target)["devspec_version"])
            self.assert_upgrades_cleanly(target)
            obsolete = diff_framework(target, "all")["obsolete"]
            self.assertEqual(sorted(RETIRED), sorted(obsolete))
            for path in RETIRED:
                self.assertTrue((target / path).is_file(), f"sync must never delete {path}")
            code, output = run_cli(["sync", "--target", str(target), "--profile", "all", "--prune"])
            self.assertEqual(0, code, output)
            self.assertEqual([], [path for path in RETIRED if (target / path).exists()], "--prune removes every untouched retired file")
            # Gemini CLI renames a command that shares its name with a skill, so none may stay behind.
            self.assertFalse((target / ".gemini").exists())
            self.assertTrue((target / ".agents/skills/devspec-story/SKILL.md").is_file())

    def test_0_3_0_install_with_work_in_progress_migrates_every_record(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            extract("0.3.0", target)
            template = target / "devspec/work-items/_template"
            meta = (template / "meta.md").read_text(encoding="utf-8").replace("<yyyy-mm-dd>", "2026-11-01")

            waiting = target / "devspec/work-items/WI-001-checkout"
            waiting.mkdir()
            (waiting / "meta.md").write_text(
                meta.replace("<id>", "WI-001")
                .replace("stage: intake", "stage: finalization")
                .replace("finalized_revision: none", "finalized_revision: 1")
                .replace("next: devspec.story", "next: devspec.finalize"),
                encoding="utf-8",
            )
            brief = (template / "finalize.md").read_text(encoding="utf-8").replace("<n>", "1")
            (waiting / "finalize.md").write_text(brief, encoding="utf-8")

            building = target / "devspec/work-items/WI-002-refund"
            building.mkdir()
            (building / "meta.md").write_text(
                meta.replace("<id>", "WI-002")
                .replace("stage: intake", "stage: implementation")
                .replace("scope_revision: 1", "scope_revision: 2")
                .replace("finalized_revision: none", "finalized_revision: 2")
                .replace("planned_revision: none", "planned_revision: 2")
                .replace("resume: none", "resume: devspec.finalize")
                .replace("next: devspec.story", "next: devspec.implement"),
                encoding="utf-8",
            )
            for name in ("tasks.md", "implement.md"):
                (building / name).write_text((template / name).read_text(encoding="utf-8").replace("<n>", "2"), encoding="utf-8")

            quickfix = "# QF-009 Fix the typo\n\nDone.\n"
            (target / "devspec/quickfixes/QF-009-typo.md").write_text(quickfix, encoding="utf-8")
            constitution = (target / "devspec/constitution.md").read_text(encoding="utf-8") + "\n| CP-001 | keep me |\n"
            (target / "devspec/constitution.md").write_text(constitution, encoding="utf-8")

            code, report = run_cli(["doctor", "--target", str(target), "--profile", "all"])
            self.assertEqual(1, code)
            self.assertIn("run devspec sync", report)

            output = self.assert_upgrades_cleanly(target)
            self.assertIn("Work-item values renamed", output)
            self.assertIn("Quickfix records moved", output)
            self.assertIn("Work-item records wrapped", output)

            first = (waiting / "meta.md").read_text(encoding="utf-8")
            self.assertIn("stage: tasks\n", first)
            self.assertIn("next: devspec.tasks\n", first)
            self.assertNotIn("finalized_revision", first)
            second = (building / "meta.md").read_text(encoding="utf-8")
            self.assertIn("resume: devspec.tasks\n", second)
            self.assertIn("planned_revision: 2\n", second)
            self.assertNotIn("finalized_revision", second)

            wrapped = (waiting / "finalize.md").read_text(encoding="utf-8")
            self.assertTrue(wrapped.startswith("# Finalization\n\n## Revision 1\n\n### Pass 1\n"), wrapped[:120])
            self.assertIn("\n#### Readiness\n", wrapped)
            for name in ("tasks.md", "implement.md"):
                self.assertIn("## Revision 2\n\n### Pass 1\n", (building / name).read_text(encoding="utf-8"))

            self.assertFalse((target / "devspec/quickfixes/QF-009-typo.md").exists())
            self.assertEqual(quickfix, (target / "devspec/quickfixes/QF-009-typo/quickfix.md").read_text(encoding="utf-8"))
            self.assertEqual(constitution, (target / "devspec/constitution.md").read_text(encoding="utf-8"))

    def test_untouched_1_x_install_upgrades_in_one_sync(self) -> None:
        for version in RELEASES_1_X:
            with self.subTest(version), tempfile.TemporaryDirectory() as raw:
                target = Path(raw)
                extract(version, target)
                self.assertEqual(version, read_install_manifest(target)["devspec_version"])
                self.assert_upgrades_cleanly(target)
                self.assertEqual([], diff_framework(target, "all")["obsolete"], "list here each file that a later release retires")

    def test_1_x_install_with_work_in_progress_keeps_every_record(self) -> None:
        for version in RELEASES_1_X:
            with self.subTest(version):
                self.assert_keeps_every_record(version)

    def assert_keeps_every_record(self, version: str) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            extract(version, target)
            devspec = target / "devspec"
            template = devspec / "work-items/_template"
            meta = (template / "meta.md").read_text(encoding="utf-8")
            quickfix = (devspec / "quickfixes/_template.md").read_text(encoding="utf-8")

            def fill(text: str, identifier: str, stage: str, run: str, resume: str, following: str) -> str:
                values = {"id": identifier, "stage": stage, "run": run, "resume": resume, "next": following, "updated": "2026-12-29"}
                for key, value in values.items():
                    text, count = re.subn(rf"(?m)^{key}: .*$", f"{key}: {value}", text, count=1)
                    self.assertEqual(1, count, key)
                return text

            def states(open_states: dict[str, tuple[str, ...]], closed: tuple[str, ...]):
                for stage, commands in open_states.items():
                    for command in commands:
                        yield stage, "active", "none", f"devspec.{command}"
                        yield stage, "blocked", f"devspec.{command}", "devspec.clarify"
                for stage in closed:
                    yield stage, "complete", "none", "none"

            records: list[Path] = []

            def write(path: Path, text: str) -> None:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(text.encode())
                records.append(path)

            for number, state in enumerate(states(WORK_ITEM_STATES_1_X, ("complete", "withdrawn")), start=1):
                folder = devspec / f"work-items/{number}-checkout"
                identifier = str(number) if version == "1.0.0" else folder.name  # 1.0.1 settled on the full name
                write(folder / "meta.md", fill(meta, identifier, *state).replace("scope_revision: 1", "scope_revision: 2").replace("planned_revision: none", "planned_revision: 1"))
                for name in ("story", "decisions", "tasks", "implement", "review"):
                    text = (template / f"{name}.md").read_text(encoding="utf-8")
                    write(folder / f"{name}.md", text.replace("<n>", "1").replace("<k>", "1"))
                write(folder / "docs/index.md", "# Attachments\n")
            for number, state in enumerate(states(QUICKFIX_STATES_1_X, ("routed", "complete", "withdrawn")), start=1):
                name = f"QF-{number:03}-typo"
                write(devspec / f"quickfixes/{name}/quickfix.md", fill(quickfix, name, *state))
            for name in ("constitution.md", "foundation/repository-state.md", "architecture/overview.md", "architecture/artifact-queue.md"):
                write(devspec / name, (devspec / name).read_text(encoding="utf-8") + "\nOur own note.\n")
            write(devspec / "foundation/rules.md", "# Rules\n\nOur own rules.\n")
            agents = target / "AGENTS.md"
            house = "# House rules\n\n- Never touch production.\n\n"
            agents.write_text(house + agents.read_text(encoding="utf-8"), encoding="utf-8")

            before = {path: path.read_bytes() for path in records}
            self.assert_upgrades_cleanly(target)
            code, output = run_cli(["sync", "--target", str(target), "--profile", "all", "--force", "--prune"])
            self.assertEqual(0, code, output)
            for path, content in before.items():
                self.assertEqual(content, path.read_bytes(), path.relative_to(target).as_posix())
            self.assertTrue(agents.read_text(encoding="utf-8").startswith(house))

    def test_untouched_0_2_0_install_upgrades_in_one_sync(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            extract("0.2.0", target)
            # A finished work item in the table format of 0.2.x is history, not an error.
            folder = target / "devspec/work-items/WI-001-checkout"
            folder.mkdir()
            old = (target / "devspec/work-items/_template/meta.md").read_bytes()
            (folder / "meta.md").write_bytes(old)
            self.assert_upgrades_cleanly(target)
            self.assertEqual(old, (folder / "meta.md").read_bytes())
            self.assertIn("work item WI-001-checkout was written by an early release", run_cli(["doctor", "--target", str(target)])[1])
            obsolete = diff_framework(target, "all")["obsolete"]
            for path in ("GEMINI.md", "devspec/adapters/README.md", ".agents/rules/devspec-workflow.md"):
                self.assertIn(path, obsolete)
                self.assertTrue((target / path).is_file(), f"sync must never delete {path}")


if __name__ == "__main__":
    unittest.main()
