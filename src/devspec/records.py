"""Check and migrate the project records a repository keeps under devspec/.

These files belong to the project. Checks only read them, and a migration changes only what a
renamed command or an older record layout left behind.
"""

from __future__ import annotations

import os
import re
import shutil
import tempfile
import time
from dataclasses import dataclass, field
from pathlib import Path

from .definitions import COMMANDS

WORK_ITEM_STAGES = ("intake", "refinement", "tasks", "implementation", "review", "complete", "withdrawn")
QUICKFIX_STAGES = ("triage", "routed", "complete", "withdrawn")
TERMINAL_STAGES = ("complete", "withdrawn")
RUN_STATES = ("active", "blocked", "complete")
REVISION_KEYS = ("planned_revision", "implemented_revision", "reviewed_revision")

# meta.md values a command rename left in existing work items. sync rewrites them; doctor reports them.
RENAMED_META_VALUES = {
    "stage": {"grooming": "refinement", "finalization": "tasks"},
    # A quickfix record from 0.3.x starts with "select scope", which devspec.quickfix still continues.
    "next": {"devspec.grooming": "devspec.refine", "devspec.finalize": "devspec.tasks", "select scope": "devspec.quickfix"},
    "resume": {"devspec.grooming": "devspec.refine", "devspec.finalize": "devspec.tasks"},
}
# meta.md keys a merge retired. devspec.tasks absorbed devspec.finalize, so planned_revision alone
# records the planned revision.
RETIRED_META_KEYS = ("finalized_revision",)
REVISION_RECORDS = ("finalize.md", "tasks.md", "implement.md", "review.md")
# Tables whose first column holds an ID that must stay unique in its file.
ID_TABLES = (
    "devspec/constitution.md",
    "devspec/foundation/coding-standards.md",
    "devspec/foundation/ui-standards.md",
    "devspec/foundation/rules.md",
    "devspec/foundation/workflow-rules.md",
    "devspec/architecture/artifact-queue.md",
)


def is_contained(root: Path, path: Path) -> bool:
    """True when path sits inside root and no part of it below root is a link or junction.

    A cloned repository can carry a link that points elsewhere; writing through it would change a
    file outside the target, so every write and migration refuses such a path.
    """
    try:
        relative = path.relative_to(root)
    except ValueError:
        return False
    current = root
    for part in relative.parts:
        current = current / part
        if current.is_symlink() or (hasattr(current, "is_junction") and current.is_junction()):
            return False
    try:
        path.resolve().relative_to(root.resolve())
    except ValueError:
        return False
    return True


def read_text(path: Path) -> str | None:
    """The file's text with normalized line endings, or None when it is not UTF-8."""
    try:
        return path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return None


def _replace(source: str, path: Path) -> None:
    # On Windows a scanner or an editor can hold the old file open for a moment.
    for pause in (0.05, 0.1, 0.2, 0.4, 0.8, None):
        try:
            os.replace(source, path)
            return
        except PermissionError:
            if pause is None:
                raise
            time.sleep(pause)


def save(path: Path, text: str) -> None:
    """Write text exactly as given, replacing the file only once the new content is complete."""
    path.parent.mkdir(parents=True, exist_ok=True)
    handle, name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.")
    try:
        with os.fdopen(handle, "wb") as stream:
            stream.write(text.encode("utf-8"))
        if path.exists():
            shutil.copymode(path, name)
        else:
            os.chmod(name, 0o644)
        _replace(name, path)
    except BaseException:
        Path(name).unlink(missing_ok=True)
        raise


def _name(root: Path, path: Path) -> str:
    return path.relative_to(root).as_posix()


def work_item_folders(root: Path) -> list[Path]:
    # A team may keep its own folder, such as an archive, beside the numbered ones.
    folders = sorted((root / "devspec/work-items").glob("*"))
    return [path for path in folders if path.is_dir() and path.name != "_template" and (path.name[0].isdigit() or (path / "meta.md").is_file())]


def quickfix_folders(root: Path) -> list[Path]:
    return [path for path in sorted((root / "devspec/quickfixes").glob("QF-*")) if path.is_dir()]


def _unsafe(root: Path, path: Path) -> str | None:
    if not is_contained(root, path):
        return "it is a link or outside the target"
    if read_text(path) is None:
        return "it is not UTF-8 text"
    return None


@dataclass
class FrontMatter:
    """The `key: value` lines between the opening and closing `---` of a record."""

    fields: dict[str, str] = field(default_factory=dict)
    lines: dict[int, str] = field(default_factory=dict)
    problems: list[str] = field(default_factory=list)


def _scalar(value: str) -> str:
    value = value.strip()
    quoted = re.fullmatch(r"""(['"])(.*?)\1\s*(?:#.*)?""", value)
    return quoted.group(2) if quoted else re.sub(r"(?:^|\s+)#.*$", "", value).strip()


