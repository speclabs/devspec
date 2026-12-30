"""Keep the website true to the contracts and the guides.

The playground repeats the transitions, and the page repeats commands and answers, so each copy is
compared with its source here.
"""

from __future__ import annotations

import hashlib
import html
import json
import re
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

from devspec import __version__
from devspec.definitions import COMMANDS
from devspec.framework import ADAPTERS, host_files
from scripts import build_website

REPO = Path(__file__).resolve().parents[1]
SITE = REPO / "website"
HOME = "https://speclabs.github.io/devspec/"
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
BY_NAME = {command.name: {step.outcome: step for step in command.transitions} for command in COMMANDS}


def text_of(name: str) -> str:
    return (SITE / name).read_text(encoding="utf-8")


def routes() -> dict:
    return json.loads(text_of("assets/playground/routes.js").split("window.DEVSPEC_ROUTES = ", 1)[1].rstrip().removesuffix(";"))


class Page(HTMLParser):
    def __init__(self, source: str) -> None:
        super().__init__()
        self.tags: list[tuple[str, dict[str, str]]] = []
        self.open: list[str] = []
        self.unbalanced: list[str] = []
        self.feed(source)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.tags.append((tag, {name: value or "" for name, value in attrs}))
        if tag not in VOID:
            self.open.append(tag)

    def handle_endtag(self, tag: str) -> None:
        if not self.open or self.open.pop() != tag:
            self.unbalanced.append(f"</{tag}> on line {self.getpos()[0]}")

    def all(self, tag: str) -> list[dict[str, str]]:
        return [attrs for name, attrs in self.tags if name == tag]


class PlaygroundTests(unittest.TestCase):
    def test_the_playground_uses_the_transitions_of_the_contracts(self) -> None:
        expected = {
            command.name: [{"outcome": t.outcome, "stage": t.stage, "run": t.run, "next": t.next} for t in command.transitions]
            for command in COMMANDS
        }
        self.assertEqual(expected, routes()["transitions"], "copy the changed transition into website/assets/playground/routes.js")

    def test_every_lever_is_a_real_outcome(self) -> None:
        for command, step in routes()["steps"].items():
            self.assertEqual(command == "clarify", not step["work"], f"{command} shows what the agent does at the stop")
            for outcome, detail in step["outcomes"].items():
                with self.subTest(command=command, outcome=outcome):
                    self.assertIn(outcome, BY_NAME[command])
                    blocked = BY_NAME[command][outcome].run == "blocked"
                    self.assertEqual(blocked, detail["kind"] == "stop")
                    self.assertEqual(blocked, "question" in detail and "answer" in detail)

    def test_every_other_wording_replaces_words_that_exist(self) -> None:
        def check(command: str, words: dict, where: str) -> None:
            step = routes()["steps"][command]
            with self.subTest(where):
                self.assertLessEqual(set(words) - {"answer", "variants"}, {"agent", "say", "work", "outcomes"})
                for outcome, changed in words.get("outcomes", {}).items():
                    self.assertLessEqual(set(changed), set(step["outcomes"][outcome]) - {"kind"})
            for name, variant in words.get("variants", {}).items():
                self.assertNotIn("variants", variant)
                check(command, variant, f"{where}, {name}")

        for command, step in routes()["steps"].items():
            for topic, words in step.get("topics", {}).items():
                self.assertIn(topic, {"orders-export", "orders-rename"})
                check(command, words, f"{command} about {topic}")
            for name, words in step.get("variants", {}).items():
                check(command, words, f"{command}, {name}")

    def test_every_scenario_follows_the_saved_next_action(self) -> None:
        for scenario in routes()["scenarios"]:
            following = resume = None
            for step in scenario["steps"]:
                with self.subTest(scenario=scenario["id"], step=step):
                    if "event" in step:
                        # The developer asks for a change, or another session picks the work up.
                        self.assertIn(step["event"], {"change", "close", "continue"})
                        following = "changerequest" if step["event"] == "change" else following
                        continue
                    if following is not None:
                        self.assertEqual(following, step["run"])
                    transition = BY_NAME[step["run"]][step["outcome"]]
                    if transition.next == "resume-origin":
                        following = resume
                    elif transition.next == "return-to-caller":
                        following = None
                    else:
                        following = transition.next.removeprefix("devspec.")
                    resume = step["run"] if transition.run == "blocked" else None

    def test_every_step_has_a_station(self) -> None:
        lines = text_of("assets/playground/rules.js").split("const LINES = {", 1)[1].split("};", 1)[0]
        # These two answer a question or change the request; the train waits where it is.
        for command in set(routes()["steps"]) - {"clarify", "changerequest"}:
            with self.subTest(command):
                self.assertIn(f'"{command}"', lines)


class PageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.source = text_of("index.html")
        cls.page = Page(cls.source)
        cls.guides = "\n".join(path.read_text(encoding="utf-8") for path in sorted((REPO / "docs").glob("*.md")))

    def test_every_command_has_an_example_from_the_guides(self) -> None:
        for command in COMMANDS:
            with self.subTest(command.name):
                found = re.search(rf'<code id="example-{command.name}" data-devspec="([^"]+)">([^<]+)</code>', self.source)
                self.assertIsNotNone(found)
                example = html.unescape(found.group(1))
                self.assertEqual(f"/devspec-{example}", html.unescape(found.group(2)))
                self.assertIn(f"/devspec-{example}", self.guides)

    def test_the_cheat_prompts_match_the_guide(self) -> None:
        guide = (REPO / "docs" / "cheat-prompts.md").read_text(encoding="utf-8")
        prompts = re.findall(r"^```text\n(.*?)\n```$", guide, re.DOTALL | re.MULTILINE)
        shown = re.findall(r'<code id="prompt-[^"]+"[^>]*>(.*?)</code>', self.source, re.DOTALL)
        self.assertTrue(prompts)
        self.assertEqual(prompts, [html.unescape(prompt) for prompt in shown])
        checked = re.search(r"checked on (\d+ \w+ \d{4})", guide).group(1)
        self.assertIn(f">{checked}</time>", self.source)

    def test_every_agent_host_can_be_chosen(self) -> None:
        radios = {attrs["value"] for attrs in self.page.all("input") if attrs.get("name") == "host"}
        self.assertEqual({"all", *ADAPTERS}, radios)
        for tag, group in (("select", r'<select data-setting="host">(.*?)</select>'), ("fieldset", r"<legend>Your agent host</legend>(.*?)</fieldset>")):
            for block in re.findall(group, self.source, re.DOTALL):
                names = re.findall(r">\s*([A-Z][^<]+)</(?:option|label)>", block)
                with self.subTest(list=tag):
                    self.assertEqual(sorted(names, key=str.lower), names, "the agent hosts are in alphabetical order")
                    self.assertEqual(["copilot"], re.findall(r'value="(\w+)" (?:selected|checked)', block))
        script = text_of("assets/site.js")
        for host in ADAPTERS:
            with self.subTest(host=host):
                files = re.search(rf'{host}: \{{ name: "[^"]+", files: "([^"]+)" \}}', script).group(1).split()
                for item in host_files(host):
                    self.assertTrue(any(item.path.as_posix().startswith(path) for path in files), f"git add misses {item.path}")
                self.assertLessEqual(set(files), set(re.search(r'all: \{ name: "[^"]+", files: "([^"]+)" \}', script).group(1).split()))

    def test_every_agent_host_has_a_fictional_picture_and_the_page_claims_no_partnership(self) -> None:
        agents = text_of("assets/playground/scene.js").split("const AGENTS = {", 1)[1].split("\n  };", 1)[0]
        self.assertEqual({"all", *ADAPTERS}, set(re.findall(r"^    (\w+): \{ fill: .+ picture: \[", agents, re.MULTILINE)))
        self.assertIn("not affiliated with, sponsored by or endorsed by", self.source)
        self.assertIn("fictional and drawn for this site", self.source)
        images = {path.name for path in SITE.rglob("*") if path.suffix in {".svg", ".png", ".jpg", ".gif", ".webp", ".ico"}}
        self.assertEqual({"favicon.svg", "icon.png", "share.png"}, images, "show no logo of an agent host")

    def test_the_cli_commands_come_from_the_guides(self) -> None:
        script = text_of("assets/site.js")
        for command in ("uv tool install devspec", "uv tool upgrade devspec", "pipx install devspec", "pipx upgrade devspec",
                        "winget install --id SpecLabs.Devspec --exact", "winget upgrade --id SpecLabs.Devspec --exact"):
            with self.subTest(command=command):
                self.assertIn(command, script)
                self.assertIn(command, self.guides)

    def test_the_markup_is_balanced_and_ids_are_unique(self) -> None:
        for name in ("index.html", "404.html"):
            page = Page(text_of(name))
            ids = [attrs["id"] for _, attrs in page.tags if "id" in attrs]
            with self.subTest(page=name):
                self.assertEqual([], page.unbalanced + page.open)
                self.assertEqual(len(ids), len(set(ids)))
                self.assertEqual(1, len(page.all("h1")))
                self.assertEqual("en", page.all("html")[0]["lang"])

    def test_accessibility_hooks_point_at_something(self) -> None:
        ids = {attrs["id"] for _, attrs in self.page.tags if "id" in attrs}
        for tag, attrs in self.page.tags:
            for name in ("aria-labelledby", "aria-describedby", "data-copy", "for"):
                for target in attrs.get(name, "").split():
                    with self.subTest(tag=tag, attribute=name, target=target):
                        self.assertIn(target, ids)
            if tag == "a" and attrs["href"].startswith("#"):
                with self.subTest(link=attrs["href"]):
                    self.assertIn(attrs["href"][1:], ids)
        levels = [int(tag[1]) for tag, _ in self.page.tags if re.fullmatch(r"h[1-6]", tag)]
        for before, after in zip(levels, levels[1:]):
            self.assertLessEqual(after - before, 1, "a heading level is skipped")

    def test_the_site_loads_nothing_from_elsewhere(self) -> None:
        for name in ("index.html", "404.html"):
            page = Page(text_of(name))
            loaded = [a["src"] for tag, a in page.tags if "src" in a]
            loaded += [a["href"] for a in page.all("link") if a.get("rel") != "canonical"]
            for target in loaded:
                with self.subTest(page=name, target=target):
                    self.assertNotIn("//", target)
                    self.assertTrue((SITE / target.removeprefix("/devspec/")).is_file())
        self.assertNotRegex(text_of("assets/site.css"), r"@import|url\(\"?https?:")

    def test_links_into_the_repository_resolve(self) -> None:
        own = re.compile(r"https://(?:github\.com/speclabs/devspec/(?:blob|tree)|raw\.githubusercontent\.com/speclabs/devspec)/main/([^\s\"')#]+)")
        for name in ("index.html", "404.html", "llms.txt", "sitemap.md", "assets/site.js"):
            for path in own.findall(text_of(name)):
                with self.subTest(page=name, path=path):
                    self.assertTrue((REPO / path).exists())

    def test_the_guide_for_contributors_names_every_file(self) -> None:
        guide = text_of("README.md")
        table = guide.split("## Where things are", 1)[1].split("\n## ", 1)[0]
        files = {path.relative_to(SITE).as_posix() for path in SITE.rglob("*") if path.is_file()} - {"README.md"}
        self.assertEqual(files, {name for row in re.findall(r"^\| (`.+?) \|", table, re.MULTILINE) for name in re.findall(r"`([^`]+)`", row)})

    def test_the_site_is_linked_from_the_readme_and_from_pypi(self) -> None:
        self.assertIn(f"]({HOME})", (REPO / "README.md").read_text(encoding="utf-8"))
        self.assertIn(f'Homepage = "{HOME}"', (REPO / "pyproject.toml").read_text(encoding="utf-8"))

    def test_only_the_command_form_hosts_accept_is_shown(self) -> None:
        for name in ("index.html", "llms.txt", "sitemap.md", "assets/playground/routes.js"):
            with self.subTest(page=name):
                self.assertNotRegex(text_of(name), r"/devspec[.:](?!<)[a-z-]+(?![\w-]|\.(?:md|agent))")


