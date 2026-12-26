import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, expectTypeOf, test } from "vitest"
import { regroup as implemented } from "../../packages/opui/bin/regroup-tokens.mjs"
import { regroup } from "../../packages/opui/bin/regroup.mjs"
import { formatTokens } from "../../src/utils/dtcg-tokens"

const TOKENS = "packages/opui/tokens.json"
const EXPORTS = "packages/opui/tokens"

const text = readFileSync(TOKENS, "utf8")
const tokens: Record<
  string,
  { $extensions: { "dev.opui": { section: string } } }
> = JSON.parse(text)
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`

const exportFiles = readdirSync(EXPORTS)
  .filter((file) => file.endsWith(".resolver.json"))
  .toSorted()

describe("tokens.json", () => {
  const grouped = regroup(tokens, "grouped")

  test("goes back to the same bytes from the grouped layout", () => {
    expect(json(regroup(grouped, "flat"))).toBe(text)
  })

  test("puts each token in the group of its section, aliases included", () => {
    const sections = [
      ...new Set(
        Object.entries(tokens)
          .filter(([key]) => !key.startsWith("$"))
          .map(([, token]) => token.$extensions["dev.opui"].section),
      ),
    ]
    expect(Object.keys(grouped)).toEqual(["$extensions", ...sections])
    expect(grouped.card).toMatchObject({
      "ui-card-padding": { $value: "{spacing.ui-space-4}" },
    })
    expect(grouped.$extensions).toEqual(tokens.$extensions)
  })

  test("stays flat in the flat layout", () => {
    expect(json(regroup(tokens, "flat"))).toBe(text)
  })
})

describe.each(exportFiles)("tokens/%s", (file) => {
  const source = readFileSync(`${EXPORTS}/${file}`, "utf8")

  test("goes back to the same bytes from the grouped layout", () => {
    const grouped = regroup(JSON.parse(source), "grouped", { tokens })
    expect(grouped).toHaveProperty([
      "sets",
      "base",
      "sources",
      0,
      "borders",
      "ui-radius",
    ])
    expect(grouped.resolutionOrder).toEqual(JSON.parse(source).resolutionOrder)
    expect(formatTokens(regroup(grouped, "flat", { tokens }))).toBe(source)
  })
})

describe("a file of your own", () => {
  const mine = {
    brand: {
      $type: "dimension",
      gap: { $value: "{ui-space-4}" },
      "ui-space-6": { $value: { unit: "px", value: 20 } },
    },
    "ui-card-padding": { $type: "dimension", $value: "{brand.gap}" },
  }

  test("moves the opui tokens it sets into their groups and keeps its own", () => {
    expect(regroup(mine, "grouped", { tokens })).toEqual({
      brand: {
        $type: "dimension",
        gap: { $value: "{spacing.ui-space-4}" },
      },
      card: {
        "ui-card-padding": { $type: "dimension", $value: "{brand.gap}" },
      },
      spacing: {
        "ui-space-6": { $type: "dimension", $value: { unit: "px", value: 20 } },
      },
    })
  })

  test("comes back flat, with its aliases to opui tokens flat too", () => {
    const flat = regroup(regroup(mine, "grouped", { tokens }), "flat", {
      tokens,
    })
    expect(flat).toEqual({
      brand: { $type: "dimension", gap: { $value: "{ui-space-4}" } },
      "ui-space-6": { $type: "dimension", $value: { unit: "px", value: 20 } },
      "ui-card-padding": { $type: "dimension", $value: "{brand.gap}" },
    })
  })

  test("rewrites a $ref to a token it moves and leaves the rest of the file alone", () => {
    const grouped = regroup(
      {
        $description: "Brand tokens",
        "ui-radius": { $type: "dimension", $value: { unit: "px", value: 4 } },
        rounded: {
          $type: "dimension",
          $value: { $ref: "#/ui-radius/$value" },
        },
      },
      "grouped",
      { tokens },
    )
    expect(grouped).toEqual({
      $description: "Brand tokens",
      borders: {
        "ui-radius": { $type: "dimension", $value: { unit: "px", value: 4 } },
      },
      rounded: {
        $type: "dimension",
        $value: { $ref: "#/borders/ui-radius/$value" },
      },
    })
  })

  test("without tokens.json moves only the tokens with their own section", () => {
    expect(regroup(mine, "grouped")).toEqual(mine)
  })
})

describe("refuses", () => {
  test("two tokens that would get the same path, naming both", () => {
    expect(() =>
      regroup(
        {
          brand: { "ui-space-4": { $value: "1px" } },
          "ui-space-4": { $value: "2px" },
        },
        "flat",
        { tokens },
      ),
    ).toThrow(
      "brand.ui-space-4 and ui-space-4 would both be ui-space-4: rename one of them",
    )
  })

  test("a group that would go in a token", () => {
    expect(() =>
      regroup(
        { spacing: { $value: "1px" }, "ui-space-4": { $value: "2px" } },
        "grouped",
        { tokens },
      ),
    ).toThrow("ui-space-4 can't go in spacing, which is a token")
  })

  test("a layout it doesn't know and a document that is no object", () => {
    expect(() => regroup(tokens, "nested" as "flat")).toThrow(
      'nested is no layout: use "flat" or "grouped"',
    )
    expect(() => regroup([], "flat")).toThrow("The document is no JSON object")
  })
})

test("regroup.d.mts declares regroup as regroup-tokens.mjs types it", () => {
  expectTypeOf(implemented).toEqualTypeOf<typeof regroup>()
})
