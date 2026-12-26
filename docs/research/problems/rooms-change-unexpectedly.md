---
title: Rooms open, close or change when hosts don’t expect it
short: Rooms open or close unexpectedly
status: active
first_seen: 2026-12-26
importance: 0.8
satisfaction_gain: 0.8
revenue_at_stake: 1
premium_customers_feel_it: 1
room_to_differentiate: 0
three_describe_workaround_or_consequence: yes
cause_clear_and_uncontested: no
ease: 3
---

# Rooms open, close or change when hosts don’t expect it

## Persona

Hosts and co-admins of scheduled sessions

## Problem

Rooms don’t open at their start time, or close mid-session, and nobody can see who did it.

## What they do today

Rehearsing the day before, opening from a phone, asking around.

## Scoring notes

- **Importance:** Stops a live session for 10 to 20 minutes.
- **Satisfaction gain:** Little protects against it today.
- **Business impact:** Revenue 1: a paid webinar was hit. Several are Premium hosts. Differentiation 0: not established.
- **Confidence:** The opening is by design: the form says the room “will not open automatically” ([OpenRoomForm.tsx:145](../../../src/components/screens/OpenRoomForm.tsx#L145)). Support treated [T-1009](../sources.md#t-1009) as unexplained. The closures have mixed causes.
- **Ease:** Two separate pieces of moderate work.

## Evidence

- [I-11](../sources.md#i-11) Dominika J., 2026-12-02
  > Last month it did not open at nine, I got a panic call.
- [I-20](../sources.md#i-20) Szymon P., 2026-11-24
  > I set six o'clock and some people saw "this room hasn't opened yet". Ten minutes of panic.
- [I-27](../sources.md#i-27) Yi Ling T., 2026-12-10
  > last time the room closed early and I didn't know who closed it.
- [E-08](../sources.md#e-08) Jake M., 2026-12-04
  > I set the Starts time on my weekly AMA room to 9:00 and expected the room to open by itself.
- [E-14](../sources.md#e-14) Sofia B., 2026-12-04
  > a room was renamed and its moderation was switched off shortly before a client event, and nobody remembers doing it.
- [E-20](../sources.md#e-20) Mark F., 2026-12-04
  > Two of our rooms were closed overnight, and neither I nor my co-host closed them.
- [T-1009](../sources.md#t-1009) Tomás R., 2026-11-16
  > at 9:00 people scanning the QR saw it was not open yet. It opened around 9:12 as far as I can tell
- [T-1017](../sources.md#t-1017) Brandon K., 2026-11-28
  > AND THEN the room closed itself right at the end, the questions became read-only and we couldn't take the last ones live.
