import { readdirSync, readFileSync } from "node:fs"
import postcss from "postcss"
import ts from "typescript"
import { expect, test } from "vitest"
import { ENGINE_GATES } from "../../packages/opui/scripts/features.mjs"
import { patchSubject, upstreamProblems } from "../../src/upstream/check"
import { cases, patches, upstreamBugs } from "../../src/upstream/index"
import { commitOf, diffOf, markdownOf } from "../../src/upstream/render"
import type { UpstreamBug } from "../../src/upstream/types"
import { parseTodo } from "../../src/utils/todo"
import { ENGINE_BUGS } from "../expectations"
import allowlist from "./framework-diagnostics-allowlist.json"

const COMPAT = "packages/opui/css/compat"

const engineGates = () =>
  readdirSync(COMPAT)
    .filter((file) => file.endsWith(".css"))
    .map((file) => `${COMPAT}/${file}`)
    .filter((path) => {
      let gated = false
      postcss
        .parse(readFileSync(path, "utf8"))
        .walkAtRules("supports", (rule) => {
          if (ENGINE_GATES.includes(rule.params)) gated = true
        })
      return gated
    })

const toolingTests = () => {
  const file = ts.createSourceFile(
    "tooling-bugs.test.ts",
    readFileSync(new URL("tooling-bugs.test.ts", import.meta.url), "utf-8"),
    ts.ScriptTarget.Latest,
  )
  const titles: string[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "test" &&
      node.arguments[0] &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      titles.push(node.arguments[0].text)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return titles
}

test("every upstream bug the repo works around has one complete entry in src/upstream/", () => {
  const openTodos = parseTodo(
    readFileSync(new URL("../../TODO.md", import.meta.url), "utf-8"),
  ).sections.flatMap((section) => section.items.map((item) => item.text))
  expect(engineGates().length).toBeGreaterThan(0)
  expect(toolingTests().length).toBeGreaterThan(0)
  expect(
    upstreamProblems(upstreamBugs, {
      cases,
      diagnostics: Object.keys(allowlist),
      engineBugs: ENGINE_BUGS,
      engineGates: engineGates(),
      openTodos,
      patches,
      toolingTests: toolingTests(),
    }),
  ).toEqual([])
})

test("a patch's subject is the pull request's title", () => {
  const head = `From ${"a".repeat(40)} Mon Sep 17 00:00:00 2001\nFrom: A <a@example.com>\n`
  expect(
    patchSubject(`${head}Subject: [PATCH] fix: a long\n subject\n\nBody.\n`),
  ).toBe("fix: a long subject")
  expect(patchSubject(`${head}Subject: [PATCH 1/2] fix: one\n`)).toBe(undefined)
  expect(
    patchSubject(
      `${head}Subject: [PATCH] fix: one\n\n${head}Subject: [PATCH] fix: two\n`,
    ),
  ).toBe(undefined)
})

test("a patch reads as the commit and the changed lines git wrote", () => {
  const sample = [
    `From ${"a".repeat(40)} Mon Sep 17 00:00:00 2001`,
    "From: A Person <a@example.com>",
    "Date: Sun, 20 Dec 2026 08:26:34 +0000",
    "Subject: [PATCH] fix: one",
    " line",
    "",
    "Body text.",
    "",
    "Trailer: yes",
    "---",
    " a.ts | 3 ++-",
    " 1 file changed, 2 insertions(+), 1 deletion(-)",
    "",
    "diff --git a/a.ts b/a.ts",
    "index 1..2 100644",
    "--- a/a.ts",
    "+++ b/a.ts",
    "@@ -10,3 +10,4 @@",
    " keep",
    "-old",
    "+new",
    "+more",
    " end",
    "\\ No newline at end of file",
    "-- ",
    "2.43.0",
    "",
  ].join("\n")
  expect(commitOf(sample)).toEqual({
    author: "A Person",
    body: "Body text.\n\nTrailer: yes",
    date: "Sun, 20 Dec 2026 08:26:34 +0000",
    subject: "fix: one line",
  })
  expect(diffOf(sample)).toEqual([
    {
      additions: 2,
      deletions: 1,
      hunks: [
        {
          header: "@@ -10,3 +10,4 @@",
          lines: [
            { kind: "context", new: 10, old: 10, text: "keep" },
            { kind: "del", old: 11, text: "old" },
            { kind: "add", new: 11, text: "new" },
            { kind: "add", new: 12, text: "more" },
            { kind: "context", new: 13, old: 12, text: "end" },
          ],
        },
      ],
      path: "a.ts",
    },
  ])
  const stored = Object.entries(patches).filter(([name]) =>
    name.endsWith(".patch"),
  )
  expect(stored.length).toBeGreaterThan(0)
  for (const [name, patch] of stored) {
    const files = diffOf(patch)
    const [, changed, added, removed] =
      patch.match(
        / (\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?/,
      ) ?? []
    expect([
      name,
      files.length,
      files.reduce((sum, file) => sum + file.additions, 0),
      files.reduce((sum, file) => sum + file.deletions, 0),
    ]).toEqual([
      name,
      Number(changed),
      Number(added ?? 0),
      Number(removed ?? 0),
    ])
  }
})

test("a report renders as Markdown without raw HTML", () => {
  const html = markdownOf(
    [
      "Use `<select>`.",
      "<script>alert(1)</script>",
      "```vue\n<p>{{ a }}</p>\n```",
      "| a |\n| - |\n| b |",
      "See https://example.com.",
    ].join("\n\n"),
  )
  expect(html).not.toContain("<script")
  expect(html).not.toContain("<select")
  expect(html).toContain('<code class="language-vue">')
  expect(html).toContain("<table>")
  expect(html).toContain('<a href="https://example.com">')
})

test("the upstream check flags a registry out of step with the repo", () => {
  const bug = (fields: Partial<UpstreamBug>): UpstreamBug => ({
    actual: "Broken.",
    expected: "Works.",
    id: "webkit-a",
    impact: "Hurts.",
    issues: [],
    project: "WebKit",
    search: [],
    seenIn: "WebKit 26.6",
    status: "to file",
    steps: ["Open the test case."],
    summary: "It breaks.",
    title: "It breaks",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_A" },
    workaround: "None.",
    ...fields,
  })
  expect(
    upstreamProblems(
      [
        bug({}),
        bug({ tracker: { component: "CSS", kind: "bugzilla" } }),
        bug({ id: "firefox-b", tracks: { engineBug: "FIREFOX_B" } }),
        bug({
          actual: undefined,
          id: "nunjucks-c",
          tracker: { kind: "github", repo: "mozilla/nunjucks" },
          tracks: { test: "Nunjucks gone" },
        }),
        bug({
          id: "vue-f",
          issues: [],
          status: "filed",
          tracker: { kind: "github", repo: "vuejs/core" },
          tracks: { diagnostic: "^gone" },
        }),
        bug({
          id: "range-d",
          status: "needs a repro",
          tracks: { todo: "Range: nowhere" },
        }),
        bug({ id: "webkit-g", tracks: undefined }),
        bug({ id: "webkit-h", status: "needs a repro", tracks: undefined }),
        bug({
          id: "ios-i",
          status: "needs a repro",
          tracks: { engineGate: "packages/opui/css/compat/gone.css" },
        }),
        bug({
          id: "chromium-k",
          status: "fixed upstream",
          tracks: { engineBug: "CHROMIUM_K" },
        }),
        bug({
          id: "ios-j",
          status: "needs a repro",
          tracks: { engineGate: "packages/opui/css/compat/menu.css" },
        }),
        bug({
          id: "chromium-l",
          tracker: { component: "Blink>CSS", kind: "chromium" },
          tracks: { engineBug: "CHROMIUM_L" },
        }),
        bug({
          id: "webkit-m",
          seenIn: "WebKit 26.6.",
          status: "needs a repro",
          tracks: undefined,
        }),
        bug({
          id: "vue-n",
          pullRequest: { base: "main", test: "pnpm test" },
          status: "needs a repro",
          tracker: { kind: "github", repo: "vuejs/core" },
          tracks: undefined,
        }),
        bug({
          id: "webkit-o",
          pullRequest: { base: "main", test: "make test" },
          status: "needs a repro",
          tracks: undefined,
        }),
        bug({
          id: "vue-p",
          pullRequest: { base: "main", test: "pnpm test" },
          status: "needs a repro",
          tracker: { kind: "github", repo: "vuejs/core" },
          tracks: undefined,
        }),
      ],
      {
        cases: {
          "firefox-b": ["repro.mjs"],
          "chromium-l": ["index.html"],
          "orphan-e": ["index.html"],
          "webkit-a": ["index.html"],
          "webkit-g": ["index.html"],
        },
        diagnostics: ["^here"],
        engineBugs: [
          { engine: "chromium", name: "CHROMIUM_K" },
          { engine: "chromium", fixedIn: 158, name: "CHROMIUM_L" },
          { engine: "firefox", name: "FIREFOX_C" },
          { engine: "webkit", name: "WEBKIT_A" },
        ],
        engineGates: ["packages/opui/css/compat/menu.css"],
        openTodos: ["Range: somewhere"],
        patches: {
          "notes.txt": "Notes.",
          "orphan-q.patch": `From ${"a".repeat(40)} Mon Sep 17 00:00:00 2001\nSubject: [PATCH] fix: q\n`,
          "vue-n.patch": `From ${"a".repeat(40)} Mon Sep 17 00:00:00 2001\nSubject: [PATCH] fix: n\n`,
          "vue-p.md": "Fixes it.",
          "vue-p.patch": "--- a/file\n+++ b/file\n",
        },
        toolingTests: ["Vue breaks"],
      },
    ),
  ).toEqual([
    "webkit-a: two entries share this id: give each its own",
    'chromium-k: tracks CHROMIUM_K, a chromium bug, so file it on issues.chromium.org: set tracker.kind to "chromium"',
    'chromium-k: is "fixed upstream", but CHROMIUM_K in tests/expectations.ts has no fixedIn: add the chromium version that fixes it, so its repro expects the failure only in older versions',
    'chromium-l: tracks CHROMIUM_L, whose fixedIn in tests/expectations.ts says chromium 158 fixes it: set status to "fixed upstream"',
    'FIREFOX_C: 0 entries in src/upstream/ track this engine bug of tests/expectations.ts: give it exactly one, with tracks: { engineBug: "FIREFOX_C" }',
    'WEBKIT_A: 2 entries in src/upstream/ track this engine bug of tests/expectations.ts: give it exactly one, with tracks: { engineBug: "WEBKIT_A" }',
    'webkit-a: tracks WEBKIT_A, a webkit bug, so file it on bugs.webkit.org: set tracker.kind to "webkit"',
    '"Vue breaks": 0 entries in src/upstream/ track this test of tests/unit/tooling-bugs.test.ts: give it exactly one, with tracks: { test } set to its title',
    "firefox-b: tracks FIREFOX_B, which no reason in tests/expectations.ts names with an engine: add it to REASONS with its engine and a repro in tests/e2e/engines.spec.ts, or remove the entry once the engine has fixed it",
    "firefox-b: an engine bug's test case is one page: name it src/upstream/cases/firefox-b/index.html",
    'nunjucks-c: tracks "Nunjucks gone", which tests/unit/tooling-bugs.test.ts doesn\'t have: track its title, or remove the entry once the dependency has fixed it',
    'nunjucks-c: is "to file" without a test case: add its files in src/upstream/cases/nunjucks-c/',
    'nunjucks-c: is "to file" without steps, expected and actual results: write all three, which the copied report needs',
    'vue-f: tracks the diagnostic "^gone", which tests/unit/framework-diagnostics-allowlist.json doesn\'t allow: track its pattern, or remove the entry once the framework has fixed it',
    'vue-f: is "filed" without the report it belongs to: put that report first in issues',
    'range-d: tracks the TODO item starting "Range: nowhere", which matches 0 open items in TODO.md: quote the start of exactly one, or remove the entry once the item is done',
    'webkit-g: is "to file" and tracks nothing in the repo: record it as an expected failure in tests/expectations.ts or a test in tests/unit/tooling-bugs.test.ts, and track that',
    "ios-i: tracks the engine gate in packages/opui/css/compat/gone.css, which has no @supports block with a condition from ENGINE_GATES in packages/opui/scripts/features.mjs: track the compat file that has it, or remove the entry once the engine has fixed it",
    "webkit-m: seenIn ends with a period, which the copied report adds: drop it",
    "vue-n: has a pullRequest without its description: write it in src/upstream/patches/vue-n.md",
    'webkit-o: has a pullRequest, which goes to a GitHub repo: set tracker.kind to "github", or remove pullRequest',
    "webkit-o: has a pullRequest without its fix: add it as src/upstream/patches/webkit-o.patch, written by git format-patch",
    "webkit-o: has a pullRequest without its description: write it in src/upstream/patches/webkit-o.md",
    "vue-p: src/upstream/patches/vue-p.patch isn't one commit written by git format-patch, whose subject the page takes as the pull request's title: write it with git format-patch -1",
    "src/upstream/patches/notes.txt: a pull request has a <id>.patch and a <id>.md: rename it, or delete it",
    'src/upstream/patches/orphan-q.patch: no entry in src/upstream/ with the id "orphan-q" has a pullRequest: add one, or delete the file',
    'src/upstream/cases/orphan-e/: no entry in src/upstream/ has the id "orphan-e": add one, or delete the folder',
  ])
})
