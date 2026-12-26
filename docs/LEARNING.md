# Learning state, generated interactions and evaluation

[Product spec](SPEC.md) · [Build workflow](DELIVERY.md) · [Technology choices](TECH_CHOICES.md)

This is a design contract for the first system design lesson. The labels describe behaviour. They do not select a framework, require a state-machine library or represent measured provider performance.

## One source of truth for the next step

Separate the published content, the learner’s progress and short-lived media activity. “Audio is playing” and “awaiting a prediction” can be true at the same time. A single status field would lose information.

| Record | States and transitions | Authoritative owner |
| --- | --- | --- |
| Course revision | Draft → reviewed → published → retired. Review failure returns to draft. Editing a published course creates a new revision. | Content publisher. Private generated courses remain private until separately reviewed. |
| Section preparation | Outline only → generating → ready or failed. A retry starts a new job after checking the previous result. | Content service. One active job per owner, section, revision and language. |
| Learner enrolment | New → active ↔ paused → completed. Explicit practice after completion preserves the original result. | Device for a guest, account progress store when synced. |
| Lesson step | Present → await action → evaluate → feedback → advance or retry. A reading-only step can advance directly. | Shared lesson rules applied to a specific content revision. |
| Attempt | Draft → submitted → graded. Submitted answers are immutable. A retry has a fresh ID, linked to the prior attempt. | Local practice engine or server assessor, according to exercise type. |
| Voice turn | Idle → listening → transcribing → confirm text → waiting for reply → ready → speaking → idle. Cancel or recover from any active state. | Browser controls with a turn ID. A cancelled or stale reply cannot play or mutate the graph. |

### Checkpoint and recovery

Save the pinned course and lesson revisions, active step, selected language, stable scene snapshot, monotonically increasing scene revision (incremented on `Reset` as well, never reset to `0`, so stale in-flight replies cannot mutate a reset scene), pending question and option order, draft selection, attempt IDs, first result, hints used and a monotonically increasing checkpoint version. Keep unsent free text on the device for the current session. Never persist an active microphone, a pending playback instruction or a payment authorisation in the checkpoint.

- **Advance.** Compute available actions from the step and last accepted result. A correct attempt advances to transfer practice. A first error offers a targeted hint and retry. A second error offers a guided replay, then a new variant. After a successful unassisted transfer, mark the objective complete and unlock the next eligible lesson.
- **Reload.** Restore the checkpoint, including any unsubmitted selection. If a submission is pending, look up the attempt ID before doing anything else. Never resubmit, start audio or spend automatically. A failed model call does not erase progress.
- **Conflicts.** Reject stale version updates. Reload the newer checkpoint and preserve an unsent draft for review. If content changed, resume the pinned revision if available, otherwise offer migration or a fresh attempt. Never silently reset a score.
- **Ownership.** Validate the signed-in owner for private attempts. During guest import, offer to keep the account checkpoint or make a separate practice run. Save progress after meaningful actions, not every animation frame or pointer movement.

### One example across both engineers’ modules

| Learner action | Stored result | Visible next step | New model calls |
| --- | --- | --- | ---: |
| Open a reviewed two-backend lesson | A and B healthy, cursor A | Send a request | 0 |
| Tap the prepared A-down scenario | A offline, still last known healthy, prediction pending | Pick the route after the next check | 0 |
| Select B and refresh | Same pending question, B selected | Submit prediction | 0 |
| Submit twice | One graded attempt, health check and trace computed once | Reveal B and explain why | 0 |
| Ask an original signed-in follow-up | New turn bound to current scene revision | Clarification or a validated suggested action | At most 1 chat call for this turn on a miss |
| Solve the reversed case | Objective complete, first result preserved | Next unlocked lesson or practice again | 0 |

## Generative UI beyond the canvas

