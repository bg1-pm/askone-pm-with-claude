# AskOne product docs

Start here. These pages explain what AskOne is, who uses it, how it works and what we don't know yet. They were first written on 2026-12-18 from the code at commit `ee8d826`, and they follow the rule in [AGENTS.md](../AGENTS.md): every fact names the file (and line) it comes from, and anything inferred or missing is marked.

There is also an interactive version of these pages as a claude.ai artifact. [artifact/README.md](artifact/README.md) explains how to refresh it from these docs.

## Pages

| Page | Read it to learn | Main sources |
|---|---|---|
| [value-proposition.md](value-proposition.md) | Segments, jobs to be done, features, what's unique, gaps | `AGENTS.md`, `src/components/screens/Landing.tsx` |
| [flows.md](flows.md) | Five user journeys, step by step, with their screens | `src/app/actions.ts`, `src/components/screens/` |
| [surfaces.md](surfaces.md) | Every way into AskOne and who uses it; Claude vs ChatGPT vs API | `src/app/`, `src/lib/mcp-server.ts`, `src/lib/chatgpt-plugin.ts` |
| [architecture.md](architecture.md) | Technical system design: components, data flows, data model | `src/lib/db.ts`, `src/lib/authz.ts`, `supabase/migrations/` |
| [architecture-simple.md](architecture-simple.md) | The same system in plain words, with Mermaid diagrams | same as above |
| [user-insights.md](user-insights.md) | Five insights about user behavior (simulated Clarity data) | Clarity MCP simulator, linked to code |
| [research/README.md](research/README.md) | Ranked customer problems, traced to what people said, and how they change | interviews, emails and tickets (simulated course data) |
| [artifact/README.md](artifact/README.md) | How to refresh the interactive claude.ai versions | `artifact/product-guide.html`, `artifact/customer-problems.html` |

## Find a fact fast

| Question | Answer in one line | Where |
|---|---|---|
| Who is the first customer? | Solo educators and creators | [value-proposition.md#segments](value-proposition.md#segments) |
| Who pays? | Small teams on Premium; the audience never pays | [value-proposition.md#segments](value-proposition.md#segments) |
| Does the AI filter off-topic questions? | No, only abuse, spam and noise | [value-proposition.md#what-the-code-adds](value-proposition.md#what-the-code-adds) |
| What are the plan limits? | Free 1 room / 100 people; Premium 10 / 1,000 | [value-proposition.md#features-and-benefits](value-proposition.md#features-and-benefits) |
| Where are prices? | In Clerk Billing, not in the code | [value-proposition.md#gaps](value-proposition.md#gaps) |
| Who are the competitors? | Slido, Mentimeter, Pigeonhole, Vevox, Wooclap, Poll Everywhere (named only in a test) | [value-proposition.md#whats-unique](value-proposition.md#whats-unique) |
| Is "live" real time? | No: every screen refreshes every 5 seconds | [architecture.md#live-updates](architecture.md#live-updates) |
| Which server does Claude use? | The host MCP server, `askone.org/api/mcp` | [surfaces.md#claude-chatgpt-or-the-api](surfaces.md#claude-chatgpt-or-the-api) |
| Which server does ChatGPT use? | A separate one, `askone.org/api/chatgpt/mcp`, no sign-in | [surfaces.md#claude-chatgpt-or-the-api](surfaces.md#claude-chatgpt-or-the-api) |
| How long do Zoom/Meet/ChatGPT rooms last? | Close after 48 h, deleted 7 days later unless kept | [flows.md#room-lifetimes](flows.md#room-lifetimes) |
| Are closed team rooms deleted? | Meant to be after 30 days; no job does it yet | [flows.md#journey-5-closing-a-room](flows.md#journey-5-closing-a-room) |
| What emails does AskOne send? | One: the close email to the host | [surfaces.md#all-surfaces](surfaces.md#all-surfaces) |
| How many visitors are the audience? | 45% of page views (simulated data) | [user-insights.md](user-insights.md) |
| What problem hurts customers most? | Moderators lose the questions they must answer (simulated data) | [research/history.md](research/history.md) |

## Open questions and gaps

Things the repository can't answer. Each needs another source: customers, the team, askone.org itself or market research.

- What is truly unique about AskOne. [research/business-impact.md](research/business-impact.md) makes a first comparison with competitors from their public pages; several scores there are assumptions.
- Persona detail, market size and segment priority.
- Prices (they live in Clerk).
- Real usage data. The only analytics here are simulated; see [user-insights.md](user-insights.md).
- Which job surveys serve; none of the four stated jobs asks for them.
- Whether a listing in Claude's plugin directory exists, and which server it uses. See [surfaces.md](surfaces.md#claude-chatgpt-or-the-api).
- A job to delete closed organization rooms after 30 days.

## Keeping these docs true

- The repo is a snapshot and "won't track what's live on askone.org" ([README.md:12](../README.md#L12)). Check the live product before quoting externally.
- When code changes a fact here, update the page and its source link in the same change.
- Line links point at the lines as of `ee8d826`. If they drift, search the file for the quoted rule.
