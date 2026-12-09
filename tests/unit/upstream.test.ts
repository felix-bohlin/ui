import { readFileSync } from "node:fs"
import ts from "typescript"
import { expect, test } from "vitest"
import { upstreamProblems } from "../../src/upstream/check"
import { cases, upstreamBugs } from "../../src/upstream/index"
import type { UpstreamBug } from "../../src/upstream/types"
import { parseTodo } from "../../src/utils/todo"
import * as expectations from "../expectations"
import allowlist from "./framework-diagnostics-allowlist.json"

const engineBugs = Object.entries(expectations.ENGINE_BUGS).flatMap(
  ([engine, reasons]) =>
    reasons.map((reason) => ({
      engine: engine as "firefox" | "webkit",
      name: Object.entries(expectations).find(
        ([, value]) => value === reason,
      )![0],
    })),
)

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
  expect(toolingTests().length).toBeGreaterThan(0)
  expect(
    upstreamProblems(upstreamBugs, {
      cases,
      diagnostics: Object.keys(allowlist),
      engineBugs,
      openTodos,
      toolingTests: toolingTests(),
    }),
  ).toEqual([])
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
      ],
      {
        cases: {
          "firefox-b": ["repro.mjs"],
          "orphan-e": ["index.html"],
          "webkit-a": ["index.html"],
          "webkit-g": ["index.html"],
        },
        diagnostics: ["^here"],
        engineBugs: [
          { engine: "firefox", name: "FIREFOX_C" },
          { engine: "webkit", name: "WEBKIT_A" },
        ],
        openTodos: ["Range: somewhere"],
        toolingTests: ["Vue breaks"],
      },
    ),
  ).toEqual([
    "webkit-a: two entries share this id: give each its own",
    'FIREFOX_C: 0 entries in src/upstream/ track this engine bug of tests/expectations.ts: give it exactly one, with tracks: { engineBug: "FIREFOX_C" }',
    'WEBKIT_A: 2 entries in src/upstream/ track this engine bug of tests/expectations.ts: give it exactly one, with tracks: { engineBug: "WEBKIT_A" }',
    'webkit-a: tracks WEBKIT_A, a webkit bug, so file it on bugs.webkit.org: set tracker.kind to "webkit"',
    '"Vue breaks": 0 entries in src/upstream/ track this test of tests/unit/tooling-bugs.test.ts: give it exactly one, with tracks: { test } set to its title',
    "firefox-b: tracks FIREFOX_B, which ENGINE_BUGS in tests/expectations.ts doesn't list: add it there with a repro in tests/e2e/engines.spec.ts, or remove the entry once the engine has fixed it",
    "firefox-b: an engine bug's test case is one page: name it src/upstream/cases/firefox-b/index.html",
    'nunjucks-c: tracks "Nunjucks gone", which tests/unit/tooling-bugs.test.ts doesn\'t have: track its title, or remove the entry once the dependency has fixed it',
    'nunjucks-c: is "to file" without a test case: add its files in src/upstream/cases/nunjucks-c/',
    'nunjucks-c: is "to file" without steps, expected and actual results: write all three, which the copied report needs',
    'vue-f: tracks the diagnostic "^gone", which tests/unit/framework-diagnostics-allowlist.json doesn\'t allow: track its pattern, or remove the entry once the framework has fixed it',
    'vue-f: is "filed" without the report it belongs to: put that report first in issues',
    'range-d: tracks the TODO item starting "Range: nowhere", which matches 0 open items in TODO.md: quote the start of exactly one, or remove the entry once the item is done',
    'webkit-g: is "to file" and tracks nothing in the repo: record it as an expected failure in tests/expectations.ts or a test in tests/unit/tooling-bugs.test.ts, and track that',
    'src/upstream/cases/orphan-e/: no entry in src/upstream/ has the id "orphan-e": add one, or delete the folder',
  ])
})
