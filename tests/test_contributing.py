from __future__ import annotations

import json
import re
import shutil
import subprocess
import textwrap
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SENTENCE = "I have read the CLA Document and I hereby sign the CLA"

# Runs the workflow's own script against a pretend GitHub and prints what it did.
HARNESS = """
const { script, scenario } = JSON.parse(require('fs').readFileSync(0, 'utf8'));
process.env.CLA_VERSION = 'v1.0';
const out = { status: null, comment: null, signed: scenario.signed || [], failed: false };
const missing = () => { throw Object.assign(new Error('Not Found'), { status: 404 }); };
const { pull, commits, comment } = scenario;
const listCommits = Symbol('commits'), listComments = Symbol('comments');
const github = {
  paginate: async method => method === listCommits ? commits : [],
  rest: {
    pulls: { get: async () => ({ data: { commits: commits.length, head: { sha: 'abc' }, user: pull } }), listCommits },
    issues: { listComments, createComment: async a => { out.comment = a.body; }, updateComment: async a => { out.comment = a.body; } },
    users: { getByUsername: async () => missing() },
    git: { getRef: async () => ({}) },
    repos: {
      createCommitStatus: async a => { out.status = a.state; },
      getContent: async () => out.signed.length
        ? { data: { sha: 's', content: Buffer.from(JSON.stringify({ signedContributors: out.signed })).toString('base64') } } : missing(),
      createOrUpdateFileContents: async a => { out.signed = JSON.parse(Buffer.from(a.content, 'base64').toString()).signedContributors; },
    },
  },
};
const context = {
  repo: { owner: 'speclabs', repo: 'devspec' }, sha: 'def', eventName: comment ? 'issue_comment' : 'pull_request_target',
  payload: { repository: { id: 1 }, pull_request: { number: 7 }, issue: { number: 7 }, comment },
};
const core = { error: message => console.error(message), setFailed: () => { out.failed = true; } };
const AsyncFunction = (async () => {}).constructor;
new AsyncFunction('github', 'context', 'core', script)(github, context, core).then(() => console.log(JSON.stringify(out)));
"""


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


def person(login: str, number: int) -> dict:
    return {"login": login, "id": number}


def commit(author: dict | None, email: str, message: str = "feat: change") -> dict:
    return {"author": author, "commit": {"author": {"name": "Name", "email": email}, "message": message}}


class ContributingFilesTests(unittest.TestCase):
    def test_the_agreement_names_its_owner_version_and_grants(self) -> None:
        agreement = read("CLA.md")
        self.assertTrue(agreement.startswith("# devspec Individual Contributor License Agreement\n\nVersion 1.0\n"))
        self.assertIn('Vikram Reddy (the "Owner"), the copyright owner of devspec', agreement)
        self.assertEqual(
            ["1", "2", "2a", "3", "4", "5", "6", "7", "8"], re.findall(r"^## (\d+a?)\. ", agreement, re.MULTILINE)
        )

    def test_the_sentence_to_sign_is_the_same_everywhere(self) -> None:
        for page in ("CLA.md", "CONTRIBUTING.md"):
            with self.subTest(page=page):
                self.assertIn(f"```\n{SENTENCE}\n```", read(page))
        self.assertIn(f"const SIGN_SENTENCE = '{SENTENCE}';", read(".github/workflows/cla.yml"))

    def test_a_new_agreement_version_starts_a_new_signature_file(self) -> None:
        version = re.search(r"^Version (\S+)$", read("CLA.md"), re.MULTILINE).group(1)
        self.assertIn(f"CLA_VERSION: v{version}\n", read(".github/workflows/cla.yml"))

    def test_contributors_can_find_the_agreement(self) -> None:
        self.assertIn("/blob/main/CONTRIBUTING.md), and I'll sign the CLA", read(".github/pull_request_template.md"))
        self.assertIn("[Contributor License Agreement](CLA.md)", read("CONTRIBUTING.md"))
        for page in ("CONTRIBUTING.md", "CLA.md"):
            self.assertIn(f"https://github.com/speclabs/devspec/blob/main/{page}", read("README.md"))


