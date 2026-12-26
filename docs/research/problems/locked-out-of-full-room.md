---
title: People are locked out of a room that looks half empty
short: Locked out of a “full” room
status: active
first_seen: 2026-12-26
importance: 1
satisfaction_gain: 0.5
revenue_at_stake: 2
premium_customers_feel_it: 0
room_to_differentiate: 0
three_describe_workaround_or_consequence: yes
cause_clear_and_uncontested: yes
ease: 4
---

# People are locked out of a room that looks half empty

## Persona

Free-plan hosts of 85 to 140 people, and organizations above 1,000

## Problem

Attendees see “room full” mid-session. Hosts didn’t expect the limit, and test browsers or second devices use up places.

## What they do today

Asking people to close the page, pairing students on one phone, not publishing the code, upgrading.

## Scoring notes

- **Importance:** People can’t take part at all, sometimes in front of a client.
- **Satisfaction gain:** A paid plan already solves the plain capacity case.
- **Business impact:** Revenue 2: [E-26](../sources.md#e-26) would upgrade to fix it. Mostly Free hosts, so no payer point. Differentiation 0: Slido and Pigeonhole Live also stop free rooms at 100.
- **Confidence:** Limits confirmed in code: 100 and 1,000 ([plan.ts:49](../../../src/lib/plan.ts#L49)). Under 10 customers.
- **Ease:** Warning hosts earlier is small. Raising the limit is a pricing choice.

## Evidence

- [I-08](../sources.md#i-08) Femke J., 2026-11-25
  > I was nervous all morning that it would fill up and lock people out.
- [I-14](../sources.md#i-14) Wanjiru K., 2026-12-09
  > People were saying "room full", and I counted maybe seventy in the hall
- [I-20](../sources.md#i-20) Szymon P., 2026-11-24
  > One hundred is too small for the big ones, we had one hundred and ten registered once.
- [E-26](../sources.md#e-26) Lena F., 2026-12-04
  > around 30 of them told me in the chat that they couldn't get into the Q&A: the page said the room was full. Pretty embarrassing in front of a new client.
- [T-1011](../sources.md#t-1011) Alistair R., 2026-11-19
  > About 100 got in and the rest saw "room full".
- [T-1014](../sources.md#t-1014) Ananya I., 2026-11-23
  > We are evaluating AskOne for company-wide town halls, around 1,500 employees
- [T-1020](../sources.md#t-1020) Lucia F., 2026-12-02
  > About 85 people came, but from around 8:30 several told us they got "room full".
