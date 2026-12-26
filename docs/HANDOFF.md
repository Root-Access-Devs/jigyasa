# Engineer & AI Agent Handoff (`#3`–`#14`)

[Spec](SPEC.md) · [Delivery plan](DELIVERY.md) · [Learning contracts](LEARNING.md) · [Visual choices](VISUAL_LEARNING.md) · [Prompt tests](PROMPT_TESTS.md) · [Affordability](AFFORDABILITY.md) · [Agent rules](../AGENTS.md)

**Locked baseline · 26 December 2026 · Option A Full Vertical Split · Internal cutoff: 29 Dec 2026 20:00 IST**

Start here before claiming or coding any issue (`#3`–`#14`). This document is the shared contract reference for both engineers (**Krisha** and **Antriksh**) and their AI coding agents. It locks every architecture decision, route, API endpoint, file boundary, fixture contract, and verification check so both lanes ship in parallel without breaking accuracy or causing merge conflicts.

---

## 1. Locked Product & Architecture Decisions

| Area | Locked Decision | Issues Affected |
| --- | --- | --- |
| **Team topology** | **Option A — Full Vertical Split.** Each engineer owns complete vertical loops spanning AI, Visual/UI, Backend/State, and Content Prep. Never split an AI prompt from its validator, eval harness, or direct I/O consumer. | All (`#3`–`#14`) |
| **Shared foundation (`C0` / `S0.5`)** | Locks shared Zod 4 contracts (`src/learning/contracts/*`), bilingual engine message catalog (`messages.ts`), narrow `ContentRepository` (`repository.ts`), React prop contracts (`ui.ts`) + drop-in stub components (`src/fixtures/stubs.tsx`), semantic Tailwind v4 tokens (`globals.css`), `lucide-react` + `clsx` + `tailwind-merge` (`src/ui/cn.ts`), server-only `src/server/sarvam/transport.ts`, and `withPaidGate` + CLI-only `createDevEvalPolicy` (`src/server/policy/gateway.ts`). | All (`#3`–`#14`) |
| **Draw palette exercise** | **4-node model.** Learn & Test use 4 nodes (`client`, `lb`, `A`, `B`). Draw starts with `client`, `lb`, and `A` only; the learner drags (or taps/keyboard-adds) the missing backup `Server B` from a palette, connects `lb → B`, and replays either server failing. | `#4`, `#5`, `#7`, `#13` |
| **Visual design & styling** | **Tailwind v4** with shared semantic `@theme inline` tokens in `src/app/globals.css`, plus `lucide-react`, `clsx`, `tailwind-merge`, and `src/ui/cn.ts` installed once in `C0` (avoiding `package-lock.json` conflicts). Krisha evolves token values and optional shadcn/ui primitives in `#3`, reviewing one 360 px and one 1440 px view together so `#5`–`#13` inherit the theme automatically. | `#3`, `#5`, `#6`, `#7`, `#9`, `#10`, `#11`, `#12`, `#13` |
| **Language coverage** | **English navigation** with **English + Hindi lesson content** and **Hinglish questions** (preserving canonical English technical names like `Server A`, `Load balancer`, `health check`). Krisha owns English & Hindi learner-facing copy (`#7`); Antriksh owns schemas & semantic answer checks (`#4`); both review meaning together. | `#3`, `#4`, `#6`, `#7`, `#8`, `#9`, `#11`, `#13` |
| **Course Planner scope** | Keep `#3` lean (homepage, catalogue, reviewed course entry, affordability slot, `/lessons/[lessonId]` route) so `#5`, `#7`, and `#9` unblock quickly. `#9` owns the full **Personalised Course Planner** vertical: goal form, reviewed-course match first (links to `/lessons/lb-health`), editable 3–5 objective outline, and 1-section on-demand expansion rendered **inline** as a graded `concept-check` card (`correctOptionId` + `hints`, fixture-backed until `#12` enables live metered calls). | `#3`, `#9`, `#12`, `#13` |
| **Second subject (Fractions)** | **Optional post-demo stretch only.** System design (`lb-health`) is P0. `#5` builds the generic `ActivityRegistry` boundary so a future Fractions activity requires zero player changes, without building Fractions during `#4`/`#5`. | `#4`, `#5`, `#13` |
| **Live mentor diagram actions** | Keep diagram actions guided while `#6` is below the **11/12 unseen holdout gate** (and 0 unsafe mutations). Once passed, render a mentor-proposed change card and wait for an explicit **Apply** click before mutating the canvas. | `#6`, `#11`, `#13` |
| **Browser mic & TTS delivery** | `#11` records native `MediaRecorder` (`audio/webm` / `audio/mp4`, <=15 s). `#8` validates container magic bytes (`EBML` WebM, `ftyp` MP4, `RIFF/WAVE` WAV) + size caps (`<=512 KB` WebM/MP4, `<=2 MB` WAV) via `validateAudioPayload()`. `/api/speech/synthesize` returns `{ delivery: 'url' }` (static public clips) **or** `{ delivery: 'inline', audioBase64 }` (cached in browser memory) so `#8`/`#11` have zero blocker on `#10` Supabase Storage. | `#8`, `#11` |
| **Monotonic scene revision** | `Reset` must **increment** `scene.revision` (or carry a monotonic `resetEpoch`) rather than resetting to `0`, preventing delayed in-flight mentor turns from mutating a freshly reset scene. | `#4`, `#5`, `#6`, `#7` |
| **Affordability & ₹5/day cap** | Enforce the **₹5/user/day** and **25% global demo cap** in `#12`. Keep unverified rupee hypotheses (`₹1–2/course`, `₹10/day`) hidden behind a feature flag until verified; display a clear free-learning path when hidden. | `#3`, `#11`, `#12`, `#13`, `#14` |

