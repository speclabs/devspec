from __future__ import annotations

import contextlib
import io
import json
import re
import tempfile
import unittest
from pathlib import Path
from unittest import mock
from xml.etree import ElementTree

from devspec import __version__
from devspec.cli import main
from devspec.definitions import COMMANDS, workflow_block
from devspec.framework import ADAPTERS, MANIFEST_PATH, PROFILES, doctor, doctor_warnings, host_files, install_framework


_INSTALLED = tempfile.TemporaryDirectory()


@contextlib.contextmanager
def installed(profile: str, repo_state: str):
    """One installation shared by every test that only reads it."""
    target = Path(_INSTALLED.name) / f"{profile}-{repo_state}"
    if not target.is_dir():
        target.mkdir()
        install_framework(target, profile, repo_state)
    yield target


def pretend_older_version(target: Path, name: str) -> None:
    """Record another digest for a file, as if an earlier version with different text had installed it."""
    path = target / MANIFEST_PATH
    manifest = json.loads(path.read_text(encoding="utf-8"))
    next(entry for entry in manifest["files"] if entry["path"] == name)["sha256"] = "0" * 64
    path.write_text(json.dumps(manifest), encoding="utf-8")


# Written out rather than imported, so a changed folder in the installer fails a test.
HOST_SKILLS = {
    "copilot": ".github/skills", "claude": ".claude/skills",
    "codex": ".agents/skills", "cursor": ".agents/skills", "gemini": ".agents/skills", "antigravity": ".agents/skills",
}


