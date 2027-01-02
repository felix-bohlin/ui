import { describe, expect, test } from "vitest"
import {
  growth,
  inMemory,
  intended,
  LEDGERS,
  load,
  stale,
  summary,
  workingTree,
} from "../../scripts/ledgers.ts"

const A11Y = "tests/e2e/a11y-known-violations.json"
const COVERAGE = "tests/unit/example-coverage-allowlist.json"
const CSS_VARS = "scripts/css-vars-allowlist.json"
const TIERS = "src/tokens/tier-counts.json"
const TODO = "tests/unit/todo-allowlist.json"
const UNTESTED = "tests/unit/untested-scripts.json"

const files = (entries: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(entries).map(([file, value]) => [
      file,
      typeof value === "string" ? value : JSON.stringify(value),
    ]),
  )

const grown = (
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  renames: string[][] = [],
) => growth(inMemory(files(before), renames), inMemory(files(after)))

describe("growth", () => {
  test("reports a new ledger key and a new rule under a known key", () => {
    expect(
      grown(
        { [A11Y]: { "light/html/a": ["region"] } },
        {
          [A11Y]: {
            "dark/html/b": ["list"],
            "light/html/a": ["color-contrast", "region"],
          },
        },
      ),
    ).toEqual({
      intended: [
        `${A11Y} gained "dark/html/b: list"`,
        `${A11Y} gained "light/html/a: color-contrast"`,
      ],
      never: [],
    })
  })

  test("an entry follows its file to the path git moved it to, and a new entry under the moved file still counts", () => {
    const before = {
      [CSS_VARS]: {
        "core/normalize.css": { literals: ["min-inline-size: 320px"] },
        "css/components/radio.css": {
          literals: ["background-image: 0.25px"],
        },
      },
    }
    const renames = [
      ["packages/opui/core/normalize.css", "packages/opui/css/normalize.css"],
      ["packages/opui/old.css", "elsewhere/new.css"],
    ]
    expect(
      grown(
        before,
        {
          [CSS_VARS]: {
            "css/components/radio.css": {
              literals: ["background-image: 0.25px"],
            },
            "css/normalize.css": {
              literals: ["min-inline-size: 320px", "max-inline-size: 90rem"],
            },
          },
        },
        renames,
      ).never,
    ).toEqual([
      `${CSS_VARS} gained "css/normalize.css: literals: max-inline-size: 90rem". The list only shrinks: ${LEDGERS[CSS_VARS].fix}.`,
    ])
    expect(
      grown(
        { [CSS_VARS]: { "old.css": ["a"], "opui/old.css": ["b"] } },
        { [CSS_VARS]: { "old.css": ["a"], "opui/old.css": ["b"] } },
        renames,
      ).never,
    ).toEqual([])
  })

  test("reports a new drift file and new drift lines, not moved context or fewer lines", () => {
    const diff = "===\n--- astro\n+++ react\n@@ -1,2 +1,2 @@\n <a>\n-x\n+y\n"
    const dir = "tests/unit/__snapshots__"
    expect(
      grown(
        {
          [`${dir}/a.react.diff`]: diff,
          [`${dir}/b.vue.diff`]: diff,
          [`${dir}/c.vue.diff`]: diff,
        },
        {
          [`${dir}/a.react.diff`]: diff.replace(
            "@@ -1,2 +1,2 @@",
            "@@ -3,2 +3,2 @@",
          ),
          [`${dir}/b.vue.diff`]: `${diff}-z\n`,
          [`${dir}/c.vue.diff`]: diff.replace("+y\n", ""),
          [`${dir}/d.svelte.diff`]: diff,
        },
      ).intended,
    ).toEqual([
      `${dir}/b.vue.diff gained 1 drift line`,
      `${dir}/d.svelte.diff records new drift`,
    ])
  })

  test("a keyed ledger reads the keys, so a reworded reason is no new entry", () => {
    const before = { "scripts/a.mjs": "only its output can be tested" }
    const after = { "scripts/a.mjs": "its output is tested elsewhere" }
    expect(grown({ [UNTESTED]: before }, { [UNTESTED]: after })).toEqual({
      intended: [],
      never: [],
    })
    expect(grown({ [TODO]: before }, { [TODO]: after }).never).toEqual([
      `${TODO} gained "scripts/a.mjs: its output is tested elsewhere". The list only shrinks: ${LEDGERS[TODO].fix}.`,
    ])
  })

  test("reports a tier that counts more tokens, not one that counts fewer or as many", () => {
    expect(
      grown(
        { [TIERS]: { component: 296, global: 199, primitive: 34, scale: 44 } },
        {
          [TIERS]: {
            component: 298,
            global: 198,
            local: 1,
            primitive: 35,
            scale: 44,
          },
        },
      ).intended,
    ).toEqual([
      `${TIERS} counts 298 component tokens, 2 more than the base`,
      `${TIERS} counts 1 local tokens, 1 more than the base`,
      `${TIERS} counts 35 primitive tokens, 1 more than the base`,
    ])
  })

  test("reports a tier whose count became text", () => {
    expect(
      grown({ [TIERS]: { local: 1 } }, { [TIERS]: { local: "5" } }).intended,
    ).toEqual([`${TIERS} counts 5 local tokens, 4 more than the base`])
  })

  test("skips a ledger the base doesn't have and refuses a file that isn't JSON", () => {
    expect(grown({}, { [COVERAGE]: { "Button.size": "r" } })).toEqual({
      intended: [],
      never: [],
    })
    expect(() => grown({ [COVERAGE]: "{" }, {})).toThrow(
      `${COVERAGE} is not valid JSON`,
    )
  })

  test("accepts the trailer on any commit, in any case", () => {
    expect(intended("\n\nIntended\n")).toBe(true)
    expect(intended("\nnot intended\n")).toBe(false)
  })
})

