# devspec.pullrequest

Push the current branch and open one pull request with a clear title, description, and evidence.

Invocation: `/devspec-pullrequest [hint]`

<workflow command="devspec.pullrequest">
  <purpose>Push the current branch and open one pull request with a clear title, description, and evidence.</purpose>
  <protocols>
    <protocol ref="ask" queue="single-blocker" />
    <protocol ref="run" />
    <protocol ref="state" />
    <protocol ref="work" />
    <protocol ref="repo-access" />
    <protocol ref="commit" />
    <protocol ref="pull-request" />
  </protocols>
  <scope>Use when a change is ready to share, with or without a work item or quickfix. This command commits what is uncommitted, pushes the branch, and opens or updates its one pull request. It does not edit source, review or merge the change, or move any record to another stage; devspec.review stays the gate for a work item.</scope>
  <input>A branch with changes, and an optional hint: the reason for the change, `base: &lt;branch&gt;`, `template: &lt;name&gt;`, `draft` or `ready`, an issue ID, screenshot or response files, `update the description`, or `text only`.</input>
  <rules>
    <rule>Read only the Git state, the commits and diff from the merge base, the uncommitted changes, the devspec records among them, the project's commit and pull request conventions the two protocols name, the repository access records in codebase structure, the pull request template in use, and, where the diff alone does not explain a change, the changed file. To capture evidence, also read how the project is run.</rule>
    <rule>Act only in a repository whose recorded access requirement is `edit` or `edit-and-test`, and open one pull request per run. With several repositories in scope, act on the current one unless the developer names another.</rule>
    <rule>Work in this order: resolve the host and base; create the branch when the pull-request protocol requires one, and look for an open pull request from the branch; commit the uncommitted changes under the commit protocol; run the checks; collect the evidence; write the title and description; push; then create or update. When the commit protocol holds a file back, go on with what was committed and report the file.</rule>
    <rule>Running this command is the developer's approval to commit, push this branch, and open this pull request. Do it right away: do not ask for approval of the text, the branch name, or the files. Beyond the run preflight and repo-access questions, ask nothing and record no blocker; when a check stops the run, report why and what would allow it.</rule>
    <rule>With `text only`, write the title and description from the commits and the uncommitted changes, and change nothing in Git or on the host.</rule>
    <rule>Write no state or decision record, because a checkpoint would itself be a new uncommitted change; the branch and the pull request are this command's record, and an interrupted run is continued by running it again, which finds the branch, the commits, and any open pull request. This is this command's only exemption from the ask and run protocol checkpoint locations.</rule>
    <rule>Never change a work item's or quickfix's stage, run state, or next action, and never edit a changed-work baseline. Report the saved next action when one exists and `none` otherwise, and do not run it.</rule>
  </rules>
  <entry stages="any">A Git repository with a remote, confirmed scope, and at least one uncommitted change or commit that its base does not have. With nothing to send, or when a check stops the run, report that and end with the not-opened outcome.</entry>
  <outputs>
    <artifact path="devspec/foundation/codebase-structure.md" />
  </outputs>
  <transitions>
    <transition outcome="opened" stage="caller" run="active" next="return-to-caller" />
    <transition outcome="updated" stage="caller" run="active" next="return-to-caller" />
    <transition outcome="text-provided" stage="caller" run="active" next="return-to-caller" />
    <transition outcome="not-opened" stage="caller" run="active" next="return-to-caller" />
  </transitions>
  <closure>Report the pull request's link and whether it is a draft or ready, or the text to copy; the branch and its base; each commit this run made; which evidence was added, or why it was not; what the checks reported; and every change left out with its reason.</closure>
</workflow>
