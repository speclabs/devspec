"""Command-line interface for installing, comparing, and synchronizing devspec."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from . import __version__
from .framework import ADAPTERS, diff_framework, doctor, doctor_warnings, install_framework, manifest_profile, parse_profile, sync_framework
from .records import migrate_flat_quickfixes, migrate_record_layout, migrate_renamed_meta


def profile_argument(value: str) -> str:
    try:
        return parse_profile(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(str(exc)) from exc


def parser() -> argparse.ArgumentParser:
    root = argparse.ArgumentParser(prog="devspec")
    root.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    sub = root.add_subparsers(dest="command", required=True)
    sub.add_parser("version", help="Print the devspec version (alias for --version)")
    summaries = {
        "init": "Install the framework, or add an agent host to an installation",
        "doctor": "Check the installed files and the saved work records",
        "diff": "Compare the installed files with this version",
        "sync": "Update the installed files to this version and migrate older records",
    }
    hosts = f"all, or one or more of {', '.join(ADAPTERS)} separated by commas"
    for name, summary in summaries.items():
        cmd = sub.add_parser(name, help=summary)
        cmd.add_argument("--target", default=".", help="Repository to work on (default: the current folder)")
        default = "all" if name == "init" else None
        cmd.add_argument("--profile", type=profile_argument, default=default, metavar="HOSTS", help=f"{hosts} (default: {default or 'the installed profile'})")
        if name == "init":
            cmd.add_argument("--repo-state", choices=("new", "existing"), required=True)
        if name in ("init", "sync"):
            cmd.add_argument("--force", action="store_true", help="Overwrite framework files that have local changes")
        if name == "sync":
            cmd.add_argument("--dry-run", action="store_true", help="Show what would change without writing files")
            cmd.add_argument("--prune", action="store_true", help="Also delete retired framework files that have no local changes")
    return root


def _report(title: str, values: list[str]) -> None:
    if values:
        print(f"{title}:")
        print("\n".join(f"- {value}" for value in values))


def run_init(target: Path, args) -> int:
    profile, state = install_framework(target, args.profile, args.repo_state, force=args.force)
    print(f"Initialized devspec ({profile}) in {target}")
    if state != args.repo_state:
        print(f"devspec/foundation/repository-state.md already says '{state}' and was kept.")
    return 0


def run_doctor(target: Path, profile: str) -> int:
    issues = doctor(target, profile)
    warnings = doctor_warnings(target, profile)
    _report("devspec doctor found errors", issues)
    _report("Warnings", warnings)
    if not issues and not warnings:
        print(f"devspec doctor passed for {target} ({profile})")
    return 1 if issues else 0


def run_diff(target: Path, profile: str) -> int:
    report = diff_framework(target, profile)
    for title, key in (("Profile mismatches", "profile"), ("Missing files", "missing"), ("Locally modified files", "modified"), ("Stale packaged files", "stale"), ("Retained obsolete files", "obsolete")):
        _report(title, report[key])
    if not any(report.values()):
        print("No devspec differences found.")
    return 1 if any(report.values()) else 0


def run_sync(target: Path, profile: str, args) -> int:
    report = sync_framework(target, profile, dry_run=args.dry_run, force=args.force, prune=args.prune)
    if report.conflicts:
        _report("Sync conflicts", report.conflicts)
        _report("Retained obsolete files", report.obsolete)
        print("Nothing was written. Review each file above; --force replaces framework files that have local changes.")
        return 1
    renamed, unnamed = migrate_renamed_meta(target, dry_run=args.dry_run)
    moved, unmoved = migrate_flat_quickfixes(target, dry_run=args.dry_run)
    wrapped, unwrapped = migrate_record_layout(target, dry_run=args.dry_run)
    print(f"{'Dry run for' if args.dry_run else 'Synchronized'} devspec ({profile}) in {target}")
    for title, preview, values in (
        ("Files written", "Files that would be written", report.written),
        ("Work-item values renamed", "Work-item values that would be renamed", renamed),
        ("Quickfix records moved", "Quickfix records that would be moved", moved),
        ("Work-item records wrapped", "Work-item records that would be wrapped", wrapped),
        ("Retired files deleted", "Retired files that would be deleted", report.removed),
    ):
        _report(preview if args.dry_run else title, values)
    _report("Files kept with your changes", report.customized)
    _report("Quickfix records left in place", unmoved)
    _report("Work-item records left in place", unnamed + unwrapped)
    _report("Retired files kept", report.kept)
    _report("Retained obsolete files", report.obsolete)
    if report.obsolete and not args.prune:
        print("Run sync again with --prune to delete the ones that have no local changes.")
    print(f"Unchanged files: {report.unchanged}")
    return 0


def main(argv: list[str] | None = None) -> int:
    for stream in (sys.stdout, sys.stderr):
        # A path the console cannot show must not turn a finished command into a failed one.
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="backslashreplace")
    root = parser()
    args = root.parse_args(argv)
    if args.command == "version":
        print(f"devspec {__version__}")
        return 0
    target = Path(args.target).resolve()
    if not target.is_dir():
        root.error(f"target is not a directory: {target}")
    try:
        if args.command == "init":
            return run_init(target, args)
        profile = args.profile or manifest_profile(target)
        if args.command == "sync":
            if not profile:
                raise ValueError("no usable install manifest here; name the agent hosts with --profile")
            return run_sync(target, profile, args)
        return (run_doctor if args.command == "doctor" else run_diff)(target, profile or "all")
    except (OSError, ValueError) as exc:
        print(f"{args.command} failed: {exc}")
        return 2
