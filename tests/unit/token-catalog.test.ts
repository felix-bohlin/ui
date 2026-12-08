import { readFileSync } from "node:fs"
import paletteSource from "@opui/css/theme.palette.css?raw"
import themeSource from "@opui/css/theme.base.css?raw"
import { describe, expect, expectTypeOf, test } from "vitest"
import { stylesheets } from "../../scripts/build-tokens.mjs"
import { stylesheetsOf } from "../../src/component-api/catalog"
import type { ComponentApi } from "../../src/component-api/types"
import { buildTokens } from "../../src/tokens/build"
import { specTokens, tokenCatalog } from "../../src/tokens/catalog"
import { specProblems } from "../../src/tokens/checks/entries"
import { fallbackProblems, readProblems } from "../../src/tokens/checks/reads"
import {
  registrationProblems,
  themeCssProblems,
} from "../../src/tokens/checks/theme"
import { tierProblems } from "../../src/tokens/checks/tiers"
import {
  deprecationProblems,
  renameProblems,
} from "../../src/tokens/deprecated"
import { localDefaults } from "../../src/tokens/local-defaults"
import { TOKEN_SECTIONS } from "../../src/tokens/sections"
import type { TokenEntry, TokenSection } from "../../src/tokens/spec"
import { parseThemeTokens, setThemeToken } from "../../src/tokens/theme-css"

const panel = {
  key: "panel",
  tier: "component",
  title: "Panel",
  tokens: [
    {
      description: { what: "Padding of `Panel`" },
      fallback: "var(--ui-space-4)",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "block",
      description: { what: "Block padding of `Panel`" },
      extends: "--ui-panel-padding",
      kind: "optional",
      property: "padding",
    },
    {
      description: { what: "Width of the `Panel` edge, read from a local" },
      fallback: "var(--ui-border-width)",
      kind: "optional",
      property: "border-width",
      read: "var(--_border-width)",
    },
    {
      description: {
        unset: "it keeps its own",
        what: "Font size of the `Panel` title",
      },
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      part: "title",
      property: "font-size",
    },
    {
      description: {
        effect: "shaded",
        what: "How a `Panel` shows hover",
      },
      fallback: "shade",
      kind: "switch",
      options: ["none", "shade"],
      property: "hover",
    },
    {
      description: { what: "Accent of `Panel`, with -filled in the name" },
      fallback: "var(--ui-primary)",
      kind: "optional",
      override: { name: "--ui-panel-accent-filled", reason: "a sample" },
      property: "accent",
    },
  ],
} satisfies TokenSection

const globals = {
  key: "globals",
  tier: "global",
  title: "Globals",
  tokens: {
    "--ui-border-width": {
      description: "Width of a border.",
      tier: "scale",
    },
    "--ui-control-bg-color": {
      description: { unset: "each keeps its own", what: "Fill of a control" },
      example: "var(--ui-surface)",
      kind: "optional",
      perComponent: true,
    },
    "--ui-font-size-body": { description: "Size of body text." },
    "--ui-primary": { description: "The brand color." },
    "--ui-space-4": { description: "A space step." },
  },
} satisfies TokenSection

const sections = [globals, panel]
const tokens = specTokens("", sections)
const byName = (name: string) => tokens.find((token) => token.name === name)

const theme = `@layer theme.base {
  :where(html) {
    /* Globals */
    --ui-border-width: 1px;
    /* Example: --ui-control-bg-color: var(--ui-surface); */
    --ui-font-size-body: 1rem;
    --ui-primary: blue;
    --ui-space-4: 1rem;

    /* Panel */
    /* --ui-panel-padding: var(--ui-space-4); */
    /* --ui-panel-padding-block: var(--ui-panel-padding); */
    /* --ui-panel-border-width: var(--ui-border-width); */
    /* Example: --ui-panel-title-font-size: var(--ui-font-size-body); */
    /* --ui-panel-hover: shade; */
    /* --ui-panel-accent-filled: var(--ui-primary); */
  }
}

@property --ui-panel-hover {
  inherits: true;
  initial-value: shade;
  syntax: "none | shade";
}
`

const sheet = `.ui-panel {
  --_border-width: var(--ui-border-width);
  accent-color: var(--ui-panel-accent-filled, var(--ui-primary));
  background: var(--ui-control-bg-color, transparent);
  border-width: var(--ui-panel-border-width, var(--_border-width));
  font-size: var(--ui-panel-title-font-size);
  padding: var(--ui-panel-padding, var(--ui-space-4));
  padding-block: var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)));

  @container style(--ui-panel-hover: none) {
    color: red;
  }
}

.ui-field {
  background: var(--ui-control-bg-color, var(--ui-primary));
}
`

describe("the theme.base.css reader", () => {
  test("skips print-only values", () => {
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
      { dark: "dark", line: 4, name: "--x-scheme", value: "light" },
    ])
  })

  test("reads light, dark, more-contrast, optional and example values", () => {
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
    /* Example: --x-ease: linear; */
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
            line: 4,
            moreContrast: "black",
            name: "--x-text",
            value: "var(--x-ink)",
          },
          { line: 5, name: "--x-source", optional: true, value: "red" },
          { line: 6, name: "--x-shadow", value: "0 1px red, 0 2px blue" },
        ],
      },
      {
        note: undefined,
        title: "Motion",
        tokens: [
          { line: 11, name: "--x-motion", value: "1" },
          {
            example: true,
            line: 12,
            name: "--x-ease",
            optional: true,
            value: "linear",
          },
        ],
      },
    ])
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

