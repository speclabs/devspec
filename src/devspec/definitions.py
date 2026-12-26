"""Read canonical devspec artifacts without duplicating their content in Python."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from xml.etree import ElementTree


@dataclass(frozen=True)
class Transition:
    outcome: str
    stage: str
    run: str
    next: str


@dataclass(frozen=True)
class Command:
    name: str
    purpose: str
    entry_stages: tuple[str, ...]
    transitions: tuple[Transition, ...]


def canonical_root() -> Path:
    # A built wheel or executable bundles the artifacts. Checking the source tree first let a frozen
    # executable, whose parents[2] is the system temp directory, adopt any unrelated `devspec` folder.
    bundled = Path(__file__).resolve().parent / "_assets" / "devspec"
    if bundled.is_dir():
        return bundled
    source_tree = Path(__file__).resolve().parents[2] / "devspec"
    if (source_tree / "install-manifest.txt").is_file():
        return source_tree
    raise RuntimeError("Canonical devspec artifacts are unavailable")


def workflow_block(text: str) -> str:
    start = text.index("<workflow")
    end = text.index("</workflow>") + len("</workflow>")
    return text[start:end]


def load_commands() -> tuple[Command, ...]:
    commands: list[Command] = []
    for path in sorted((canonical_root() / "contracts").glob("devspec.*.md")):
        workflow = ElementTree.fromstring(workflow_block(path.read_text(encoding="utf-8")))
        entry = workflow.find("entry")
        commands.append(Command(
            name=workflow.attrib["command"].removeprefix("devspec."),
            purpose=workflow.findtext("purpose", default=""),
            entry_stages=tuple(entry.attrib.get("stages", "").split()) if entry is not None else (),
            transitions=tuple(
                Transition(item.attrib["outcome"], item.attrib["stage"], item.attrib["run"], item.attrib["next"])
                for item in workflow.iterfind("transitions/transition")
            ),
        ))
    return tuple(commands)


def install_files() -> tuple[Path, ...]:
    root = canonical_root()
    manifest = root / "install-manifest.txt"
    patterns = (
        line.strip()
        for line in manifest.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.startswith("#")
    )
    files = {path for pattern in patterns for path in root.glob(pattern) if path.is_file()}
    return tuple(sorted(files))


COMMANDS = load_commands()

# Reading order for human-facing command lists. COMMANDS is sorted by filename, which would
# open every listing with changerequest and hide the route the commands actually follow.
LIFECYCLE_ORDER = (
    "extract",
    "projectcontext",
    "techstack",
    "codebase-structure",
    "coding-standards",
    "rules",
    "story",
    "refine",
    "clarify",
    "changerequest",
    "tasks",
    "implement",
    "review",
    "diagram",
    "investigate",
    "quickfix",
    "peerreview",
    "commit",
    "pullrequest",
    "walkthrough",
)


def lifecycle_commands() -> tuple[Command, ...]:
    by_name = {command.name: command for command in COMMANDS}
    return tuple(by_name[name] for name in LIFECYCLE_ORDER)