def front_matter(text: str) -> FrontMatter:
    matter = FrontMatter()
    lines = text.lstrip("\ufeff").splitlines()
    if any(line.startswith(("<<<<<<< ", ">>>>>>> ")) for line in lines):
        matter.problems.append("holds unresolved merge markers")
    if not lines or lines[0].strip() != "---":
        return matter
    for index, line in enumerate(lines[1:], start=1):
        if line.strip() == "---":
            return matter
        key, separator, value = line.partition(":")
        if not separator or key != key.lstrip() or key.startswith("#"):
            continue
        key = key.strip()
        if key in matter.fields:
            matter.problems.append(f"repeats the key '{key}'")
        matter.fields[key] = _scalar(value)
        matter.lines[index] = key
    return FrontMatter(problems=[*matter.problems, "never closes its front matter with ---"])


def migrate_renamed_meta(root: Path, *, dry_run: bool = False) -> tuple[list[str], list[str]]:
    """Rewrite retired stage and command names in the front matter. Returns (changes, left in place)."""
    changes: list[str] = []
    left: list[str] = []
    for folder in work_item_folders(root):
        meta = folder / "meta.md"
        if not meta.is_file():
            continue
        reason = _unsafe(root, meta)
        if reason:
            left.append(f"{_name(root, meta)}: {reason}")
            continue
        raw = meta.read_bytes().decode("utf-8")
        lines = raw.splitlines(keepends=True)
        updated = list(lines)
        for index, key in front_matter(raw).lines.items():
            line = lines[index]
            value = _scalar(line.partition(":")[2])
            new = RENAMED_META_VALUES.get(key, {}).get(value)
            if key in RETIRED_META_KEYS:
                changes.append(f"{_name(root, meta)}: {key}: {value} -> removed")
                updated[index] = ""
            elif new:
                changes.append(f"{_name(root, meta)}: {key}: {value} -> {new}")
                updated[index] = f"{key}: {new}" + line[len(line.rstrip("\r\n")):]
        if not dry_run and updated != lines:
            save(meta, "".join(updated))
    return changes, left


def migrate_flat_quickfixes(root: Path, *, dry_run: bool = False) -> tuple[list[str], list[str]]:
    """Move legacy QF-*.md records to QF-*/quickfix.md. Returns (moved, left in place)."""
    moved: list[str] = []
    left: list[str] = []
    for legacy in sorted((root / "devspec/quickfixes").glob("QF-*.md")):
        if not legacy.is_file():
            continue
        folder = legacy.with_suffix("")
        target = folder / "quickfix.md"
        source_name, target_name = _name(root, legacy), _name(root, target)
        if not is_contained(root, legacy) or not is_contained(root, target):
            left.append(f"{source_name}: it is a link or outside the target")
            continue
        if folder.exists() and not folder.is_dir():
            left.append(f"{source_name}: a file named {_name(root, folder)} is in the way")
            continue
        if target.exists():
            left.append(f"{source_name}: {target_name} already exists")
            continue
        if not dry_run:
            created = not folder.exists()
            try:
                folder.mkdir(exist_ok=True)
                # rename keeps the record byte for byte and refuses to replace an existing file on Windows.
                legacy.rename(target)
            except OSError as exc:
                if created and folder.is_dir() and not any(folder.iterdir()):
                    folder.rmdir()
                left.append(f"{source_name}: {exc}")
                continue
        moved.append(f"{source_name} -> {target_name}")
    return moved, left


def _headings(lines: list[str]) -> dict[int, str]:
    """Markdown headings by line number, leaving out lines inside fenced code."""
    found: dict[int, str] = {}
    fence = ""
    for index, line in enumerate(lines):
        mark = re.match(r"\s{0,3}(`{3,}|~{3,})(.*)", line)
        if mark and not fence:
            fence = mark.group(1)
        elif mark and mark.group(1).startswith(fence) and not mark.group(2).strip():
            # Only a bare fence of the same kind, at least as long, closes the block.
            fence = ""
        elif not fence and re.match(r"#{1,6} ", line):
            found[index] = line.strip()
    return found