describe("the token spec", () => {
  test("derives names in component sections and keys them elsewhere", () => {
    expect(tokens.map((token) => token.name)).toEqual([
      "--ui-border-width",
      "--ui-control-bg-color",
      "--ui-font-size-body",
      "--ui-primary",
      "--ui-space-4",
      "--ui-panel-padding",
      "--ui-panel-padding-block",
      "--ui-panel-border-width",
      "--ui-panel-title-font-size",
      "--ui-panel-hover",
      "--ui-panel-accent-filled",
    ])
  })

  test("resolves kinds, tiers, types, chains, reads and theme lines", () => {
    expect(byName("--ui-border-width")).toMatchObject({
      kind: "declared",
      tier: "scale",
      type: "dimension",
    })
    expect(byName("--ui-primary")).toMatchObject({
      chain: [],
      tier: "global",
    })
    expect(byName("--ui-panel-padding-block")).toMatchObject({
      chain: ["--ui-panel-padding", "--ui-space-4"],
      fallback: "var(--ui-panel-padding, var(--ui-space-4))",
      line: "var(--ui-panel-padding)",
      read: "var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)))",
      tier: "component",
      type: "dimension",
    })
    expect(byName("--ui-panel-border-width")).toMatchObject({
      chain: ["--ui-border-width"],
      line: "var(--ui-border-width)",
      read: "var(--ui-panel-border-width, var(--_border-width))",
    })
    expect(byName("--ui-panel-title-font-size")).toMatchObject({
      chain: [],
      kind: "opt-in",
      line: "var(--ui-font-size-body)",
    })
    expect(byName("--ui-panel-title-font-size")?.read).toBeUndefined()
    expect(byName("--ui-panel-hover")).toMatchObject({
      chain: ["shade"],
      line: "shade",
      options: ["none", "shade"],
    })
    expect(byName("--ui-control-bg-color")).toMatchObject({
      line: "var(--ui-surface)",
      perComponent: true,
    })
    expect(byName("--ui-panel-accent-filled")).toMatchObject({
      override: { name: "--ui-panel-accent-filled", reason: "a sample" },
      type: "color",
    })
  })

  test("refuses a name it lists twice and a token it can't extend", () => {
    expect(() => specTokens("", [globals, globals])).toThrow(
      "the token spec lists --ui-border-width",
    )
    expect(() =>
      specTokens("", [
        {
          ...panel,
          tokens: [
            {
              description: { what: "Gap of `Panel`" },
              extends: "--ui-missing-gap",
              kind: "optional",
              property: "gap",
            },
          ],
        },
      ]),
    ).toThrow("--ui-panel-gap extends --ui-missing-gap")
    expect(() =>
      specTokens("", [
        {
          ...panel,
          tokens: [
            {
              description: { what: "Gap of `Panel`" },
              extends: "--ui-panel-row-gap",
              kind: "optional",
              property: "gap",
            },
            {
              description: { what: "Row gap of `Panel`" },
              extends: "--ui-panel-gap",
              kind: "optional",
              property: "row-gap",
            },
          ],
        },
      ]),
    ).toThrow(
      "--ui-panel-gap extends --ui-panel-row-gap, which extends --ui-panel-gap",
    )
  })

  test("writes what an unset theme gets from the chain, or in the entry's own words", () => {
    expect(byName("--ui-border-width")?.description).toBe("Width of a border.")
    expect(byName("--ui-panel-padding-block")?.description).toBe(
      "Block padding of `Panel`. When unset, `--ui-panel-padding`, then `--ui-space-4`.",
    )
    expect(byName("--ui-panel-padding-block")?.unset).toBeUndefined()
    expect(byName("--ui-panel-title-font-size")).toMatchObject({
      description:
        "Font size of the `Panel` title. When unset, it keeps its own.",
      unset: "it keeps its own",
    })
    expect(byName("--ui-panel-hover")).toMatchObject({
      description: "How a `Panel` shows hover. When unset, `shade`: shaded.",
      effect: "shaded",
    })
    expect(byName("--ui-panel-hover")?.unset).toBeUndefined()
    const [gap, margin] = specTokens("", [
      {
        ...panel,
        tokens: [
          {
            description: {
              note: "Dense panels keep `--ui-space-2`.",
              what: "Gap of `Panel`",
            },
            fallback: "var(--ui-space-4)",
            kind: "optional",
            property: "gap",
          },
          {
            description: {
              effect: "it lines up with the gap",
              note: "Dense panels keep `--ui-space-2`.",
              what: "Margin of `Panel`",
            },
            extends: "--ui-panel-gap",
            kind: "optional",
            property: "margin",
          },
        ],
      },
    ])
    expect(gap.description).toBe(
      "Gap of `Panel`. When unset, `--ui-space-4`. Dense panels keep `--ui-space-2`.",
    )
    expect(margin.description).toBe(
      "Margin of `Panel`. When unset, `--ui-panel-gap`, then `--ui-space-4`: it lines up with the gap. Dense panels keep `--ui-space-2`.",
    )
  })

  test("takes an example beside a fallback only where it starts at a local token, so any other theme.base.css line beside a fallback is what an unset theme gets", () => {
    expectTypeOf<{
      description: { what: string }
      example: string
      fallback: string
      kind: "optional"
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{
      description: { what: string }
      example: string
      extends: string
      kind: "optional"
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{
      description: { unset: string; what: string }
      example: string
      kind: "optional"
      perComponent: true
    }>().toExtend<TokenEntry>()
    expectTypeOf<{
      description: { unset: string; what: string }
      example: string
      fallback: "var(--_ease)"
      kind: "optional"
    }>().toExtend<TokenEntry>()
  })

  test("needs the entry's own words for an unset theme where there is no chain", () => {
    expectTypeOf<{
      description: { unset: string; what: string }
      example: string
      kind: "opt-in"
    }>().toExtend<TokenEntry>()
    expectTypeOf<{
      description: { what: string }
      example: string
      kind: "opt-in"
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{
      description: { what: string }
      example: string
      kind: "optional"
      perComponent: true
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{
      description: { what: string }
      fallback: string
      kind: "optional"
    }>().toExtend<TokenEntry>()
    expectTypeOf<{
      description: string
      fallback: string
      kind: "switch"
      options: string[]
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{ description: { what: string } }>().not.toExtend<TokenEntry>()
  })

  test("takes an effect after the chain's value, never with own words or without a chain", () => {
    expectTypeOf<{
      description: { effect: string; what: string }
      fallback: string
      kind: "optional"
    }>().toExtend<TokenEntry>()
    expectTypeOf<{
      description: { effect: string; what: string }
      fallback: string
      kind: "switch"
      options: string[]
    }>().toExtend<TokenEntry>()
    expectTypeOf<{
      description: { effect: string; unset: string; what: string }
      fallback: string
      kind: "optional"
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{
      description: { effect: string; unset: string; what: string }
      fallback: string
      kind: "switch"
      options: string[]
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{
      description: { effect: string; what: string }
      example: string
      kind: "opt-in"
    }>().not.toExtend<TokenEntry>()
    expectTypeOf<{
      description: { effect: string; unset: string; what: string }
      example: string
      kind: "optional"
      perComponent: true
    }>().not.toExtend<TokenEntry>()
  })

  test("flags own words without the first link, a chain through a local, also with an effect, a first link through a local without an example, and a switch fallback outside its options", () => {
    const what = "Part of `Panel`"
    expect(
      specProblems(
        specTokens("", [
          globals,
          {
            ...panel,
            tokens: [
              {
                description: { unset: "a step of the space scale", what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                property: "gap",
              },
              {
                description: { unset: "the brand color, faded", what },
                fallback: "0 0 4px oklch(from var(--ui-primary) l c h / 50%)",
                kind: "optional",
                property: "shadow",
              },
              {
                description: { what },
                fallback: "var(--_radius)",
                kind: "optional",
                property: "radius",
              },
              {
                description: { effect: "the edges line up", what },
                fallback: "var(--_inset)",
                kind: "optional",
                property: "inset",
              },
              {
                description: { what },
                fallback: "tint",
                kind: "switch",
                options: ["none", "shade"],
                property: "hover",
              },
              {
                description: { unset: "`--ui-space-4` on both sides", what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                property: "padding",
              },
              {
                description: { unset: "twice `--ui-space-4`", what },
                fallback: "calc(var(--ui-space-4) * 2)",
                kind: "optional",
                property: "margin",
              },
              {
                description: { unset: "the size its content needs", what },
                example: "2.5rem",
                fallback: "var(--_size)",
                kind: "optional",
                property: "size",
              },
              {
                description: { unset: "`0px`, so the edges touch", what },
                fallback: "0px",
                kind: "optional",
                property: "border-width",
              },
              {
                description: { unset: "it inherits its size", what },
                example: "1rem",
                kind: "opt-in",
                property: "font-size",
              },
            ],
          },
        ]),
      ),
    ).toEqual([
      "src/tokens/sections/panel.ts: --ui-panel-gap says what an unset theme gets in its own words without naming the first link of its fallback (`--ui-space-4`): name it in backticks, or leave out unset to let the chain say it",
      "src/tokens/sections/panel.ts: --ui-panel-shadow says what an unset theme gets in its own words without naming the first link of its fallback (`--ui-primary`): name it in backticks, or leave out unset to let the chain say it",
      "src/tokens/sections/panel.ts: --ui-panel-radius falls back to a local token, which a theme never sees, so its chain can't say what an unset theme gets: say it in the description's unset",
      "src/tokens/sections/panel.ts: --ui-panel-radius falls back to --_radius, which reads a local token no theme can set, so theme.base.css has no value an unset theme gets to list: give the entry an example",
      "src/tokens/sections/panel.ts: --ui-panel-inset falls back to a local token, which a theme never sees, so its chain can't say what an unset theme gets: say it in the description's unset",
      "src/tokens/sections/panel.ts: --ui-panel-inset falls back to --_inset, which reads a local token no theme can set, so theme.base.css has no value an unset theme gets to list: give the entry an example",
      "src/tokens/sections/panel.ts: --ui-panel-hover falls back to tint, which is none of its options",
    ])
    expect(specProblems(tokens)).toEqual([])
  })
})

describe("the theme.base.css check", () => {
  test("keeps a theme.base.css that follows the spec", () => {
    expect(themeCssProblems(theme, tokens, sections)).toEqual([])
  })

  test("flags a missing entry, a missing line, a wrong kind, a wrong line and the order", () => {
    const changed = theme
      .replace("--ui-space-4: 1rem;", "--ui-space-5: 1rem;")
      .replace(
        "/* --ui-panel-padding-block: var(--ui-panel-padding); */",
        "/* --ui-panel-padding-block: var(--ui-space-4); */",
      )
      .replace("--ui-primary: blue;", "/* --ui-primary: blue; */")
      .replace(
        "/* Example: --ui-panel-title-font-size: var(--ui-font-size-body); */\n    /* --ui-panel-hover: shade; */",
        "/* --ui-panel-hover: shade; */\n    /* Example: --ui-panel-title-font-size: var(--ui-font-size-body); */",
      )
    expect(themeCssProblems(changed, tokens, sections)).toEqual([
      "packages/opui/css/theme.base.css:7 lists --ui-primary as optional, but its spec says a theme always has it: declare it, or give its entry a fallback or an example",
      "packages/opui/css/theme.base.css:8 declares --ui-space-5, which no entry in src/tokens/sections/globals.ts lists: add one",
      'src/tokens/sections/globals.ts lists --ui-space-4, which theme.base.css neither declares nor lists under "Globals"',
      "packages/opui/css/theme.base.css:12 lists --ui-panel-padding-block: var(--ui-space-4), but its spec gives var(--ui-panel-padding): the line holds the first link of its fallback, or the entry's example",
      "src/tokens/sections/panel.ts lists --ui-panel-title-font-size where theme.base.css has --ui-panel-hover: list the entries in theme.base.css order",
    ])
  })

  test("flags an example line without its mark, and a mark on the value an unset theme gets", () => {
    expect(
      themeCssProblems(
        theme
          .replace(
            "/* Example: --ui-control-bg-color: var(--ui-surface); */",
            "/* --ui-control-bg-color: var(--ui-surface); */",
          )
          .replace(
            "/* --ui-panel-hover: shade; */",
            "/* Example: --ui-panel-hover: shade; */",
          ),
        tokens,
        sections,
      ),
    ).toEqual([
      "packages/opui/css/theme.base.css:5 lists --ui-control-bg-color: var(--ui-surface) as if an unset theme got it, but it is the entry's example: write /* Example: --ui-control-bg-color: var(--ui-surface); */",
      'packages/opui/css/theme.base.css:15 marks --ui-panel-hover: shade as an example, but it is what an unset theme gets, the first link of its fallback: drop "Example:"',
    ])
  })

  test("flags a section no spec module covers, unless it declares no token", () => {
    expect(themeCssProblems(`html {\n  /* Extras */\n}\n`, [], [])).toEqual([])
    expect(
      themeCssProblems(`html {\n  /* Extras */\n  --ui-x: 1;\n}\n`, [], []),
    ).toEqual([
      'packages/opui/css/theme.base.css has the section "Extras", which no spec module in src/tokens/sections/ has as its title: add one and list it in src/tokens/sections.ts. Its key names the group in tokens.json, so it never changes once released',
    ])
  })
})

describe("the read check", () => {
  test("keeps stylesheets that read every token as its spec says", () => {
    expect(readProblems(tokens, [{ css: sheet, file: "panel.css" }])).toEqual(
      [],
    )
  })

  test("flags wrong reads, unknown names read or set, switch values, presence and one-fallback globals", () => {
    expect(
      readProblems(tokens, [
        {
          css: `.ui-panel {
  padding: var(--ui-panel-padding, 2px);
  margin: var(--ui-panel-padding);
  font-size: var(--ui-panel-title-font-size, 1rem);
  border-width: var(--ui-border-width, 1px);
  color: var(--ui-panel-color);
  background: var(--ui-control-bg-color, transparent);

  @container style(--ui-panel-hover: tint) {
    color: red;
  }

  @container style(--ui-panel-border-width) {
    color: red;
  }

  > .ui-actions {
    --ui-panel-padding: 0px;
    --ui-panel-gap: 0px;
  }
}
`,
          file: "panel.css",
        },
      ]),
    ).toEqual([
      "panel.css:2 reads var(--ui-panel-padding, 2px): its spec gives var(--ui-panel-padding, var(--ui-space-4))",
      "panel.css:3 reads --ui-panel-padding bare: an optional token is read with its fallback, var(--ui-panel-padding, var(--ui-space-4))",
      "panel.css:4 reads var(--ui-panel-title-font-size, 1rem): an opt-in token is read bare or tested with style(), since setting it at all changes the output",
      "panel.css:5 reads var(--ui-border-width, 1px): a declared token always has a value, so it is read without a fallback",
      "panel.css:6 reads --ui-panel-color, which no token spec lists: read a token of src/tokens/sections/, or add it there",
      "panel.css:9 queries --ui-panel-hover: tint, which is none of the options its spec lists (none, shade)",
      "panel.css:13 queries --ui-panel-border-width, which a theme that leaves it unset gets the fallback of, though the query is false: mark it presence in its spec when setting it at all switches something on",
      "panel.css:19 sets --ui-panel-gap, which no token spec lists, so nothing reads what it sets: set a token of src/tokens/sections/, or add it there",
      "--ui-control-bg-color has a default per component in its spec, but every stylesheet reads it with one fallback: give it that fallback instead",
      "--ui-panel-padding-block is in the token spec, but no stylesheet reads it: read it, or remove it from the spec",
      "--ui-panel-accent-filled is in the token spec, but no stylesheet reads it: read it, or remove it from the spec",
    ])
  })
})

describe("the tier check", () => {
  test("keeps the repo's tiers, which follow the stylesheets that read each token", () => {
    const apis = Object.entries(
      import.meta.glob<ComponentApi>("../../src/component-api/*/api.ts", {
        eager: true,
        import: "default",
      }),
    )
    expect(apis.length).toBeGreaterThan(50)
    expect(
      tierProblems({
        components: apis.map(([file, api]) => ({
          name: api.component,
          page: api.page ?? file.split("/").at(-2)!,
          stylesheets: stylesheetsOf(api),
        })),
        sections: TOKEN_SECTIONS,
        sheets: stylesheets()
          .filter((file: string) => !file.endsWith("/theme.palette.css"))
          .map((file: string) => ({ css: readFileSync(file, "utf8"), file })),
        themes: [themeSource, paletteSource],
        tokens: tokenCatalog({ palette: paletteSource, theme: themeSource }),
      }),
    ).toEqual([])
  })

  test("flags a global read by one component, a component token another component reads, mixed steps, a scale read and stale reasons", () => {
    const card = {
      key: "card",
      readBy: {
        accordion: "a sample",
        dialog: "a dialog is a card surface",
      },
      tier: "component",
      title: "Card",
      tokens: {
        "--ui-card-gap": {
          description: { what: "Gap of `Card`" },
          fallback: "var(--ui-space-4)",
          kind: "optional",
        },
        "--ui-card-padding": {
          description: { what: "Padding of `Card`" },
          fallback: "var(--ui-space-4)",
          kind: "optional",
        },
      },
    } satisfies TokenSection
    const shared = {
      key: "shared",
      tier: "global",
      title: "Shared",
      tokens: {
        "--ui-icon-size-x-small": {
          description: "An icon step.",
          tier: "scale",
          tierReason: "a sample",
        },
        "--ui-radius": { description: "Corners." },
        "--ui-radius-large": { description: "Large corners.", tier: "scale" },
        "--ui-radius-small": { description: "Small corners." },
        "--ui-space-4": { description: "A space step." },
        "--ui-underline-offset": {
          description: "Gap under a link.",
          tier: "component",
        },
        "--ui-underline-thickness": { description: "Link underline." },
      },
    } satisfies TokenSection
    expect(
      tierProblems({
        components: [
          { name: "Card", page: "card", stylesheets: ["card"] },
          { name: "Dialog", page: "dialog", stylesheets: ["card", "dialog"] },
          {
            name: "Typography",
            page: "typography",
            stylesheets: ["link", "typography"],
          },
        ],
        sections: [card, shared],
        sheets: [
          {
            css: ".ui-card { padding: var(--ui-card-padding, var(--ui-space-4)); border-radius: var(--ui-radius); text-underline-offset: var(--ui-underline-offset); }",
            file: "card.css",
          },
          {
            css: ".ui-dialog { padding: var(--ui-card-padding, var(--ui-space-4)); gap: var(--ui-card-gap, var(--ui-space-4)); }",
            file: "dialog.css",
          },
          {
            css: ".ui-drawer {\n  gap: var(--ui-card-gap, var(--ui-space-4));\n}",
            file: "drawer.css",
          },
          {
            css: ".ui-link { text-decoration-thickness: var(--ui-underline-thickness); text-underline-offset: var(--ui-underline-offset); }",
            file: "link.css",
          },
          {
            css: "kbd {\n  border-radius: var(--ui-radius-small);\n}\n.ui-panel {\n  border-radius: var(--ui-radius-large);\n}",
            file: "typography.css",
          },
        ],
        themes: [
          ":where(html) { --ui-radius-small: min(var(--ui-radius), 5px); }",
        ],
        tokens: specTokens("", [card, shared]),
      }),
    ).toEqual([
      "src/tokens/sections/shared.ts: --ui-underline-thickness is a global token, but only link.css, which one component uses, reads it: give it the tier component, or say in tierReason why it stays global",
      "src/tokens/sections/shared.ts: --ui-radius-large is a scale token, but the other steps of --ui-radius are global: give it their tier, or say in tierReason why it differs",
      "drawer.css:2 reads --ui-card-gap, a component token of Card: make it global, or list drawer in the readBy of src/tokens/sections/card.ts with the reason another component reads it",
      "typography.css:5 reads --ui-radius-large, a scale token, which no component reads: read a global token, or make it global",
      "src/tokens/sections/shared.ts: --ui-underline-offset is a component token, but card.css and link.css, which several components use, read it: make it global",
      "src/tokens/sections/card.ts: readBy lists accordion, but accordion.css reads none of the section's component tokens from outside their components: drop the entry",
      "src/tokens/sections/shared.ts: --ui-icon-size-x-small says why its tier differs, but its readers and its steps agree with it: remove tierReason",
    ])
  })
})

describe("the rename check", () => {
  test("keeps a rename from a name no token has to a token", () => {
    expect(
      renameProblems(tokens, { "--ui-panel-inset": "--ui-panel-padding" }),
    ).toEqual([])
  })

  test("flags an old name that is a token again and a new name that is no token", () => {
    expect(
      renameProblems(tokens, {
        "--ui-panel-gap": "--ui-panel-spacing",
        "--ui-panel-pad": "--ui-panel-padding",
        "--ui-panel-padding-block": "--ui-panel-padding",
      }),
    ).toEqual([
      "src/tokens/renamed.ts: --ui-panel-gap is renamed to --ui-panel-spacing, which is no token: give the name it has now",
      "src/tokens/renamed.ts: --ui-panel-padding-block is a token again, so tokens.json can't mark it renamed to --ui-panel-padding: remove the rename",
    ])
  })
})

describe("the switch registration check", () => {
  const catalog = tokenCatalog({ palette: paletteSource, theme: themeSource })

  test("keeps theme.base.css, which registers every switch as its spec says", () => {
    expect(registrationProblems(themeSource, catalog)).toEqual([])
  })

  test("flags a missing rule, a wrong descriptor and a rule for no switch", () => {
    const changed = themeSource
      .replace(
        `@property --ui-button-edge {
  inherits: true;
  initial-value: none;
  syntax: "none | shade";
}`,
        `@property --ui-button-edge {
  inherits: false;
  syntax: "none | shade | tint";
}`,
      )
      .replace("@property --ui-link-focus", "@property --ui-link-hover")
    expect(registrationProblems(changed, catalog)).toEqual([
      'packages/opui/css/theme.base.css:1 registers --ui-button-edge with syntax: "none | shade | tint": write syntax: "none | shade", since its spec lists the options none, shade, so a value outside them computes to what unset means',
      "packages/opui/css/theme.base.css:1 registers --ui-button-edge with inherits: false: write inherits: true, since the value a page or a .ui-scope sets reaches the components inside it",
      "packages/opui/css/theme.base.css:1 registers --ui-button-edge with no initial-value: write initial-value: none, since it is what a theme that leaves the switch unset gets",
      "packages/opui/css/theme.base.css:36 registers --ui-link-hover, which is no switch in src/tokens/sections/: remove the @property rule, or make the entry a switch",
      'packages/opui/css/theme.base.css has no @property rule for the switch --ui-link-focus: register it with syntax: "highlight | ring", inherits: true and initial-value: ring, so a value outside its options computes to what unset means',
    ])
  })
})

describe("the published fallback check", () => {
  const what = "Part of `Panel`"
  const component = (name: string, css: string) => ({
    css,
    file: `packages/opui/css/components/${name}.css`,
  })

  test("keeps a fallback that is the read with its locals filled in from the rule around it, the root rule for the same element or the override", () => {
    expect(
      fallbackProblems(
        specTokens("", [
          globals,
          {
            ...panel,
            tokens: [
              {
                description: { what },
                fallback: "calc(var(--ui-border-width) * 2)",
                kind: "optional",
                property: "border-width",
                read: "var(--_border-width)",
              },
              {
                description: { what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                property: "gap",
                read: "var(--_gap)",
              },
              {
                description: { what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                property: "margin",
                read: "var(--_margin)",
              },
              {
                description: { what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                override: {
                  local: "--_inset: var(--ui-space-4)",
                  reason: "a sample",
                },
                property: "inset",
                read: "var(--_inset)",
              },
              {
                description: { what },
                fallback: "var(--ui-control-bg-color)",
                kind: "optional",
                override: { bareFallback: true, reason: "a sample" },
                property: "bg-color",
              },
            ],
          },
        ]),
        [
          component(
            "panel",
            `@layer components.root {
  :where(.ui-panel) {
    --_border-width: calc(var(--_edge) * 2);
    --_edge: var(--ui-border-width);
    --_gap: 0px;
    --_margin: var(--ui-space-4);

    border-width: var(--ui-panel-border-width, var(--_border-width));

    & > .ui-title {
      --_gap: var(--ui-space-4);

      gap: var(--ui-panel-gap, var(--_gap));
    }

    & > .ui-body {
      inset: var(--ui-panel-inset, var(--_inset));
    }
  }
}`,
          ),
          component(
            "panel-flush",
            `:where(.ui-panel.ui-flush) {
  margin: var(--ui-panel-margin, var(--_margin));
}`,
          ),
          component("group", ".ui-group { --_inset: var(--ui-space-4); }"),
        ],
      ),
    ).toEqual([])
  })

  test("flags a fallback that reads an unset token bare or differs from the read, a local no rule gives, and overrides that don't hold", () => {
    expect(
      fallbackProblems(
        specTokens("", [
          globals,
          {
            ...panel,
            tokens: [
              {
                description: { what },
                fallback: "var(--ui-control-bg-color)",
                kind: "optional",
                property: "bg-color",
              },
              {
                description: { what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                property: "padding",
              },
              {
                description: { what },
                fallback: "calc(var(--ui-panel-padding) / 2)",
                kind: "optional",
                property: "gap",
              },
              {
                description: { unset: "it keeps its own", what },
                example: "1rem",
                kind: "opt-in",
                property: "font-size",
              },
              {
                description: { what },
                fallback: "var(--ui-panel-font-size)",
                kind: "optional",
                property: "margin",
              },
              {
                description: { what },
                fallback: "var(--ui-border-width)",
                kind: "optional",
                property: "border-width",
                read: "var(--_border-width)",
              },
              {
                description: { what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                property: "inset",
                read: "var(--_inset)",
              },
              {
                description: { what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                override: {
                  local: "--_size: var(--ui-space-4)",
                  reason: "a sample",
                },
                property: "size",
                read: "var(--_size)",
              },
              {
                description: { what },
                fallback: "none",
                kind: "optional",
                override: { local: "--_gap: 0px", reason: "a sample" },
                property: "shadow",
                read: "var(--_shadow)",
              },
              {
                description: { what },
                fallback: "var(--ui-space-4)",
                kind: "optional",
                override: { bareFallback: true, reason: "a sample" },
                property: "radius",
              },
            ],
          },
        ]),
        [
          component(
            "panel",
            `:where(.ui-panel) {
  --_border-width: calc(var(--ui-border-width) * 2);
  --_gap: 0px;
  --_shadow: none;

  border-width: var(--ui-panel-border-width, var(--_border-width));
  box-shadow: var(--ui-panel-shadow, var(--_shadow));
  inline-size: var(--ui-panel-size, var(--_size));

  & > .ui-body {
    inset: var(--ui-panel-inset, var(--_inset));
  }
}`,
          ),
        ],
      ),
    ).toEqual([
      "src/tokens/sections/panel.ts: --ui-panel-bg-color publishes a fallback that reads --ui-control-bg-color bare, but --ui-control-bg-color is an optional token with a default per component, so a theme that leaves it unset gets no value there: publish the fallback the stylesheets read, or, where they read it bare too, say why in the entry's override, { bareFallback: true, reason }",
      "src/tokens/sections/panel.ts: --ui-panel-gap publishes a fallback that reads --ui-panel-padding bare, but --ui-panel-padding is an optional token, so a theme that leaves it unset gets no value there: publish the fallback the stylesheets read, or, where they read it bare too, say why in the entry's override, { bareFallback: true, reason }",
      "src/tokens/sections/panel.ts: --ui-panel-margin publishes a fallback that reads --ui-panel-font-size bare, but --ui-panel-font-size is an opt-in token, so a theme that leaves it unset gets no value there: publish the fallback the stylesheets read, or, where they read it bare too, say why in the entry's override, { bareFallback: true, reason }",
      "src/tokens/sections/panel.ts: --ui-panel-size gives --_size: var(--ui-space-4) in its override, which no component stylesheet declares: give the declaration of --_size that its read sees",
      "src/tokens/sections/panel.ts: --ui-panel-radius has a bareFallback override, but its fallback reads no unset token bare: remove the override",
      "src/tokens/sections/panel.ts: --ui-panel-border-width publishes the fallback var(--ui-border-width), but packages/opui/css/components/panel.css:6 reads var(--ui-panel-border-width, var(--_border-width)), which is calc(var(--ui-border-width) * 2) with its local tokens filled in: publish that",
      "packages/opui/css/components/panel.css:11 reads var(--ui-panel-inset, var(--_inset)), and neither a rule around it nor the root rule of a stylesheet for the same element declares --_inset, so src/tokens/sections/panel.ts: --ui-panel-inset can't check the fallback it publishes: name the declaration the read sees in the entry's override, { local: \"--_inset: <value>\", reason }",
      "src/tokens/sections/panel.ts: --ui-panel-shadow gives --_gap in its override, but no read of it goes through --_gap: remove it",
    ])
  })
})

describe("the catalog", () => {
  const steps = {
    describe: ({ family, lightness, step }) =>
      `Step ${step} of the ${family} palette, at ${lightness} lightness.`,
    key: "steps",
    source: "palette",
    tier: "scale",
    title: "Steps",
  } satisfies TokenSection
  const local = {
    key: "local",
    tier: "local",
    title: "Local",
    tokens: {
      "--ui-anchor-position-area": {
        description: "Where a menu opens.",
        example: "self-start self-end",
        kind: "local",
      },
    },
  } satisfies TokenSection
  const catalog = tokenCatalog({
    palette: `:root {
  --ui-color-1: oklch(from var(--ui-palette-source) 98% c h);
}
`,
    sections: [globals, steps, panel, local],
    theme: theme.replace(
      /\n}\n$/,
      "\n\n  :where(html.ui-dark) {\n    --ui-primary: navy;\n  }\n}\n",
    ),
  })
  const find = (name: string) => catalog.find((token) => token.name === name)

  test("joins the values theme.base.css and the palette give", () => {
    expect(find("--ui-primary")).toMatchObject({
      dark: "navy",
      kind: "declared",
      value: "blue",
    })
    expect(find("--ui-panel-padding")).toMatchObject({
      optional: true,
      value: "var(--ui-space-4)",
    })
    expect(find("--ui-color-1")).toMatchObject({
      description: "Step 1 of the color palette, at 98% lightness.",
      kind: "palette",
      section: "steps",
      tier: "scale",
      type: "color",
      value: "oklch(from var(--ui-palette-source) 98% c h)",
    })
    expect(find("--ui-anchor-position-area")).toMatchObject({
      kind: "local",
      optional: true,
      tier: "local",
      value: "self-start self-end",
    })
  })
})

describe("the build", () => {
  const px = (value: number) => ({
    $type: "dimension",
    $value: { unit: "px", value },
  })
  const primary = {
    $type: "color",
    $value: {
      alpha: 1,
      colorSpace: "oklch",
      components: [0.452, 0.313, 264.05],
      hex: "#0000ff",
    },
  }
  const resolver = ({
    omitted = [
      "--ui-control-bg-color",
      "--ui-panel-hover",
      "--ui-panel-title-font-size",
    ],
    tokens = {},
    version = "6.1.0",
  }: {
    omitted?: string[]
    tokens?: Record<string, unknown>
    version?: string
  } = {}) => ({
    sets: {
      base: {
        $extensions: {
          "dev.opui": {
            format: 1,
            omitted: { other: { description: "", tokens: omitted } },
            version,
          },
        },
        sources: [
          {
            "ui-border-width": px(1),
            "ui-font-size-body": px(16),
            "ui-primary": primary,
            "ui-space-4": px(16),
            "ui-panel-accent-filled": primary,
            "ui-panel-border-width": px(1),
            "ui-panel-padding": px(16),
            "ui-panel-padding-block": px(16),
            ...tokens,
          },
        ],
      },
    },
  })
  const build = (exported: ReturnType<typeof resolver>) =>
    buildTokens({
      palette: "",
      renamed: { "--ui-panel-inset": "--ui-panel-padding" },
      resolver: exported,
      sections,
      sheets: [{ css: sheet, file: "packages/opui/css/components/panel.css" }],
      theme,
      version: "6.1.0",
    })
  const { outputs, problems } = build(resolver())
  const json = JSON.parse(outputs.get("packages/opui/tokens.json")!)
  const builder = JSON.parse(
    outputs.get("src/utils/theme-builder-tokens.json")!,
  )

  test("writes tokens.json, the Theme builder map and the locals' defaults from a spec that holds", () => {
    expect(problems).toEqual([])
    expect([...outputs.keys()]).toEqual([
      "src/utils/theme-builder-tokens.json",
      "src/component-api/local-defaults.json",
      "src/tokens/tier-counts.json",
      "packages/opui/tokens.json",
    ])
    expect(JSON.parse(outputs.get("src/tokens/tier-counts.json")!)).toEqual({
      primitive: 0,
      scale: 1,
      global: 4,
      component: 6,
    })
    expect(Object.keys(json)).toEqual([
      "$extensions",
      "ui-border-width",
      "ui-control-bg-color",
      "ui-font-size-body",
      "ui-primary",
      "ui-space-4",
      "ui-panel-padding",
      "ui-panel-inset",
      "ui-panel-padding-block",
      "ui-panel-border-width",
      "ui-panel-title-font-size",
      "ui-panel-hover",
      "ui-panel-accent-filled",
    ])
    expect(json.$extensions).toEqual({
      "dev.opui": { format: 1, version: "6.1.0" },
    })
    expect(
      JSON.parse(outputs.get("src/component-api/local-defaults.json")!),
    ).toEqual({ panel: { "--_border-width": ["--ui-border-width"] } })
  })

  test("gives each kind of token its facts in tokens.json", () => {
    expect(json["ui-border-width"]).toEqual({
      $description: "Width of a border.",
      $extensions: {
        "dev.opui": {
          css: "1px",
          cssVar: "--ui-border-width",
          kind: "declared",
          section: "globals",
          tier: "scale",
        },
      },
      $type: "dimension",
      $value: { unit: "px", value: 1 },
    })
    expect(json["ui-control-bg-color"].$extensions["dev.opui"]).toEqual({
      cssVar: "--ui-control-bg-color",
      example: "var(--ui-surface)",
      kind: "optional",
      perComponent: true,
      section: "globals",
      tier: "global",
    })
    expect(json["ui-panel-padding-block"].$extensions["dev.opui"]).toEqual({
      cssVar: "--ui-panel-padding-block",
      fallback: ["--ui-panel-padding", "--ui-space-4"],
      kind: "optional",
      section: "panel",
      tier: "component",
    })
    expect(json["ui-panel-title-font-size"].$extensions["dev.opui"]).toEqual({
      cssVar: "--ui-panel-title-font-size",
      example: "var(--ui-font-size-body)",
      kind: "opt-in",
      section: "panel",
      tier: "component",
    })
    expect(json["ui-panel-hover"].$extensions["dev.opui"]).toEqual({
      cssVar: "--ui-panel-hover",
      fallback: ["shade"],
      kind: "switch",
      options: ["none", "shade"],
      queriedBy: [".ui-panel"],
      section: "panel",
      tier: "component",
    })
    expect(json["ui-panel-padding"].$value).toBe("{ui-space-4}")
    expect(json["ui-panel-padding-block"].$value).toBe("{ui-panel-padding}")
    expect(json["ui-panel-accent-filled"].$value).toBe("{ui-primary}")
    expect(json["ui-primary"].$value).toEqual(primary.$value)
    expect(json["ui-control-bg-color"]).not.toHaveProperty("$value")
    expect(json["ui-panel-title-font-size"]).not.toHaveProperty("$value")
    expect(json["ui-panel-hover"]).not.toHaveProperty("$value")
  })

  test("names a default export that is stale, and holds no value without one", () => {
    const stale = (exported: ReturnType<typeof resolver>) =>
      build(exported).problems.map((problem) =>
        problem.replace(/^.* is stale: (.*)\. Run .*$/, "$1"),
      )
    expect(stale(resolver({ version: "6.0.0" }))).toEqual([
      "it holds version 6.0.0 at format 1, not 6.1.0 at format 1",
    ])
    expect(
      stale(resolver({ omitted: ["--ui-panel-hover", "--ui-gone"] })),
    ).toEqual([
      "it neither exports nor leaves out --ui-control-bg-color, --ui-panel-title-font-size; it lists --ui-gone, which no token is",
    ])
    expect(
      stale(
        resolver({
          tokens: {
            "ui-border-width": px(2),
            "ui-panel-gone": px(1),
            "ui-primary": px(1),
          },
        }),
      ),
    ).toEqual([
      'it lists ui-panel-gone, which no token is; it gives another type or value to --ui-border-width ({"unit":"px","value":2}), --ui-primary (a dimension)',
    ])
    expect(
      stale(
        resolver({
          tokens: { "ui-font-size-body": px(16), "ui-space-4": px(16) },
        }),
      ),
    ).toEqual([])
    expect(build(resolver()).problems).toEqual([])
    const bare = JSON.parse(
      buildTokens({
        palette: "",
        sections,
        sheets: [
          { css: sheet, file: "packages/opui/css/components/panel.css" },
        ],
        theme,
        version: "6.1.0",
      }).outputs.get("packages/opui/tokens.json")!,
    )
    expect(JSON.stringify(bare)).not.toContain("$value")
  })

  test("writes each renamed token as deprecated, after the token it became", () => {
    expect(Object.keys(json).slice(6, 9)).toEqual([
      "ui-panel-padding",
      "ui-panel-inset",
      "ui-panel-padding-block",
    ])
    expect(json["ui-panel-inset"]).toEqual({
      $deprecated: "Renamed to --ui-panel-padding",
      $extensions: {
        "dev.opui": {
          cssVar: "--ui-panel-inset",
          renamedTo: "--ui-panel-padding",
          section: "panel",
          status: "renamed",
        },
      },
    })
  })

  test("maps every theme token to the facts the Theme builder reads and exports, without descriptions", () => {
    const declared = (type: string) => ({
      kind: "declared",
      type,
    })
    const optional = (fallback: string, type: string) => ({
      fallback,
      kind: "optional",
      type,
    })
    expect(builder).toEqual({
      "--ui-border-width": declared("dimension"),
      "--ui-control-bg-color": {
        kind: "optional",
        perComponent: true,
        type: "color",
      },
      "--ui-font-size-body": declared("dimension"),
      "--ui-primary": declared("color"),
      "--ui-space-4": declared("dimension"),
      "--ui-panel-padding": optional("var(--ui-space-4)", "dimension"),
      "--ui-panel-padding-block": optional(
        "var(--ui-panel-padding, var(--ui-space-4))",
        "dimension",
      ),
      "--ui-panel-border-width": optional(
        "var(--ui-border-width)",
        "dimension",
      ),
      "--ui-panel-title-font-size": {
        kind: "opt-in",
        type: "dimension",
      },
      "--ui-panel-hover": { kind: "switch" },
      "--ui-panel-accent-filled": optional("var(--ui-primary)", "color"),
    })
  })
})

describe("a deprecated name", () => {
  const deprecated = {
    "--ui-line-width": {
      removeIn: "7.0.0",
      since: "6.1.0",
      to: "--ui-border-width",
    },
    "--ui-panel-gap": {
      removeIn: "7.0.0",
      since: "6.1.0",
      to: "--ui-panel-padding",
    },
  }
  const shimmed = {
    sheet: sheet
      .replace(
        "padding: var(--ui-panel-padding, var(--ui-space-4))",
        "padding: var(--ui-panel-padding, var(--ui-panel-gap, var(--ui-space-4)))",
      )
      .replace(
        "var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)))",
        "var(--ui-panel-padding-block, var(--ui-panel-padding, var(\n    --ui-panel-gap,\n    var(--ui-space-4)\n  )))",
      ),
    theme: theme.replace(
      "--ui-border-width: 1px;",
      "--ui-border-width: var(--ui-line-width, 1px);",
    ),
  }
  const build = ({
    css = shimmed,
    version = "6.1.0",
    ...rest
  }: {
    css?: { sheet: string; theme: string }
    deprecated?: Record<string, { removeIn: string; since: string; to: string }>
    renamed?: Record<string, string>
    version?: string
  } = {}) =>
    buildTokens({
      deprecated,
      palette: "",
      renamed: { "--ui-panel-inset": "--ui-panel-padding" },
      sections,
      sheets: [
        { css: css.sheet, file: "packages/opui/css/components/panel.css" },
      ],
      theme: css.theme,
      version,
      ...rest,
    })
  const plain = buildTokens({
    palette: "",
    renamed: { "--ui-panel-inset": "--ui-panel-padding" },
    sections,
    sheets: [{ css: sheet, file: "packages/opui/css/components/panel.css" }],
    theme,
    version: "6.1.0",
  })

  test("keeps its entry after the token it became, with an alias, while theme.base.css and the stylesheets read it as a fallback", () => {
    const { outputs, problems } = build()
    expect(problems).toEqual([])
    const json = JSON.parse(outputs.get("packages/opui/tokens.json")!)
    expect(Object.keys(json).slice(1, 3)).toEqual([
      "ui-border-width",
      "ui-line-width",
    ])
    expect(json["ui-line-width"]).toEqual({
      $deprecated:
        "Renamed to --ui-border-width. The old name works until 7.0.0.",
      $extensions: {
        "dev.opui": {
          cssVar: "--ui-line-width",
          removeIn: "7.0.0",
          renamedTo: "--ui-border-width",
          section: "globals",
          since: "6.1.0",
          status: "deprecated",
        },
      },
      $type: "dimension",
    })
    expect(json["ui-panel-gap"].$extensions["dev.opui"]).toMatchObject({
      renamedTo: "--ui-panel-padding",
      status: "deprecated",
    })
    expect(json["ui-border-width"]).toEqual(
      JSON.parse(plain.outputs.get("packages/opui/tokens.json")!)[
        "ui-border-width"
      ],
    )
    for (const file of [
      "src/component-api/local-defaults.json",
      "src/utils/theme-builder-tokens.json",
    ]) {
      expect(outputs.get(file), file).toBe(plain.outputs.get(file))
    }
  })

  test("gets the alias of its token when that token has a value", () => {
    const json = JSON.parse(
      buildTokens({
        deprecated,
        palette: "",
        resolver: {
          sets: {
            base: {
              $extensions: {
                "dev.opui": {
                  format: 1,
                  omitted: {
                    other: {
                      description: "",
                      tokens: [
                        "--ui-control-bg-color",
                        "--ui-font-size-body",
                        "--ui-panel-accent-filled",
                        "--ui-panel-border-width",
                        "--ui-panel-hover",
                        "--ui-panel-padding",
                        "--ui-panel-padding-block",
                        "--ui-panel-title-font-size",
                        "--ui-primary",
                        "--ui-space-4",
                      ],
                    },
                  },
                  version: "6.1.0",
                },
              },
              sources: [
                {
                  "ui-border-width": {
                    $type: "dimension",
                    $value: { unit: "px", value: 1 },
                  },
                  "ui-line-width": {
                    $deprecated: "Renamed",
                    $type: "dimension",
                    $value: "{ui-border-width}",
                  },
                },
              ],
            },
          },
        },
        sections,
        sheets: [
          {
            css: shimmed.sheet,
            file: "packages/opui/css/components/panel.css",
          },
        ],
        theme: shimmed.theme,
        version: "6.1.0",
      }).outputs.get("packages/opui/tokens.json")!,
    )
    expect(json["ui-line-width"].$value).toBe("{ui-border-width}")
    expect(json["ui-panel-gap"]).not.toHaveProperty("$value")
  })

  test("names each line that drops the old name, and the entries that can't hold", () => {
    expect(build({ css: { sheet, theme } }).problems).toEqual([
      "packages/opui/css/theme.base.css:4 declares --ui-border-width: 1px, but --ui-line-width is its deprecated name: declare --ui-border-width: var(--ui-line-width, 1px), so a theme that sets --ui-line-width keeps working until 7.0.0",
      "packages/opui/css/components/panel.css:7 reads var(--ui-panel-padding, var(--ui-space-4)), but --ui-panel-gap is the deprecated name of --ui-panel-padding: read var(--ui-panel-padding, var(--ui-panel-gap, var(--ui-space-4))), so a theme that sets --ui-panel-gap keeps working until 7.0.0",
      "packages/opui/css/components/panel.css:8 reads var(--ui-panel-padding, var(--ui-space-4)), but --ui-panel-gap is the deprecated name of --ui-panel-padding: read var(--ui-panel-padding, var(--ui-panel-gap, var(--ui-space-4))), so a theme that sets --ui-panel-gap keeps working until 7.0.0",
    ])
    expect(
      build({
        css: {
          sheet: `${shimmed.sheet}\n.ui-note { margin: var(--ui-panel-gap); }\n`,
          theme: shimmed.theme,
        },
      }).problems,
    ).toEqual([
      "packages/opui/css/components/panel.css:22 reads --ui-panel-gap, which no token spec lists: read a token of src/tokens/sections/, or add it there",
      "packages/opui/css/components/panel.css:22 uses --ui-panel-gap, the deprecated name of --ui-panel-padding, outside the fallback that keeps it working: use --ui-panel-padding",
    ])
    expect(build({ version: "7.0.0-rc.1" }).problems).toEqual([
      "src/tokens/renamed.ts: --ui-line-width is deprecated until 7.0.0, and the package is at 7.0.0-rc.1: turn it into a renamed entry in RENAMED_TOKENS, drop the var(--ui-line-width, …) fallbacks from theme.base.css and the stylesheets, and name --ui-line-width in a Breaking entry of packages/opui/CHANGELOG.md",
      "src/tokens/renamed.ts: --ui-panel-gap is deprecated until 7.0.0, and the package is at 7.0.0-rc.1: turn it into a renamed entry in RENAMED_TOKENS, drop the var(--ui-panel-gap, …) fallbacks from theme.base.css and the stylesheets, and name --ui-panel-gap in a Breaking entry of packages/opui/CHANGELOG.md",
    ])
    expect(build({ version: "6.9.12" }).problems).toEqual([])
    expect(
      build({
        css: { sheet, theme },
        deprecated: {
          "--ui-panel-hover-old": {
            removeIn: "7.0.0",
            since: "6.1.0",
            to: "--ui-panel-hover",
          },
        },
      }).problems,
    ).toEqual([
      "packages/opui/css/components/panel.css:10 queries --ui-panel-hover with style(), which doesn't see a theme that sets --ui-panel-hover-old, its deprecated name: a token a style query reads keeps its name until the next major, which renames it in RENAMED_TOKENS",
    ])
    expect(
      deprecationProblems({
        declared: new Set(),
        deprecated: {
          "--ui-a": { removeIn: "8.0.0", since: "6.1.0", to: "--ui-gone" },
          "--ui-b": { removeIn: "7.0.0", since: "6.1.0-rc.1", to: "--ui-c" },
          "--ui-d": { removeIn: "7.0.0", since: "6.1", to: "--ui-c" },
        },
        names: new Set(["--ui-b", "--ui-c"]),
        renamed: { "--ui-a": "--ui-c" },
        sheets: [],
        sources: [],
        version: "6.1.0",
      }),
    ).toEqual([
      "src/tokens/renamed.ts: --ui-a is deprecated in favor of --ui-gone, which is no token: give the name it has now",
      "src/tokens/renamed.ts: --ui-a is both renamed and deprecated: keep the deprecation until 8.0.0, then only the rename",
      "src/tokens/renamed.ts: --ui-a is deprecated since 6.1.0 and removed in 8.0.0, but a deprecated name works until the next major: give since the release that deprecates it and removeIn the major after it, like 6.1.0 and 7.0.0",
      "src/tokens/renamed.ts: --ui-b is a token again, so tokens.json can't mark it deprecated in favor of --ui-c: remove the deprecation",
      "src/tokens/renamed.ts: --ui-b is deprecated since 6.1.0-rc.1 and removed in 7.0.0, but a deprecated name works until the next major: give since the release that deprecates it and removeIn the major after it, like 6.1.0 and 7.0.0",
      "src/tokens/renamed.ts: --ui-d is deprecated since 6.1 and removed in 7.0.0, but a deprecated name works until the next major: give since the release that deprecates it and removeIn the major after it, like 6.1.0 and 7.0.0",
    ])
  })
})

describe("the locals' defaults", () => {
  const defaults = (css: string) =>
    localDefaults([{ css, file: "packages/opui/css/components/panel.css" }])
      .panel

  test("reads the chain or the value of each local's first declaration", () => {
    expect(
      defaults(`@layer components.root {
  :where(.ui-panel) {
    --_radius: 0;
    --_bg-color: var(--ui-panel-bg-color, var(--ui-surface-raised, white));
    --_duration: calc(var(--ui-duration) * var(--_motion));
    --_gap: var(--ui-space-2);

    & > .ui-header {
      --_title-size: var(--ui-font-size-h4);
    }

    &::backdrop {
      --_blur: blur(2px);
    }

    &.ui-dense {
      --_gap: var(--ui-space-1);
    }
  }
}`),
    ).toEqual({
      "--_bg-color": ["--ui-panel-bg-color", "--ui-surface-raised", "white"],
      "--_blur": ["blur(2px)"],
      "--_duration": ["calc(var(--ui-duration) * var(--_motion))"],
      "--_gap": ["--ui-space-2"],
      "--_radius": ["0"],
      "--_title-size": ["--ui-font-size-h4"],
    })
  })

  test("gives none to a local a state, modifier, condition, plain negation or shallower rule sets", () => {
    expect(
      defaults(`@layer components.root {
  :where(.ui-panel) {
    --_inset: 0;
    --_margin: var(--ui-space-1);
    --_padding: var(--ui-space-2);
    --_shadow: none;

    &:not(:has(> .ui-button:not(:disabled))) {
      --_shadow: var(--ui-shadow-surface);
    }

    &:where(:not(.ui-filled):has(> select)) {
      --_padding: var(--ui-space-1);
    }

    &:not(.ui-transparent) {
      --_margin: 0;
    }

    &:hover {
      --_bg-color: var(--ui-surface-tonal);
    }

    &.ui-accent {
      --_accent: var(--ui-palette-accent);
    }

    @container style(--ui-panel-edge: line) {
      --_border-width: 1px;
    }

    @media (forced-colors: active) {
      --_border-color: CanvasText;
    }

    & > .ui-header {
      --_offset: 1px;
    }
  }

  :where(.ui-panel-group) {
    --_offset: 0;
  }
}`),
    ).toEqual({
      "--_inset": ["0"],
      "--_padding": ["--ui-space-2"],
      "--_shadow": ["none"],
    })
  })

  test("reads only the component stylesheets", () => {
    expect(
      localDefaults([
        {
          css: ":root { --_gap: 1px; }",
          file: "packages/opui/css/compat/panel.css",
        },
      ]),
    ).toEqual({})
  })
})
