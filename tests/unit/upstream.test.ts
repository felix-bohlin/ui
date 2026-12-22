import { readdirSync, readFileSync } from "node:fs"
import { gunzipSync, inflateSync } from "node:zlib"
import postcss from "postcss"
import ts from "typescript"
import { expect, test } from "vitest"
import { ENGINE_GATES } from "../../packages/opui/scripts/features.mjs"
import { patchSubject, upstreamProblems } from "../../src/upstream/check"
import {
  caseFiles,
  cases,
  issueFormOf,
  patches,
  pullRequestOf,
  sourceOf,
  upstreamBugs,
} from "../../src/upstream/index"
import { linkProblem, reportsText } from "../../src/upstream/reports"
import { siteOf } from "../../src/upstream/trackers"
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

const missingFields = (bug: UpstreamBug) =>
  issueFormOf(bug)
    ?.fields.filter((field) => field.required && !field.value)
    .map((field) => field.label)

test("every entry to file fills each required field of its tracker's form", () => {
  const toFile = upstreamBugs.filter((bug) => bug.status === "to file")
  expect(toFile.length).toBeGreaterThan(0)
  expect(
    Object.fromEntries(toFile.map((bug) => [bug.id, missingFields(bug)])),
  ).toEqual(Object.fromEntries(toFile.map((bug) => [bug.id, []])))
  expect(
    missingFields({
      ...upstreamBugs.find(
        (bug) => bug.id === "vue-optional-prop-runtime-type",
      )!,
      expected: undefined,
      id: "vue-without-a-case",
    }),
  ).toEqual(["Link to minimal reproduction", "What is expected?"])
})

test("a form's link fills in the fields it says it does, within GitHub's URL limit", () => {
  const forms = upstreamBugs.flatMap((bug) =>
    [issueFormOf(bug), pullRequestOf(bug)].filter((form) => form !== undefined),
  )
  expect(
    forms.some((form) => form.fields.some((field) => !field.prefilled)),
  ).toBe(true)
  for (const form of forms) {
    const values = [...new URL(form.url).searchParams.values()]
    expect(form.url.length).toBeLessThanOrEqual(8000)
    for (const field of form.fields) {
      expect(
        values.includes(field.value ?? ""),
        `${form.url}: ${field.label}`,
      ).toBe(field.prefilled)
    }
  }
})

