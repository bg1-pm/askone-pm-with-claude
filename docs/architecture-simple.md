# AskOne's system, in plain words

The same system as [architecture.md](architecture.md), for readers who don't write code. GitHub draws the Mermaid diagrams below; you can also paste them into Notion or mermaid.live. Back to the [docs index](README.md).

## 1. The big picture

People come in at the top. One app in the middle does all the work, and it leans on helpers below.

```mermaid
flowchart TB
  subgraph IN["Who comes in"]
    aud["Audience<br/>phones, no account"]
    host["Hosts and moderators<br/>signed in"]
    wall["The big screen<br/>projector view"]
    apps["Meeting apps<br/>Zoom, Meet, Slides, ChatGPT"]
    bots["AI assistants<br/>like Claude"]
  end
  app(["AskOne app<br/>the brain, on Netlify"])
  subgraph OUT["Helpers"]
    db[("Database<br/>the filing cabinet")]
    clerk["Clerk<br/>the front desk"]
    ai["AI moderator<br/>the bouncer"]
    mail["Email<br/>the post office"]
  end
  cron["Scheduler<br/>the night cleaner"]
  aud --> app
  host --> app
  wall --> app
  apps --> app
  bots --> app
  app --> db
  app --> clerk
  app --> ai
  app --> mail
  cron -.-> db
  classDef core fill:#ffb338,stroke:#8a5300,color:#1a1200,font-weight:bold
  class app core
```

