import { readdirSync, readFileSync } from "node:fs"
import ts from "typescript"
import { describe, expect, test } from "vitest"
import config from "../../playwright.config"
import { load, stale } from "../../scripts/ledgers.mjs"

const E2E = "tests/e2e"
const RAISED = "tests/e2e/raised-timeouts.json"

const OFFLINE = { bypass: "localhost,127.0.0.1", server: "http://127.0.0.1:9" }

type ProxyConfig = {
  projects?: { name?: string; use?: { proxy?: unknown } }[]
  use?: { proxy?: unknown }
}

const offlineProblems = ({ projects = [], use }: ProxyConfig) =>
  projects
    .filter(
      (project) =>
        JSON.stringify(project.use?.proxy ?? use?.proxy) !==
        JSON.stringify(OFFLINE),
    )
    .map(
      ({ name }) =>
        `the ${name} project of playwright.config.ts can reach hosts other than localhost. Set use.proxy to ${JSON.stringify(OFFLINE)}, which refuses them, so a test that reaches the network fails locally as it does in CI, where its made-up hosts don't resolve. Route what a test loads with page.route(), and download from a data: URL, since WebKit and Chromium download outside the routes.`,
    )

const callsOf = (name: string, source: string) => {
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest)
  const calls: ts.CallExpression[] = []
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) calls.push(node)
    ts.forEachChild(node, visit)
  }
  visit(file)
  return calls.map((call) => ({
    name: ts.isPropertyAccessExpression(call.expression)
      ? call.expression.name.text
      : call.expression.getText(file),
    url: call.arguments[0],
  }))
}

const blank = (url?: ts.Expression) =>
  url !== undefined &&
  (ts.isStringLiteral(url) || ts.isNoSubstitutionTemplateLiteral(url)) &&
  url.text === "about:blank"

const isText = (node: ts.Node) =>
  ts.isStringLiteral(node) ||
  ts.isNoSubstitutionTemplateLiteral(node) ||
  ts.isTemplateExpression(node)

const textOf = (node: ts.Expression, file: ts.SourceFile) =>
  ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)
    ? node.text
    : node.getText(file).slice(1, -1)

const titleOf = (node: ts.Node, file: ts.SourceFile) => {
  for (let at = node.parent; at; at = at.parent) {
    if (ts.isCallExpression(at)) {
      const title = at.arguments.findLast(isText)
      if (
        title &&
        at.arguments.some(
          (argument) => argument.pos <= node.pos && node.end <= argument.end,
        )
      ) {
        return textOf(title, file)
      }
    }
  }
  return "(file)"
}

const limitOf = (call: ts.CallExpression, file: ts.SourceFile) => {
  const callee = call.expression.getText(file)
  const [first] = call.arguments
  if (callee === "test.setTimeout") return first?.getText(file)
  if (callee === "test.slow") {
    return first ? `slow when ${first.getText(file)}` : "slow"
  }
  if (
    callee === "test.describe.configure" &&
    first &&
    ts.isObjectLiteralExpression(first)
  ) {
    const timeout = first.properties.find(
      (property) => property.name?.getText(file) === "timeout",
    )
    return timeout && ts.isPropertyAssignment(timeout)
      ? timeout.initializer.getText(file)
      : undefined
  }
  return undefined
}

const raisedTimeouts = (name: string, source: string) => {
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true)
  const found: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const limit = limitOf(node, file)
      if (limit) found.push(`${name}: ${titleOf(node, file)}: ${limit}`)
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found
}

const scrollingProblem = (name: string, source: string) => {
  const calls = callsOf(name, source)
  const opens = calls.some((call) => call.name === "goto" && !blank(call.url))
  if (!opens || calls.some((call) => call.name === "instantScrolling")) {
    return null
  }
  return `${name} opens a page with goto() and never calls instantScrolling() from tests/e2e/fixtures.ts. The site scrolls smoothly, and WebKit animates the scroll that brings an element into view before a click, so the click lands mid-scroll on whatever passes under the pointer. Call instantScrolling(page) before the first goto(), or open the page with openFixture(), which calls it.`
}

