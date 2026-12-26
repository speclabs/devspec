# devspec.commit

Summarize the current uncommitted changes as Conventional Commits messages and commit them.

Invocation: `/devspec.commit [hint]`

<workflow command="devspec.commit">
  <purpose>Summarize the current uncommitted changes as Conventional Commits messages and commit them.</purpose>
  <protocols>
    <protocol ref="ask" queue="single-blocker" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="commit" />
  </protocols>
  <scope>Use at any time to commit uncommitted changes, with or without a work item or quickfix. This command writes messages and commits; it does not edit source, validate or review the change, push, or move any record to another stage.</scope>
  <input>The uncommitted changes of the current repository, and an optional hint that narrows which changes to commit or gives the reason for them, such as `only the docs changes`.</input>
  <rules>
    <rule>Read only the Git status, the diff, and the untracked files of the selected changes, the project's commit conventions the commit protocol names, the repository access records in codebase structure, and, where a diff alone does not explain a change, the changed file and the devspec records among the selected changes.</rule>
    <rule>Commit only in a repository whose recorded access requirement is `edit` or `edit-and-test`. With several repositories in scope, act on the current one unless the developer names others, and select, group, and commit in each one separately.</rule>
    <rule>Select, check, and group the changes, then write every message, under the commit protocol before making the first commit.</rule>
    <rule>Running this command is the developer's approval to commit the selected changes. Commit right away: do not ask for approval of the message, the grouping, or the files. Beyond the run preflight and repo-access questions, ask nothing and record no blocker; when the commit protocol prevents a commit, report why and what would allow it.</rule>
    <rule>Write no state or decision record, because a checkpoint would itself be a new uncommitted change; the Git history is this command's record, and an interrupted run is continued by running it again, once any file that run staged is unstaged so it is not taken for the developer's selection. This is this command's only exemption from the ask and run protocol checkpoint locations. A repository access row the preflight wrote is an ordinary uncommitted change under the selection rule.</rule>
    <rule>Never change a work item's or quickfix's stage, run state, or next action, and never edit a changed-work baseline: its base revision stays valid after a commit. Report the saved next action when one exists and `none` otherwise, and do not run it.</rule>
  </rules>
  <entry stages="any">A Git repository with uncommitted changes and confirmed scope. With no uncommitted changes, or when every selected change is held back or a guard prevents committing, report that and end with the nothing-committed outcome.</entry>
  <outputs>
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="committed" stage="caller" run="active" next="return-to-caller" />
    <transition outcome="nothing-committed" stage="caller" run="active" next="return-to-caller" />
  </transitions>
  <closure>Report each commit's short hash and full message, every change left uncommitted with its reason, and that nothing was pushed. When some groups were committed and others were not, the outcome is committed.</closure>
</workflow>