def migrate_record_layout(root: Path, *, dry_run: bool = False) -> tuple[list[str], list[str]]:
    """Wrap a pre-1.0 brief, task, implementation, or review record in `## Revision <n>` and `### Pass 1`.

    Two lines are added below the title, and headings outside fenced code move down two levels so
    they sit inside the pass. Every other byte stays. Returns (changes, left in place).
    """
    changes: list[str] = []
    left: list[str] = []
    for folder in work_item_folders(root):
        meta = folder / "meta.md"
        text = read_text(meta) if meta.is_file() and is_contained(root, meta) else None
        recorded = front_matter(text or "").fields.get("scope_revision", "")
        for name in REVISION_RECORDS:
            record = folder / name
            if not record.is_file():
                continue
            reason = _unsafe(root, record)
            if reason:
                left.append(f"{_name(root, record)}: {reason}")
                continue
            raw = record.read_bytes().decode("utf-8")
            lines = raw.split("\n")
            headings = _headings(lines)
            if any(re.match(r"## Revision \d+", heading) for heading in headings.values()):
                continue
            stamped = re.search(r"Scope revision:[ \t]*(\d+)", raw)
            revision = stamped.group(1) if stamped else recorded if recorded.isdigit() else "1"
            changes.append(f"{_name(root, record)}: wrap as Revision {revision}, Pass 1")
            if dry_run:
                continue
            # The new headings go below the title, or below front matter when there is no title.
            start = 0
            if lines[0].lstrip("\ufeff").strip() == "---":
                closing = [index for index, line in enumerate(lines[1:], start=1) if line.strip() == "---"]
                start = closing[0] + 1 if closing else 0
            title = next((index for index, heading in headings.items() if heading.startswith("# ")), None)
            if title is None and lines[0].startswith("\ufeff# "):
                title = 0
            if title is not None and not any(line.strip() for line in lines[start:title]):
                start = title + 1
            for index, heading in headings.items():
                if index >= start and re.match(r"#{2,4} ", heading):
                    lines[index] = "##" + lines[index]
            while start < len(lines) - 1 and not lines[start].strip():
                start += 1
            end = "\r" if "\r\n" in raw else ""
            lead = [] if start == 0 or not lines[start - 1].strip() else [end]
            lines[start:start] = [*lead, f"## Revision {revision}{end}", end, f"### Pass 1{end}", end]
            save(record, "\n".join(lines))
    return changes, left


def legal_next(stages: tuple[str, ...]) -> dict[str, set[str]]:
    """The next commands an active record may name at each stage: those whose entry accepts it."""
    accepts = {stage: {f"devspec.{command.name}" for command in COMMANDS if stage in command.entry_stages} for stage in stages}
    for names in accepts.values():
        names.discard("devspec.clarify")
    return accepts


def _state_problems(matter: FrontMatter, stages: tuple[str, ...]) -> list[str]:
    if matter.problems:
        return matter.problems
    # A value sync still has to rename is reported once, as a migration.
    fields = {key: RENAMED_META_VALUES.get(key, {}).get(value, value) for key, value in matter.fields.items()}
    missing = [key for key in ("stage", "run", "next") if not fields.get(key)]
    if missing:
        return [f"has no {', '.join(missing)}"]
    stage, run, following = fields["stage"], fields["run"], fields["next"]
    problems = []
    if stage not in stages:
        problems.append(f"stage '{stage}' is not one of {', '.join(stages)}")
    if run not in RUN_STATES:
        problems.append(f"run '{run}' is not one of {', '.join(RUN_STATES)}")
    if problems:
        return problems
    if run == "blocked":
        if following != "devspec.clarify":
            problems.append(f"is blocked, so next must be devspec.clarify, not {following}")
        resume = re.search(r"devspec\.[\w-]+", fields.get("resume", ""))
        if resume and resume.group(0) not in legal_next(stages)[stage]:
            problems.append(f"names resume {resume.group(0)}, which does not accept stage {stage}")
    elif run == "complete":
        if following != "none":
            problems.append(f"is complete, so next must be none, not {following}")
        if stage not in TERMINAL_STAGES and stage != "routed":
            problems.append(f"has run complete at stage {stage}, which is not a final stage")
    elif stage in TERMINAL_STAGES:
        problems.append(f"is at stage {stage}, so run must be complete")
    elif following not in legal_next(stages)[stage]:
        problems.append(f"names next {following}, which does not accept stage {stage}")
    return problems


def _revision_problems(fields: dict[str, str]) -> list[str]:
    if "scope_revision" not in fields:
        return []
    scope = fields["scope_revision"]
    if not scope.isdigit() or int(scope) < 1:
        return [f"scope_revision '{scope}' is not a whole number from 1"]
    problems = []
    for key in REVISION_KEYS:
        value = fields.get(key, "none")
        if value != "none" and not value.isdigit():
            problems.append(f"{key} '{value}' is not a revision number or none")
        elif value.isdigit() and int(value) > int(scope):
            problems.append(f"{key} {value} is ahead of scope_revision {scope}")
    return problems


def _is_legacy_work_item(text: str) -> bool:
    # 0.2.x kept its state in Markdown tables. Those items stay readable, but no command continues them.
    return not front_matter(text).fields and "## Work-Item Record" in text