---

## 2. Issue Ownership, File Boundaries & Dependency DAG

**Rule of zero merge conflicts:** Edit only files in your issue's **Owned Paths**. Treat all other directories as read-only. Need a contract tweak? Open a small additive PR to `src/learning/contracts/` first and keep existing fields readable until both callers migrate.

### Krisha (`krishajoshi14`) — 6 Issues

| Issue | Window | Title & Pillars | Blocked By | Owned Paths |
| --- | --- | --- | --- | --- |
| **#3** | W1 | **Homepage, Course Catalogue, `/lessons/[lessonId]` Route & Design System** *(Visual · Content · Routing)* | None *(after S0.5)* | `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/courses/`, `src/app/lessons/`, `src/ui/shell/`, `src/content/catalogue.json`, `package.json` *(W1 UI deps only)* |
| **#8** | W1–W2 | **Multilingual Speech AI (`saaras:v4` / `bulbul:v4-flash`), Audio Cache & Course Glossary** *(AI · Backend · Content)* | None *(after S0.5)* | `src/server/sarvam/speech.ts`, `src/server/speech/`, `src/app/api/speech/`, `src/content/glossary.json`, `tests/speech*.test.ts` |
| **#9** | W2 | **Personalised Course Planner Vertical — UI + `sarvam-105b` Outline/Expand API + Anti-Leak** *(AI · Visual · Backend · Content)* | `#3` | `src/ui/planner/`, `src/server/sarvam/planner.ts`, `src/app/api/courses/`, `tests/planner*.test.ts` |
| **#7** | W2 | **Lesson Player, Bilingual EN/HI Copy, Hints, Retries & Guest Checkpoints** *(Visual · Content · State)* | `#3`, `#5` *(builds early on S0.5 fixture)* | `src/ui/player/`, `src/learning/checkpoints.ts`, `src/content/lessons/`, `tests/player*.test.ts`, `tests/e2e/lesson.spec.ts` |
| **#11** | W3 | **Voice & Language Controls UI, Editable Transcripts & Workspace Integration** *(Visual · Integration)* | `#7`, `#8` | `src/ui/voice/`, `src/ui/workspace/`, `tests/e2e/voice*.spec.ts` |
| **#13** | W4 | **Learner Walkthrough, 360/1440 Accessibility Polish & Demo Rehearsal** *(Visual · QA · Content)* | `#6`, `#9`, `#11` | `tests/e2e/walkthrough*.spec.ts`, UI polish across `src/ui/`, `docs/VERIFICATION.md` *(walkthrough entry)* |

### Antriksh (`AntrikshNarang`) — 6 Issues

