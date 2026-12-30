"""Build the website: copy website/, fill in the version, tag the scripts and styles, join the guides into llms-full.txt, and date the sitemap."""

from __future__ import annotations

import argparse
import hashlib
import re
import shutil
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "website"
BLOB = "https://github.com/speclabs/devspec/blob/main/"
GUIDES = (
    "quickstart", "workflows", "how-to", "command-examples", "cheat-prompts", "setup-python", "setup-winget",
    "setup-homebrew", "manual-copy", "setup-lifecycle", "upgrade", "versioning",
)


def absolute_links(text: str, guide: str) -> str:
    """Point relative links at the repository, because the joined file has no neighbours."""
    def replace(match: re.Match[str]) -> str:
        target = match.group(1)
        if target.startswith(("https://", "http://", "mailto:")):
            return match.group(0)
        path, _, heading = target.partition("#")
        page = (ROOT / "docs" / (path or f"{guide}.md")).resolve().relative_to(ROOT).as_posix()
        return f"]({BLOB}{page}{'#' + heading if heading else ''})"

    return re.sub(r"\]\(([^)\s]+)\)", replace, text)


def full_text() -> str:
    summary = (SOURCE / "llms.txt").read_text(encoding="utf-8").split("\n## Guides\n", 1)[0].strip()
    parts = [summary]
    for guide in GUIDES:
        text = (ROOT / "docs" / f"{guide}.md").read_text(encoding="utf-8").strip()
        parts.append(f"Source: {BLOB}docs/{guide}.md\n\n{absolute_links(text, guide)}")
    return "\n\n---\n\n".join(parts) + "\n"


def version() -> str:
    source = (ROOT / "src" / "devspec" / "__init__.py").read_text(encoding="utf-8")
    return re.search(r'^__version__ = "([^"]+)"$', source, re.MULTILINE).group(1)


def tagged(text: str, output: Path) -> str:
    """Add a tag to each script and style link that changes with the file.

    GitHub Pages lets a browser keep a file for ten minutes. Without the tag, a new page could run with an old script.
    """
    def replace(match: re.Match[str]) -> str:
        content = (output / match.group(2)).read_bytes()
        return f'{match.group(1)}{match.group(2)}?v={hashlib.sha256(content).hexdigest()[:10]}"'

    return re.sub(r'((?:src|href)="(?:/devspec/)?)(assets/[^"?]+\.(?:css|js))"', replace, text)


def last_changed() -> str | None:
    """The date of the newest commit that touched the website, or None outside a Git checkout."""
    command = ["git", "log", "-1", "--format=%cs", "--", "website"]
    try:
        return subprocess.run(command, cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip() or None
    except (OSError, subprocess.CalledProcessError):
        return None


def build(output: Path) -> None:
    shutil.copytree(SOURCE, output, dirs_exist_ok=True, ignore=shutil.ignore_patterns("README.md"))
    for page in (output / "index.html", output / "404.html"):
        text = tagged(page.read_text(encoding="utf-8"), output)
        text = re.sub(r'(<span data-version>v|"softwareVersion": ")[^<"]+', rf"\g<1>{version()}", text)
        page.write_text(text, encoding="utf-8", newline="\n")
    (output / "llms-full.txt").write_text(full_text(), encoding="utf-8", newline="\n")
    if date := last_changed():
        sitemap = output / "sitemap.xml"
        dated = re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{date}</lastmod>", sitemap.read_text(encoding="utf-8"))
        sitemap.write_text(dated, encoding="utf-8", newline="\n")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "build" / "website", help="Folder to write, build/website by default")
    output = parser.parse_args().output
    build(output)
    print(f"Built {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