test("a playground link opens the test case's files", () => {
  const linked = upstreamBugs.filter((bug) => bug.playground)
  expect(linked.length).toBeGreaterThan(0)
  for (const bug of linked) {
    const link = issueFormOf(bug)
      ?.fields.map((field) => field.value?.match(/https:\/\/\S+#\S+/)?.[0])
      .find(Boolean)
    const hash = new URL(link ?? "https://example.com/").hash.slice(1)
    const files = Object.fromEntries(
      caseFiles(bug.id).map(({ code, name }) => [name, code]),
    )
    const opened =
      bug.tracker.kind === "github" && bug.tracker.repo === "vuejs/core"
        ? JSON.parse(inflateSync(Buffer.from(hash, "base64")).toString())
        : Object.fromEntries(
            JSON.parse(
              gunzipSync(Buffer.from(hash, "base64url")).toString(),
            ).files.map(
              ({ contents, name }: { contents: string; name: string }) => [
                name,
                contents,
              ],
            ),
          )
    expect(opened, bug.id).toEqual(files)
  }
})

const startScript = (json: string) => {
  const { scripts = {}, stackblitz } = JSON.parse(json)
  const script = stackblitz?.startCommand?.match(/^npm run (\S+)$/)?.[1]
  return script && script in scripts ? script : undefined
}

test("a test case with a package.json starts on StackBlitz with one of its scripts", () => {
  const runnable = Object.keys(cases).filter((id) =>
    cases[id]?.includes("package.json"),
  )
  expect(runnable.length).toBeGreaterThan(0)
  expect(
    runnable.filter(
      (id) =>
        !startScript(
          caseFiles(id).find(({ name }) => name === "package.json")?.code ??
            "{}",
        ),
    ),
  ).toEqual([])
  const scripts = { dev: "vite" }
  expect(
    startScript(
      JSON.stringify({ scripts, stackblitz: { startCommand: "npm run dev" } }),
    ),
  ).toBe("dev")
  expect(startScript(JSON.stringify({ scripts }))).toBe(undefined)
  expect(
    startScript(
      JSON.stringify({
        scripts,
        stackblitz: { startCommand: "npm run build" },
      }),
    ),
  ).toBe(undefined)
})

test("the upstream check flags a registry out of step with the repo", () => {
  const bug = (fields: Partial<UpstreamBug>): UpstreamBug => ({
    actual: "Broken.",
    context: "It hurts.",
    expected: "Works.",
    id: "webkit-a",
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
        bug({ id: "ios-w", project: "iOS Safari", tracks: undefined }),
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
        bug({
          id: "example-r",
          status: "needs a repro",
          tracker: { kind: "github", repo: "example/none" },
          tracks: undefined,
        }),
        bug({
          id: "webkit-s",
          playground: true,
          status: "needs a repro",
          tracks: undefined,
        }),
        bug({
          id: "vue-t",
          tracker: { kind: "github", repo: "vuejs/core" },
          tracks: { diagnostic: "^here" },
        }),
        bug({
          id: "vue-u",
          tracker: { kind: "github", repo: "vuejs/core" },
          tracks: { diagnostic: "^here" },
        }),
        bug({
          id: "vue-v",
          playground: true,
          tracker: { kind: "github", repo: "vuejs/core" },
          tracks: { diagnostic: "^here" },
        }),
      ],
      {
        cases: {
          "firefox-b": ["repro.mjs"],
          "chromium-l": ["index.html"],
          "ios-w": ["index.html"],
          "orphan-e": ["index.html"],
          "vue-t": ["App.vue"],
          "vue-u": ["package.json", "src/App.vue"],
          "vue-v": ["App.vue"],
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
    "example-r: files on github.com/example/none, which has no form in src/upstream/forms.ts: copy the fields of its issue form or template from its .github/ISSUE_TEMPLATE, or a blank issue if it has none, with the part of the entry that goes in each",
    "webkit-s: has playground, but its tracker's form in src/upstream/forms.ts has no playground link: link the test case instead, or add the playground's link format to the form",
    "vue-t: its tracker's form asks for a link to a reproduction that runs, which a folder of files on GitHub isn't: add a package.json to src/upstream/cases/vue-t/ whose stackblitz.startCommand shows the bug, so the link opens it on StackBlitz, or set playground if the form has a playground link",
    "src/upstream/patches/notes.txt: a pull request has a <id>.patch and a <id>.md: rename it, or delete it",
    'src/upstream/patches/orphan-q.patch: no entry in src/upstream/ with the id "orphan-q" has a pullRequest: add one, or delete the file',
    'src/upstream/cases/orphan-e/: no entry in src/upstream/ has the id "orphan-e": add one, or delete the folder',
  ])
})

test("every entry names the registry file it's in", () => {
  for (const bug of upstreamBugs) {
    expect(
      readFileSync(
        new URL(`../../${sourceOf(bug.id)}`, import.meta.url),
        "utf8",
      ),
    ).toContain(`id: "${bug.id}"`)
  }
})

test("a pasted report link is checked against its tracker", () => {
  const hosts = siteOf({ component: "DOM", kind: "bugzilla" }).hosts
  const form = "That's a search or a form: paste the link of the report itself."
  expect(
    linkProblem(hosts, "https://bugzilla.mozilla.org/show_bug.cgi?id=1"),
  ).toBeUndefined()
  expect(linkProblem(hosts, "show_bug.cgi?id=1")).toBe(
    "Paste the whole link, starting with https://.",
  )
  expect(
    linkProblem(
      hosts,
      "https://bugzilla.mozilla.org/buglist.cgi?quicksearch=a",
    ),
  ).toBe(form)
  expect(
    linkProblem(
      hosts,
      "https://bugzilla.mozilla.org/enter_bug.cgi?product=Core",
    ),
  ).toBe(form)
  const github = siteOf({ kind: "github", repo: "vuejs/core" }).hosts
  expect(
    linkProblem(github, "https://github.com/vuejs/core/issues?q=is%3Aissue"),
  ).toBe(form)
  expect(linkProblem(github, "https://github.com/vuejs/core/issues/new")).toBe(
    form,
  )
  expect(
    linkProblem(github, "https://github.com/vuejs/core/compare/main...a:b"),
  ).toBe(form)
  expect(
    linkProblem(github, "https://github.com/vuejs/core/pull/1"),
  ).toBeUndefined()
  expect(linkProblem(hosts, "https://bugs.webkit.org/show_bug.cgi?id=1")).toBe(
    "That link isn't on bugzilla.mozilla.org: check that it's the report you filed or found.",
  )
  expect(
    linkProblem(
      siteOf({ component: "Blink>CSS", kind: "chromium" }).hosts,
      "https://crbug.com/1",
    ),
  ).toBeUndefined()
})

test("the copied reports say what to change in each entry", () => {
  const entry = (status: UpstreamBug["status"], id: string, pull = false) => ({
    firstIssue: "https://bugs.webkit.org/show_bug.cgi?id=9",
    id,
    pull,
    source: "src/upstream/webkit.ts",
    status,
  })
  const { count, text } = reportsText([
    {
      entry: entry("to file", "webkit-a"),
      saved: {
        href: "https://bugs.webkit.org/show_bug.cgi?id=1",
        note: "Asked for a WPT\n\nWrite one",
        status: "to file",
      },
    },
    {
      entry: entry("to file", "webkit-b"),
      saved: {
        existing: true,
        href: " https://bugs.webkit.org/show_bug.cgi?id=2 ",
        status: "to file",
      },
    },
    {
      entry: entry("to comment on", "webkit-c"),
      saved: {
        existing: true,
        href: "https://bugs.webkit.org/show_bug.cgi?id=9#c3",
        status: "to comment on",
      },
    },
    {
      entry: entry("to file", "vue-d", true),
      saved: {
        existing: true,
        href: "https://github.com/vuejs/core/pull/4",
        status: "to file",
      },
    },
    {
      entry: entry("filed", "webkit-e"),
      saved: {
        href: "https://bugs.webkit.org/show_bug.cgi?id=5",
        note: "Fixed in 26.7",
        status: "filed",
      },
    },
    {
      entry: entry("filed", "webkit-f"),
      saved: { href: "https://bugs.webkit.org/", status: "to file" },
    },
    {
      entry: entry("to file", "webkit-g"),
      saved: { href: "not a link", status: "to file" },
    },
    { entry: entry("to file", "webkit-h"), saved: undefined },
  ])
  expect(count).toBe(5)
  expect(text).toBe(
    [
      "src/upstream/ with my reports",
      "",
      "Make each change in its entry and do what each `> ` note asks, then run `pnpm vitest run tests/unit/upstream.test.ts`.",
      "",
      '- `webkit-a` in `src/upstream/webkit.ts`: I filed it as https://bugs.webkit.org/show_bug.cgi?id=1. Put the link first in its `issues` with the note "filed: subscribe and wait for a release with the fix", and set its `status` to "filed".',
      "  > Asked for a WPT",
      "  >",
      "  > Write one",
      '- `webkit-b` in `src/upstream/webkit.ts`: it was already reported as https://bugs.webkit.org/show_bug.cgi?id=2, and I commented there with the report. Put the link first in its `issues` with a note that says how it relates, and set its `status` to "filed".',
      '- `webkit-c` in `src/upstream/webkit.ts`: I commented on https://bugs.webkit.org/show_bug.cgi?id=9, the first of its `issues`, at https://bugs.webkit.org/show_bug.cgi?id=9#c3. Set its `status` to "filed" and mention the comment in that report\'s note.',
      '- `vue-d` in `src/upstream/webkit.ts`: I opened the pull request https://github.com/vuejs/core/pull/4. Put the link first in its `issues` with a note that says it\'s the fix, and set its `status` to "filed".',
      '- `webkit-e` in `src/upstream/webkit.ts`: a note on this "filed" entry:',
      "  > Fixed in 26.7",
    ].join("\n"),
  )
})