| Issue | Window | Title & Pillars | Blocked By | Owned Paths |
| --- | --- | --- | --- | --- |
| **#4** | W1 | **Deterministic 4-Node Simulation Engine, Draw Palette Rules, Repair Scoring & Semantic Validator** *(Backend/Engine · Content Fixtures)* | None *(after S0.5)* | `src/learning/simulation.ts`, `src/learning/grading.ts`, `src/learning/validator.ts`, `src/learning/player.ts`, `tests/contracts.test.ts`, `tests/simulation*.test.ts` |
| **#10** | W1–W2 | **Supabase Google OAuth, Postgres/RLS Ownership & Sign-In-at-Intent Flow** *(Backend/Infra · Visual Auth)* | None *(after S0.5)* | `src/server/auth/`, `src/app/auth/`, `src/app/api/auth/`, `src/ui/auth/`, `supabase/migrations/`, `tests/auth*.test.ts` |
| **#5** | W1–W2 | **Interactive React Flow Canvas, Visual Registry & Draw Palette Controls** *(Visual · Canvas Architecture)* | `#3` *(tokens)*, `#4` | `src/ui/canvas/`, `src/ui/Network.tsx`, `tests/e2e/canvas*.spec.ts` |
| **#6** | W2 | **In-Lesson Contextual Mentor (`sarvam-105b`), Action Guardrails & Apply Proposal Card** *(AI · Backend · Visual · Eval Content)* | `#4` | `src/server/sarvam/mentor.ts`, `src/app/api/mentor/`, `src/ui/mentor/`, `tests/mentor*.test.ts` |
| **#12** | W3 | **Atomic Paid Gateway (`withPaidGate`), Quotas, Deduplication, Cost Ledger & Usage UI** *(Backend/Infra · Visual Usage)* | `#6`, `#8`, `#9`, `#10` | `src/server/policy/`, `src/app/api/usage/`, `src/ui/usage/`, `tests/gateway*.test.ts` |
| **#14** | W4 | **Netlify Free Deployment, Monitoring, Spend Cutoff & Rollback Rehearsal** *(Backend/Infra · Ops)* | `#11`, `#12` | `netlify.toml`, deployment config, `docs/VERIFICATION.md` *(release entry)* |

### Four Accuracy-Critical Closed Loops (Never Split Across Engineers)

1. **Interactive Lab + Mentor (`#4` + `#5` + `#6` → Antriksh):** Graph connectivity, Draw palette rules, monotonic `sceneRevision`, action schema, negation handling, and the 11/12 unseen holdout gate stay in one loop.
2. **Voice & Multilingual Speech (`#8` + `#11` → Krisha):** Browser `MediaRecorder` (`webm/mp4`) → server codec check → Saaras v4 `keyterms` → editable transcript → Bulbul v4 TTS (`dict_id`) → zero-call replay cache stay in one loop.
3. **Course Planner (`#9` → Krisha):** Goal form → reviewed-course matcher → `sarvam-105b` 3–5 objective outline & 1-section expand → Zod 4 + anti-leak + unit-preservation validation stay in one loop.
4. **Auth & Paid Policy (`#10` + `#12` + `#14` → Antriksh):** Supabase Google OAuth/RLS → atomic Postgres ₹5/day + 25% global quota reservation → deduplication → kill switch & rollback stay in one loop.

---

## 3. Canonical URL Routes & API Surface

### App Routes (`src/app/`)

| Route | Owner | Purpose | Guest Access |
| --- | --- | --- | --- |
| `/` | `#3` | Responsive homepage: value prop, prominent **Try load balancing** CTA (1 click to `/lessons/lb-health`), reviewed course catalogue, affordability card (suppressed/free-path fallback until verified), and entry to the Course Planner. | Free · 0 paid calls |
| `/courses/[courseId]` | `#3` + `#9` | Course detail view (topic, level, available languages, objectives, ordered lessons) + Goal intake form & editable outline planner (`#9`). | Free browse & fixture planner · 0 paid calls |
| `/lessons/[lessonId]` | `#3` + `#7` + `#5` + `#6` + `#11` | Three-pane desktop / sheet-based mobile lesson workspace: Left course/step path (`Learn`, `Draw`, `Test`), Centre interactive canvas + event trace (`#5`), Right mentor captions/Apply card (`#6`) + voice/language controls (`#11`). | Free full `lb-health` Learn/Draw/Test · 0 paid calls |
| `/auth/callback` | `#10` | Supabase Google OAuth redirect handler; returns to validated same-origin `returnTo` path (e.g., `/lessons/lb-health`) preserving client draft & checkpoint. | Public OAuth handshake |