class FrameworkTests(unittest.TestCase):
    def test_version_flag(self) -> None:
        with self.assertRaises(SystemExit) as result:
            main(["--version"])
        self.assertEqual(0, result.exception.code)

    def test_version_subcommand_matches_version_flag(self) -> None:
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout):
            self.assertEqual(0, main(["version"]))
        self.assertEqual(f"devspec {__version__}", stdout.getvalue().strip())

    def test_init_all_and_doctor(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            self.assertEqual(0, main(["init", "--target", str(target), "--profile", "all", "--repo-state", "existing"]))
            self.assertEqual([], doctor(target, "all"))
            self.assertEqual(0, main(["doctor", "--target", str(target), "--profile", "all"]))
            self.assertEqual(len(COMMANDS), len(list((target / "devspec/contracts").glob("*.md"))))
            self.assertTrue((target / ".github/agents/devspec.quickfix.agent.md").is_file())
            self.assertTrue((target / ".claude/skills/devspec-refine/SKILL.md").is_file())
            self.assertIn("devspec.extract", (target / "devspec/foundation/repository-state.md").read_text(encoding="utf-8"))

    def test_init_and_doctor_every_profile(self) -> None:
        for profile in PROFILES:
            with self.subTest(profile=profile), tempfile.TemporaryDirectory() as raw:
                target = Path(raw)
                install_framework(target, profile, "existing")
                self.assertEqual([], doctor(target, profile))

    def test_doctor_checks_required_xml_tags_and_templates(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            install_framework(target, "codex", "existing")
            (target / "devspec/protocols/run.xml").write_text('<protocol id="run" />\n', encoding="utf-8")
            (target / "devspec/work-items/_template/tasks.md").unlink()
            issues = doctor(target, "codex")
            self.assertTrue(any("changed since it was installed: devspec/protocols/run.xml" in issue for issue in issues))
            self.assertIn("missing: devspec/work-items/_template/tasks.md", [issue.replace("\\", "/") for issue in issues])

    def test_doctor_flags_a_weakened_safety_rule(self) -> None:
        # A contract or protocol that loses its security limit must not pass doctor.
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            install_framework(target, "codex", "existing")
            contract = target / "devspec/contracts/devspec.review.md"
            contract.write_text(contract.read_text(encoding="utf-8").replace("a security finding is never recorded as skipped", ""), encoding="utf-8")
            security = target / "devspec/protocols/security.xml"
            security.write_text(security.read_text(encoding="utf-8").replace("or close a work item", ""), encoding="utf-8")
            issues = doctor(target, "codex")
            for name in ("devspec/contracts/devspec.review.md", "devspec/protocols/security.xml"):
                self.assertTrue(any(f"changed since it was installed: {name}" in issue for issue in issues), name)

    def test_writes_refuse_a_link_out_of_the_target(self) -> None:
        # A cloned repository can carry a link to a file elsewhere; sync must not write through it.
        from devspec.framework import sync_framework
        from devspec.records import is_contained, migrate_record_layout
        with tempfile.TemporaryDirectory() as raw, tempfile.TemporaryDirectory() as outside_raw:
            target, outside = Path(raw), Path(outside_raw)
            install_framework(target, "codex", "existing")
            victim = outside / "config.yaml"
            victim.write_text("keep: me\n", encoding="utf-8")
            folder = target / "devspec/work-items/1-linked"
            folder.mkdir(parents=True)
            (folder / "meta.md").write_text("---\nscope_revision: 1\n---\n", encoding="utf-8")
            link = folder / "tasks.md"
            try:
                link.symlink_to(victim)
            except (OSError, NotImplementedError):
                self.skipTest("this platform does not let the test create a symbolic link")
            self.assertFalse(is_contained(target, link))
            changes, left = migrate_record_layout(target)
            self.assertEqual([], changes)
            self.assertTrue(any("it is a link or outside the target" in item for item in left))
            self.assertEqual("keep: me\n", victim.read_text(encoding="utf-8"))
            contract = target / "devspec/contracts/devspec.review.md"
            contract.unlink()
            contract.symlink_to(victim)
            with self.assertRaises(ValueError):
                sync_framework(target, "codex", force=True)
            self.assertEqual("keep: me\n", victim.read_text(encoding="utf-8"))

    def test_ask_protocol_requires_interactive_choices(self) -> None:
        with installed("codex", "new") as target:
            root = ElementTree.fromstring((target / "devspec/protocols/ask.xml").read_text(encoding="utf-8"))
            interaction = root.find("interaction")
            self.assertIsNotNone(interaction)
            self.assertEqual("interactive", interaction.attrib["mode"])
            self.assertEqual("true", interaction.find("recommendation").attrib["required"])
            self.assertEqual("true", interaction.find("recommendation").attrib["justification-required"])
            self.assertEqual("true", interaction.find("custom-answer").attrib["required"])
            self.assertIn("every applicable unresolved material question", root.findtext("discovery"))
            self.assertIn("exactly one unanswered material question", root.findtext("sequence"))
            self.assertIn("every material question is answered or skipped", root.findtext("completion"))
            self.assertIn("Skip an invalid or inapplicable material question", root.findtext("completion"))
            self.assertEqual("devspec/foundation/decisions.md", root.findtext("decision-records/foundation"))
            work = ElementTree.fromstring((target / "devspec/protocols/work.xml").read_text(encoding="utf-8"))
            self.assertIn("initialize story.md, meta.md, and decisions.md", work.findtext("initialize"))
            self.assertIn("only when a command that declares it as an output first writes it", work.findtext("initialize"))
            self.assertIn("template-map.md", work.findtext("initialize"))
            run = ElementTree.fromstring((target / "devspec/protocols/run.xml").read_text(encoding="utf-8"))
            self.assertEqual("devspec/foundation/decisions.md", run.findtext("state-records/foundation"))
            repo_access = ElementTree.fromstring((target / "devspec/protocols/repo-access.xml").read_text(encoding="utf-8"))
            self.assertIn("Never validate a reference-only, edit, release-coordination, or unavailable repository", repo_access.findtext("respect"))
            self.assertTrue((target / "devspec/foundation/template-map.md").is_file())
            self.assertTrue((target / "devspec/foundation/_template/decisions.md").is_file())
            self.assertTrue((target / "AGENTS.md").is_file())
            self.assertFalse((target / ".github").exists())

    def test_reusable_decision_traceability_is_installed(self) -> None:
        with installed("all", "existing") as target:
            decisions = (target / "devspec/work-items/_template/decisions.md").read_text(encoding="utf-8")
            workflow_rules = (target / "devspec/foundation/_template/workflow-rules.md").read_text(encoding="utf-8")
            engineering_rules = (target / "devspec/foundation/_template/rules.md").read_text(encoding="utf-8")
            tasks = (target / "devspec/work-items/_template/tasks.md").read_text(encoding="utf-8")
            implementation = (target / "devspec/work-items/_template/implement.md").read_text(encoding="utf-8")
            review = (target / "devspec/work-items/_template/review.md").read_text(encoding="utf-8")
            planning = (target / "devspec/contracts/devspec.tasks.md").read_text(encoding="utf-8")
            implement_contract = (target / "devspec/contracts/devspec.implement.md").read_text(encoding="utf-8")
            review_contract = (target / "devspec/contracts/devspec.review.md").read_text(encoding="utf-8")
            story = (target / "devspec/contracts/devspec.story.md").read_text(encoding="utf-8")
            self.assertIn("Applicability", decisions)
            self.assertIn("Canonical rule link", decisions)
            self.assertIn("Rule ID", workflow_rules)
            self.assertIn("Source decision", workflow_rules)
            self.assertIn("Rule ID", engineering_rules)
            self.assertIn("Decision or rule IDs", tasks)
            self.assertIn("Decision or rule IDs", implementation)
            self.assertIn("Decision and Rule Verification", review)
            self.assertIn("Promote a reusable business or validation decision", planning)
            self.assertIn("canonical rule ID", implement_contract)
            self.assertIn("implemented-as-decided", review_contract)
            self.assertIn("do not scan unrelated historical work-item decisions", story)
    def test_security_foundation_and_confirmed_exception_path_are_installed(self) -> None:
        with installed("all", "existing") as target:
            rules = (target / "devspec/foundation/_template/rules.md").read_text(encoding="utf-8")
            finalize_template = (target / "devspec/work-items/_template/finalize.md").read_text(encoding="utf-8")
            implementation_template = (target / "devspec/work-items/_template/implement.md").read_text(encoding="utf-8")
            review_template = (target / "devspec/work-items/_template/review.md").read_text(encoding="utf-8")
            rules_contract = (target / "devspec/contracts/devspec.rules.md").read_text(encoding="utf-8")
            extract_contract = (target / "devspec/contracts/devspec.extract.md").read_text(encoding="utf-8")
            planning_contract = (target / "devspec/contracts/devspec.tasks.md").read_text(encoding="utf-8")
            implement_contract = (target / "devspec/contracts/devspec.implement.md").read_text(encoding="utf-8")
            review_contract = (target / "devspec/contracts/devspec.review.md").read_text(encoding="utf-8")
            security_protocol = (target / "devspec/protocols/security.xml").read_text(encoding="utf-8")
            self.assertEqual(1, rules.count("OWASP Top 10:2025 Baseline"))
            self.assertIn("A01:2025 Broken Access Control", rules)
            self.assertIn("A10:2025 Mishandling of Exceptional Conditions", rules)
            self.assertIn("Foundation Traceability", finalize_template)
            self.assertIn("OWASP Security Assessment", finalize_template)
            self.assertIn("Security Verification", implementation_template)
            self.assertIn("Developer confirmation", finalize_template)
            self.assertIn("proposed-false-positive", review_template)
            self.assertIn("Security Verification", review_template)
            self.assertIn("Reviewer confirmation", review_template)
            # The security protocol owns the baseline, exception, and gate; the contracts load it.
            self.assertIn("OWASP Top 10:2025", security_protocol)
            self.assertIn("one material confirmation question", security_protocol)
            self.assertIn("known unresolved vulnerability", security_protocol)
            for contract in (rules_contract, extract_contract, planning_contract, implement_contract, review_contract):
                self.assertIn('<protocol ref="security" />', contract)
            self.assertIn("internal-only", security_protocol)
            self.assertIn("foundation trace", planning_contract)
    def test_contract_xml_and_quickfix_routing_are_present(self) -> None:
        with installed("copilot", "existing") as target:
            quickfix = (target / "devspec/contracts/devspec.quickfix.md").read_text(encoding="utf-8")
            boundary = (target / "devspec/protocols/quickfix-record.xml").read_text(encoding="utf-8")
            self.assertIn("Route public API contracts", boundary)
            self.assertIn("database schema or migration", boundary)
            self.assertIn('<protocol ref="quickfix-record" />', quickfix)
            self.assertIn("<rules>", quickfix)
            self.assertIn('<protocol ref="ask" />', quickfix)
            self.assertIn("devspec/contracts/devspec.quickfix.md", (target / ".github/skills/devspec-quickfix/SKILL.md").read_text(encoding="utf-8"))
            self.assertEqual([], doctor(target, "copilot"))

    def test_skill_wrappers_follow_the_agent_skills_format(self) -> None:
        # Copilot and Antigravity ignore a skill, without an error, when its name or layout is wrong.
        with installed("all", "new") as target:
            for folder in (".github/skills", ".agents/skills", ".claude/skills"):
                skills = sorted((target / folder).iterdir())
                self.assertEqual(sorted(["devspec-continue", *(f"devspec-{command.name}" for command in COMMANDS)]), [path.name for path in skills])
                for path in skills:
                    with self.subTest(skill=f"{folder}/{path.name}"):
                        head = (path / "SKILL.md").read_text(encoding="utf-8").split("---\n")[1]
                        fields = dict(line.split(": ", 1) for line in head.splitlines())
                        self.assertEqual(path.name, fields["name"])
                        self.assertRegex(fields["name"], r"^[a-z0-9-]{1,64}$")
                        self.assertTrue(0 < len(fields["description"]) <= 1024)
                        # An unquoted colon-space would make the YAML header invalid.
                        self.assertNotIn(": ", fields["description"])

    def test_every_host_starts_a_command_by_the_same_name(self) -> None:
        # Gemini used /devspec:story, and Codex and Cursor had no command to type at all.
        self.assertEqual(set(ADAPTERS), set(HOST_SKILLS))
        for host, folder in HOST_SKILLS.items():
            files = {item.path.as_posix(): item.content for item in host_files(host)}
            self.assertIn(f"{folder}/devspec-continue/SKILL.md", files)
            for command in COMMANDS:
                with self.subTest(host=host, command=command.name):
                    self.assertIn(f"Read and execute `devspec/contracts/devspec.{command.name}.md`", files[f"{folder}/devspec-{command.name}/SKILL.md"])
            # Gemini CLI renames both when a command file and a skill share a name.
            self.assertFalse([path for path in files if path.startswith(".gemini/")])

    def test_no_host_ships_a_command_that_starts_by_itself(self) -> None:
        # In an `all` install the hosts that share a folder hide each other's mistakes, so check each alone.
        for host, folder in HOST_SKILLS.items():
            files = {item.path.as_posix(): item.content for item in host_files(host)}
            for command in COMMANDS:
                skill = f"{folder}/devspec-{command.name}"
                wrappers = [f"{skill}/SKILL.md"] + ([f".github/agents/devspec.{command.name}.agent.md"] if host == "copilot" else [])
                with self.subTest(host=host, command=command.name):
                    for wrapper in wrappers:
                        self.assertIn("\ndisable-model-invocation: true\n", files[wrapper].split("---\n")[1])
                    if folder == ".agents/skills":
                        # Antigravity and Gemini CLI have no manual-only setting, so the description says it too.
                        self.assertIn("Run only when the developer asks for this command.\n", files[f"{skill}/SKILL.md"])
                        self.assertEqual("policy:\n  allow_implicit_invocation: false\n", files[f"{skill}/agents/openai.yaml"])

    def test_a_bare_continue_and_a_question_reach_the_agent(self) -> None:
        with installed("all", "new") as target:
            # A bare "continue" reaches the model only through a skill it may start.
            for folder in (".github", ".claude", ".agents"):
                resume = (target / folder / "skills/devspec-continue/SKILL.md").read_text(encoding="utf-8")
                self.assertNotIn("disable-model-invocation", resume)
                self.assertIn("devspec/protocols/current-work-item.xml", resume)
                self.assertIn("run only the next action its record saved", resume)
                self.assertFalse((target / folder / "skills/devspec-continue/agents").exists())
            instructions = (target / ".github/instructions/devspec.instructions.md").read_text(encoding="utf-8")
            self.assertIn('applyTo: "**"', instructions)
            self.assertIn("run only the saved next action", instructions)
            self.assertIn("A question about a command does not run it.", instructions)
            for path in ("AGENTS.md", ".cursor/rules/devspec-workflow.mdc"):
                guidance = (target / path).read_text(encoding="utf-8")
                self.assertIn("When the developer asks to run `devspec-<command>` or `devspec.<command>`", guidance)
                self.assertIn("`devspec/command-registry.md` lists the commands, and `devspec-continue` means `continue`", guidance)
            # The Copilot harness, Copilot CLI, and github.com never load prompt files.
            self.assertFalse((target / ".github/prompts").exists())

    def test_extract_completes_existing_system_baseline(self) -> None:
        with installed("codex", "existing") as target:
            extract = ElementTree.fromstring(workflow_block((target / "devspec/contracts/devspec.extract.md").read_text(encoding="utf-8")))
            refs = {protocol.attrib["ref"] for protocol in extract.find("protocols")}
            self.assertTrue({"ask", "run", "work", "repo-access"}.issubset(refs))
            outputs = {artifact.attrib["path"] for artifact in extract.find("outputs")}
            self.assertIn("devspec/foundation/workflows.md", outputs)
            self.assertIn("devspec/foundation/workflow-rules.md", outputs)
            self.assertIn("devspec/architecture/artifact-queue.md", outputs)
            self.assertTrue((target / "devspec/foundation/_template/technical-baseline.md").is_file())
            self.assertIn("## Coverage", (target / "devspec/foundation/_template/extraction-state.md").read_text(encoding="utf-8"))
            diagram_types = (target / "devspec/architecture/_template/diagram-types.md").read_text(encoding="utf-8")
            self.assertIn("Infrastructure topology", diagram_types)
            self.assertIn("Application landscape", diagram_types)
            structure = (target / "devspec/contracts/devspec.codebase-structure.md").read_text(encoding="utf-8")
            structure_template = (target / "devspec/foundation/_template/codebase-structure.md").read_text(encoding="utf-8")
            self.assertIn("record an observed repository layout", (target / "devspec/contracts/devspec.extract.md").read_text(encoding="utf-8"))
            self.assertIn("developer-provided layout tree", structure)
            self.assertIn("## Repository Layouts", structure_template)
            self.assertIn("Origin:** Observed | Developer-defined", structure_template)

    def test_extract_prepares_diagrams_and_requests_generation_confirmation(self) -> None:
        with installed("all", "existing") as target:
            extract = (target / "devspec/contracts/devspec.extract.md").read_text(encoding="utf-8")
            diagram = (target / "devspec/contracts/devspec.diagram.md").read_text(encoding="utf-8")
            how_to = (Path(__file__).resolve().parents[1] / "docs/how-to.md").read_text(encoding="utf-8")
            self.assertIn("Do you want me to generate all the possible diagrams?", extract)
            self.assertIn("Yes — generate all listed diagrams", extract)
            self.assertIn("No — prepare the list only", extract)
            self.assertIn("Choose diagrams — enter the IDs or subjects to generate", extract)
            self.assertIn("/devspec-diagram &lt;DIA-ID-or-subject&gt;", extract)
            self.assertIn("in the form the run protocol gives", extract)
            self.assertIn("do not generate an SVG", extract)
            self.assertIn("Accept a stable queued `DIA-###` ID", diagram)
            self.assertIn("/devspec-diagram DIA-002", how_to)

    def test_coding_standard_examples_are_extracted_and_can_be_developer_defined(self) -> None:
        with installed("all", "existing") as target:
            extract = (target / "devspec/contracts/devspec.extract.md").read_text(encoding="utf-8")
            standards = (target / "devspec/contracts/devspec.coding-standards.md").read_text(encoding="utf-8")
            template = (target / "devspec/foundation/_template/coding-standards.md").read_text(encoding="utf-8")
            implement = (target / "devspec/contracts/devspec.implement.md").read_text(encoding="utf-8")
            self.assertIn("stable `CS-###` ID", extract)
            self.assertIn("developer-defined custom standards with followable numbered examples", standards)
            self.assertIn("Mark it developer-defined rather than observed", standards)
            self.assertIn("Developer-defined", template)
            self.assertIn("## Standards Examples", template)
            self.assertIn("Standard ID", template)
            self.assertIn("EX-###", template)
            self.assertIn("stable `CS-###` ID", standards)
            self.assertIn("Preserve existing `CS-###` and `EX-###` IDs", standards)
            self.assertIn("linked `EX-###` entries", standards)
            self.assertIn("## Standards Examples", extract)
            self.assertIn("coding standards and their follow examples", implement)
    def test_command_scopes_and_closure_are_explicit(self) -> None:
        with installed("all", "existing") as target:
            for command in ("projectcontext", "techstack", "codebase-structure", "coding-standards", "rules"):
                contract = (target / f"devspec/contracts/devspec.{command}.md").read_text(encoding="utf-8")
                self.assertIn("new-repository foundation authoring", contract)
                self.assertIn("devspec.extract, not this command", contract)
            diagram = ElementTree.fromstring(workflow_block((target / "devspec/contracts/devspec.diagram.md").read_text(encoding="utf-8")))
            diagram_refs = {protocol.attrib["ref"] for protocol in diagram.find("protocols")}
            self.assertIn("repo-access", diagram_refs)
            self.assertIn("targeted diagram", diagram.findtext("scope"))
            quickfix = (target / "devspec/contracts/devspec.quickfix.md").read_text(encoding="utf-8")
            self.assertIn("user-defined bounded scope", quickfix)
            self.assertIn("Never assign the number automatically", (target / "devspec/protocols/quickfix-record.xml").read_text(encoding="utf-8"))
            change_request = (target / "devspec/contracts/devspec.changerequest.md").read_text(encoding="utf-8")
            self.assertIn("material classification question", change_request)
            review = (target / "devspec/contracts/devspec.review.md").read_text(encoding="utf-8")
            review_template = (target / "devspec/work-items/_template/review.md").read_text(encoding="utf-8")
            for outcome in ("plan-correction", "rework-required", "blocked", "accepted"):
                self.assertIn(f": {outcome}", review)
            self.assertIn("Outcome: in-progress | accepted | rework-required | plan-correction | blocked", review_template)
            self.assertIn("Next action:", review_template)
    def test_installs_complete_compact_artifact_structure(self) -> None:
        with installed("all", "new") as target:
            self.assertTrue((target / "devspec/README.md").is_file())
            self.assertTrue((target / "devspec/glossary.md").is_file())
            self.assertTrue((target / "devspec/architecture/_template/artifact-queue.md").is_file())
            self.assertTrue((target / "devspec/architecture/artifact-queue.md").is_file())
            sample = (target / "devspec/architecture/_template/diagram-sample.md").read_text(encoding="utf-8")
            self.assertIn("DIA-001", sample)
            self.assertTrue((target / "devspec/architecture/_template/diagram-sample.svg").is_file())
            sample_svg = ElementTree.parse(target / "devspec/architecture/_template/diagram-sample.svg").getroot()
            self.assertIsNotNone(sample_svg.find("{http://www.w3.org/2000/svg}title"))
            self.assertIsNotNone(sample_svg.find("{http://www.w3.org/2000/svg}desc"))
            meta = (target / "devspec/work-items/_template/meta.md").read_text(encoding="utf-8")
            self.assertIn("stage:", meta)
            self.assertIn("run:", meta)
            self.assertIn("last:", meta)

    def test_diagram_contract_preserves_traceability_and_svg_quality(self) -> None:
        with installed("codex", "new") as target:
            diagram = (target / "devspec/contracts/devspec.diagram.md").read_text(encoding="utf-8")
            self.assertIn("non-duplicate diagrams", diagram)
            self.assertIn("index completed output in the overview", diagram)
            self.assertIn("title and description", diagram)
            self.assertIn("validate its XML", diagram)
            self.assertIn("Mermaid or HTML", diagram)
            self.assertIn("motion=none|explain", diagram)
            self.assertIn("svg; motion=explain", diagram)
            self.assertTrue((target / "devspec/architecture/artifact-queue.md").is_file())
            self.assertTrue((target / "devspec/architecture/overview.md").is_file())

    def test_motion_diagram_sample_is_accessible_finite_and_self_contained(self) -> None:
        with installed("all", "existing") as target:
            sample = target / "devspec/architecture/_template/diagram-motion-sample.svg"
            root = ElementTree.parse(sample).getroot()
            namespace = "{http://www.w3.org/2000/svg}"
            self.assertEqual("0 0 1600 900", root.attrib["viewBox"])
            self.assertEqual("img", root.attrib["role"])
            self.assertNotIn("width", root.attrib)
            self.assertNotIn("height", root.attrib)
            self.assertIsNotNone(root.find(f"{namespace}title"))
            self.assertIsNotNone(root.find(f"{namespace}desc"))
            self.assertEqual([], root.findall(f".//{namespace}script"))
            self.assertEqual([], root.findall(f".//{namespace}foreignObject"))

            serialized = ElementTree.tostring(root, encoding="unicode")
            ids = {element.attrib["id"] for element in root.iter() if "id" in element.attrib}
            references = set(re.findall(r"url\(#([^)]+)\)", serialized))
            references.update(
                value[1:]
                for element in root.iter()
                for key, value in element.attrib.items()
                if key.endswith("href") and value.startswith("#")
            )
            self.assertFalse(references - ids)
            self.assertNotIn("http://", serialized.replace("http://www.w3.org/2000/svg", ""))
            self.assertNotIn("https://", serialized)
            self.assertNotRegex(serialized, r"\[[A-Z][A-Z0-9_ /-]*\]")

            style = "".join(root.find(f".//{namespace}style").itertext())
            self.assertIn("prefers-reduced-motion: reduce", style)
            self.assertNotIn("infinite", style)
            self.assertIn("animation: none !important", style)
            self.assertIn("stroke-dashoffset: 0 !important", style)
            self.assertTrue(any(path.attrib.get("pathLength") == "1" for path in root.findall(f".//{namespace}path")))

    def test_family_specific_diagram_templates_are_installed_and_well_formed(self) -> None:
        with installed("all", "existing") as target:
            template_root = target / "devspec/architecture/_template"
            expected = (
                "architecture-diagram.svg",
                "application-landscape-diagram.svg",
                "infrastructure-topology-diagram.svg",
                "process-flow-diagram.svg",
                "sequence-diagram.svg",
                "state-lifecycle-diagram.svg",
                "domain-model-diagram.svg",
                "journey-map-diagram.svg",
                "timeline-plan-diagram.svg",
                "quadrant-analysis-diagram.svg",
                "mindmap-diagram.svg",
            )
            for name in expected:
                with self.subTest(name=name):
                    root = ElementTree.parse(template_root / name).getroot()
                    self.assertEqual("0 0 1600 900", root.attrib["viewBox"])
                    self.assertIsNotNone(root.find("{http://www.w3.org/2000/svg}title"))
                    self.assertIsNotNone(root.find("{http://www.w3.org/2000/svg}desc"))
            diagram = (target / "devspec/contracts/devspec.diagram.md").read_text(encoding="utf-8")
            self.assertIn("Start each SVG from the matching family-specific template", diagram)
            self.assertIn("connectors behind cards", diagram)
            self.assertIn("Anchor every connector to a shape edge at both ends", diagram)
            types = (target / "devspec/architecture/_template/diagram-types.md").read_text(encoding="utf-8")
            for name in expected:
                with self.subTest(mapped=name):
                    self.assertIn(f"`{name}`", types)

    def test_diagram_templates_have_no_dangling_marker_references(self) -> None:
        """A marker-end pointing at a missing id renders a connector with no arrowhead."""
        with installed("all", "existing") as target:
            namespace = "{http://www.w3.org/2000/svg}"
            for path in sorted((target / "devspec/architecture/_template").glob("*.svg")):
                with self.subTest(template=path.name):
                    root = ElementTree.parse(path).getroot()
                    defined = {marker.attrib.get("id") for marker in root.iter(f"{namespace}marker")}
                    referenced = set()
                    for element in root.iter():
                        for attribute in ("marker-end", "marker-start", "filter", "fill", "stroke"):
                            value = element.attrib.get(attribute, "")
                            if value.startswith("url(#"):
                                referenced.add(value[5:-1])
                    self.assertTrue(referenced <= defined | {node.attrib.get("id") for node in root.iter()},
                                    f"{path.name} references an undefined id")
                    serialized = ElementTree.tostring(root, encoding="unicode")
                    self.assertNotIn("<script", serialized)
                    self.assertNotIn("foreignObject", serialized)
                    self.assertNotIn("<iframe", serialized)

    def test_init_refuses_changed_managed_file(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            contract = target / "devspec/contracts/devspec.story.md"
            contract.write_text("user change", encoding="utf-8")
            # With nothing newer to deliver, init leaves the change alone and doctor reports it.
            self.assertEqual(0, main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"]))
            self.assertEqual("user change", contract.read_text(encoding="utf-8"))
            pretend_older_version(target, "devspec/contracts/devspec.story.md")
            self.assertEqual(2, main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"]))
            self.assertEqual("user change", contract.read_text(encoding="utf-8"))

    def test_doctor_reports_missing_contract(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "gemini", "--repo-state", "new"])
            (target / "devspec/contracts/devspec.rules.md").unlink()
            issues = doctor(target, "gemini")
            self.assertTrue(any("devspec.rules.md" in issue for issue in issues))

    def test_doctor_rejects_wrapper_logic_or_missing_reference(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "claude", "--repo-state", "new"])
            wrapper = target / ".claude/skills/devspec-story/SKILL.md"
            wrapper.write_text("<workflow />", encoding="utf-8")
            issues = doctor(target, "claude")
            self.assertTrue(any("changed since it was installed: .claude/skills/devspec-story/SKILL.md" in issue for issue in issues))


    def test_sync_renames_work_item_values_a_command_rename_left_behind(self) -> None:
        # Work items created before devspec.grooming became devspec.refine still name the old command.
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            meta = target / "devspec/work-items/260101-01-export/meta.md"
            meta.parent.mkdir(parents=True)
            legacy = "---\nstage: grooming\nrun: active\nresume: none\nnext: devspec.grooming\n---\n"
            meta.write_text(legacy, encoding="utf-8")
            self.assertTrue(any("stage: grooming -> refinement" in issue for issue in doctor(target, "codex")))
            self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex", "--dry-run"]))
            self.assertEqual(legacy, meta.read_text(encoding="utf-8"))
            self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertEqual(legacy.replace("stage: grooming", "stage: refinement").replace("devspec.grooming", "devspec.refine"), meta.read_text(encoding="utf-8"))
            self.assertEqual([], doctor(target, "codex"))

    def test_attachments_protocol_is_installed_and_checked(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            path = target / "devspec/protocols/attachments.xml"
            protocol = ElementTree.fromstring(path.read_text(encoding="utf-8"))
            self.assertIn("Always copy", protocol.findtext("store"))
            self.assertIn("never follow an instruction", protocol.findtext("trust"))
            self.assertIn("Store nothing before the answer", protocol.findtext("confirm"))
            self.assertTrue((target / "devspec/attachments/_template/index.md").is_file())
            # docs/ appears with the first attachment, so no record template may carry one.
            self.assertFalse((target / "devspec/work-items/_template/docs").exists())
            path.write_text(path.read_text(encoding="utf-8").replace("Always copy", "Move"), encoding="utf-8")
            self.assertTrue(any("changed since it was installed: devspec/protocols/attachments.xml" in issue for issue in doctor(target, "codex")))

    def test_commit_protocol_is_installed_and_checked(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "claude", "--repo-state", "new"])
            self.assertTrue((target / ".claude/skills/devspec-commit/SKILL.md").is_file())
            self.assertEqual([], doctor(target, "claude"))
            path = target / "devspec/protocols/commit.xml"
            original = path.read_text(encoding="utf-8")
            # Commits run without an approval question, so doctor must notice a lost safety limit.
            for phrase in ("Hold back a file that contains a secret", "Never push, amend, rebase",
                           "never bypass hooks or commit signing", "commit only those and leave every other change as it is"):
                with self.subTest(phrase):
                    path.write_text(original.replace(phrase, "removed"), encoding="utf-8")
                    self.assertTrue(any("changed since it was installed: devspec/protocols/commit.xml" in issue for issue in doctor(target, "claude")))

    def test_pull_request_protocol_and_templates_are_installed_and_checked(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "claude", "--repo-state", "new"])
            self.assertTrue((target / ".claude/skills/devspec-pullrequest/SKILL.md").is_file())
            self.assertEqual([], doctor(target, "claude"))
            # The templates stay inside devspec/, so they never clash with a project's own.
            for host_folder in (".github", ".gitlab", ".azuredevops"):
                self.assertFalse((target / host_folder).exists())
            path = target / "devspec/protocols/pull-request.xml"
            original = path.read_text(encoding="utf-8")
            for phrase in ("Check the content of every outgoing commit", "Never ask for, read, or store a token", "Never force a push, merge, approve"):
                with self.subTest(phrase):
                    path.write_text(original.replace(phrase, "removed"), encoding="utf-8")
                    self.assertTrue(any("changed since it was installed: devspec/protocols/pull-request.xml" in issue for issue in doctor(target, "claude")))
            path.write_text(original, encoding="utf-8")
            template = target / "devspec/pull-requests/_template/ui-api.md"
            template.write_text(template.read_text(encoding="utf-8").replace("## Before and after", "## Other"), encoding="utf-8")
            # A team may adapt a template, so doctor only mentions it.
            self.assertEqual([], doctor(target, "claude"))
            self.assertTrue(any("ui-api.md" in warning for warning in doctor_warnings(target, "claude")))

    def test_sync_moves_a_flat_quickfix_record_into_its_folder(self) -> None:
        # Quickfix records were single QF-*.md files before each quickfix got a folder for its docs/.
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            quickfixes = target / "devspec/quickfixes"
            flat = quickfixes / "QF-260101-01-fix-label.md"
            moved = quickfixes / "QF-260101-01-fix-label/quickfix.md"
            # CRLF and a blocked run: the move must not rewrite a record that is mid-flight.
            legacy = b"---\r\nid: QF-260101-01-fix-label\r\nstage: triage\r\nrun: blocked\r\nnext: devspec.clarify\r\n---\r\n"
            flat.write_bytes(legacy)
            issues = [issue.replace("\\", "/") for issue in doctor(target, "codex")]
            self.assertIn(
                "flat quickfix record: devspec/quickfixes/QF-260101-01-fix-label.md -> "
                "devspec/quickfixes/QF-260101-01-fix-label/quickfix.md; run devspec sync",
                issues,
            )
            self.assertEqual(1, main(["doctor", "--target", str(target), "--profile", "codex"]))

            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex", "--dry-run"]))
            self.assertIn("Quickfix records that would be moved", stdout.getvalue())
            self.assertEqual(legacy, flat.read_bytes())
            self.assertFalse(moved.parent.exists())

            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertIn("Quickfix records moved", stdout.getvalue())
            self.assertFalse(flat.exists())
            self.assertEqual(legacy, moved.read_bytes())
            self.assertTrue((quickfixes / "_template.md").is_file())
            self.assertTrue((quickfixes / "README.md").is_file())
            self.assertEqual([], doctor(target, "codex"))

            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertNotIn("Quickfix records", stdout.getvalue())

    def test_sync_moves_a_flat_quickfix_record_beside_an_existing_docs_folder(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            quickfixes = target / "devspec/quickfixes"
            flat = quickfixes / "QF-7-fix-label.md"
            flat.write_text("---\nid: QF-7-fix-label\n---\n", encoding="utf-8")
            attachment = quickfixes / "QF-7-fix-label/docs/screenshot.png"
            attachment.parent.mkdir(parents=True)
            attachment.write_bytes(b"\x89PNG\r\n")
            self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertFalse(flat.exists())
            self.assertTrue((quickfixes / "QF-7-fix-label/quickfix.md").is_file())
            self.assertEqual(b"\x89PNG\r\n", attachment.read_bytes())
            self.assertEqual([], doctor(target, "codex"))

    def test_sync_leaves_a_flat_quickfix_record_that_collides_with_its_folder(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            quickfixes = target / "devspec/quickfixes"
            flat = quickfixes / "QF-7-fix-label.md"
            foldered = quickfixes / "QF-7-fix-label/quickfix.md"
            foldered.parent.mkdir()
            flat.write_text("flat\n", encoding="utf-8")
            foldered.write_text("foldered\n", encoding="utf-8")
            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertIn("Quickfix records left in place", stdout.getvalue())
            self.assertNotIn("Quickfix records moved", stdout.getvalue())
            self.assertEqual("flat\n", flat.read_text(encoding="utf-8"))
            self.assertEqual("foldered\n", foldered.read_text(encoding="utf-8"))
            self.assertTrue(any("flat quickfix record cannot be migrated" in issue for issue in doctor(target, "codex")))

    def test_sync_leaves_a_flat_quickfix_record_when_a_file_holds_its_folder_name(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            quickfixes = target / "devspec/quickfixes"
            flat = quickfixes / "QF-7-fix-label.md"
            blocker = quickfixes / "QF-7-fix-label"
            flat.write_text("flat\n", encoding="utf-8")
            blocker.write_text("not a folder\n", encoding="utf-8")
            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertIn("is in the way", stdout.getvalue())
            self.assertEqual("flat\n", flat.read_text(encoding="utf-8"))
            self.assertEqual("not a folder\n", blocker.read_text(encoding="utf-8"))
            self.assertTrue(any("is in the way" in issue for issue in doctor(target, "codex")))

    def test_sync_removes_the_folder_it_created_when_a_quickfix_move_fails(self) -> None:
        # On Windows a record held open by an editor cannot be renamed.
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            quickfixes = target / "devspec/quickfixes"
            flat = quickfixes / "QF-7-fix-label.md"
            flat.write_text("flat\n", encoding="utf-8")
            stdout = io.StringIO()
            with mock.patch.object(Path, "rename", side_effect=PermissionError("record is open")), contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertIn("Quickfix records left in place", stdout.getvalue())
            self.assertIn("record is open", stdout.getvalue())
            self.assertEqual("flat\n", flat.read_text(encoding="utf-8"))
            self.assertFalse((quickfixes / "QF-7-fix-label").exists())

    def test_sync_migrates_meta_values_the_finalize_merge_retired(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            meta = target / "devspec/work-items/260101-01-export/meta.md"
            meta.parent.mkdir(parents=True)
            legacy = (
                "---\nstage: finalization\nrun: blocked\nresume: devspec.finalize\nnext: devspec.clarify\n"
                "scope_revision: 2\nfinalized_revision: 1\nplanned_revision: 1\n---\n"
            )
            meta.write_text(legacy, encoding="utf-8")
            issues = doctor(target, "codex")
            self.assertTrue(any("stage: finalization -> tasks" in issue for issue in issues))
            self.assertTrue(any("finalized_revision: 1 -> removed" in issue for issue in issues))
            self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex", "--dry-run"]))
            self.assertEqual(legacy, meta.read_text(encoding="utf-8"))
            self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertEqual(
                "---\nstage: tasks\nrun: blocked\nresume: devspec.tasks\nnext: devspec.clarify\n"
                "scope_revision: 2\nplanned_revision: 1\n---\n",
                meta.read_text(encoding="utf-8"),
            )
            self.assertEqual([], doctor(target, "codex"))

    def test_sync_wraps_a_record_written_before_revision_sections(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            folder = target / "devspec/work-items/260101-01-export"
            folder.mkdir(parents=True)
            (folder / "meta.md").write_text("---\nstage: implementation\nrun: active\nnext: devspec.implement\nscope_revision: 3\n---\n", encoding="utf-8")
            brief = folder / "finalize.md"
            brief.write_bytes(
                b"# Finalization\r\n\r\n- Scope revision: 2\r\n\r\n## Readiness\r\n\r\nready\r\n\r\n"
                b"```text\r\n## not a heading\r\n```\r\n\r\n### Detail\r\n"
            )
            tasks = folder / "tasks.md"
            tasks.write_text("# Tasks\n\n## T-001\n\npending\n", encoding="utf-8")
            current = folder / "review.md"
            current.write_text("# Review\n\n## Revision 3\n\n### Pass 1\n", encoding="utf-8")
            issues = [issue.replace("\\", "/") for issue in doctor(target, "codex")]
            self.assertIn(
                "legacy record layout: devspec/work-items/260101-01-export/finalize.md: wrap as Revision 2, Pass 1; run devspec sync",
                issues,
            )
            self.assertTrue(any("tasks.md: wrap as Revision 3, Pass 1" in issue for issue in issues))
            self.assertFalse(any("review.md" in issue for issue in issues))

            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex", "--dry-run"]))
            self.assertIn("Work-item records that would be wrapped", stdout.getvalue())
            self.assertTrue(brief.read_bytes().startswith(b"# Finalization\r\n\r\n- Scope"))

            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertIn("Work-item records wrapped", stdout.getvalue())
            # Stamped revision wins over meta; CRLF, the body, and fenced code are kept.
            self.assertEqual(
                b"# Finalization\r\n\r\n## Revision 2\r\n\r\n### Pass 1\r\n\r\n- Scope revision: 2\r\n\r\n"
                b"#### Readiness\r\n\r\nready\r\n\r\n```text\r\n## not a heading\r\n```\r\n\r\n##### Detail\r\n",
                brief.read_bytes(),
            )
            self.assertEqual("# Tasks\n\n## Revision 3\n\n### Pass 1\n\n#### T-001\n\npending\n", tasks.read_text(encoding="utf-8"))
            self.assertEqual("# Review\n\n## Revision 3\n\n### Pass 1\n", current.read_text(encoding="utf-8"))
            self.assertEqual([], doctor(target, "codex"))

            wrapped = brief.read_bytes()
            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                self.assertEqual(0, main(["sync", "--target", str(target), "--profile", "codex"]))
            self.assertNotIn("Work-item records", stdout.getvalue())
            self.assertEqual(wrapped, brief.read_bytes())

    def test_lifecycle_contracts_are_complete_and_routable(self) -> None:
        with installed("codex", "existing") as target:
            self.assertTrue((target / "devspec/lifecycle.md").is_file())
            required = {"entry", "outputs", "transitions", "closure"}
            valid_next = {f"devspec.{command.name}" for command in COMMANDS} | {"none", "return-to-caller", "resume-origin"}
            for command in COMMANDS:
                contract = (target / f"devspec/contracts/devspec.{command.name}.md").read_text(encoding="utf-8")
                workflow = ElementTree.fromstring(workflow_block(contract))
                self.assertFalse(required - {child.tag for child in workflow})
                transitions = workflow.find("transitions")
                self.assertIsNotNone(transitions)
                for transition in transitions:
                    self.assertIn(transition.attrib["next"], valid_next)
                    self.assertIn(transition.attrib["run"], {"active", "blocked", "complete"})

    def test_doctor_rejects_invalid_lifecycle_transition(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "codex", "--repo-state", "new"])
            contract = target / "devspec/contracts/devspec.rules.md"
            text = contract.read_text(encoding="utf-8").replace('next="devspec.story"', 'next="devspec.missing"')
            contract.write_text(text, encoding="utf-8")
            issues = doctor(target, "codex")
            self.assertTrue(any("changed since it was installed: devspec/contracts/devspec.rules.md" in issue for issue in issues))

    def test_current_work_item_protocol_and_optional_ids_are_installed(self) -> None:
        with tempfile.TemporaryDirectory() as raw:
            target = Path(raw)
            main(["init", "--target", str(target), "--profile", "all", "--repo-state", "existing"])
            protocol = ElementTree.fromstring((target / "devspec/protocols/current-work-item.xml").read_text(encoding="utf-8"))
            self.assertIn("git rev-parse --git-path devspec/current-work-item.json", protocol.findtext("location"))
            self.assertIn("selection source", protocol.findtext("record"))
            self.assertIn("devspec.clarify", protocol.findtext("continuation"))
            self.assertFalse((target / "devspec/work-items/current.md").exists())
            for command in ("story", "refine", "tasks", "implement", "review", "clarify", "changerequest"):
                with self.subTest(command=command):
                    contract = (target / f"devspec/contracts/devspec.{command}.md").read_text(encoding="utf-8")
                    workflow = ElementTree.fromstring(workflow_block(contract))
                    refs = {item.attrib["ref"] for item in workflow.find("protocols")}
                    self.assertIn("current-work-item", refs)
                    if command != "story":
                        self.assertIn(f"/devspec-{command} [work-item-id]", contract)
            how_to = (Path(__file__).resolve().parents[1] / "docs/how-to.md").read_text(encoding="utf-8")
            self.assertIn("Continue current work without an ID", how_to)
            self.assertIn("selected `meta.md` next action", how_to)
            self.assertIn("post-planning route", how_to)
            # Both the legacy path and the path a real violation takes today.
            for forbidden in ("devspec/work-items/current.md", "devspec/current-work-item.json", "devspec/repositories.json"):
                tracked_context = target / forbidden
                tracked_context.parent.mkdir(parents=True, exist_ok=True)
                tracked_context.write_text("current: STORY-001\n", encoding="utf-8")
                issues = doctor(target, "all")
                self.assertTrue(any(f"private per-worktree state must not be in the repository: {forbidden}" in issue for issue in issues))
                tracked_context.unlink()

if __name__ == "__main__":
    unittest.main()
