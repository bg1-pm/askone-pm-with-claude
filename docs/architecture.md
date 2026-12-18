# Architecture

The technical system design: components, how data flows, and what the database holds. For a plain-language version with diagrams, see [architecture-simple.md](architecture-simple.md). Back to the [docs index](README.md).

One Next.js app on Netlify serves every client. It is the only database client, and it calls out to Clerk, the moderation model and email.

## Components

### Clients

| Component | Role | Source |
|---|---|---|
| **Audience phone** (/r/&lt;code&gt;, anonymous cookie) | Server-rendered pages with no database key. Refreshes every 5 seconds while visible. | [visitor.ts:16](../src/lib/visitor.ts#L16), [AutoRefresh.tsx:6](../src/components/screens/AutoRefresh.tsx#L6) |
| **Host console** (/rooms, Clerk session) | Admins and moderators. Same 5-second refresh. | [layout.tsx:100](../src/app/layout.tsx#L100) |
| **Projector** (Public wall view) | Read-only, cookieless, polls every 5 seconds. | [ProjectorScreen.tsx:89](../src/components/screens/ProjectorScreen.tsx#L89) |
| **Zoom, Meet, Slides** (Embedded panels) | Anonymous hosts identified by Zoom or Google. Own CSP, no Clerk. | [proxy.ts:42](../src/proxy.ts#L42) |
| **Agents and scripts** (Claude, ChatGPT, REST callers) | Call /api/mcp, /api/chatgpt/mcp or /api/v1. | [mcp-server.ts:49](../src/lib/mcp-server.ts#L49) |

### Edge

| Component | Role | Source |
|---|---|---|
| **Netlify edge limits** (Per-IP post limits) | 600 posts a minute per IP on audience paths, 60 on host paths. /api is excluded so an agent can't lock out the console. | [audience-post-limit.ts:15](../netlify/edge-functions/audience-post-limit.ts#L15), [host-post-limit.ts:42](../netlify/edge-functions/host-post-limit.ts#L42) |
| **proxy.ts** (Clerk middleware and CSP) | What older Next.js called middleware. Sets security headers and embed cookies; each handler still authorizes itself. | [proxy.ts:7](../src/proxy.ts#L7) |

### Next.js server

| Component | Role | Source |
|---|---|---|
| **Server Actions** (Ask, vote, moderate, open, close) | Every change a person makes in the UI. Each mutation also refreshes the room's pages. | [actions.ts:718](../src/app/actions.ts#L718) |
| **API routes** (/api/v1, /api/mcp, exports) | REST, the two MCP servers, Slides events, CSV export, health checks. | [route.ts](../src/app/api/mcp/route.ts) |
| **Authorization** (authz.ts, tokens, OAuth) | Seven permissions; Admin has all, Moderator has read, moderate, ban and surveys. Also visitor cookies, API tokens and MCP OAuth. | [authz.ts:15](../src/lib/authz.ts#L15), [mcp-auth.ts:158](../src/lib/mcp-auth.ts#L158) |
| **Rate limits** (Per actor, no IPs stored) | A SQL function counts actions per workspace, hashed actor and surface (ask 12, vote 120, moderate 120 …). | [rate-limit.ts:5](../src/lib/rate-limit.ts#L5) |

### Data and services

| Component | Role | Source |
|---|---|---|
| **Supabase Postgres** (One server-side client) | Only db.ts holds a key. Row-level security is on with no policies; most writes are SQL functions called by name. | [db.ts:6](../src/lib/db.ts#L6) |
| **pg_cron job** (Every 15 minutes) | Expires anonymous meeting-app rooms and trims the API call log past 13 months. /health/jobs watches it. | [20261001120000_anonymous_zoom_rooms.sql:320](../supabase/migrations/20261001120000_anonymous_zoom_rooms.sql#L320) |
| **Clerk** (Users, orgs, roles, billing) | Sign-in, organizations and roles; plan entitlements come from Clerk Billing features, not the database. | [session.ts:25](../src/lib/session.ts#L25), [plan.ts:29](../src/lib/plan.ts#L29) |
| **OpenRouter model** (AI moderation) | Model typesafe/jev-1.13, 2.5 s timeout. Below 0.8 confidence, or on failure, the question waits for a person. | [moderation-ai.ts:5](../src/lib/moderation-ai.ts#L5) |
| **Resend** (Email) | Sends the close email with the CSV attached, using an idempotency key. | [mail.ts:7](../src/lib/mail.ts#L7) |
| **Zoom, Google, OpenAI** (Identity for meeting apps) | Decrypts Zoom context, checks Google ID tokens, accepts ChatGPT calls only from OpenAI's IP ranges. | [zoom-context.ts:1](../src/lib/zoom-context.ts#L1), [google-id-token.ts:17](../src/lib/google-id-token.ts#L17), [chatgpt-ip.ts:5](../src/lib/chatgpt-ip.ts#L5) |
| **Microsoft Clarity** (Analytics) | Loaded on non-embed pages, with consent denied and no cookies. | [Clarity.tsx:3](../src/components/Clarity.tsx#L3) |

## Live updates

There is no realtime push: no Supabase Realtime, websockets or server-sent events. Every live screen (room page, host console, projector, Zoom panel) calls `router.refresh()` every 5 seconds while the tab is visible, and pauses while an action is in flight ([AutoRefresh.tsx:6](../src/components/screens/AutoRefresh.tsx#L6)). Each change also revalidates the room's pages ([actions.ts:785](../src/app/actions.ts#L785)).

## Data flows

### A question is asked

Path: Audience phone → Netlify edge limits → Server Actions → Rate limits → Supabase Postgres → OpenRouter model → Host console → Projector

1. The phone posts through the edge limit. ([audience-post-limit.ts:20](../netlify/edge-functions/audience-post-limit.ts#L20))
2. The ask action checks the room is open, the length, admission and the 12-a-minute limit. ([actions.ts:718](../src/app/actions.ts#L718))
3. One SQL call stores the question and the asker's upvote. ([actions.ts:733](../src/app/actions.ts#L733))
4. In AI mode: blocklist, then the OpenRouter model. ([actions.ts:751](../src/app/actions.ts#L751))
5. Approved or hidden if confident; otherwise left waiting for a person. ([actions.ts:768](../src/app/actions.ts#L768))
6. The console and projector show it on their next 5-second refresh. ([AutoRefresh.tsx:15](../src/components/screens/AutoRefresh.tsx#L15))

### A host closes a room

Path: Host console → Netlify edge limits → Server Actions → Authorization → Rate limits → Supabase Postgres → Clerk → Resend

1. The close action checks Admin rights and the room limit. ([actions.ts:463](../src/app/actions.ts#L463))
2. SQL closes the room and saves a Q&A snapshot as an email receipt. ([20260915203347_close_room_email.sql:2](../supabase/migrations/20260915203347_close_room_email.sql#L2))
3. The host's verified email is read from Clerk and the email goes out through Resend; failure leaves the close in place. ([close-email.ts:15](../src/lib/close-email.ts#L15))
4. The CSV export streams 250 rows at a time on request. ([route.ts:10](../src/app/rooms/%5Bcode%5D/export/route.ts#L10))

### An agent calls MCP

Path: Agents and scripts → API routes → Authorization → Rate limits → Clerk → Supabase Postgres

1. The agent posts JSON-RPC to /api/mcp, past the edge and proxy, which skip /api. ([proxy.ts:77](../src/proxy.ts#L77))
2. Either an API token, or a Clerk OAuth token for an org Admin; 60 calls a minute. ([mcp-auth.ts:158](../src/lib/mcp-auth.ts#L158))
3. The tool runs the same host operations as the REST API. ([host-api.ts:186](../src/lib/host-api.ts#L186))
4. After the reply, the call is logged without its arguments. ([mcp-call-log.ts:8](../src/lib/mcp-call-log.ts#L8))

### A Zoom room expires

Path: Zoom, Meet, Slides → proxy.ts → Server Actions → Zoom, Google, OpenAI → Supabase Postgres → pg_cron job

1. A Zoom, Meet, Slides or ChatGPT host starts a room in an anonymous workspace. ([20261001120000_anonymous_zoom_rooms.sql:5](../supabase/migrations/20261001120000_anonymous_zoom_rooms.sql#L5))
2. Every 15 minutes pg_cron closes rooms open 48 hours and deletes those closed 7 days. ([20261001120000_anonymous_zoom_rooms.sql:320](../supabase/migrations/20261001120000_anonymous_zoom_rooms.sql#L320))
3. /health/jobs returns an error if the job hasn't run for an hour. ([route.ts:5](../src/app/health/jobs/route.ts#L5))

## Data model

The schema is all of `supabase/migrations/` applied in order. Row-level security is on with no policies, so access control is `src/lib/authz.ts` and the SQL functions ([db.ts:6](../src/lib/db.ts#L6)).

| Table | Holds | Created in |
|---|---|---|
| `workspaces` | An organization, a personal space, or an anonymous meeting-app tenant | [20260827164434_phase1.sql:18](../supabase/migrations/20260827164434_phase1.sql#L18) |
| `rooms` | Code, status (prepared, open, closed), moderation mode, caps | [20260827164434_phase1.sql:41](../supabase/migrations/20260827164434_phase1.sql#L41) |
| `participants` | An anonymous visitor in a room, with display name | [20260827164434_phase1.sql:64](../supabase/migrations/20260827164434_phase1.sql#L64) |
| `questions` | Text, status, pin, vote count, the host's answer | [20260827164434_phase1.sql:78](../supabase/migrations/20260827164434_phase1.sql#L78) |
| `votes` | One per person per question | [20260827164434_phase1.sql:98](../supabase/migrations/20260827164434_phase1.sql#L98) |
| `participant_bans` | Bans across the organization, can be temporary | [20260903154758_phase2_orgs_moderation_plans.sql:24](../supabase/migrations/20260903154758_phase2_orgs_moderation_plans.sql#L24) |
| `surveys, survey_options, survey_answers` | Polls, quizzes, ratings and their answers | [20260916111649_surveys_and_report.sql:12](../supabase/migrations/20260916111649_surveys_and_report.sql#L12) |
| `survey_text_answers` | Word-cloud entries | [20260919160000_word_cloud_and_private_quiz.sql:13](../supabase/migrations/20260919160000_word_cloud_and_private_quiz.sql#L13) |
| `close_emails` | Close receipt, Q&A snapshot, delivery state | [20260915203347_close_room_email.sql:2](../supabase/migrations/20260915203347_close_room_email.sql#L2) |
| `ai_moderation_usage` | Daily AI classifications per organization | [20260921120000_ai_moderation.sql:41](../supabase/migrations/20260921120000_ai_moderation.sql#L41) |
| `api_tokens` | Organization API tokens | [20260921100000_host_api_tokens.sql:2](../supabase/migrations/20260921100000_host_api_tokens.sql#L2) |
| `workspace_logos` | Premium branding | [20260921110000_room_branding.sql:3](../supabase/migrations/20260921110000_room_branding.sql#L3) |
| `action_limits` | Rate-limit counters | [20260915195736_secure_live_qa.sql:12](../supabase/migrations/20260915195736_secure_live_qa.sql#L12) |
| `mcp_calls` | API and MCP usage log, kept 13 months | [20261007160000_mcp_calls.sql:42](../supabase/migrations/20261007160000_mcp_calls.sql#L42) |
| `job_runs, zoom_keep_tickets, meet_sign_ins` | Meeting-app room lifecycle | [20261001120000_anonymous_zoom_rooms.sql:22](../supabase/migrations/20261001120000_anonymous_zoom_rooms.sql#L22) |

## Not found, or inferred

- **No realtime push.** No Supabase Realtime, websockets or server-sent events. Live updates are a 5-second refresh, which matters for the 1,000-participant Premium rooms.
- **No Clerk webhooks yet.** A comment says the webhook route arrives in a later phase (netlify/edge-functions/host-post-limit.ts:51).
- **One scheduled job.** Only the meeting-app expiry runs on a schedule. Nothing deletes closed organization rooms yet.
- **Inferred, not read.** That Next.js runs as Netlify serverless functions, and that the AI allowance is enforced inside the ask_question SQL.