**Important E2E migration (`#3`):** In S0, [page.tsx](../src/app/page.tsx) rendered `<GuidedLesson />` at `/` and [lesson.spec.ts](../tests/e2e/lesson.spec.ts) navigated directly to `/`. When `#3` introduces the homepage at `/`, `#3` MUST update [lesson.spec.ts](../tests/e2e/lesson.spec.ts) to verify **both** (a) reaching `/lessons/lb-health` in one action from `/` AND (b) completing the guest lesson directly at `/lessons/lb-health` with zero `/api/*` or `api.sarvam.ai` calls.

### Narrow Server API Routes (`src/app/api/`)

Every metered route calls **one** server policy wrapper (`withPaidGate` in `src/server/policy/gateway.ts`) and **one** server-only Sarvam transport (`src/server/sarvam/transport.ts`). Never expose a raw provider proxy.

| Endpoint | Owner | Input Summary | Output / Fallback Summary |
| --- | --- | --- | --- |
| `POST /api/mentor/turn` | `#6` | `{ lessonId, lessonRevision, stepId, mode, locale, sceneSummary, sceneRevision, turnId, question, idempotencyKey }` | `{ ok: true, turnId, sceneRevision, caption, blocks: MentorBlock[<=2], suggestedAction?: ProposedAction, usage }` or `{ ok: false, code, fallback: 'guided' }` |
| `POST /api/courses/plan` | `#9` | `{ goal, experience, minutes, locale, idempotencyKey }` | `{ ok: true, matchedCourseId?: string, outline: PlannedObjective[3..5], totalMinutes, usage }` or `{ ok: false, code, fallbackCourseId: 'system-design-lb' }` |
| `POST /api/courses/expand` | `#9` | `{ courseId, objectiveId, locale, idempotencyKey }` | `{ ok: true, section: ExpandedLessonSection, usage }` (1 section only; never expands siblings; zero answer-leak) |
| `POST /api/speech/transcribe` | `#8` | `multipart/form-data`: `file` (`audio/webm` / `audio/mp4` / `audio/wav`, <=15 s, <=2 MB), `language` (`hi-IN` \| `en-IN` \| `unknown`), `lessonId`, `idempotencyKey` | `{ ok: true, transcript, detectedLanguage, uncertain, matchedTerms, durationSec }` |
| `POST /api/speech/synthesize` | `#8` | `{ text (<=300 chars), locale ('hi-IN' \| 'en-IN'), lessonId, scriptRevision, idempotencyKey }` | Audio WAV/MP3 stream or base64 + `{ cacheHit: boolean, scope: 'public' \| 'private', dictRevision }`; cache hit adds **0 provider calls** |
| `GET /api/usage/summary` | `#12` | Authenticated session cookie (guest returns `{ signedIn: false, guestFreePath: true }`) | `{ signedIn, dailyCapInr, spentInr, remainingInr, resetsAt, mode: 'normal' \| 'voice_paused' \| 'guided_only', affordability?: VerifiedAffordability }` |

---

## 4. Shared Seam Contracts (`S0.5`)

`S0.5` encodes these contracts in `src/learning/contracts/` and exports matching valid + invalid fixtures in `src/fixtures/`. Both engineers must code against these exact shapes:

### 4.1 Graph & Activity Boundary (`#4` ↔ `#5` ↔ `#7`)

- **Monotonic revision:** `scene.revision` starts at `0`, increments on every accepted state transition **and on `reset`** (i.e. `reset(prev)` produces a clean initial graph with `revision: prev.revision + 1`).
- **4-node canonical IDs:** `'client' | 'lb' | 'A' | 'B'`.
- **Graph nodes & directed edges:**
  - `GraphNode`: `{ id, kind: 'client' | 'balancer' | 'server', labelKey, present: boolean, position?: { x: number; y: number } }`
  - `GraphEdge`: `{ id: string, from: NodeId, to: NodeId, sourcePort: 'out', targetPort: 'in' }`
- **Typed `CanvasIntent` union** (clicks, keyboard controls, guided chips, and validated mentor **Apply** clicks emit the exact same union):
  - `{ type: 'sendRequest'; sceneRevision: number }`
  - `{ type: 'checkHealth'; sceneRevision: number }`
  - `{ type: 'setAvailability'; sceneRevision: number; target: 'A' | 'B'; online: boolean }`
  - `{ type: 'addNode'; sceneRevision: number; nodeId: 'B' }` *(Draw palette)*
  - `{ type: 'connectEdge'; sceneRevision: number; from: NodeId; to: NodeId }`
  - `{ type: 'removeEdge'; sceneRevision: number; from: NodeId; to: NodeId }`
  - `{ type: 'reverseEdge'; sceneRevision: number; from: NodeId; to: NodeId }`
  - `{ type: 'reset'; sceneRevision: number }`
