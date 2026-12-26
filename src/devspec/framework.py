"""Render, install, synchronize, and check the framework files devspec owns in a repository."""

from __future__ import annotations

import hashlib
import json
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path, PurePosixPath
from xml.etree import ElementTree

from . import __version__
from .definitions import COMMANDS, canonical_root, install_files, lifecycle_commands, workflow_block
from .records import (
    is_contained,
    migrate_flat_quickfixes,
    migrate_record_layout,
    migrate_renamed_meta,
    read_text,
    record_issues,
    record_warnings,
    save,
)

ADAPTERS = ("copilot", "codex", "claude", "cursor", "gemini", "antigravity")
PROFILES = ("all", *ADAPTERS)
MANIFEST_PATH = Path("devspec/.install-manifest.json")
STATE_PATH = Path("devspec/foundation/repository-state.md")
FRAMEWORK_OWNED = "framework-owned"
PROJECT_OWNED = "project-owned"
# devspec owns only its marked block in a shared file; everything else in it belongs to the project.
SHARED = "shared"
BLOCK_START = "<!-- devspec:start -->"
BLOCK_END = "<!-- devspec:end -->"
BLOCK_PATTERN = re.compile(re.escape(BLOCK_START) + r".*?" + re.escape(BLOCK_END), re.DOTALL)
# What releases before the markers wrote into AGENTS.md. Only these exact lines are ever removed.
UNMARKED_GUIDANCE = "Use Git-tracked `devspec/` artifacts as canonical state. For a clear work-item continuation, resolve the per-worktree current context and run only its saved next action; ask before switching among multiple stories."
UNMARKED_COMMAND = re.compile(r"^- `devspec\.([\w-]+)`: read `devspec/contracts/devspec\.\1\.md`\.\r?\n?", re.MULTILINE)
# Every place a release has installed framework files. The manifest is a tracked file anyone can
# edit, so --prune deletes nothing outside this list, whatever the manifest says.
RETIRED_LOCATIONS = re.compile(
    r"devspec/(adapters|contracts|protocols|architecture/(html|images)|[a-z-]+/_template)/"
    r"|\.(agents|claude)/(skills|rules)/devspec|\.cursor/rules/devspec|\.gemini/commands/devspec/"
    r"|\.github/(skills|agents|prompts|instructions)/devspec"
    r"|\.github/prompts/(PATTERNS|README)\.md$|\.github/skills/exploration-recovery/|(AGENTS|GEMINI)\.md$"
)
NEWER_INSTALL = "devspec {installed} installed this repository and this CLI is {cli}, so it would put older files back; upgrade the CLI first"


@dataclass(frozen=True)
class ManagedFile:
    path: Path
    content: str
    ownership: str

    @property
    def digest(self) -> str:
        return _digest(self.content)


