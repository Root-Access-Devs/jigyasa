# Jigyasa repository instructions

Read [the product and engineering spec](docs/SPEC.md) before changing behaviour. These rules apply to both contributors, every branch and coding agents working in this repository. Keep this file authoritative. CLAUDE.md imports it.

## Before making a change

- Check the current branch, remotes, working tree and any instructions in the affected directory. Preserve unrelated edits and untracked files. Never assume the working tree is disposable.
- Check the decision table in the spec. Treat proposals as proposals. Resolve a consequential open decision with the team before building around it. During design review, edit documentation only. Do not scaffold, install dependencies, provision services or run live calls as part of a documentation task.
- Pick one user-visible result and its acceptance test. For a shared contract change, agree on a representative input and expected output with the other contributor before changing either side.
- Use Node 22.18+ on a supported even-numbered release and npm. See [setup and checks](README.md#local-development). The provider fixtures run without install via `npm run test:smoke`. After installation run `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e`. Never include the live diagnostic in ordinary tests or builds. See [verification status](docs/VERIFICATION.md) for what has actually run.

## Protect the learner experience

- Before implementing a change that conflicts with the agreed design, tell the person requesting it which principle is affected, what the learner or teammate would experience, and what you recommend instead. Offer a concrete low-cost alternative that preserves their goal. Surface the tradeoff before editing. If it materially changes the requested outcome, ask for a choice. Otherwise use the compatible approach and explain it. Do not silently waive a principle or turn a preference into a permanent veto.
- Example response for autoplay on every step — “Autoplay could speak over the learner and spend credits on skipped text. I recommend a visible Listen control with cached replay and an opt-in continuous mode.”
- Make the next learning action obvious. Keep the canvas stable, one primary control per step and the learner’s draft intact through sign-in, back, retry, language changes and interruptions. Provide captions, visible focus, keyboard and touch alternatives, and feedback beyond colour.
- Apply the [experience review](docs/SPEC.md#experience-review) to each visible change. Check realistic Hindi and English text at phone and desktop sizes. Provide visual evidence and identify anything not actually checked. A screenshot alone cannot verify keyboard, sound or recovery behaviour.

## Coordinate with the other engineer

- Follow [the delivery guide](docs/DELIVERY.md). Start with the [issue handoff and shared examples](docs/HANDOFF.md) for the assigned task. Organisation issues own current tasks. Markdown documents enduring decisions. Check the assigned issue, latest upstream changes, open PRs and reserved files when available. If GitHub is unavailable, report what could not be checked. Never claim that a task is free or assigned without evidence.
- Keep one owner per ticket and one editor per shared surface. Stay inside the agreed scope. Where work overlaps, propose a contract or fixture and a separate small PR. Preserve the other person’s work. Flag blockers early and use the shared fixture to continue independently.
- Keep each PR independently testable. Treat ten hours as the maximum interval between joint checks during active work. Do not wait to integrate a reviewed prerequisite. A checkpoint never authorises pushing or merging.

### C0 (`S0.5`) shared contracts & owned directories

- **One source of contracts and fixtures:** Always import shared types, Zod 4 schemas, bilingual engine messages (`formatEngineMessage`), `ContentRepository`, and React prop contracts from `src/learning/contracts/` (`ui.ts`, `messages.ts`, `repository.ts`, etc.), mock data from `src/fixtures/`, drop-in UI stubs from `src/fixtures/stubs.tsx`, and the class helper `cn()` from `src/ui/cn.ts`. Never invent parallel types for shared seams.
- **One Sarvam transport and one paid gate:** Only `src/server/sarvam/transport.ts` may read `SARVAM_KEY`/`SARVAM_API_KEY` or call `https://api.sarvam.ai/`. Every metered route (`#6`, `#8`, `#9`) must execute through `withPaidGate` in `src/server/policy/gateway.ts`. Keep HTTP `/api/*` routes strictly fail-closed until `#12` lands; opt-in CLI `--live` evaluation scripts must use `createDevEvalPolicy({ maxCalls, maxInr })` and never bypass `withPaidGate`.
- **Styling tokens & stack guardrails:** Consume the semantic Tailwind v4 tokens in `src/app/globals.css` (`bg-page`, `bg-surface`, `bg-canvas`, `text-ink`, `bg-accent`, `rounded-card`, etc.) so Krisha's `#3` theme update styles every view automatically. Follow Next.js 16 async `params`/`cookies()`, Zod 4 `z.strictObject` + `toStrictJsonSchema()` (do not install `zod-to-json-schema`), and browser `MediaRecorder` (`audio/webm`/`audio/mp4`) validated via `validateAudioPayload()`.
- **Owned paths (Option A Full Vertical Split — edit only your issue's paths):**
  - **Krisha (`krishajoshi14`):** `#3` `src/app/{page,layout,globals.css,courses/,lessons/}`, `src/ui/shell/`, `src/content/catalogue.json` · `#7` `src/ui/player/`, `src/learning/checkpoints.ts`, `src/content/lessons/` · `#8` `src/server/sarvam/speech.ts`, `src/server/speech/`, `src/app/api/speech/`, `src/content/glossary.json` · `#9` `src/ui/planner/`, `src/server/sarvam/planner.ts`, `src/app/api/courses/` · `#11` `src/ui/voice/`, `src/ui/workspace/` · `#13` walkthrough & polish.
  - **Antriksh (`AntrikshNarang`):** `C0` `src/learning/contracts/`, `src/fixtures/`, `src/server/sarvam/transport.ts`, `src/server/policy/gateway.ts` · `#4` `src/learning/{simulation,grading,validator,player}.ts` · `#5` `src/ui/canvas/`, `src/ui/Network.tsx` · `#6` `src/server/sarvam/mentor.ts`, `src/app/api/mentor/`, `src/ui/mentor/` · `#10` `src/server/auth/`, `src/app/auth/`, `src/app/api/auth/`, `src/ui/auth/`, `supabase/migrations/` · `#12` `src/server/policy/`, `src/app/api/usage/`, `src/ui/usage/` · `#14` `netlify.toml` & release config.

## Keep the code modular

1. **Courses order lessons.** A course owns the ordered references, prerequisites and learning objectives. A lesson owns its steps, allowed actions, checks, hints and translations. Progress belongs to a learner, never to a reusable course. Reference content by stable ID and revision.
2. **JSON is the first content source.** Validate file and model data at the boundary. Use one content interface for reads, with separate progress and generated-content stores. Keep file paths, database clients, migrations and connection management inside adapters. A change in storage must not require a renderer change.
3. **The canvas composes registered components.** Each visual type owns its property schema, defaults, ports, allowed interactions, view, accessible equivalent and fixtures. Register the type once. No switches on lesson names inside shared widgets. No direct calls to the mentor, database or provider from a component.
4. **Make behaviour reproducible.** Convert clicks, keyboard input, guided steps and validated model suggestions to the same typed actions. Pure domain rules compute the next state, trace and score. The renderer displays the result. Animation timing never decides the outcome. Reject illegal actions, unknown IDs and stale responses without altering the scene.
5. **Generated UI is data.** Only approved component types, bounded values and permitted actions can reach the renderer. Treat learner text, generated content and model replies as untrusted. Never run generated scripts, HTML, SQL, imports or arbitrary external URLs.
6. **Keep infrastructure replaceable.** Use small domain operations with explicit inputs and results. Keep UI, orchestration, domain rules, provider adapters and persistence separate. Share contracts, not concrete clients. Add an abstraction for a real boundary or repeated behaviour. Avoid a general-purpose utilities file.

## Protect learning quality

- Follow the [learning contracts](docs/LEARNING.md). Render approved interaction blocks from data. Use deterministic state transitions, grading and reusable hints before making a model call. Separate public practice answers from confidential assessments.
- Optimise for correct behaviour first. Compare prompt variants on the same held-out tasks before adding examples, shortening context or changing the model. Include factual accuracy, invalid output, answer leakage, billed tokens and latency. A valid schema alone is insufficient.
- Use relevant reviewed vocabulary for recognition and separate pronunciation rules for synthesis. Preserve uncertainty and allow corrections. Never apply an ambiguous command to the graph by guessing its target.
- Track minimal structured events for learning, reliability and spend. No automatic capture of raw inputs, DOM contents or session recordings. Billing uses the server ledger even when optional analytics are disabled.

## Protect learner data and credits

- Route every paid operation through one server policy and one server-only Sarvam integration. Keep model IDs, request mapping, authentication headers, timeout handling, error mapping and usage reporting there. Expose task-specific operations. Never ship a raw provider proxy to the browser.
- Guests may browse and complete published lessons, use local checks and replay published assets without consuming Sarvam credits. A public cache miss must never trigger generation. Before signup exists, keep paid routes unavailable on shared deployments.
- For every metered request, check server-verified identity, access rights, input limits, rate limits and spend limits. Deduplicate concurrent requests and reserve budget atomically before provider dispatch. Failure to verify identity or budget blocks paid work. Retries and fallbacks must follow the same policy. No automatic key switching.
- Share only reviewed, non-personal content. Scope private results to the authenticated owner. Include content revision, locale and relevant model or voice settings in cache keys. Never send a private response to a shared cache. No raw recordings, learner prompts or answer histories in logs, test fixtures or public assets.
- Keep keys in ignored local environment files or the deployment secret store. Never request a key in chat, print it, commit it, prefix it for client exposure or embed it in a public preview. Examples use placeholders. Do not read or disclose secret values when checking configuration.

## Testing and delivery

- At each completed feature, summarise the proposed commit and checks, then ask its author for confirmation before committing locally. A direct request to commit the named changes counts as confirmation for that commit only. Keep unrelated edits out. A local commit does not authorise a push, issue update or merge.
- The practice lessons intentionally include answer keys in versioned JSON. Keep answers hidden in the UI until submission. Do not add a grading service for these low-stakes lessons.
- Run deterministic tests with synthetic fixtures by default. Local setup, ordinary tests, CI and preview builds must work without a paid key. Never silently use live APIs when a fixture is absent.
- Before integrating live provider behaviour, complete the [P0 verification plan](docs/SPEC.md#p0-provider-verification). Live checks require explicit opt-in, a server-side key, a request ceiling and a spend cap. Record pass, failure or untested honestly. Mock success is not live verification.
- For a visual change, test its valid and invalid actions, keyboard or tap alternative, reset and replay. For a content change, validate IDs, references, answer keys and every declared locale. For a persistence change, run the same contract tests against both adapters.
- For paid paths, include direct unauthenticated requests, expired sessions, wrong owner, duplicate requests, denied quota, provider timeout and invalid output. Assert provider call counts. A guest, cache replay or denied request must add zero calls.
- Keep changes reviewable on a feature branch. Verify remotes before pushing. In the fork workflow, push to the contributor’s origin and target Root-Access-Devs/jigyasa main with a pull request. Do not push, deploy, publish or change shared services without authorisation.
- Describe behaviour, checks run, known gaps and any cost or migration impact in the handoff. Update the spec when a decision changes. Document a rollback path for auth, persistence, billing and public release changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
