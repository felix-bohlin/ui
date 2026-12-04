import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { build, defineConfig, parse } from "@terrazzo/parser"
import terrazzoCss from "@terrazzo/plugin-css"
import Ajv from "ajv"
import { describe, expect, test } from "vitest"
import {
  exportFile,
  themes,
  TOKENS,
} from "../../scripts/build-token-export.mjs"
import { regroup } from "../../packages/opui/bin/regroup.mjs"
import { fallbackChain } from "../../packages/opui/bin/stylesheet.mjs"
import type { CatalogToken } from "../../src/tokens/catalog"
import { tokensJson } from "../../src/tokens/tokens-json"
import { oklchToHex } from "../../src/utils/color-utils"
import {
  dtcgValue,
  type DtcgToken,
  exportDescription,
  formatTokens,
  modeTokens,
  OMISSION_REASONS,
  resolverDocument,
  TOKEN_MODES,
  tokenProbes,
  type TokenFacts,
  type TokenReading,
  type TokenReadings,
} from "../../src/utils/dtcg-tokens"
import builder from "../../src/utils/theme-builder-tokens.json"
import {
  flattenTokens,
  resolveAliases,
  resolveDocument,
} from "../dtcg-resolver"

const MODES = TOKEN_MODES.map((mode) => mode.name)

const reading = (
  computed: string,
  { css = computed, set = true }: { css?: string; set?: boolean } = {},
): TokenReading => ({ computed, css, set })

const everywhere = (value: TokenReading) =>
  Object.fromEntries(MODES.map((mode) => [mode, value]))

const readingsOf = (
  tokens: Record<string, TokenReading | Record<string, TokenReading>>,
): TokenReadings =>
  Object.fromEntries(
    MODES.map((mode) => [
      mode,
      Object.fromEntries(
        Object.entries(tokens).map(([name, value]) => [
          name,
          "computed" in value
            ? (value as TokenReading)
            : (value as Record<string, TokenReading>)[mode],
        ]),
      ),
    ]),
  )

const declared = (type: string): TokenFacts => ({
  group: "sample",
  kind: "declared",
  type,
})

const color = (l: number, c: number, h: number | "none", alpha = 1) => ({
  alpha,
  colorSpace: "oklch",
  components: [l, c, h],
  hex: oklchToHex(l, c, h === "none" ? 0 : h),
})

