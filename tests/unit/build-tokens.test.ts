import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import {
  generate,
  strayReads,
  withIntake,
  withThemeSection,
} from "../../scripts/build-tokens.mjs"
import {
  fallbackChain,
  intakeRules,
  resolveTokens,
  tokenName,
} from "../../src/component-api/tokens"
import type { ApiToken, ComponentApi } from "../../src/component-api/types"

const api = (
  component: string,
  list: ApiToken[],
  intake = `:where(.ui-${component.toLowerCase()})`,
): ComponentApi => ({
  component,
  options: [],
  parts: [],
  root: { description: "Container element.", selector: `.ui-${component}` },
  tokens: { intake, list },
})

const panel = api("Panel", [
  {
    description: { what: "Padding of `Panel`" },
    fallback: "var(--ui-space-4)",
    property: "padding",
  },
  {
    axis: "block",
    description: { what: "Block padding of `Panel`" },
    extends: "panel-padding",
    property: "padding",
  },
  {
    description: {
      note: "Set it to keep a fill on panels.",
      what: "Background of `Panel`",
    },
    fallback: "var(--ui-surface-overlay, var(--ui-surface-raised))",
    property: "bg-color",
  },
  {
    description: {
      unset: "the heading keeps its own size",
      what: "Font size of the `Panel` title",
    },
    example: "var(--ui-font-size-body)",
    kind: "opt-in",
    part: "title",
    property: "font-size",
  },
  {
    description: { text: "Width of the `Panel` edge, read from a local." },
    fallback: "var(--ui-border-width)",
    property: "border-width",
    read: "var(--_border-width)",
    sheet: "sheet",
  },
])

const host = api("Sheet", [], ":where(.ui-sheet)")

const sheet = api(
  "SidePanel",
  [
    {
      axis: "inline",
      description: { what: "Largest width of `SidePanel`" },
      fallback: "60ch",
      max: true,
      presence: true,
      property: "size",
      state: "open",
    },
    {
      description: { what: "Background of `SidePanel`" },
      extends: "panel-bg-color",
      property: "bg-color",
    },
  ],
  ":where(.ui-side-panel)",
)

describe("token names", () => {
  test.each([
    [{ property: "gap" }, "--ui-card-gap"],
    [
      { axis: "block", part: "actions", property: "padding" },
      "--ui-card-actions-padding-block",
    ],
    [
      { axis: "block-start", property: "margin" },
      "--ui-card-margin-block-start",
    ],
    [
      { axis: "inline", max: true, property: "size" },
      "--ui-card-max-inline-size",
    ],
    [
      { axis: "block", part: "handle", property: "size" },
      "--ui-card-handle-block-size",
    ],
    [{ property: "radius", state: "inline" }, "--ui-card-inline-radius"],
    [{ part: "title", property: "font-weight" }, "--ui-card-title-font-weight"],
  ] as const)("%o derives %s", (token, name) => {
    expect(
      tokenName("card", {
        ...token,
        description: { text: "" },
        fallback: "0px",
      }),
    ).toBe(name)
  })

  test("an axis only names a size, margin or padding", () => {
    expect(() =>
      tokenName("card", {
        axis: "block",
        description: { text: "" },
        fallback: "0px",
        property: "radius",
      }),
    ).toThrow("an axis names a size, margin or padding, not -radius")
  })

  test.each([
    ["0px", ["0px"]],
    ["var(--ui-space-4)", ["--ui-space-4"]],
    [
      "var(--ui-surface-overlay, var(--ui-surface-raised))",
      ["--ui-surface-overlay", "--ui-surface-raised"],
    ],
    ["min(80dvb, 650px)", ["min(80dvb, 650px)"]],
  ])("the fallback %s chains %o", (value, chain) => {
    expect(fallbackChain(value)).toEqual(chain)
  })
})