- **Structured `ActionResult` & bilingual message catalog (`src/learning/contracts/messages.ts`):**
  - `{ ok: true; scene: GraphScene; trace: TraceEvent; repairScore?: RepairRubricResult }`
  - `{ ok: false; code: ActionRejectionCode; reasonKey: RejectionReasonKey; hintKey?: HintKey; scene: GraphScene }`
  - All `messageKey`, `reasonKey`, and `hintKey` values are strict enum unions formatted into English or Hindi via `formatEngineMessage(key, locale, params)`.
- **Controlled workspace props & drop-in stubs (`src/learning/contracts/ui.ts`, `src/fixtures/stubs.tsx`):**
  - `#7` Player owns logical lesson state (`scene`, `locale`, `activeStepId`, `draftChoice`, `attempts`, `checkpoint`) and mounts `#5` Canvas (`CanvasViewProps`), `#6` Mentor (`MentorPanelProps`), `#11` Voice (`VoiceControlsProps`), `#10` Sign-In (`SignInGateProps`), and `#12` Allowance (`AllowanceBannerProps`).
  - Parallel branches mount `MockCanvasStub`, `MockMentorStub`, `MockVoiceStub`, `MockSignInStub`, and `MockAllowanceStub` from `src/fixtures/stubs.tsx` until real components land.
- **Narrow content interface (`src/learning/contracts/repository.ts`):** UI and player read courses, lessons, and glossaries through `ContentRepository` (`fixtureContentRepository` in `C0`, JSON adapters in `#3`/`#7`/`#8`).
- **Draw rubric (`RepairRubricResult`):** 3 checks scored deterministically on a clean copy — (1) `client → lb` path present, (2) two distinct outbound links `lb → A` and `lb → B` to present servers, (3) clean replay succeeds when `A` fails alone **and** when `B` fails alone. Returns first unmet condition with a typed `HintKey`.
- **Subject-independent `ActivityDefinition<TScene, TIntent>`:** `{ id, version, titleKey, initialScene, applyIntent, gradeDraw, accessibleSummary }`. Registered once in `src/ui/canvas/registry.ts`; player (`#7`) never switches on lesson IDs.

### 4.2 Bilingual Lesson & Checkpoint Contract (`#3` ↔ `#4` ↔ `#7`)

