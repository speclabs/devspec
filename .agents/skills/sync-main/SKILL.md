---
name: sync-main
description: Switch to main, pull the latest changes from origin, and delete the branches already merged into it. Run only when the developer asks for this command.
disable-model-invocation: true
---
The developer runs this after their pull requests were merged. Check that with Git instead of assuming it, and never discard work that is not on `origin/main`.

1. Run `git status --short --branch`. If tracked files have uncommitted changes, stop, list them, and ask what to do with them. Do not stash, commit, or discard them yourself. Untracked files can stay.
2. Run `git fetch --prune origin`.
3. Run `git switch main`, then `git pull --ff-only origin main`. If either fails, stop and report the reason. Never reset, rebase, or force. If `main` is checked out in another worktree, name that folder.
4. List the merged local branches with `git branch --merged origin/main --format="%(refname:short) %(objectname:short)"`. Delete each one except `main` with `git branch -d <branch>`. If Git refuses, for example because another worktree uses the branch, keep it.
5. A squash or rebase merge does not show up in step 4. For each branch in `git branch --no-merged origin/main --format="%(refname:short) %(objectname)"`, run `gh pr list --state merged --base main --head <branch> --json number,headRefOid`. Use `git branch -D <branch>` only when a `headRefOid` equals the branch's own commit. Otherwise, or when `gh` is not available, keep the branch.
6. List the merged branches still on the remote with `git branch -r --merged origin/main`, leaving out `origin/HEAD` and `origin/main`. Other people may use them, so show the list and ask before running `git push origin --delete <branch>`. Skip the question when there are none.

Finish with a short report:

- the commit `main` is on now, and any local commits on it that are not on `origin/main`
- each deleted branch with its last commit, so `git branch <branch> <commit>` can bring it back
- each branch you kept, and why
