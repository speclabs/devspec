<!-- devspec:start -->
## devspec

Use Git-tracked `devspec/` artifacts as canonical state. When the developer says `continue`, follow `devspec/protocols/current-work-item.xml` and run only the saved next action; ask before switching among several open records.

When the developer asks to run `devspec-<command>` or `devspec.<command>`, read and execute `devspec/contracts/devspec.<command>.md`. A question about a command does not run it. `devspec/command-registry.md` lists the commands, and `devspec-continue` means `continue`.
<!-- devspec:end -->
