import { existsSync, readFileSync, readdirSync } from "node:fs"
import paletteSource from "@opui/core/palette.css?raw"
import themeSource from "@opui/css/theme.css?raw"
import { describe, expect, test } from "vitest"
import {
  scanStylesheet,
  tidy,
  varOf,
} from "../../packages/opui/bin/stylesheet.mjs"
import { cssVarRows, stylesheets } from "../../src/component-api/rows"
import type { ComponentApi } from "../../src/component-api/types"
import { BRAND_TOKENS, CORNER_TOKENS, FONT_TOKENS } from "../../src/utils/theme"
import { paletteSteps } from "../../src/utils/palette-steps"
import { themeTokenDescriptions } from "../../src/utils/theme-token-descriptions"
import { themeTokenPromises } from "../../src/utils/theme-token-promises"
import { themeTokenTiers } from "../../src/utils/theme-token-tiers"
import {
  LOCAL_TOKENS,
  OPTIONAL_GLOBALS,
  parseThemeTokens,
  scaledTokens,
  sectionKey,
  setThemeToken,
  themeTokenSections,
  themeTokens,
  tokenTier,
} from "../../src/utils/theme-tokens"
import { tokenType, tokensJson } from "../../src/utils/tokens-json"

const sections = parseThemeTokens()
const themeSheet = scanStylesheet(themeSource)
const primitiveBlock = ({ rules }: { rules: string[] }) =>
  rules.join(" > ") === "@layer theme.base > :where(html)"
const tokens = themeTokens()
const find = (name: string) => tokens.find((token) => token.name === name)
const steps = new Set(paletteSteps().map((step) => step.name))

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

const fallbacksIn = (reads: Read[], name: string) => [
  ...new Set(
    reads.flatMap((read) =>
      read.kind === "var" && read.token === name && read.fallback !== undefined
        ? [read.fallback]
        : [],
    ),
  ),
]

const fallbacksOf = (name: string) => fallbacksIn(componentReads, name)

const optInRead = (name: string, reads: Read[]) =>
  reads.some(
    (read) =>
      read.token === name &&
      (read.kind === "var"
        ? read.fallback === undefined
        : read.value === undefined),
  ) || fallbacksIn(reads, name).length === 0

