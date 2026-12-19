import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import {
  KNOWN,
  compare,
  keyed,
  parseErrors,
  problems,
} from "../../scripts/ts7.mjs"

const OUTPUT = [
  "src/a.vue(29,50): error TS2322: Type 'boolean' is not assignable to type 'string'.",
  "  Type 'boolean' is not assignable to type 'string'.",
  "src/a.vue(32,50): error TS2322: Type 'boolean' is not assignable to type 'string'.",
  "src/b.ts(4,1): error TS2304: Cannot find name 'x'.",
  "error TS5083: Cannot read file 'tsconfig.base.json'.",
  "",
].join("\n")

const A = "TS2322: Type 'boolean' is not assignable to type 'string'."

test("reads each error, its file and line, and skips the lines that elaborate it", () => {
  expect(parseErrors(OUTPUT)).toEqual([
    {
      code: "TS2322",
      file: "src/a.vue",
      line: 29,
      message: "Type 'boolean' is not assignable to type 'string'.",
    },
    {
      code: "TS2322",
      file: "src/a.vue",
      line: 32,
      message: "Type 'boolean' is not assignable to type 'string'.",
    },
    {
      code: "TS2304",
      file: "src/b.ts",
      line: 4,
      message: "Cannot find name 'x'.",
    },
    {
      code: "TS5083",
      file: "",
      line: 0,
      message: "Cannot read file 'tsconfig.base.json'.",
    },
  ])
})

test("keys the errors by file without their lines, so a moved error is no new one", () => {
  const errors = parseErrors(OUTPUT)
  expect(keyed(errors)).toEqual({
    "": ["TS5083: Cannot read file 'tsconfig.base.json'."],
    "src/a.vue": [A, A],
    "src/b.ts": ["TS2304: Cannot find name 'x'."],
  })
  expect(compare(errors, keyed(errors))).toEqual({ added: [], stale: [] })
})

test("flags an error the list lacks and an entry no error matches, counting repeats", () => {
  const result = compare(parseErrors(OUTPUT), {
    "src/a.vue": [A],
    "src/b.ts": ["TS2304: Cannot find name 'x'."],
    "src/c.ts": ["TS7006: Parameter 'set' implicitly has an 'any' type."],
  })
  expect(result).toEqual({
    added: [
      `src/a.vue(32): ${A}`,
      "TS5083: Cannot read file 'tsconfig.base.json'.",
    ],
    stale: ["src/c.ts: TS7006: Parameter 'set' implicitly has an 'any' type."],
  })
  expect(problems(result)).toEqual([
    expect.stringContaining(`doesn't list`),
    expect.stringContaining("no longer reports"),
  ])
  expect(problems({ added: [], stale: [] })).toEqual([])
})

test("the known errors are keyed and sorted as --write writes them", () => {
  const known = JSON.parse(readFileSync(KNOWN, "utf8"))
  const errors = Object.entries(known).flatMap(([file, messages]) =>
    (messages as string[]).map((entry) => {
      const [code, ...rest] = entry.split(": ")
      return { code, file, line: 0, message: rest.join(": ") }
    }),
  )
  expect(JSON.stringify(known)).toBe(JSON.stringify(keyed(errors)))
})
