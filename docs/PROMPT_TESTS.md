# Prompt comparison for lesson inputs

26 December 2026 · [Visual study](VISUAL_LEARNING.md) · [Paired scores](evidence/pairs.csv) · [Usage by request](evidence/usage.csv) · [Course and translation checks](AFFORDABILITY.md)

**Keep named input fields, short domain rules and local validation.** A rule and two examples raised exact matches from 30/48 to 39/48. Ten results improved and one regressed. Four guesses still proposed using unsupported or incomplete inputs. Do not let the model directly change the lesson.

## What we tested

Each of 48 fresh synthetic prompts ran individually through both variants. The activity was supplied. Both variants used the same strict JSON schema for that activity, Sarvam 105B on [chat v2](https://docs.sarvam.ai/api/token-factory/chat-completions), temperature 0, reasoning off and a 135-token output limit. Order alternated across cases. The 96 calls used no retries. Seven separate course and translation calls brought the total to 103, within the ₹5 estimated ceiling. The offline scorer passed 192 checks before dispatch.

The [earlier 29/32](VISUAL_LEARNING.md#first-study-on-26-december-2026) was an exploratory batch result with supported examples. This time 18/48 required clarification, twelve cases involved server actions, and each call handled one task. Compare the two columns below on the same cases. Neither score predicts classroom outcomes.

| Criterion | Short prompt | Rules and examples |
| --- | ---: | ---: |
| Exact matches | 30/48 (62.5%) | 39/48 (81.25%) |
| Valid request, all input fields correct | 21/30 | 26/30 |
| Clarification with no leftover values | 9/18 | 13/18 |
| Used inputs when clarification was required | 8/18 | 4/18 |
| Asked but retained a value | 1/18 | 1/18 |
| Input tokens, including cached | 7,516 | 11,490 |
| Reported cached input | 5,184 | 8,192 |
| Output tokens | 1,168 | 995 |
| Estimated provider cost | ₹0.053816 | ₹0.059903 |
| Estimated cost per exact match | ₹0.00179 | ₹0.00154 |
| Median / p95 latency, including body | 247 / 650 ms | 251 / 357 ms |

The stronger prompt cost about 11% more overall and about 14% less per exact match. Without input caching, the estimates are ₹0.10436 and ₹0.13978. Keep the common instruction prefix stable and put the variable question last. The sample is too small to conclude that the longer prompt improves tail latency.

## Where the extra context helped

| Activity | Short | Guided | What to implement |
| --- | ---: | ---: | --- |
| Equivalent fractions | 2/5 | 4/5 | Distinguish splitting each piece from specifying total parts. Enforce the supported partition rule. |
| Chemical formulas | 3/4 | 3/4 | Reject missing or unknown species. A placeholder X is not an approved element. |
| Molecule lookup | 3/5 | 4/5 | Use a reviewed alias table. Both variants missed ethanoic acid as a name for acetic acid. |
| Right triangles | 4/4 | 4/4 | The short variant sufficed here. Require both labelled perpendicular inputs. |
| Motion | 4/5 | 4/5 | The guided response stopped guessing elapsed time but kept speed in a clarification. Discard all arguments when asking. |
| Cell diagrams | 2/4 | 3/4 | An unspecified “that part” still triggered a membrane guess. Require an explicit selection or a recognised function. |
| Compound growth | 4/4 | 4/4 | Keep the short variant as a candidate. Do not extrapolate to other compounding periods. |
| Tax band inputs | 0/5 | 4/5 | Three gains came from year formatting alone. Require explicit context and never substitute salary for taxable income. |
| Server actions | 8/12 | 9/12 | Only 3/6 supported actions passed with guidance. All six clarification cases passed. Continue using authored actions. |

English improved from 10/17 to 13/17, Hindi from 10/16 to 12/16 and Hinglish from 10/15 to 14/15. These are different tasks, so do not compare languages as though the items were translations. No speech was tested here.

Three baseline tax extractions supplied the right amounts and prefixed the year with `AY `. Normalising just that prefix would change the baseline to 33/48. Explicitly specifying `YYYY-YY` matters for interoperability. No result in this exercise measures whether the model can calculate tax correctly.

## Reusing the evidence

The [synthetic regression fixtures](evidence/synthetic-cases.json) contain the nine skill definitions, examples, 48 authored questions, expected outputs and both sets of model proposals. They contain no learner conversations. Join `id` to `case` in the [score sheet](evidence/pairs.csv). The [usage file](evidence/usage.csv) uses `base-` and `guided-` prefixes for paired calls. Its `cost` and `uncached` columns are estimated rupees. The latter treats all input as uncached.

Replay the fixtures offline before changing an adapter. Test the actual domain guard against incorrect proposals as well as correct ones. In particular, never pass a `clarify` payload into the mutation reducer. These prompts are now seen cases. Reserve different inputs for the next comparison.

## Prompt recipe to reuse

Both variants asked for the given inputs only. The guided variant added one domain rule block, one valid demonstration and one clarification demonstration before the schema. The experiment changed rules and examples together. Their individual effects remain unknown.

Example for a fraction step, with the actual schema supplied independently. The server owns which lesson, language and revision the step belongs to.

```text
Extract only inputs for this activity. Equivalent fraction for the same
whole in equal parts. Do not solve or give answers. For missing, ambiguous,
negated, impossible, or unsupported requests return action clarify with all
other fields empty strings, zero or false according to type. Otherwise use
action use.
Preserve the original numerator and denominator. When EACH old piece
splits into k pieces multiply the old denominator by k. Target must be an
integer multiple of the original denominator. No rounding.
One third into ninths
{"action":"use","numerator":1,"denominator":3,"targetParts":9}
Three pieces are coloured but total unknown.
{"action":"clarify","numerator":0,"denominator":0,"targetParts":0}
```

The empty values are test transport conventions only. Convert clarification to a domain result with no executable arguments. Keep scene changes conditional on the current step, revision, target and permitted actions. Avoid injecting the expected solution, rendered markup or a list of unrelated tools into the question.

## Failure cases to keep

- **Do not guess.** One third cannot be represented by shading a whole number of quarters. Reject it before drawing. Verify both original and target partitions. Another failed case supplied only a salary and asked for tax advice. The model invented the assessment year.
- **Check positive and negated commands separately.** The guided prompt lost a previously correct Hindi shutdown request for A. Both variants struggled with instructions that mention two servers but only change one. Next test a reviewed A/ए and B/बी vocabulary, instructions that distinguish “leave B alone” from “do not turn A off”, and an explicit confirmation if the target remains unclear.
- **Prevent leakage through the input itself.** An exact schema blocked additional answer fields here. The [drafting test](AFFORDABILITY.md#quality-before-price) still leaked a correct answer in an ordinary instruction. Check all learner-visible content before the prediction.

After inspecting failures we replayed the guided outputs through a partition check, an approved reaction list, a small cell-vocabulary filter, explicit tax-context checks and an argument-free clarification path. They produced 44/48 correct decisions on these same examples, with no incorrect use left and four unnecessary clarifications. This is an in-sample repair exercise. The filters include case-specific vocabulary. Do not publish 44/48 as a new accuracy result.

**Next gate for `#6` (In-Lesson Mentor).** Freeze the rules before a new holdout. Repeat supported, ambiguous, missing-value, negated, stale and mixed-language requests. Require zero accepted wrong mutations, unsafe guesses or early answers, and use the [learning evaluation target](LEARNING.md#accuracy-before-token-savings). The 9/12 server result falls short of 11/12. Preserve the guided fallback; once 11/12 passes, require an explicit **Apply** click on mentor-proposed diagram changes. Do not infer deployment readiness from the cross-subject average.