class SearchTests(unittest.TestCase):
    def test_the_page_describes_itself_to_search_engines(self) -> None:
        page = Page(text_of("index.html"))
        meta = {attrs.get("name") or attrs.get("property"): attrs["content"] for attrs in page.all("meta") if "content" in attrs}
        title = html.unescape(re.search(r"<title>(.+?)</title>", text_of("index.html")).group(1))
        self.assertLessEqual(len(title), 60)
        self.assertLessEqual(len(meta["description"]), 160)
        self.assertEqual([HOME], [attrs["href"] for attrs in page.all("link") if attrs.get("rel") == "canonical"])
        self.assertEqual((title, meta["description"], HOME), (meta["og:title"], meta["og:description"], meta["og:url"]))
        self.assertTrue((SITE / meta["og:image"].removeprefix(HOME)).is_file())

    def test_the_structured_answers_match_the_visible_ones(self) -> None:
        source = text_of("index.html")
        graph = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', source, re.DOTALL).group(1))["@graph"]
        structured = [(q["name"], q["acceptedAnswer"]["text"]) for part in graph if part["@type"] == "FAQPage" for q in part["mainEntity"]]
        shown = re.findall(r"<summary><h3>(.*?)</h3></summary>\s*<p>(.*?)</p>", source, re.DOTALL)
        plain = [tuple(html.unescape(re.sub(r"<[^>]+>", "", part)) for part in pair) for pair in shown]
        self.assertGreater(len(plain), 5)
        self.assertEqual(plain, structured)

    def test_the_built_site_has_the_sitemaps_and_the_full_text(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            output = Path(folder)
            build_website.build(output)
            links = {attrs["href"] for attrs in Page(text_of("index.html")).all("a") if not attrs["href"].startswith(("#", "https://"))}
            self.assertEqual({"llms.txt", "llms-full.txt", "sitemap.md", "sitemap.xml", "robots.txt"}, links)
            for link in links:
                self.assertTrue((output / link).is_file(), link)
            namespace = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
            built = (output / "index.html").read_text(encoding="utf-8")
            self.assertEqual([__version__] * 2, re.findall(r'(?:<span data-version>v|"softwareVersion": ")([^<"]+)', built))
            self.assertFalse((output / "README.md").exists(), "the guide for contributors is not part of the site")
            for name in ("index.html", "404.html"):
                source = [a.get("src") or a["href"] for tag, a in Page(text_of(name)).tags if (a.get("src") or a.get("href", "")).endswith((".css", ".js")) and tag in {"script", "link"}]
                loaded = re.findall(r'(?:src|href)="([^"]+\.(?:css|js))\?v=(\w+)"', (output / name).read_text(encoding="utf-8"))
                self.assertTrue(source)
                self.assertEqual(source, [path for path, _ in loaded], f"{name} loads a file without a tag")
                for path, tag in loaded:
                    content = (output / path.removeprefix("/devspec/")).read_bytes()
                    self.assertTrue(hashlib.sha256(content).hexdigest().startswith(tag), path)
            sitemap = ElementTree.parse(output / "sitemap.xml").getroot()
            self.assertEqual([HOME], [node.text for node in sitemap.iter(f"{namespace}loc")])
            self.assertRegex(next(sitemap.iter(f"{namespace}lastmod")).text, r"^\d{4}-\d{2}-\d{2}$")
            self.assertIn(f"Sitemap: {HOME}sitemap.xml", (output / "robots.txt").read_text(encoding="utf-8"))
            full = (output / "llms-full.txt").read_text(encoding="utf-8")
            self.assertEqual([], [link for link in re.findall(r"\]\(([^)\s]+)\)", full) if not link.startswith("https://")])
        guides = {path.stem for path in (REPO / "docs").glob("*.md")}
        self.assertEqual(guides, set(build_website.GUIDES), "list a new guide in scripts/build_website.py")
        for guide in guides:
            with self.subTest(guide=guide):
                self.assertIn(f"Source: {build_website.BLOB}docs/{guide}.md", full)
                self.assertIn(f"docs/{guide}.md", text_of("llms.txt"))
                self.assertIn(f"docs/{guide}.md", text_of("sitemap.md"))


if __name__ == "__main__":
    unittest.main()
