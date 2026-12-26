# Interactive pages (claude.ai artifacts)

This folder holds the source of two artifacts:

- [product-guide.html](product-guide.html), described below.
- [customer-problems.html](customer-problems.html), a template. See [Customer problems](#customer-problems).

## Product guide

[product-guide.html](product-guide.html) is the source of the interactive claude.ai artifact **AskOne value proposition**. It's a single HTML page with seven tabs that match the docs in this folder's parent. Back to the [docs index](../README.md).

- Artifact: https://claude.ai/artifact/XGTbsT9kebtUSFuTwVe9hT (private to its owner until shared)
- Artifact slug: `f51ab5bd-981a-44c3-b26e-ea5a08f85812`
- Saved from version `1797608941-68a6` on 2026-12-18

### Where each tab's content lives

| Tab | Doc | In the HTML |
|---|---|---|
| Value proposition | [value-proposition.md](../value-proposition.md) | arrays `P`, `J`, `F` (segments, jobs, features), `C`, `B`, `G` (claims, bets, gaps) |
| User journeys | [flows.md](../flows.md) | array `JR` |
| Surfaces | [surfaces.md](../surfaces.md) | array `SF`, plus the "which one when" card in `#t-surfaces` |
| System design | [architecture.md](../architecture.md) | arrays `CP`, `FL`, `EN`, `SGP` |
| System, simply | [architecture-simple.md](../architecture-simple.md) | arrays `N1`, `N2`, `N3` (drawn with Rough.js) |
| Mermaid | [architecture-simple.md](../architecture-simple.md) | object `MM` |
| User insights | [user-insights.md](../user-insights.md) | array `IB` and the `#t-insights` section |

Every source link in the page points at commit `ee8d826` through the `R` constant at the top of the script. Change `R` when the docs move to a newer commit.

### Refresh the artifact

Ask Claude something like: *"Refresh the AskOne product guide artifact from docs/."* The steps:

1. Read the docs in `docs/` and compare them with the data arrays in `product-guide.html`.
2. Update the arrays and text in `product-guide.html` to match the docs. Keep the layout, styles and script as they are.
3. Get the live version with `get_artifact` for the slug above, and read it. If someone changed the artifact after this file was saved, merge their change into `product-guide.html` first.
4. Republish `product-guide.html` as `index.html` to the same slug with `publish_files`, using the live version as `base_version`.
5. Commit the updated `product-guide.html` and update the "Saved from version" line above.

Docs are the source of truth. If the page and a doc disagree, fix the doc first (with its source link), then the page.

## Customer problems

[customer-problems.html](customer-problems.html) is the template for the artifact **AskOne customer problems**. It has the layout, styles, script and scoring rules, with slots such as `{{top5}}` where the content goes. The content lives in [docs/research/](../research/README.md), and `scripts/build-research.mjs` puts the two together.

- Artifact: https://claude.ai/artifact/TKhf4srEW4ysc25fJxf6vn (private to its owner until shared)
- Artifact slug: `d52a0c61-fbfa-40ee-8bec-733b1067ac63`

Don't put findings in the template. Change the Markdown, then run:

```bash
node scripts/build-research.mjs --check
node scripts/build-research.mjs --out /tmp/customer-problems/index.html
```

Republish that file as `index.html` to the same slug, using the live version as `base_version`. If someone edited the artifact itself since the last refresh, move their change into the Markdown or the template first. The built page isn't committed, because it can always be rebuilt.
