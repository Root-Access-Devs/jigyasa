# How two engineers ship Jigyasa

[Spec](SPEC.md) · [Agent rules](../AGENTS.md) · [Learning contracts](LEARNING.md)

## Where work lives

Use [issues in the organisation repository](https://github.com/Root-Access-Devs/jigyasa/issues) for who owns the work and what is happening now. Both personal forks send PRs to the same organisation main branch. Markdown records the design, shared contracts and completion criteria. The table below is a starting backlog to copy once, never a second status tracker.

Start with the issue list and one milestone for the live demo. If a board helps, make one [GitHub Project](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects) backed by those same issues. Use **Ready → Doing → Review → Done** and a blocked label with a [dependency link](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-issue-dependencies). Without a board, use assignee, open issue and linked draft PR to communicate status. Do not maintain matching status fields in three places.

### Claiming work

1. Check open issues and draft PRs before starting. Pick one ready issue, assign one accountable person, and state the files or modules they expect to edit. One active implementation per engineer. An agent works under that engineer’s claim.
2. Branch from current upstream main in the owner’s fork. Include the issue number in the branch name. Open a draft PR early so the other person can see file overlap. An agent with no GitHub access should report that limitation and work from the supplied ticket scope without claiming remote ownership.
3. Keep shared contracts, global styles, dependency manifests, the lockfile and deployment configuration under one named editor for each integration window. Other people request a small prerequisite change. Avoid sweeping formatting and unrelated refactors.
4. If work stalls, post the missing decision or sample, owner and next action. Continue with the agreed fixture. Never invent a second response shape to get around a blocker.
5. Request a peer review with a reproduction path and evidence. Target the organisation’s default branch and put **Closes #123** in the PR description, substituting the real issue number. GitHub can [close the linked issue on merge](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue). Reopen if the integrated check fails.

### Copy into each issue

- **Outcome** — What can a learner do when this is complete?
- **Owner and boundary** — One person, owned modules and explicit exclusions.
- **Dependencies** — Issue links, agreed input and output, known failure case.
- **Acceptance** — Observable happy path, failure or recovery, accessibility check and expected paid call count.
- **Proof** — Test results, small screenshot or recording for UI, and any risks or follow-up.

### First shared agreement

Antriksh owns the initial scaffold, requirements and first shared interfaces. Merge these into the organisation before parallel implementation. Agree on a versioned course, a four-node scene, a prediction card, an action envelope and an unavailable-provider result. Share one valid and one rejected fixture per boundary. The presentation side consumes those fixtures while the integration side makes real responses pass the same checks.

**Unassigned lanes.** A owns the workspace and browser interactions. B owns domain logic, provider integration and server policy. AntrikshNarang and krishajoshi14 will choose lanes together after scaffolding. Keep tickets local until the scaffold is pushed and publication is authorised. Only one contributor edits a particular module at a time.

**Starting point for both lanes.** Review the S0 sample before creating tickets. The sample has a fixed diagram, guided prediction and a small pure routing reducer. A2 adds the editable React Flow registry. B1 extends the tested rules with editable connectivity and a repair rubric. B2 and B3 can reuse the bounded provider diagnostic without treating synthetic checks as live evidence.

## Starter issues

The short IDs below help map dependencies before GitHub assigns numbers. Start with S0, A1 and B1. Treat each row as one reviewable outcome. Split a row if it would take more than half a working window.

| ID and owner | Issue title and owned surface | Requires | Acceptance proof |
| --- | --- | --- | --- |
| S0 · Antriksh | Publish scaffold, check commands, shared types and fixtures | Stack choice | Both forks can run the same fixture with no keys. Owner for each shared file is clear. |
| A1 · A | Start the reviewed lesson from a responsive catalogue | S0 | A guest reaches a labelled canvas in one action on desktop and phone. |
| B1 · B | Model round robin, failed health checks and repair scoring | S0 | Trace A then B, exclude unhealthy A, fail safely with neither, restore and replay. No UI imports. |
| A2 · A | Add four registered visuals, connectors and repair controls | A1 and S0 fixtures | Keyboard and touch can reconnect a missing edge. Moving a node preserves its links. |
| B2 · B | Check structured outputs with the mentor adapter | S0, approved live budget for real calls | Fixture and live results reported separately. Unknown action, stale response and invalid MCQ are rejected. |
| A3 · A | Render prediction, feedback, retry and resume | A2 and shared fixtures | Reload before and after submission. No duplicate attempt or early answer. |
| B3 · B | Test course vocabulary and speech playback | S0, same live test budget | Compare Hindi and Hinglish audio results. Verify key terms, pronunciation, costs and a zero-call replay. |
| A4 · A | Connect the player to the domain and mentor interfaces | A3, B1 and adapter fixtures | Complete the guided flow. Slow or unavailable AI preserves the current diagram. |
| B4 · B | Add public signup and enforce owner access | S0 and chosen auth provider | External account can sign in. Direct guest and cross-owner requests cannot spend or read private data. |
| A5 · A | Add transcript editing, voice controls and sign-in return | A4 and auth fixtures | Stop works immediately. Cancelled login keeps the draft. Login never auto-sends it. |
| B5 · B | Guard paid calls, deduplicate and account for usage | B4, B2 and B3 interfaces | Concurrent requests respect the shared ceiling. No secret or private content in logs. |
| A6 · A | Run the learner walkthrough and fix presentation issues | A5 | Evidence at phone and desktop sizes, Hindi labels, keyboard repair and a clear first action. |
| B6 · B | Verify deployment, monitoring and the paid-feature switch | B5 and integrated preview | Public guest link, authorised voice test, budget cut-off and rollback verified. |

**Integration ownership.** A wires the browser entry point and owns shared styling. B wires server routes and data stores. A handles dependency and lockfile edits during the first window. B takes deployment configuration after S0. For a new contract, merge the small additive change and fixture first. Keep the previous shape readable until both callers migrate.

## Research follow-up

S0 landed in [PR #1](https://github.com/Root-Access-Devs/jigyasa/pull/1). These checklist items attach to the remaining tickets. The experiments are evidence for implementation, not shipped features or assignments.

### Affordability on learner pages

- [ ] **A1 · Homepage, catalogue and course details.** Reserve space for a reviewed course-generation example, translation cost per additional language and a study-day example. Test ₹1–2 per course and ₹10 per day as hypotheses. Show a useful free lesson path while evidence is missing. Follow the [display and measurement plan](AFFORDABILITY.md).
- [ ] **B5 · Cost measurement.** Separate generation, translation, new narration, transcription, tutoring and replay. Count failed attempts and measure cost per accepted course and learner-day. Keep private inputs out of analytics.
- [ ] **A5 · Language and usage.** Show what is already available, optional voice costs and the remaining allowance. Require confirmation before new paid work. A locale change or cached replay must add zero paid calls.
- [ ] **B6 and A6 · Release check.** Reconcile actual charges and recheck introductory rates, confidence in the sample and daily caps. Test whether learners distinguish provider cost from their own price. Suppress unsupported numbers and test the fallback.

### Lessons and mentor

- [ ] **A2 and B1.** Agree a versioned, subject-independent activity boundary. Preserve the four-node network fixture, add a rejected input and a guided fallback. Use the [renderer findings](VISUAL_LEARNING.md) before adding packages.
- [ ] **B2.** Apply the [paired prompt results](PROMPT_TESTS.md). Keep missing values, ambiguous commands, negation, wrong targets and unsupported domains out of the simulation. Recheck on unseen cases before enabling automatic actions.
- [ ] **A3 and A4.** Check draft restoration, first attempt, replay, hint timing and [answer leakage in instructions](AFFORDABILITY.md#quality-before-price). Validate language, units and stable IDs on every translated revision.
- [ ] **B3 and A5.** Complete consenting adult Hindi and Hinglish speech tests, keyterm comparisons, correction, stop and replay. See [unverified speech behaviours](VERIFICATION.md#live-synthetic-run).
- [ ] **A6 · Optional school pilot.** After the core journey works, try the [supervised fractions transfer task](VISUAL_LEARNING.md#a-school-pilot-to-test-later). Keep broader subject expansion separate from release commitments.

## Dependency map

Each solid edge is a prerequisite for closing a ticket. Parallel UI and backend work can start against S0 fixtures. B2 and B3 share one live test budget. Reuse its results rather than rerunning the same calls. The release requires both final tickets.

```mermaid
flowchart TD
    S0["S0 · Contracts and scaffold"] --> A1["A1 · Catalogue"]
    S0 --> B1["B1 · Simulation rules"]
    S0 --> B2["B2 · Mentor"]
    S0 --> B3["B3 · Voice"]
    S0 --> B4["B4 · Identity"]
    A1 --> A2["A2 · Canvas"]
    A2 --> A3["A3 · Practice"]
    A3 --> A4["A4 · Integrated player"]
    B1 --> A4
    A4 --> A5["A5 · Voice UI"]
    A5 --> A6["A6 · UX checks"]
    B2 --> B5["B5 · Metering"]
    B3 --> B5
    B4 --> B5
    B5 --> B6["B6 · Release checks"]
    A5 --> B6
    A6 --> Ship["Live demo"]
    B6 --> Ship
```

| Work window | A | B | Joint check |
| --- | --- | --- | --- |
| Foundation | S0 with a reviewed sample | Review the contracts and failure fixture | Both forks can run offline |
| Guided demo | A1 then A2 | B1 then B2 | Scene, trace and one invalid response agree |
| Integration | A3 then A4 | B3 then B4 | Finish a guest lesson. Verify the voice and login boundaries with fixtures |
| Protected demo | A5 then A6 | B5 then B6 after A5 | Check a real outside account and zero guest spend |

Windows express order, not a promise that two tickets always fit in ten hours. B2, B3 and B4 can trade places if one is blocked. B6 needs A5 and B5. Do not assign the same file group to both engineers.

## Managing the board from PowerShell

Run these examples from a connected terminal. Use the organisation as the explicit target even from a personal fork. Check existing issues and projects first. Do not create duplicate tickets on a rerun.

```powershell
$org = "Root-Access-Devs"
$repo = "$org/jigyasa"
gh auth status
gh issue list -R $repo --state all --limit 100
gh project list --owner $org
gh issue list -R $repo --assignee "@me"
```

If Projects access is missing, the developer can grant the CLI the project scope with `gh auth refresh -h github.com -s project`. The account also needs permissions in the organisation. Run the following once only if the project and issue are absent. Use the starter issue table for the full acceptance criteria.

```powershell
$board = gh project create --owner $org --title "Jigyasa demo" --format json --jq '.number'
gh project link $board --owner $org --repo jigyasa
$url = gh issue create -R $repo --title "S0 · Scaffold and shared contracts" --assignee "@me" --body "Both forks must run the same four-node fixture with no keys. Include an invalid action and a provider-unavailable case."
gh project item-add $board --owner $org --url $url
gh project item-list $board --owner $org
```

To assign an existing ticket use `gh issue edit NUMBER -R $repo --add-assignee LOGIN`. Replace the placeholders with a real issue number and an assignable GitHub login. Check the result using `gh issue view NUMBER -R $repo --json assignees`. Keep the project as a view of issues, not a set of duplicate draft cards.

For dependencies, use the REST bridge below after setting the two variables to real issue numbers. The endpoint expects the prerequisite's numeric database ID in the request body. Its URL uses the dependent issue number. Check for existing links first.

```powershell
$dependent = [int](Read-Host 'Blocked issue number')
$required = [int](Read-Host 'Prerequisite issue number')
$path = "repos/$repo/issues/$dependent/dependencies/blocked_by"
$requiredId = gh api "repos/$repo/issues/$required" --jq '.id'
if ($LASTEXITCODE -ne 0 -or !$requiredId -or $required -eq $dependent) { throw 'Check issue numbers and access' }
$existing = gh api $path --paginate --jq '.[].id'
if ($LASTEXITCODE -ne 0) { throw 'Cannot read dependencies' }
if (@($existing) -notcontains $requiredId) {
    gh api --method POST $path -F "issue_id=$requiredId"
}
gh api $path --jq '.[].number'
```

References include [issue assignment](https://cli.github.com/manual/gh_issue_edit), [Projects](https://cli.github.com/manual/gh_project) and [issue dependencies](https://docs.github.com/en/rest/issues/issue-dependencies).

## Ten-hour integration rhythm

Treat ten hours as the maximum time between joint checks during active work. A ready PR can merge earlier. Avoid overlapping changes accumulating until the deadline.

| Elapsed time | Action |
| --- | --- |
| Start | Sync from upstream main. Claim the next independent pair and compare planned files. |
| Around 2 hours | Exchange a fixture, screenshot or failing case. Resolve incompatible assumptions before more work accumulates. |
| Around 5 hours | Review small PRs and merge prerequisites first. Sync the second branch and rerun its checks. |
| Around 8 hours | Stop taking new scope. Exercise guest, signed-in and failure paths available in this build. |
| By 10 hours | Merge only passing changes, smoke-test main, record blockers on their issues and choose the next pair. Leave unfinished features off. |

A merge is not a production deployment. Use previews during review and promote only rehearsed milestones. Keep production secrets out of fork previews and untrusted CI. If the integration fails, switch off the affected feature or revert the offending PR before expanding scope.

### Sample ticket for the first handoff

**A3 · Resume an unanswered health-check prediction.** A owns the prediction card and checkpoint view. B owns the scoring function. Start from the shared two-backend fixture with A offline and the health check pending. The learner chooses B, reloads and sees the selection without feedback. Submit exactly once, run the check and reveal the trace. Repeated taps reuse the same attempt. A keyboard-only learner can finish. No model or speech call is required. Attach desktop and phone evidence and the duplicate-submit check.
