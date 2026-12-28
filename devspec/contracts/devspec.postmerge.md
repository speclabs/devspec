# devspec.postmerge

Switch to the default branch, pull the latest changes, and delete the branches already merged into it.

Invocation: `/devspec-postmerge [hint]`

<workflow command="devspec.postmerge">
  <purpose>Switch to the default branch, pull the latest changes, and delete the branches already merged into it.</purpose>
  <protocols>
    <protocol ref="ask" queue="single-blocker" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
  </protocols>
  <scope>Use after pull requests were merged, with or without a work item or quickfix. This command updates the local base branch and deletes merged branches. It does not edit source, commit, merge a pull request, push a commit, or move any record to another stage; use devspec.commit or devspec.pullrequest for work that is not merged yet.</scope>
  <input>A Git repository with a remote, and an optional hint: `base: &lt;branch&gt;` when pull requests merge into another branch than the default one, or `remote` to also delete the merged branches on the remote.</input>
  <rules>
    <rule>Read only the Git state, the branches, the pull requests of those branches, the branch rules in the project's foundation rules record, and the repository access records in codebase structure.</rule>
    <rule>Act only in a repository whose recorded access requirement is `edit` or `edit-and-test`. With several repositories in scope, act on the current one unless the developer names others, and finish each one separately.</rule>
    <rule>Use the remote `origin`, or the only remote when it has another name. The base is the branch the developer or a project rule names, and otherwise the default branch the remote itself reports, with `git ls-remote --symref &lt;remote&gt; HEAD`. Never assume its name: it is `main` in many repositories and `master` in older ones, and the local copy of this setting can be out of date. When the remote reports none, use `main` or `master` when it has exactly one of them, and otherwise stop.</rule>
    <rule>Stop before changing anything when a tracked file has uncommitted changes, HEAD is detached, or a merge, rebase, cherry-pick, or revert is in progress, and report it. Never stash, commit, or discard a change to get past this. Untracked files and a repository access row this run recorded do not count.</rule>
    <rule>Then work in this order: `git fetch --prune &lt;remote&gt;`, `git switch &lt;base&gt;`, `git pull --ff-only &lt;remote&gt; &lt;base&gt;`. When one fails, stop, delete nothing, and report the output and the branch the checkout is on now. When another worktree has the base checked out, name its folder. Never reset, rebase, or force.</rule>
    <rule>Test every branch against `&lt;remote&gt;/&lt;base&gt;`; being told that everything was merged is not proof. A branch is merged when `git branch --merged &lt;remote&gt;/&lt;base&gt;` lists it. A squash or rebase merge is not listed there, so for each other branch look for a merged pull request into the base, on GitHub with `gh pr list --state merged --base &lt;base&gt; --head &lt;branch&gt; --json number,headRefOid`, or with the CLI of another host. The branch is merged only when that pull request ended at exactly the branch's own last commit. When the lookup cannot run, the branch is not proven merged.</rule>
    <rule>Delete each merged local branch: with `git branch -d` when Git lists it as merged, and with `git branch -D` only when the pull request proved it. `git branch -d` is never the test itself: it also deletes an unmerged branch whose commits were pushed. Never delete the base, `main`, `master`, `develop`, `staging`, a branch a project rule says to keep, a branch another worktree uses, or a branch that is not proven merged. When Git refuses, keep the branch.</rule>
    <rule>Never delete a branch that may be kept on purpose without the developer's answer, even when it is proven merged: a release or version branch, such as `3.x.x`, `3.5.x`, `v2`, or `release/2.0`, or one kept for reference, such as `legacy` or `archive/old-api`. Git lists such a branch as merged when it was cut from the base and got no commit of its own. When a name leaves doubt, treat it as one of these. After the other deletions, list the ones this run would delete, numbered, each with its last commit, that commit's date, and whether it is local, on the remote, or both. Then ask one question with these choices: keep them all, which is recommended because an older version may still need them; delete them all; or, as the Custom Answer, delete only the numbers given. Without a clear answer, keep them.</rule>
    <rule>Apply the same test, the same exceptions, and the same question to the branches on the remote, because other people may use them. Delete the merged ones with `git push &lt;remote&gt; --delete &lt;branch&gt;` only when the developer added `remote`, and keep one that an open pull request comes from or merges into, or when that cannot be checked. Without `remote`, delete nothing there, list them, and say that `/devspec-postmerge remote` deletes them.</rule>
    <rule>Running this command is the developer's approval to switch, pull, and delete the merged branches, except those that need an answer. Do it right away: do not ask for approval of the others. Beyond the run preflight and repo-access questions and that one question, ask nothing and record no blocker; when a check stops the run, report why and what would allow it.</rule>
    <rule>Write no state or decision record, because a checkpoint would itself be an uncommitted change in the checkout this command switches; an interrupted run is continued by running it again, and the answer about kept branches goes in the report. This is this command's only exemption from the ask and run protocol checkpoint locations.</rule>
    <rule>Never change a work item's or quickfix's stage, run state, or next action, and never edit a changed-work baseline. Report the saved next action when one exists and `none` otherwise, and do not run it.</rule>
  </rules>
  <entry stages="any">A Git repository with a remote and confirmed scope. When a check or a Git command stops the run before the base is up to date, end with the not-synced outcome.</entry>
  <outputs>
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="synced" stage="caller" run="active" next="return-to-caller" />
    <transition outcome="not-synced" stage="caller" run="active" next="return-to-caller" />
  </transitions>
  <closure>Report the base and the commit it is on now, and any commit on it that the remote does not have; each deleted branch with its last commit, so `git branch &lt;branch&gt; &lt;commit&gt;` brings it back; each branch kept, with its reason, such as the developer's answer; and the merged branches the remote still has. When the base is up to date and some branches were kept, the outcome is synced.</closure>
</workflow>
