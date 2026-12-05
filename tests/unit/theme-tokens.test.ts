import { existsSync, readFileSync, readdirSync } from "node:fs"
import paletteSource from "@opui/core/palette.css?raw"
import themeSource from "@opui/css/theme.css?raw"
import { describe, expect, test } from "vitest"
import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"
import {
  type Exceptions,
  THEME_RULES,
  tokenData,
} from "../../packages/opui/bin/theme-rules.mjs"
import {
  generate,
  stylesheets as tokenSheets,
} from "../../scripts/build-tokens.mjs"
import { cssVarRows, stylesheets } from "../../src/component-api/rows"
import { sizeFamily } from "../../src/component-api/token-names"
import type { ComponentApi } from "../../src/component-api/types"
import { BRAND_TOKENS, CORNER_TOKENS, FONT_TOKENS } from "../../src/utils/theme"
import { scaledTokens } from "../../src/tokens/tokens-json"
import { themeTokens } from "../../src/utils/theme-tokens"

const themeSheet = scanStylesheet(themeSource)
const primitiveBlock = ({ rules }: { rules: string[] }) =>
  rules.join(" > ") === "@layer theme.base > :where(html)"
const tokens = themeTokens()
const find = (name: string) => tokens.find((token) => token.name === name)

const selectorList = (selector: string) => {
  const list = selector.trim().replace(/^:where\(([\s\S]*)\)$/, "$1")
  const parts = [""]
  let depth = 0
  for (const char of list) {
    if (char === "(") depth++
    if (char === ")") depth--
    if (char === "," && depth === 0) parts.push("")
    else parts[parts.length - 1] += char
  }
  return parts.map((part) => part.replaceAll(/\s+/g, ""))
}

const componentReads = [
  ...readdirSync("packages/opui/css/components").map(
    (file) => `packages/opui/css/components/${file}`,
  ),
  ...readdirSync("packages/opui/core").map(
    (file) => `packages/opui/core/${file}`,
  ),
]
  .filter((file) => file.endsWith(".css"))
  .flatMap((file) => scanStylesheet(readFileSync(file, "utf8")).reads)

type Read = (typeof componentReads)[number]

const paletteSourceScopes = (css: string) => {
  const blocks = Map.groupBy(scanStylesheet(css).declarations, ({ rules }) =>
    rules.join(" > "),
  )
  return [...blocks.values()]
    .map((declarations) => ({
      properties: declarations.map(({ property }) => property),
      selectors: selectorList(declarations[0].rules.at(-1) ?? ""),
    }))
    .filter(({ properties }) => properties.includes("--ui-palette-source"))
}