describe("the token spec", () => {
  const tokens = resolveTokens([panel, sheet])
  const find = (name: string) => tokens.find((token) => token.name === name)

  test("derives names, theme lines, reads and locals", () => {
    expect(
      tokens.map(({ local, name, read, theme }) => ({
        local,
        name,
        read,
        theme,
      })),
    ).toEqual([
      {
        local: "--_panel-padding",
        name: "--ui-panel-padding",
        read: "var(--ui-panel-padding, var(--ui-space-4))",
        theme: "var(--ui-space-4)",
      },
      {
        local: "--_panel-padding-block",
        name: "--ui-panel-padding-block",
        read: "var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)))",
        theme: "var(--ui-panel-padding)",
      },
      {
        local: "--_panel-bg-color",
        name: "--ui-panel-bg-color",
        read: "var(--ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised)))",
        theme: "var(--ui-surface-overlay)",
      },
      {
        local: "--_panel-title-font-size",
        name: "--ui-panel-title-font-size",
        read: "var(--ui-panel-title-font-size)",
        theme: "var(--ui-font-size-body)",
      },
      {
        local: "--_panel-border-width",
        name: "--ui-panel-border-width",
        read: "var(--ui-panel-border-width, var(--_border-width))",
        theme: "var(--ui-border-width)",
      },
      {
        local: "--_side-panel-open-max-inline-size",
        name: "--ui-side-panel-open-max-inline-size",
        read: "var(--ui-side-panel-open-max-inline-size, 60ch)",
        theme: "60ch",
      },
      {
        local: "--_side-panel-bg-color",
        name: "--ui-side-panel-bg-color",
        read: "var(--ui-side-panel-bg-color, var(--ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised))))",
        theme: "var(--ui-panel-bg-color)",
      },
    ])
  })

  test("writes the When unset sentence from the fallback chain", () => {
    expect(find("--ui-panel-padding-block")?.description).toBe(
      "Block padding of `Panel`. When unset, `--ui-panel-padding`, then `--ui-space-4`.",
    )
    expect(find("--ui-panel-bg-color")?.description).toBe(
      "Background of `Panel`. When unset, `--ui-surface-overlay`, then `--ui-surface-raised`. Set it to keep a fill on panels.",
    )
    expect(find("--ui-panel-title-font-size")?.description).toBe(
      "Font size of the `Panel` title. When unset, the heading keeps its own size.",
    )
    expect(find("--ui-panel-border-width")?.description).toBe(
      "Width of the `Panel` edge, read from a local.",
    )
    expect(find("--ui-side-panel-bg-color")?.description).toBe(
      "Background of `SidePanel`. When unset, `--ui-panel-bg-color`, then `--ui-surface-overlay`, then `--ui-surface-raised`.",
    )
  })

  test("groups the intake by the stylesheet that reads each token", () => {
    expect(
      intakeRules([panel, host, sheet]).map((rule) => [
        rule.sheet,
        rule.selector,
        rule.tokens.map((token) => token.local),
      ]),
    ).toEqual([
      [
        "panel",
        ":where(.ui-panel)",
        [
          "--_panel-bg-color",
          "--_panel-padding",
          "--_panel-padding-block",
          "--_panel-title-font-size",
        ],
      ],
      ["sheet", ":where(.ui-sheet)", ["--_panel-border-width"]],
      [
        "side-panel",
        ":where(.ui-side-panel)",
        ["--_side-panel-bg-color", "--_side-panel-open-max-inline-size"],
      ],
    ])
  })

  test("refuses a spec it can't resolve", () => {
    const opt = (description: ApiToken["description"]): ApiToken => ({
      description,
      example: "0px",
      kind: "opt-in",
      property: "gap",
    })
    expect(() => resolveTokens([api("A", [opt({ what: "Gap" })])])).toThrow(
      "--ui-a-gap is opt-in: its description says what an unset theme gets in unset",
    )
    expect(() =>
      resolveTokens([
        api("A", [
          {
            description: { text: "" },
            extends: "b-gap",
            property: "gap",
          },
        ]),
      ]),
    ).toThrow("--ui-a-gap extends b-gap, which no token spec derives")
    expect(() =>
      resolveTokens([api("A", [opt({ text: "" }), opt({ text: "" })])]),
    ).toThrow("the token spec derives --ui-a-gap twice")
    expect(() =>
      intakeRules([api("A", [{ ...opt({ text: "" }), sheet: "b" }])]),
    ).toThrow(
      "tokens are read in b.css, but no token spec gives its intake selector",
    )
  })
})