describe("dtcgValue", () => {
  test("turns a computed oklch() into a color object with an sRGB hex fallback, rounded", () => {
    expect(dtcgValue("color", "oklch(0.58 0.105 222.8)")).toEqual({
      value: color(0.58, 0.105, 222.8),
    })
    expect(dtcgValue("color", "oklch(0.268 0.003 265 / 0.03)")).toEqual({
      value: color(0.268, 0.003, 265, 0.03),
    })
    expect(dtcgValue("color", "oklch(0.106266 0.00000274018 none)")).toEqual({
      value: color(0.1063, 0, "none"),
    })
    expect(dtcgValue("color", "oklch(0.5 0.1 359.999)")).toEqual({
      value: color(0.5, 0.1, 0),
    })
    expect(dtcgValue("color", "oklch(0 0 none / 0)")).toEqual({
      value: { ...color(0, 0, "none", 0), hex: "#000000" },
    })
    expect(dtcgValue("color", "rgb(0, 0, 0)")).toEqual({
      reason: "unresolved",
    })
  })

  test("writes lengths in px, durations in ms and numbers rounded", () => {
    expect(dtcgValue("dimension", "8px")).toEqual({
      value: { unit: "px", value: 8 },
    })
    expect(dtcgValue("dimension", "0.333333px")).toEqual({
      value: { unit: "px", value: 0.333 },
    })
    expect(dtcgValue("dimension", "1e+06px")).toEqual({
      value: { unit: "px", value: 1_000_000 },
    })
    expect(dtcgValue("dimension", "2rem")).toEqual({ reason: "unresolved" })
    expect(dtcgValue("duration", "0.15s")).toEqual({
      value: { unit: "ms", value: 150 },
    })
    expect(dtcgValue("duration", "80ms")).toEqual({
      value: { unit: "ms", value: 80 },
    })
    expect(dtcgValue("number", "0.123456")).toEqual({ value: 0.1235 })
    expect(dtcgValue("number", "-0.00001")).toEqual({ value: 0 })
    expect(dtcgValue("number", "87%")).toEqual({ value: 0.87 })
    expect(dtcgValue("number", "12.345%")).toEqual({ value: 0.1235 })
    expect(dtcgValue("number", "%")).toEqual({ reason: "unresolved" })
    expect(dtcgValue("fontWeight", "600")).toEqual({ value: 600 })
    expect(dtcgValue("fontWeight", "0")).toEqual({ reason: "unresolved" })
  })

  test("splits a font stack and unquotes its names", () => {
    expect(
      dtcgValue(
        "fontFamily",
        String.raw`"Dank Mono", Inconsolata, "Say \"hi\"", monospace`,
      ),
    ).toEqual({ value: ["Dank Mono", "Inconsolata", 'Say "hi"', "monospace"] })
  })

  test("reads easing keywords and cubic-bezier() as four numbers, and nothing else", () => {
    expect(dtcgValue("cubicBezier", "ease")).toEqual({
      value: [0.25, 0.1, 0.25, 1],
    })
    expect(dtcgValue("cubicBezier", "cubic-bezier(0.4, 0, 0.2, 1)")).toEqual({
      value: [0.4, 0, 0.2, 1],
    })
    expect(dtcgValue("cubicBezier", "linear(0, 0.5, 1)")).toEqual({
      reason: "keyword",
    })
    expect(dtcgValue("cubicBezier", "steps(4, end)")).toEqual({
      reason: "keyword",
    })
    expect(dtcgValue("cubicBezier", "ease, linear")).toEqual({ reason: "list" })
  })

  test("takes a border style the format lists, and no other", () => {
    expect(dtcgValue("strokeStyle", "dashed")).toEqual({ value: "dashed" })
    expect(dtcgValue("strokeStyle", "none")).toEqual({ reason: "keyword" })
  })

  test("writes each shadow layer with its color, offsets, blur, spread and inset", () => {
    const layer = (alpha: number, y: number, inset = false) => ({
      blur: { unit: "px", value: 2 * y },
      color: color(0, 0, "none", alpha),
      ...(inset && { inset: true }),
      offsetX: { unit: "px", value: 0 },
      offsetY: { unit: "px", value: y },
      spread: { unit: "px", value: -1 },
    })
    expect(
      dtcgValue(
        "shadow",
        "oklch(0 0 none / 0.1) 0px 1px 2px -1px, oklch(0 0 none / 0.2) 0px 4px 8px -1px inset",
      ),
    ).toEqual({ value: [layer(0.1, 1), layer(0.2, 4, true)] })
    const zero = { unit: "px", value: 0 }
    expect(dtcgValue("shadow", "none")).toEqual({
      value: [
        {
          blur: zero,
          color: { ...color(0, 0, "none", 0), hex: "#000000" },
          offsetX: zero,
          offsetY: zero,
          spread: zero,
        },
      ],
    })
    expect(dtcgValue("shadow", "rgba(0, 0, 0, 0.1) 0px 1px 2px 0px")).toEqual({
      reason: "unresolved",
    })
  })
})

describe("the token list the browser reads", () => {
  test("reads an unset optional token through its fallback, expanded through every optional token it reads", () => {
    const probes = tokenProbes({
      "--ui-a": { group: "g", kind: "declared", type: "dimension" },
      "--ui-b": {
        fallback: "var(--ui-a)",
        group: "g",
        kind: "optional",
        type: "dimension",
      },
      "--ui-c": {
        fallback: "calc(var(--ui-b) * 2)",
        group: "g",
        kind: "optional",
        type: "dimension",
      },
      "--ui-d": {
        group: "g",
        kind: "optional",
        perComponent: true,
        type: "color",
      },
      "--ui-e": {
        fallback: "var(--ui-d)",
        group: "g",
        kind: "optional",
        type: "color",
      },
      "--ui-f": {
        fallback: "var(--ui-g)",
        group: "g",
        kind: "optional",
        type: "number",
      },
      "--ui-g": {
        fallback: "var(--ui-f)",
        group: "g",
        kind: "optional",
        type: "number",
      },
      "--ui-switch": { group: "g", kind: "switch" },
    })
    expect(probes).toEqual([
      { name: "--ui-a", type: "dimension" },
      { fallback: "var(--ui-a)", name: "--ui-b", type: "dimension" },
      {
        fallback: "calc(var(--ui-b, var(--ui-a)) * 2)",
        name: "--ui-c",
        type: "dimension",
      },
      { name: "--ui-d", type: "color" },
      { fallback: "var(--ui-d)", name: "--ui-e", type: "color" },
      { fallback: "var(--ui-g, var(--ui-f))", name: "--ui-f", type: "number" },
      { fallback: "var(--ui-f, var(--ui-g))", name: "--ui-g", type: "number" },
      { name: "--ui-switch" },
    ])
  })
})