describe("theme tokens", () => {
  test("every token the quick theme controls write exists in theme.css", () => {
    for (const token of [...BRAND_TOKENS, ...CORNER_TOKENS, ...FONT_TOKENS]) {
      expect(find(token)).toBeDefined()
    }
  })

  test("the primitive block reads no other token, so primitives inherit into every scope", () => {
    const reads = themeSheet.declarations
      .filter(
        (declaration) =>
          primitiveBlock(declaration) &&
          declaration.property.startsWith("--ui-") &&
          /var\(--(?:ui-|_)/.test(declaration.value),
      )
      .map(({ property }) => property)
    expect(reads).toEqual([])
  })

  test("the contrast rules set primitives only, and both set the same ones", () => {
    const bodies = [
      ":where(html:not(.ui-contrast-normal))",
      ":where(.ui-contrast-more)",
    ].map((selector) =>
      themeSheet.declarations
        .filter(({ rules }) => rules.at(-1) === selector)
        .map(({ property, value }) => `${property}: ${value}`)
        .join("; "),
    )
    expect(bodies[0]).not.toBe("")
    expect(bodies[0]).toBe(bodies[1])
    expect(bodies[0]).not.toMatch(/var\(--(?:ui-|_)/)
  })

  test("every primitive token is set in the primitive block", () => {
    const primitives = new Set(
      [
        ...themeSheet.declarations.filter(primitiveBlock),
        ...themeSheet.comments
          .filter(primitiveBlock)
          .flatMap(
            ({ text }) =>
              scanStylesheet(text.replace(/^\s*Example:/, "")).declarations,
          ),
      ].map(({ property }) => property),
    )
    for (const token of tokens) {
      if (token.tier !== "primitive") continue
      expect(
        primitives.has(token.name) || token.name === "--ui-primary-source",
        token.name,
      ).toBe(true)
    }
  })

  test("every scope that sets --ui-palette-source re-derives the palette", () => {
    const derived = paletteSourceScopes(paletteSource).find(({ properties }) =>
      properties.includes("--ui-color-1"),
    )?.selectors
    const scopes = paletteSourceScopes(themeSource).flatMap(
      ({ selectors }) => selectors,
    )
    expect(scopes).toContain(".ui-warning")
    for (const scope of scopes) expect(derived, scope).toContain(scope)
  })
})

describe("component css variables", () => {
  const apis = Object.values(
    import.meta.glob<{ default: ComponentApi }>(
      "../../src/component-api/*/api.ts",
      { eager: true },
    ),
  ).map((module) => module.default)

  test("every api maps to existing stylesheets", () => {
    for (const api of apis) {
      for (const file of stylesheets(api)) {
        expect(existsSync(file), `${api.component}: ${file}`).toBe(true)
      }
    }
  })

  test("button reads its size and radius tokens", () => {
    const button = apis.find((api) => api.component === "Button")!
    const names = cssVarRows(button).map((row) => row.name)
    expect(names).toContain("--ui-button-radius")
    expect(names).toContain("--ui-button-size")
    expect(names).toContain("--ui-state-disabled-opacity")
    expect(names).toEqual(names.toSorted())
  })
})

describe("scaled tokens", () => {
  const scaled = scaledTokens(tokens)

  test("follow the primitive they are scaled by", () => {
    expect(scaled.get("--ui-control-size")).toBe("--ui-density")
    expect(scaled.get("--ui-button-size")).toBe("--ui-density")
    expect(scaled.get("--ui-space-4")).toBe("--ui-space-scale")
    expect(scaled.has("--ui-radius")).toBe(false)
    expect(scaled.get("--ui-card-padding")).toBe("--ui-space-scale")
    expect(scaled.has("--ui-tabs-selected-radius")).toBe(false)
  })
})

const chainBases = (reads: Read[]) =>
  new Set(
    reads.flatMap((read) =>
      read.kind === "var" &&
      read.token.startsWith("--ui-") &&
      read.fallback !== undefined
        ? (read.fallback.match(/--ui-[\w-]+/g) ?? [])
        : [],
    ),
  )

const unneededProblem = (
  name: string,
  set: Set<string>,
  bases: Set<string>,
) => {
  if (set.has(name) || bases.has(name)) return undefined
  if (sizeFamily(name)?.some((member) => set.has(member))) return undefined
  return `${name} is set by no example theme or Theme builder control, and no token falls back to it. Remove it and read what it falls back to: a token is added when a theme needs a value the globals and chains don't give, since one can be added in 6.x but not removed. A size step stays while a theme sets its family, and a token another one falls back to stays as the base of that chain`
}

const overridesIn = (css: string) =>
  scanStylesheet(css)
    .declarations.filter(({ property }) => property.startsWith("--ui-"))
    .map(({ property, value }) => ({ name: property, value }))

const exampleThemes = readdirSync("packages/opui/themes")
  .filter((file) => file.endsWith(".css"))
  .map((file) => ({
    file,
    overrides: overridesIn(
      readFileSync(`packages/opui/themes/${file}`, "utf8"),
    ),
  }))

const builderTokens = new Set(
  readFileSync("src/utils/theme-builder-controls.ts", "utf8").match(
    /(?<=")--ui-[\w-]+(?=")/g,
  ),
)

describe("global first", () => {
  test("every optional token is set by an example theme or the Theme builder, or is the base of a chain", () => {
    const set = new Set([
      ...builderTokens,
      ...exampleThemes.flatMap(({ overrides }) =>
        overrides.map(({ name }) => name),
      ),
    ])
    const bases = chainBases(componentReads)
    expect(
      tokens
        .filter((token) => token.optional)
        .map((token) => unneededProblem(token.name, set, bases))
        .filter(Boolean),
    ).toEqual([])
  })

  test("samples the unneeded token rule must flag and must keep", () => {
    const bases = chainBases(
      scanStylesheet(
        "a { padding: var(--ui-card-padding-block, var(--ui-card-padding, 1px)) }",
      ).reads,
    )
    const set = new Set([
      "--ui-card-padding-block",
      "--ui-chip-size-large",
      "--ui-avatar-size",
    ])
    expect(unneededProblem("--ui-chip-gap", set, bases)).toContain("Remove it")
    expect(unneededProblem("--ui-card-radius-small", set, bases)).toContain(
      "Remove it",
    )
    expect(
      [
        "--ui-card-padding",
        "--ui-card-padding-block",
        "--ui-chip-size-small",
        "--ui-avatar-size-x-small",
      ].map((name) => unneededProblem(name, set, bases)),
    ).toEqual([undefined, undefined, undefined, undefined])
  })
})

const THEME_CHECK_EXCEPTIONS: Record<string, Exceptions> = {
  bootstrap: {
    "contrast-revert": {
      "--ui-backdrop-bg-color":
        "Bootstrap's modal backdrop, black at 50%, and no text sits on it: in light mode theme.css's backdrop follows --ui-text, which more contrast moves from an 87% to a 90% mix, and in dark mode it reads --ui-surface, which more contrast leaves alone",
      "--ui-button-on-accent":
        "white, 5.4:1 on the gray and 11.5:1 on the darker gray the theme sets under more contrast, and black, 10.2:1 on the dark mode gray",
      "--ui-critical":
        "Bootstrap's danger red, 4.5:1 on the light surface and 3.4:1 on the dark one: the meter's bar in its worst range, the file upload's error border and remove overlay, and the critical button's outline and hover tints paint it as is; text and fills come from --ui-critical-text and --ui-critical-fill, which theme.css still clamps from it under more contrast",
      "--ui-focus-ring-width":
        "0.25rem, 4px at the default text size, wider than theme.css's 3px under more contrast",
      "--ui-info":
        "Bootstrap's info cyan: only the abbr and dfn underline paints it as is, 2.0:1 on the light surface and 7.9:1 on the dark one; text and fills come from --ui-info-text and --ui-info-fill, which theme.css still clamps from it under more contrast",
      "--ui-neutral":
        "Bootstrap's secondary gray, which no component paints as is: text and fills come from --ui-neutral-text and --ui-neutral-fill, which theme.css still clamps from it under more contrast",
      "--ui-success":
        "Bootstrap's success green, which no component paints as is: text and fills come from --ui-success-text and --ui-success-fill, which theme.css still clamps from it under more contrast",
    },
  },
  brutalist: {
    "contrast-revert": {
      "--ui-backdrop-bg-color":
        "black at 80%, and no text sits on it: in light mode theme.css's backdrop follows --ui-text, which more contrast moves from an 87% to a 90% mix, and in dark mode it reads --ui-surface, which more contrast leaves alone",
    },
  },
  govuk: {
    "contrast-revert": {
      "--ui-button-on-accent-filled":
        "white, 5.3:1 on GOV.UK's green and 8.4:1 on the darker green the theme sets under more contrast",
      "--ui-chip-text-color": "GOV.UK's tag text, 9.1:1 on its own tag fill",
      "--ui-critical":
        "GOV.UK's error red, 5.2:1 on the light surface and 3.8:1 on the dark one: the meter's bar in its worst range, the file upload's error border and remove overlay, and the critical button's outline and hover tints paint it as is; the theme hands --ui-critical-text and --ui-critical-fill back under more contrast, where theme.css clamps them from it",
      "--ui-info":
        "GOV.UK's blue: only the abbr and dfn underline paints it as is, 5.2:1 on the light surface and 3.8:1 on the dark one; the theme hands --ui-info-text and --ui-info-fill back under more contrast, where theme.css clamps them from it",
      "--ui-success":
        "GOV.UK's green, which no component paints as is: the theme hands --ui-success-text and --ui-success-fill back under more contrast, where theme.css clamps them from it",
    },
  },
  material: {
    "contrast-revert": {
      "--ui-backdrop-bg-color":
        "Material's 32% black scrim, the same in every mode, and no text sits on it: in light mode theme.css's backdrop follows --ui-text, which more contrast moves from an 87% to a 90% mix, and in dark mode it reads --ui-surface, which more contrast leaves alone",
      "--ui-choice-ripple-bg-color":
        "Material's 8% state layer: theme.css's follows --ui-text, which more contrast moves only from an 87% to a 90% mix",
      "--ui-critical":
        "Material's error red, 6.3:1 on the light surface and 10.8:1 on the dark one: the meter's bar in its worst range, the file upload's error border and remove overlay, and the critical button's outline and hover tints paint it as is; text and fills come from --ui-critical-text and --ui-critical-fill, which theme.css still clamps from it under more contrast",
    },
  },
  shadcn: {
    "contrast-revert": {
      "--ui-backdrop-bg-color":
        "shadcn's overlay, black at 50%, and no text sits on it: in light mode theme.css's backdrop follows --ui-text, which more contrast moves from an 87% to a 90% mix, and in dark mode it reads --ui-surface, which more contrast leaves alone",
      "--ui-critical":
        "shadcn's destructive red, 4.8:1 on the light surface and 6.8:1 on the dark one: the meter's bar in its worst range, the file upload's error border and remove overlay, and the critical button's outline and hover tints paint it as is; text and fills come from --ui-critical-text and --ui-critical-fill, which theme.css still clamps from it under more contrast",
      "--ui-on-primary": "14.2:1 or more on its --ui-primary",
      "--ui-range-thumb-bg-color":
        "shadcn's white slider thumb, outlined in --ui-range-thumb-border-color: var(--ui-primary), which follows more contrast",
    },
  },
  "vice-city": {
    "contrast-revert": {
      "--ui-backdrop-bg-color":
        "Vice City's tinted backdrop at 45% and 65%, and no text sits on it: in light mode theme.css's backdrop follows --ui-text, which more contrast moves from an 87% to a 90% mix, and in dark mode it reads --ui-surface, which more contrast leaves alone",
    },
  },
}

describe("example themes", () => {
  const data = tokenData(
    JSON.parse(
      generate({
        read: (file: string) => readFileSync(file, "utf8"),
        sheets: tokenSheets(),
      }).outputs.get("packages/opui/tokens.json")!,
    ),
  )
  const sheets = readdirSync("packages/opui/themes")
    .filter((file) => file.endsWith(".css"))
    .map((file) => ({
      name: file.replace(/\.css$/, ""),
      sheet: scanStylesheet(
        readFileSync(`packages/opui/themes/${file}`, "utf8"),
      ),
    }))

  test.each(THEME_RULES)("pass the $id rule of the theme check", (rule) => {
    expect(sheets).toHaveLength(6)
    expect(
      sheets.flatMap(({ name, sheet }) =>
        rule(sheet, data, { exceptions: THEME_CHECK_EXCEPTIONS[name] }).map(
          ({ line, message }) => `${name}.css:${line}: ${message}`,
        ),
      ),
    ).toEqual([])
  })

  test("each exception is still needed", () => {
    const flagged = new Set(
      sheets.flatMap(({ name, sheet }) =>
        THEME_RULES.flatMap((rule) =>
          rule(sheet, data).map(({ token }) => `${name} ${rule.id} ${token}`),
        ),
      ),
    )
    expect(
      Object.entries(THEME_CHECK_EXCEPTIONS)
        .flatMap(([name, exceptions]) =>
          Object.entries(exceptions).flatMap(([id, set]) =>
            Object.keys(set).map((token) => `${name} ${id} ${token}`),
          ),
        )
        .filter((key) => !flagged.has(key)),
    ).toEqual([])
  })
})
