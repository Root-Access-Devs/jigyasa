# How two engineers ship Jigyasa

[Spec](SPEC.md) · [Handoff](HANDOFF.md) · [Agent rules](../AGENTS.md) · [Learning contracts](LEARNING.md)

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

Antriksh owns the S0 scaffold (merged in [PR #1](https://github.com/Root-Access-Devs/jigyasa/pull/1)) and the additive `S0.5` shared contracts and mock fixtures PR (`src/learning/contracts/*`, `src/fixtures/*`, `src/server/sarvam/transport.ts`, `src/server/policy/gateway.ts`). Merge `S0.5` before parallel feature work so both engineers' AI agents compile against identical Zod 4 schemas, action results, route conventions and mock fixtures.

**Locked Option A Full Vertical Split.** Rather than splitting pure Frontend vs pure Backend—which separates AI prompts from validators and browser audio from STT—both contributors own complete vertical loops across **AI, Visual/UI, Backend/Engine and Content Prep** (see [HANDOFF.md](HANDOFF.md) for owned directories):

- **Krisha (`krishajoshi14`) — `#3, #7, #8, #9, #11, #13`:** Design system, homepage & catalogue (`#3`), lesson player, bilingual EN/HI copy & guest checkpoints (`#7`), full multilingual speech AI + API + audio cache + glossary (`#8`), full Course Planner UI + `sarvam-105b` API + anti-leak (`#9`), browser voice/language UI & workspace integration (`#11`), and 360/1440 UX walkthrough & demo (`#13`).
- **Antriksh (`AntrikshNarang`) — `#4, #5, #6, #10, #12, #14`:** Deterministic 4-node simulation, Draw palette rules & semantic grading (`#4`), interactive React Flow canvas & visual registry (`#5`), in-lesson contextual mentor `sarvam-105b` + 11/12 holdout gate + explicit Apply card (`#6`), Supabase Google OAuth/RLS & Sign-In-at-Intent (`#10`), atomic `withPaidGate` quotas, deduplication, ledger & allowance UI (`#12`), and Netlify deployment, kill switch & rollback (`#14`).

**Starting point for both lanes.** Review the S0 sample and [HANDOFF.md](HANDOFF.md). Keep one server-only Sarvam transport (`src/server/sarvam/transport.ts`) and one policy gate (`src/server/policy/gateway.ts`); each task module (`mentor.ts`, `planner.ts`, `speech.ts`) lives in its own file to prevent merge conflicts.

## Starter issues

All 12 active issues live on `Root-Access-Devs/jigyasa` as `#3`–`#14` (after S0 in `#1` and `S0.5` shared contracts). Four issues (`#3`, `#4`, `#8`, `#10`) are unblocked immediately after `S0.5`.

| Issue & owner | Vertical scope & pillars | Blocked by | Acceptance proof |
| --- | --- | --- | --- |
| S0 · Antriksh *(done)* | Scaffold, check commands, initial failover lesson & Sarvam diagnostic ([PR #1](https://github.com/Root-Access-Devs/jigyasa/pull/1)) | — | Both forks run offline with no keys. |
| S0.5 · Antriksh *(next)* | Shared Zod 4 contracts, mock fixtures, `sarvam/transport.ts` base & fail-closed `withPaidGate` stub | S0 | Both lanes compile and run contract tests against identical seams with 0 paid calls. |
| `#3` · Krisha *(W1)* | Homepage, course catalogue, `/courses/[id]`, `/lessons/[id]` route, affordability slot & Tailwind v4 tokens *(Visual · Content · Routing)* | S0.5 | Guest reaches `/lessons/lb-health` in 1 click at 360 & 1440 px; 0 paid calls; design tokens reviewed. |
| `#4` · Antriksh *(W1)* | 4-node graph simulator, monotonic `sceneRevision` across Reset, Draw palette add-B, edge rejection codes, repair/transfer rubric & semantic answer validator *(Backend · Fixtures)* | S0.5 | Traces A→B, lag before health check, outage, restore, reversed/duplicate/self-link rejections, both failure replays & wrong-key rejection. |
| `#8` · Krisha *(W1–2)* | Speech AI (`saaras:v4` accepting `webm/mp4/wav`, `bulbul:v4-flash`), `/api/speech/*`, keyed replay cache & course glossary *(AI · Backend · Content)* | S0.5 | Consenting Hindi/Hinglish keyterms & negation checks; 0 calls on replay; malformed/oversized audio rejected before dispatch. |
| `#10` · Antriksh *(W1–2)* | Supabase Google OAuth, Postgres/RLS owner isolation & Sign-In-at-Intent modal preserving draft/canvas *(Backend · Visual)* | S0.5 | External Google account signs in; guest & cross-owner blocked; cancelled login keeps draft; no auto-send after return. |
| `#5` · Antriksh *(W1–2)* | Interactive React Flow canvas, subject-independent `ActivityRegistry`, Draw palette (drag/tap/keyboard Server B), connectors & event trace *(Visual · Canvas)* | `#3`, `#4` | Drag or keyboard-add Server B & connect; reversed edge shows specific hint; node drag keeps links; reduced motion & 360/1440 E2E. |
| `#6` · Antriksh *(W2)* | In-lesson mentor (`sarvam-105b` `/api/mentor/turn`), 48-case replay + 12-case unseen holdout (11/12 gate) & explicit Apply proposal card *(AI · Backend · Visual · Eval)* | `#4` | 0 unsafe mutations or leaked answers; guided-only below 11/12, Apply confirmation card once passed; graceful unavailable fallback. |
| `#9` · Krisha *(W2)* | Personalised Course Planner vertical: goal form, reviewed-course matcher, editable 3–5 objective outline, 1-section expand (`105b` `/api/courses/*`) & anti-leak validation *(AI · Visual · Backend · Content)* | `#3` | Reviewed course offered first; edits never spend; 1 section expands without siblings; answer-leak & unit-mutation rejected; fixture-backed then live via `withPaidGate`. |
| `#7` · Krisha *(W2)* | Lesson player (`Learn → Draw → Test`), reviewed English & Hindi `lb-health@1` copy, prediction/MCQ, hints, double-submit lock & guest checkpoints *(Visual · Content · State)* | `#3`, `#5` *(S0.5 fixture early)* | Reload preserves choice/scene; double-submit records 1 attempt; EN & HI copy verified leak-free; unknown revision offers safe restart. |
| `#11` · Krisha *(W3)* | Browser `MediaRecorder` (`webm/mp4` <=15 s), distinct voice states, Stop/Cancel, editable transcript, Device vs Sarvam playback, language switcher & workspace wiring *(Visual · Integration)* | `#7`, `#8` | Stop works immediately; locale switch keeps canvas/draft with 0 paid calls; editable transcript never auto-sends; integrates `#6` Mentor & `#10`/`#12` gates. |
| `#12` · Antriksh *(W3)* | Real Postgres `withPaidGate` wrapping `#6`, `#8`, `#9`, atomic ₹5/day user + 25% global cap, dedup, cost ledger & Allowance UI *(Backend · Visual)* | `#6`, `#8`, `#9`, `#10` | Concurrent race never overspends; guest/replay/denied = 0 calls; 80% voice pause & 100% guided fallback; verified affordability aggregate exposed. |
| `#13` · Krisha *(W4)* | Learner walkthrough, 360/1440 accessibility polish, EN/HI & affordability check & 90-second demo rehearsal *(Visual · QA)* | `#6`, `#9`, `#11` | Complete guest + signed-in walkthrough evidence at 360 & 1440 px; 0 guest spend; private data excluded from recordings. |
| `#14` · Antriksh *(W4)* | Netlify Free deploy, OAuth redirects, monitoring, spend cutoff, paid kill switch & rollback rehearsal *(Backend · Ops)* | `#11`, `#12` | Live URL passes guest + external signed-in checks; kill switch disables paid routes while guided lessons keep working; rollback rehearsed. |

**Shared-file ownership.** Krisha owns shared Tailwind tokens (`src/app/globals.css`), top-level layout (`src/app/layout.tsx`) and Window 1 UI dependency/lockfile additions (`#3`). Antriksh owns `src/learning/contracts/`, `src/server/sarvam/transport.ts`, `src/server/policy/gateway.ts`, Supabase migrations (`#10`) and Netlify config (`#14`). For any contract change, merge a small additive PR first and keep the previous shape readable until both callers migrate.

## Research follow-up

S0 landed in [PR #1](https://github.com/Root-Access-Devs/jigyasa/pull/1) and benchmark docs in [PR #2](https://github.com/Root-Access-Devs/jigyasa/pull/2). These checklist items attach directly to `#3`–`#14`:

### Affordability on learner pages

- [ ] **`#3` · Homepage, catalogue and course details.** Reserve space for a reviewed course-generation example, translation cost per additional language and a study-day example. Hide unverified rupee figures behind a flag and show the free lesson path while evidence is missing. Follow the [display and measurement plan](AFFORDABILITY.md).
- [ ] **`#12` · Cost measurement.** Separate generation (`#9`), translation, new narration (`#8`), transcription (`#8`), tutoring (`#6`) and replay. Count failed attempts and measure cost per accepted course and learner-day without logging raw inputs. Keep the ₹5/user/day cap enforced.
- [ ] **`#11` & `#12` · Language and usage.** Show available translations, optional voice costs and remaining allowance. Require explicit submission before new paid work. A locale change or cached replay must add zero paid calls.
- [ ] **`#14` & `#13` · Release check.** Reconcile actual charges and recheck introductory rates, confidence in the sample and daily caps. Test whether learners distinguish provider cost from learner price. Suppress unsupported numbers and verify the fallback.

### Lessons, planner, voice and mentor

- [ ] **`#4` & `#5` · Generic activity boundary.** Implement the versioned, subject-independent `ActivityRegistry` and 4-node Draw palette (add Server B) with monotonic `sceneRevision` and specific edge rejection hints. Keep Fractions strictly post-demo stretch. Consult [renderer findings](VISUAL_LEARNING.md) before adding packages.
- [ ] **`#6` · In-lesson mentor.** Apply the [paired prompt results](PROMPT_TESTS.md) and replay [synthetic-cases.json](evidence/synthetic-cases.json). Keep missing values, ambiguous commands, negation, wrong targets and unsupported domains out of the simulation. Keep diagram changes guided until the 11/12 unseen holdout passes, then require explicit **Apply**.
- [ ] **`#7` & `#9` · Content integrity & planner.** Verify draft restoration, first attempt, double-submit lock, hint timing, [answer leakage in instructions](AFFORDABILITY.md#quality-before-price), and placeholder/unit preservation (`m/s` not `m/u`) across English and Hindi revisions.
- [ ] **`#8` & `#11` · Real speech loop.** Complete consenting adult Hindi and Hinglish speech tests with browser `MediaRecorder` (`webm/mp4` <=15 s), keyterms comparison, editable transcript correction, immediate Stop/Cancel and zero-call replay. See [unverified speech behaviours](VERIFICATION.md#live-synthetic-run).
- [ ] **`#13` · Optional school pilot.** Only after the core demo passes, optionally try the [supervised fractions transfer task](VISUAL_LEARNING.md#a-school-pilot-to-test-later). Keep subject expansion outside hackathon release commitments.

## Dependency map

Each solid edge is a native GitHub `blocked_by` prerequisite for closing the issue. Parallel work starts immediately against `S0.5` fixtures. `#6`, `#8` and `#9` share one approved live evaluation budget. The release requires both `#13` and `#14`.

```mermaid
flowchart TD
    S0["S0 · Scaffold (#1 done)"] --> S05["S0.5 · Shared contracts & fixtures"]
    S05 --> I3["#3 · Homepage & tokens (Krisha)"]
    S05 --> I4["#4 · Sim & grading (Antriksh)"]
    S05 --> I8["#8 · Speech AI & cache (Krisha)"]
    S05 --> I10["#10 · Auth & RLS (Antriksh)"]

    I3 --> I5["#5 · React Flow canvas (Antriksh)"]
    I4 --> I5
    I4 --> I6["#6 · Mentor 105B (Antriksh)"]
    I3 --> I9["#9 · Course Planner 105B (Krisha)"]
    I3 --> I7["#7 · Lesson player & EN/HI (Krisha)"]
    I5 --> I7

    I7 --> I11["#11 · Voice UI & workspace (Krisha)"]
    I8 --> I11

    I6 --> I12["#12 · Paid gateway & quotas (Antriksh)"]
    I8 --> I12
    I9 --> I12
    I10 --> I12

    I6 --> I13["#13 · UX walkthrough & demo (Krisha)"]
    I9 --> I13
    I11 --> I13
    I11 --> I14["#14 · Deploy & rollback (Antriksh)"]
    I12 --> I14

    I13 --> Ship["Live demo"]
    I14 --> Ship
```

| Work window | Krisha (`krishajoshi14`) | Antriksh (`AntrikshNarang`) | Joint check |
| --- | --- | --- | --- |
| Window 0 (`S0.5`) | Review shared contracts & fixtures | Land `S0.5` contracts, fixtures, `transport.ts` & `gateway.ts` stub | Both forks pass `typecheck` + `test` offline |
| Window 1 | `#3` Homepage/catalogue/tokens + start `#8` Speech AI/API | `#4` Sim/grading + start `#5` Canvas & `#10` Supabase Auth | Review 360/1440 design tokens; verify `/lessons/lb-health` entry & sim traces |
| Window 2 | `#7` Lesson player (EN/HI copy + checkpoints) + `#9` Course Planner + finish `#8` | Finish `#5` Canvas (Draw add-B), `#6` Mentor (11/12 gate + Apply card) & `#10` Auth | Full guest Learn/Draw/Test in EN & HI with 0 paid calls; review EN/HI meaning together |
| Window 3 | `#11` Voice/language UI & workspace wiring | `#12` Atomic `withPaidGate`, quotas, dedup & Allowance UI | External signed-in Hindi/Hinglish flow, Apply card, planner expand & 0-call replay |
| Window 4 | `#13` 360/1440 a11y polish & demo rehearsal | `#14` Netlify Free deploy, spend cutoff, kill switch & rollback | Guest + signed-in runs pass on live URL; submit |

Windows express order, not a strict 10-hour cap per pair. `#8` and `#9` (Krisha) and `#6` and `#10` (Antriksh) can trade places if blocked. Never edit another issue's owned paths without an additive prerequisite PR.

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

**#7 · Resume an unanswered health-check prediction.** Krisha owns the prediction card, bilingual copy and checkpoint view (`#7`). Antriksh owns the deterministic scoring function (`#4`). Start from the shared `S0.5` two-backend fixture with A offline and the health check pending. The learner chooses B, reloads and sees the selection without feedback. Submit exactly once, run the check and reveal the trace. Repeated taps reuse the same attempt. A keyboard-only learner can finish. No model or speech call is required. Attach desktop and phone evidence and the duplicate-submit check.