describe("what the export leaves out", () => {
  const omitted = (
    facts: Record<string, TokenFacts>,
    tokens: Parameters<typeof readingsOf>[0],
  ) => modeTokens(facts, readingsOf(tokens)).omitted

  test("leaves out switches, untyped tokens and opt-in, presence and per-component tokens the theme doesn't set", () => {
    const facts: Record<string, TokenFacts> = {
      "--ui-image": { group: "g", kind: "declared" },
      "--ui-local": {
        fallback: "var(--_gap)",
        group: "g",
        kind: "optional",
        type: "dimension",
      },
      "--ui-on-selected": {
        group: "g",
        kind: "optional",
        perComponent: true,
        type: "color",
      },
      "--ui-opt-in": { group: "g", kind: "opt-in", type: "dimension" },
      "--ui-opt-in-dark": { group: "g", kind: "opt-in", type: "dimension" },
      "--ui-opt-in-set": { group: "g", kind: "opt-in", type: "dimension" },
      "--ui-padding": {
        fallback: "var(--ui-space)",
        group: "g",
        kind: "optional",
        presence: true,
        type: "dimension",
      },
      "--ui-select-text": {
        fallback: "var(--ui-on-selected)",
        group: "g",
        kind: "optional",
        type: "color",
      },
      "--ui-switch": { group: "g", kind: "switch" },
    }
    const unset = reading("", { css: "", set: false })
    expect(
      omitted(facts, {
        "--ui-image": reading("", { css: "none" }),
        "--ui-local": unset,
        "--ui-on-selected": unset,
        "--ui-opt-in": unset,
        "--ui-opt-in-dark": {
          ...everywhere(unset),
          dark: reading("4px"),
        },
        "--ui-opt-in-set": reading("4px"),
        "--ui-padding": reading("16px", { css: "16px", set: false }),
        "--ui-select-text": unset,
        "--ui-switch": reading("", { css: "shade" }),
      }),
    ).toEqual({
      "opt-in": ["--ui-opt-in", "--ui-opt-in-dark"],
      "per-component": ["--ui-local", "--ui-on-selected", "--ui-select-text"],
      presence: ["--ui-padding"],
      switch: ["--ui-switch"],
      untyped: ["--ui-image"],
    })
  })

  test("leaves out values the format has no type for, in every mode when one mode has one", () => {
    const facts: Record<string, TokenFacts> = {
      "--ui-auto": declared("dimension"),
      "--ui-current": declared("color"),
      "--ui-env": declared("dimension"),
      "--ui-fluid": declared("number"),
      "--ui-gap": declared("dimension"),
      "--ui-mixed": declared("dimension"),
      "--ui-odd": declared("color"),
      "--ui-padding": declared("dimension"),
      "--ui-share": declared("dimension"),
      "--ui-viewport": declared("dimension"),
    }
    expect(
      omitted(facts, {
        "--ui-auto": reading("", { css: "auto" }),
        "--ui-current": reading("", { css: "currentColor" }),
        "--ui-env": reading("0px", { css: "env(safe-area-inset-top, 0px)" }),
        "--ui-fluid": reading("", {
          css: "clamp(0, (100vi - 20rem) / 40rem, 1)",
        }),
        "--ui-gap": reading("", { css: "1.5ex" }),
        "--ui-mixed": {
          ...everywhere(reading("8px")),
          dark: reading("", { css: "auto" }),
        },
        "--ui-odd": reading("", { css: "oklch(from nothing l c h)" }),
        "--ui-padding": reading("", { css: "0 calc(1.5rem * 1)" }),
        "--ui-share": reading("", { css: "60%" }),
        "--ui-viewport": reading("1280px", { css: "100vi" }),
      }),
    ).toEqual({
      keyword: ["--ui-auto", "--ui-current", "--ui-mixed"],
      list: ["--ui-padding"],
      percentage: ["--ui-share"],
      relative: ["--ui-env", "--ui-fluid", "--ui-gap", "--ui-viewport"],
      unresolved: ["--ui-odd"],
    })
  })
})