const theme = `:where(html) {
    /* Button */
    /* --ui-button-gap: var(--ui-space-2); */

    /* Panel */
    /* --ui-panel-old: 0px; */
    /* --ui-panel-padding: 1px; */

    /* Tabs */
    /* --ui-tabs-gap: 0px; */
}
`

describe("theme.css sections", () => {
  test("replaces the optional lines under the header, sorted", () => {
    expect(
      withThemeSection(
        theme,
        "Panel",
        resolveTokens([panel]).filter((token) => token.component === "panel"),
      ),
    ).toBe(`:where(html) {
    /* Button */
    /* --ui-button-gap: var(--ui-space-2); */

    /* Panel */
    /* --ui-panel-bg-color: var(--ui-surface-overlay); */
    /* --ui-panel-border-width: var(--ui-border-width); */
    /* --ui-panel-padding: var(--ui-space-4); */
    /* --ui-panel-padding-block: var(--ui-panel-padding); */
    /* --ui-panel-title-font-size: var(--ui-font-size-body); */

    /* Tabs */
    /* --ui-tabs-gap: 0px; */
}
`)
  })

  test("needs exactly one header", () => {
    expect(() => withThemeSection(theme, "Drawer", [])).toThrow(
      'packages/opui/css/theme.css has 0 "/* Drawer */" sections',
    )
  })
})

const [rule] = intakeRules([panel, host])
const hand = `@layer components.root {
  :where(.ui-panel) {
    --_padding: var(--_panel-padding);

    padding: var(--_padding);
  }
}
`

describe("the token intake", () => {
  test("goes first, in a block of the same layer, and replaces itself", async () => {
    const once = await withIntake(hand, rule, "panel.css")
    expect(once).toBe(`@layer components.root {
  :where(.ui-panel) {
    --_panel-bg-color: var(
      --ui-panel-bg-color,
      var(--ui-surface-overlay, var(--ui-surface-raised))
    );
    --_panel-padding: var(--ui-panel-padding, var(--ui-space-4));
    --_panel-padding-block: var(
      --ui-panel-padding-block,
      var(--ui-panel-padding, var(--ui-space-4))
    );
    --_panel-title-font-size: var(--ui-panel-title-font-size);
  }
}

${hand}`)
    expect(await withIntake(once, rule, "panel.css")).toBe(once)
  })

  test("flags a token the hand-written rules read past the intake", async () => {
    const tokens = resolveTokens([panel, sheet])
    const css = await withIntake(
      `@layer components.root {
  :where(.ui-panel) {
    gap: var(--ui-panel-padding, var(--ui-space-4));
    padding: var(--ui-panel-padding-blockish, 0px);

    @container style(--ui-panel-title-font-size) {
      font-size: var(--_panel-title-font-size);
    }

    @container style(--ui-side-panel-open-max-inline-size) {
      content: "";
    }
  }
}
`,
      rule,
      "panel.css",
    )
    expect(strayReads(css, rule, tokens, "panel.css")).toEqual([
      "panel.css reads --ui-panel-padding outside its token intake: read --_panel-padding, which scripts/build-tokens.mjs sets from the token spec",
      "panel.css queries --ui-panel-title-font-size outside its token intake: query --_panel-title-font-size, or mark the token presence in its spec when setting it at all switches something on",
    ])
    expect(strayReads(hand, rule, tokens, "panel.css")).toEqual([])
  })
})

test("theme.css and the component stylesheets follow the token spec", async () => {
  const { outputs, problems } = await generate({
    read: (file: string) => readFileSync(file, "utf8"),
  })
  expect(problems).toEqual([])
  for (const [file, code] of outputs) {
    expect(
      readFileSync(file, "utf8"),
      `${file} is stale: run pnpm build-tokens`,
    ).toBe(code)
  }
})
