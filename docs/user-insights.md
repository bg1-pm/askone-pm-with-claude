# User insights

**Headline:** most visitors are the audience, and almost none of them come back as hosts. Back to the [docs index](README.md).

> **Simulated course data.** These numbers come from the Clarity MCP simulator built for the AskOne course. It's a fixed, anonymized three-day snapshot shaped like askone.org traffic, not live Clarity, and its room codes and referrers are invented. Treat every number as an example of the method, not as a fact about AskOne.
>
> Two limits come from the code. Clarity runs with consent denied and no cookies, so every session is one page view and nobody can be followed from page to page ([Clarity.tsx:3](../src/components/Clarity.tsx#L3)). It also doesn't load on embedded pages, so Zoom, Meet and Slides users are missing ([layout.tsx:92](../src/app/layout.tsx#L92)).

## Where the 864 page views go

There were 864 page views, after leaving out 28 bot visits. The grouping of pages is Claude's.

| Pages | Views | Share |
|---|---|---|
| Room pages (audience) | 392 | 45% |
| Host console | 211 | 24% |
| Home page | 120 | 14% |
| Sign-in and sign-up | 72 | 8% |
| Projector | 31 | 4% |
| Pricing | 18 | 2% |
| Docs and other | 20 | 2% |

## 1. The audience is the biggest group, and half of it is on a laptop

**45% of views; 48% of those are on mobile.** Room pages got 392 views: 203 on a PC and 188 on a phone. The product describes the audience as "anyone with a phone and a code" ([AGENTS.md:24](../AGENTS.md#L24)). The data suggests many people join from the laptop they're watching the webinar on.

**So what:** design and test the room page for a laptop beside a video call, not only for a phone.

Clarity: `get-clarity-data` (dimension URL); dashboard query "Traffic on room pages by device".

## 2. Almost no one in the audience goes on to start a room

**1 visit from 392 audience page views.** Every unbranded room page has a "Create your own room — free" link tagged `utm_campaign=loop`. It's AskOne's built-in way to turn audiences into hosts ([RoomBrand.tsx:20](../src/components/kit/RoomBrand.tsx#L20), [RoomBrand.tsx:87](../src/components/kit/RoomBrand.tsx#L87)). One page view arrived through it in three days. Clarity sees the arrival, not the click.

**So what:** the audience-to-host loop is close to zero. Test the offer's wording and placement, and measure clicks directly. This ties to [value-proposition.md#segments](value-proposition.md#segments): the audience never pays, so the loop is how it becomes a buyer.

Clarity: `get-clarity-data` (dimensions Device and URL; Channel and Source, source "room": 1 session).

## 3. Pricing is the most frustrating page, and the most carefully read

**2.5 dead clicks per view, against 0.4 site-wide.** The pricing page had 18 views, 45 dead clicks and 13 rage clicks. 13 of the site's 22 rage clicks came from one pricing visit. Visitors also stay longest here, about 92 active seconds. A possible reason in the code: Clerk's pricing table shows plan cards with prices but no button to a visitor who isn't signed in, and AskOne's Start free button sits below the cards ([pricing/page.tsx:56](../src/app/pricing/page.tsx#L56)).

**So what:** people seem to be trying to pick a plan by clicking the cards. That link to the code is **inferred**, so check a recording before acting on it.

Clarity: `get-clarity-data` (dimension URL); `list-session-recordings` (page /pricing, most dead clicks).

## 4. Hosts work on laptops, and the console has the most dead clicks

**38% of room console views have a dead click.** 84% of room console views are on a PC. Of 114 views of the room console and branding pages, 43 had at least one dead click, the highest share of any busy page. The branding page (Premium logo) appears in 4 of the 7 sessions with the most dead clicks. Across the site, 17.5% of PC views have dead clicks against 6.9% on mobile.

**So what:** Clarity can't say which element was clicked. Next step: watch hosts use the console and branding page and find what looks clickable but isn't.

Clarity: `get-clarity-data` (dimensions URL and Device); dashboard query "Traffic on host console by device"; `list-session-recordings` (page /rooms/, dead clicks).

## 5. The audience mostly watches, and taps votes it can't use

**About 150 s on a room page, 50 of them active.** People leave the page open and watch it update every 5 seconds ([AutoRefresh.tsx:7](../src/components/screens/AutoRefresh.tsx#L7)). Dead clicks cluster on the Answered view: three visits to one room's Answered view made 50 dead clicks and 8 rage clicks. In the code, the vote button is turned off on answered questions ([RoomPage.tsx:516](../src/components/screens/RoomPage.tsx#L516)).

**So what:** people still want to vote on answered questions, or can't tell the button is off. The link to the turned-off button is **inferred**, so confirm it in a recording.

Clarity: `get-clarity-data` (dimension URL); `list-session-recordings` (page /r/, most dead clicks).

---

Session counts and engagement times are Clarity's own. The page groupings, percentages and readings of the code are Claude's. To refresh this page, query Clarity again and replace the numbers, keeping the simulated-data note if the source is still the course simulator.
