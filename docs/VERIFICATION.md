# Verification log

[Scope and pass criteria](SPEC.md#p0-provider-verification) · [Issue dependencies](DELIVERY.md#dependency-map)

## Research index

| 26 December 2026 | What to consult before building |
| --- | --- |
| [Visual study](VISUAL_LEARNING.md) · 180 calls | Renderer choices, skill routing, school pilot, generation failures and paired diagrams |
| [Individual prompt comparison](PROMPT_TESTS.md) · 96 calls | Per-skill performance, unsafe guesses, language coverage and 48 reusable cases |
| [Course and translation experiments](AFFORDABILITY.md) · 7 calls | Draft quality, provider costs and evidence needed for learner-facing claims |

These experiments ran separately from the foundation checks below. Their [follow-up work](DELIVERY.md#research-follow-up) remains open.

For future runs, add a dated row and link the finding to the delivery item it changes. Keep the previous result. Record the revision, model, prompt and schema versions, sample and languages, control, success rule, rejected cases, latency, usage, rate date, estimated and reconciled costs, and what remains untested. Separate development examples, unseen evaluations, offline replays and learner studies. Use synthetic fixtures and aggregate measurements only. Record who needs to check the next decision.

## S0 guest lesson

26 December 2026 · merged in [PR #1](https://github.com/Root-Access-Devs/jigyasa/pull/1)

Tested on Windows with Node 26.15.1, npm 11.21.3, Next.js 16.5.3 and the `lb-health` revision 1 fixture. See the [setup commands](../README.md#local-development).

| Check | Result |
| --- | --- |
| Install and build | Ran `npm ci`, strict TypeScript, all 14 offline and browser tests, and a production build in a fresh copy without `.env`. The lesson prerendered as a static page. |
| Secret exclusion | Git ignored `.env`. No Sarvam key names, authentication header or provider host appeared in the production browser assets. |
| Offline provider | Six Node tests passed with injected responses, covering replay, keyterms, invalid media, malformed output, rate limiting and the request cap. |
| Lesson | Five Vitest checks passed for topology, grading, routing, stale actions and the prediction pause. |
| Chromium | Three Playwright checks passed. The 360 px and 1440 px guest journeys sent zero browser requests to Sarvam or app API routes. The keyboard check covered visible focus, reduced motion, a wrong answer and retry. |
| Visual review | Checked the initial and prediction views at both widths. Moved server captions clear of the trace. A long Hindi question and a Hindi balancer label were substituted for layout review only. The shipped lesson is in English. |

## Live synthetic run

The first disconnected preflight sent zero requests. Once DNS worked, the first outline request returned HTTP 200 in 1,485 ms but failed before token counts were recorded. The original response was discarded, so the precise cause is unknown. The diagnostic now explicitly requests JSON with the expected fields and reports token counts before validating content.

The approved second run used the S0 two-backend fixture. All eight requests returned HTTP 200. Times measure dispatch through response headers and exclude body decoding.

| Operation | Model | ms | Observed |
| --- | --- | ---: | --- |
| Outline | sarvam-105b | 449 | 94 input and 38 output tokens. Three objectives within ten minutes. |
| Lesson | sarvam-105b | 257 | 126 input and 64 output tokens. Two-backend template, A targeted and a nonempty question. |
| Hindi synthesis | bulbul:v4-flash | 433 | 50 characters, 3.60 s PCM WAV |
| English synthesis | bulbul:v4-flash | 491 | 69 characters, 4.32 s PCM WAV |
| Hindi transcription | saaras:v4 | 370 | Explicit hi-IN with keyterms matched Server A. |
| English transcription | saaras:v4 | 305 | Auto with keyterms matched Server A. |
| Proposed action | sarvam-105b | 135 | 108 input and 14 output tokens. Take A offline and pause. |
| Explanation | sarvam-105b | 156 | 74 input and 22 output tokens. Selected B and gave a health-related reason. |

Both clips used `simran_en_customer`. Two in-memory replays added zero calls. The successful run used 402 input tokens, 138 output tokens, 119 synthesis characters and 7.92 seconds of transcription. At [pay-as-you-go rates](https://www.sarvam.ai/api-pricing) that works out to about ₹0.31 before rounding or taxes. The two connected runs reserved ₹3.00 in total across nine requests. The first request's usage and actual dashboard charges remain unverified.

**Still open.** Check the wording and answer leakage with reviewed fixtures. Test real Hindi and Hinglish speech with consent, editable transcripts, pronunciation, playback and stop controls. A synthetic round trip cannot establish human speech accuracy. Live calls remain outside the guest app.

## Opt-in Sarvam diagnostic

Use a connected terminal in the repository root. Keep one server key in the ignored .env file under SARVAM_KEY. SARVAM_API_KEY is also accepted. The diagnostic uses native Node features and needs no package installation.

```powershell
node --env-file=.env scripts/sarvam-smoke.ts --live
```

Run once per approved check. The diagnostic refuses redirects, makes no retries and logs only metrics and error categories. DNS, network and HTTP errors stop the run. Invalid outline or lesson content fails the check while allowing independent speech probes to continue. Review usage before authorising another run. Keep this developer diagnostic separate from the production ledger and public API.

| Stage | Requests | Verification |
| --- | ---: | --- |
| Outline and lesson | 2 | Constrained three-objective plan and a two-backend health-check question |
| Synthesis | 2 | Short Hindi and English PCM WAVs, each replayed from memory |
| Recognition | 2 | Same synthetic clips transcribed with explicit Hindi and Auto, matching Server A |
| Action and explanation | 2 | Structured offline action, pause for prediction, then expected destination B |

The diagnostic reserves ₹0.20 per short chat call and ₹0.50 per speech operation, up to ₹2.80 for this sequence. It enforces eight dispatches and a ₹5 estimated ceiling per run. These are conservative planning estimates based on the [published rates](https://www.sarvam.ai/api-pricing), not an account-wide provider spending limit. Compare actual usage to the dashboard. The automatic checks cannot verify natural speech, human listening quality or the correctness of every generated sentence. Follow with the separately approved Hindi and Hinglish recordings and listening review from the spec.

## Integration notes

- [Chat v2](https://docs.sarvam.ai/api/token-factory/chat-completions) uses structured output. Check the returned content against expected domain behaviour. Limit output tokens explicitly and account for reasoning. The diagnostic requests reasoning off for short responses.
- [Saaras v4](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/keyterms) accepts a JSON-encoded list in a single multipart keyterms field. Keep multiword terms intact. Check entity detection separately from the transcript being nonempty.
- [Bulbul v4 Flash](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api) needs a compatible speaker and explicit language code. The diagnostic validates a short WAV in memory. No audio is persisted.
- Record the next result here with the date, tested revision, last successful stage, status codes, request count, usage and reviewed exceptions. Do not paste the environment file or raw learner content.