| Box | What it does, in plain words | Why a PM cares | Source |
|---|---|---|---|
| **Audience** (phones, no account) | People in the room scan a code and ask from their phone's browser. No app, no sign-up. The phone gets a small anonymous ticket (a cookie) so AskOne can count one vote per person. | Zero sign-up is the core promise to the audience, so anything that adds a step here costs participation. | [visitor.ts:16](../src/lib/visitor.ts#L16) |
| **Hosts and** (moderators) | The people running the session, signed in on a laptop. They open rooms, approve questions and run polls. | Two roles exist: Admins run the account, Moderators only handle questions and polls. | [authz.ts:33](../src/lib/authz.ts#L33) |
| **The big screen** (projector view) | A page shown on the wall behind the speaker. Anyone with the link can see it, and it only ever shows approved questions. |  | [rooms.ts:406](../src/lib/rooms.ts#L406) |
| **Meeting apps** (Zoom, Meet, Slides) | AskOne also lives inside Zoom, Google Meet, Google Slides and ChatGPT. A host can start a room there without an AskOne account, but those rooms are temporary. | These are acquisition doors: each room is a chance to convert the host into a signed-up account. | [zoom-policy.ts:9](../src/lib/zoom-policy.ts#L9) |
| **AI assistants** (like Claude) | An organization can let its own AI assistant run rooms and read the questions, through a special door built for AI (MCP) or for scripts (the API). | This is how the "turn the Q&A into a FAQ" job is done today. | [mcp-server.ts:49](../src/lib/mcp-server.ts#L49) |
| **AskOne app** (the brain, runs on Netlify) | One web app does all the work. Every click from every person comes here first. It checks who you are, checks you aren't flooding the room, then saves or reads data. | Because it's one app, a change ships to the room page, the console and the wall at the same time. | [actions.ts:718](../src/app/actions.ts#L718), [netlify.toml](../netlify.toml) |
| **Database** (the filing cabinet) | Where everything is saved: rooms, questions, votes, polls, bans. Only the app has the key; no phone or laptop ever talks to it directly. | That one key is why security rules live in the app's code, not in the database. | [db.ts:6](../src/lib/db.ts#L6) |
| **Clerk** (the front desk) | A service that handles sign-in, teams (organizations), roles and paid plans. AskOne doesn't store passwords itself. | Prices and plans are set in Clerk, not in AskOne's code. | [plan.ts:29](../src/lib/plan.ts#L29) |
| **AI moderator** (the bouncer) | An AI model that reads each new question. Clearly fine: shown. Clearly rude or spam: hidden. Not sure: held for a person. It doesn't judge whether a question is on topic. | It is on every plan; Premium only raises the daily allowance. | [moderation-ai.ts:5](../src/lib/moderation-ai.ts#L5), [AGENTS.md:50](../AGENTS.md#L50) |
| **Email** (the post office) | After a room closes, the host gets one email with all the questions attached as a spreadsheet. It's the only email AskOne sends. |  | [close-email.ts:15](../src/lib/close-email.ts#L15) |
| **Scheduler** (the night cleaner) | Every 15 minutes a scheduled task closes meeting-app rooms after 48 hours and deletes them 7 days later. | Nothing cleans up closed rooms of signed-up teams yet. | [20261001120000_anonymous_zoom_rooms.sql:320](../supabase/migrations/20261001120000_anonymous_zoom_rooms.sql#L320) |

## 2. The trip a question takes

Read top to bottom: each arrow is one message, in order.

```mermaid
sequenceDiagram
  autonumber
  actor P as Phone
  participant D as Door check
  participant A as AskOne app
  participant AI as AI moderator
  actor M as Moderator
  participant DB as Database
  participant S as Every screen
  P->>D: Sends a question
  D->>A: Not too many? Pass it on
  A->>A: Room open? Not banned? Not full?
  A->>DB: Save question and the asker's upvote
  A->>AI: Is this OK?
  alt Clearly fine
    AI-->>DB: Show it
  else Rude or spam
    AI-->>DB: Hide it
  else Unsure, or no answer in 2.5 s
    AI-->>M: Wait for a person
    M->>DB: Approve or reject
  end
  loop Every 5 seconds
    S->>DB: Anything new?
  end
```

- A person can ask 12 questions a minute; the door check stops floods before the app does any work ([actions.ts:730](../src/app/actions.ts#L730)).
- If the AI is unsure, or doesn't answer within 2.5 seconds, a human decides ([moderation-ai.ts:205](../src/lib/moderation-ai.ts#L205)).
- Screens aren't told about new questions; they ask every 5 seconds ([AutoRefresh.tsx:6](../src/components/screens/AutoRefresh.tsx#L6)).

## 3. A room's life

Each box is a state a room can be in; each arrow is what moves it.

```mermaid
stateDiagram-v2
  [*] --> Upcoming: host prepares it
  [*] --> Open: host opens now
  Upcoming --> Open: host opens it
  Open --> Closed: host closes it
  Closed --> Open: host reopens
  Closed --> Deleted: meeting-app rooms, after 7 days
  Closed --> Kept: team rooms, no cleanup yet
  note right of Closed
    Host gets an email with every question,
    a report, and a spreadsheet download
  end note
  Deleted --> [*]
```

- Closed rooms can be reopened, so closing isn't final ([actions.ts:495](../src/app/actions.ts#L495)).
- Rooms from Zoom, Meet, Slides or ChatGPT are deleted 7 days after closing ([zoom-policy.ts:9](../src/lib/zoom-policy.ts#L9)). Team rooms are meant to go after 30 days, but nothing deletes them yet ([close-a-room/page.tsx](../src/app/docs/close-a-room/page.tsx)).

## Words you'll hear from engineers

- **Server:** a computer that runs the app for everyone. AskOne's runs on Netlify.
- **Database:** where everything is saved: rooms, questions, votes. AskOne uses Supabase.
- **API:** a door for other software instead of people. AskOne has one for scripts and one for AI assistants (MCP).
- **Polling:** asking "anything new?" on a timer. AskOne's screens do this every 5 seconds instead of being pushed updates.
- **Rate limit:** a cap on how often someone can do something, like 12 questions a minute.
- **Cron job:** a task that runs on a schedule. AskOne's runs every 15 minutes to close and delete old meeting-app rooms.
