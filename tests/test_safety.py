"""The installer must never lose a team's own text, and must say plainly what is wrong."""

from __future__ import annotations

import contextlib
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest import mock

from devspec.cli import main
from devspec.framework import BLOCK_END, BLOCK_START, MANIFEST_PATH, _digest, doctor, doctor_warnings, install_framework, parse_profile, read_install_manifest

FIXTURES = Path(__file__).resolve().parent / "fixtures"
_INSTALLED = tempfile.TemporaryDirectory()
HOUSE = "# House rules\n\n- Never touch production.\n"
META = "---\nid: 7-export\nstage: {stage}\nrun: {run}\nscope_revision: {scope}\nplanned_revision: {planned}\nresume: none\nnext: {next}\n---\n"


class SafetyTestCase(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.target = Path(folder.name).resolve()

    def cli(self, command: str, *arguments: str) -> tuple[int, str]:
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            code = main([command, "--target", str(self.target), *arguments])
        return code, output.getvalue()

    def init(self, profile: str = "codex", state: str = "existing", *extra: str) -> tuple[int, str]:
        if extra or any(self.target.iterdir()):
            return self.cli("init", "--profile", profile, "--repo-state", state, *extra)
        # Most tests only need an installed repository, so each one is really installed once and then copied.
        original = Path(_INSTALLED.name) / f"{profile}-{state}"
        if not original.is_dir():
            original.mkdir()
            install_framework(original, profile, state)
        shutil.copytree(original, self.target, dirs_exist_ok=True)
        return 0, ""

    @property
    def agents(self) -> Path:
        return self.target / "AGENTS.md"

    def record(self, name: str, digest: str, key: str = "files") -> None:
        """Change the digest the manifest holds for a file, as another version would have."""
        path = self.target / MANIFEST_PATH
        manifest = json.loads(path.read_text(encoding="utf-8"))
        next(entry for entry in manifest[key] if entry["path"] == name)["sha256"] = digest
        path.write_text(json.dumps(manifest), encoding="utf-8")

    def write_meta(self, stage: str = "tasks", run: str = "active", scope: str = "1", planned: str = "none", next_action: str = "devspec.tasks", name: str = "7-export") -> None:
        meta = self.target / f"devspec/work-items/{name}/meta.md"
        meta.parent.mkdir(parents=True, exist_ok=True)
        meta.write_text(META.format(stage=stage, run=run, scope=scope, planned=planned, next=next_action), encoding="utf-8")


class SharedFileTests(SafetyTestCase):
    def test_init_keeps_a_teams_own_agents_file(self) -> None:
        for extra in ((), ("--force",)):
            with self.subTest(extra=extra):
                self.agents.write_bytes(HOUSE.replace("\n", "\r\n").encode())
                self.assertEqual(0, self.init("codex", "existing", *extra)[0])
                raw = self.agents.read_bytes().decode()
                self.assertTrue(raw.startswith(HOUSE.replace("\n", "\r\n")), "the team's text and line endings stay")
                self.assertEqual(1, raw.count(BLOCK_START))
                self.assertNotIn("\n", raw.replace("\r\n", ""))
                self.assertEqual([], doctor(self.target, "codex"))
                self.assertIn("No devspec differences found.", self.cli("diff")[1])

    def test_sync_updates_only_the_block(self) -> None:
        self.init()
        stale = f"{BLOCK_START}\nfrom an earlier version\n{BLOCK_END}"
        self.agents.write_text(f"{HOUSE}\n{stale}\n\nAfter the block.\n", encoding="utf-8")
        self.record("AGENTS.md", _digest(stale))
        self.assertEqual(0, self.cli("sync")[0])
        text = self.agents.read_text(encoding="utf-8")
        self.assertTrue(text.startswith(HOUSE) and text.endswith("\n\nAfter the block.\n"))
        self.assertNotIn("from an earlier version", text)
        self.assertIn("read and execute `devspec/contracts/devspec.<command>.md`", text)

    def test_a_changed_block_is_a_conflict_and_force_replaces_only_the_block(self) -> None:
        self.init()
        text = self.agents.read_text(encoding="utf-8").replace("## devspec", "## devspec, our way")
        self.agents.write_text(HOUSE + text, encoding="utf-8")
        code, output = self.cli("sync")
        self.assertEqual(0, code, "nothing newer to deliver, so the change stays")
        self.assertIn("Files kept with your changes:\n- AGENTS.md", output)
        self.record("AGENTS.md", "0" * 64)
        code, output = self.cli("sync")
        self.assertEqual(1, code)
        self.assertIn("AGENTS.md has local changes", output)
        self.assertEqual(0, self.cli("sync", "--force")[0])
        text = self.agents.read_text(encoding="utf-8")
        self.assertTrue(text.startswith(HOUSE))
        self.assertNotIn("our way", text)

    def test_a_shared_file_devspec_cannot_understand_is_never_overwritten(self) -> None:
        for name, content in (("not UTF-8", HOUSE.encode("utf-16")), ("half a block", f"{HOUSE}{BLOCK_START}\n".encode()), ("two blocks", f"{BLOCK_START}\na\n{BLOCK_END}\n{BLOCK_START}\nb\n{BLOCK_END}\n".encode())):
            for command in (("init", "--profile", "codex", "--repo-state", "existing"), ("sync", "--profile", "codex")):
                with self.subTest(name=name, command=command[0]):
                    self.agents.write_bytes(content)
                    self.assertNotEqual(0, self.cli(*command, "--force")[0])
                    self.assertEqual(content, self.agents.read_bytes())

    def test_a_published_install_with_house_rules_upgrades_and_keeps_them(self) -> None:
        with zipfile.ZipFile(FIXTURES / "install-0.3.0-all.zip") as archive:
            archive.extractall(self.target)
        with self.agents.open("ab") as stream:
            stream.write(b"\n## House rules\n\n- Never touch production.\n")
        self.write_meta("finalization", next_action="devspec.finalize")
        code, output = self.cli("sync")
        self.assertEqual(0, code, output)
        text = self.agents.read_text(encoding="utf-8")
        self.assertTrue(text.startswith("## House rules\n\n- Never touch production.\n"))
        self.assertNotIn("devspec/contracts/devspec.story.md", text, "the old command list must not stay beside the new sentence")
        self.assertEqual(1, text.count("read and execute `devspec/contracts/devspec.<command>.md`"))
        self.assertNotIn("devspec.finalize", text)
        self.assertIn("stage: tasks", (self.target / "devspec/work-items/7-export/meta.md").read_text(encoding="utf-8"))
        self.assertEqual([], doctor(self.target, "all"))


class ExactTextTests(SafetyTestCase):
    SHAPES = {
        "empty": "", "byte order mark": "\ufeff" + HOUSE, "no final newline": HOUSE.rstrip("\n"), "blank lines at the end": HOUSE + "\n\n",
        "indented first line": "    code\n\ntext\n", "one CRLF line": "# Rules\r\none\ntwo\n", "Windows line endings": HOUSE.replace("\n", "\r\n"),
    }

    def test_every_byte_around_the_block_stays(self) -> None:
        for name, text in self.SHAPES.items():
            with self.subTest(name):
                self.agents.write_bytes(text.encode())
                self.assertEqual(0, self.init("codex,cursor")[0])
                self.assertTrue(self.agents.read_bytes().startswith(text.encode()))
                if text:
                    self.assertIn(f"\n\n{BLOCK_START}", self.agents.read_text(encoding="utf-8"), "a blank line keeps the block a paragraph of its own")
                self.assertEqual(0, self.cli("sync")[0])
                self.assertEqual(0, self.cli("sync", "--profile", "cursor", "--prune")[0])
                after = self.agents.read_bytes() if self.agents.exists() else b""
                self.assertIn(after, (text.encode(), text.encode() + b"\n"), "only a missing final newline may be added")

    def test_prune_keeps_a_file_whose_block_was_changed_or_repeated(self) -> None:
        self.init("codex,cursor")
        block = self.agents.read_text(encoding="utf-8")
        for name, text in (("changed", block.replace("## devspec", "## ours")), ("a second block", f"{block}\n{BLOCK_START}\nour own text\n{BLOCK_END}\n")):
            with self.subTest(name):
                self.agents.write_text(text, encoding="utf-8")
                self.init("codex,cursor")
                self.assertEqual(0, self.cli("sync", "--profile", "cursor", "--prune")[0])
                self.assertEqual(text, self.agents.read_text(encoding="utf-8"))
                self.agents.write_text(block, encoding="utf-8")
                self.init("codex,cursor")

    def test_an_edited_old_instruction_line_is_kept(self) -> None:
        with zipfile.ZipFile(FIXTURES / "install-0.3.0-all.zip") as archive:
            archive.extractall(self.target)
        text = self.agents.read_text(encoding="utf-8")
        edited = text.replace("switching among multiple stories.", "switching among multiple stories. NEVER push to main without approval.")
        self.assertNotEqual(text, edited)
        self.agents.write_text(edited, encoding="utf-8")
        code, output = self.cli("sync")
        self.assertEqual(0, code, output)
        self.assertIn("NEVER push to main without approval.", self.agents.read_text(encoding="utf-8"))

    def test_a_failed_write_leaves_the_old_file(self) -> None:
        self.agents.write_text(HOUSE, encoding="utf-8")
        with mock.patch("devspec.records.os.replace", side_effect=OSError("disk full")):
            code, output = self.init()
        self.assertEqual(2, code)
        self.assertIn("disk full", output)
        self.assertEqual(HOUSE, self.agents.read_text(encoding="utf-8"))
        self.assertEqual([], [path for path in self.target.rglob(".*") if path.is_file()], "no temporary file stays behind")
        self.assertEqual(0, self.init()[0])

    def test_a_file_another_program_holds_for_a_moment_is_written_after_a_retry(self) -> None:
        self.agents.write_text(HOUSE, encoding="utf-8")
        replace, calls = os.replace, []

        def busy(source, target):
            calls.append(target)
            if len(calls) < 3:
                raise PermissionError("in use")
            replace(source, target)

        with mock.patch("devspec.records.os.replace", side_effect=busy), mock.patch("devspec.records.time.sleep"):
            self.assertEqual(0, self.init()[0])
        self.assertIn(BLOCK_START, self.agents.read_text(encoding="utf-8"))

    def test_a_linked_agents_file_is_followed_only_inside_the_repository(self) -> None:
        inside = self.target / "CLAUDE.md"
        with tempfile.TemporaryDirectory() as raw:
            outside = Path(raw) / "rules.md"
            for destination, expected in ((inside, 0), (outside, 2)):
                destination.write_text(HOUSE, encoding="utf-8")
                self.agents.unlink(missing_ok=True)
                try:
                    self.agents.symlink_to(destination)
                except (OSError, NotImplementedError):
                    self.skipTest("this platform does not let the test create a symbolic link")
                with self.subTest(destination=destination.name):
                    self.assertEqual(expected, self.init()[0])
                    self.assertTrue(self.agents.is_symlink())
                    self.assertEqual(expected == 0, BLOCK_START in destination.read_text(encoding="utf-8"))

    def test_doctor_notices_a_removed_block(self) -> None:
        self.init()
        self.agents.write_text(HOUSE, encoding="utf-8")
        self.assertIn("missing: AGENTS.md (the devspec block)", doctor(self.target, "codex"))

    def test_a_name_the_console_cannot_show_does_not_fail_a_finished_command(self) -> None:
        target = self.target / "проект"
        target.mkdir()
        result = subprocess.run(
            [sys.executable, "-m", "devspec", "init", "--target", str(target), "--profile", "cursor", "--repo-state", "new"],
            capture_output=True, env={**os.environ, "PYTHONIOENCODING": "cp1252", "PYTHONPATH": os.pathsep.join(sys.path)},
        )
        self.assertEqual(0, result.returncode, result.stdout + result.stderr)


class MigrationTests(SafetyTestCase):
    def setUp(self) -> None:
        super().setUp()
        self.init("cursor")

    def test_notes_below_the_front_matter_are_never_rewritten(self) -> None:
        meta = self.target / "devspec/work-items/7-export/meta.md"
        meta.parent.mkdir(parents=True)
        notes = "\r\n# Notes\r\nfinalized_revision: 2 was approved on 3 May\r\nnext: devspec.finalize\r\n"
        meta.write_bytes(f"---\r\nstage: \"finalization\"\r\nrun: active\r\nfinalized_revision: 1\r\nnext: devspec.finalize\r\n---\r\n{notes}".encode())
        self.assertEqual(0, self.cli("sync")[0])
        self.assertEqual(f"---\r\nstage: tasks\r\nrun: active\r\nnext: devspec.tasks\r\n---\r\n{notes}".encode(), meta.read_bytes())

    def test_wrapping_an_old_record_changes_only_its_headings(self) -> None:
        self.write_meta(scope="3", planned="3")
        folder = self.target / "devspec/work-items/7-export"
        wrapped = "## Revision 3\n\n### Pass 1\n\n"
        cases = {
            "tasks.md": ("# Tasks\n\n## T-1\n````md\n```python\n## code\n```\n## still code\n````\n```md\n```python\n## also code\n```\n## T-2\n",
                         f"# Tasks\n\n{wrapped}#### T-1\n````md\n```python\n## code\n```\n## still code\n````\n```md\n```python\n## also code\n```\n#### T-2\n"),
            "finalize.md": ("---\nowner: Priya\n---\n\n# Brief\n\n## Revision history\n", f"---\nowner: Priya\n---\n\n# Brief\n\n{wrapped}#### Revision history\n"),
            "implement.md": ("\ufeff# Implementation\n\n## Done\r\nmixed endings\n", "\ufeff# Implementation\n\n## Revision 3\r\n\r\n### Pass 1\r\n\r\n#### Done\r\nmixed endings\n"),
            "review.md": ("no title\n", f"{wrapped}no title\n"),
        }
        for name, (before, _) in cases.items():
            (folder / name).write_bytes(before.encode())
        self.assertEqual(0, self.cli("sync")[0])
        for name, (_, after) in cases.items():
            with self.subTest(name):
                self.assertEqual(after, (folder / name).read_bytes().decode())
        self.assertEqual([], doctor(self.target, "cursor"))


class HostTests(SafetyTestCase):
    def test_profiles_combine_and_init_adds_a_host(self) -> None:
        self.assertEqual("codex,claude", parse_profile("claude, codex"))
        self.assertEqual("all", parse_profile("copilot,codex,claude,cursor,gemini,antigravity"))
        with self.assertRaises(ValueError):
            parse_profile("claude,core")
        self.init("claude")
        self.init("codex")
        self.assertEqual("codex,claude", read_install_manifest(self.target)["profile"])
        code, output = self.cli("diff")
        self.assertEqual(0, code, output)
        self.assertEqual(0, self.cli("sync")[0], "sync uses the installed hosts")
        self.assertFalse((self.target / ".cursor").exists())

    def test_a_removed_host_comes_back_without_false_conflicts(self) -> None:
        for command in ("init", "sync"):
            with self.subTest(command):
                self.init("claude,cursor")
                self.assertEqual(0, self.cli("sync", "--profile", "cursor")[0])
                wrapper = self.target / ".claude/skills/devspec-story/SKILL.md"
                older = "from an earlier version\n"
                wrapper.write_text(older, encoding="utf-8")
                self.record(".claude/skills/devspec-story/SKILL.md", _digest(older), "retained_obsolete")
                code, output = self.init("claude") if command == "init" else self.cli("sync", "--profile", "claude,cursor")
                self.assertEqual(0, code, output)
                self.assertNotEqual(older, wrapper.read_text(encoding="utf-8"))

    def test_hosts_that_share_a_folder_install_and_keep_its_files_once(self) -> None:
        shared = self.target / ".agents/skills/devspec-story/SKILL.md"
        self.init("codex,cursor,antigravity")
        listed = [entry["path"] for entry in read_install_manifest(self.target)["files"]]
        self.assertEqual(sorted(set(listed)), sorted(listed), "a file two hosts share is recorded once")
        self.assertEqual([], doctor(self.target, "codex,cursor,antigravity"))
        # Dropping one host must not retire what the others still read.
        for remaining in ("codex,cursor", "cursor"):
            with self.subTest(remaining):
                self.assertEqual(0, self.cli("sync", "--profile", remaining, "--prune")[0])
                self.assertTrue(shared.is_file())
                self.assertEqual([], doctor(self.target, remaining))
        self.assertEqual(0, self.cli("sync", "--profile", "claude", "--prune")[0])
        self.assertFalse((self.target / ".agents").exists())

    def test_diff_reports_another_profile(self) -> None:
        self.init("cursor")
        code, output = self.cli("diff", "--profile", "claude,cursor")
        self.assertEqual(1, code)
        self.assertIn("manifest profile is 'cursor', requested profile is 'claude,cursor'", output)

    def test_sync_without_a_manifest_asks_for_the_hosts(self) -> None:
        code, output = self.cli("sync")
        self.assertEqual(2, code)
        self.assertIn("--profile", output)
        self.assertEqual([], list(self.target.iterdir()))

    def test_init_keeps_the_recorded_repository_state(self) -> None:
        self.init("cursor", "new")
        _, output = self.init("cursor", "existing")
        self.assertIn("already says 'new'", output)
        self.assertEqual("new", read_install_manifest(self.target)["repo_state"])


class SyncTests(SafetyTestCase):
    def test_a_sync_with_nothing_to_do_changes_nothing(self) -> None:
        self.init()
        path = self.target / MANIFEST_PATH
        manifest = json.loads(path.read_text(encoding="utf-8")) | {"installed_at": "2020-01-01T00:00:00+00:00"}
        path.write_text(json.dumps(manifest), encoding="utf-8")
        before = path.read_bytes()
        code, output = self.cli("sync")
        self.assertEqual(0, code)
        self.assertEqual(before, path.read_bytes())
        self.assertLess(len(output.splitlines()), 5)

    def test_an_older_cli_does_not_put_older_files_back(self) -> None:
        self.init()
        path = self.target / MANIFEST_PATH
        path.write_text(json.dumps(read_install_manifest(self.target) | {"devspec_version": "99.0.0"}), encoding="utf-8")
        code, output = self.cli("sync")
        self.assertEqual(2, code)
        self.assertIn("upgrade the CLI first", output)
        self.assertNotIn("--force", output)
        code, output = self.init()
        self.assertEqual(2, code)
        self.assertIn("upgrade the CLI first", output)

    def test_a_damaged_manifest_is_named_and_never_read_as_missing(self) -> None:
        self.init()
        path = self.target / MANIFEST_PATH
        path.write_text("<<<<<<< HEAD\n" + path.read_text(encoding="utf-8"), encoding="utf-8")
        damaged = {"is not valid JSON": path.read_text(encoding="utf-8"), "does not hold an install manifest": "{\"files\": null}"}
        damaged |= {"does not hold an install manifest ": "{\"files\": [], \"retained_obsolete\": null}", "does not hold an install manifest": "[]"}
        for message, content in damaged.items():
            path.write_text(content, encoding="utf-8")
            for command in ("doctor", "diff", "sync"):
                with self.subTest(command=command, content=content[:20]):
                    code, output = self.cli(command)
                    self.assertEqual(2, code)
                    self.assertIn(message.strip(), output)
                    self.assertNotIn("--force", output)

    def test_prune_deletes_only_untouched_retired_files(self) -> None:
        self.init("claude,cursor")
        kept = self.target / ".claude/skills/devspec-story/SKILL.md"
        kept.write_text("ours\n", encoding="utf-8")
        own = self.target / ".claude/settings.json"
        own.write_text("{}\n", encoding="utf-8")
        code, output = self.cli("sync", "--profile", "cursor", "--prune", "--dry-run")
        self.assertEqual(0, code)
        self.assertIn("Retired files that would be deleted", output)
        self.assertTrue((self.target / ".claude/skills/devspec-tasks/SKILL.md").is_file())
        self.assertEqual(0, self.cli("sync", "--profile", "cursor", "--prune")[0])
        self.assertEqual(sorted([kept, own]), sorted(path for path in (self.target / ".claude").rglob("*") if path.is_file()))
        self.assertEqual([".claude/skills/devspec-story/SKILL.md"], [entry["path"] for entry in read_install_manifest(self.target)["retained_obsolete"]])

    def test_prune_removes_folders_it_emptied(self) -> None:
        self.init("claude,cursor")
        self.assertEqual(0, self.cli("sync", "--profile", "cursor", "--prune")[0])
        self.assertFalse((self.target / ".claude").exists())
        self.assertEqual([], read_install_manifest(self.target)["retained_obsolete"])

    def test_the_manifest_forgets_a_retired_file_someone_deleted(self) -> None:
        self.init("claude,cursor")
        self.cli("sync", "--profile", "cursor")
        for path in (self.target / ".claude/skills").rglob("SKILL.md"):
            path.unlink()
        self.cli("sync")
        self.assertEqual([], read_install_manifest(self.target)["retained_obsolete"])

    def test_an_adapted_template_does_not_block_sync_or_a_new_host(self) -> None:
        self.init("cursor")
        template = self.target / "devspec/pull-requests/_template/feature.md"
        template.write_text(template.read_text(encoding="utf-8") + "\n## Our section\n", encoding="utf-8")
        self.assertEqual(0, self.cli("sync")[0])
        self.assertEqual(0, self.init("gemini")[0])
        self.assertIn("## Our section", template.read_text(encoding="utf-8"))

    def test_an_unreadable_contract_is_an_error(self) -> None:
        self.init("cursor")
        (self.target / "devspec/contracts/devspec.story.md").write_bytes(b"\xff\xfe")
        self.assertTrue(any("cannot be read: devspec/contracts/devspec.story.md" in issue for issue in doctor(self.target, "cursor")))

    def test_prune_leaves_the_teams_part_of_a_shared_file(self) -> None:
        self.agents.write_text(HOUSE, encoding="utf-8")
        self.init("codex,cursor")
        self.assertEqual(0, self.cli("sync", "--profile", "cursor", "--prune")[0])
        self.assertEqual(HOUSE, self.agents.read_text(encoding="utf-8"))

    def test_prune_never_deletes_outside_the_framework_folders(self) -> None:
        # The manifest is a tracked file, so a cloned repository can put any path in it.
        self.init("cursor")
        victims = [self.target / "src/app.py", self.target.parent / f"{self.target.name}-outside.txt"]
        self.addCleanup(victims[1].unlink)
        manifest = read_install_manifest(self.target)
        victims += [self.target / name for name in (".github/workflows/ci.yml", ".claude/settings.json", ".claude/skills/ours/SKILL.md", ".agents/skills/ours/SKILL.md", ".gemini/commands/ours.toml", "devspec/work-items/7-export/meta.md", "devspec/foundation/rules.md", "devspec/quickfixes/QF-1-x/quickfix.md")]
        names = ["src/app.py", f"devspec/../../{victims[1].name}", *(path.relative_to(self.target).as_posix() for path in victims[2:])]
        names += ["devspec/../src/app.py", "AGENTS.md/../src/app.py", "devspec/contracts/../../src/app.py", "devspec/./contracts/../../src/app.py", "devspec/Constitution.md"]
        for victim in victims:
            victim.parent.mkdir(parents=True, exist_ok=True)
            victim.write_text("keep\n", encoding="utf-8")
        constitution = self.target / "devspec/constitution.md"
        for name in names:
            digest = _digest(constitution.read_text(encoding="utf-8")) if name.endswith("Constitution.md") else _digest("keep\n")
            manifest["retained_obsolete"].append({"path": name, "sha256": digest, "ownership": "framework-owned"})
        (self.target / MANIFEST_PATH).write_text(json.dumps(manifest), encoding="utf-8")
        self.assertEqual(0, self.cli("sync", "--prune")[0])
        for victim in (*victims, constitution):
            self.assertTrue(victim.is_file(), victim)

    @unittest.skipUnless(sys.platform == "win32", "junctions exist only on Windows")
    def test_a_junction_out_of_the_target_is_refused_with_a_message(self) -> None:
        self.init("cursor")
        protocols = self.target / "devspec/protocols"
        for path in protocols.iterdir():
            path.unlink()
        protocols.rmdir()
        with tempfile.TemporaryDirectory() as outside:
            subprocess.run(["cmd", "/c", "mklink", "/J", str(protocols), outside], capture_output=True, check=True)
            self.addCleanup(lambda: protocols.exists() and protocols.rmdir())
            code, output = self.cli("sync")
            self.assertEqual(2, code)
            self.assertIn("Refusing to write through a link", output)
            self.assertEqual([], list(Path(outside).iterdir()))
            protocols.rmdir()


class DoctorRecordTests(SafetyTestCase):
    def setUp(self) -> None:
        super().setUp()
        self.init("cursor")

    def test_a_state_no_command_accepts_is_an_error(self) -> None:
        cases = {
            "stage 'banana' is not one of": dict(stage="banana"),
            "run 'asleep' is not one of": dict(run="asleep"),
            "names next devspec.review, which does not accept stage tasks": dict(next_action="devspec.review"),
            "is blocked, so next must be devspec.clarify": dict(run="blocked"),
            "is at stage complete, so run must be complete": dict(stage="complete"),
            "is complete, so next must be none": dict(stage="withdrawn", run="complete"),
            "has run complete at stage tasks": dict(run="complete", next_action="none"),
            "planned_revision 2 is ahead of scope_revision 1": dict(planned="2"),
            "scope_revision 'x' is not a whole number": dict(scope="x"),
        }
        for message, fields in cases.items():
            with self.subTest(message):
                self.write_meta(**fields)
                issues = doctor(self.target, "cursor")
                self.assertTrue(any(message in issue for issue in issues), issues)
                self.assertEqual(1, self.cli("doctor")[0])

    def test_every_state_a_contract_can_save_is_accepted(self) -> None:
        for fields in (
            dict(stage="intake", next_action="devspec.story"), dict(stage="refinement", next_action="devspec.refine"), dict(),
            dict(stage="tasks", next_action="devspec.refine"), dict(stage="implementation", next_action="devspec.implement"),
            dict(stage="implementation", next_action="devspec.tasks"), dict(stage="implementation", next_action="devspec.changerequest"),
            dict(stage="review", next_action="devspec.review"), dict(stage="review", run="blocked", next_action="devspec.clarify"),
            dict(stage="complete", run="complete", next_action="none"), dict(stage="withdrawn", run="complete", next_action="none"),
        ):
            with self.subTest(fields=fields):
                self.write_meta(**fields)
                self.assertEqual([], doctor(self.target, "cursor"))

    def test_yaml_a_person_would_write_is_understood(self) -> None:
        meta = self.target / "devspec/work-items/7-export/meta.md"
        meta.parent.mkdir(parents=True)
        for text in (
            "---\nstage: \"tasks\"\nrun: 'active'\nnext: devspec.tasks # planning\n---\n",
            "\ufeff---\r\nstage: tasks\r\nrun: active\r\nnext: devspec.tasks\r\n---\r\n\r\nstage: a note below, not a field\r\n",
        ):
            with self.subTest(text=text):
                meta.write_bytes(text.encode())
                self.assertEqual([], doctor(self.target, "cursor"))

    def test_a_record_that_contradicts_itself_is_an_error(self) -> None:
        meta = self.target / "devspec/work-items/7-export/meta.md"
        meta.parent.mkdir(parents=True)
        head = "stage: tasks\nrun: active\nnext: devspec.tasks\n"
        for message, text in {
            "holds unresolved merge markers": f"---\n<<<<<<< HEAD\n{head}=======\nstage: review\n>>>>>>> other\n---\n",
            "repeats the key 'stage'": f"---\n{head}stage: review\n---\n",
            "never closes its front matter": f"---\n{head}",
            "names resume devspec.banana": "---\nstage: tasks\nrun: blocked\nresume: devspec.banana\nnext: devspec.clarify\n---\n",
            "names resume devspec.review, which does not accept stage tasks": "---\nstage: tasks\nrun: blocked\nresume: devspec.review\nnext: devspec.clarify\n---\n",
        }.items():
            with self.subTest(message):
                meta.write_text(text, encoding="utf-8")
                self.assertTrue(any(message in issue for issue in doctor(self.target, "cursor")), doctor(self.target, "cursor"))

    def test_quickfix_records_are_checked_too(self) -> None:
        record = self.target / "devspec/quickfixes/QF-7-label/quickfix.md"
        self.assertEqual([], doctor(self.target, "cursor"))
        record.parent.mkdir(parents=True)
        self.assertIn("quickfix has no quickfix.md: devspec/quickfixes/QF-7-label", doctor(self.target, "cursor"))
        states = {
            ("triage", "active", "devspec.quickfix"): True, ("triage", "active", "devspec.investigate"): True, ("routed", "active", "devspec.story"): True,
            ("routed", "complete", "none"): True, ("withdrawn", "complete", "none"): True, ("triage", "active", "select scope"): True,
            ("triage", "active", "devspec.review"): False, ("implementation", "active", "devspec.quickfix"): False, ("complete", "active", "none"): False,
        }
        for (stage, run, following), healthy in states.items():
            with self.subTest(stage=stage, run=run, next=following):
                record.write_text(f"---\nstage: {stage}\nrun: {run}\nnext: {following}\n---\n", encoding="utf-8")
                self.assertEqual(healthy, not doctor(self.target, "cursor"))
        record.write_text("---\nstage: triage\nrun: blocked\nresume: none\nnext: devspec.clarify\n---\n", encoding="utf-8")
        self.assertIn("is blocked with no resume command", "\n".join(doctor_warnings(self.target, "cursor")))

    def test_a_teams_own_folder_beside_the_work_items_is_ignored(self) -> None:
        (self.target / "devspec/work-items/archive/3-old").mkdir(parents=True)
        self.assertEqual([], doctor(self.target, "cursor"))

    def test_an_unreadable_or_missing_record_is_named(self) -> None:
        self.write_meta()
        meta = self.target / "devspec/work-items/7-export/meta.md"
        meta.write_bytes(b"stage: caf\xe9\n")
        code, output = self.cli("doctor")
        self.assertEqual(1, code)
        self.assertIn("not UTF-8 text: devspec/work-items/7-export/meta.md", output)
        self.assertEqual(0, self.cli("sync")[0])
        meta.unlink()
        self.assertIn("work item has no meta.md: devspec/work-items/7-export", self.cli("doctor")[1])

    def test_ids_two_branches_both_took_are_reported(self) -> None:
        self.write_meta(name="26122601-export")
        self.write_meta(name="26122601-import")
        self.write_meta(name="260101-01-old-export")
        self.write_meta(name="260101-02-old-import")
        for slug in ("label", "colour"):
            record = self.target / f"devspec/quickfixes/QF-9-{slug}/quickfix.md"
            record.parent.mkdir(parents=True)
            record.write_text("---\nstage: complete\nrun: complete\nnext: none\n---\n", encoding="utf-8")
        standards = self.target / "devspec/foundation/coding-standards.md"
        standards.write_text("| Standard ID | Convention |\n|---|---|\n| CS-001 | one |\n| CS-001 | two |\n| CS-002 | three |\n", encoding="utf-8")
        warnings = "\n".join(doctor_warnings(self.target, "cursor"))
        self.assertIn("work-item number 26122601 is used by more than one folder", warnings)
        self.assertIn("uses the ID CS-001 more than once", warnings)
        self.assertNotIn("CS-002", warnings)
        self.assertNotIn("260101", warnings)
        self.assertIn("quickfix number 9 is used by more than one folder", warnings)
        self.assertEqual(0, self.cli("doctor")[0], "a duplicate ID stops no command")

    def test_open_work_items_with_the_same_tracker_link_are_reported(self) -> None:
        def item(name: str, link: str, stage: str = "refinement") -> None:
            final = stage in ("complete", "withdrawn")
            folder = self.target / "devspec/work-items" / name
            folder.mkdir(parents=True)
            (folder / "meta.md").write_text(f"---\nid: {name}\nstage: {stage}\nrun: {'complete' if final else 'active'}\nnext: {'none' if final else 'devspec.refine'}\n---\n", encoding="utf-8")
            (folder / "story.md").write_text(f"# Story\n\n| Field | Value |\n|---|---|\n| Canonical URL | {link} |\n", encoding="utf-8")

        item("1-export", "https://github.com/acme/orders/issues/42")
        item("2-export-again", "[#42](https://GitHub.com/acme/orders/issues/42/#issuecomment-1)")
        item("3-other", "https://github.com/acme/orders/issues/421")
        item("4-manual", "")
        item("5-manual", "not applicable")
        item("6-closed", "https://github.com/acme/orders/issues/421", "complete")
        warnings = [line for line in doctor_warnings(self.target, "cursor") if "tracker link" in line]
        self.assertEqual(1, len(warnings), warnings)
        self.assertIn("1-export, 2-export-again record the same tracker link https://github.com/acme/orders/issues/42;", warnings[0])
        self.assertIn("if that is not on purpose", warnings[0], "devspec.story lets a developer open a second one")
        self.assertEqual(0, self.cli("doctor")[0], "a duplicate link stops no command")


if __name__ == "__main__":
    unittest.main()
