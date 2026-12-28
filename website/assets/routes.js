/* The routes the playground plays.

   "transitions" repeats every <transition> of devspec/contracts/. When a contract changes, change it here too;
   tests/test_website.py compares the two and walks every scenario. The part after the equals sign is plain JSON. */
window.DEVSPEC_ROUTES = {
  "transitions": {
    "changerequest": [
      {"outcome": "related-change-accepted", "stage": "refinement", "run": "active", "next": "devspec.refine"},
      {"outcome": "independent-request", "stage": "caller", "run": "active", "next": "devspec.story"},
      {"outcome": "classification-pending", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "withdrawn", "stage": "withdrawn", "run": "complete", "next": "none"}
    ],
    "clarify": [
      {"outcome": "decision-resolved", "stage": "origin", "run": "active", "next": "resume-origin"},
      {"outcome": "scope-before-planning", "stage": "origin", "run": "active", "next": "devspec.refine"},
      {"outcome": "scope-after-planning", "stage": "origin", "run": "active", "next": "devspec.changerequest"}
    ],
    "codebase-structure": [
      {"outcome": "foundation-updated", "stage": "foundation", "run": "active", "next": "devspec.coding-standards"},
      {"outcome": "targeted-update-complete", "stage": "foundation", "run": "active", "next": "return-to-caller"},
      {"outcome": "evidence-blocked", "stage": "foundation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "coding-standards": [
      {"outcome": "foundation-updated", "stage": "foundation", "run": "active", "next": "devspec.rules"},
      {"outcome": "targeted-update-complete", "stage": "foundation", "run": "active", "next": "return-to-caller"},
      {"outcome": "evidence-blocked", "stage": "foundation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "commit": [
      {"outcome": "committed", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "nothing-committed", "stage": "caller", "run": "active", "next": "return-to-caller"}
    ],
    "diagram": [
      {"outcome": "diagram-complete", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "standalone-complete", "stage": "foundation", "run": "complete", "next": "none"},
      {"outcome": "standalone-blocked", "stage": "foundation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "extract": [
      {"outcome": "foundation-ready", "stage": "foundation", "run": "active", "next": "devspec.story"},
      {"outcome": "evidence-blocked", "stage": "foundation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "implement": [
      {"outcome": "implemented", "stage": "review", "run": "active", "next": "devspec.review"},
      {"outcome": "plan-correction", "stage": "implementation", "run": "active", "next": "devspec.tasks"},
      {"outcome": "material-blocker", "stage": "implementation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "investigate": [
      {"outcome": "cause-proven", "stage": "triage", "run": "active", "next": "devspec.quickfix"},
      {"outcome": "routed", "stage": "routed", "run": "active", "next": "devspec.story"},
      {"outcome": "evidence-needed", "stage": "triage", "run": "blocked", "next": "devspec.clarify"},
      {"outcome": "closed-without-fix", "stage": "complete", "run": "complete", "next": "none"},
      {"outcome": "in-progress-work", "stage": "caller", "run": "active", "next": "return-to-caller"}
    ],
    "peerreview": [
      {"outcome": "reviewed", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "not-reviewed", "stage": "caller", "run": "active", "next": "return-to-caller"}
    ],
    "postmerge": [
      {"outcome": "synced", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "not-synced", "stage": "caller", "run": "active", "next": "return-to-caller"}
    ],
    "projectcontext": [
      {"outcome": "foundation-updated", "stage": "foundation", "run": "active", "next": "devspec.techstack"},
      {"outcome": "targeted-update-complete", "stage": "foundation", "run": "active", "next": "return-to-caller"},
      {"outcome": "evidence-blocked", "stage": "foundation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "pullrequest": [
      {"outcome": "opened", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "updated", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "text-provided", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "not-opened", "stage": "caller", "run": "active", "next": "return-to-caller"}
    ],
    "quickfix": [
      {"outcome": "complete", "stage": "complete", "run": "complete", "next": "none"},
      {"outcome": "material-blocker", "stage": "triage", "run": "blocked", "next": "devspec.clarify"},
      {"outcome": "cause-disproved", "stage": "triage", "run": "active", "next": "devspec.investigate"},
      {"outcome": "routed", "stage": "routed", "run": "active", "next": "devspec.story"},
      {"outcome": "withdrawn", "stage": "withdrawn", "run": "complete", "next": "none"}
    ],
    "refine": [
      {"outcome": "ready-for-planning", "stage": "tasks", "run": "active", "next": "devspec.tasks"},
      {"outcome": "material-blocker", "stage": "refinement", "run": "blocked", "next": "devspec.clarify"}
    ],
    "review": [
      {"outcome": "accepted", "stage": "complete", "run": "complete", "next": "none"},
      {"outcome": "rework-required", "stage": "implementation", "run": "active", "next": "devspec.implement"},
      {"outcome": "plan-correction", "stage": "implementation", "run": "active", "next": "devspec.tasks"},
      {"outcome": "blocked", "stage": "review", "run": "blocked", "next": "devspec.clarify"}
    ],
    "rules": [
      {"outcome": "foundation-ready", "stage": "foundation", "run": "active", "next": "devspec.story"},
      {"outcome": "targeted-update-complete", "stage": "foundation", "run": "active", "next": "return-to-caller"},
      {"outcome": "evidence-blocked", "stage": "foundation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "story": [
      {"outcome": "refinement-required", "stage": "refinement", "run": "active", "next": "devspec.refine"},
      {"outcome": "added-before-planning", "stage": "caller", "run": "active", "next": "devspec.refine"},
      {"outcome": "added-after-planning", "stage": "caller", "run": "active", "next": "devspec.changerequest"},
      {"outcome": "cancelled", "stage": "caller", "run": "active", "next": "return-to-caller"}
    ],
    "tasks": [
      {"outcome": "planned", "stage": "implementation", "run": "active", "next": "devspec.implement"},
      {"outcome": "plan-only-corrected", "stage": "review", "run": "active", "next": "devspec.review"},
      {"outcome": "requirement-gaps-open", "stage": "refinement", "run": "active", "next": "devspec.refine"},
      {"outcome": "requirement-found", "stage": "implementation", "run": "active", "next": "devspec.changerequest"},
      {"outcome": "material-blocker", "stage": "tasks", "run": "blocked", "next": "devspec.clarify"},
      {"outcome": "correction-blocker", "stage": "implementation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "techstack": [
      {"outcome": "foundation-updated", "stage": "foundation", "run": "active", "next": "devspec.codebase-structure"},
      {"outcome": "targeted-update-complete", "stage": "foundation", "run": "active", "next": "return-to-caller"},
      {"outcome": "evidence-blocked", "stage": "foundation", "run": "blocked", "next": "devspec.clarify"}
    ],
    "walkthrough": [
      {"outcome": "explained", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "not-explained", "stage": "caller", "run": "active", "next": "return-to-caller"}
    ]
  },
  "steps": {
    "extract": {
      "about": "reads the code",
      "does": "Records how an existing project works.",
      "agent": "May I read, edit and test in this repository?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "project-context.md",
        "tech-stack.md",
        "codebase-structure.md",
        "coding-standards.md",
        "rules.md"
      ],
      "outcomes": {
        "foundation-ready": {
          "kind": "go",
          "label": "Yes, edit and test",
          "said": "I read the code, the tests and the configuration, and recorded how the project works."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "You cannot see the billing module",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Where is the source of the billing module?",
          "answer": "The billing module is in the orders-billing repository."
        }
      },
      "work": [
        "Read what is recorded so far",
        "Look for the access you allowed"
      ],
      "then": [
        "Read the code and the tests",
        "Read the configuration"
      ]
    },
    "projectcontext": {
      "about": "the product",
      "does": "Records what the product is for and who uses it.",
      "agent": "Who will use this, and what should it do for them?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "project-context.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": "Warehouse staff. It tracks the stock.",
          "said": "The product is described. Next, the technology."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "I have to ask someone",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Who approves a refund?",
          "answer": "Managers approve refunds."
        }
      },
      "work": [
        "Read what is recorded so far",
        "Prepare the questions"
      ]
    },
    "techstack": {
      "about": "the technology",
      "does": "Records the languages, frameworks and tools.",
      "agent": "Which technology do you want to use?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "tech-stack.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": ".NET 10 and PostgreSQL",
          "said": "Every plan will use this technology. Next, the folders."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "That is not decided yet",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Which database may we use?",
          "answer": "PostgreSQL is approved."
        }
      },
      "work": [
        "Read the product description",
        "Prepare the questions"
      ]
    },
    "codebase-structure": {
      "about": "the folders",
      "does": "Records where each part of the code belongs.",
      "agent": "Where should each part of the code go?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "codebase-structure.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": "Code in src, tests in tests",
          "said": "New files now have a known place. Next, the coding standards."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "That is not decided yet",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Does the web client get its own repository?",
          "answer": "The web client stays in this repository."
        }
      },
      "work": [
        "Read the technology",
        "Prepare the questions"
      ]
    },
    "coding-standards": {
      "about": "the conventions",
      "does": "Records the conventions every change follows.",
      "agent": "Which conventions should every change follow?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "coding-standards.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": "Validate inputs at the boundary",
          "said": "Plans will cite this and reviews will check it. Last, the rules."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "The team has to agree first",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Which naming convention do endpoints follow?",
          "answer": "Endpoints use plural nouns."
        }
      },
      "work": [
        "Read the folder layout",
        "Prepare the questions"
      ]
    },
    "rules": {
      "about": "what always holds",
      "does": "Records the rules that must always hold.",
      "agent": "What must always hold in this project?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "rules.md"
      ],
      "outcomes": {
        "foundation-ready": {
          "kind": "go",
          "label": "Every change needs a review",
          "said": "The project is set up. You can ask for the first change."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "I have to check with security",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Which accessibility level applies?",
          "answer": "WCAG 2.2 level AA applies."
        }
      },
      "work": [
        "Read the standards",
        "Prepare the questions"
      ]
    },
    "story": {
      "about": "what you want",
      "does": "Records the request. It plans nothing and builds nothing yet.",
      "agent": "I will record this as a work item, numbered by today's date. Is that number fine?",
      "prompt": "Your answer",
      "say": "Add customer export",
      "writes": [
        "story.md"
      ],
      "variants": {
        "bug": {
          "agent": "I take over the quickfix as a work item, with its proven cause. Is the next free number fine?"
        }
      },
      "outcomes": {
        "refinement-required": {
          "kind": "go",
          "label": "Use that number",
          "said": "The request is recorded. Nothing is planned or built yet."
        }
      },
      "work": [
        "Read your request",
        "Find the next free number"
      ]
    },
    "refine": {
      "about": "open questions",
      "does": "Asks about anything unclear, then reads the result back to you.",
      "agent": "One thing is unclear. How long must an export be kept?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "story.md",
        "decisions.md"
      ],
      "variants": {
        "gap": {
          "agent": "One requirement was missing. Who may export customers?",
          "answer": "Only managers"
        },
        "revision": {
          "agent": "Should the JSON file hold the same fields as the CSV file?",
          "answer": "Yes, the same fields",
          "work": [
            "Read the change request",
            "Look for what is unclear"
          ]
        },
        "bug": {
          "agent": "Which orders may a manager export?",
          "answer": "Only those of their own region"
        }
      },
      "outcomes": {
        "ready-for-planning": {
          "kind": "go",
          "label": "Seven years",
          "said": "I read the requirements back to you, and you confirmed them."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "I do not know yet",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "How long must an export be kept?",
          "answer": "The retention period is seven years."
        }
      },
      "work": [
        "Read story.md",
        "Compare it with the code",
        "Look for what is unclear"
      ]
    },
    "tasks": {
      "about": "the plan",
      "does": "Writes the tasks, how each one is proven, and the files and names it will use.",
      "agent": "The plan has 3 tasks, each with a check that proves it. Are these 3 names and 5 files right?",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "finalize.md",
        "tasks.md"
      ],
      "variants": {
        "correction": {
          "agent": "I corrected the plan and left the finished tasks alone. Is it right now?",
          "work": [
            "Read what the plan was missing",
            "Correct the plan"
          ]
        },
        "revision": {
          "agent": "Revision 2 adds one task. The finished ones stay. Are the new files and names right?"
        }
      },
      "outcomes": {
        "planned": {
          "kind": "go",
          "label": "Yes, build it",
          "said": "You saw the files and names before any code was written."
        },
        "plan-only-corrected": {
          "kind": "go",
          "label": "Yes, and no code has to change",
          "said": "Only the plan changed, so this goes straight back to the review."
        },
        "requirement-gaps-open": {
          "kind": "back",
          "label": "We never said who may export",
          "said": "That is an open requirement, so it goes back to the step that owns requirements."
        },
        "requirement-found": {
          "kind": "back",
          "label": "That is a new requirement",
          "said": "New scope is a change request, not a correction."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "I cannot decide that yet",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "May the old mail column be removed?",
          "answer": "Keep the mail column until the next release."
        },
        "correction-blocker": {
          "kind": "stop",
          "label": "I cannot decide that yet",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Which check replaces the manual one?",
          "answer": "Compare the file with a stored sample."
        }
      },
      "work": [
        "Read the requirements",
        "Look for code to build on",
        "Write the tasks and checks"
      ]
    },
    "implement": {
      "about": "the code",
      "does": "Builds the tasks one by one, then runs the full build and every test.",
      "agent": "The tasks are built, and I ran the full build and every test.",
      "prompt": "How did it go?",
      "say": "",
      "writes": [
        "implement.md",
        "your code",
        "tasks.md"
      ],
      "variants": {
        "rework": {
          "agent": "The review reopened one task. I fixed it and ran every test again.",
          "work": [
            "Read the finding",
            "Fix the reopened task",
            "Run every test"
          ]
        },
        "added": {
          "agent": "The added task is built, and I ran every test again.",
          "work": [
            "Build the added task",
            "Run every test"
          ]
        }
      },
      "outcomes": {
        "implemented": {
          "kind": "go",
          "label": "Every test passes",
          "said": "It is built and handed over. I do not approve my own work."
        },
        "plan-correction": {
          "kind": "back",
          "label": "The plan missed something",
          "said": "The gap goes back to the plan. I do not patch over it in the code."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "It needs a decision from you",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Which account runs the export job?",
          "answer": "The reporting service account runs it."
        }
      },
      "work": [
        "Build task 1 of 3",
        "Build task 2 of 3",
        "Build task 3 of 3",
        "Run every test"
      ]
    },
    "review": {
      "about": "a second look",
      "does": "Checks the change independently. It never edits code.",
      "agent": "I did not build this, so I checked it with fresh eyes.",
      "prompt": "How did it go?",
      "say": "",
      "writes": [
        "review.md"
      ],
      "variants": {
        "again": {
          "agent": "I checked the change again, for the same five things."
        }
      },
      "outcomes": {
        "accepted": {
          "kind": "end",
          "label": "The review accepts it",
          "said": "The work item is complete. Only an accepted review can do that."
        },
        "rework-required": {
          "kind": "back",
          "label": "It finds a problem",
          "said": "Only the task with the problem is reopened."
        },
        "plan-correction": {
          "kind": "back",
          "label": "The plan had no check for a rule",
          "said": "The plan is corrected first, and then the work comes back here."
        },
        "blocked": {
          "kind": "stop",
          "label": "A manual check was not run",
          "said": "Only a person can run this check, so the review waits for the result.",
          "question": "Does the export open in the finance team's spreadsheet tool?",
          "answer": "The export opens correctly."
        }
      },
      "work": [
        "Scope",
        "Correctness",
        "Complexity",
        "Security",
        "Code quality"
      ]
    },
    "clarify": {
      "about": "one answer",
      "does": "Records your answer and resumes the step that was blocked.",
      "agent": "",
      "prompt": "Your answer",
      "say": "",
      "writes": [
        "decisions.md"
      ],
      "outcomes": {
        "decision-resolved": {
          "kind": "go",
          "label": "",
          "said": "Your answer is saved. The step carries on where it stopped."
        }
      },
      "work": []
    },
    "changerequest": {
      "about": "a change",
      "does": "Adds a requirement after planning, or closes work nobody wants anymore.",
      "agent": "Does JSON export belong to this work item?",
      "prompt": "Your answer",
      "say": "Add JSON export",
      "writes": [
        "story.md",
        "decisions.md"
      ],
      "variants": {
        "drop": {
          "agent": "Shall I close this work item? Its records stay in Git.",
          "answer": "Yes, close it"
        }
      },
      "outcomes": {
        "related-change-accepted": {
          "kind": "back",
          "label": "Yes, add it",
          "said": "It joins as revision 2 and runs through the same steps. What is built stays."
        },
        "withdrawn": {
          "kind": "end",
          "label": "No, drop all of it",
          "said": "The work item is closed with your reason. Its records stay, and no code is reverted."
        }
      },
      "work": [
        "Read the open work item"
      ]
    },
    "investigate": {
      "about": "find the cause",
      "does": "Reproduces a bug and proves its cause. It never fixes the bug.",
      "agent": "I reproduced it: managers get error 403. Then I tested one possible cause at a time.",
      "prompt": "How did it go?",
      "say": "Orders export fails for managers",
      "writes": [
        "quickfix.md"
      ],
      "variants": {
        "again": {
          "agent": "That cause is ruled out, so I tested the next one.",
          "work": [
            "Rule out the last cause",
            "Test the next one"
          ]
        }
      },
      "outcomes": {
        "cause-proven": {
          "kind": "go",
          "label": "The cause is proven, the fix is small",
          "said": "The cause is proven, not guessed. The fix starts from it."
        },
        "routed": {
          "kind": "back",
          "label": "The cause is proven, the fix is wide",
          "said": "This is too big for a quick fix, so it becomes a work item."
        },
        "evidence-needed": {
          "kind": "stop",
          "label": "It works for me",
          "said": "I cannot see the failure here, so I need something only you can get.",
          "question": "Which error does the manager see?",
          "answer": "The page shows error 403."
        },
        "closed-without-fix": {
          "kind": "end",
          "label": "It is meant to work that way",
          "said": "There is nothing to fix. The record keeps the evidence."
        }
      },
      "work": [
        "Reproduce the failure",
        "Narrow it down",
        "Test one cause at a time"
      ]
    },
    "quickfix": {
      "about": "fix and prove",
      "does": "Makes one small change and proves it.",
      "agent": "I wrote a check that fails, made the change, and ran the check again.",
      "prompt": "How did it go?",
      "say": "Fix the misspelled Orders label",
      "writes": [
        "quickfix.md",
        "your code"
      ],
      "outcomes": {
        "complete": {
          "kind": "end",
          "label": "The check passes",
          "said": "Fixed and proven. The record says what changed."
        },
        "cause-disproved": {
          "kind": "back",
          "label": "The check still fails",
          "said": "The recorded cause was wrong, so the search starts again."
        },
        "routed": {
          "kind": "back",
          "label": "It is bigger than it looked",
          "said": "I undid my edits. This needs a work item."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "It needs a decision from you",
          "said": "I saved the question. The work waits for the answer instead of going on with a guess.",
          "question": "Is the label Orders or Order list?",
          "answer": "The label is Orders."
        }
      },
      "work": [
        "Write a check that fails",
        "Make the change",
        "Run the check again"
      ]
    },
    "commit": {
      "about": "save it",
      "does": "Writes clear messages and commits. It never pushes.",
      "agent": "The changes have two purposes, so I make two commits.",
      "prompt": "How did it go?",
      "say": "",
      "writes": [],
      "outcomes": {
        "committed": {
          "kind": "go",
          "label": "Both commits are made",
          "said": "Committed. The work item itself did not move."
        }
      },
      "work": [
        "Read every change",
        "Group them by purpose"
      ]
    },
    "pullrequest": {
      "about": "share it",
      "does": "Pushes the branch and opens one pull request. It never merges.",
      "agent": "I push the branch and write the title, the description and the evidence.",
      "prompt": "How did it go?",
      "say": "",
      "writes": [],
      "outcomes": {
        "opened": {
          "kind": "go",
          "label": "The pull request is open",
          "said": "Now your team reviews and merges it."
        },
        "text-provided": {
          "kind": "go",
          "label": "I am not signed in",
          "said": "Here is the text to paste yourself. Come back after the merge."
        }
      },
      "work": [
        "Push the branch",
        "Collect the evidence",
        "Write the description"
      ]
    },
    "postmerge": {
      "about": "tidy up",
      "does": "Pulls the default branch and deletes the merged branches.",
      "agent": "The pull request is merged. I switch to main, pull, and look for merged branches.",
      "prompt": "How did it go?",
      "say": "",
      "writes": [],
      "outcomes": {
        "synced": {
          "kind": "end",
          "label": "The old branch is gone",
          "said": "Everything is up to date. You are ready for the next change."
        },
        "not-synced": {
          "kind": "end",
          "label": "I have uncommitted changes",
          "said": "I deleted nothing. Commit or set aside your changes, then run this again."
        }
      },
      "work": [
        "Check that it was merged",
        "Switch to main and pull"
      ]
    }
  },
  "scenarios": [
    {"id": "feature", "kind": "want", "title": "build a feature", "steps": [{"run": "story", "outcome": "refinement-required"}, {"run": "refine", "outcome": "ready-for-planning"}, {"run": "tasks", "outcome": "planned"}, {"run": "implement", "outcome": "implemented"}, {"run": "review", "outcome": "accepted"}]},
    {"id": "bug", "kind": "want", "title": "find and fix a bug", "steps": [{"run": "investigate", "outcome": "cause-proven"}, {"run": "quickfix", "outcome": "complete"}]},
    {"id": "small", "kind": "want", "title": "make a small fix", "steps": [{"run": "quickfix", "outcome": "complete"}]},
    {"id": "share", "kind": "want", "title": "share my change", "steps": [{"run": "commit", "outcome": "committed"}, {"run": "pullrequest", "outcome": "opened"}, {"run": "postmerge", "outcome": "synced"}]},
    {"id": "existing", "kind": "want", "title": "set up an existing project", "steps": [{"run": "extract", "outcome": "foundation-ready"}]},
    {"id": "new", "kind": "want", "title": "start a new project", "steps": [{"run": "projectcontext", "outcome": "foundation-updated"}, {"run": "techstack", "outcome": "foundation-updated"}, {"run": "codebase-structure", "outcome": "foundation-updated"}, {"run": "coding-standards", "outcome": "foundation-updated"}, {"run": "rules", "outcome": "foundation-ready"}]},
    {"id": "blocked", "kind": "what-if", "title": "nobody knows an answer?", "skip": 1, "steps": [{"run": "story", "outcome": "refinement-required"}, {"run": "refine", "outcome": "material-blocker"}, {"run": "clarify", "outcome": "decision-resolved"}, {"run": "refine", "outcome": "ready-for-planning"}]},
    {"id": "rework", "kind": "what-if", "title": "the review finds a problem?", "skip": 4, "steps": [{"run": "story", "outcome": "refinement-required"}, {"run": "refine", "outcome": "ready-for-planning"}, {"run": "tasks", "outcome": "planned"}, {"run": "implement", "outcome": "implemented"}, {"run": "review", "outcome": "rework-required"}, {"run": "implement", "outcome": "implemented"}, {"run": "review", "outcome": "accepted"}]},
    {"id": "late", "kind": "what-if", "title": "I need one thing more?", "skip": 4, "steps": [{"run": "story", "outcome": "refinement-required"}, {"run": "refine", "outcome": "ready-for-planning"}, {"run": "tasks", "outcome": "planned"}, {"run": "implement", "outcome": "implemented"}, {"event": "change"}, {"run": "changerequest", "outcome": "related-change-accepted"}, {"run": "refine", "outcome": "ready-for-planning"}]},
    {"id": "closed", "kind": "what-if", "title": "I close the session?", "skip": 2, "steps": [{"run": "story", "outcome": "refinement-required"}, {"run": "refine", "outcome": "ready-for-planning"}, {"event": "close"}, {"event": "continue"}, {"run": "tasks", "outcome": "planned"}]}
  ]
};
