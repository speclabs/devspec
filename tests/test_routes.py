"""Walk the route graph the contracts define, so a dead end fails a test instead of a developer.

The consistency tests check wording. These check that following the wording gets somewhere.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from devspec.definitions import COMMANDS
from devspec.records import QUICKFIX_STAGES, TERMINAL_STAGES, WORK_ITEM_STAGES, legal_next

REPO = Path(__file__).resolve().parents[1]
BY_NAME = {f"devspec.{command.name}": command for command in COMMANDS}
PLACEHOLDERS = {"caller", "origin"}


def accepts(command: str, stage: str) -> bool:
    return bool({stage, "any"} & set(BY_NAME[command].entry_stages))


class RouteTests(unittest.TestCase):
    def test_every_command_says_which_stages_it_accepts(self) -> None:
        known = {*WORK_ITEM_STAGES, *QUICKFIX_STAGES, "foundation", "any"}
        for command in COMMANDS:
            with self.subTest(command.name):
                self.assertTrue(command.entry_stages, "without this no test can follow the route")
                self.assertTrue(set(command.entry_stages) <= known, command.entry_stages)
                self.assertFalse(set(command.entry_stages) & set(TERMINAL_STAGES), "a final record is never reopened")

    def test_every_transition_lands_where_the_next_command_starts(self) -> None:
        for command in COMMANDS:
            for step in command.transitions:
                if step.stage in PLACEHOLDERS or step.next not in BY_NAME:
                    continue
                with self.subTest(command=command.name, outcome=step.outcome):
                    self.assertTrue(accepts(step.next, step.stage), f"{step.next} does not accept stage {step.stage}")

    def reachable(self, start: str, stages: tuple[str, ...]) -> set[str]:
        seen, queue = {start}, [start]
        while queue:
            stage = queue.pop()
            for command in COMMANDS:
                if stage not in command.entry_stages:
                    continue
                for step in command.transitions:
                    if step.stage in stages and step.stage not in seen:
                        seen.add(step.stage)
                        queue.append(step.stage)
        return seen

    def test_work_can_be_finished_from_every_open_stage(self) -> None:
        for stages in (WORK_ITEM_STAGES, QUICKFIX_STAGES):
            for stage in stages:
                if stage in TERMINAL_STAGES or stage == "routed":
                    continue
                with self.subTest(stages=stages, stage=stage):
                    self.assertIn("complete", self.reachable(stage, stages))

    def test_an_open_record_always_names_a_command_that_accepts_it(self) -> None:
        for stages in (WORK_ITEM_STAGES, QUICKFIX_STAGES):
            for stage, commands in legal_next(stages).items():
                with self.subTest(stage=stage):
                    self.assertEqual(stage in TERMINAL_STAGES, not commands)

    def test_every_blocker_has_a_command_to_return_to(self) -> None:
        for command in COMMANDS:
            for step in command.transitions:
                if step.run == "blocked":
                    with self.subTest(command=command.name, outcome=step.outcome):
                        self.assertEqual("devspec.clarify", step.next)
                        self.assertTrue(accepts(f"devspec.{command.name}", step.stage), "the resumed command must accept the stage it blocked at")

    def test_an_open_work_item_can_be_withdrawn_but_never_completed_without_review(self) -> None:
        final = {(command.name, step.stage) for command in COMMANDS for step in command.transitions if step.stage in TERMINAL_STAGES}
        self.assertEqual({("review", "complete"), ("changerequest", "withdrawn"), ("quickfix", "complete"), ("quickfix", "withdrawn"), ("investigate", "complete")}, final)

    def test_every_route_a_guide_shows_exists_and_ends_at_the_review(self) -> None:
        pages = [REPO / "README.md", REPO / "devspec/lifecycle.md", *sorted((REPO / "docs").glob("*.md"))]
        # Guides show the form a developer types, and records and contracts the name with a dot.
        arrow, name = r"`?\s*→\s*`?", r"/?devspec[.-][\w-]+"
        found = 0
        for page in pages:
            for route in re.findall(rf"{name}(?:{arrow}{name})+", page.read_text(encoding="utf-8")):
                names = [f"devspec.{command}" for command in re.findall(r"devspec[.-]([\w-]+)", route)]
                found += 1
                with self.subTest(page=page.name, route=" -> ".join(names)):
                    for first, second in zip(names, names[1:]):
                        self.assertIn(second, {step.next for step in BY_NAME[first].transitions}, f"{first} never leads to {second}")
                    if len(names) > 2:
                        self.assertNotEqual("devspec.implement", names[-1], "only an accepted review completes a work item")
        self.assertGreater(found, 5, "the route scan found almost nothing; the pattern is probably wrong")


if __name__ == "__main__":
    unittest.main()
