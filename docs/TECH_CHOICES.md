# Jigyasa · Technology choices

**Decision memo · 26 December 2026 · Accepted for the first release**

[Back to the spec](SPEC.md) · [Contributor rules](../AGENTS.md)

**Decision.** Use one Next.js App Router project in strict TypeScript. Put the interactive canvas and audio controls in client components, and expose narrow server route handlers for metered operations. Netlify Free is the first deployment target, subject to the host checks below. The alternative stacks below document the tradeoffs. Revisit a choice when a test or requirement warrants it.

| Layer | Choose first | Why and when to revisit |
| --- | --- | --- |
| Product UI | React, Tailwind CSS v4, optional lightweight shadcn/ui primitives & Lucide icons (`#3`) and a small shared set of visual tokens | Krisha may evolve the visual direction beyond the S0 scaffold, reviewing one 360 px and 1440 px view together in `#3`, then reusing those tokens across `#5`–`#13`. Check accessibility in the finished interaction. |
| Canvas | React Flow with custom nodes and a pure TypeScript simulation | Edges and ports are central to grading. Move to a whiteboard engine only if freehand editing becomes a core requirement. |
| State | Typed reducer with explicit events, separate audio controller and versioned device checkpoints | Trace one user action through one transition. Add a selector-based store only if profiling shows avoidable canvas redraws or state sharing becomes difficult. |
| Contracts | Zod 4 validation plus built-in `z.toJSONSchema()` for Sarvam | One boundary for UI fixtures and real outputs without external v3 schema packages. Verify the exported subset against the provider before committing to schema tooling. |
| Server | Next.js narrow route handlers (`/api/mentor/turn`, `/api/courses/*`, `/api/speech/*`, `/api/usage/summary`), one server-only `src/server/sarvam/transport.ts` and one `withPaidGate` policy | Splitting STT, mentor and TTS into separate routes avoids serverless timeout risk and supports editable transcripts between steps. Split out Python only for a demonstrated dependency. |
| Content | Checked-in reviewed JSON and public audio assets | Makes the guided demo independent of provider availability. Move catalogue reads behind a database adapter when publishing needs it. |
| Protected release | Supabase Auth with Google OAuth, Postgres for progress and usage, Storage only for saved audio | Fewer separate services and one database transaction for quota enforcement. Confirm a real outside account can sign in. |
| Tests | Vitest for rules and adapters, Playwright for primary flows and visual evidence | Run with fixtures by default. Reserve real provider calls for bounded evaluation. |
| Monitoring | Host logs and Postgres usage aggregates, optional PostHog for product events | Measure cost and correct completions before adding analytics dependencies. |

**What could change this choice.** If the scaffold already has a working TanStack Start implementation and a deployed smoke test, keep it. If the host alone fails, change hosts first. If the team wants two dashboard administrators, revisit the hosting plan rather than sharing a login.

Keep the decision reversible by separating those concerns. Do not install both frameworks or build multiple persistence adapters before a need arises. None of the services below has been provisioned.

## App and server

React supplies UI components in each option. The decision is how to run the server side and deploy it.