def _digest(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def parse_profile(value: str) -> str:
    """Normalize a profile: `all`, one host, or several hosts separated by commas."""
    names = [name.strip() for name in value.split(",") if name.strip()]
    unknown = [name for name in names if name not in PROFILES]
    if not names or unknown:
        raise ValueError(f"unknown profile '{', '.join(unknown) or value}'; use all, or one or more of {', '.join(ADAPTERS)} separated by commas")
    if "all" in names or set(names) == set(ADAPTERS):
        return "all"
    return ",".join(name for name in ADAPTERS if name in names)


def profile_hosts(profile: str) -> tuple[str, ...]:
    normalized = parse_profile(profile)
    return ADAPTERS if normalized == "all" else tuple(normalized.split(","))


# Shared by every host file that carries standing guidance rather than one command.
WORKFLOW_GUIDANCE = "Use Git-tracked `devspec/` artifacts as canonical state. When the developer says `continue`, follow `devspec/protocols/current-work-item.xml` and run only the saved next action; ask before switching among several open records."
COPILOT_INSTRUCTIONS = Path(".github/instructions/devspec.instructions.md")
SKILL_FOLDERS = {"copilot": ".github/skills", "claude": ".claude/skills", "antigravity": ".agents/skills"}
# Command skills are manual-only, which hides them from the model, so a bare "continue" needs a skill
# of its own that the model can see. It runs only the action the record already saved.
CONTINUE_PURPOSE = "Resume the current devspec work item or quickfix."
CONTINUE_STEPS = "Follow `devspec/protocols/current-work-item.xml` to find the current work item or quickfix, then run only the next action its record saved by reading and executing that command's contract in `devspec/contracts/`. Ask before switching among several open records. When none is in progress, say so and start nothing."
CONTINUE_SKILL = f"""---
name: devspec-continue
description: {CONTINUE_PURPOSE} Use when a new conversation opens with "continue", "resume", or "where were we", or when the developer asks to continue devspec work. Do not use it to carry on with other work already under way in this conversation.
---
{CONTINUE_STEPS}
"""
# Codex also reads .agents/skills and starts a skill by itself unless this file says otherwise.
CODEX_SKILL_POLICY = "policy:\n  allow_implicit_invocation: false\n"


def wrapper_files(adapter: str, command) -> tuple[tuple[Path, str], ...]:
    """Every per-command wrapper an adapter installs, as (path, content) pairs."""
    contract = f"devspec/contracts/devspec.{command.name}.md"
    # Agent Skills names allow only lowercase letters, digits, and hyphens and must match the folder;
    # a dotted name silently fails to load.
    skill = f"devspec-{command.name}"
    skill_head = f"---\nname: {skill}\ndescription: {command.purpose}"
    skill_body = f"---\nRead and execute `{contract}`.\n"
    # Only the developer starts a command: no host may pick commit or pullrequest by itself.
    manual = "disable-model-invocation: true\n"
    if adapter == "copilot":
        agent = f"---\nname: devspec.{command.name}\ndescription: {command.purpose}\nuser-invocable: true\n{manual}---\nExecute `{contract}`.\n"
        return (
            (Path(f".github/skills/{skill}/SKILL.md"), f"{skill_head}\n{manual}{skill_body}"),
            (Path(f".github/agents/devspec.{command.name}.agent.md"), agent),
        )
    if adapter == "claude":
        return ((Path(f".claude/skills/{skill}/SKILL.md"), f"{skill_head}\n{manual}{skill_body}"),)
    if adapter == "gemini":
        return ((Path(f".gemini/commands/devspec/{command.name}.toml"), f"description = \"{command.purpose}\"\nprompt = \"Read and execute {contract}\"\n"),)
    if adapter == "antigravity":
        # Antigravity documents no manual-only setting, so the description it selects skills by says it.
        return (
            (Path(f".agents/skills/{skill}/SKILL.md"), f"{skill_head} Run only when the developer asks for this command.\n{skill_body}"),
            (Path(f".agents/skills/{skill}/agents/openai.yaml"), CODEX_SKILL_POLICY),
        )
    raise ValueError(adapter)


@lru_cache(maxsize=None)  # The packaged files do not change while a command runs.
def managed_payload(profile: str, repo_state: str) -> tuple[ManagedFile, ...]:
    source_root = canonical_root()
    files: list[ManagedFile] = []
    for source in install_files():
        relative = source.relative_to(source_root)
        ownership = PROJECT_OWNED if relative.as_posix() == "constitution.md" else FRAMEWORK_OWNED
        files.append(ManagedFile(Path("devspec") / relative, source.read_text(encoding="utf-8"), ownership))
    route = "devspec.extract" if repo_state == "existing" else "devspec.projectcontext"
    files.append(ManagedFile(STATE_PATH, f"# Repository State\n\n- State: {repo_state}\n- Start with: `{route}`\n", PROJECT_OWNED))
    # Seed the live architecture records from their templates. Installing the canonical copies
    # would hand every target repository this project's own diagram rows.
    for name in ("overview.md", "artifact-queue.md"):
        files.append(ManagedFile(Path("devspec/architecture") / name, (source_root / "architecture/_template" / name).read_text(encoding="utf-8"), PROJECT_OWNED))
    for host in profile_hosts(profile):
        files.extend(host_files(host))
    return tuple(sorted(files, key=lambda item: item.path.as_posix()))


def host_files(host: str) -> list[ManagedFile]:
    """The files one agent host needs to find the contracts."""
    files: list[tuple[Path, str]] = []
    if host == "codex":
        commands = "\n".join(f"- `devspec.{c.name}`: read `devspec/contracts/devspec.{c.name}.md`." for c in lifecycle_commands())
        return [ManagedFile(Path("AGENTS.md"), f"{BLOCK_START}\n## devspec\n\n{WORKFLOW_GUIDANCE}\n\n{commands}\n{BLOCK_END}", SHARED)]
    if host == "cursor":
        commands = ", ".join(f"`devspec.{c.name}`" for c in lifecycle_commands())
        files.append((Path(".cursor/rules/devspec-workflow.mdc"), f"---\ndescription: devspec workflow\nalwaysApply: false\n---\nFor {commands}, read the matching `devspec/contracts/` file and listed protocols. {WORKFLOW_GUIDANCE}\n"))
    if host == "copilot":
        files.append((COPILOT_INSTRUCTIONS, f"---\ndescription: devspec workflow\napplyTo: \"**\"\n---\n{WORKFLOW_GUIDANCE}\n\nWhen the developer asks to run a `devspec.<command>`, read and execute `devspec/contracts/devspec.<command>.md`. A question about a command does not run it.\n"))
    if host == "gemini":
        files.append((Path(".gemini/commands/devspec/continue.toml"), f"description = \"{CONTINUE_PURPOSE}\"\nprompt = \"{CONTINUE_STEPS}\"\n"))
    if host in SKILL_FOLDERS:
        files.append((Path(SKILL_FOLDERS[host]) / "devspec-continue/SKILL.md", CONTINUE_SKILL))
    if host != "cursor":
        for command in COMMANDS:
            files.extend(wrapper_files(host, command))
    return [ManagedFile(path, content, FRAMEWORK_OWNED) for path, content in files]


# Install manifest ---------------------------------------------------------------------------------

def read_install_manifest(root: Path) -> dict | None:
    path = root / MANIFEST_PATH
    if not path.is_file():
        return None
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as exc:
        # Treating it as missing would report every outdated file as a local change and invite --force.
        raise ValueError(f"{MANIFEST_PATH.as_posix()} is not valid JSON ({exc}); resolve any merge markers in it, or restore it from Git") from exc
    lists = [value.get(key, []) for key in ("files", "retained_obsolete")] if isinstance(value, dict) else [None]
    if not all(isinstance(entries, list) and all(isinstance(entry, dict) for entry in entries) for entries in lists):
        raise ValueError(f"{MANIFEST_PATH.as_posix()} does not hold an install manifest; restore it from Git")
    return value


def manifest_profile(root: Path) -> str | None:
    manifest = read_install_manifest(root) or {}
    try:
        return parse_profile(str(manifest.get("profile", "")))
    except ValueError:
        return None  # A profile this version no longer has, such as `core` from 0.2.x.


def _entries(manifest: dict | None, key: str = "files") -> dict[str, dict]:
    return {entry["path"]: entry for entry in (manifest or {}).get(key, []) if isinstance(entry.get("path"), str)}


def _recorded(manifest: dict | None) -> dict[str, str]:
    """The digest each file had when devspec wrote it, retired files included."""
    entries = {**_entries(manifest, "retained_obsolete"), **_entries(manifest)}
    return {name: str(entry.get("sha256", "")) for name, entry in entries.items()}


def _write_manifest(root: Path, profile: str, repo_state: str, files: tuple[ManagedFile, ...], previous: dict | None) -> None:
    current = {item.path.as_posix() for item in files}
    # Only framework files retire. A project-owned record, such as a foundation artifact a 0.2.x
    # manifest tracked, is the team's own work and is never obsolete.
    retired = {
        path: entry for path, entry in {**_entries(previous, "retained_obsolete"), **_entries(previous)}.items()
        if path not in current and entry.get("ownership") != PROJECT_OWNED and (root / path).is_file()
    }
    data = {
        "schema_version": 1,
        "devspec_version": __version__,
        "profile": profile,
        "repo_state": repo_state,
        "files": [{"path": item.path.as_posix(), "sha256": item.digest, "ownership": item.ownership} for item in files],
        "retained_obsolete": [retired[key] for key in sorted(retired)],
    }
    if previous and {key: value for key, value in previous.items() if key != "installed_at"} == data:
        return  # Rewriting only the date would add a pointless change and merge conflict to every sync.
    data["installed_at"] = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    save(root / MANIFEST_PATH, json.dumps(data, indent=2, sort_keys=True) + "\n")


def _newer_install(manifest: dict | None) -> str | None:
    """The version that installed the files, when it is newer than this CLI."""
    def key(version: str) -> tuple[int, ...]:
        match = re.match(r"(\d+)\.(\d+)\.(\d+)", version)
        return tuple(int(part) for part in match.groups()) if match else ()

    installed = str((manifest or {}).get("devspec_version", ""))
    return installed if key(installed) > key(__version__) else None


def _repository_state(root: Path, default: str) -> str:
    text = read_text(root / STATE_PATH) if (root / STATE_PATH).is_file() else None
    match = re.search(r"^- State:[ \t]*(new|existing)\b", text or "", re.MULTILINE)
    return match.group(1) if match else default


# Comparing and writing ----------------------------------------------------------------------------

def _recorded_match(path: Path, recorded: str | None) -> bool:
    # Releases before 0.3.0 recorded raw-byte digests, so an untouched file in a CRLF checkout
    # matches its manifest entry only byte for byte.
    text = read_text(path)
    return recorded is not None and recorded in {_digest(text or ""), hashlib.sha256(path.read_bytes()).hexdigest()}


def _blocks(text: str) -> list[str] | None:
    """The devspec blocks in a shared file, or None when a marker has no partner."""
    blocks = [block.replace("\r\n", "\n") for block in BLOCK_PATTERN.findall(text)]
    return blocks if text.count(BLOCK_START) == text.count(BLOCK_END) == len(blocks) else None


def file_status(root: Path, item: ManagedFile, recorded: str | None) -> str:
    """How a managed file on disk compares with the packaged one.

    missing, same, stale (untouched since it was installed), customized (changed by the project, with
    nothing newer to deliver), modified (changed by the project, and there is), unreadable, broken
    (damaged block markers), or protected (a project-owned file that exists).
    """
    path = root / item.path
    if not path.exists():
        return "missing"
    if item.ownership == PROJECT_OWNED:
        return "protected"
    text = read_text(path)
    if text is None:
        return "unreadable"
    if item.ownership == SHARED:
        blocks = _blocks(text)
        if blocks is None or len(blocks) > 1:
            return "broken"
        if not blocks:
            # Earlier releases owned the whole file; an untouched one is replaced, any other gains the block.
            return "stale" if _recorded_match(path, recorded) else "missing"
        text = blocks[0]
        untouched = _digest(text) == recorded
    else:
        untouched = _recorded_match(path, recorded)
    if _digest(text) == item.digest:
        return "same"
    if untouched:
        return "stale"
    return "customized" if recorded == item.digest else "modified"


def _merged(root: Path, item: ManagedFile, recorded: str | None) -> str:
    """The text to write for a shared file: the project's own text, byte for byte, with devspec's block in it."""
    path = root / item.path
    raw = path.read_bytes().decode("utf-8") if path.exists() else ""
    newline = "\r\n" if "\r\n" in raw else "\n"
    block = item.content.replace("\n", newline)
    if BLOCK_PATTERN.search(raw):
        return BLOCK_PATTERN.sub(lambda _: block, raw)
    own = "" if raw and _recorded_match(path, recorded) else _without_unmarked_block(raw)
    if not own.strip("\ufeff \r\n"):
        return block + newline
    # Always one blank line, so _without_block can take back exactly what was added.
    return own + (newline if own.endswith("\n") else newline * 2) + block + newline


def _without_unmarked_block(raw: str) -> str:
    """Drop the lines a release before the markers generated, so the commands are not listed twice."""
    if not UNMARKED_COMMAND.search(raw):
        return raw
    raw = re.sub(rf"^# devspec\r?\n(?:\r?\n)*{re.escape(UNMARKED_GUIDANCE)}\r?\n?", "", raw, flags=re.MULTILINE)
    return UNMARKED_COMMAND.sub("", raw).lstrip("\r\n")


def _without_block(raw: str) -> str:
    """The project's own text once devspec's block, and the blank line devspec put before it, are gone."""
    match = BLOCK_PATTERN.search(raw)
    before, after = raw[:match.start()], re.sub(r"^\r?\n", "", raw[match.end():])
    return (before if after else re.sub(r"(\r?\n)\r?\n$", r"\1", before)) + after


def _write_target(root: Path, item: ManagedFile) -> Path:
    path = root / item.path
    if item.ownership == SHARED and path.is_symlink():
        # A project may link AGENTS.md to another instruction file it owns inside the repository.
        path = path.resolve()
        root = root.resolve()
    if not is_contained(root, path):
        raise ValueError(f"Refusing to write through a link or outside the target: {path}")
    return path


CONFLICTS = {
    "modified": "has local changes",
    "unreadable": "is not UTF-8 text; save it as UTF-8 first",
    "broken": "has incomplete or repeated devspec markers; keep one start and one end marker, or remove both",
}


def _plan(root: Path, files: tuple[ManagedFile, ...], recorded: dict[str, str], *, force: bool, update: bool, retired: set[str]) -> tuple[list[ManagedFile], list[str]]:
    writable: list[ManagedFile] = []
    conflicts: list[str] = []
    for item in files:
        name = item.path.as_posix()
        status = file_status(root, item, recorded.get(name))
        # --force replaces devspec's own files. A shared file it cannot read or parse holds project text.
        forced = force and not (item.ownership == SHARED and status in ("unreadable", "broken"))
        # A retired file of a host that comes back is refreshed even by init; it was out of use.
        if status == "missing" or forced and status in (*CONFLICTS, "customized") or status == "stale" and (update or force or name in retired):
            writable.append(item)
        elif status == "stale":
            conflicts.append(f"{name} is from another devspec version; run devspec sync first")
        elif status in CONFLICTS:
            conflicts.append(f"{name} {CONFLICTS[status]}")
    return writable, conflicts


def _write(root: Path, items: list[ManagedFile], recorded: dict[str, str]) -> None:
    targets = [(_write_target(root, item), item) for item in items]
    if not is_contained(root, root / MANIFEST_PATH):
        raise ValueError(f"Refusing to write through a link or outside the target: {root / MANIFEST_PATH}")
    for path, item in targets:
        save(path, _merged(root, item, recorded.get(item.path.as_posix())) if item.ownership == SHARED else item.content)


def _obsolete(root: Path, manifest: dict | None, files: tuple[ManagedFile, ...]) -> dict[str, dict]:
    """Framework files an earlier version or a wider profile installed that this one does not ship."""
    # A name in another case is the same file on Windows and macOS.
    current = {item.path.as_posix().casefold() for item in files}
    found = {}
    for name, entry in sorted({**_entries(manifest, "retained_obsolete"), **_entries(manifest)}.items()):
        path = root / name
        if name.casefold() in current or entry.get("ownership") == PROJECT_OWNED or not path.is_file():
            continue
        if entry.get("ownership") == SHARED and BLOCK_START not in (read_text(path) or ""):
            continue
        found[name] = entry
    return found


def _prune(root: Path, obsolete: dict[str, dict], *, dry_run: bool) -> tuple[list[str], list[str]]:
    """Delete retired framework files nobody changed. Returns (removed, kept with the reason)."""
    removed: list[str] = []
    kept: list[str] = []
    for name, entry in obsolete.items():
        path = root / name
        plain = PurePosixPath(name).as_posix() == name and ".." not in name.split("/")
        if not plain or not RETIRED_LOCATIONS.match(name) or not is_contained(root, path):
            kept.append(f"{name}: it is a link or outside the folders devspec installs into")
            continue
        shared = entry.get("ownership") == SHARED
        raw = path.read_bytes().decode("utf-8") if shared else ""
        blocks = _blocks(raw) if shared else None
        if shared and (blocks is None or len(blocks) != 1 or _digest(blocks[0]) != entry.get("sha256")):
            kept.append(f"{name}: its devspec block has local changes")
            continue
        if not shared and not _recorded_match(path, entry.get("sha256")):
            kept.append(f"{name}: it has local changes")
            continue
        rest = _without_block(raw) if shared else ""
        if rest.strip("\ufeff \r\n"):
            removed.append(f"{name} (the devspec block only)")
            if not dry_run:
                save(path, rest)
            continue
        removed.append(name)
        if not dry_run:
            path.unlink()
            for folder in path.parents:
                if folder == root or any(folder.iterdir()):
                    break
                folder.rmdir()
    return removed, kept


# Commands -----------------------------------------------------------------------------------------

def install_framework(root: Path, profile: str, repo_state: str, *, force: bool = False) -> tuple[str, str]:
    """Install a profile, keeping the hosts already installed. Returns the profile and state recorded."""
    previous = read_install_manifest(root)
    newer = _newer_install(previous)
    if newer and not force:
        raise ValueError(NEWER_INSTALL.format(installed=newer, cli=__version__))
    installed = manifest_profile(root)
    profile = parse_profile(f"{installed},{profile}" if installed else profile)
    repo_state = _repository_state(root, repo_state)
    files = managed_payload(profile, repo_state)
    recorded = _recorded(previous)
    writable, conflicts = _plan(root, files, recorded, force=force, update=False, retired=set(_entries(previous, "retained_obsolete")))
    if conflicts:
        raise ValueError("; ".join(conflicts))
    _write(root, writable, recorded)
    _write_manifest(root, profile, repo_state, files, previous)
    return profile, repo_state


def diff_framework(root: Path, profile: str) -> dict[str, list[str]]:
    profile = parse_profile(profile)
    manifest = read_install_manifest(root)
    files = managed_payload(profile, _repository_state(root, "existing"))
    recorded = _recorded(manifest)
    report: dict[str, list[str]] = {"profile": [], "missing": [], "modified": [], "stale": [], "obsolete": []}
    if manifest and manifest_profile(root) != profile:
        report["profile"].append(f"manifest profile is '{manifest.get('profile')}', requested profile is '{profile}'")
    for item in files:
        name = item.path.as_posix()
        status = file_status(root, item, recorded.get(name))
        if status in ("missing", "stale"):
            report[status].append(name)
        elif status in (*CONFLICTS, "customized"):
            report["modified"].append(name)
    report["obsolete"] = list(_obsolete(root, manifest, files))
    return report


@dataclass
class SyncReport:
    written: list[str]
    conflicts: list[str]
    customized: list[str]
    unchanged: int
    obsolete: list[str]
    removed: list[str]
    kept: list[str]


def sync_framework(root: Path, profile: str, *, dry_run: bool = False, force: bool = False, prune: bool = False) -> SyncReport:
    profile = parse_profile(profile)
    previous = read_install_manifest(root)
    newer = _newer_install(previous)
    if newer and not force:
        raise ValueError(NEWER_INSTALL.format(installed=newer, cli=__version__))
    state = _repository_state(root, "existing")
    files = managed_payload(profile, state)
    recorded = _recorded(previous)
    writable, conflicts = _plan(root, files, recorded, force=force, update=True, retired=set())
    customized = [] if force else [item.path.as_posix() for item in files if file_status(root, item, recorded.get(item.path.as_posix())) == "customized"]
    obsolete = _obsolete(root, previous, files)
    report = SyncReport([item.path.as_posix() for item in writable], conflicts, customized, len(files) - len(writable) - len(customized), list(obsolete), [], [])
    if conflicts:
        return report
    if not dry_run:
        _write(root, writable, recorded)
    if prune:
        report.removed, report.kept = _prune(root, obsolete, dry_run=dry_run)
        gone = {name.split(" (", 1)[0] for name in report.removed}
        report.obsolete = [name for name in obsolete if name not in gone]
    if not dry_run:
        _write_manifest(root, profile, state, files, previous)
    return report


def _changed_files(root: Path, profile: str) -> list[str]:
    """Framework files that differ from both the packaged version and the one that was installed."""
    recorded = _recorded(read_install_manifest(root))
    return [
        item.path.as_posix() for item in managed_payload(profile, "existing")
        if file_status(root, item, recorded.get(item.path.as_posix())) in (*CONFLICTS, "customized")
    ]


def _governs_agents(name: str) -> bool:
    return name.startswith(("devspec/contracts/", "devspec/protocols/")) or not name.startswith("devspec/")


def doctor(root: Path, profile: str) -> list[str]:
    """Problems that stop the workflow, or that change what an agent is allowed to do."""
    profile = parse_profile(profile)
    recorded = _recorded(read_install_manifest(root))
    issues = [
        f"missing: {item.path.as_posix()}" + (" (the devspec block)" if (root / item.path).exists() else "")
        for item in managed_payload(profile, "existing") if file_status(root, item, recorded.get(item.path.as_posix())) == "missing"
    ]
    if read_install_manifest(root):
        issues.extend(
            f"changed since it was installed: {name}; restore it with devspec sync --force, and keep project rules in devspec/foundation/rules.md"
            for name in _changed_files(root, profile) if _governs_agents(name)
        )
    for path in sorted((root / "devspec/contracts").glob("devspec.*.md")) + sorted((root / "devspec/protocols").glob("*.xml")):
        text = read_text(path)
        try:
            ElementTree.fromstring(workflow_block(text or "") if path.suffix == ".md" else text or "")
        except (ValueError, ElementTree.ParseError) as exc:
            issues.append(f"cannot be read: {path.relative_to(root).as_posix()}: {exc}")
    for forbidden in ("devspec/work-items/current.md", "devspec/current-work-item.json", "devspec/repositories.json"):
        if (root / forbidden).exists():
            issues.append(f"private per-worktree state must not be in the repository: {forbidden}")
    for label, migrate in (("renamed work-item value", migrate_renamed_meta), ("flat quickfix record", migrate_flat_quickfixes), ("legacy record layout", migrate_record_layout)):
        pending, stuck = migrate(root, dry_run=True)
        issues.extend(f"{label}: {change}; run devspec sync" for change in pending)
        issues.extend(f"{label} cannot be migrated: {item}; resolve it by hand, then run devspec sync" for item in stuck)
    return issues + record_issues(root)


def doctor_warnings(root: Path, profile: str) -> list[str]:
    profile = parse_profile(profile)
    manifest = read_install_manifest(root)
    warnings: list[str] = []
    if not manifest:
        warnings.append(f"install manifest is missing: {MANIFEST_PATH.as_posix()}")
        warnings.extend(f"differs from devspec {__version__}: {name}" for name in _changed_files(root, profile))
    else:
        if manifest_profile(root) != profile:
            warnings.append(f"profile mismatch: manifest has '{manifest.get('profile')}', doctor checked '{profile}'")
        if manifest.get("devspec_version") != __version__:
            warnings.append(f"installed devspec version '{manifest.get('devspec_version', 'unknown')}' differs from package version '{__version__}'")
        warnings.extend(f"changed since it was installed: {name}" for name in _changed_files(root, profile) if not _governs_agents(name))
    return warnings + record_warnings(root)
