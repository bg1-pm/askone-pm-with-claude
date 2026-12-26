// Builds the "AskOne customer problems" page from docs/research/*.md and the
// template docs/artifact/customer-problems.html. The Markdown is the source of
// truth. This script only counts, scores and lays out what the files say, and
// stops with a message when they contradict each other.
//
//   node scripts/build-research.mjs --check              validate and print the ranking
//   node scripts/build-research.mjs --snapshot 2027-01-04  add a dated entry to history.md
//   node scripts/build-research.mjs --out page.html      write the page
//   --docs <dir>                                         read another research folder
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE = path.join(ROOT, "docs/artifact/customer-problems.html");
const REPO = "https://github.com/bg1-pm/askone-pm-with-claude/blob/main/";
const CHANNELS = { I: "interview", E: "email", T: "ticket", R: "post" };
const CHECKS = ["5 or more customers", "10 or more customers", "Seen in 3 or more channels", "3 or more describe a workaround or consequence", "Cause clear, and customers don’t disagree"];
const RUNS = 10_000;

const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);
const stopOnErrors = () => {
  if (!errors.length) return;
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
};

const { values: args } = parseArgs({
  options: { check: { type: "boolean" }, snapshot: { type: "string" }, out: { type: "string" }, docs: { type: "string" } },
});
if (!args.check && !args.snapshot && !args.out) {
  console.error("Say what to do: --check, --snapshot YYYY-MM-DD or --out <file>.");
  process.exit(1);
}
const DOCS = path.resolve(args.docs ?? path.join(ROOT, "docs/research"));

// ---------- Markdown helpers ----------

const read = (name) => {
  const file = path.join(DOCS, name);
  if (!existsSync(file)) {
    fail(name, "file is missing");
    stopOnErrors();
  }
  return readFileSync(file, "utf8").replace(/\r\n/g, "\n");
};
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The text under `## name`, up to the next heading of the same level. */
function section(text, name, where, required = true) {
  const part = `\n${text}`.split(/\n## /).slice(1).find((p) => p.split("\n", 1)[0].trim() === name);
  const body = part?.slice(part.indexOf("\n") + 1).trim();
  if (!body && required) fail(where, `the section "## ${name}" is missing or empty`);
  return body ?? "";
}

function table(text, where) {
  const rows = text.split("\n").filter((l) => l.startsWith("|")).map((l) => l.replace(/^\||\|\s*$/g, "").split("|").map((c) => c.trim()));
  const [head, , ...body] = rows;
  if (!head || !body.length) {
    fail(where, "the table is missing or empty");
    return { head: [], body: [] };
  }
  for (const r of body) if (r.length !== head.length) fail(where, `the row "${r[0]}" has ${r.length} cells, not ${head.length}`);
  return { head, body };
}

const bullets = (text) => text.split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2));

// ---------- Read the files ----------

const sources = new Map();
for (const cells of table(read("sources.md"), "sources.md").body) {
  const [idCell, name = "", role = "", plan = "", date = "", added = "", original = "", same = "", unmatched = ""] = cells;
  const id = idCell.replace(/<[^>]+>/g, "").trim();
  const url = original.match(/\((https:\/\/[^)\s]+)\)/)?.[1];
  if (!/^[IETR]-\d+$/.test(id)) fail("sources.md", `"${id}" is not an ID like I-01, E-01, T-1001 or R-01`);
  if (!idCell.includes(`id="${id.toLowerCase()}"`)) fail("sources.md", `${id} has no matching anchor, so links to it break`);
  if (sources.has(id)) fail("sources.md", `${id} appears twice`);
  if (!url) fail("sources.md", `${id} has no https link to the original`);
  if (/@/.test(cells.join(" "))) fail("sources.md", `${id} contains an @, and this repository is public`);
  for (const d of [date, added]) if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) fail("sources.md", `${id} has the date "${d}", not YYYY-MM-DD`);
  sources.set(id, { id, name, role, plan, date, added, url: url ?? "", same, unmatched });
}
for (const s of sources.values()) if (s.same && !sources.has(s.same)) fail("sources.md", `${s.id} is the same person as ${s.same}, which isn't listed`);
const person = (id) => sources.get(id)?.same || id;

