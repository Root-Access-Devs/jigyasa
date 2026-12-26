# Jigyasa · Product and engineering spec

**Accepted baseline · 26 December 2026 · Learn a New Skill · Two engineers**

[Experience](#learning-experience) · [Architecture](#technical-design) · [API checks](#p0-provider-verification) · [Cost controls](#spending-and-reuse) · [Release plan](#build-plan) · [Open decisions](#decisions-to-review)

> A learner asks “Agar Server A down ho gaya toh?” Jigyasa pauses the diagram and asks where the next request will go. The learner tests a prediction, fixes a broken diagram and then explains the result in their own language.

Jigyasa aims to give learners access to personalised mentorship regardless of language, location or budget. Anyone opening the public link should be able to learn something and prove it. An account unlocks personalised help that costs credits.

**Agreed direction.** Modular visuals and interactions, JSON lessons first, an isolated Sarvam integration, live API checks before integration, reusable courses and audio, signup before public paid access, and a deployable web app. See [shared engineering rules](../AGENTS.md).

**Scope.** System design comes first. Start with the [README example](../README.md), then extend the component set. Basic maths follows later. Anyone can sign up. Use the [approved TypeScript stack](TECH_CHOICES.md). Quotas and dates are planning targets. This is a design baseline, independent of implementation status.

**Working documents.** [Engineer & AI agent handoff](HANDOFF.md) · [Technology recommendation](TECH_CHOICES.md) · [Course states, vocabulary and evaluation](LEARNING.md) · [Ticket breakdown and integration rhythm](DELIVERY.md) · [UI review checklist](#experience-review)

## Learning experience

### First lesson and success criterion

The example learner understands an HTTP request but has never dealt with an unhealthy server. They can use familiar English technical terms and ask the rest in Hindi or Hinglish. After one guided run, swap the failed backend and remove an edge. Can they repair the graph and correctly predict the next request without a hint?

Measure first-attempt success separately from eventual completion. Test with five new learners and aim for four unassisted completions in under five minutes. This is a proposed usability target.

### Who gets what

| Action | Guest or public preview | Signed-in learner with allowance |
| --- | --- | --- |
| Browse, start and resume a reviewed course | Free. Save progress on the device. | Same, with account sync when available. |
| Change simulator controls, draw, retry, answer a prepared MCQ | Local rules and hints | Same, with optional personalised feedback. |
| Listen to a published explanation | Replay approved audio or use an available device voice. | Same. Replaying an existing clip never spends again. |
| Ask a prepared question | Tap a suggested prompt to run its authored scenario. Label it **Guided example**. | Same, or ask a custom follow-up. |
| Ask in free text or by microphone | Explain the benefit and offer signup. Keep the draft and canvas. | Apply limits before sending text or audio to Sarvam. |
| Create a course, expand a new section, request AI grading or new narration | Offer a relevant reviewed course and the option to sign in. | Reuse eligible content first. Generate only the requested missing item. |

**Phase one can go live without signup** if all provider-backed features are disabled on that deployment. Once these features are shared, enforce identity and quota at the server for every call. An unfinished login screen must never expose an unrestricted endpoint.

### A 90-second demonstration

| Time | Action | Observable result |
| --- | --- | --- |
| 0–15 s | Pick **Try load balancing** and send two requests. | The client reaches A and then B through the balancer. Routes light up and counters change. |
| 15–30 s | Tap **What if A fails?** as a guest, or speak the question on a signed-in demo account. | Both paths use the same scenario. A goes offline. The diagram pauses before the health check. The spoken path also shows an editable transcript. |
| 30–45 s | Choose A, B or neither for the next request **after** the check. Run the check and send. | The trace shows A removed from the eligible pool. “A ka health check fail hua, isliye request B par gayi.” Show the explanation even with sound off. |
| 45–70 s | Open **Draw** (starts with Client, LB and Server A). Drag or keyboard-add backup Server B from the palette and connect it. Try a reversed connection first. | A hint points to the missing direction. Fix the edge and replay either failure. Restore the original graph with Reset. |
| 70–90 s | Open **Test**. B now fails and the link to A is missing. | Repair the graph, run health checks and predict A. Show the first attempt, reason and next step. Returning later resumes at that step. |

When the learner predicts both servers, ask which backends are still eligible. If they succeed, ask what could happen *before* the balancer detects the failure. The answer changes the next activity, not just a score.

### Screen and course flow

- **Start.** Browse reviewed courses by topic, level and language. A signed-in learner can describe a goal by voice or text. Confirm missing details in editable fields for experience, time, outcome and preferred language.
- **Plan.** Offer a matching published course first. For a new goal, produce three to five objectives with durations and exercise types. Expand a section only when opened. “I already know HTTP” should let the learner skip the primer. Preserve the outline when diving deeper.
- **Workspace.** Keep a course path on the left, the shared canvas and event log in the centre, and mentor captions, input and playback on the right. Learn, Draw and Test reuse the same scene. Exercises edit a copy. Changing reply language preserves progress and diagram state.
- **Access.** On mobile, use sheets around the canvas. Offer tap or keyboard connection controls, text labels for state, captions, reduced motion and a text alternative to the microphone. Never start recording automatically.
- **Sign in at intent.** Explain what the paid action does. After authentication return to the same step with the unsent text still visible. Ask for an explicit send before spending. Cancelling signup returns to the free lesson. Never record audio before permission and sign-in.
- **Beyond the catalogue.** Use a supported explanation or quiz when an interactive renderer is unavailable. Clearly label the format. A new subject such as trigonometry can later supply its own angle controls and scoring rules without changing the course format.

### Experience review

**Design intent.** The learner should see one clear next action, understand what just changed and feel safe trying again. Give the lesson canvas the largest share of attention. On first visit show a working example and one prominent **Try a lesson** action. A blank chat box leaves a new visitor to design their own lesson.

| Principle | Release check | If a proposal conflicts |
| --- | --- | --- |
| Show the change | On **Send request**, highlight the route, update its counter and narrate the result in the event log. Selection and viewport stay put. | Replace an unrelated toast or decorative motion with an annotation next to the affected node. |
| Keep one main action | Before prediction, **Submit** is primary. After grading, **Try again** or **Continue** takes its place. Hints stay secondary. | Put extra tools behind a labelled menu, preserving the next action and current task. |
| Make the product feel coherent | One shared set of text styles, spacing, focus rings, icons and status colours. Use aligned node labels and port positions. Keep decorative effects quiet. | Reuse a visual token or control. Add a new variant to the shared set only when its meaning is distinct. |
| Respect language and ability | Check real Hindi and mixed-script labels without clipping. Pair healthy, offline and pending states with icons or words. Offer keyboard and tap alternatives to dragging. | Expand the label, use two lines or provide an accessible details view. Never require audio, precise dragging or colour perception. |
| Make waiting and failure recoverable | Show listening, transcribing, thinking and speaking as distinct states. Provide stop, cancel, editable transcript and text fallback. Keep work on timeout or quota denial. | Replace a page-blocking spinner or automatic paid retry with inline status and a guided alternative. |
| Earn the signup | The free exercise works before login. Explain why fresh help needs an account at the point of intent. Preserve the exercise and draft through cancellation. | Offer a reviewed example or cached clip beside the sign-in action. |

**Evidence for each UI issue.** Check a 360 px phone and a 1440 px desktop, plus keyboard navigation, visible focus, reduced motion and long translated labels. Aim for 44 px touch controls and at least 4.5 to 1 contrast for normal text. Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) as the accessibility reference. Attach a representative view and the changed, waiting or recovery state. Report any untested conditions. Avoid full-screen recordings of personal data.

**First-use test.** Hand the link to someone without explaining it. Aim for four of five people starting the example within ten seconds and correctly describing which server received the request. Record the first confusing interaction, fix it, then repeat the test. These are design targets.

## Technical design

### Module ownership

Start with one deployable application. Keep the boundaries below even if the team chooses separate services later. These are responsibilities, not a directory scaffold.

| Module | Owns | Boundary to protect |
| --- | --- | --- |
| Course catalogue and planner | Search, ordered lesson references, prerequisites, outline, current objective | Only content IDs and revisions pass between course and lesson. |
| Lesson player | Active step, available actions, hint progression, pause and resume | Reads validated content. Never opens a JSON file or queries a database directly. |
| Canvas and visual registry | Viewport, selection, connectors, rendering, component discovery and accessibility | Resolves registered types. Knows nothing about a specific course or provider. |
| Domain simulation | Legal actions, state transitions, traces, constraints and exercise rubrics | Deterministic. No dependency on React, animation time, audio, network or model calls. |
| Assessment | MCQ scoring, first attempt, retry policy, diagram checks and next task | Scores facts locally. A model may explain a result but cannot change it. |
| Mentor orchestration | Goal extraction, prompt context, response validation and narration selection | Requests domain operations through the paid gateway. Never embeds a provider client in UI code. |
| Access and metering | Identity, ownership, quotas, request deduplication, cost reservations and cut-off | Runs server-side. The client cannot set roles, unit prices or eligibility. |
| Sarvam adapter | Chat, transcription, synthesis, normalised errors, usage and request IDs | Only module that knows provider endpoints, headers, model names or credentials. |
| Data adapters | JSON loading, local progress, account data, audio storage and database connection lifecycle | Implement separate content, progress, asset and usage interfaces. Keep connection creation here. |

### How a request travels

```mermaid
flowchart TD
    UI["Lesson workspace"] -->|Guided action| Player["Player and simulation"]
    Content["Published JSON and audio"] --> Player
    Player --> View["Canvas, trace and score"]
    UI -->|Personal request| Gate["Server identity and limits"]
    Gate -->|Denied| Free["Resume guided lesson"]
    Gate -->|Allowed| Mentor["Mentor and cache lookup"]
    Mentor -->|Hit| Check["Validate lesson response"]
    Mentor -->|Miss| Spend["Reserve budget"]
    Spend --> Sarvam["Server-only Sarvam adapter"]
    Sarvam -->|Reconcile usage| Check
    Check -->|Permitted action| Player
    Check -->|Caption or audio| UI
```

There are two ways to trigger a lesson action. The guided path reads an authored step. The live path asks the mentor for a permitted intent. Both go through the same action validator. A request to “take A down” cannot inject code or set the correct answer.

### Adding a visual

A type registration contains its unique name, schema version, editable properties and ranges, input/output ports, permitted actions, accessible label, renderer and a small example scene. The renderer emits intent. The domain applies it and returns a new state and trace.

| Reference type | Learner can | Domain rule |
| --- | --- | --- |
| Client | Send one request or reset | Emits a request into its connected balancer. |
| Load balancer | Run health checks, inspect the eligible pool and send a request through it | Uses a stable round-robin cursor across connected, eligible backends. |
| Server | Toggle availability and inspect successful requests | Physical availability is distinct from last observed health. |
| Directed connection | Connect, remove or reverse endpoints in Draw mode | The graph validates port types and direction. Reject duplicates and self-links. |

**Deterministic example.** Start with healthy A and B, cursor A. Send twice to visit A then B. Switch A off. Before a check, a request routed to A fails in this simplified model. After the check, only B receives new requests. With both unhealthy, display “No healthy backend” and stop. Restore A, run a check, and verify it rejoins. Assume immediate checks, no automatic retries and no sticky sessions. State these assumptions in the lesson.

**Draw rubric.** Give one point each for the client-to-balancer path, two distinct outbound server connections and a successful replay when either server fails alone. Check both failure cases from a clean copy. Show the first unmet condition with a hint. Layout coordinates, spelling and narration do not determine the score. A photo or arbitrary freehand drawing requires a different grading approach and is deferred.

**Extension test.** Add a new registered element and fixture without editing the shared player, chat panel or persistence code. New subject rules belong in a domain module. Never teach the generic canvas how load balancing or triangles work.

### What goes in JSON

The [learning contract](LEARNING.md) defines the transition rules, checkpoint fields, generated UI blocks, grading boundaries and recovery behaviour. Keep the UI and database consistent by evaluating the same transition rules.

| Record | Minimum information | Invariant |
| --- | --- | --- |
| Course | ID, revision, language, level, objectives, ordered lesson references, prerequisites, estimated time | All referenced revisions resolve. No prerequisite cycles. |
| Lesson | Schema version, ID, revision, objective, steps, initial scene, rule set, checks, next steps | Stable IDs survive translation. Each supported step has an accessible text alternative. |
| Step | ID, instruction, allowed actions, optional audio asset, completion predicate, hints and next-step references | Unknown actions, invalid targets and missing references fail validation before publication. |
| Scene | Registered node types and properties, ports, edges and initial domain state | Unique IDs and permitted connections. Invalid exercise attempts stay isolated from source content. |
| Assessment | Prompt, options or graph rubric, public practice key or server grading reference, feedback for common errors, retry target | Every answer maps to feedback. One clearly correct option per single-choice question. |
| Progress | Learner or device ID, pinned course and lesson revisions, step ID, state snapshot, attempts and completion | A new revision must explicitly migrate progress or offer a restart. No silent loss. |

First ship reviewed, versioned JSON and asset references with the app. Validate the whole catalogue before publishing. A browser store keeps guest progress. The player asks for a course, lesson or checkpoint through a narrow interface. Tests run the same scenarios against fixtures and later against a database adapter.

### Persistence and identity rollout

1. **Local content.** No database for authored lessons. The public site can run from static content. Device progress survives refresh and can be cleared. Use synthetic learner data for development.
2. **Protected beta.** Add open signup, login, server-side session validation and logout. No manual vetting. Persist entitlements, quota windows, reservations and usage centrally before enabling live calls. One transaction checks both user and global balances. A per-process counter cannot enforce a cap across instances.
3. **Saved learning.** Store private outlines, generated lesson revisions and attempts by owner. Offer to import device progress after sign-in. On conflicts, keep both checkpoints until the learner chooses. On logout clear private cached content. Store audio objects separately from metadata with access policies matching ownership.
4. **Library growth.** Promote reviewed, de-personalised content to a published revision. New learners get fresh progress and never inherit the author’s prompts or scores. Add database-backed catalogue reads only when publishing or search requires them.

For an account-backed release, use server-verified identities and enforce ownership on reads, writes and audio retrieval. Deny cross-account access even if a caller knows the exact record ID. Never trust a user ID supplied by a client. See [server-side identity checks](https://supabase.com/docs/guides/auth/server-side/creating-a-client) and [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) if using Supabase.

### One compact scene for Learn, Draw and Test

Use two representations of the **same** lesson. Store a readable, versioned JSON document. Ask the model for only the smallest missing part. The application expands that part into the full document before rendering. The model should never have to print a canvas export.

| Information | Model supplies | Application supplies |
| --- | --- | --- |
| Known topology | Template ID, role assignments and any supported parameter changes | Verified nodes and edges, icon, colours, translated labels, positions and initial state |
| New supported topology | Short stable node IDs, approved type IDs, directed endpoint pairs and optional group IDs | Defaults, port checks, layout, connectedness checks and revision ID |
| Follow-up | One action, target ID, bounded argument and a short question or caption | Current scene, base revision, legal-action list, event log and next state |
| Assessment | A supported exercise type and the concept to test | A fresh scene copy, permitted mutation, scoring rule, answer computed by replay and retry hint |

**Worked example in words.** The two-backend template already contains the client, balancer, A and B. The only domain action needed for “Agar A down ho gaya toh?” is to set availability of A to offline. The app keeps current positions and counters, asks for a prediction, runs the check and reveals the result. A follow-up like “ab B ko bhi band karo” changes only B. The topology is never regenerated.

| Mode | What the learner sees | What stays private to the exercise engine |
| --- | --- | --- |
| Learn | The original scene and a guided sequence with pauses | Next state until the learner predicts |
| Draw | A copy starting with Client, LB and A only (backup Server B in the palette), plus valid tools | Reference constraints and scenario tests |
| Test | A different failure or removed edge and a fresh prompt | Predicted outcome until submission and the scoring rationale |

Local checks are formative. A learner inspecting a public bundle can discover its answers. Keep answer keys out of the learner-facing prompt and add server-side scoring only if a future credential or ranked test needs it.

**Token policy.** Prefer template references, then small edits, then full creation. Supply only the relevant component vocabulary, scene summary and recent events. Use server-assigned revisions and reject stale edits. Start with a target of 300 visible output tokens per follow-up and 800 per new scene. Treat these as targets, not provider limits. Compare billed output, validity and latency on the same examples before shortening field names or changing reasoning settings. On invalid output, preserve the scene and offer the guided step. No unbounded repair loop.

**Component roadmap.** Start with client, balancer, server and request connection. Add a database and cache for a cache-hit versus miss lesson, then a queue and worker for backpressure. DNS and API gateways follow if time permits. A basic maths lesson is the first test of a second subject after system design. Defer arbitrary freehand recognition and live collaboration.

### Language and playback

Keep input recognition, reply language and narration voice separate. Provide explicit language choices and an **Auto** option for speech input. [Saaras language detection](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/specify-language-codes) accepts `unknown` when the language is unclear. For an explicit choice send its supported language code. Start with Hindi and English plus Hinglish questions. Preserve English identifiers such as Server A in captions.

Default the reply to the learner’s chosen language, otherwise use the detected language if supported. Show what was detected and permit correction. For ambiguous speech, keep the last confirmed choice or ask. For typed questions, follow the selected reply language or the current lesson language. [Bulbul narration](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/how-to/set-the-language) needs an explicit supported language code. Do not forward the input Auto value to synthesis.

**Language coverage for initial acceptance tests.** Keep navigation chrome in English; author and test both English and Hindi lesson content with Hinglish questions, preserving canonical English technical names (`Server A`, `Load balancer`, `health check`). Maintain capabilities separately for input, text explanation, reviewed lesson content and spoken output. Show each available Indian language with its actual capabilities. Where speech is unavailable, offer readable captions and an explicit alternative voice language. Add voices after a native speaker checks technical terms, numbers and switch points. A language change must not reset the scene or rerun generation automatically.

## P0 provider verification

**Run before connecting live features to the UI.** Track live outcomes separately from offline tests. Set one key in the ignored local environment file under `SARVAM_KEY` (the adapter also accepts `SARVAM_API_KEY`). Only the test runner and server may read it. Never send it over chat, add it to a lesson or screenshot it.

### One small provider library

Expose operations for planning an outline, expanding a lesson, answering a contextual question, transcribing a clip and synthesising a short explanation. Use one internal chat transport for the first three. The operations take domain inputs and return validated results, usage units, latency, request ID and a normalised failure if any. A fixture adapter supports local development and CI without a key.

A mentor turn includes the objective, language, learner question, selected node, scene revision, last event and permitted actions. Return a short caption, optional spoken text, one suggested action or a clarification, and an optional prediction question. Check the response against the schema and current scene before applying it. A delayed answer about a previous scene cannot move the current one. Do not reveal the answer while a prediction is pending.

### Small live test matrix

Run provider checks independently of the application first. Inspect returned data, transcripts and decoded audio against the agreed scene and a fixed expected trace. Once the player exists, replay the captured non-personal results as fixtures to verify rendering, transcript editing, typed-input parity and playback without spending again. Track these integration checks separately.

| Check | Test input and proposed integration | Evidence required for a pass |
| --- | --- | --- |
| P0.1 Outline | [Sarvam 105B chat](https://docs.sarvam.ai/api/token-factory/chat-completions), `sarvam-105b` on `/v2/chat/completions` with strict JSON Schema output. Learner knows HTTP and has ten minutes. | Parseable, valid outline with three to five objectives in order, within the time budget and no invented renderer. |
| P0.2 Expand | Ask the same chat adapter to generate only the health-check step from that outline. | A compact template reference or scene resolves to approved component IDs. Replay the same lesson in Learn and Test and check the predicted answer. No sibling lessons generated. |
| P0.3 Transcribe | [Saaras REST](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api), `saaras:v4`, `codemix` on `/speech-to-text`. Record two clips under 15 seconds each with a consenting teammate (browser `MediaRecorder` `audio/webm` or `audio/mp4` validated server-side, plus PCM WAV for synthetic fixtures). Use a reviewed [course shortlist](LEARNING.md#give-the-speech-engine-course-context) such as load balancer, Server A and health check. Test “अगर सर्वर ए बंद हो जाए तो क्या होगा?” with Hindi selected and the Hinglish question with Auto. | A reviewer recognises the intended failure and Server A. Log format and duration. Display an editable transcript. No retained raw clip. |
| P0.4 Act and explain | Pass the Hinglish transcript and the two-backend scene to 105B. Then supply the simulator’s observed event for the follow-up explanation. | First turn proposes A offline and pauses for prediction. Second turn correctly explains B after the check. Text input gives the same permitted action. |
| P0.5 Speak | [Bulbul REST](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api), `bulbul:v4-flash` on `/text-to-speech`. Pin a compatible speaker. Try a short `hi-IN` mixed-language explanation and an `en-IN` one. | Both clips decode, play and stop. A listener can distinguish A from B and follow the explanation. Replaying each causes zero new provider requests. |

**Run limits.** Proposed first run is four chat calls, two transcriptions and two synthesis calls. Hard stop after eight provider requests or ₹5 estimated spend, whichever comes first. Bound tokens, clip length and characters before each call. Disable automatic retries. If an endpoint, model or account is unavailable, record the failure and use the labelled fixture. Do not silently fall back to a chargeable alternative.

**Record for each run.** Date, model, fixture ID, pass or failure, latency, usage, estimated cost and redacted error category. Compare metered totals with the dashboard. No private content, raw audio or secrets in reports. A second developer should reproduce the offline tests without credentials.

**Test with fixtures before spending.** Reject malformed output, a fabricated node, a stale scene revision, oversized audio, unsupported media and a disabled account. Simulate permission denial, slow responses, rate limits, provider errors and an interrupted replay. Keep typed input, captions and guided actions working. Do not retry a timeout automatically when billing status is uncertain.

**P1.** Evaluate streaming transcription, interruptible playback, more languages and any tiny local speech model only after P0 passes. Keep the same domain operations so the app can change transport without changing the player.

## Spending and reuse

Read the [course cost measurements and homepage TODOs](AFFORDABILITY.md) before quoting a price or changing caps. The first draft and translation experiments exclude production delivery and review.

Budget for the account that actually serves the demo. The [hackathon FAQ](https://www.sarvam.ai/year-end-hackathon/faq) describes a 1,000-credit grant. [Sarvam pricing](https://www.sarvam.ai/api-pricing) ties balances to accounts. Read the remaining balance from the dashboard before provisioning. Keep a separate production reserve and never rotate keys to extend quotas.

### What one lesson could cost

These are planning estimates at the December 26 pay-as-you-go rates. Use the total usage **across** a session, including course planning and follow-ups. The example excludes hosting, storage, retries and taxes. Check billed units against a real run before setting traffic limits.

| Meter | Example total | Published rate | Estimate |
| --- | ---: | ---: | ---: |
| Sarvam 105B uncached input | 8,000 tokens | ₹10 per million | ₹0.08 |
| Sarvam 105B output | 2,000 tokens | ₹25 per million | ₹0.05 |
| Saaras transcription | 60 seconds | ₹0.49 per minute | ₹0.49 |
| Bulbul V4 Flash narration | 1,200 characters | ₹2 per 1,000 | ₹2.40 |
| **Session with voice** | | | **₹3.02** |

The text-only equivalent costs about ₹0.13. Generating 600 fewer spoken characters saves ₹1.20, more than eliminating all model text in this example. Narrate the takeaway, let the learner request more, and replay the same audio without a new call.

### Controls for a public demo

- **Allocate** 25% of confirmed remaining credits to development, 25% to the public demo and 50% to judging and later use. These are proposed limits. With 1,000 available credits and ₹1 per credit, 250 demo credits cover roughly 82 example sessions before overhead. Keep the reserve inaccessible to public traffic.
- **Meter** tokens, seconds and characters per provider request. Reserve the worst-case cost atomically before dispatch, then reconcile actual usage. Use a unique request ID per action. If the outcome is unknown, keep the reservation until checked. Block new paid calls if the budget store is unavailable.
- **Limit** each signed-in account per day. Start with one new outline, three generated sections, ten mentor turns, 90 seconds of input audio and 1,500 new spoken characters, subject to a ₹5 overall user cap. Guests get zero paid calls. Apply short-window per-user and IP throttles and signup abuse controls. Reloading a page or creating accounts must not bypass the global cap. See [OWASP resource consumption guidance](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/).
- **Degrade gracefully.** At 80% of the public allowance, pause fresh narration and offer recorded or device voices. At 100%, keep reviewed lessons, interactive controls, quiz explanations and diagram checks available. Label the mode and explain why new AI answers are unavailable.

### What can be shared

| Material | Reuse rule |
| --- | --- |
| Reviewed outline or lesson | Match topic ID, objective, level, language, renderer version and content revision. Offer a matching lesson before generating a new one. |
| Unreviewed generated unit | Private to the learner. Strip personal content and review correctness before promoting a reusable template. |
| Narration | Share only approved script audio, keyed by exact text, model, voice, locale, pronunciation dictionary revision and settings. Replay personalised clips in owner-scoped memory by default. Only store them privately for longer if the learner explicitly saves them. |
| Progress, prompts, microphone recordings, attempts and drawings | Never enter the shared library. Copy a template by reference into a new learner's progress record. |

Reuse a stable explanation of the concept, then generate the next question from the learner’s own attempt. Changing voice should invalidate audio alone. Changing an underlying rule should invalidate the lesson and any dependent answer keys.

### Audio delivery order

1. Look up the published clip by script revision and voice settings. For signed-in learners, also check their private saved clip. Replaying, pausing or seeking never invokes synthesis. Combine simultaneous requests for the same authorised clip into one job.
2. If no clip exists, offer captions and an optional [device-local speech voice](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService) matching the chosen language. Label it **Device voice**. Do not silently select a remote OS voice. No matching voice is a valid state.
3. Offer **Generate with Sarvam** only through the signed-in, metered path. Use short scripts and cache successful output in the appropriate scope. Sarvam’s [optional response cache](https://docs.sarvam.ai/api-reference/text-to-speech/convert) is best effort. Enforce replay savings in Jigyasa itself.
4. Evaluate a bundled offline voice only if the complete optional download, including model and runtime, stays below 20 MB and a blind listening check beats the installed voice on Hindi, English and mixed technical terms. Keep it off the initial page load. No such model is assumed to qualify yet.

Publish only reviewed clips with suitable reuse rights. Avoid storing microphone inputs. Give private saved notes an owner-only delete action and remove associated audio when deleted. Cache public files by revision. A guest request for an unpublished or missing asset returns a fallback with zero paid calls.

## Build plan

Use the [handoff guide](HANDOFF.md) and [starter issues](DELIVERY.md#starter-issues) for implementation. The team uses an **Option A Full Vertical Split** so both engineers own balanced slices across AI, Visual/UI, Backend/Engine and Content Prep while keeping every accuracy-critical loop under a single owner. Land a small `S0.5` shared TypeScript contracts and mock fixtures PR before parallel feature branches begin.

The [event FAQ](https://www.sarvam.ai/year-end-hackathon/faq) puts the cutoff at **00:00 IST on 30 December 2026**. December 29 is the last full day. Target an internal handoff by 20:00 IST on December 29. Check the final submission instructions separately from the leaderboard update.

| Milestone | Krisha (`#3, #7, #8, #9, #11, #13`) | Antriksh (`#4, #5, #6, #10, #12, #14`) | Shared exit test |
| --- | --- | --- | --- |
| Dec 26–27 · S0.5 + Window 1 | Ship `#3` design system, homepage, catalogue & `/lessons/[lessonId]` route; start `#8` speech AI, API & glossary. | Ship `S0.5` shared contracts & fixtures, `#4` simulation/grading engine & start `#5` React Flow canvas + `#10` Supabase auth. | Both forks compile against `S0.5` contracts; 360/1440 design tokens reviewed; guest reaches `/lessons/lb-health` in one click. |
| Dec 27–28 · Window 2 | Ship `#7` lesson player (EN/HI copy + checkpoints), `#9` Course Planner vertical (`105b` + anti-leak), and `#8` speech API/cache. | Ship `#5` React Flow canvas & Draw palette (add Server B), `#6` in-lesson mentor (`105b`, 11/12 holdout gate + explicit **Apply** card), and `#10` OAuth/RLS. | Guest completes full Learn, Draw (add Server B) and Test in EN & HI with zero paid calls; planner & speech pass fixture tests. |
| Dec 28–29 · Window 3 | Ship `#11` browser `MediaRecorder` (`webm/mp4`) voice/language UI & workspace wiring. | Ship `#12` atomic `withPaidGate` quotas (₹5/user/day + 25% global), deduplication, usage ledger & allowance UI. | External signed-in account asks in Hindi/Hinglish, sees validated Apply card, and replays narration at zero extra cost. |
| Dec 29 · Release | Run `#13` 360/1440 a11y walkthrough, EN/HI checks & record the demo. | Run `#14` Netlify Free deploy, cost cutoff, paid kill switch & rollback verification. | Fresh visitor and signed-in runs pass at the same public URL. Submit org repo, live link and demo through the announced channel. |

**Cut order.** Defer streaming, additional subjects, more node types and cross-device sync first. If the live gate is unsafe, keep the public build in guided mode. Demonstrate working private integrations separately and label any fixtures. Never make credits available anonymously to meet a deadline.

### Release checks

| Scenario | Required result |
| --- | --- |
| Guest calls a paid route directly or misses an audio asset | No provider call. Return a sign-in requirement or free fallback as appropriate. |
| New external user signs up, then signs out or loses the session | No invitation needed. Paid actions work within limits while signed in and stop on loss of session. Private audio cannot be loaded by another user. |
| Two identical requests arrive together or two accounts try to spend the last allowance | One charge for an identical action. Global remaining balance cannot go negative. A replay with changed input must not reuse the old request ID. |
| Provider fails, diagram action is invalid or learner changes scenes mid-answer | No silent retry, corrupt graph or late audio from the old lesson. Explain the failure and keep the current state usable. |
| Learner moves an element or changes language, then reloads | The same logical connections, score and checkpoint return. Unknown content revisions offer a safe restart. |
| Fresh deployment or rollback | Validate catalogue references and offline tests first. Check that no secret appears in client assets or logs. Switch paid calls off and restore the last working build without breaking published lessons. |

Track only the operational events needed to verify these outcomes. Separate a guided demonstration from a live generation in analytics. Do not record question text, transcripts or raw audio in telemetry.

## Decisions to review

| Accepted baseline | Follow-up verification |
| --- | --- |
| System design first, basic maths later. Reuse a compact scene for teaching and testing. | Approve the template and action vocabulary before requesting structured output. |
| Next.js, TypeScript, React Flow, Zod and JSON lessons. Public practice keys live in Git. | Test the first Netlify preview and see [technology choices](TECH_CHOICES.md) for fallback criteria. |
| Open signup through Supabase Google OAuth and Postgres before public paid features. Guests use published content only. | Verify external signup and atomic quotas. Set limits from the live balance. |
| Hindi and English first, then more Indian languages with capability-aware Auto input. | Choose a voice after listening tests and decide which reviewed clips to pre-generate. |
| Separate development through personal forks. | Assign A and B, agree on the merge owner and review the public build together. |

**Next milestone.** S0 landed in [PR #1](https://github.com/Root-Access-Devs/jigyasa/pull/1) and research evidence landed in [PR #2](https://github.com/Root-Access-Devs/jigyasa/pull/2). Ownership is locked under the **Option A Full Vertical Split** in [HANDOFF.md](HANDOFF.md). Land `S0.5` shared TypeScript contracts and mock fixtures next, then start `#3`/`#8` (Krisha) and `#4`/`#10` (Antriksh) in parallel. Follow the [dependency map](DELIVERY.md#dependency-map) and [research follow-up](DELIVERY.md#research-follow-up). The [multi-subject experiments](VISUAL_LEARNING.md) inform the generic `ActivityRegistry` boundary without expanding the system design hackathon release scope.