describe("stale", () => {
  const source = inMemory(
    files({
      [COVERAGE]: { "A.size": "r", "B.tone": "r" },
      [TODO]: { citations: ["a.css:1"], prefixes: ["Old"] },
      [UNTESTED]: { "scripts/b.mjs": "r", "scripts/a.mjs": "r" },
    }),
  )

  test("reports each entry its check no longer finds, with the ledger's own reason", () => {
    expect(stale(COVERAGE, ["A.size"], source)).toEqual([
      `${COVERAGE} lists "B.tone", which ${LEDGERS[COVERAGE].gone}: remove it`,
    ])
    expect(stale(COVERAGE, ["A.size", "B.tone"], source)).toEqual([])
  })

  test("hands a check that keeps an entry by its parts the path of each entry", () => {
    expect(
      stale(
        TODO,
        (_: string, [kind]: string[]) => kind === "citations",
        source,
      ),
    ).toEqual([
      `${TODO} lists "prefixes: Old", which ${LEDGERS[TODO].gone}: remove it`,
    ])
  })

  test("reports an unsorted ledger", () => {
    expect(stale(UNTESTED, ["scripts/a.mjs", "scripts/b.mjs"], source)).toEqual(
      [`${UNTESTED} is not sorted`],
    )
  })

  test("refuses a file that isn't a ledger and a ledger without a stale-entry check", () => {
    expect(() => stale("package.json", [], source)).toThrow(
      "package.json is not a ledger: add it to LEDGERS in scripts/ledgers.ts",
    )
    expect(() => stale(CSS_VARS, [], source)).toThrow(
      `${CSS_VARS} has no stale-entry check`,
    )
  })

  test("reads a ledger the repo doesn't have as empty", () => {
    expect(load(COVERAGE, inMemory({}))).toEqual({})
  })
})

describe("summary", () => {
  test("counts the entries, drift files and tier tokens of every ledger, sorted by label", () => {
    const all = summary(workingTree())
    expect(
      all.map(({ file }) => file.replace("/**/*.diff", "")).toSorted(),
    ).toEqual(Object.keys(LEDGERS))
    expect(all.map(({ label }) => label)).toEqual(
      all
        .map(({ label }) => label)
        .toSorted((a, b) => a.localeCompare(b, "en")),
    )
    const sample = summary(
      inMemory(
        files({
          ...Object.fromEntries(Object.keys(LEDGERS).map((path) => [path, {}])),
          [A11Y]: { "light/html/a": ["list", "region"] },
          [TIERS]: { global: 3, primitive: 2 },
          "tests/unit/__snapshots__/a.vue.diff": "@@ -1 +1 @@\n-a\n+b\n",
        }),
      ),
    )
    const of = (label: string) => sample.find((item) => item.label === label)
    expect(of("Accessibility ledger")).toMatchObject({ count: 2 })
    expect(of("Parity drift")).toMatchObject({
      count: 1,
      detail: "2 drift lines",
    })
    expect(of("Token tiers")).toMatchObject({ count: 5, detail: "2 tiers" })
  })

  test("refuses a ledger its source lacks", () => {
    expect(() => summary(inMemory({}))).toThrow(`${CSS_VARS} is missing`)
  })
})
