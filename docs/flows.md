# User journeys

Five journeys through AskOne, step by step, with the screen each step happens on. Screens are named by route and the screen component that draws them. Back to the [docs index](README.md).

Live screens refresh every 5 seconds; there is no realtime push ([AutoRefresh.tsx:6](../src/components/screens/AutoRefresh.tsx#L6)). See [architecture.md#live-updates](architecture.md#live-updates).

- [Journey 1: Host opens a first room](#journey-1-host-opens-a-first-room)
- [Journey 2: Audience member asks and votes](#journey-2-audience-member-asks-and-votes)
- [Journey 3: Moderating a live session](#journey-3-moderating-a-live-session)
- [Journey 4: Running a survey](#journey-4-running-a-survey)
- [Journey 5: Closing a room](#journey-5-closing-a-room)
- [Room lifetimes](#room-lifetimes)
- [Gaps](#gaps)

## Journey 1: Host opens a first room

- **Who:** A solo educator, as the organization's Admin
- **Starts when:** Clicks Start free on the landing page
- **Ends with:** A room with a join code and QR, ready to share

| # | Step | What the system does | Screen | Source |
|---|---|---|---|---|
| 1 | Signs up. | Clerk's sign-up form, headed "Open your first room.", with the Free limits shown. | `/sign-up` · sign-up page (Clerk) | [page.tsx:13](../src/app/sign-up/%5B%5B...sign-up%5D%5D/page.tsx#L13) |
| 2 | Creates or picks an organization. | The first time AskOne sees the organization it adds a workspace row; this is the only place a Clerk id is written to the database. A session with no organization counts as signed out. | `Clerk-hosted` · organization screen (not in repo) | [rooms.ts:218](../src/lib/rooms.ts#L218) |
| 3 | Lands on the room list. | Rooms grouped as Live, Upcoming and Past. | `/rooms` · HostRooms.tsx | [HostRooms.tsx:19](../src/components/screens/HostRooms.tsx#L19) |
| 4 | Clicks New room and fills the dialog. | Name, optional start time, and moderation mode, with AI preselected (owner, 2026-09-21). Buttons: Open now, or Save as upcoming. | `/rooms` · OpenRoomForm.tsx | [OpenRoomForm.tsx:59](../src/components/screens/OpenRoomForm.tsx#L59) |
| 5 | Submits. | Checks the Admin permission, makes a six-character code, and opens the room with the plan's caps. On Free a second open room is refused. | `server action openRoom` · src/app/actions.ts | [actions.ts:128](../src/app/actions.ts#L128) |
| 6 | Shares the room. | The console shows the join code, a QR with PNG download, and a copy link. | `/rooms/<code>` · HostRoom.tsx, JoinQr.tsx | [HostRoom.tsx:103](../src/components/screens/HostRoom.tsx#L103) |

**Rules worth knowing**

- Free: 1 open room and 100 participants; Premium: 10 and 1,000 (src/lib/plan.ts:50).
- Up to 20 upcoming rooms, which don't count toward the open limit (src/lib/limits.ts:18).
- If the moderation field is missing, the server falls back to human moderation, not AI (src/app/actions.ts:151).

## Journey 2: Audience member asks and votes

- **Who:** Anyone in the room, on a phone, with no account
- **Starts when:** Scans the QR or opens the link
- **Ends with:** Their question is in the ranked list, or waiting for a moderator

| # | Step | What the system does | Screen | Source |
|---|---|---|---|---|
| 1 | Opens the room link. | An unknown code and a closed room look the same from outside. | `/r/<code>` · RoomPage.tsx | [page.tsx:33](../src/app/r/%5Bcode%5D/page.tsx#L33) |
| 2 | Gets an anonymous identity. | The page checks cookies are on and sets a signed visitor cookie. Admission waits for the first action, and is refused if banned or the room is full. | `/r/<code>/participate` · RoomPage.tsx | [route.ts:8](../src/app/r/%5Bcode%5D/participate/route.ts#L8) |
| 3 | Optionally sets a display name. | Up to 24 characters. Names are screened by the AI in every room, at a stricter bar (0.9). | `/r/<code>` · RoomPage.tsx | [moderation-ai.ts:32](../src/lib/moderation-ai.ts#L32) |
| 4 | Asks a question. | 1 to 300 characters, 12 a minute. Stored with the asker's own upvote. Approved at once with no moderation; otherwise it waits or goes through the AI. | `/r/<code>` · RoomPage.tsx, AskBox | [actions.ts:718](../src/app/actions.ts#L718) |
| 5 | Upvotes others, or takes a vote back. | One vote per person per question. The list ranks pinned first, then votes, then time. | `/r/<code>` · RoomPage.tsx | [actions.ts:789](../src/app/actions.ts#L789) |
| 6 | Reads the answers. | An Answered view lists what the host has answered. | `/r/<code>?view=answered` · RoomPage.tsx | [page.tsx:36](../src/app/r/%5Bcode%5D/page.tsx#L36) |

**Rules worth knowing**

- The asker sees their own waiting question; nobody else does until it's approved (src/lib/rooms.ts:397).
- Edge limit: 600 posts a minute per IP on audience paths (netlify/edge-functions/audience-post-limit.ts:20).

## Journey 3: Moderating a live session

- **Who:** An Admin or Moderator, plus a public wall display
- **Starts when:** Questions start arriving
- **Ends with:** Only approved questions reach the room and the wall

| # | Step | What the system does | Screen | Source |
|---|---|---|---|---|
| 1 | Opens the room console. | Tabs for Moderate, Audience and Answered. The queue shows waiting questions and the AI's rejections. | `/rooms/<code>` · HostRoom.tsx, ModeratedQuestions.tsx | [HostRoom.tsx:207](../src/components/screens/HostRoom.tsx#L207) |
| 2 | The AI takes a first pass (AI mode). | Confidence 0.8 or higher approves or hides; anything lower, malformed or unreachable waits for a person. A blocklisted word skips the model and waits. | `automatic` · src/lib/moderation-ai.ts | [moderation-ai.ts:205](../src/lib/moderation-ai.ts#L205) |
| 3 | Approves, rejects or unapproves. | Approve is the main button, Reject the secondary (owner, 2026-11-07). AI rejections can still be approved. | `/rooms/<code>` · ModeratedQuestions.tsx | [actions.ts:563](../src/app/actions.ts#L563) |
| 4 | Pins, answers and comments. | Pin works on approved questions only. An answer up to 1,000 characters can be saved while marking answered. | `/rooms/<code>` · QuestionAnswer.tsx | [actions.ts:935](../src/app/actions.ts#L935) |
| 5 | Bans a disruptive person. | Covers every room in the organization for 24 hours and removes their questions in the same step. | `/rooms/<code>` · ModeratedQuestions.tsx | [ban.ts:29](../src/lib/ban.ts#L29) |
| 6 | Changes the mode mid-session. | Room settings, with a confirmation. Switching to none approves everything waiting. | `/rooms/<code>` · RoomModeration.tsx | [actions.ts:275](../src/app/actions.ts#L275) |
| 7 | Puts the wall up. | Open projector starts a public, cookieless view of the top approved questions (8, or 5 when surveys show). | `/r/<code>/projector` · ProjectorScreen.tsx | [rooms.ts:406](../src/lib/rooms.ts#L406) |

**Rules worth knowing**

- Daily AI allowance per organization: 1,000 on Free, 10,000 on Premium. Past it, questions wait for a person (src/lib/plan.ts:52; INFERRED from supabase/migrations/20260921120000_ai_moderation.sql:219).
- The AI never judges whether a question is on topic (AGENTS.md:50).

## Journey 4: Running a survey

- **Who:** An Admin or Moderator, then the audience
- **Starts when:** A moment to poll the room
- **Ends with:** Results on every phone and the projector

| # | Step | What the system does | Screen | Source |
|---|---|---|---|---|
| 1 | Creates a survey. | Choice (2 to 8 options), quiz, rating (1–5 or 1–10) or word cloud. Up to 50 per room. Saved as a draft. | `/rooms/<code>` · SurveysPanel.tsx, SurveyEditor.tsx | [actions.ts:388](../src/app/actions.ts#L388) |
| 2 | Launches it. | Needs an open room. The question and options lock. Several surveys can be live at once. | `/rooms/<code>` · SurveysPanel.tsx | [actions.ts:453](../src/app/actions.ts#L453) |
| 3 | The audience answers. | Answers are final. Before closing, only people who answered see results; a word cloud is public as it grows and the host can hide a word. | `/r/<code>` · AudienceSurvey.tsx | [actions.ts:649](../src/app/actions.ts#L649) |
| 4 | Chooses whether results are public. | A toggle, on by default. | `/rooms/<code>` · SurveysPanel.tsx | [actions.ts:418](../src/app/actions.ts#L418) |
| 5 | Closes it. | Shared results go up on phones and the projector; a quiz shows its answer. It can be removed from screens, but not reopened. | `/rooms/<code>, projector` · ClosedSurveyScreens.tsx | [actions.ts:456](../src/app/actions.ts#L456) |
| 6 | Exports totals. | CSV of totals only, never individual answers. | `/rooms/<code>/export/surveys` · export route | [route.ts:18](../src/app/rooms/%5Bcode%5D/export/surveys/route.ts#L18) |

**Rules worth knowing**

- Survey question up to 200 characters (src/lib/limits.ts:19).
- Duplicate makes a new draft from a closed survey.

## Journey 5: Closing a room

- **Who:** The Admin who ran the session
- **Starts when:** The session ends
- **Ends with:** An email with the Q&A, a report, and a CSV

| # | Step | What the system does | Screen | Source |
|---|---|---|---|---|
| 1 | Clicks Close room. | A confirmation warns if live results will be revealed. | `/rooms/<code>` · RoomActions.tsx | [room-actions.ts:42](../src/components/screens/room-actions.ts#L42) |
| 2 | The room closes. | Participation stops, live surveys close, and a snapshot of the visible questions is saved. The link stays readable. | `server action closeRoom` · src/app/actions.ts | [actions.ts:463](../src/app/actions.ts#L463) |
| 3 | Gets the close email. | Sent to the host's verified email: subject "Q&A: &lt;room&gt;", CSV attached, console and public answers links. A failed email never undoes the close; retry is on the console. | `email (Resend)` · CloseEmailStatus.tsx | [close-email.ts:15](../src/lib/close-email.ts#L15) |
| 4 | Reads the report. | Participants, engagement, question counts, upvotes and survey results. | `/rooms/<code>` · RoomReport.tsx | [room-report.ts:8](../src/lib/room-report.ts#L8) |
| 5 | Exports the Q&A. | Streams a CSV of visible questions, with spreadsheet formula escaping. | `/rooms/<code>/export` · export route | [route.ts:10](../src/app/rooms/%5Bcode%5D/export/route.ts#L10) |
| 6 | Reopens or duplicates. | Reopen continues the same session if a slot is free; Duplicate makes a new upcoming room with survey drafts. | `/rooms/<code>` · RoomActions.tsx | [actions.ts:495](../src/app/actions.ts#L495) |

**Rules worth knowing**

- Closing through the API or MCP sends no email (src/lib/host-api.ts:186).
- Closed rooms are stamped for deletion after 30 days, but no job deletes organization rooms yet (src/app/docs/close-a-room/page.tsx).

## Room lifetimes

- **Organization rooms** close when the host closes them, and can be reopened. They are stamped for deletion 30 days after closing, but no job deletes them yet ([close-a-room/page.tsx](../src/app/docs/close-a-room/page.tsx)).
- **Meeting-app rooms** (Zoom, Meet, Slides, ChatGPT) close 48 hours after opening and are deleted 7 days after closing unless the host signs up and keeps them through a keep link ([zoom-policy.ts:9](../src/lib/zoom-policy.ts#L9), [keep/page.tsx:13](../src/app/keep/page.tsx#L13)). This is a sixth journey worth mapping.

## Gaps

- The organization-creation screen is hosted by Clerk, so it isn't in the repo.
- There's no box on the landing page to type a join code.
- Whether the New room dialog takes the host to the new room is inferred; the docs say it does.
- No job deletes closed organization rooms yet.

Related: [surfaces.md](surfaces.md) for every entry point, [architecture.md](architecture.md) for what happens behind each step.
