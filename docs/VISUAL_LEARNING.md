# Building lessons from the visual experiments

[Delivery checklist](DELIVERY.md#research-follow-up) · [Prompt comparison](PROMPT_TESTS.md) · [Course costs](AFFORDABILITY.md) · [Learning contracts](LEARNING.md)

**Decision for the next build.** Keep load balancing as the first complete guest journey. Make its player accept a registered activity before adding a second subject. Try one reviewed fractions activity to prove that a learner can change a picture, answer a question and switch language without a new model call. These experiments ran outside the app. They do not add these subjects or libraries to the release.

## What to keep in the implementation

1. **Use the active lesson first.** The course and step already know which activity is possible. Give the model the smallest relevant schema. For an open question, let a router propose one supported skill or ask for clarification. A prediction, a reset or a known control can run entirely locally.
2. **Extract the givens.** Prefer named input fields, units, bounded numbers and reviewed identifiers. Ask for a missing value rather than inventing one. The application owns the answer, feedback timing and rules revision. See the [follow-up prompt results](PROMPT_TESTS.md) for exceptions.
3. **Check meaning before drawing.** Verify source quantities, supported locale, unit conversions, allowed action, selected node and current revision. A parseable payload can still swap the legs of a triangle or name the wrong molecule. Preserve the current scene on rejection. A benchmark reference answer is unavailable for novel questions.
4. **Render the same state twice.** A strip and a number line can show the same fraction. A graph and a track can show the same journey. Use app-authored components and allowlisted props. Never execute model-supplied markup, paths, imports or tool calls. Keep the text equivalent usable without the visual.
5. **Grade by replay.** One deterministic transition drives the trace, score and accessible feedback. Keep prediction choices stable and hide worked answers until submission. Cache reviewed versions and locale-specific captions separately. Do not regenerate a diagram for a language change.
6. **Start small.** The S0 `src/learning/contract.ts`, `player.ts`, `simulation.ts` and `src/ui/Network.tsx` assume a specific two-backend scene. Keep its rules in a network activity. Add a discriminated activity type and fixtures rather than making the global node enum contain every subject. Keep dependency changes under the assigned editor.

Example of a proposed input after validation, with the lesson supplying the skill and version.

```json
{"skill":"motion","version":1,"input":{"speed":72,"speedUnit":"km/h","durationSeconds":30}}
```

Convert to 20 m/s and compute 600 m locally. If only the time is given, ask for speed. No code path should silently set it to zero.

## Renderer choices

These are measured prototype options. Approximate sizes are the individual distributed JavaScript files after gzip, excluding CSS, fonts, bundler effects and application code. Load a specialist library only for the relevant activity. Check licence terms before shipping.

| Activity | First implementation | What to check |
| --- | --- | --- |
| System design | Keep the S0 pure simulation (`#4`). Use React Flow for editing and the Draw palette (add Server B) when `#5` lands. | Health and last observed eligibility differ. Reversed edges fail with a specific hint. Check keyboard repair, first attempt and replay. |
| Fractions | CSS strips and an SVG number line | Preserve the original whole and shaded length. Splitting every third in two yields sixths. Reject nonintegral shaded counts for a whole-piece task. |
| Right triangles | SVG for fixed diagrams. [JSXGraph](https://jsxgraph.org/) 1.14.4, 255 KiB, for linked constructions. | Use positive perpendicular lengths, keep base and height distinct, scale axes equally and calculate the hypotenuse locally. Only fixed points were captured. |
| Reactions | [KaTeX with mhchem](https://katex.org/docs/libs) 0.19.2, 75 + 8 KiB. Pair the equation with an SVG atom count. | Lock chemical subscripts, balance each element and reduce coefficients. The prototype handles a few three-species exercises only. |
| Molecular bonds | [SmilesDrawer](https://github.com/reymond-group/smilesDrawer) 2.4.2, 58 KiB. [OpenChemLib](https://github.com/cheminfo/openchemlib-js) 9.26.0, 334 KiB, for identity checks. | Prefer a reviewed compound ID mapped to SMILES. Disable compact drawing when it hides bonds. A valid structure may be the wrong isomer. Test the acetic acid case. |
| Motion | SVG track with optional decorative emoji, plus [Chart.js](https://www.chartjs.org/docs/latest/) 4.6.4, 75 KiB, for graphs | Keep time, units and endpoint readable when emoji fail. Convert km/h once. Distinguish constant speed from acceleration. |
| Biology | Reviewed SVG cell map and close-up selected by ID | Restrict labels to the mapped animal-cell structures, make the schematic scale clear and provide text descriptions. No arbitrary anatomy generation. |
| Compound growth | HTML balance bars and Chart.js interest curves | Separate total balance from interest. State rate, period, compounding frequency, fees and assumptions. Reject requests for investment advice. |
| Taxation | Versioned marginal bands in SVG plus HTML contributions | Only hypothetical ordinary taxable income under India’s AY 2026-27 new regime was tested. Excludes rebates, relief, surcharge and cess. Never treat a classroom sum as tax due or personalised filing advice. |

Subject references include the [IES fractions guide](https://ies.ed.gov/ncee/wwc/docs/practiceguide/fractions_pg_093010.pdf), [OpenStax balancing equations](https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations), [NHGRI glossary](https://www.genome.gov/genetics-glossary/Organelle), [Investor.gov compound interest](https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator) and [Income Tax Department FAQ 3](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/itr-2/itr-2-faqs). Recheck dated rules and examples before publication.

## First study on 26 December 2026

[Per-request metrics](evidence/visual-requests.csv) · [Follow-up on fresh individual prompts](PROMPT_TESTS.md)

The [S0 verification](VERIFICATION.md) covers the original network and speech smoke test separately. This visual study made 180 synthetic requests to Sarvam 105B and captured two local views per supported prompt. No learner outcomes or classroom effectiveness were measured.

| Skill, four cases each | Known skill, full answer | Shared menu, full answer | Native tools, full answer | Router only | Named inputs plus rules |
| --- | ---: | ---: | ---: | ---: | ---: |
| Reactions | 1 | 1 | 0 | 4 | 4 |
| Molecular bonds | 4 | 4 | 3 | 4 | 3 |
| Right triangles | 4 | 4 | 0 | 4 | 4 |
| Fractions | 3 | 0 | 0 | 3 | 2 |
| Motion | 1 | 3 | 0 | 4 | 4 |
| Cell structures | 4 | 4 | 4 | 4 | 4 |
| Compound growth | 2 | 1 | 0 | 3 | 4 |
| Tax bands | 0 | 0 | 0 | 4 | 4 |
| **Matched** | **19/32** | **17/32** | **7/32** | **30/32** | **29/32** |

- Full-answer contracts required every value, in order, with no extra fields or truncation. Some tool failures were useful inputs without the computed answer. The menu and tools each selected the correct skill 30/32 times. A route alone cannot establish correctness.
- Six additional cases required abstention. Menu, tools and router passed 2/6, 3/6 and 4/6 respectively. The tools guessed three identical sides from one known length. The menu guessed zero speed from time alone.
- The 29/32 result came from four pre-routed batches of eight after observing earlier failures. It changed schema, task and batching together. Only one batch passed all eight. The extractor misread two fractions and returned methyl acetate for acetic acid. The gallery used a verified alternate answer for those three images. That fallback needs a known reference.
- Two demonstrations on the same 16 prompts moved 9/16 to 12/16. Four cases improved and one growth answer regressed. Input rose from 2,239 to 2,847 tokens. A prompt change needs paired checks.
- Eight direct SVG attempts all hit 1,500 output tokens with empty content. They used 12,000 output tokens versus 150 for known-skill JSON on the same prompts. The latter passed 5/8. This is specific to the tested prompt and limit. None of the 64 screenshots came from raw generated SVG.
- The earlier six-call STEM probe passed 4/6 complete references. Both equation strings failed strict comparison. Water coefficients matched and ammonia had two incorrect coefficients. All 30 offline comparator checks passed.
- Total usage was 81,529 input tokens, 70,848 reported cached and 16,384 output. Estimated provider spend was ₹0.5341 versus ₹1.2249 without caching. The six pilot calls lacked cache details and were priced as uncached. These totals describe a benchmark, not a course. See [pricing assumptions](AFFORDABILITY.md).

## Three examples to inspect while building

| Activity | View 1 | View 2 |
| --- | --- | --- |
| Fractions, same 2/3 on both views | ![Two-thirds and four-sixths on strips](evidence/fraction2-0.png) | ![Equivalent number line positions](evidence/fraction2-1.png) |
| Iron oxide, four iron and six oxygen atoms per side | ![Balanced iron oxide reaction](evidence/balance3-0.png) | ![Conserved atom counts](evidence/balance3-1.png) |
| Acetic acid, same validated structure | ![SmilesDrawer structural diagram](evidence/molecule3-0.png) | ![OpenChemLib structural diagram](evidence/molecule3-1.png) |

The fractions and acetic acid images use verified alternate answers after extraction failed. The iron oxide images use named formula inputs and local balancing. These are worked answers. Hide the outcome during prediction.

## A school pilot to test later

Start with one concrete choice, ribbon or chocolate. Keep the length fixed. Ask “अगर हर हिस्से को दो बराबर टुकड़ों में बाँटें, तो रंगा हुआ भाग बढ़ेगा, घटेगा या उतना ही रहेगा?” Pause for a prediction. Let the learner split each half, compare the unchanged edge on a number line and explain why 1/2 equals 2/4. A useful hint is “टुकड़े ज़्यादा हैं। क्या रंगा हुआ हिस्सा भी लंबा हुआ?”

Then ask for 2/3 in sixths without a hint. Later ask for 3/6 on a blank number line and compare halves of different wholes. Let partners alternate predicting and operating the controls. Offer large tap targets, keyboard alternatives, short bilingual captions, optional listening and an untimed retry. Consider counters for younger learners, motion for the next level and atom counts once learners understand symbols.

After adult review, permission, learner assent and safeguarding review, try a supervised usability check with five participants. Aim for four independent transfers with an explanation. Record first try, hints and eventual success separately using anonymous counts only. Keep child accounts, voice uploads, free chat and behavioural tracking out of that pilot. Use the exercise to identify usability issues. A learning-effect claim would require separate evidence.
