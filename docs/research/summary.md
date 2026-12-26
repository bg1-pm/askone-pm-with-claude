# Summary

The words at the top of the artifact. Values in curly brackets are filled in by the build script, so they can't go stale. Rewrite the sentences around them when the findings change.

## Headline

Moderators lose the questions that matter most

## Lede

That is the biggest problem in AskOne’s customer research. {customers:must-answer-questions-lost} of {people} people described it, from a sponsor left waiting to a customer with an outage found 22 minutes late. We merged {interviews} interviews, {emails} emails and {tickets} support tickets into {problems} problems and ranked them by impact × confidence × ease.

## Small print

Simulated course data, treated as real. No solutions are proposed. Surnames are shortened.

## How firm the top five is

The first two are solid. Places three to eight score between {score:8} and {score:3}, close enough that a small change in judgment reorders them. Treat three, four and five as a shortlist.

## Watch outside the five

Living outside Microsoft Teams ranks number {rank:outside-the-meeting-tool}, yet it is behind the only cancellation where a customer names a product reason ([E-27](sources.md#e-27)) and one stalled rollout ([E-25](sources.md#e-25)). If keeping company accounts is this quarter’s goal, look at it together with the IT and legal checks.

## Cautions

- **Counts aren’t market share.** People who write to support have problems, and the sample wasn’t random.
- **Two problems could be one.** Split votes (5 customers) and logistics repeats (13) overlap in [E-31](sources.md#e-31). We kept them apart because one hides demand and the other is noise.
- **Two voices are second-hand:** [E-34](sources.md#e-34) speaks for two CEOs, [E-07](sources.md#e-07) for a customer.
- **Some blame is misplaced.** Zoom audio, video and venue Wi-Fi failures were pinned on AskOne ([I-05](sources.md#i-05), [I-10](sources.md#i-10), [I-19](sources.md#i-19), [I-25](sources.md#i-25), [I-27](sources.md#i-27), [T-1017](sources.md#t-1017)). We didn’t count them.
- **Some requests already exist.** Approval before display, and duplicating a room ([I-20](sources.md#i-20)), are in the code. Those are discovery problems.
- **One complaint doesn’t match the code.** [T-1028](sources.md#t-1028) says the list jumps, but new questions are held behind a counter ([question-arrivals.ts](../../src/lib/question-arrivals.ts#L1)). Watch a moderator use it.
- **The Drive folder also holds** a Reddit export and a class Q&A export. You asked for interviews, emails and tickets, so neither is counted. The Reddit threads repeat problems already on this list.
