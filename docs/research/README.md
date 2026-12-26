# Customer research

Which problems AskOne's customers have, who said so, and how that changes over time. The first edition covers 27 interviews, 36 emails and 30 support tickets from the course's data kit. **They are simulated.** Treat them as real for the exercise, and don't quote them as real customers.

The newest ranking is at the top of [history.md](history.md). The same content is an [interactive artifact](../artifact/README.md#customer-problems) built from these files.

## Files

| File | What it holds |
|---|---|
| [problems/](problems/) | One file per problem: persona, problem, what people do today, scores with reasons, and every quote with its source |
| [sources.md](sources.md) | Every interview, email and ticket, with a link to the original |
| [history.md](history.md) | The ranking at each refresh |
| [business-impact.md](business-impact.md) | Competitors and the value curve behind the business impact scores |
| [summary.md](summary.md) | The headline and cautions at the top of the artifact |

To trace a finding: open the problem, pick a quote, follow its ID to [sources.md](sources.md), and open the original.

## How problems are scored

Priority = impact × confidence × ease, at most 125. The build script does the arithmetic from the front matter of each problem file. Never type a score.

| Part | How | Kind |
|---|---|---|
| Customer value, 0 to 5 | Unique customers × `importance` × `satisfaction_gain`, scaled so the largest problem is 5 | Count is evidence, the rest is judgment |
| Business impact, 0 to 5 | `revenue_at_stake` (0 to 2) + `premium_customers_feel_it` (0 or 1) + `room_to_differentiate` (0 to 2) | Judgment |
| Impact, 0 to 5 | The average of the two above | |
| Confidence, 0 to 5 | One point each: 5 or more customers; 10 or more; 3 or more channels; 3 or more describe a workaround or consequence; cause clear and uncontested | Evidence |
| Ease, 0 to 5 | A first look at the code, not an engineering estimate | Judgment |

- **Importance:** 1 = lost customers, safety or people shut out. 0.8 = the session's purpose fails. 0.6 = repeated manual work or doubt. 0.4 = annoyance. 0.2 = nice to have.
- **Satisfaction gain:** how far today's workarounds fall short, 0 to 1.
- Because customer value is scaled to the largest problem, new voices for the top problem lower the others a little.

## Rules

1. **Ask Brandon before deleting a problem or a source.** That includes merging two problems and setting `status: retired`. The build script stops if a problem file disappears or the number of sources falls.
2. This repository is public. Shorten surnames to an initial, and leave out email addresses, phone numbers and full transcripts. Keep short quotes and a link to the original.
3. Copy quotes word for word. Shorten a quote only by cutting its start or end.
4. Describe problems, not solutions. Merge new evidence into an existing problem when the underlying need is the same.
5. Keep file names stable, because the history links to them. Change `title` and `short` instead.
6. Every source either supports a problem or says why not in the last column of [sources.md](sources.md).
7. When you change a judged score, change its scoring note too, and say so in the history entry.

## Refresh

1. Find interviews, emails, tickets and posts that aren't in [sources.md](sources.md). Compare by link, not by title. If a source can't be read, say so in the history entry; it isn't the same as nothing new.
2. Add a row for each, with the next free ID: `I-` interview, `E-` email, `T-` ticket, `R-` post. If the person is already listed under another ID, put that ID in "Same person as", so they count once.
3. Add quotes under `## Evidence` in the matching problem file, or create a new file with the same sections and front matter.
4. Revisit the scoring notes of the problems that changed.
5. Run `node scripts/build-research.mjs --check`, then `--snapshot YYYY-MM-DD`. Replace the placeholder sentence in the new [history.md](history.md) entry.
6. Read [summary.md](summary.md) against the new ranking, and correct what no longer holds. Any problem new to the top five needs `## Why it is recommended` and `## Find out next`.
7. Build and republish the artifact as [artifact/README.md](../artifact/README.md#customer-problems) describes.