| Choice | What fits this project | Cost or complication | Choose when |
| --- | --- | --- | --- |
| [Next.js App Router](https://nextjs.org/docs/app/getting-started/route-handlers) | One TypeScript repo, server routes for Sarvam, client boundary for the interactive canvas. | Be deliberate about which code reaches the client and which responses can be cached. Test the target hosting plan early. | The team already ships Next.js projects quickly. |
| [TanStack Start](https://tanstack.com/start/latest/docs/framework/react/overview) | React with typed routing, server functions and explicit API routes. Good fit for a stateful workspace. | New conventions if neither engineer has shipped it. Confirm auth callback, binary audio and runtime compatibility on the actual host. | A short deploy test passes and the team prefers the router and build tools. |
| [React with Vite](https://react.dev/learn/creating-a-react-app) and a small TypeScript API | Static lesson player can deploy independently. Straightforward for a canvas-heavy product. | Need a separate server entry point and a plan for shared sessions, routing and deployment. Prefer same-origin routes. | The first release stays mostly static or the team already has a server template. |
| React with [FastAPI](https://fastapi.tiangolo.com/) | Useful when a Python-specific model, audio pipeline or evaluation tool becomes essential. | Two runtimes, generated client contracts, extra deployment and monitoring. Sarvam REST calls alone do not justify that overhead. | A measured or library-specific need appears. Keep the UI and simulator in TypeScript. |

Use runtime validation at every JSON boundary. A TypeScript validator such as Zod is a candidate if its generated JSON Schema works with the chosen Sarvam endpoints. Keep one schema source and test the exported form. Prefer a normal HTTP client until an SDK solves an observed problem.

## Which parts of a diagram editor to borrow

The lesson format belongs to Jigyasa. Use public design patterns and original visual assets. Avoid storing any vendor’s entire board export as lesson content.

| Reference | Useful pattern | Application to Jigyasa |
| --- | --- | --- |
| [tldraw custom shapes](https://tldraw.dev/docs/shapes) | A shape has a type, properties and tools that implement its behaviour. | Pair a visual definition with interaction rules and an accessible view. Consider tldraw if freehand whiteboarding becomes central. Review [production licensing](https://tldraw.dev/pricing) first. |
| [Miro connectors](https://developers.miro.com/docs/websdk-reference-connector) | Connectors attach to start and end items with endpoint geometry. | Save endpoints as semantic node and port IDs. Moving a server changes the drawing, never its logical routing. |
| [Eraser architecture diagrams](https://docs.eraser.io/architecture-diagram-syntax) | Named nodes, groups and connections describe architecture concisely. | Let the model name a topology and changes. Resolve labels, icons, grouping and layout in the app. |
| [React Flow nodes](https://reactflow.dev/learn/customization/custom-nodes) and [handles](https://reactflow.dev/learn/customization/handles) | Custom React components with explicit connection points. [MIT-licensed core](https://github.com/xyflow/xyflow). | First choice for system design. Put status, counters and fault switches on nodes. Supply domain rules, layout and accessible controls ourselves. |

**Decision test after approval.** In one four-node scene, move a server, reverse an edge, disconnect it, replay failure, restore a snapshot and complete the repair with a keyboard. Check the same actions on a narrow touch screen. Keep React Flow if this works. A future maths renderer can use SVG with a slider inside the same lesson player.

## Identity and data

Open signup means any visitor can create an account. No manual review or invitation list. A valid session identifies the account that owns progress and consumes quota. It does not entitle that account to unlimited usage.

| Choice | Advantage | Tradeoff and decision |
| --- | --- | --- |
| [Supabase Auth, Postgres and Storage](https://supabase.com/pricing) | One service for login, JSON content revisions, transactional usage records and private audio. Free tier lists 500 MB database and 1 GB files. | Recommended for the first protected release. Free projects can pause after inactivity. Rehearse signup from an outside account. Its [default email delivery](https://supabase.com/docs/guides/auth/auth-smtp) is restricted to team addresses, so use OAuth or configure external SMTP before public email signup. |
| [Neon Postgres](https://neon.com/docs/introduction/plans) with a separate auth choice | SQL transactions for metering and JSON documents for lessons. The free plan lists 100 CU-hours per project with scale-to-zero. | Good alternative for database portability. Test the first request after idle and choose where audio lives. |
| [MongoDB Atlas M0](https://www.mongodb.com/pricing) | Familiar document model. The free tier lists 512 MB. | Reasonable if the team is faster with MongoDB. Prove simultaneous account and global reservations cannot overspend. Keep binary audio outside the lesson document. |
| [Auth0](https://auth0.com/pricing) | Hosted identity independent of the storage vendor. | Separate account mapping, redirect configuration and operational surface. Still need a durable usage store. |
| [Auth.js / NextAuth or Better Auth](https://github.com/nextauthjs/next-auth) | Own the session integration and use the chosen database. Auth.js maintainers recommend considering Better Auth for new projects. | More responsibility for session configuration, migrations, email and abuse controls. Choose for a specific requirement or existing expertise. Avoid implementing password handling ourselves. |

Postgres can keep flexible lesson documents alongside relational quota records. Choose a document database for team fit or a demonstrated data requirement. A JSON-first authoring workflow alone does not force this decision.

## Live link and operating cost

- **First public preview.** Serve the catalogue, published assets and browser simulator with no paid credentials. Publish a stable URL from the organisation’s reviewed branch. Keep fork previews secret-free.
- **Preferred host for this public repo.** [Netlify runs Next.js through OpenNext](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/). Its [Free tier](https://www.netlify.com/pricing/) lists one workspace member, unlimited Git contributors for public repositories and 300 monthly hosting credits. These are separate from Sarvam credits. [Successful production deploys](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) cost 15 credits each. Six production releases consume 90 credits, leaving 210 for other usage if the pool starts full. Preview deploys avoid the production charge. Budget traffic, compute and audio bandwidth separately. Use PR previews and a controlled production branch or manual promotion. Verify the settings before merging frequently.
- **Alternative host.** [Cloudflare’s deployment guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/) supports Start. The [Workers free limits](https://developers.cloudflare.com/workers/platform/limits/) list 100,000 requests per day and 10 ms CPU per HTTP request. Test audio decoding, auth and validation against CPU limits before choosing it for paid traffic.
- **Vercel option.** Check [Vercel plan eligibility](https://vercel.com/pricing) for a two-person organisation project. Hobby is intended for personal, non-commercial use. Do not assume that this team’s release qualifies. Confirm a preview from each contributor before relying on it.
- **Spend only after measurement.** Compare cold and warm lesson start, time from end of speech to first caption, audio startup, invalid output rate, billed units per completed lesson and cache hit rate. Keep numerical measurements with sample counts and exclude personal payloads. Add no separate cache server, vector database, queue, fine-tuning or tiny speech download until an observed bottleneck justifies it.

**Host decision test.** Time-box the first deployment check to 45 minutes after scaffold approval. Verify an external visitor can run the guest path, both forks can contribute to previews without production secrets, and production promotion is controlled. Test an OAuth redirect, an audio upload and an audio response on a protected staging configuration before enabling live traffic. Simulate a timeout and exercise the paid-feature switch. If Netlify fails those checks, try an eligible Vercel plan or the [Cloudflare Next.js deployment path](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) before changing frameworks.

**Low-cost monitoring.** Keep trusted payment counters and ownership in Postgres. Host logs can expire, so store only a minimal reconciliation ledger and aggregate counters. If the team needs a funnel, [PostHog Product Analytics](https://posthog.com/product-analytics/pricing) lists one million free events per month. Use only the [explicit events and retention rules](LEARNING.md#monitoring-without-collecting-conversations) in this design. Keep automatic capture and session replay off. Never send raw prompts or speech for analytics.

Pricing and limits are a planning snapshot. Recheck the chosen provider at deployment and avoid automatic paid upgrades.