test("exports a percentage strength as a number from 0 to 1 and a none shadow as one transparent layer", () => {
  const { modes, omitted } = modeTokens(
    {
      "--ui-shadow": declared("shadow"),
      "--ui-strength": declared("number"),
    },
    readingsOf({
      "--ui-shadow": reading("none"),
      "--ui-strength": reading("87%"),
    }),
  )
  expect(omitted).toEqual({})
  for (const mode of MODES) {
    expect(modes[mode].get("ui-strength"), mode).toEqual({
      $type: "number",
      $value: 0.87,
    })
    expect(modes[mode].get("ui-shadow"), mode).toEqual({
      $type: "shadow",
      $value: (dtcgValue("shadow", "none") as { value: unknown }).value,
    })
  }
})

describe("the Resolver document", () => {
  const facts: Record<string, TokenFacts> = {
    "--ui-both": declared("dimension"),
    "--ui-dark-only": declared("dimension"),
    "--ui-dark-more": declared("dimension"),
    "--ui-same": declared("dimension"),
    "--ui-switch": { group: "sample", kind: "switch" },
  }
  const px = (
    light: number,
    dark: number,
    lightMore: number,
    darkMore: number,
  ) =>
    Object.fromEntries(
      MODES.map((mode, index) => [
        mode,
        reading(`${[light, dark, lightMore, darkMore][index]}px`),
      ]),
    )
  const readings = readingsOf({
    "--ui-both": px(1, 2, 3, 4),
    "--ui-dark-only": px(1, 2, 1, 1),
    "--ui-dark-more": px(1, 1, 1, 5),
    "--ui-same": px(1, 1, 1, 1),
    "--ui-switch": reading("", { css: "shade" }),
  })
  const document = resolverDocument({
    description: "A sample.",
    facts,
    name: "sample",
    readings,
    version: "6.1.0",
  })
  const tokenNames = (set: string) =>
    Object.keys(
      (document.sets as Record<string, { sources: Record<string, object>[] }>)[
        set
      ].sources[0],
    )

  test("stores each mode once, as the tokens it changes against the set below it", () => {
    expect(tokenNames("base")).toEqual([
      "ui-both",
      "ui-dark-only",
      "ui-dark-more",
      "ui-same",
    ])
    expect(tokenNames("dark")).toEqual(["ui-both", "ui-dark-only"])
    expect(tokenNames("light-more-contrast")).toEqual(["ui-both"])
    expect(tokenNames("dark-more-contrast")).toEqual([
      "ui-both",
      "ui-dark-only",
      "ui-dark-more",
    ])
    expect(document.modifiers.mode.contexts).toEqual({
      dark: [{ $ref: "#/sets/dark" }],
      "dark-more-contrast": [
        { $ref: "#/sets/dark" },
        { $ref: "#/sets/dark-more-contrast" },
      ],
      light: [],
      "light-more-contrast": [{ $ref: "#/sets/light-more-contrast" }],
    })
  })

  test("resolves every mode to the values the browser read, also where dark and more contrast don't add up", () => {
    const { modes } = modeTokens(facts, readings)
    for (const mode of MODES) {
      expect(
        Object.fromEntries(resolveDocument(document, { mode })),
        mode,
      ).toEqual(Object.fromEntries(modes[mode]))
    }
    expect(resolveDocument(document)).toEqual(
      resolveDocument(document, { mode: "light" }),
    )
    expect(() => resolveDocument(document, { mode: "dim" })).toThrow(
      "modifier mode has no context dim",
    )
  })

  test("says on the base set which package version and file format it is, and lists what it leaves out, with the reason", () => {
    expect(document.sets.base.$extensions).toEqual({
      "dev.opui": {
        format: 1,
        version: "6.1.0",
        omitted: {
          switch: {
            description: OMISSION_REASONS.switch,
            tokens: ["--ui-switch"],
          },
        },
      },
    })
  })

  test("gives each token in every set the description it is given", () => {
    const described = resolverDocument({
      description: "A sample.",
      descriptions: { "--ui-both": "Both.", "--ui-same": "Same." },
      facts,
      name: "sample",
      readings,
      version: "6.1.0",
    })
    const sets = described.sets as Record<
      string,
      { sources: Record<string, { $description?: string }>[] }
    >
    expect(sets.base.sources[0]["ui-both"].$description).toBe("Both.")
    expect(sets.base.sources[0]["ui-same"].$description).toBe("Same.")
    expect(sets.base.sources[0]["ui-dark-only"]).not.toHaveProperty(
      "$description",
    )
    for (const set of ["dark", "light-more-contrast", "dark-more-contrast"]) {
      expect(sets[set].sources[0]["ui-both"].$description, set).toBe("Both.")
    }
    for (const mode of MODES) {
      expect(
        resolveDocument(described, { mode }).get("ui-both"),
        mode,
      ).toMatchObject({ $description: "Both." })
    }
  })

  test("adds a deprecated name as an alias of the token it was renamed to, with $deprecated, when that token is exported", () => {
    const aliased = resolverDocument({
      deprecated: {
        "--ui-old-both": { note: "Renamed to --ui-both.", to: "--ui-both" },
        "--ui-old-switch": {
          note: "Renamed to --ui-switch.",
          to: "--ui-switch",
        },
      },
      description: "A sample.",
      facts,
      name: "sample",
      readings,
      version: "6.1.0",
    })
    const base = (
      aliased.sets as Record<string, { sources: Record<string, object>[] }>
    ).base.sources[0]
    expect(base).toHaveProperty("ui-old-both", {
      $deprecated: "Renamed to --ui-both.",
      $type: "dimension",
      $value: "{ui-both}",
    })
    expect(base).not.toHaveProperty("ui-old-switch")
    for (const mode of MODES) {
      const resolved = resolveDocument(aliased, { mode })
      expect(resolved.get("ui-old-both")?.$value, mode).toEqual(
        resolved.get("ui-both")?.$value,
      )
    }
  })

  test("holds only the tokens in only, in every set, and lists only those it leaves out", () => {
    const changes = resolverDocument({
      description: exportDescription("a sample", "the browser", true),
      facts,
      name: "sample",
      only: new Set(["--ui-both", "--ui-switch"]),
      readings,
      version: "6.1.0",
    })
    const sets = changes.sets as Record<
      string,
      { description: string; sources: Record<string, object>[] }
    >
    for (const set of Object.keys(sets)) {
      expect(Object.keys(sets[set].sources[0]), set).toEqual(["ui-both"])
    }
    expect(sets.base.description).toBe(
      "The tokens the theme sets, in light mode at normal contrast.",
    )
    expect(changes.description).toMatch(
      /^The opui tokens a sample sets, with the values the browser computes/,
    )
    expect(changes.sets.base.$extensions?.["dev.opui"].omitted).toEqual({
      switch: { description: OMISSION_REASONS.switch, tokens: ["--ui-switch"] },
    })
  })

  test("writes each token on one line", () => {
    const text = formatTokens(document)
    expect(JSON.parse(text)).toEqual(document)
    expect(text.endsWith("}\n")).toBe(true)
    const lines = text.split("\n").filter((line) => line.includes('"$value"'))
    expect(lines).toHaveLength(4 + 2 + 1 + 3)
    for (const line of lines) {
      expect(
        () => JSON.parse(`{${line.replace(/,$/, "")}}`),
        line,
      ).not.toThrow()
    }
  })
})

const schemaFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? schemaFiles(join(dir, entry.name))
      : [join(dir, entry.name)],
  )

const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false })
for (const file of schemaFiles("tests/unit/dtcg-schemas/2025.10")) {
  ajv.addSchema(JSON.parse(readFileSync(file, "utf8")))
}
const validResolver = ajv.getSchema(
  "https://www.designtokens.org/schemas/2025.10/resolver.json",
)!
const validFormat = ajv.getSchema(
  "https://www.designtokens.org/schemas/2025.10/format.json",
)!

const shipped = themes().map((theme) => ({
  document: JSON.parse(readFileSync(exportFile(theme), "utf8")),
  theme,
}))

describe("the shipped token exports", () => {
  test(`${TOKENS} holds one Resolver document per theme`, () => {
    expect(readdirSync(TOKENS).toSorted()).toEqual(
      themes()
        .map((theme) => `${theme}.resolver.json`)
        .toSorted(),
    )
  })

  test.each(shipped)(
    "$theme validates against the DTCG 2025.10 Resolver and Format schemas",
    ({ document }) => {
      expect(
        validResolver(document),
        JSON.stringify(validResolver.errors),
      ).toBe(true)
    },
  )

  test("the schemas reject a document the format doesn't allow", () => {
    const [{ document }] = shipped
    expect(validResolver({ ...document, $extensions: {} })).toBe(false)
    const sample = structuredClone(document)
    const token = (
      Object.values(sample.sets.base.sources[0]) as {
        $type: string
        $value: { hex: string }
      }[]
    ).find((entry) => entry.$type === "color")!
    token.$value.hex = "#ffffff80"
    expect(validResolver(sample)).toBe(false)
  })

  test.each(shipped)(
    "$theme lists every theme token once, exported or left out with a reason",
    ({ document }) => {
      const exported = [...flattenTokens(document.sets.base.sources[0])]
        .filter(([, token]) => !("$deprecated" in token))
        .map(([path]) => path)
      const omitted = Object.entries(
        document.sets.base.$extensions["dev.opui"].omitted as Record<
          string,
          { description: string; tokens: string[] }
        >,
      )
      for (const [reason, { description }] of omitted) {
        expect(OMISSION_REASONS).toHaveProperty(reason, description)
      }
      expect(omitted.map(([reason]) => reason)).not.toContain("unresolved")
      const paths = new Map(
        Object.keys(builder).map((name) => [name, name.slice(2)]),
      )
      expect(
        [
          ...exported,
          ...omitted.flatMap(([, { tokens }]) =>
            tokens.map((name) => paths.get(name)),
          ),
        ].toSorted(),
        "run pnpm build-token-export",
      ).toEqual([...paths.values()].toSorted())
    },
  )

  test.each(shipped)(
    "$theme resolves every mode to tokens that join tokens.json by path and type, with the hex of their components",
    ({ document }) => {
      const catalog = JSON.parse(
        readFileSync("packages/opui/tokens.json", "utf8"),
      )
      for (const mode of MODES) {
        for (const [path, token] of resolveDocument(document, { mode })) {
          expect(catalog[path]?.$type, path).toBe(token.$type)
          JSON.stringify(token.$value, (_, value) => {
            if (value && typeof value === "object" && "hex" in value) {
              const [l, c, h] = value.components
              expect(value.hex, path).toBe(
                oklchToHex(l, c, h === "none" ? 0 : h),
              )
            }
            return value
          })
        }
      }
    },
  )
})

