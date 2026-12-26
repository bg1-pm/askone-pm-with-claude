---
title: Moderation teams lose track of the questions they must answer
short: Must-answer questions get lost
status: active
first_seen: 2026-12-26
importance: 1
satisfaction_gain: 0.7
revenue_at_stake: 2
premium_customers_feel_it: 1
room_to_differentiate: 1
three_describe_workaround_or_consequence: yes
cause_clear_and_uncontested: yes
ease: 4
---

# Moderation teams lose track of the questions they must answer

## Persona

Moderators and hosts of large, moderated sessions: conferences, all-hands, customer webinars, big lectures

## Problem

Some questions matter whatever their votes: a sponsor, a board member, a customer with an outage, a patient-safety report, a struggling student. They sit low in a fast list, and the only way to mark one, Pin, tells the whole room it is “Up next”. So teams miss them or find them late.

## What they do today

WhatsApp, Slack or Teams back channels, screenshots, private spreadsheets and VIP lists, a paper notebook, a sticky note, one person assigned to watch. Pin is used and regretted ([I-03](../sources.md#i-03), [I-13](../sources.md#i-13), [I-16](../sources.md#i-16), [I-20](../sources.md#i-20), [T-1013](../sources.md#t-1013)). Even with a sheet, [I-08](../sources.md#i-08) answered 17 of 18.

## Why it is recommended

The clear first choice: most customers, all three channels, and real customer harm. It stays in the top five however we nudge the scores.

## Find out next

How do teams decide what counts as must-answer: a person, a topic, or urgency? The stories contain all three.

## Scoring notes

- **Importance:** Customers with outages and safety questions waited 6 to 40 minutes.
- **Satisfaction gain:** Workarounds catch most, not all.
- **Business impact:** Revenue 2: “the kind of thing that costs us customers” ([T-1006](../sources.md#t-1006)). Premium buyers. Differentiation 1: Slido already has labels that are hidden from participants.
- **Confidence:** All five checks pass. The code shows Pin is public ([ModeratedQuestions.tsx:236](../../../src/components/screens/ModeratedQuestions.tsx#L236)).
- **Ease:** A state only moderators see fits the existing question list. It must never leak into the public view.

## Evidence

- [I-02](../sources.md#i-02) Funmilayo A., 2026-11-11
  > If the sponsor's question is not answered, the liaison comes to my table with a face.
- [I-03](../sources.md#i-03) Annika H., 2026-11-13
  > The questions from the board members and from the works council, they must be answered, this is not optional. But they have three votes, and the question about the canteen has two hundred.
- [I-04](../sources.md#i-04) Beatriz C., 2026-11-16
  > And the important ones, like a question about the exam format, sometimes it has two votes and sits down there.
- [I-08](../sources.md#i-08) Femke J., 2026-11-25
  > I want to see them just for us, without the room knowing, I want to say this one matters.
- [I-09](../sources.md#i-09) Meera K., 2026-11-27
  > I must answer her, for me she's the most important, but how will I see?
- [I-10](../sources.md#i-10) Dr. Harriet E., 2026-11-30
  > Last time it took, I timed it, about six minutes from the question appearing to her seeing it.
- [I-13](../sources.md#i-13) Dana F., 2026-12-07
  > We found it twenty-two minutes later because Jess happened to scroll. That's a customer with an outage.
- [I-15](../sources.md#i-15) Inês R., 2026-11-10
  > nobody was watching the new arrivals, so a good question could sit at the bottom for a while.
- [I-16](../sources.md#i-16) Katrin V., 2026-11-12
  > I would like to mark for myself the ones the CEO absolutely must see, without the whole room seeing a flag.
- [I-19](../sources.md#i-19) Naomi P., 2026-11-19
  > Customer care sends me about fifteen names beforehand, so I scan for those
- [I-20](../sources.md#i-20) Szymon P., 2026-11-24
  > I did not want to be rude, so I pinned it. Everybody saw "Up next", the speaker had to answer it
- [I-21](../sources.md#i-21) Mirjam V., 2026-11-26
  > The question about how to read the p-value in the second table, the real one, has three votes, so it sits low.
- [I-23](../sources.md#i-23) Camila O., 2026-12-01
  > So I copy them out of the list into my own spreadsheet with an asterisk and read them to her before the end.
- [I-24](../sources.md#i-24) Njeri M., 2026-12-03
  > At the end the MC said we missed two. Two! That hurts.
- [E-16](../sources.md#e-16) Hugo M., 2026-11-24
  > It had two votes, the list moved so fast that nobody saw it, and we found it after the closing keynote.
- [E-18](../sources.md#e-18) Karen A., 2026-11-18
  > once a question from a sponsor sat in the list for 20 minutes because each of us thought somebody else had it.
- [T-1002](../sources.md#t-1002) Marisol V., 2026-11-03
  > Whatever I added late got lost because the list kept moving.
- [T-1006](../sources.md#t-1006) Ravi M., 2026-11-11
  > Nobody saw it for 25 minutes, and the customer complained to their account manager afterwards.
- [T-1008](../sources.md#t-1008) Fiona M., 2026-11-14
  > I just want to mark the sponsor ones for us so we answer them anyway.
- [T-1010](../sources.md#t-1010) Corinne D., 2026-11-17
  > Last time the CFO of our largest customer asked something and my team found it 40 minutes late.
- [T-1013](../sources.md#t-1013) Stefan K., 2026-11-22
  > so I used Pin on each board member's question as I found it, to keep them sticky for myself so I would not lose them. I did not understand that a pin is shown to everybody as "Up next".
- [T-1018](../sources.md#t-1018) Ilse V., 2026-11-30
  > our sponsors were promised their questions would be answered, and two were missed because the list moves faster than five people can read.
- [T-1023](../sources.md#t-1023) Hyun-woo P., 2026-12-05
  > If a question matters, like an exam date change or a student who says they are struggling, the TA waves and I read the sheet instead of the screen.
- [T-1025](../sources.md#t-1025) Tariq H., 2026-12-07
  > a learner stuck before the capstone deadline, sit lower with 1 or 2 votes.
- [T-1028](../sources.md#t-1028) Mariam H., 2026-12-10
  > I keep losing questions I wanted to come back to.