A mentor response contains a short caption and at most two approved interaction blocks for the initial release. Use a strict [structured output schema](https://docs.sarvam.ai/api/token-factory/chat-completions), then check every reference and allowed transition. Resolve display, accessibility, layout, translations, scoring and state locally. Return a single useful block when that is enough.

| Registered block | Input the mentor may suggest | What the app decides |
| --- | --- | --- |
| Explanation | Short text and optional referenced node | Typography, focus, technical labels, listen and replay |
| Clarification | Missing field and permitted choices | Choice chips or editable goal form, required fields and default language |
| Prediction or MCQ | Approved scenario and question IDs, optional alternate wording | Options, order, answer check, submission lock and feedback timing |
| Canvas action | Allowed operation, target and bounded argument | Validity, visual change, event trace, allowed undo and replay |
| Draw challenge | Exercise ID, approved difficulty and mutation | Editable graph copy, accepted equivalents and rubric |
| Hint or next step | Misconception ID and suggested lesson reference | Whether a hint is allowed, prerequisites and available controls |

**Worked turn.** A signed-in learner says “Ab dono server down kar do.” A is already offline. The app sends the current scene summary and legal actions to the mentor. While mentor accuracy is below the 11/12 unseen holdout gate, diagram mutations stay on guided controls; once the gate passes, a valid reply renders a proposed-change card (B offline + the existing “no healthy backend” prediction) and waits for an explicit **Apply** click before mutating the canvas. The app then waits, checks the result and shows the prepared hint. No second LLM call is necessary to grade or advance. If the learner says “usko band karo” with nothing selected, ask which server. A prepared scenario can run locally without any chat request.

**Failure policy.** Reject unknown blocks, repeated IDs, unsupported types, stale targets, answers embedded in a prediction and actions outside the active step. Keep the last working screen and show the relevant guided alternative. Do not execute model-authored code or automatically regenerate indefinitely.

### MCQ integrity

Keep practice questions and their real answer keys together in versioned JSON. This is deliberate for formative learning. Assume anything shipped to a browser or committed to a public repository remains discoverable in Git history. Hide feedback in the UI until submission. Scores are for self-assessment. Always run a semantic replay validator (not a structural JSON parse alone) to confirm each `prediction.correct` matches the deterministic simulator result before publication.

For any scored assessment that must hide answers, keep the real keys outside public Git from the beginning. Deliver only question and option IDs plus display text. Grade once on the server against a pinned question revision, store the attempt and release feedback according to policy. Authentication alone cannot conceal a key already delivered. Use synthetic substitutes in tests.

For generated variations, start from the deterministic result and choose validated distractors. Replay the scenario to ensure exactly one answer is correct. Reject ambiguous items. A model may improve wording, but it never gets to decide whether a simulated request succeeded.

## Give the speech engine course context

Maintain a reviewed glossary per course revision. Each term has a canonical label, relevant lesson IDs, spelling variants, optional language-specific spoken forms and a pronunciation review state. Examples include load balancer, health check, round robin, VPS, DNS, Server A and Server B.

1. **Select terms.** Prioritise visible node names and the current objective, then course terms. Deduplicate and start with 5–10 relevant phrases. Never include private learner data. Do not send a complete infrastructure dictionary for every turn.
2. **Listen.** [Saaras v4 keyterm prompting](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/keyterms) accepts up to 50 distinct strings of at most 64 characters each under `keyterms`. Keep a multiword phrase as one entry. These bias recognition. They cannot guarantee a match. Browser controls record native `MediaRecorder` audio (`audio/webm` or `audio/mp4`, <=15 s, <=2 MB) which the server speech route validates alongside synthetic PCM WAV fixtures before dispatching to Saaras v4.
3. **Confirm meaning.** “VPS pe load balancer kaise lagayein?” should preserve both technical terms. Test “VPS” against “VPC”, and “A down” against “A down mat karo”. Show the editable transcript. If the target or negation is uncertain, clarify before acting. Never silently overwrite the original meaning using a fuzzy match.
4. **Speak.** [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert) accepts `dict_id` for a [pronunciation dictionary](https://docs.sarvam.ai/api-reference/pronunciation-dictionary/create). Use it only for terms listeners found unclear. Keep the caption canonical. Include the dictionary revision in the audio cache key, even when the ID is unchanged.

Compare matched recordings with and without the shortlist. Include a sentence containing none of the terms to detect invented words. Count correct entity and intent pairs, false insertions, manual corrections, delay and billed seconds. For synthesis, compare the same sentence with and without the dictionary. Both engineers should independently identify the target server and acronym on first listen.

## Accuracy before token savings

Start with the [visual study](VISUAL_LEARNING.md) and [individual prompt comparison](PROMPT_TESTS.md). Their scores cover different tasks. Preserve the [draft and translation failure cases](AFFORDABILITY.md#quality-before-price) in future content reviews.

Keep the [eight-call smoke test](SPEC.md#p0-provider-verification) separate from this optional experiment. The smoke test checks that integration works. It cannot establish accuracy. Each additional live run needs its own declared request and spend ceiling. Start offline with fixtures. Do not infer quality from the model’s parameter count.

| Pass | What stays fixed | What changes and what to record |
| --- | --- | --- |
| Baseline | Model ID, task, scene, legal-action schema, language, decoding settings and output ceiling | No demonstrations. Record billed input/output, validity, exact action and target, factual correctness, leaks, delay and any retry. |
| Two examples | Same cases and settings | Add one positive and one clarification example relevant to the failed task. Compare paired outcomes and added input cost. |
| Third example | Same comparison conditions | Only if a distinct error class persists, add a counterexample such as a negated command. Keep it only if it helps unseen cases. |
| Holdout | Prompt frozen before review | Compare the baseline with the best candidate on unseen paraphrases. Report successes over total, error types and cost per correct response. |

**Small proposed evaluation.** Prepare 12 development cases and 12 untouched holdout cases, balanced across English, Hindi and Hinglish. Cover a valid edit, an ambiguous or negated action, an MCQ or prediction and a conceptual explanation in each language. Give every case an expected action or rubric. Keep examples outside both sets. At most 36 development calls plus 24 holdout calls if all variants are needed, separately budgeted. Stop early if the simpler prompt already meets the gate. Do not spend the full matrix by default.

**Decision rule.** First require zero accepted illegal edits, answer leaks, wrong server mutations or incorrect grades. A safe clarification still counts as a miss when the command was clear. Aim for at least 11 of 12 correct held-out responses. If candidates tie on correctness, prefer fewer billed tokens per correct result including failures, then lower latency. Report the denominator. A small set is a regression check, not a general reliability claim. If none pass, restrict the failing action to a guided control and collect new test cases before reopening it.

## Monitoring without collecting conversations

| Destination | Minimum information | Purpose and retention proposal |
| --- | --- | --- |
| Progress store | Owner, checkpoint version, step, attempts, outcome, hint count and completion | Resume learning and calculate first-try versus eventual success. Retain until progress is cleared or account deleted. |
| Server usage ledger | Internal account reference, operation ID, model or voice, metered units, reserved and settled cost, cache outcome, timestamps and status | Enforce caps and reconcile unknown charges. Keep detailed rows for 30 days, preserve unsettled items and aggregate older totals. |
| Host runtime logs | Random request ID, operation, duration, safe error category, prompt and schema versions | Diagnose broken calls. Keep briefly within host limits. Never rely on log availability for billing. |
| Optional product analytics | Explicit lesson start, first interaction, prediction submitted, hint requested, repair succeeded, lesson completed and signup interruption events | Measure drop-off and difficulty. Prefer aggregate counters first. Use random session IDs, bounded properties, no raw text, automatic click capture or replay. |

The server ledger is authoritative for spend. Optional analytics can be blocked or unavailable without breaking a lesson. The release dashboard should show remaining budget, cost per completed lesson, cache hit rate, first-attempt success, time to first useful interaction, transcript correction rate and invalid action rate. Show counts with rates. Separate guided and live sessions. Alert at the budget thresholds in the spec and immediately investigate any guest provider dispatch. Do not send prompts, credentials, microphone data, raw diagrams, answer text or personal identifiers to external analytics.