describe("e2e specs", () => {
  test("open their pages without smooth scrolling", () => {
    const files = readdirSync(E2E).filter((file) => file.endsWith(".ts"))
    expect(files.length).toBeGreaterThan(0)
    const problems = files
      .map((file) =>
        scrollingProblem(
          `${E2E}/${file}`,
          readFileSync(`${E2E}/${file}`, "utf8"),
        ),
      )
      .filter(Boolean)
    expect(problems).toEqual([])
  })

  test("the scrolling rule flags a page opened without instantScrolling()", () => {
    const opened = `test("opens", async ({ page }) => {
      await page.goto("/theme-builder/")
    })`
    expect(scrollingProblem("sample.spec.ts", opened)).toContain(
      "sample.spec.ts opens a page with goto()",
    )
    expect(
      scrollingProblem(
        "sample.spec.ts",
        `const open = async (page) => {
          await instantScrolling(page)
          await page.goto("/theme-builder/")
        }`,
      ),
    ).toBeNull()
    expect(
      scrollingProblem(
        "sample.spec.ts",
        `test("ink", async ({ page }) => {
          await page.goto("about:blank")
        })`,
      ),
    ).toBeNull()
    expect(
      scrollingProblem(
        "sample.spec.ts",
        `// await instantScrolling(page)
        ${opened}`,
      ),
    ).toContain("never calls instantScrolling()")
    expect(
      scrollingProblem(
        "sample.spec.ts",
        `const note = "page.goto() needs instantScrolling()"`,
      ),
    ).toBeNull()
  })

  test("run every browser offline but for localhost", () => {
    expect(config.projects?.length).toBeGreaterThan(0)
    expect(offlineProblems(config)).toEqual([])
  })

  const raised = readdirSync(E2E)
    .filter((file) => file.endsWith(".ts"))
    .toSorted()
    .flatMap((file) =>
      raisedTimeouts(`${E2E}/${file}`, readFileSync(`${E2E}/${file}`, "utf8")),
    )

  test("raise a test's own time limit only where the ledger lists it", () => {
    const listed = new Set(
      Object.entries(
        load(RAISED) as Record<string, Record<string, string | string[]>>,
      ).flatMap(([file, tests]) =>
        Object.entries(tests).flatMap(([title, limits]) =>
          [limits].flat().map((limit) => `${file}: ${title}: ${limit}`),
        ),
      ),
    )
    expect(
      raised.filter((entry) => !listed.has(entry)),
      `the WebKit project allows each test 60 s and the others 30 s (playwright.config.ts). Make the test faster, or list it in ${RAISED} as "file": { "title": "limit" } in a commit with the Ledger-Change: intended trailer`,
    ).toEqual([])
  })

  test("the ledger of raised time limits lists only tests that still raise theirs", () => {
    expect(stale(RAISED, raised)).toEqual([])
  })

  test("the time limit rule finds each way a test raises its limit, under its own title", () => {
    expect(
      raisedTimeouts(
        "sample.spec.ts",
        `test.describe("a visitor", () => {
          test.describe.configure({ mode: "serial", timeout: 60_000 })
          test("turns it off", async () => {
            test.setTimeout(90_000)
          })
        })
        interaction("menu", "Current", "looks current", async () => {
          test.slow(browserName === "webkit", "slow layout")
        })
        test(\`\${framework} draws\`, async () => {
          test.slow()
        })
        test("waits", async () => {
          await page.waitForTimeout(100)
          setTimeout(resolve, 50)
        })`,
      ),
    ).toEqual([
      "sample.spec.ts: a visitor: 60_000",
      "sample.spec.ts: turns it off: 90_000",
      'sample.spec.ts: looks current: slow when browserName === "webkit"',
      "sample.spec.ts: ${framework} draws: slow",
    ])
  })

  test("the offline rule flags a project that can reach the network", () => {
    expect(
      offlineProblems({
        projects: [{ name: "webkit", use: { proxy: undefined } }],
      }),
    ).toEqual([expect.stringContaining("the webkit project")])
    expect(
      offlineProblems({
        projects: [{ name: "light" }],
        use: { proxy: OFFLINE },
      }),
    ).toEqual([])
  })
})