const unsetProblem = (description = "") =>
  /(^|[.:;] )When unset\b/.test(description)
    ? undefined
    : 'an opt-in token says what an unset theme gets in a sentence starting "When unset"'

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
  test("sections follow the headers in theme.css", () => {
    expect(
      sections
        .filter((section) => section.tokens.length > 0)
        .map((section) => section.title),
    ).toEqual([
      "Color scheme",
      "Palette",
      "Palette shades",
      "Intent tokens",
      "Primary",
      "Text",
      "Surfaces",
      "Borders",
      "Field / input",
      "Focus ring",
      "Typography",
      "Code",
      "Spacing",
      "Controls",
      "Control sizes",
      "Accordion",
      "Avatar",
      "Badge",
      "Breadcrumb",
      "Button",
      "Callout",
      "Card",
      "Carousel",
      "Chip",
      "Dialog",
      "Drawer",
      "List",
      "Menu",
      "Message",
      "Progress",
      "Range",
      "Rating",
      "Select",
      "Spinner",
      "Stepper",
      "Table",
      "Tabs",
      "Timeline",
      "Toast",
      "Toggle button",
      "Tooltip",
      "Divider",
      "Motion",
      "Contrast",
      "State",
      "Icons",
      "Choice controls",
      "Elevation",
      "Overlays",
      "Safe areas",
    ])
  })

  test("the table adds the palette steps and the local tokens", () => {
    const titles = themeTokenSections().map((section) => section.title)
    expect(titles.indexOf("Palette steps")).toBe(titles.indexOf("Palette") + 1)
    expect(titles.at(-1)).toBe("Local tokens")
    const names = (title: string) =>
      themeTokenSections()
        .find((section) => section.title === title)!
        .tokens.map((token) => token.name)
    expect(names("Palette steps")).toEqual(
      ["color", "gray"].flatMap((family) =>
        Array.from({ length: 16 }, (_, index) => `--ui-${family}-${index + 1}`),
      ),
    )
    expect(names("Palette steps").every((name) => find(name))).toBe(true)
    expect(names("Local tokens")).toEqual(
      LOCAL_TOKENS.map((token) => token.name),
    )
    expect(names("Local tokens").some((name) => find(name))).toBe(false)
  })

  test("every token a stylesheet reads is a theme token or a local token", () => {
    const reads = new Set(
      componentReads
        .filter(
          ({ kind, token }) => kind === "var" && token.startsWith("--ui-"),
        )
        .map(({ token }) => token),
    )
    const inputs = LOCAL_TOKENS.map((token) => token.name)
    expect(
      [...reads].filter((name) => !find(name) && !inputs.includes(name)),
    ).toEqual([])
    for (const name of inputs) {
      expect(reads, name).toContain(name)
      expect(themeSource, name).not.toContain(`${name}:`)
    }
  })

  test("every token is declared once", () => {
    const names = tokens.map((token) => token.name)
    expect(new Set(names).size).toBe(names.length)
    expect(find("--ui-border-color")).toBeDefined()
    expect(find("--ui-radius")).toBeDefined()
  })

  test("the parser skips print-only values", () => {
    const parsed = parseThemeTokens(`@layer theme.base {
  :where(html) {
    /* Color scheme */
    --x-scheme: light;
  }

  :where(html.ui-dark) {
    --x-scheme: dark;
  }

  @media print {
    :where(html),
    .ui-dark {
      --x-scheme: print;
    }
  }
}
`)
    expect(parsed.flatMap(({ tokens }) => tokens)).toEqual([
      { dark: "dark", name: "--x-scheme", value: "light" },
    ])
  })

  test("the parser reads light, dark, more-contrast and optional values", () => {
    const parsed = parseThemeTokens(`@layer theme.base {
  :where(html) {
    /* Text - text colors */
    --x-text: var(--x-ink);
    /* --x-source: red; */
    --x-shadow:
      0 1px red,
      0 2px blue;

    /* Motion */
    --x-motion: 1;
  }

  :where(html.ui-dark) {
    --x-text: white;
    --x-dark-only: 1;
  }

  @media (prefers-color-scheme: dark) {
    :where(html:not(.ui-light)) {
      --x-text: white;
    }
  }

  .ui-card {
    --x-card: 1;
  }

  :where(html:dir(rtl)) {
    --x-motion: -1;
  }

  @container style(--ui-contrast: more) {
    :where(*) {
      --x-text: black;
    }
  }
}
`)
    expect(parsed).toEqual([
      {
        note: "text colors",
        title: "Text",
        tokens: [
          {
            dark: "white",
            moreContrast: "black",
            name: "--x-text",
            value: "var(--x-ink)",
          },
          { name: "--x-source", optional: true, value: "red" },
          { name: "--x-shadow", value: "0 1px red, 0 2px blue" },
        ],
      },
      {
        note: undefined,
        title: "Motion",
        tokens: [{ name: "--x-motion", value: "1" }],
      },
    ])
  })

  test("theme.css has dark and more-contrast overrides, and optional tokens", () => {
    expect(tokens.filter((token) => token.dark).length).toBeGreaterThan(0)
    expect(tokens.filter((token) => token.moreContrast).length).toBeGreaterThan(
      0,
    )
    expect(tokens.filter((token) => token.optional).length).toBeGreaterThan(0)
  })

  test("every token has a design token type, unless the format has none for it", () => {
    expect(
      tokens
        .filter((token) => !tokenType(token.name))
        .map((token) => token.name)
        .toSorted(),
    ).toEqual([
      "--ui-button-active-translate",
      "--ui-button-edge",
      "--ui-button-focus",
      "--ui-button-hover",
      "--ui-button-hover-translate",
      "--ui-choice-checked",
      "--ui-color-scheme",
      "--ui-contrast",
      "--ui-control-disabled",
      "--ui-ease-move",
      "--ui-icon-check",
      "--ui-icon-clear",
      "--ui-icon-close",
      "--ui-icon-critical",
      "--ui-icon-decrease",
      "--ui-icon-expand",
      "--ui-icon-hide",
      "--ui-icon-increase",
      "--ui-icon-info",
      "--ui-icon-invalid",
      "--ui-icon-next",
      "--ui-icon-rating",
      "--ui-icon-rating-empty",
      "--ui-icon-show",
      "--ui-icon-sort",
      "--ui-icon-success",
      "--ui-icon-warning",
      "--ui-link-focus",
      "--ui-surface-image",
      "--ui-surface-raised-image",
      "--ui-table-caption-text-align",
    ])
  })

  test("every token has a description and no description is stale", () => {
    const names = themeTokenSections()
      .flatMap((section) => section.tokens)
      .map((token) => token.name)
    for (const name of names) {
      expect(themeTokenDescriptions[name], name).toBeTruthy()
      expect(themeTokenDescriptions[name], name).not.toContain("undefined")
    }
    for (const name of Object.keys(themeTokenDescriptions)) {
      expect(names, name).toContain(name)
    }
    const written = Object.keys(themeTokenDescriptions).filter(
      (name) => !steps.has(name),
    )
    expect(written).toEqual(written.toSorted())
  })

  test("an opt-in token says what an unset theme gets", () => {
    const missing = tokens
      .filter(
        (token) => token.optional && optInRead(token.name, componentReads),
      )
      .filter((token) => unsetProblem(themeTokenDescriptions[token.name]))
      .map((token) => token.name)
    expect(missing).toEqual([])
  })

  test.each([
    ["a { color: var(--ui-x) }", true],
    ["@container style(--ui-x) { a { color: var(--ui-x, red) } }", true],
    ["a { color: var(--ui-y, var(--ui-x)) }", true],
    ["a { color: var(--ui-x, red) }", false],
  ])("%s reads --ui-x as an opt-in token: %s", (css, optIn) => {
    expect(optInRead("--ui-x", scanStylesheet(css).reads)).toBe(optIn)
  })

  test.each([
    ["Border of a thing. Unset, none.", false],
    ["Border of a thing. When unset, none.", true],
    ["When unset, the label inherits its weight.", true],
  ])("%s says what an unset theme gets: %s", (description, ok) => {
    expect(unsetProblem(description) === undefined).toBe(ok)
  })

  test("every promise names declared tokens and is sorted", () => {
    for (const [name, promise] of Object.entries(themeTokenPromises)) {
      expect(find(name), name).toBeDefined()
      for (const against of promise.against) {
        for (const read of against.match(/--ui-[\w-]+/g) ?? [])
          expect(find(read), read).toBeDefined()
      }
    }
    expect(Object.keys(themeTokenPromises)).toEqual(
      Object.keys(themeTokenPromises).toSorted(),
    )
  })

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

  test("an optional token has one fallback, unless it is an optional global with a default per component", () => {
    const optional = tokens.filter((token) => token.optional)
    for (const token of optional) {
      const fallbacks = fallbacksOf(token.name)
      if ((OPTIONAL_GLOBALS as readonly string[]).includes(token.name)) {
        expect(fallbacks.length, token.name).toBeGreaterThan(1)
      } else {
        expect(fallbacks.length, token.name).toBeLessThanOrEqual(1)
      }
    }
    for (const name of OPTIONAL_GLOBALS) {
      expect(find(name)?.optional, name).toBe(true)
    }
    expect([...OPTIONAL_GLOBALS]).toEqual([...OPTIONAL_GLOBALS].toSorted())
  })

  test("every token has a tier, and no tier is stale", () => {
    const names = new Set(tokens.map((token) => token.name))
    for (const name of Object.keys(themeTokenTiers)) {
      expect(names, name).toContain(name)
      expect(OPTIONAL_GLOBALS, name).not.toContain(name)
    }
    for (const tier of ["component", "primitive", "scale"]) {
      const names = Object.entries(themeTokenTiers)
        .filter(([name, candidate]) => candidate === tier && !steps.has(name))
        .map(([name]) => name)
      expect(names, tier).toEqual(names.toSorted())
    }
    expect(tokenTier("--ui-palette-hue")).toBe("primitive")
    expect(tokenTier("--ui-font-size-300")).toBe("scale")
    for (const name of steps) expect(tokenTier(name), name).toBe("scale")
    expect(tokenTier("--ui-anchor-position-area")).toBe("local")
    expect(tokenTier("--ui-primary")).toBe("global")
    expect(tokenTier("--ui-selected")).toBe("global")
    expect(tokenTier("--ui-button-size")).toBe("component")
    expect(tokenTier("--ui-code-bg-color")).toBe("component")
    expect(tokenTier("--ui-backdrop-bg-color")).toBe("global")
    expect(tokenTier("--ui-control-size")).toBe("global")
    const primitives = new Set(
      [
        ...themeSheet.declarations.filter(primitiveBlock),
        ...themeSheet.comments
          .filter(primitiveBlock)
          .flatMap(({ text }) => scanStylesheet(text).declarations),
      ].map(({ property }) => property),
    )
    for (const token of tokens) {
      if (tokenTier(token.name) !== "primitive") continue
      expect(
        primitives.has(token.name) || token.name === "--ui-primary-source",
        token.name,
      ).toBe(true)
    }
  })

  test("a declared token is read without a fallback", () => {
    const declared = tokens.filter((token) => !token.optional)
    const withFallback = declared
      .filter((token) => fallbacksOf(token.name).length > 0)
      .map((token) => token.name)
    expect(withFallback).toEqual([])
  })

  test("tokens.json holds native values where the CSS allows and the CSS beside them", () => {
    const json = tokensJson()
    expect(json.contrast["ui-control-accent-min-lightness-dark"]).toMatchObject(
      {
        $type: "number",
        $value: 0.8,
      },
    )
    expect(
      json.contrast["ui-control-accent-min-lightness-dark"].$extensions.opui,
    ).toMatchObject({ css: "0.8", modes: { "more-contrast": "0.9" } })
    expect(json.borders["ui-border-width"]).toMatchObject({
      $type: "dimension",
      $value: { unit: "px", value: 1 },
    })
    expect(json.typography["ui-font-size-caption"]).toMatchObject({
      $type: "dimension",
      $value: "{typography.ui-font-size-100}",
    })
    expect(json.contrast["ui-text-strength-light"]).toMatchObject({
      $value: "87%",
    })
    expect(
      json.contrast["ui-text-strength-light"].$extensions.opui.css,
    ).toBeUndefined()
    expect(json.state["ui-selected"]).toMatchObject({
      $extensions: { opui: { optional: true, tier: "global" } },
    })
    expect(json.state["ui-selected"].$value).toBeUndefined()
  })

  test("tokens.json groups have fixed keys, not slugs of the theme.css comments", () => {
    expect(Object.keys(tokensJson())).toEqual(
      expect.arrayContaining(["field", "intent", "local-tokens"]),
    )
    expect(() => sectionKey("Field and input")).toThrow(
      'The theme.css section "Field and input" has no key',
    )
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

  test("setThemeToken replaces the light declaration only", () => {
    const css = setThemeToken(
      "html {\n  --x: 1;\n}\nhtml.ui-dark {\n  --x: 2;\n}\n",
      "--x",
      "3",
    )
    expect(css).toBe("html {\n  --x: 3;\n}\nhtml.ui-dark {\n  --x: 2;\n}\n")
    expect(() => setThemeToken(css, "--missing", "1")).toThrow()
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

const SPACE_SUFFIX = /-(gap|padding|margin|inset)(-|$)/
const PART_SIZE_SUFFIX = /-size(-|$)/
const UNSCALED_SIZE =
  /-(font|icon|indicator)-size|-(max|min)-inline-size$|-min-size$|^--ui-(dialog|drawer|fluid|menu|toast)-/

const scaledBy = (name: string, scaled: Map<string, string>) =>
  scaled.get(name) ??
  (SPACE_SUFFIX.test(name)
    ? "--ui-space-scale"
    : PART_SIZE_SUFFIX.test(name) && !UNSCALED_SIZE.test(name)
      ? "--ui-density"
      : undefined)

const absoluteLength = (value: string) =>
  [...value.matchAll(/(\d*\.?\d+)(px|rem)\b/g)].some(
    ([, number]) => Number(number) !== 0,
  )

const scaledOverrideProblem = (
  name: string,
  value: string,
  scaled: Map<string, string>,
) => {
  const primitive = scaledBy(name, scaled)
  if (!primitive || value.trim() === "revert-layer" || !absoluteLength(value))
    return undefined
  return [primitive, ...scaled.keys()].some((token) =>
    value.includes(`var(${token})`),
  )
    ? undefined
    : `${name}: ${value} drops ${primitive}, so the size stops following it. Write calc(<length> * var(${primitive})), or calc(<length> * var(${primitive}) / <your ${primitive}>) for the length it has at a value your theme sets, or build it from another scaled token. A gap, padding, margin or inset follows --ui-space-scale and the size of a control part --ui-density, unless the token's default follows another; a plain 0, a font-relative length and a container width need neither`
}

const overridesIn = (css: string) =>
  scanStylesheet(css)
    .declarations.filter(({ property }) => property.startsWith("--ui-"))
    .map(({ property, value }) => ({ name: property, value }))

const COLOR_ROLE =
  /^--ui-(text(-strong|-subtle)?|on-[\w-]+)$|-(text-color|border-color)$|-text$/
const LITERAL_COLOR =
  /oklch\(\s*(from\s+var\([^)]*\)\s+)?-?[\d.]|#[\da-f]{3,8}\b|\b(black|white)\b/i

const CONTRAST_KEPT: Record<string, string> = {
  "bootstrap --ui-button-on-accent":
    "white and black on its own secondary gray --ui-button-accent, which more contrast doesn't change either: 5.4:1 and 10.1:1",
  "bootstrap --ui-on-inverse": "15.4:1 or more on its --ui-surface-inverse",
  "govuk --ui-chip-text-color": "GOV.UK's tag text, 9.1:1 on its own tag fill",
  "govuk --ui-field-border-color": "black and white, 19.6:1 on the page",
  "govuk --ui-on-inverse": "19.6:1 on its --ui-surface-inverse",
  "govuk --ui-text-subtle":
    "GOV.UK's secondary text, 8.1:1 or more on the page and tonal surfaces",
  "material --ui-on-inverse": "10.2:1 or more on its --ui-surface-inverse",
  "material --ui-on-primary-tonal": "7.2:1 or more on its --ui-primary-tonal",
  "shadcn --ui-on-primary": "14.2:1 or more on its --ui-primary",
}

const lightnessLimit = (name: string) =>
  Number(
    themeSheet.declarations.find(({ property }) => property === name)?.value,
  )

const branches = (value: string) => {
  const inner = value.match(/^light-dark\(([\s\S]*)\)$/)?.[1]
  if (!inner) return [value, value]
  let depth = 0
  for (let index = 0; index < inner.length; index++) {
    if (inner[index] === "(") depth++
    if (inner[index] === ")") depth--
    if (inner[index] === "," && depth === 0)
      return [inner.slice(0, index), inner.slice(index + 1)]
  }
  return [inner, inner]
}

const lightnessOf = (color: string) =>
  Number(
    color.match(/oklch\(\s*(?:from\s+var\([^)]*\)\s+)?(-?[\d.]+)/)?.[1] ??
      Number.NaN,
  )

const contrastProblems = (css: string, theme: string) => {
  const { declarations } = scanStylesheet(css)
  const block = (...rules: string[]) =>
    new Set(
      declarations
        .filter((declaration) =>
          declaration.rules.join(" > ").endsWith(rules.join(" > ")),
        )
        .map(({ property }) => property)
        .filter((name) => name.startsWith("--ui-")),
    )
  const media = block(
    "@media (prefers-contrast: more)",
    ":where(html:not(.ui-contrast-normal), html:not(.ui-contrast-normal) .ui-scope)",
  )
  const scope = block(":where(.ui-contrast-more, .ui-contrast-more .ui-scope)")
  const main = declarations
    .filter(
      ({ property, rules }) =>
        property.startsWith("--ui-") &&
        rules.includes(":where(html, .ui-scope, .ui-contrast-more)"),
    )
    .map(({ property, value }) => [property, value])
  const maxLight = lightnessLimit("--_ui-text-max-lightness")
  const minDark = lightnessLimit("--_ui-text-min-lightness")
  return main
    .filter(([name, value]) => {
      if (!COLOR_ROLE.test(name) || !LITERAL_COLOR.test(value)) return false
      if (media.has(name) && scope.has(name)) return false
      if (CONTRAST_KEPT[`${theme} ${name}`]) return false
      const [light, dark] = branches(value)
      return !(
        /^--ui-text(-strong)?$/.test(name) &&
        lightnessOf(light) <= maxLight &&
        lightnessOf(dark) >= minDark
      )
    })
    .map(
      ([name]) =>
        `${theme}: ${name} is a literal color, so it keeps its value with more contrast. Revert it (revert-layer) or set it again in both contrast blocks, or list it in CONTRAST_KEPT with the ratio that proves it`,
    )
}

const INLINE_FONT_SIZES = ["--ui-kbd-font-size"]

const inlineFontSizeProblem = (name: string, value: string) =>
  INLINE_FONT_SIZES.includes(name) &&
  !/^(\d*\.?\d+em|revert-layer)$/.test(value.trim())
    ? `${name}: ${value} sizes text that sits inside other text, so it is a multiple of em, like 0.875em, and scales with its context`
    : undefined

describe("inline text sizes", () => {
  test("an example theme sizes inline text in em", () => {
    expect(
      readdirSync("packages/opui/themes")
        .filter((file) => file.endsWith(".css"))
        .flatMap((file) =>
          overridesIn(readFileSync(`packages/opui/themes/${file}`, "utf8")).map(
            ({ name, value }) => inlineFontSizeProblem(name, value),
          ),
        )
        .filter(Boolean),
    ).toEqual([])
    expect(
      inlineFontSizeProblem(
        "--ui-kbd-font-size",
        find("--ui-kbd-font-size")?.value ?? "",
      ),
    ).toBeUndefined()
  })

  test("samples the inline text size rule must flag and must keep", () => {
    expect(
      inlineFontSizeProblem(
        "--ui-kbd-font-size",
        "var(--ui-font-size-caption)",
      ),
    ).toContain("multiple of em")
    expect(inlineFontSizeProblem("--ui-kbd-font-size", "12px")).toContain(
      "multiple of em",
    )
    expect(
      inlineFontSizeProblem("--ui-kbd-font-size", "0.75em"),
    ).toBeUndefined()
    expect(
      inlineFontSizeProblem(
        "--ui-chip-font-size",
        "var(--ui-font-size-caption)",
      ),
    ).toBeUndefined()
  })
})

describe("example themes with more contrast", () => {
  test("a literal text, border or on color is reverted or proven in both contrast blocks", () => {
    const themes = readdirSync("packages/opui/themes").filter((file) =>
      file.endsWith(".css"),
    )
    expect(
      themes.flatMap((file) =>
        contrastProblems(
          readFileSync(`packages/opui/themes/${file}`, "utf8"),
          file.replace(/\.css$/, ""),
        ),
      ),
    ).toEqual([])
    const kept = new Set(
      themes.flatMap((file) => {
        const css = readFileSync(`packages/opui/themes/${file}`, "utf8")
        return Object.keys(CONTRAST_KEPT).filter(
          (key) =>
            key.startsWith(`${file.replace(/\.css$/, "")} `) &&
            css.includes(`${key.split(" ")[1]}:`),
        )
      }),
    )
    expect(Object.keys(CONTRAST_KEPT).filter((key) => !kept.has(key))).toEqual(
      [],
    )
  })

  test("samples the contrast rule must flag and must keep", () => {
    const theme = (main: string, kept = "") =>
      `:where(html, .ui-scope, .ui-contrast-more) {\n${main}\n  }\n@media (prefers-contrast: more) {\n:where(\nhtml:not(.ui-contrast-normal),\nhtml:not(.ui-contrast-normal) .ui-scope\n) {\n${kept}\n}\n}\n:where(.ui-contrast-more, .ui-contrast-more .ui-scope) {\n${kept}\n}`
    expect(
      contrastProblems(
        theme("    --ui-link-hover-text-color: oklch(0.333 0.078 249);"),
        "sample",
      ),
    ).toHaveLength(1)
    expect(
      contrastProblems(
        theme("    --ui-text: light-dark(oklch(0.5 0 0), oklch(0.95 0 0));"),
        "sample",
      ),
    ).toHaveLength(1)
    expect(
      [
        theme(
          "    --ui-link-hover-text-color: oklch(0.333 0.078 249);",
          "--ui-link-hover-text-color: revert-layer;",
        ),
        theme("    --ui-text: light-dark(oklch(0.2 0 0), oklch(0.95 0 0));"),
        theme("    --ui-link-hover-text-color: var(--ui-primary-text);"),
        theme("    --ui-surface: oklch(1 0 0);"),
      ].flatMap((css) => contrastProblems(css, "sample")),
    ).toEqual([])
  })
})

describe("scaled tokens", () => {
  const scaled = scaledTokens()

  test("follow the primitive they are scaled by", () => {
    expect(scaled.get("--ui-control-size")).toBe("--ui-density")
    expect(scaled.get("--ui-button-size")).toBe("--ui-density")
    expect(scaled.get("--ui-space-4")).toBe("--ui-space-scale")
    expect(scaled.has("--ui-radius")).toBe(false)
    expect(scaled.get("--ui-card-padding")).toBe("--ui-space-scale")
    expect(scaled.has("--ui-tabs-selected-radius")).toBe(false)
    const controlSize = Object.values(tokensJson())
      .flatMap((section) => Object.entries(section))
      .find(([key]) => key === "ui-control-size")?.[1]
    expect(controlSize?.$extensions.opui.scaledBy).toBe("--ui-density")
  })

  test("an example theme or a Theme builder preset that sets one keeps its primitive", () => {
    const themes = readdirSync("packages/opui/themes").filter((file) =>
      file.endsWith(".css"),
    )
    const builder = [
      ...readFileSync("src/utils/theme-builder-controls.ts", "utf8").matchAll(
        /"(--ui-[\w-]+)":\s*"([^"]+)"/g,
      ),
    ].map(([, name, value]) => ({ name, value }))
    const problems = [
      ...themes.flatMap((file) =>
        overridesIn(readFileSync(`packages/opui/themes/${file}`, "utf8")).map(
          ({ name, value }) => scaledOverrideProblem(name, value, scaled),
        ),
      ),
      ...builder.map(({ name, value }) =>
        scaledOverrideProblem(name, value, scaled),
      ),
    ].filter(Boolean)
    expect(problems).toEqual([])
  })

  test("samples the scaled override rule must flag and must keep", () => {
    expect(
      scaledOverrideProblem("--ui-control-size-small", "2rem", scaled),
    ).toContain("drops --ui-density")
    expect(scaledOverrideProblem("--ui-space-4", "1rem", scaled)).toContain(
      "drops --ui-space-scale",
    )
    expect(
      scaledOverrideProblem("--ui-card-padding", "1.5rem", scaled),
    ).toContain("drops --ui-space-scale")
    expect(
      [
        ["--ui-control-size-small", "calc(2rem * var(--ui-density))"],
        ["--ui-control-size-small", "calc(2rem * var(--ui-density) / 0.9)"],
        ["--ui-button-size", "var(--ui-control-size-large)"],
        ["--ui-control-size", "revert-layer"],
        ["--ui-radius", "4px"],
        ["--ui-tabs-selected-radius", "var(--ui-radius)"],
        ["--ui-accordion-padding-inline", "0px"],
        ["--ui-dialog-max-inline-size", "560px"],
        ["--ui-control-icon-size", "1.125rem"],
        ["--ui-rich-text-heading-margin-block-end", "0.8em"],
        ["--ui-button-padding-inline", "calc(1rem * var(--ui-space-scale))"],
      ].map(([name, value]) => scaledOverrideProblem(name, value, scaled)),
    ).toEqual(Array.from({ length: 11 }, () => undefined))
    expect(
      scaledOverrideProblem("--ui-button-padding-inline", "0.75rem", scaled),
    ).toContain("drops --ui-space-scale")
    expect(
      scaledOverrideProblem("--ui-range-thumb-size", "20px", scaled),
    ).toContain("drops --ui-density")
    expect(
      scaledOverrideProblem(
        "--ui-accordion-padding-inline",
        "calc(0px * var(--ui-space-scale))",
        scaled,
      ),
    ).toBeUndefined()
  })
})

const plainFallback =
  (reads: Read[], optional: (name: string) => boolean) => (name: string) => {
    if (!optional(name) || optInRead(name, reads)) return undefined
    const fallbacks = fallbacksIn(reads, name)
    return fallbacks.length === 1 ? fallbacks[0] : undefined
  }

const unsetValues = (
  fallback: string,
  set: Set<string>,
  fallbackOf: (name: string) => string | undefined,
): string[] => {
  const value = tidy(fallback)
  const read = varOf(value)
  if (!read?.token.startsWith("--ui-")) return [value]
  const next = set.has(read.token)
    ? undefined
    : (read.fallback ?? fallbackOf(read.token))
  return [
    value,
    `var(${read.token})`,
    ...(next === undefined ? [] : unsetValues(next, set, fallbackOf)),
  ]
}

const restatedProblem = (
  theme: string,
  name: string,
  value: string,
  set: Set<string>,
  fallbackOf: (name: string) => string | undefined,
) => {
  const fallback = fallbackOf(name)
  if (fallback === undefined) return undefined
  return unsetValues(fallback, set, fallbackOf).includes(tidy(value))
    ? `${theme} sets ${name}: ${tidy(value)}, which is what the components read when it is unset (${tidy(fallback)}). Drop the line: a theme sets a component token only where it differs from the global or the chain the token already falls back to`
    : undefined
}

const SIZE_STEPS = ["x-small", "small", "large", "x-large"]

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
  const step = SIZE_STEPS.find((size) => name.endsWith(`-${size}`))
  const stem = step && name.slice(0, -(step.length + 1))
  if (
    stem &&
    [stem, ...SIZE_STEPS.map((size) => `${stem}-${size}`)].some((member) =>
      set.has(member),
    )
  )
    return undefined
  return `${name} is set by no example theme or Theme builder control, and no token falls back to it. Remove it and read what it falls back to: a token is added when a theme needs a value the globals and chains don't give, since one can be added in 6.x but not removed. A size step stays while a theme sets its family, and a token another one falls back to stays as the base of that chain`
}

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
  const optional = (name: string) =>
    find(name)?.optional === true &&
    !(OPTIONAL_GLOBALS as readonly string[]).includes(name)
  const fallbackOf = plainFallback(componentReads, optional)

  test("an example theme sets no component token to what the components read when it is unset", () => {
    const problems = exampleThemes.flatMap(({ file, overrides }) => {
      const set = new Set(overrides.map(({ name }) => name))
      return overrides
        .map(({ name, value }) =>
          restatedProblem(file, name, value, set, fallbackOf),
        )
        .filter(Boolean)
    })
    expect(problems).toEqual([])
  })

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

  test("samples the restated value rule must flag and must keep", () => {
    const { reads } = scanStylesheet(`
      a { color: var(--ui-x-text-color, var(--ui-text-subtle)) }
      a { padding: var(--ui-x-padding, var(--ui-y-padding, var(--ui-space-2))) }
      a { gap: var(--ui-y-gap, var(--ui-space-2)) }
      a { margin: var(--ui-x-gap, var(--ui-y-gap, var(--ui-space-2))) }
      a { color: var(--ui-x-border-color) }
      a { color: var(--ui-z-bg-color, red) } b { color: var(--ui-z-bg-color, blue) }
    `)
    const names = [
      "--ui-x-border-color",
      "--ui-x-gap",
      "--ui-x-padding",
      "--ui-x-text-color",
      "--ui-y-gap",
      "--ui-y-padding",
      "--ui-z-bg-color",
    ]
    const of = plainFallback(reads, (name) => names.includes(name))
    const problem = (name: string, value: string, set: string[] = []) =>
      restatedProblem("a.css", name, value, new Set(set), of)
    expect(problem("--ui-x-text-color", "var(--ui-text-subtle)")).toContain(
      "Drop the line",
    )
    expect(problem("--ui-x-padding", "var( --ui-space-2 )")).toContain(
      "Drop the line",
    )
    expect(problem("--ui-x-padding", "var(--ui-y-padding)")).toContain(
      "Drop the line",
    )
    expect(problem("--ui-x-gap", "var(--ui-space-2)")).toContain(
      "Drop the line",
    )
    expect(
      [
        problem("--ui-x-text-color", "var(--ui-text)"),
        problem("--ui-x-padding", "var(--ui-space-2)", ["--ui-y-padding"]),
        problem("--ui-x-gap", "var(--ui-space-2)", ["--ui-y-gap"]),
        problem("--ui-x-border-color", "var(--ui-border-color)"),
        problem("--ui-z-bg-color", "red"),
        problem("--ui-text-subtle", "var(--ui-text-subtle)"),
      ].filter(Boolean),
    ).toEqual([])
  })

  test("samples the unneeded token rule must flag and must keep", () => {
    const bases = chainBases(
      scanStylesheet(
        "a { padding: var(--ui-x-padding-block, var(--ui-x-padding, 1px)) }",
      ).reads,
    )
    const set = new Set([
      "--ui-x-padding-block",
      "--ui-y-size-large",
      "--ui-z-size",
    ])
    expect(unneededProblem("--ui-y-gap", set, bases)).toContain("Remove it")
    expect(unneededProblem("--ui-x-radius-small", set, bases)).toContain(
      "Remove it",
    )
    expect(
      [
        "--ui-x-padding",
        "--ui-x-padding-block",
        "--ui-y-size-small",
        "--ui-z-size-x-small",
      ].map((name) => unneededProblem(name, set, bases)),
    ).toEqual([undefined, undefined, undefined, undefined])
  })
})
