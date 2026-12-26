# Affordability and course costs

[Delivery TODOs](DELIVERY.md#research-follow-up) · [Usage evidence](evidence/usage.csv) · [Spend policy](SPEC.md#spending-and-reuse) · [Prompt tests](PROMPT_TESTS.md)

**Product question.** Can Jigyasa show learners how much material they can study on a small daily budget? Test the hypotheses of ₹1–2 per course and ₹10 per study day. Neither is an approved price, quota or public claim. Keep the current guest path free of paid API dispatches.

## What to show when we have evidence

| Surface | Learner question | Proposed display and source |
| --- | --- | --- |
| Homepage and catalogue | What can I study today? | A reviewed example with lessons, minutes, language and what's included. Keep the primary lesson action visible. Show a verified learner price only after pricing is agreed. |
| Course detail and creation preview | How much does it take to create or reuse this course? | Separate fresh text generation, reviewed reuse, included quizzes and optional voice. State whether the figure is our provider cost or a learner charge. |
| Language picker | What changes if I switch languages? | Label published translations as already available. For new work, separate translation from optional narration. Explain any charge before a confirmed request. Switching locale alone never spends. |
| Usage page | How far does my daily allowance go? | Show included activities, spent and remaining allowance, reset time and the free fallback. Use the server ledger. A study example is not a promise of unlimited minutes. |

If the rate card is stale, cost reconciliation is incomplete or the sample is too small, suppress the number. Show useful facts such as “Practice this lesson without signing in” when that path is verified. Avoid showing internal costs in the checkout position. Keep learner price separate from platform expense and any temporary credits.

## What the final experiment cost

On 26 December 2026 we sent three synthetic requests for short English drafts. Each was a title plus three steps, each containing an instruction, a prediction and feedback. The topics and sequence were given. We then asked the same chat model to translate each draft to Hindi. The final request translated only the ten English strings of the fractions draft, joined by line breaks, through the dedicated translation endpoint.

| Topic | English source characters | English draft | Hindi via chat | Observed issue |
| --- | ---: | ---: | ---: | --- |
| Fractions | 285 | ₹0.007410 | ₹0.007355 | Instructions give away all three answers. The requested Hindi draft stayed in English. |
| Load balancing | 390 | ₹0.004531 | ₹0.006008 | All ten Hindi fields included Devanagari. Mixed terminology and leading yes/no questions need review. |
| Motion | 407 | ₹0.004511 | ₹0.006228 | The Hindi response retained the English title and changed one speed unit from `m/s` to `m/u`. |
| **Total for three drafts** | **1,082** | **₹0.016452** | **₹0.019591** | No completed publishable course was measured. |

The dedicated [Sarvam Translate v1](https://docs.sarvam.ai/api-reference/text/translate-text) request returned Hindi for the 285-character fractions input. At ₹2 per 1,000 source characters the estimate is **₹0.57**. Its instructions were awkward and preserved the source answer leak. One sample cannot rank translation engines. The chat cost for the same case paid for an unusable English response.

These are marginal API estimates. Costs exclude design, review, rework beyond the recorded attempts, courses with longer explanations, generated exercises, artwork, hosting, bandwidth, account services and taxes. The test involved no live narration. Never multiply a tiny draft by an assumed course length and call that a measured course cost.

## Quality before price

- [ ] Check that the draft has a valid course structure, approved activities, answer keys consistent with the simulator, useful explanations and no answer before commitment. “Shade 2 of 4. How many are shaded?” fails even when the arithmetic is correct.
- [ ] Translate only learner-facing strings. Keep IDs, formulas, units, numbers, server names, answer mappings and action data outside translation where possible. Substitute validated placeholders and verify each one when restoring. Reject dropped or mutated placeholders and accidental English-only replies.
- [ ] Review language and meaning with fluent readers. Script detection is a first filter. Preserve mixed-language technical terms where appropriate. Test rendered length and optional narration separately.
- [ ] Count failed attempts and editorial corrections. Divide the total cost for a cohort by the number of courses or translations that pass review. If none qualify, report the metric as unavailable. Keep cost per attempt separate.

## How to reproduce the estimates

The [Sarvam rate card](https://www.sarvam.ai/api-pricing) and [pricing documentation](https://docs.sarvam.ai/api/getting-started/pricing) listed introductory Sarvam 105B rates through the end of 2026. Recheck before release and whenever plans, models or rates change. The [request ledger](evidence/usage.csv) contains 103 synthetic calls, including 96 prompt tests. It contains no keys, learner content or recordings.

| Meter | Calculation in rupees |
| --- | --- |
| Chat | `((input − cached) × 10 + cached × 0.25 + output × 25) / 1,000,000` |
| Translation | `source characters × 2 / 1,000` for the tested dedicated text route |
| Bulbul v4 Flash | `new narration characters × 2 / 1,000` |
| Saaras | `audio seconds × 0.49 / 60` |

All 103 calls together used 21,034 input tokens including 14,208 cached, 3,118 output tokens and 285 dedicated translation characters. Estimated cost was **₹0.719762** including the failed-quality drafts, or ₹0.858290 with all input uncached. No dashboard total was available. The [first visual study](VISUAL_LEARNING.md) and [S0 diagnostic](VERIFICATION.md) have separate ledgers.

**Illustrative day, for planning only.** Take the [spec example](SPEC.md#what-one-lesson-could-cost) of 8,000 uncached input tokens, 2,000 output tokens, 60 seconds of transcription and 1,200 new narration characters. That is ₹0.13 + ₹0.49 + ₹2.40 = ₹3.02 of provider cost. Three such sessions would total ₹9.06 before other expenses. This scenario exceeds the proposed ₹5 per-user daily provider cap and the proposed voice limits. Keep those limits unchanged pending a budget decision. Study time, learning outcomes and a retail price cannot be derived from these units alone.

**Prioritise reuse.** A thousand new narration characters cost ₹2 under this rate card. Published text, approved translated captions and audio replay can avoid new provider calls. Track delivery costs separately. Do not confuse a provider prompt-cache hit, which still incurs token charges, with replaying a published asset.

## Before publishing any number

1. **Define units.** Pin the course revision, lesson count, completion criterion, expected study minutes, languages, text size, exercise count and voice allowance. Define text-only and voice-assisted days. State whether a translation includes review, audio and quizzes.
2. **Record real runs.** `#12` should group attempts, failures, cache hits, reservations and actual usage by operation, version and rate snapshot. Keep raw inputs out of the ledger. Measure cold generation and repeat access independently. Check the dashboard against settled totals.
3. **Measure outcomes.** For each scenario report sample size, date range, median and p95 per accepted course, approved language version, completed lesson and learner-day. Separate one-time creation costs from recurring serving costs. Include hosting, support, moderation and payment costs in any pricing proposal.
4. **Review before display.** `#14` checks rates and caps (keeping the ₹5/user/day demo cap enforced). `#3`, `#11` and `#12` connect the approved aggregate to the relevant surfaces. `#13` checks comprehension and currency formatting on phone and desktop in Hindi and English. Confirm that a guest, replay, cancelled switch and failed sign-in do not dispatch paid work.
5. **Make claims reversible.** Keep a dated, versioned public summary behind a switch. Hide it when evidence expires or a rate changes. Use the free path and ordinary catalogue copy while rechecking.
