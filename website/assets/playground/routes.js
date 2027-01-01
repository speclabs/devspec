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
    "to-stories": [
      {"outcome": "stories-created", "stage": "refinement", "run": "active", "next": "devspec.refine"},
      {"outcome": "one-item", "stage": "caller", "run": "active", "next": "devspec.story"},
      {"outcome": "issues-created", "stage": "caller", "run": "active", "next": "return-to-caller"},
      {"outcome": "nothing-created", "stage": "caller", "run": "active", "next": "return-to-caller"}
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
      "prompt": "Your answer",
      "say": "",
      "agent": "I'll read this repository and write down how it works. For later changes, may I also edit files and run the tests here?",
      "work": [
        "Look for earlier records",
        "List the folders and projects"
      ],
      "then": [
        "Read the code and the tests",
        "Read the build and CI files"
      ],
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
          "label": "Yes, edit and run tests",
          "said": "Done. I wrote down your stack, the folder layout, the conventions and the rules the code already follows. Skim them when you have a minute."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "The billing code isn't in here",
          "said": "Thanks, that explains the missing references. I wrote the question down and stopped, because I'd only be guessing about billing.",
          "question": "Where does the billing code live?",
          "answer": "In the orders-billing repository."
        }
      }
    },
    "projectcontext": {
      "about": "the product",
      "does": "Records what the product is for and who uses it.",
      "prompt": "Your answer",
      "say": "",
      "agent": "Let's start with the product. Who is it for, and what should it help them do?",
      "work": [
        "Look for earlier records",
        "Read the README"
      ],
      "writes": [
        "project-context.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": "Our sales team. It keeps track of customers and orders.",
          "said": "Got it. Every plan will start from that. Let's do the tech stack next."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "I need to ask someone first",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "Who is allowed to delete a customer?",
          "answer": "Only admins."
        }
      }
    },
    "techstack": {
      "about": "the technology",
      "does": "Records the languages, frameworks and tools.",
      "prompt": "Your answer",
      "say": "",
      "agent": "What do you want to build it with? Tell me the language, the database and anything else that's already decided.",
      "work": [
        "Read project-context.md",
        "Look for project files"
      ],
      "writes": [
        "tech-stack.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": ".NET 10 and PostgreSQL",
          "said": "Good. I'll plan with .NET 10 and PostgreSQL, and ask before I bring in anything new."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "We haven't picked a database",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "Which database can we use?",
          "answer": "PostgreSQL is approved."
        }
      }
    },
    "codebase-structure": {
      "about": "the folders",
      "does": "Records where each part of the code belongs.",
      "prompt": "Your answer",
      "say": "",
      "agent": "How should we lay out the folders? For .NET I'd suggest src for the code and tests for the tests.",
      "work": [
        "Read tech-stack.md",
        "Compare common .NET layouts"
      ],
      "writes": [
        "codebase-structure.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": "src and tests is fine",
          "said": "Done. Every new file now has an obvious place to go."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "We haven't agreed on that",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "Does the web client get its own repository?",
          "answer": "No, it stays in this one."
        }
      }
    },
    "coding-standards": {
      "about": "the conventions",
      "does": "Records the conventions every change follows.",
      "prompt": "Your answer",
      "say": "",
      "agent": "Any conventions you want in every change? For example, where should input be validated?",
      "work": [
        "Read codebase-structure.md",
        "Look for linter settings"
      ],
      "writes": [
        "coding-standards.md"
      ],
      "outcomes": {
        "foundation-updated": {
          "kind": "go",
          "label": "Validate input at the boundary",
          "said": "Noted. I'll follow that when I build, and check for it when I review."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "The team has to agree first",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "Do endpoints use singular or plural names?",
          "answer": "Plural, like /customers."
        }
      }
    },
    "rules": {
      "about": "what always holds",
      "does": "Records the rules that must always hold.",
      "prompt": "Your answer",
      "say": "",
      "agent": "Last one. What must always happen, however small the change is?",
      "work": [
        "Read coding-standards.md",
        "Look for security rules"
      ],
      "writes": [
        "rules.md"
      ],
      "outcomes": {
        "foundation-ready": {
          "kind": "go",
          "label": "Review every change and log every export",
          "said": "Both are in rules.md now. That's the setup done, so tell me what you'd like to build first."
        },
        "evidence-blocked": {
          "kind": "stop",
          "label": "I need to check with security",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "How long do we keep the audit log?",
          "answer": "One year."
        }
      }
    },
    "story": {
      "about": "what you want",
      "does": "Records the request. It plans nothing and builds nothing yet.",
      "prompt": "Your answer",
      "say": "Add a CSV export to the customer list",
      "agent": "Sure. I'll open a work item for this and call it 26122901-customer-export, after today's date. Is that OK, or do you have a ticket number?",
      "work": [
        "Read your request",
        "Check for related work items",
        "Find the next free number"
      ],
      "writes": [
        "story.md"
      ],
      "outcomes": {
        "refinement-required": {
          "kind": "go",
          "label": "That name is fine",
          "said": "Your request is saved in story.md. I haven't planned anything or touched any code yet."
        }
      },
      "variants": {
        "bug": {
          "agent": "I'll turn the quickfix into a work item and keep what we found out. Is 26122902-orders-export OK as the name?",
          "work": [
            "Read the quickfix record",
            "Find the next free number"
          ],
          "outcomes": {
            "refinement-required": {
              "said": "The bug and its cause are in story.md now, so nobody has to find them again."
            }
          }
        }
      },
      "topics": {
        "orders-rename": {
          "variants": {
            "bug": {
              "agent": "I'll turn the quickfix into a work item and keep what we found out. Is 26122902-orders-rename OK as the name?"
            }
          }
        }
      }
    },
    "refine": {
      "about": "open questions",
      "does": "Asks about anything unclear, then reads the result back to you.",
      "prompt": "Your answer",
      "say": "",
      "agent": "One thing I can't find in the story or the code: how long should we keep the exported files? Your reports use 30 days, so I'd go with that.",
      "work": [
        "Read story.md",
        "Read CustomersController.cs",
        "Search for \"export\""
      ],
      "writes": [
        "story.md",
        "decisions.md"
      ],
      "outcomes": {
        "ready-for-planning": {
          "kind": "go",
          "label": "30 days is fine",
          "said": "Thanks. To recap: a CSV download on the customer list that keeps the current filters, and files go after 30 days. If that's right, I'm ready to plan."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "I need to ask legal",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "How long should we keep the exported files?",
          "answer": "Legal says 30 days."
        }
      },
      "variants": {
        "gap": {
          "agent": "You're right, the story never says who can export. Should it be managers only, like the orders export?",
          "answer": "Yes, managers only",
          "work": [
            "Read the open question",
            "See how other exports do it"
          ],
          "outcomes": {
            "ready-for-planning": {
              "said": "Added. Only managers can export, and nobody else sees the button. Back to the plan."
            }
          }
        },
        "revision": {
          "agent": "Should the JSON file have the same columns as the CSV? I'd say yes, then both can share one mapping.",
          "answer": "Yes, same columns",
          "work": [
            "Read the change request",
            "Compare it with revision 1"
          ],
          "outcomes": {
            "ready-for-planning": {
              "said": "Good. Revision 2 adds a JSON export with the same columns. Everything we agreed before still counts."
            }
          }
        }
      },
      "topics": {
        "orders-export": {
          "agent": "We know why it broke, but not what the rule should be. Can managers export every order, or only the ones from their own region?",
          "answer": "Only their own region",
          "work": [
            "Read story.md",
            "Read ExportPolicy.cs",
            "Look for the rule in the docs"
          ],
          "outcomes": {
            "ready-for-planning": {
              "said": "Clear. Managers export orders from their own region, and admins still get everything. If that's right, I'm ready to plan."
            },
            "material-blocker": {
              "label": "I need to ask the sales lead",
              "question": "Can managers export every order, or only the ones from their own region?",
              "answer": "Only their own region."
            }
          },
          "variants": {
            "gap": {
              "agent": "You're right, the story never says which columns we need. Should I use the ones from the orders table on screen?",
              "answer": "Yes, those columns",
              "outcomes": {
                "ready-for-planning": {
                  "said": "Added. The file gets the same columns as the orders table. Back to the plan."
                }
              }
            }
          }
        },
        "orders-rename": {
          "agent": "The typo is in the public API too: the field is called \"oders\". If I just rename it, existing clients break. Shall we keep the old name for one more release?",
          "answer": "Yes, keep both for one release",
          "work": [
            "Read story.md",
            "Search for \"oders\"",
            "Check who uses the API"
          ],
          "outcomes": {
            "ready-for-planning": {
              "said": "Good. The screens change now, the API gets the right name, and the old one stays for one release. If that's right, I'm ready to plan."
            },
            "material-blocker": {
              "label": "I need to ask the API team",
              "question": "Can we keep the old API name for one more release?",
              "answer": "Yes, keep it for one release."
            }
          },
          "variants": {
            "gap": {
              "agent": "You're right, the story skips the emails. Should I fix the order confirmation too?",
              "answer": "Yes, fix that too",
              "work": [
                "Read the open question",
                "Read the email templates"
              ],
              "outcomes": {
                "ready-for-planning": {
                  "said": "Added. The order confirmation is part of this now. Back to the plan."
                }
              }
            },
            "revision": {
              "agent": "Which German word do you want on the screens? The menu already says \"Bestellungen\".",
              "answer": "Use Bestellungen",
              "outcomes": {
                "ready-for-planning": {
                  "said": "Good. Revision 2 fixes the German screens as well. Everything we agreed before still counts."
                }
              }
            }
          }
        }
      }
    },
    "tasks": {
      "about": "the plan",
      "does": "Writes the tasks, how each one is proven, and the files and names it will use.",
      "prompt": "Your answer",
      "say": "",
      "agent": "Here's the plan:\n1. Query that respects the filters\n2. GET /customers/export\n3. Export button on the list\nEach task has a test. It adds 3 names and touches 5 files. Look right?",
      "work": [
        "Read story.md and decisions.md",
        "Look for code to reuse",
        "Write the tasks and tests"
      ],
      "writes": [
        "finalize.md",
        "tasks.md"
      ],
      "outcomes": {
        "planned": {
          "kind": "go",
          "label": "Yes, go ahead",
          "said": "Great, the plan is saved in tasks.md. If I end up needing another file, I'll tell you why."
        },
        "plan-only-corrected": {
          "kind": "go",
          "label": "Yes, and the code is fine as it is",
          "said": "Good, then there's nothing to rebuild. It goes straight back to review."
        },
        "requirement-gaps-open": {
          "kind": "back",
          "label": "Wait, who's allowed to export?",
          "said": "Good catch, the story doesn't say. That's for you to decide, not for me to slip into a plan, so let's settle it first."
        },
        "requirement-found": {
          "kind": "back",
          "label": "Can it do JSON as well?",
          "said": "It can, but that's new scope, so I won't hide it in a fix. Let's add it as a change request."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "I need to check with security",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "Can the file include email addresses?",
          "answer": "Yes, email addresses are fine."
        },
        "correction-blocker": {
          "kind": "stop",
          "label": "Not sure, let me check",
          "said": "No problem. I wrote the question down and stopped here. I'd rather wait than guess.",
          "question": "Should we cap an export at 100,000 rows?",
          "answer": "Yes, cap it at 100,000 rows."
        }
      },
      "variants": {
        "correction": {
          "agent": "I closed the gap in the plan with one extra task and left the finished ones alone. Does it look right now?",
          "work": [
            "Read what the plan missed",
            "Add the missing task"
          ],
          "outcomes": {
            "planned": {
              "label": "Yes, build it",
              "said": "Great. I'll build only the extra task. The rest is done already."
            }
          }
        },
        "revision": {
          "agent": "Revision 2 adds one task:\n4. JSON writer next to the CSV one\nTasks 1 to 3 stay as they are. It touches 2 more files. Look right?",
          "work": [
            "Read revision 2",
            "Look for code to reuse",
            "Add the new task and its test"
          ]
        }
      },
      "topics": {
        "orders-export": {
          "agent": "Here's the plan:\n1. Region check in ExportPolicy.cs\n2. Use it in all 5 endpoints\n3. Tests for managers and admins\nIt adds 2 names and touches 7 files. Look right?",
          "outcomes": {
            "requirement-gaps-open": {
              "label": "Wait, which columns go in the file?"
            }
          }
        },
        "orders-rename": {
          "agent": "Here's the plan:\n1. Fix the word on 3 screens\n2. Add \"orders\" to the API\n3. Mark \"oders\" as deprecated\nIt adds 1 name and touches 6 files. Look right?",
          "outcomes": {
            "requirement-gaps-open": {
              "label": "Wait, what about our emails?"
            },
            "requirement-found": {
              "label": "Can we fix the German screens too?",
              "said": "We can, but that's new scope, so I won't hide it in a fix. Let's add it as a change request."
            },
            "material-blocker": {
              "label": "I need to check with the API team",
              "question": "Which release drops the old name?",
              "answer": "Drop it in version 3."
            },
            "correction-blocker": {
              "question": "Should partners get a notice first?",
              "answer": "Yes, one month ahead."
            }
          },
          "variants": {
            "revision": {
              "agent": "Revision 2 adds one task:\n4. Fix the word on the German screens\nTasks 1 to 3 stay as they are. It touches 2 more files. Look right?"
            }
          }
        }
      }
    },
    "implement": {
      "about": "the code",
      "does": "Builds the tasks one by one, then runs the full build and every test.",
      "prompt": "You decide how it went",
      "say": "",
      "agent": "All three tasks are coded, each with its own test. The full build and test run just finished.",
      "work": [
        "Task 1: filtered query",
        "Task 2: export endpoint",
        "Task 3: export button",
        "Run the build and all tests"
      ],
      "writes": [
        "implement.md",
        "your code",
        "tasks.md"
      ],
      "outcomes": {
        "implemented": {
          "kind": "go",
          "label": "Every test passes",
          "said": "All 151 tests pass, 6 of them new, and I only touched the files in the plan. I wrote this code, so please review it in a fresh session."
        },
        "plan-correction": {
          "kind": "back",
          "label": "The plan missed a case",
          "said": "An export with a million rows times out, and no task covers that. I stopped so we can fix the plan instead of patching around it."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "It needs your decision",
          "said": "I can't settle this one from the code, so I wrote the question down and stopped.",
          "question": "Should we log exports that were refused?",
          "answer": "Yes, log who tried and when."
        }
      },
      "variants": {
        "rework": {
          "agent": "I fixed what the review found and added a test for it. The full test run just finished.",
          "work": [
            "Read the finding",
            "Write a test that shows it",
            "Fix it",
            "Run the build and all tests"
          ],
          "outcomes": {
            "implemented": {
              "said": "All 152 tests pass, and the new one covers what the review found. It's ready for another look."
            }
          }
        },
        "added": {
          "agent": "The extra task is in, with its own test. The full test run just finished.",
          "work": [
            "Build the extra task",
            "Run the build and all tests"
          ],
          "outcomes": {
            "implemented": {
              "said": "All 154 tests pass. The earlier tasks didn't have to change. Please review it in a fresh session."
            }
          }
        }
      },
      "topics": {
        "orders-export": {
          "work": [
            "Task 1: region check",
            "Task 2: use it in 5 endpoints",
            "Task 3: tests per role",
            "Run the build and all tests"
          ],
          "outcomes": {
            "plan-correction": {
              "said": "Some managers look after two regions, and no task covers that. I stopped so we can fix the plan instead of patching around it."
            }
          }
        },
        "orders-rename": {
          "work": [
            "Task 1: 3 screens",
            "Task 2: new API name",
            "Task 3: deprecate the old one",
            "Run the build and all tests"
          ],
          "outcomes": {
            "plan-correction": {
              "said": "A nightly report reads the old name as well, and no task covers that. I stopped so we can fix the plan instead of patching around it."
            },
            "material-blocker": {
              "question": "Should using the old name log a warning?",
              "answer": "Yes, log a warning."
            }
          }
        }
      }
    },
    "review": {
      "about": "a second look",
      "does": "Checks the change independently. It never edits code.",
      "prompt": "You decide how it went",
      "say": "",
      "agent": "I didn't write this code, so I'm reading it cold. I compared it with the story, the plan and your rules, and ran the tests again.",
      "work": [
        "Scope",
        "Correctness",
        "Complexity",
        "Security",
        "Code quality"
      ],
      "writes": [
        "review.md"
      ],
      "outcomes": {
        "accepted": {
          "kind": "end",
          "label": "It's good to go",
          "said": "Approved. It does what the story asks, the tests pass and I found nothing to fix. This work item is complete."
        },
        "rework-required": {
          "kind": "back",
          "label": "There's a bug",
          "said": "Found one bug: the export ignores the country filter. Only task 1 reopens, everything else stays done."
        },
        "plan-correction": {
          "kind": "back",
          "label": "A rule was never checked",
          "said": "Your rules say every export gets logged, but the plan has no check for that. Let's fix the plan first."
        },
        "blocked": {
          "kind": "stop",
          "label": "One check needs a person",
          "said": "I can't open Excel from here, and the plan asks for that check. Could you try it and tell me how it went?",
          "question": "Does the file open correctly in Excel?",
          "answer": "Passed. It opens fine."
        }
      },
      "variants": {
        "again": {
          "agent": "Back for another look. I started with what was open last time, then went through the whole change again.",
          "outcomes": {
            "accepted": {
              "said": "Approved. What I flagged last time is fixed, and I found nothing new. This work item is complete."
            },
            "rework-required": {
              "said": "Nearly there. One bug left: the last page of results is missing from the file. Only that task reopens."
            }
          }
        }
      },
      "topics": {
        "orders-export": {
          "outcomes": {
            "rework-required": {
              "said": "Found one bug: a manager without a region still gets every order. Only task 1 reopens, everything else stays done."
            }
          }
        },
        "orders-rename": {
          "outcomes": {
            "rework-required": {
              "said": "Found one bug: the print view still says \"Oders\". Only task 1 reopens, everything else stays done."
            },
            "plan-correction": {
              "said": "Your rules ask for a changelog entry with every API change, but the plan has no check for that. Let's fix the plan first."
            },
            "blocked": {
              "said": "I can't judge the printed page from here, and the plan asks for that check. Could you look at it and tell me how it went?",
              "question": "Does the printed page look right?",
              "answer": "Passed. It looks right."
            }
          },
          "variants": {
            "again": {
              "outcomes": {
                "rework-required": {
                  "said": "Nearly there. One bug left: the page title in the browser tab still has the typo. Only that task reopens."
                }
              }
            }
          }
        }
      }
    },
    "clarify": {
      "about": "one answer",
      "does": "Records your answer and resumes the step that was blocked.",
      "prompt": "Your answer",
      "say": "",
      "agent": "",
      "work": [],
      "writes": [
        "decisions.md"
      ],
      "outcomes": {
        "decision-resolved": {
          "kind": "go",
          "label": "",
          "said": "Thanks, that's on record now. I'll pick up right where I stopped."
        }
      }
    },
    "changerequest": {
      "about": "a change",
      "does": "Adds a requirement after planning, or closes work nobody wants anymore.",
      "prompt": "Your answer",
      "say": "Also support JSON export",
      "agent": "This fits the work we already have open, so I'd add it there as revision 2. OK?",
      "work": [
        "Read {id}",
        "Check if the request belongs to it"
      ],
      "writes": [
        "story.md",
        "decisions.md"
      ],
      "outcomes": {
        "related-change-accepted": {
          "kind": "back",
          "label": "Yes, add it there",
          "said": "Added as revision 2. What's built stays, and only the new part goes through the steps again."
        },
        "withdrawn": {
          "kind": "end",
          "label": "Actually, cancel all of it",
          "said": "Closed, with your reason on record. I haven't reverted any code, so what's there is yours to keep or remove."
        }
      },
      "variants": {
        "drop": {
          "agent": "Want me to close {id}? The records stay in Git, so you can always look back.",
          "answer": "Yes, close it",
          "work": [
            "Read {id}"
          ],
          "outcomes": {
            "withdrawn": {
              "said": "Closed, with your reason on record. No code was written for it, so there's nothing to undo."
            }
          }
        }
      },
      "topics": {
        "orders-rename": {
          "say": "Also fix the German screens"
        }
      }
    },
    "investigate": {
      "about": "find the cause",
      "does": "Reproduces a bug and proves its cause. It never fixes the bug.",
      "prompt": "You decide how it went",
      "say": "Managers can't export orders since Tuesday's release",
      "agent": "I tried the export as a manager and as an admin, then went through Tuesday's changes one at a time.",
      "work": [
        "Try the export as a manager",
        "Read Tuesday's changes",
        "Test one cause at a time"
      ],
      "writes": [
        "quickfix.md"
      ],
      "outcomes": {
        "cause-proven": {
          "kind": "go",
          "label": "Found it, and the fix is small",
          "said": "Found it. ExportPolicy.cs line 42 only lets admins through. I changed that one line in a copy and the export worked. Your code is untouched."
        },
        "routed": {
          "kind": "back",
          "label": "Found it, but the fix is big",
          "said": "Found it, but it isn't a small fix. Five endpoints share that permission check, and changing it changes who sees what. Let's make it a work item."
        },
        "evidence-needed": {
          "kind": "stop",
          "label": "It works on my side",
          "said": "It works with every account I tried, so I'm missing something. I'd rather ask than guess.",
          "question": "What does the manager see when it fails?",
          "answer": "An error page that says 403."
        },
        "closed-without-fix": {
          "kind": "end",
          "label": "It's meant to work that way",
          "said": "It's not a bug. Tuesday's release limits exports to admins on purpose, and rules.md says so. I noted that and closed the record."
        }
      },
      "variants": {
        "again": {
          "agent": "I crossed the first cause off the list and tested the next one: how a manager's region is looked up.",
          "work": [
            "Cross off the first cause",
            "Test the next one"
          ],
          "outcomes": {
            "cause-proven": {
              "said": "This one holds. The lookup fails for managers with two regions. I fixed only that in a copy and the export worked. Your code is untouched."
            }
          }
        }
      }
    },
    "quickfix": {
      "about": "fix and prove",
      "does": "Makes one small change and proves it.",
      "prompt": "You decide how it went",
      "say": "The Orders page title says \"Oders\"",
      "agent": "I wrote a test for the title, watched it fail, and then fixed the word.",
      "work": [
        "Write a test that fails",
        "Fix the title",
        "Run the test again"
      ],
      "writes": [
        "quickfix.md",
        "your code"
      ],
      "outcomes": {
        "complete": {
          "kind": "end",
          "label": "The test passes now",
          "said": "Fixed. The title says \"Orders\", the new test passes and so do the other 145. I changed one file, Orders.razor."
        },
        "cause-disproved": {
          "kind": "back",
          "label": "It still fails",
          "said": "Still a 403, even after three tries, so we were wrong about the cause. I'm going back to looking for it."
        },
        "routed": {
          "kind": "back",
          "label": "It's bigger than it looked",
          "said": "The same typo is in the public API and a report, so this isn't a quick fix anymore. I undid my edit. Let's make it a work item."
        },
        "material-blocker": {
          "kind": "stop",
          "label": "It needs your decision",
          "said": "I can't settle this one from the code, so I wrote the question down and stopped.",
          "question": "Should the title be \"Orders\" or \"Order list\"?",
          "answer": "Make it \"Orders\"."
        }
      },
      "variants": {
        "cause": {
          "agent": "I checked that it still fails, fixed the cause we found, and ran the same test again.",
          "work": [
            "Check that it still fails",
            "Fix the cause we found",
            "Run the test again"
          ],
          "outcomes": {
            "complete": {
              "said": "Fixed. Managers can export orders again, and a new test makes sure it stays that way. All 146 tests pass."
            },
            "routed": {
              "said": "Four more endpoints depend on this check, so this isn't a quick fix anymore. I undid my edit. Let's make it a work item."
            },
            "material-blocker": {
              "question": "Should managers with read-only access export too?",
              "answer": "No, only managers who can edit."
            }
          }
        }
      }
    },
    "commit": {
      "about": "save it",
      "does": "Writes clear messages and commits. It never pushes.",
      "prompt": "You decide how it went",
      "say": "",
      "agent": "There are two things in here: the export and a small cleanup. I'll commit them separately.",
      "work": [
        "Read the diff",
        "Look for secrets and stray files",
        "Group the changes"
      ],
      "writes": [],
      "outcomes": {
        "committed": {
          "kind": "go",
          "label": "Both commits are in",
          "then": [
            "Commit the cleanup",
            "Commit the export"
          ],
          "said": "Done. Nothing is pushed yet.\n7be03d5 refactor: share the CSV writer\na41f9c2 feat: add customer export"
        }
      }
    },
    "pullrequest": {
      "about": "share it",
      "does": "Pushes the branch and opens one pull request. It never merges.",
      "prompt": "You decide how it went",
      "say": "",
      "agent": "The checks pass and the branch is pushed. I wrote a description with the test results in it.",
      "work": [
        "Run the checks",
        "Push the branch",
        "Write the description"
      ],
      "writes": [],
      "outcomes": {
        "opened": {
          "kind": "go",
          "label": "The pull request opens",
          "then": [
            "Open the pull request"
          ],
          "said": "It's open: \"Add customer export\", with 2 commits. Your team takes it from here. I never merge."
        },
        "text-provided": {
          "kind": "go",
          "label": "It can't sign in to GitHub",
          "then": [
            "Put the text in the chat"
          ],
          "said": "I'm not signed in to GitHub here, so here's the title and description to paste. Come back once it's merged."
        }
      }
    },
    "postmerge": {
      "about": "tidy up",
      "does": "Pulls the default branch and deletes the merged branches.",
      "prompt": "You decide how it went",
      "say": "",
      "agent": "Your pull request is merged. I'm switching to main, pulling, and looking for branches we can delete.",
      "work": [
        "Check that it was merged",
        "Look for uncommitted changes"
      ],
      "writes": [],
      "outcomes": {
        "synced": {
          "kind": "end",
          "label": "Everything is clean",
          "then": [
            "Switch to main and pull",
            "Delete the merged branch"
          ],
          "said": "You're on the latest main. I deleted customer-export because it's merged. Its last commit was a41f9c2, if you ever want it back."
        },
        "not-synced": {
          "kind": "end",
          "label": "There are uncommitted changes",
          "said": "You still have uncommitted changes, so I stopped and deleted nothing. Commit them or set them aside, then run this again."
        }
      }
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