const like = (value: unknown, shape: unknown): unknown => {
  if (Array.isArray(shape)) {
    return shape.map((item, index) => like((value as unknown[])?.[index], item))
  }
  if (typeof shape === "object" && shape !== null) {
    return Object.fromEntries(
      Object.entries(shape).map(([key, item]) => [
        key,
        like((value as Record<string, unknown>)?.[key], item),
      ]),
    )
  }
  return value
}

describe("Terrazzo", () => {
  const cwd = pathToFileURL(`${process.cwd()}/`)

  const catalog = new Set(
    Object.values(
      JSON.parse(readFileSync("packages/opui/tokens.json", "utf8")) as Record<
        string,
        { $extensions?: { "dev.opui"?: { cssVar?: string } } }
      >,
    ).flatMap((token) => token.$extensions?.["dev.opui"]?.cssVar ?? []),
  )

  const cssOf = async (file: string, src: string) => {
    const config = defineConfig(
      { plugins: [terrazzoCss({ filename: "tokens.css" })] },
      { cwd },
    )
    const { resolver, sources, tokens } = await parse(
      [{ filename: new URL(file, cwd), src }],
      { config },
    )
    const { outputFiles } = await build(tokens, { config, resolver, sources })
    return outputFiles.map(({ contents }) => String(contents)).join("\n")
  }

  const strangers = (css: string) => {
    const properties = new Set(
      [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:/g)].map(
        ([, property]) => property,
      ),
    )
    expect(properties.size).toBeGreaterThan(0)
    return [...properties].filter((property) => !catalog.has(property))
  }

  test.each(["packages/opui/tokens.json", exportFile("default")])(
    "builds CSS from %s that sets only opui tokens",
    async (file) => {
      const css = await cssOf(file, readFileSync(file, "utf8"))
      expect(strangers(css)).toEqual([])
      expect(css).toMatch(/--ui-card-padding: (var\(--ui-space-4\)|16px);/)
    },
  )

  test("flags a property no opui token has, from a file with a group per section", async () => {
    const grouped = regroup(
      JSON.parse(readFileSync("packages/opui/tokens.json", "utf8")),
      "grouped",
    )
    expect(
      strangers(
        await cssOf("grouped.tokens.json", JSON.stringify(grouped, null, 2)),
      ),
    ).toContain("--card-ui-card-padding")
  })

  test.each(shipped)(
    "resolves every mode of $theme to the tokens the reference resolver gives",
    async ({ document, theme }) => {
      const { resolver } = await parse(
        [
          {
            filename: new URL(exportFile(theme), cwd),
            src: readFileSync(exportFile(theme), "utf8"),
          },
        ],
        { config: defineConfig({}, { cwd }) },
      )
      for (const mode of MODES) {
        const resolved = resolver.apply({ mode })
        const tokens = resolveDocument(document, { mode })
        expect(Object.keys(resolved).toSorted(), mode).toEqual(
          [...tokens.keys()].toSorted(),
        )
        for (const [path, token] of tokens) {
          expect(
            {
              $description: resolved[path].$description,
              $type: resolved[path].$type,
              $value: like(resolved[path].$value, token.$value),
            },
            `${mode} ${path}`,
          ).toEqual(token)
        }
      }
    },
  )
})