- **Stable IDs across locales:** Every course, lesson, step, node, prediction option (`'A' | 'B' | 'none'`), and hint keeps identical IDs across `en` and `hi`. Only localized text maps `{ en: string; hi: string }` change.
- **Three canonical modes in `lb-health@1`** (matching the [90-second demo](SPEC.md#a-90-second-demonstration)):
  1. **Learn:** Client → LB → A & B online. Send 2 requests (A, then B) → take A offline (guided chip `"What if A fails?"` or signed-in voice) → pause before health check → predict next request after check → run check & send → reveal B + explanation.
  2. **Draw:** Starts with Client, LB, and A only (`B` in palette). Learner drags or keyboard-adds `Server B`, connects `lb → B` (trying a reversed `B → lb` shows a specific direction hint), replays failure, and can Reset.
  3. **Test:** B fails and link `lb → A` is missing. Learner repairs `lb → A`, runs health check, and predicts A. Records `firstAttempt` immutably before any retry.
- **Semantic validation (`validateLesson`):** Structural Zod 4 parse **plus** replay check asserting `prediction.correct` matches the deterministic simulator outcome and no instruction leaks the answer before commitment.
- **Guest checkpoint (`CheckpointV1`):** `{ schemaVersion: 1, courseId, courseRevision, lessonId, lessonRevision, locale, activeStepId, scene, draftChoice, attempts, firstResult, hintsUsed, checkpointVersion }`. Never stores active mic state, pending audio playback, or payment authorization. Unknown `lessonRevision` prompts a safe restart without crashing.

### 4.3 Voice ↔ Mentor 2-Callback Seam (`#11` ↔ `#6`)

- Voice controls (`#11`) emit `onSubmitQuestion({ text, locale, source: 'voice' | 'typed', turnId })` **only after** explicit learner confirmation of the editable transcript (never auto-sent on transcription end or after OAuth login).
- Mentor panel (`#6`) emits captions `{ text, locale, scriptRevision, scope }` to the playback controller (`#11`). Audio replay uses the exact cache key `{ text, model, voice, locale, dictRevision }` and adds **0 provider calls**.

### 4.4 Shared Sarvam Transport & `withPaidGate` Policy (`#6`, `#8`, `#9` ↔ `#12`)

- **One server-only transport (`src/server/sarvam/transport.ts`):** Owns `SARVAM_KEY` / `SARVAM_API_KEY`, `https://api.sarvam.ai/` base URL, `redirect: 'error'`, 30 s timeout, normalized errors, and token/character/duration usage extraction. No other file reads `SARVAM_KEY` or calls `api.sarvam.ai`.
- **One policy gate (`src/server/policy/gateway.ts`):** `withPaidGate({ operation, idempotencyKey, estimatedMaxInr, publicCacheLookup, privateCacheLookup, execute })`.
  - `publicCacheLookup` runs before auth (reviewed public assets only, `0` paid calls). `privateCacheLookup({ userId })` runs **only after** server-verified identity passes (strict owner isolation).
  - HTTP `/api/*` routes stay strictly `failClosedPolicy` (`AUTH_REQUIRED` / `PAID_DISABLED` with guided fallback) until `#12` activates Supabase Auth + atomic Postgres reservations (₹5/user/day + 25% global cap).
  - Opt-in CLI `--live` evaluation scripts (`#6`, `#8`, `#9`) run through the exact same `withPaidGate` using `createDevEvalPolicy({ maxCalls, maxInr })` (refuses to construct in `NODE_ENV === 'production'`).

---

## 5. Stack Gotchas & AI Agent Guardrails

Read these before writing code to avoid the most common agent pitfalls in this repo:

1. **Next.js 16 (`^16.1.0`) breaking changes:** Consult `node_modules/next/dist/docs/` before writing route handlers or dynamic segments. Dynamic `params`, `searchParams`, `cookies()`, and `headers()` are async in Next.js 16.
2. **Zod 4 (`^4.1.0`):** Use `z.strictObject(...)` (not `.strict()`) and Zod 4's **built-in `z.toJSONSchema(schema)`** for Sarvam `response_format.json_schema`—do **not** install `zod-to-json-schema`.
3. **React 19 + `@xyflow/react` 12:** Import `@xyflow/react/dist/style.css` inside the canvas boundary (`src/ui/canvas/`). Give every React Flow container an explicit height (`min-h-[320px]`) and provide keyboard/tap node+edge controls outside drag-only handlers.
4. **Tailwind v4 (`@import "tailwindcss";`):** Define shared visual tokens in `@theme` / CSS custom properties in `src/app/globals.css`. Avoid global unlayered element resets that break React Flow or dialog components.
5. **Playwright on Windows (port 3150):** [playwright.config.ts](../playwright.config.ts) runs `next dev --hostname 127.0.0.1 --port 3150`. If a stray Node process holds port 3150 on Windows, clear it before rerunning `npm run test:e2e`. Always install Chromium once via `npx playwright install chromium`.
6. **Zero paid calls in ordinary tests & previews:** `npm run test:smoke`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` MUST pass **without `.env`**. Never silently call live Sarvam APIs when a fixture is missing.
7. **Git & Fork Hygiene:** Branch from `upstream/main` using `<issue-number>-short-slug` (e.g., `feat/3-homepage-catalogue`). Push to your personal fork (`origin`) and open a PR against `Root-Access-Devs/jigyasa` `main` with `Closes #<number>`. Ask for human confirmation before local commits, pushes, or merges (per [AGENTS.md](../AGENTS.md#testing-and-delivery)).

---

## 6. Verification Commands & Baseline Visual Evidence

Run all applicable checks before requesting review:

```powershell
npm run test:smoke     # Offline provider fixtures (no install or key required)
npm run typecheck      # Strict TypeScript check
npm test               # Vitest unit & contract tests (0 paid calls)
npm run build          # Production Next.js build (must succeed without .env)
npm run test:e2e       # Playwright 360px + 1440px + keyboard + reduced-motion checks
```

### Reusable Research & Baseline Artifacts in Repo

- **48 paired prompt regression cases (EN/HI/Hinglish, 9 skills incl. 12 server actions):** [synthetic-cases.json](evidence/synthetic-cases.json) · [pairs.csv](evidence/pairs.csv) · [usage.csv](evidence/usage.csv)
- **Visual renderer benchmark ledger & diagrams:** [visual-requests.csv](evidence/visual-requests.csv) · [VISUAL_LEARNING.md](VISUAL_LEARNING.md#three-examples-to-inspect-while-building)
- **Baseline S0 visual screenshots (before `#3` redesign):**

| Desktop baseline (1440 px) | Mobile prediction baseline (360 px) |
| --- | --- |
| ![S0 desktop initial view](evidence/s0-start-1440.png) | ![S0 mobile prediction view](evidence/s0-predict-360.png) |

---

## 7. Quick Issue Checklists (At-a-Glance)

- **#3 (Krisha · M1):** `/` homepage + catalogue + `/courses/[courseId]` + `/lessons/[lessonId]` route + Tailwind v4 design tokens (review 1 phone + desktop design together) + affordability hidden/fallback state + updated `lesson.spec.ts` passing with 0 paid calls.
- **#4 (Antriksh · M4):** 4-node graph state + monotonic `sceneRevision` across Reset + Draw palette add-B & edge validation with specific rejection codes/hints + deterministic Draw & Test rubrics + semantic answer-key replay validator.
- **#5 (Antriksh · M2):** `@xyflow/react` canvas + subject-independent `ActivityRegistry` + 4 custom nodes + Draw palette (drag/tap/keyboard add Server B & connect) + reversal hint + event trace + reduced motion + 360/1440 E2E.
- **#6 (Antriksh · M5):** `sarvam-105b` `/api/mentor/turn` + 48-case offline replay + 12-case unseen EN/HI/Hinglish holdout (**11/12 gate, 0 unsafe mutations**) + Mentor panel with guided chips & explicit **Apply** confirmation card (gated until 11/12 passes).
- **#7 (Krisha · M3):** Learn/Draw/Test stepper + reviewed English & Hindi `lb-health@1` copy (zero answer leaks) + prediction/MCQ + double-submit lock + targeted 1st/2nd hints + `localStorage` guest checkpoint recovery & unsupported-revision safe restart.
- **#8 (Krisha · M7a):** `saaras:v4` `/api/speech/transcribe` (validates `audio/webm`, `audio/mp4`, `audio/wav`, <=15 s, <=2 MB; `hi-IN` vs `unknown` Auto; `codemix`; `keyterms`) + `bulbul:v4-flash` `/api/speech/synthesize` (`hi-IN`/`en-IN`, `dict_id`) + keyed zero-call audio replay cache + course speech glossary + consenting Hindi/Hinglish evaluation.
- **#9 (Krisha · M6):** Goal intake form (experience, time, outcome, language) + reviewed-course matcher first + editable 3–5 objective outline + 1-section expand on demand + `sarvam-105b` `/api/courses/plan` & `/expand` + Zod 4 + anti-leak & unit-preservation validation (fixture-backed then live via `withPaidGate`).
- **#10 (Antriksh · M8a):** Supabase Google OAuth (open external signup) + server-side session checks + Postgres/RLS owner isolation (progress & private audio) + Sign-In-at-Intent modal preserving draft/canvas & returning to `/lessons/[id]` without auto-sending + logout cleanup.
- **#11 (Krisha · M7b):** Browser `MediaRecorder` (`webm/mp4` <=15 s) + distinct listening/transcribing/thinking/speaking states + immediate Stop/Cancel + editable transcript + Device voice vs Sarvam toggle + language switcher preserving scene/draft (0 paid calls) + full workspace integration.
- **#12 (Antriksh · M8b):** Real Postgres implementation of `withPaidGate` wrapping `#6`, `#8`, `#9` + atomic ₹5/user/day & 25% global cap + request dedup + fail-closed + 80% voice-pause & 100% guided-only degradation + `/api/usage/summary` + Allowance UI + verified affordability aggregate.
- **#13 (Krisha · M9-UX):** Full 360 px & 1440 px experience review (EN nav + EN/HI lesson copy + Hinglish Q&A + keyboard/touch repair + reduced motion + affordability comprehension) + guest & signed-in 90-second demo rehearsal & recording.
- **#14 (Antriksh · M9-BE):** Netlify Free deployment (preview + controlled production) + external Google OAuth redirect & direct guest denial + private cache isolation + spend cutoff & paid kill-switch rollback rehearsal + redacted verification log.