class SigningCheckTests(unittest.TestCase):
    ALICE, BOB = person("alice", 1), person("bob", 2)

    def run_check(self, opener: dict, commits: list[dict], signed: tuple[dict, ...] = (), comment: tuple[dict, str] | None = None) -> dict:
        node = shutil.which("node")
        if not node:
            self.skipTest("needs Node.js")
        scenario = {"pull": opener, "commits": commits, "signed": [{"name": p["login"], "id": p["id"]} for p in signed]}
        if comment:
            scenario["comment"] = {"id": 5, "user": comment[0], "body": comment[1], "created_at": "2026-12-30T00:00:00Z"}
        script = textwrap.dedent(read(".github/workflows/cla.yml").split("          script: |\n", 1)[1])
        result = subprocess.run(
            [node, "-e", HARNESS], input=json.dumps({"script": script, "scenario": scenario}),
            capture_output=True, text=True, encoding="utf-8", timeout=60,
        )
        self.assertEqual(0, result.returncode, result.stderr)
        outcome = json.loads(result.stdout)
        self.assertFalse(outcome["failed"], result.stderr)
        return outcome

    def test_it_never_runs_pull_request_code_with_its_write_access(self) -> None:
        workflow = read(".github/workflows/cla.yml")
        self.assertNotIn("actions/checkout", workflow)
        self.assertNotRegex(workflow, r"(?m)^\s*(- )?run:")
        self.assertNotIn("${{", workflow.split("script: |", 1)[1])
        for action in re.findall(r"(?m)^\s*(?:- )?uses: (\S+)", workflow):
            self.assertRegex(action, r"@[0-9a-f]{40}$")

    def test_an_unsigned_author_is_asked_to_sign(self) -> None:
        outcome = self.run_check(self.ALICE, [commit(self.ALICE, "alice@example.com")])
        self.assertEqual("failure", outcome["status"])
        self.assertIn("`alice`", outcome["comment"])
        self.assertIn(SENTENCE, outcome["comment"])

    def test_the_exact_sentence_signs_and_other_text_does_not(self) -> None:
        commits = [commit(self.ALICE, "alice@example.com")]
        outcome = self.run_check(self.ALICE, commits, comment=(self.ALICE, SENTENCE))
        self.assertEqual("success", outcome["status"])
        self.assertEqual([1], [entry["id"] for entry in outcome["signed"]])
        outcome = self.run_check(self.ALICE, commits, comment=(self.ALICE, f"{SENTENCE}, maybe"))
        self.assertEqual([], outcome["signed"])

    def test_nobody_signs_for_someone_else(self) -> None:
        outcome = self.run_check(self.ALICE, [commit(self.ALICE, "alice@example.com")], comment=(self.BOB, SENTENCE))
        self.assertEqual(("failure", []), (outcome["status"], outcome["signed"]))

    def test_an_ai_co_author_does_not_block_a_signed_author(self) -> None:
        for email in ("noreply@anthropic.com", "223556219+Copilot@users.noreply.github.com", "noreply@openai.com"):
            with self.subTest(email=email):
                message = f"feat: change\n\nCo-Authored-By: Agent <{email}>"
                outcome = self.run_check(self.ALICE, [commit(self.ALICE, "alice@example.com", message)], signed=(self.ALICE,))
                self.assertEqual("success", outcome["status"])

    def test_a_human_co_author_still_signs(self) -> None:
        message = "feat: change\n\nCo-authored-by: Bob <2+bob@users.noreply.github.com>"
        commits = [commit(self.ALICE, "alice@example.com", message)]
        self.assertEqual("failure", self.run_check(self.ALICE, commits, signed=(self.ALICE,))["status"])
        self.assertEqual("success", self.run_check(self.ALICE, commits, signed=(self.ALICE, self.BOB))["status"])

    def test_the_person_who_opens_it_signs_for_commits_an_agent_authored(self) -> None:
        # Otherwise anyone could avoid the agreement by committing under an agent's email.
        commits = [commit(None, "noreply@anthropic.com")]
        self.assertEqual("failure", self.run_check(self.ALICE, commits)["status"])
        self.assertEqual("success", self.run_check(self.ALICE, commits, signed=(self.ALICE,))["status"])

    def test_the_owner_and_bots_do_not_sign(self) -> None:
        for opener in (person("gvreddy04", 3), person("dependabot[bot]", 4)):
            with self.subTest(opener=opener["login"]):
                self.assertEqual("success", self.run_check(opener, [commit(opener, "someone@example.com")])["status"])


if __name__ == "__main__":
    unittest.main()