describe("tokens.json", () => {
  const json = JSON.parse(readFileSync("packages/opui/tokens.json", "utf8"))
  const aliases = [...flattenTokens(json)].filter(
    ([, token]) =>
      typeof token.$value === "string" && token.$value.startsWith("{"),
  )

  test("every alias resolves to a token of its type", () => {
    expect(aliases.length).toBeGreaterThan(150)
    expect(() => resolveAliases(flattenTokens(json))).not.toThrow()
  })

  test("the aliases of the default theme hold the values its export resolves to", () => {
    const document = shipped.find(({ theme }) => theme === "default")!.document
    for (const mode of MODES) {
      const resolved = resolveDocument(document, { mode })
      for (const [path, { $value }] of aliases) {
        const source = resolved.get(path)
        const target = resolved.get(String($value).slice(1, -1))
        if (source && target) {
          expect(source.$value, `${mode} ${path}`).toEqual(target.$value)
        }
      }
    }
  })

  test("validates against the DTCG 2025.10 Format schema, which rejects a value the format doesn't allow", () => {
    expect(validFormat(json), JSON.stringify(validFormat.errors)).toBe(true)
    const sample = structuredClone(json)
    sample["ui-text-strength-light"].$value = "87%"
    expect(validFormat(sample)).toBe(false)
    expect(json.$extensions).toEqual({
      "dev.opui": {
        format: 1,
        version: JSON.parse(readFileSync("packages/opui/package.json", "utf8"))
          .version,
      },
    })
  })

  test("has a value exactly where the default export has one: its light value, or the alias of a token with the same value", () => {
    const base = flattenTokens(
      shipped.find(({ theme }) => theme === "default")!.document.sets.base
        .sources[0],
    )
    const tokens = flattenTokens(json)
    expect([...tokens.keys()].toSorted()).toEqual([...base.keys()].toSorted())
    for (const [path, { $type, $value }] of tokens) {
      expect($type, path).toBe(base.get(path)!.$type)
      if (!aliases.some(([alias]) => alias === path)) {
        expect($value, path).toEqual(base.get(path)!.$value)
      }
    }
  })

  test("Terrazzo reads it to the tokens the reference resolver gives", async () => {
    const { tokens } = await parse(
      [
        {
          filename: new URL(
            "packages/opui/tokens.json",
            pathToFileURL(`${process.cwd()}/`),
          ),
          src: readFileSync("packages/opui/tokens.json", "utf8"),
        },
      ],
      { config: defineConfig({}, { cwd: pathToFileURL(`${process.cwd()}/`) }) },
    )
    const resolved = resolveAliases(flattenTokens(json))
    expect(Object.keys(tokens).toSorted()).toEqual(
      [...resolved.keys()].toSorted(),
    )
    for (const [path, token] of resolved) {
      expect(
        {
          $type: tokens[path].$type,
          $value: like(tokens[path].$value, token.$value),
        },
        path,
      ).toEqual({ $type: token.$type, $value: token.$value })
    }
  })

  test("gives a token the value the default theme exports, or the alias of the token its default or first fallback link reads when that token has a value of the same type", () => {
    const token = (
      name: string,
      fields: Partial<CatalogToken>,
    ): CatalogToken => ({
      chain:
        fields.fallback === undefined ? [] : fallbackChain(fields.fallback),
      description: name,
      kind: "optional",
      name,
      optional: true,
      section: "g",
      tier: "global",
      type: "dimension",
      value: "",
      ...fields,
    })
    const px = (value: number) => ({
      $type: "dimension",
      $value: { unit: "px" as const, value },
    })
    const json = tokensJson(
      [
        {
          key: "g",
          tokens: [
            token("--ui-space", {
              kind: "declared",
              optional: undefined,
              value: "1rem",
            }),
            token("--ui-step", {
              kind: "declared",
              optional: undefined,
              value: "var(--ui-space)",
            }),
            token("--ui-gap", { fallback: "var(--ui-space)" }),
            token("--ui-row-gap", {
              fallback: "var(--ui-gap, var(--ui-space))",
            }),
            token("--ui-scaled", { fallback: "calc(var(--ui-space) * 2)" }),
            token("--ui-padding", {
              fallback: "var(--ui-space)",
              presence: true,
            }),
            token("--ui-inner", {
              fallback: "var(--ui-padding, var(--ui-space))",
            }),
            token("--ui-accent", {
              example: "red",
              perComponent: true,
              type: "color",
            }),
            token("--ui-tint", { fallback: "var(--ui-accent)", type: "color" }),
            token("--ui-weight", {
              fallback: "var(--ui-space)",
              type: "number",
            }),
            token("--ui-size", { example: "1rem", kind: "opt-in" }),
            token("--ui-a", { fallback: "var(--ui-b)" }),
            token("--ui-b", { fallback: "var(--ui-a)" }),
          ],
        },
      ],
      {
        exported: new Map<string, DtcgToken>([
          ["ui-gap", px(16)],
          ["ui-inner", px(16)],
          ["ui-row-gap", px(16)],
          ["ui-scaled", px(32)],
          ["ui-space", px(16)],
          ["ui-step", px(16)],
          ["ui-tint", px(16)],
          ["ui-weight", { $type: "number", $value: 2 }],
        ]),
        version: "6.1.0",
      },
    )
    expect(json.$extensions).toEqual({
      "dev.opui": { format: 1, version: "6.1.0" },
    })
    expect(
      Object.fromEntries(
        Object.entries(json as Record<string, { $value?: unknown }>)
          .filter(([key, value]) => !key.startsWith("$") && "$value" in value)
          .map(([name, value]) => [name, value.$value]),
      ),
    ).toEqual({
      "ui-gap": "{ui-space}",
      "ui-inner": { unit: "px", value: 16 },
      "ui-row-gap": "{ui-gap}",
      "ui-scaled": { unit: "px", value: 32 },
      "ui-space": { unit: "px", value: 16 },
      "ui-step": "{ui-space}",
      "ui-weight": 2,
    })
  })
})
