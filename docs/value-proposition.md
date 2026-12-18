# Value proposition

What AskOne is for, who it serves and what we can't yet say about it. Back to the [docs index](README.md).

**AskOne** is live Q&A for talks, webinars and cohort sessions. A host opens a room and gets a six-character join code. The audience asks and upvotes from their phones with no account. The host decides what reaches the screen. ([AGENTS.md:18](../AGENTS.md#L18))

## Segments

| Segment | Who | Pays? | Source |
|---|---|---|---|
| Solo educators and creators | Run cohorts, webinars and workshops. **The first customer.** They get an organization of one and never need to know the word. | Free is meant to cover a solo host; may upgrade for capacity or branding | [AGENTS.md:22](../AGENTS.md#L22), [Landing.tsx:169](../src/components/screens/Landing.tsx#L169) |
| Small teams | All-hands, community calls, conference tracks; shared rooms and moderators | **The paid plan** (Premium: capacity and branding, never moderation) | [AGENTS.md:23](../AGENTS.md#L23), [Landing.tsx:173](../src/components/screens/Landing.tsx#L173) |
| The audience | Anyone with a phone and a code | Never signs up, never pays. Users, not buyers: "they are handed a code" | [AGENTS.md:24](../AGENTS.md#L24), [Landing.tsx:49](../src/components/screens/Landing.tsx#L49) |

## Jobs to be done

All four are quoted from [AGENTS.md:28-31](../AGENTS.md#L28). Which segment holds each job is our reading; the file doesn't say.

| Job | Segment (inferred) | Met by |
|---|---|---|
| *When I'm presenting, I want questions collected and ranked without watching a chat, so I answer the ones that matter in the time I have.* | Solo hosts, teams | Upvotes and ranking, projector |
| *When a question is off-topic or hostile, I want it never to reach the screen.* | Solo hosts, teams | Moderation. **Only hostile ones**: see [below](#what-the-code-adds) |
| *When I have a question, I want to ask in five seconds from my phone and see whether others want it too.* | Audience | Join code and QR, no account, upvotes |
| *When the session ends, I want the questions turned into a FAQ draft without doing it myself.* | Solo hosts, teams | An agent using the MCP server, not an in-app button |

## Features and benefits

| Feature | Benefit | Source |
|---|---|---|
| Join code and QR; no account for the audience | People ask within seconds of seeing the code | [AGENTS.md:37](../AGENTS.md#L37) |
| Upvotes and a ranked list (votes can be taken back) | The host answers what the room wants | [AGENTS.md:38](../AGENTS.md#L38), [Landing.tsx:231](../src/components/screens/Landing.tsx#L231) |
| Moderation per room: none, AI (default) or human; approve, hide, pin, answer, comment, ban | Nothing reaches the screen the host wouldn't show | [AGENTS.md:39](../AGENTS.md#L39), [AGENTS.md:49](../AGENTS.md#L49) |
| Projector view | Top questions on the wall, live | [AGENTS.md:40](../AGENTS.md#L40) |
| Surveys: polls, ratings (1–5 or 1–10), word clouds, quizzes | One tool for the whole session | [AGENTS.md:41](../AGENTS.md#L41), [api-contract.ts:48](../src/lib/api-contract.ts#L48) |
| Close keeps the Q&A, with CSV export and a counts report | Nothing is lost when the session ends | [AGENTS.md:42](../AGENTS.md#L42) |
| Organizations with Admin and Moderator roles | A team runs a session together | [AGENTS.md:43](../AGENTS.md#L43), [authz.ts:33](../src/lib/authz.ts#L33) |
| REST API and MCP server | The host's own agent runs rooms and drafts the FAQ | [AGENTS.md:44](../AGENTS.md#L44), [mcp-server.ts:50](../src/lib/mcp-server.ts#L50) |
| Zoom, Meet, Slides and ChatGPT | Start a room where the session already is | [AGENTS.md:70](../AGENTS.md#L70) |
| Plans: Free 1 open room, 100 participants, 1,000 AI checks a day; Premium 10 rooms, 1,000 participants, 10,000 AI checks, own logo | Free covers a solo host; teams pay for capacity and branding | [plan.ts:47](../src/lib/plan.ts#L47), [plan.ts:56](../src/lib/plan.ts#L56) |

AI moderation measured on 2 December 2026: none of 55 civil questions rejected, 24 of 25 bad ones caught, the 25th held for a person ([Landing.tsx:91](../src/components/screens/Landing.tsx#L91)).

## What the code adds

Three things the one-page overview doesn't say:

1. **The AI doesn't filter off-topic questions.** It hides abuse, vulgarity, harassment, spam and noise only. Off-topic questions are left to votes and human moderators, because a wrongly hidden question makes its asker think they were silenced (owner, 2026-09-21). The second job above promises more than this. ([AGENTS.md:50](../AGENTS.md#L50))
2. **The FAQ draft and session summary come from an agent.** There's no in-app generator. The MCP tool `get_room_qa` returns the Q&A ordered for a FAQ, "to draft a FAQ, summarize a session or pick questions to act on". ([mcp-server.ts:50](../src/lib/mcp-server.ts#L50))
3. **Surveys have no job of their own.** None of the four jobs asks for them.

## What's unique

The repo never states what makes AskOne unique. The landing page deliberately names no competitor ([Landing.tsx:53](../src/components/screens/Landing.tsx#L53)), and a test checks it never names **Slido, Mentimeter, Pigeonhole, Vevox, Wooclap or Poll Everywhere** ([landing.spec.ts:137](../tests/e2e/landing.spec.ts#L137)). That list is the only sign of who the team sees as competitors.

The landing page compares AskOne to the status quo, "a chat box and good intentions" ([Landing.tsx:196-245](../src/components/screens/Landing.tsx#L196)):

| Today | With AskOne |
|---|---|
| Questions scroll past; the good one is gone by minute nine | One list ranked by the room |
| Can't tell what ten people want from what one typed twice | Upvotes, and votes can be taken back |
| Anything typed is on screen at once | Hold questions for a person or an AI first pass |
| The quiet half never unmutes | Ask in five seconds from a phone, no account |
| When the call ends, the questions end | Review and export the Q&A and survey totals |

Positioning bets the repo records as decisions:

- **Moderation is free on every plan.** Headline: "Moderation is free — and it does not have to be you." ([metadata.ts:37](../src/lib/metadata.ts#L37), [Landing.tsx:57](../src/components/screens/Landing.tsx#L57))
- **AI moderation by default, but it never judges topic.** ([AGENTS.md:49-50](../AGENTS.md#L49))
- **Zero friction for the audience**: no account, app or install. ([Landing.tsx:257](../src/components/screens/Landing.tsx#L257))
- **Built to be run by the host's own agent**, through MCP and the REST API. ([AGENTS.md:44](../AGENTS.md#L44))

These are claims against the status quo, not proof of uniqueness against competitors.

## Gaps

- **Competitive comparison.** Six names in a test; no comparison of features, prices or positioning.
- **Persona depth.** One line per segment; no research, sizes or quotes.
- **Market size and priority** beyond "the first customer".
- **Prices.** Limits are in code; prices are in Clerk Billing ([pricing/page.tsx:32](../src/app/pricing/page.tsx#L32)).
- **Usage and outcomes.** No real metrics in the repo. Simulated analytics are in [user-insights.md](user-insights.md).
- **Meeting summaries.** No in-app feature; only through an agent.
- **What's live today.** The repo is a snapshot ([README.md:12](../README.md#L12)).

Related: [flows.md](flows.md) for how these features are used, [surfaces.md](surfaces.md) for where.