/** Inline Markdown to HTML. Repo-relative links become page, Drive or GitHub links. */
function inline(text, where) {
  const href = (target) => {
    if (target.startsWith("https://")) return target;
    const src = target.match(/sources\.md#([a-z]-\d+)$/)?.[1].toUpperCase();
    if (src) {
      if (!sources.has(src)) fail(where, `links to ${src}, which isn't in sources.md`);
      return sources.get(src)?.url ?? "";
    }
    const problem = target.match(/([\w-]+)\.md$/)?.[1];
    if (problem && existsSync(path.join(DOCS, "problems", `${problem}.md`))) return `#p-${problem}`;
    const code = target.match(/^(?:\.\.\/)+((?:src|docs|tests|scripts)\/[^#]+)(#.*)?$/);
    if (code && existsSync(path.join(ROOT, code[1]))) return `${REPO}${code[1]}${code[2] ?? ""}`;
    fail(where, `can't resolve the link "${target}"`);
    return "";
  };
  return escape(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, target) => `<a href="${href(target)}">${label}</a>`)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}

function readProblem(file) {
  const where = `problems/${file}`;
  const text = read(where);
  const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  if (!front) {
    fail(where, "the front matter between --- lines is missing");
    return null;
  }
  const meta = Object.fromEntries(front.split("\n").map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  const number = (key, min, max) => {
    const n = Number(meta[key]);
    if (!meta[key] || !Number.isFinite(n) || n < min || n > max) fail(where, `${key} is "${meta[key] ?? ""}", and must be a number from ${min} to ${max}`);
    return n;
  };
  const yesNo = (key) => {
    if (!["yes", "no"].includes(meta[key])) fail(where, `${key} must be yes or no`);
    return meta[key] === "yes";
  };
  if (!meta.title || !meta.short) fail(where, "title and short are both needed");
  if (!["active", "retired"].includes(meta.status)) fail(where, "status must be active or retired");
  const quotes = [];
  const evidence = section(text, "Evidence", where).split("\n").filter(Boolean);
  for (let i = 0; i < evidence.length; i += 2) {
    const m = evidence[i].match(/^- \[([IETR]-\d+)\]\(\.\.\/sources\.md#([a-z]-\d+)\) (.+), \d{4}-\d{2}-\d{2}$/);
    const quote = evidence[i + 1]?.match(/^ {2}> (.+)$/)?.[1];
    if (!m || !quote) {
      fail(where, `can't read the evidence near "${evidence[i].slice(0, 60)}"`);
      break;
    }
    const src = sources.get(m[1]);
    if (!src) fail(where, `quotes ${m[1]}, which isn't in sources.md`);
    else if (src.name !== m[3]) fail(where, `${m[1]} is ${src.name} in sources.md, but ${m[3]} here`);
    if (m[2].toUpperCase() !== m[1]) fail(where, `${m[1]} links to ${m[2]}`);
    quotes.push({ id: m[1], quote });
  }
  const notes = Object.fromEntries(bullets(section(text, "Scoring notes", where)).map((b) => b.match(/^\*\*(.+?):\*\* (.+)$/)?.slice(1) ?? [b, ""]));
  for (const n of ["Importance", "Satisfaction gain", "Business impact", "Confidence", "Ease"]) if (!notes[n]) fail(where, `the scoring note "${n}" is missing`);
  const ids = [...new Set(quotes.map((q) => q.id))];
  const customers = new Set(ids.map(person)).size;
  const checks = [customers >= 5, customers >= 10, new Set(ids.map((i) => i[0])).size >= 3, yesNo("three_describe_workaround_or_consequence"), yesNo("cause_clear_and_uncontested")];
  return {
    slug: file.replace(/\.md$/, ""), where, meta, quotes, notes, ids, customers, checks,
    importance: number("importance", 0, 1), gain: number("satisfaction_gain", 0, 1),
    business: number("revenue_at_stake", 0, 2) + number("premium_customers_feel_it", 0, 1) + number("room_to_differentiate", 0, 2),
    ease: number("ease", 0, 5), confidence: checks.filter(Boolean).length,
    persona: section(text, "Persona", where), problem: section(text, "Problem", where), today: section(text, "What they do today", where),
    why: section(text, "Why it is recommended", where, false), next: section(text, "Find out next", where, false),
  };
}

const all = readdirSync(path.join(DOCS, "problems")).filter((f) => f.endsWith(".md")).sort().map(readProblem).filter(Boolean);
stopOnErrors();
const active = all.filter((p) => p.meta.status === "active");

// ---------- Score ----------

/** customer value (0-5) and business impact (0-5) average to impact; score = impact × confidence × ease. */
function score(list) {
  const raw = list.map((p) => p.customers * p.importance * p.gain);
  const max = Math.max(...raw);
  return list.map((p, i) => {
    const value = (5 * raw[i]) / max;
    const impact = (value + p.business) / 2;
    return { raw: raw[i], value, impact, total: impact * p.confidence * p.ease };
  });
}
const base = score(active);
const ranked = active.map((p, i) => ({ ...p, ...base[i] })).sort((a, b) => b.total - a.total || a.slug.localeCompare(b.slug));
ranked.forEach((p, i) => (p.rank = i + 1));

/** How often each problem stays in the top five when every judged score moves up or down a step. Seeded, so reruns agree. */
function topFiveChance() {
  let seed = 7;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const nudge = (v, step, min, max) => Math.max(min, Math.min(max, v + step * (Math.floor(random() * 3) - 1)));
  const hits = ranked.map(() => 0);
  for (let run = 0; run < RUNS; run++) {
    const scores = score(ranked.map((p) => ({
      customers: p.customers, importance: nudge(p.importance, 0.2, 0.2, 1), gain: nudge(p.gain, 0.2, 0.1, 0.9),
      business: nudge(p.business, 1, 0, 5), confidence: nudge(p.confidence, 1, 1, 5), ease: nudge(p.ease, 1, 1, 5),
    })));
    scores.map((s, i) => [s.total, i]).sort((a, b) => b[0] - a[0]).slice(0, 5).forEach(([, i]) => hits[i]++);
  }
  return hits.map((h) => Math.round((100 * h) / RUNS));
}

// ---------- History ----------

const historyText = read("history.md");
function readHistory(text) {
  return text.split(/\n## (?=\d{4}-\d{2}-\d{2}\n)/).slice(1).map((entry) => {
    const date = entry.slice(0, 10);
    const rows = table(entry, `history.md ${date}`).body.map((r) => ({
      rank: Number(r[0]), slug: r[1].match(/problems\/([\w-]+)\.md/)?.[1], short: r[1].match(/\[([^\]]+)\]/)?.[1], customers: Number(r[2]), total: Number(r[6]),
    }));
    return { date, rows, sources: Number(entry.match(/^Sources: (\d+)$/m)?.[1]), notes: entry.slice(10).split(/\n(?=Sources: |\|)/)[0].trim() };
  });
}
let history = readHistory(historyText);

// Problems and sources never disappear quietly. Retire a problem with Brandon's yes; its file stays.
for (const h of history) for (const r of h.rows) if (!all.some((p) => p.slug === r.slug)) fail("history.md", `"${r.short}" was listed on ${h.date}, but problems/${r.slug}.md is gone. Restore it: deleting needs Brandon's yes`);
if (history[0] && sources.size < history[0].sources) fail("sources.md", `lists ${sources.size} sources, but there were ${history[0].sources} on ${history[0].date}. Restore them: deleting needs Brandon's yes`);
const used = new Set(active.flatMap((p) => p.ids));
for (const s of sources.values()) {
  if (!used.has(s.id) && !s.unmatched) fail("sources.md", `${s.id} supports no problem and gives no reason in the last column`);
}
stopOnErrors();

const historyTable = () => [
  `Sources: ${sources.size}`, "", "| Rank | Problem | Customers | Impact | Confidence | Ease | Score |", "|---|---|---|---|---|---|---|",
  ...ranked.map((p) => `| ${p.rank} | [${p.meta.short}](problems/${p.slug}.md) | ${p.customers} | ${p.impact.toFixed(2)} | ${p.confidence} | ${p.ease} | ${p.total.toFixed(1)} |`),
].join("\n");

if (args.snapshot) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(args.snapshot)) fail("--snapshot", "needs a date like 2027-01-04");
  if (history[0] && args.snapshot <= history[0].date) fail("history.md", `already has an entry for ${history[0].date}; a new one must be later`);
  stopOnErrors();
  const entry = `\n## ${args.snapshot}\n\nWrite one or two sentences here: what arrived, and what it changed.\n\n${historyTable()}\n`;
  const at = historyText.search(/\n## \d{4}/);
  const next = at < 0 ? `${historyText.trimEnd()}\n${entry}` : historyText.slice(0, at) + entry + historyText.slice(at);
  writeFileSync(path.join(DOCS, "history.md"), next);
  history = readHistory(next);
}

const sum = (h) => h.rows.map((r) => `${r.rank}:${r.slug}:${r.customers}:${r.total}`).join();
const current = readHistory(`\n## 0000-00-00\n\n${historyTable()}`)[0];
const stale = !history[0] || sum(history[0]) !== sum(current) || history[0].sources !== sources.size;

/** What moved between the two newest history entries, as Markdown lines. */
function changes() {
  const [now, before] = history;
  if (!before) return null;
  const was = new Map(before.rows.map((r) => [r.slug, r]));
  const top = (h) => h.rows.filter((r) => r.rank <= 5);
  const lines = [];
  const entered = top(now).filter((r) => !top(before).some((b) => b.slug === r.slug));
  const left = top(before).filter((r) => !top(now).some((n) => n.slug === r.slug));
  const link = (r) => `[${r.short}](problems/${r.slug}.md)`;
  if (entered.length || left.length) lines.push(`**The top five changed.** In: ${entered.map(link).join(", ")}. Out: ${left.map(link).join(", ")}.`);
  else if (top(now).some((r, i) => r.slug !== top(before)[i].slug)) lines.push(`**Same top five, new order:** ${top(now).map(link).join(", ")}.`);
  else lines.push("**The top five didn’t change.**");
  lines.push(`**Sources:** ${now.sources}, up ${now.sources - before.sources} since ${before.date}.`);
  for (const r of now.rows) {
    const b = was.get(r.slug);
    if (!b) lines.push(`**New problem:** ${link(r)}, ranked ${r.rank} with ${r.customers} customer${r.customers === 1 ? "" : "s"}.`);
    else if (b.rank !== r.rank || b.customers !== r.customers) lines.push(`${link(r)}: rank ${b.rank} to ${r.rank}, customers ${b.customers} to ${r.customers}, score ${b.total} to ${r.total}.`);
  }
  for (const r of before.rows) if (!now.rows.some((n) => n.slug === r.slug)) lines.push(`**Retired:** ${r.short}.`);
  return lines;
}

const words = (n) => (n < 10 ? ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] : String(n));
const plainChanges = changes()?.map((l) => l.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, ""));

if (args.check || args.snapshot) {
  for (const p of ranked) console.log(`${String(p.rank).padStart(2)}. ${p.meta.short} — ${p.total.toFixed(1)} (${p.customers} customers, impact ${p.impact.toFixed(2)}, confidence ${p.confidence}, ease ${p.ease})`);
  console.log(`\n${sources.size} sources, ${ranked.length} active problems.`);
  console.log(plainChanges ? plainChanges.join("\n") : "Only one history entry, so there is nothing to compare yet.");
  if (stale) console.log("\nThe scores or sources differ from the newest history entry. Run --snapshot with today's date.");
}
if (!args.out) process.exit(0);
if (stale) fail("history.md", "the newest entry doesn't match the current scores. Run --snapshot YYYY-MM-DD first");
stopOnErrors();

// ---------- Page ----------

const chance = topFiveChance();
const one = (n) => n.toFixed(1);
const srcLink = (id, label = id) => `<a href="${sources.get(id).url}">${escape(label)}</a>`;
const type = (id) => CHANNELS[id[0]];
const list = (items, where) => `<ul>${items.map((b) => `<li>${inline(b, where)}</li>`).join("")}</ul>`;
const mix = (p) => {
  const counts = {};
  for (const id of p.ids) counts[type(id)] = (counts[type(id)] ?? 0) + 1;
  return Object.entries(counts).map(([t, n]) => `${n} ${t}${n > 1 ? "s" : ""}`).join(", ");
};
const byline = (s) => (s.role ? `${s.name}, ${/^[A-Z]{2}/.test(s.role) ? s.role : s.role.toLowerCase()}` : s.name);

const bars = ranked.map((p) => `<a class="bar${p.rank <= 5 ? " top" : ""}" href="#p-${p.slug}"><span class="bl">${p.rank}. ${escape(p.meta.short)}</span><span class="bt"><i style="width:${((p.total / ranked[0].total) * 100).toFixed(1)}%"></i></span><b>${Math.round(p.total)}</b><small>${p.customers} customers</small></a>`).join("");

const card = (p, i) => {
  const md = (t) => inline(t, p.where);
  return `<article class="prob${p.rank <= 5 ? " top" : ""}" id="p-${p.slug}"><header><span class="rk">${p.rank}</span><div><h3>${escape(p.meta.title)}</h3><p class="per">${md(p.persona)}</p></div><div class="ice"><b>${Math.round(p.total)}</b><small>of 125</small></div></header>
<p>${md(p.problem)}</p><p><b>What they do today:</b> ${md(p.today)}</p>${p.next && p.rank <= 5 ? `<p class="next"><b>Find out next:</b> ${md(p.next)}</p>` : ""}
<dl class="sc"><div><dt>Impact</dt><dd><b>${one(p.impact)}</b> <small>of 5</small></dd></div><div><dt>Confidence</dt><dd><b>${p.confidence}</b> <small>of 5</small></dd></div><div><dt>Ease</dt><dd><b>${p.ease}</b> <small>of 5</small></dd></div><div><dt>Customers</dt><dd><b>${p.customers}</b> <small>${mix(p)}</small></dd></div></dl>
<details><summary>How it was scored</summary><ul class="how">
<li><b>Customer value ${one(p.value)} of 5:</b> ${p.customers} customers <i class="ev">evidence</i> × importance ${p.importance} × satisfaction gain ${p.gain} <i class="ju">judgment</i> = ${one(p.raw)}, scaled so the largest problem is 5. ${md(p.notes.Importance)} ${md(p.notes["Satisfaction gain"])}</li>
<li><b>Business impact ${p.business} of 5</b> <i class="ju">judgment</i>: ${md(p.notes["Business impact"])}</li>
<li><b>Confidence ${p.confidence} of 5</b> <i class="ev">evidence</i>: ${CHECKS.map((c, n) => `${p.checks[n] ? "✓" : "✗"} ${c}`).join("; ")}. ${md(p.notes.Confidence)}</li>
<li><b>Ease ${p.ease} of 5</b> <i class="ju">judgment</i>: ${md(p.notes.Ease)}</li>
<li><b>Stability:</b> in the top five in ${chance[i]}% of 10,000 runs with the scores nudged up or down.</li></ul></details>
<details${i === 0 ? " open" : ""}><summary>All ${p.quotes.length} quotes and sources</summary><ul class="qs">${p.quotes.map(({ id, quote }) => `<li><q>${escape(quote)}</q><span>${srcLink(id, byline(sources.get(id)))} · ${type(id)} ${id}</span></li>`).join("")}</ul></details></article>`;
};

for (const p of ranked.slice(0, 5)) if (!p.why || !p.next) fail(p.where, 'is in the top five, so it needs "## Why it is recommended" and "## Find out next"');

const channel = (letter) => [...sources.keys()].filter((id) => id.startsWith(letter)).length;
const summary = read("summary.md");
const fill = (text) => text.replace(/\{(\w+)(?::([\w-]+))?\}/g, (token, key, arg) => {
  const bySlug = ranked.find((p) => p.slug === arg);
  const byRank = ranked[Number(arg) - 1];
  const value = {
    sources: () => sources.size, interviews: () => channel("I"), emails: () => channel("E"), tickets: () => channel("T"), posts: () => channel("R"), problems: () => ranked.length,
    people: () => [...sources.values()].filter((s) => !s.same && !/\bexcluded\b/i.test(s.unmatched)).length,
    customers: () => bySlug?.customers, rank: () => bySlug && words(bySlug.rank), score: () => byRank && Math.round(byRank.total),
  }[key]?.();
  if (value === undefined) fail("summary.md", `can't fill in ${token}`);
  return String(value);
});
const sum1 = (name) => inline(fill(section(summary, name, "summary.md")), "summary.md");

// Value curve
const biz = read("business-impact.md");
const BIZ = "business-impact.md";
const curve = table(section(biz, "Value curve", BIZ), `${BIZ} value curve`);
const rivals = curve.head.slice(4);
const needs = curve.body.map(([name, label, importance, satisfaction, ...cells]) => ({
  name, label: label.split(" / "), importance: Number(importance), satisfaction: Number(satisfaction),
  cells: cells.map((c, n) => {
    const m = c.match(/^(\d+): (.+)$/);
    if (!m || Number(m[1]) > 100) fail(BIZ, `"${name}" for ${rivals[n]} must look like "65: source", from 0 to 100`);
    return { score: Number(m?.[1]), note: m?.[2] ?? "" };
  }),
}));
if (rivals.length > 5) fail(BIZ, "the chart has colours for five columns at most");
const [W, H] = [1000, 330];
const x = (a) => Math.round(70 + (a * (W - 140)) / Math.max(1, needs.length - 1));
const y = (v) => Math.round(H - 20 - (v * (H - 45)) / 100);
const lines = rivals.map((name, n) => {
  const main = n === 0;
  const points = needs.map((f, a) => `${x(a)},${y(f.cells[n].score)}`).join(" ");
  return `<polyline points="${points}" fill="none" stroke="var(--c${n})" stroke-width="${main ? 5 : 2.5}"${n === 4 ? ' stroke-dasharray="7 6"' : ""}/>${needs.map((f, a) => `<circle cx="${x(a)}" cy="${y(f.cells[n].score)}" r="${main ? 7 : 4.5}" fill="var(--c${n})"><title>${escape(name)}: ${f.cells[n].score} of 100</title></circle>`).join("")}`;
}).reverse().join("");
const svg = `<svg viewBox="0 0 ${W} ${H + 58}" role="img" aria-label="Value curve. ${escape(section(biz, "Headline", BIZ))}">${[0, 25, 50, 75, 100].map((v) => `<line x1="50" x2="${W - 50}" y1="${y(v)}" y2="${y(v)}" class="gr"/><text x="42" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join("")}${lines}${needs.map((f, a) => `<text x="${x(a)}" y="${H + 18}" text-anchor="middle">${escape(f.label[0])}<tspan x="${x(a)}" dy="19">${escape(f.label[1] ?? "")}</tspan></text>`).join("")}</svg>`;
const curveTable = `<tr><th class="name">What the segment needs</th><th>Opportunity, 0–1</th>${rivals.map((r) => `<th>${escape(r)}</th>`).join("")}</tr>${needs.map((f) => `<tr><td class="name"><b>${escape(f.name)}</b></td><td>${f.importance} × (1 − ${f.satisfaction}) = <b>${(f.importance * (1 - f.satisfaction)).toFixed(2)}</b></td>${f.cells.map((c) => `<td><b>${c.score}</b><small>${escape(c.note)}</small></td>`).join("")}</tr>`).join("")}`;

const diff = changes();
const unmatched = [...sources.values()].filter((s) => s.unmatched);
const slots = {
  headline: sum1("Headline"),
  lede: `<p class="lede">${sum1("Lede")}</p>`,
  small_print: `<p class="fine">${sum1("Small print")} Updated ${history[0].date}.</p>`,
  problem_count: ranked.length,
  bars,
  firmness: `<p>${sum1("How firm the top five is")}</p>`,
  top5: ranked.slice(0, 5).map((p) => `<li><a href="#p-${p.slug}">${escape(p.meta.title)}</a><span>${inline(p.why, p.where)}</span></li>`).join(""),
  watch: `<p><b>Watch outside the five:</b> ${sum1("Watch outside the five")}</p>`,
  cards: ranked.map(card).join("\n"),
  changes: `${diff ? `<p class="fine">${history[1].date} to ${history[0].date}</p>` : ""}<p>${inline(history[0].notes, "history.md")}</p>${diff ? list(diff, "history.md") : ""}`,
  curve_headline: inline(section(biz, "Headline", BIZ), BIZ),
  segment: inline(section(biz, "Segment", BIZ), BIZ),
  legend: rivals.map((r, n) => `<span><i style="background:var(--c${n})"></i>${escape(r)}</span>`).join(""),
  curve: svg,
  reading: list(bullets(section(biz, "What the curve says", BIZ)), BIZ),
  uncertain: list(bullets(section(biz, "Least certain, so test first", BIZ)), BIZ),
  curve_table: curveTable,
  competitors: table(section(biz, "Competitors and substitutes", BIZ), `${BIZ} competitors`).body.map((r) => `<tr>${r.map((c, a) => (a ? `<td>${inline(c, BIZ)}</td>` : `<td class="name"><b>${inline(c, BIZ)}</b></td>`)).join("")}</tr>`).join(""),
  price_note: `<p class="fine">${inline(biz.match(/^Built with[^\n]*?\. (Competitor pages[^\n]+)$/m)?.[1] ?? "", BIZ)} ${inline(section(biz, "Price note", BIZ), BIZ)}</p>`,
  score_table: ranked.map((p, i) => `<tr${p.rank <= 5 ? ' class="t5"' : ""}><td class="name"><a href="#p-${p.slug}">${p.rank}. ${escape(p.meta.short)}</a></td><td>${p.customers}</td><td>${one(p.value)}</td><td>${p.business}</td><td>${one(p.impact)}</td><td>${p.confidence}</td><td>${p.ease}</td><td><b>${Math.round(p.total)}</b></td><td>${chance[i]}%</td></tr>`).join(""),
  cautions: list(bullets(section(summary, "Cautions", "summary.md")), "summary.md"),
  unmatched_count: unmatched.length,
  unmatched: unmatched.map((s) => `<li>${escape(s.unmatched)} <span>${escape(s.name)}, ${srcLink(s.id)}</span></li>`).join(""),
  source_count: sources.size,
  quote_count: ranked.reduce((n, p) => n + p.quotes.length, 0),
  source_rows: [...sources.values()].map((s) => `<tr><td>${srcLink(s.id)}</td><td class="name">${escape(s.name)}</td><td>${escape(s.role)}</td><td>${escape(s.plan)}</td><td>${ranked.filter((p) => p.ids.includes(s.id)).map((p) => `<a href="#p-${p.slug}">${p.rank}</a>`).join(", ") || "None"}</td></tr>`).join(""),
};
const page = readFileSync(TEMPLATE, "utf8").replace(/\{\{(\w+)\}\}/g, (token, key) => {
  if (!(key in slots)) fail("docs/artifact/customer-problems.html", `has the unknown slot ${token}`);
  return String(slots[key]);
});
stopOnErrors();
writeFileSync(path.resolve(args.out), page);
console.log(`Wrote ${args.out} (${page.length} characters).`);
