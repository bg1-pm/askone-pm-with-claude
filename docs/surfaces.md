# Surfaces

Every way people and software interact with AskOne, and who uses each. AGENTS.md lists nine ([AGENTS.md:56](../AGENTS.md#L56)); the code has more. Back to the [docs index](README.md).

> **Slido is not a surface.** It isn't integrated anywhere. It appears once, in a test that checks the landing page never names it or five other competitors ([landing.spec.ts:137](../tests/e2e/landing.spec.ts#L137)).

## Claude, ChatGPT or the API

| | Claude | ChatGPT plugin | REST API |
|---|---|---|---|
| Server | Host MCP server, `askone.org/api/mcp` | Separate server, `askone.org/api/chatgpt/mcp` | `askone.org/api/v1` |
| Sign-in | AskOne account, as an organization admin (or an API token) | None | Organization API token |
| Rooms | Your organization's real rooms, plan and branding; they don't expire | Temporary: Free limits, AI moderation, closed after 48 h, deleted 7 days later unless kept | Your organization's real rooms |
| Use it when | A team already runs sessions in AskOne and wants an assistant to set up rooms, moderate or write the FAQ | A quick one-off session, or trying AskOne without an account | An engineer builds AskOne into another product or a script |
| Source | [docs/mcp/page.tsx:199](../src/app/docs/mcp/page.tsx#L199), [mcp-auth.ts:158](../src/lib/mcp-auth.ts#L158) | [mcp.json:6](../chatgpt-plugin/mcp.json#L6), [marketplace.ts:20](../src/lib/marketplace.ts#L20) | [api-contract.ts:6](../src/lib/api-contract.ts#L6) |

The repo documents connecting Claude to the host server as a custom connector or in Claude Code. It doesn't mention a listing in Claude's plugin directory, so which server such a listing uses is **inferred**. The local `askone-mcp` wrapper is left out here on purpose.

## All surfaces

### Audience

| Surface | Where | Identity | Can do | Limits | Source |
|---|---|---|---|---|---|
| Room page | `/r/<code>` | Anonymous signed cookie, 30 days | Ask (300 characters), vote, set a display name, answer surveys, read answers. | 12 questions and 120 votes a minute; plan's participant cap | [visitor.ts:16](../src/lib/visitor.ts#L16), [route.ts:7](../src/app/r/%5Bcode%5D/participate/route.ts#L7) |
| Projector | `/r/<code>/projector` | Nobody: public, read-only | The top approved questions and a join QR on the wall. | Shows 8 questions, 5 with surveys | [page.tsx:22](../src/app/r/%5Bcode%5D/projector/page.tsx#L22) |

### Hosts and moderators

| Surface | Where | Identity | Can do | Limits | Source |
|---|---|---|---|---|---|
| Host console | `/rooms, /rooms/<code>` | Clerk sign-in, in an organization | Admins open, close and reopen rooms, manage billing and API tokens. Moderators read rooms, moderate, ban and run surveys. | 30 room actions a minute | [authz.ts:33](../src/lib/authz.ts#L33), [actions.ts:128](../src/app/actions.ts#L128) |
| CSV exports | `/rooms/<code>/export, /export/surveys` | Clerk session with Admin rights | Download questions, or survey totals. | 10 a minute | [route.ts:15](../src/app/rooms/%5Bcode%5D/export/route.ts#L15) |
| Invoices | `Clerk org profile, /invoices/<id>/pdf` | Admin with billing rights | Billing details, correction requests, PDF download. |  | [route.ts:13](../src/app/invoices/%5BdocumentId%5D/pdf/route.ts#L13) |

### Meeting apps

| Surface | Where | Identity | Can do | Limits | Source |
|---|---|---|---|---|---|
| Zoom app | `/embed/zoom` | Zoom's encrypted context, hashed; 6-hour cookie | Start and close a room, moderate, run surveys, get a keep link or a host-controls link. | Anonymous room: 48 h open, 7 days kept; 10 starts a day per user | [zoom-host-cookie.ts:15](../src/lib/zoom-host-cookie.ts#L15), [actions.ts:30](../src/app/embed/zoom/actions.ts#L30) |
| Google Meet add-on | `/embed/meet` | Sign in with Google | The same panel as Zoom, plus a meeting-stage view. | Same anonymous-room limits | [zoom-policy.ts:60](../src/lib/zoom-policy.ts#L60), [page.tsx](../src/app/embed/%5Bvendor%5D/stage/page.tsx) |
| Google Slides add-on | `/api/slides/events` | Two Google tokens on every call | Start a room from the deck and insert a join slide with QR; close, keep, host link. | 60 a minute | [google-slides-auth.ts:13](../src/lib/google-slides-auth.ts#L13), [google-slides.ts:24](../src/lib/google-slides.ts#L24) |
| Host-controls link | `/h/<code>` | One-time link, valid 10 minutes | Opens a meeting-app room's host controls in a normal browser. | Spent only when confirmed | [page.tsx:11](../src/app/h/page.tsx#L11), [zoom-policy.ts:19](../src/lib/zoom-policy.ts#L19) |
| Keep flow | `/k/<code>, /keep` | Keep ticket valid 1 hour, then Clerk sign-in | Moves anonymous meeting-app rooms into an organization so they aren't deleted. |  | [page.tsx:13](../src/app/keep/page.tsx#L13), [zoom-policy.ts:16](../src/lib/zoom-policy.ts#L16) |

### Agents and code

| Surface | Where | Identity | Can do | Limits | Source |
|---|---|---|---|---|---|
| ChatGPT plugin | `/api/chatgpt/mcp` | OpenAI's anonymized user id, only from OpenAI's servers | Tools: create_qa_room, create_survey, get_results, close_qa_room, get_host_link. | Anonymous-room limits; off unless enabled | [chatgpt-plugin.ts:74](../src/lib/chatgpt-plugin.ts#L74), [chatgpt-ip.ts](../src/lib/chatgpt-ip.ts) |
| Claude and other agents (host MCP server) | `askone.org/api/mcp` | Sign in as an org Admin (Claude custom connector, Claude Code), or an API token | Read: list_rooms, get_room_qa, get_survey_results. Write: create_room, open_room, close_room, create_survey, close_survey, moderate_question, answer_question. Cannot ask or vote. | 60 a minute; every call logged 13 months | [mcp-server.ts:49](../src/lib/mcp-server.ts#L49), [mcp-auth.ts:158](../src/lib/mcp-auth.ts#L158) |
| REST API | `/api/v1` | Organization API token (rooms:read, rooms:write) | The same operations as MCP, as REST endpoints under /rooms. | 60 a minute per token | [api-contract.ts:6](../src/lib/api-contract.ts#L6), [api-tokens.ts:57](../src/lib/api-tokens.ts#L57) |

### Public and outbound

| Surface | Where | Identity | Can do | Limits | Source |
|---|---|---|---|---|---|
| Close email | `Outbound, via Resend` | Sent to the closing host's verified email | The Q&A as a CSV attachment, console link, public answers link. The only email AskOne sends. | 5 retries a minute, 23-hour window | [close-email.ts:15](../src/lib/close-email.ts#L15), [mail.ts:5](../src/lib/mail.ts#L5) |
| Help docs | `/docs` | Public | Guides for opening rooms, inviting, surveys, moderation, closing, each integration, MCP and the API. |  | [docs.ts:22](../src/lib/docs.ts#L22) |
| Landing and pricing | `/, /pricing` | Public | The pitch, a live demo room QR, and Clerk's pricing table (no price in code). |  | [page.tsx:28](../src/app/page.tsx#L28), [page.tsx:32](../src/app/pricing/page.tsx#L32) |
| Status and health | `/support, /health, /health/jobs` | Public | Contact and status links; health checks for uptime monitors. | Jobs check fails after 60 minutes without a run | [route.ts](../src/app/health/jobs/route.ts), [status-page.ts:3](../src/lib/status-page.ts#L3) |

Related: [flows.md](flows.md) for the journeys across these surfaces, [architecture.md](architecture.md) for how they connect.