def record_issues(root: Path) -> list[str]:
    """Saved states no command accepts, which would leave work stuck."""
    issues: list[str] = []
    for folder in work_item_folders(root):
        meta = folder / "meta.md"
        if not meta.is_file():
            issues.append(f"work item has no meta.md: {_name(root, folder)}")
            continue
        text = read_text(meta)
        if text is None:
            issues.append(f"not UTF-8 text: {_name(root, meta)}")
        elif not _is_legacy_work_item(text):
            matter = front_matter(text)
            issues.extend(f"work item {folder.name} {problem}" for problem in _state_problems(matter, WORK_ITEM_STAGES) + _revision_problems(matter.fields))
    for folder in quickfix_folders(root):
        record = folder / "quickfix.md"
        if not record.is_file():
            issues.append(f"quickfix has no quickfix.md: {_name(root, folder)}")
            continue
        text = read_text(record)
        if text is None:
            issues.append(f"not UTF-8 text: {_name(root, record)}")
            continue
        matter = front_matter(text)
        if "stage" in matter.fields or matter.problems:
            issues.extend(f"quickfix {folder.name} {problem}" for problem in _state_problems(matter, QUICKFIX_STAGES))
    return issues


def _repeated(values: list[str]) -> list[str]:
    return sorted({value for value in values if values.count(value) > 1})


def _number(folder: Path) -> str:
    # Releases before 1.0.0 also used a date and a sequence joined by a hyphen, such as 260101-01.
    match = re.match(r"(?:QF-)?(\d{6}-\d{2}(?=-)|\d+)", folder.name)
    return match.group(1) if match else ""


def _tracker_link(folder: Path) -> str:
    """The tracker link an open work item records, in a form that compares equal for the same item."""
    meta, story = folder / "meta.md", folder / "story.md"
    state = read_text(meta) or "" if meta.is_file() else ""
    # A new work item may take up the link of a closed one, and an early-release item cannot continue.
    if front_matter(state).fields.get("stage") in TERMINAL_STAGES or _is_legacy_work_item(state):
        return ""
    row = re.search(r"^\|[ \t]*Canonical URL[ \t]*\|([^|\r\n]*)\|", read_text(story) or "" if story.is_file() else "", re.MULTILINE)
    link = re.search(r"https?://[^\s<>()\[\]`]+", row.group(1)) if row else None
    return link.group(0).split("#")[0].rstrip("/").lower() if link else ""


def record_warnings(root: Path) -> list[str]:
    """Problems a person should look at that do not stop a command."""
    warnings: list[str] = []
    states = [("work item", folder, folder / "meta.md") for folder in work_item_folders(root)]
    states += [("quickfix", folder, folder / "quickfix.md") for folder in quickfix_folders(root)]
    for kind, folder, path in states:
        text = read_text(path) or "" if path.is_file() else ""
        matter = front_matter(text)
        if text and (_is_legacy_work_item(text) or kind == "quickfix" and "stage" not in matter.fields and not matter.problems):
            warnings.append(f"{kind} {folder.name} was written by an early release and records no stage a command can continue; open a new one for any work left in it")
        if matter.fields.get("run") == "blocked" and matter.fields.get("resume", "none") in ("", "none"):
            warnings.append(f"{kind} {folder.name} is blocked with no resume command for devspec.clarify to return to")
    # Two branches can each take the next free number before either is merged.
    for kind, folders in (("work-item", work_item_folders(root)), ("quickfix", quickfix_folders(root))):
        numbers = [number for number in map(_number, folders) if number]
        warnings.extend(f"{kind} number {number} is used by more than one folder; name the full folder to select one" for number in _repeated(numbers))
    links: dict[str, list[str]] = {}
    for folder in work_item_folders(root):
        link = _tracker_link(folder)
        if link:
            links.setdefault(link, []).append(folder.name)
    for link, names in sorted(links.items()):
        if len(names) > 1:
            warnings.append(f"open work items {', '.join(names)} record the same tracker link {link}; if that is not on purpose, keep one and withdraw the others")
    for name in ID_TABLES:
        path = root / name
        text = read_text(path) if path.is_file() else None
        ids: list[str] = []
        in_id_table = False
        for line in (text or "").splitlines():
            cells = [cell.strip() for cell in line.strip().strip("|").split("|")] if line.lstrip().startswith("|") else []
            if not cells:
                in_id_table = False
            elif not in_id_table:
                in_id_table = cells[0] == "ID" or cells[0].endswith(" ID")
            elif cells[0] and not set(cells[0]) <= set("-: "):
                ids.append(cells[0].strip("`"))
        ids += re.findall(r"^### (EX-\d+)\b", text or "", re.MULTILINE)
        warnings.extend(f"{name} uses the ID {value} more than once" for value in _repeated(ids))
    return warnings
