import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
let dir: string;

const build = (...args: string[]) => {
  const r = spawnSync(process.execPath, [path.join(root, "scripts/build-research.mjs"), "--docs", dir, ...args], { encoding: "utf8" });
  return { ok: r.status === 0, text: r.stdout + r.stderr };
};
const file = (name: string) => path.join(dir, name);
const edit = (name: string, from: string | RegExp, to: string) => {
  const before = readFileSync(file(name), "utf8");
  const after = before.replace(from, to);
  expect(after).not.toBe(before);
  writeFileSync(file(name), after);
};

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "research-"));
  cpSync(path.join(root, "docs/research"), dir, { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("build-research", () => {
  it("builds a complete page from the committed research", () => {
    const out = file("page.html");
    expect(build("--out", out)).toMatchObject({ ok: true });
    const page = readFileSync(out, "utf8");
    expect(page).not.toMatch(/\{\{|undefined|NaN/);
  });

  it("records new evidence and says what moved", () => {
    appendFileSync(file("sources.md"), '| <a id="r-9001"></a>R-9001 | Test P. | Host | Free | 2099-01-01 | 2099-01-02 | [open](https://example.com/post) |  |  |\n');
    const quotes = "\n- [R-9001](../sources.md#r-9001) Test P., 2099-01-01\n  > The winner is never shown.\n";
    appendFileSync(file("problems/quiz-without-winner.md"), quotes);
    expect(build("--out", file("page.html")).text).toContain("Run --snapshot");
    const snapshot = build("--snapshot", "2099-01-02");
    expect(snapshot.text).toMatch(/Sources: \d+, up 1 since/);
    expect(snapshot.text).toMatch(/No quiz winner: rank \d+ to \d+, customers 5 to 6/);
    expect(build("--out", file("page.html")).ok).toBe(true);
    expect(readFileSync(file("page.html"), "utf8")).toContain("post R-9001");
  });

  it("counts a person once across channels", () => {
    const customers = () => build("--check").text.match(/split votes — .*?\((\d+) customers/)?.[1];
    const before = customers();
    expect(before).toBeDefined();
    appendFileSync(file("sources.md"), '| <a id="r-9001"></a>R-9001 | Test P. | Host | Free | 2099-01-01 | 2099-01-02 | [open](https://example.com/post) | I-07 |  |\n');
    appendFileSync(file("problems/shared-question-hidden-by-split-votes.md"), "\n- [R-9001](../sources.md#r-9001) Test P., 2099-01-01\n  > Votes were split.\n");
    expect(customers()).toBe(before);
  });

  it("stops when a problem or a source disappears", () => {
    rmSync(file("problems/quiz-without-winner.md"));
    edit("sources.md", /\| <a id="e-22">.*\n/, "");
    const { ok, text } = build("--check");
    expect(ok).toBe(false);
    expect(text).toContain("quiz-without-winner.md is gone");
    expect(text).toMatch(/lists \d+ sources, but there were/);
  });

  it("names the file when a score or a quote is unusable", () => {
    edit("problems/quiz-without-winner.md", /ease: \d/, "ease: lots");
    expect(build("--check").text).toContain('problems/quiz-without-winner.md: ease is "lots"');
    edit("problems/quiz-without-winner.md", "ease: lots", "ease: 3");
    edit("problems/quiz-without-winner.md", /\[I-\d+\]/, "[I-999]");
    expect(build("--check").text).toContain("quotes I-999, which isn't in sources.md");
  });
});
