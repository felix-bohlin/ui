import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import {
  calls,
  generate,
  readProblems,
  stylesheets,
  tokenReads,
  withThemeSection,
} from "../../scripts/build-tokens.mjs"
import {
  fallbackChain,
  resolveTokens,
  tokenName,
} from "../../src/component-api/tokens"
import type { ApiToken, ComponentApi } from "../../src/component-api/types"

const api = (component: string, tokens: ApiToken[]): ComponentApi => ({
  component,
  options: [],
  parts: [],
  root: { description: "Container element.", selector: `.ui-${component}` },
  tokens,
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
  },
])

const sheet = api("SidePanel", [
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
])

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

  test("derives names, theme lines and reads", () => {
    expect(
      tokens.map(({ name, read, theme }) => ({
        name,
        read,
        theme,
      })),
    ).toEqual([
      {
        name: "--ui-panel-padding",
        read: "var(--ui-panel-padding, var(--ui-space-4))",
        theme: "var(--ui-space-4)",
      },
      {
        name: "--ui-panel-padding-block",
        read: "var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)))",
        theme: "var(--ui-panel-padding)",
      },
      {
        name: "--ui-panel-bg-color",
        read: "var(--ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised)))",
        theme: "var(--ui-surface-overlay)",
      },
      {
        name: "--ui-panel-title-font-size",
        read: "var(--ui-panel-title-font-size)",
        theme: "var(--ui-font-size-body)",
      },
      {
        name: "--ui-panel-border-width",
        read: "var(--ui-panel-border-width, var(--_border-width))",
        theme: "var(--ui-border-width)",
      },
      {
        name: "--ui-side-panel-open-max-inline-size",
        read: "var(--ui-side-panel-open-max-inline-size, 60ch)",
        theme: "60ch",
      },
      {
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

describe("the token reads", () => {
  const tokens = resolveTokens([panel, sheet])
  const panelSheet = `@layer components.root {
  :where(.ui-panel) {
    /* var(--ui-panel-padding, 0px) in a comment is no read */
    --_bg-color: var(
      --ui-panel-bg-color,
      var(--ui-surface-overlay, var(--ui-surface-raised))
    );
    --_border-width: var(--ui-border-width);
    --_padding: var(--ui-panel-padding,var(--ui-space-4));
    --_title: "var(--ui-panel-gap, 0px)";
    --ui-panel-padding: var(--_padding);

    border: var(--ui-panel-border-width, var(--_border-width)) solid;
    padding-block: var(
      --ui-panel-padding-block,
      var(--ui-panel-padding, var(--ui-space-4))
    );

    @container style(--ui-panel-title-font-size) {
      font-size: var(--ui-panel-title-font-size);
    }
  }
}
`
  const sidePanelSheet = `:where(.ui-side-panel) {
  anchor-name: --ui-side-panel-content;
  background: var(
    --ui-side-panel-bg-color,
    var(--ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised)))
  );
  max-inline-size: min(var(--ui-side-panel-open-max-inline-size, 60ch), 100vi);

  @container style(--ui-side-panel-open-max-inline-size) {
    content: "";
  }
}
`

  test("finds every call with its arguments, past nesting, quotes and longer names", () => {
    expect(
      calls(
        'min(var(--a, var(--b, 1px)), 2px) "var(--c)" font-style(x) style(--d: var(--e))',
        ["style", "var"],
      ),
    ).toEqual([
      { call: "var(--a, var(--b, 1px))", name: "var" },
      { call: "var(--b, 1px)", name: "var" },
      { call: "style(--d: var(--e))", name: "style" },
      { call: "var(--e)", name: "var" },
    ])
  })

  test("reads declarations and at-rule params, not comments or dashed idents", () => {
    expect(
      tokenReads(panelSheet)
        .filter(({ name }) => name.startsWith("--ui-panel"))
        .map(({ call, kind, line, name }) => [line, kind, name, call]),
    ).toEqual([
      [
        4,
        "var",
        "--ui-panel-bg-color",
        "var(--ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised)))",
      ],
      [
        9,
        "var",
        "--ui-panel-padding",
        "var(--ui-panel-padding, var(--ui-space-4))",
      ],
      [
        13,
        "var",
        "--ui-panel-border-width",
        "var(--ui-panel-border-width, var(--_border-width))",
      ],
      [
        14,
        "var",
        "--ui-panel-padding-block",
        "var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)))",
      ],
      [
        14,
        "var",
        "--ui-panel-padding",
        "var(--ui-panel-padding, var(--ui-space-4))",
      ],
      [
        19,
        "style",
        "--ui-panel-title-font-size",
        "style(--ui-panel-title-font-size)",
      ],
      [
        20,
        "var",
        "--ui-panel-title-font-size",
        "var(--ui-panel-title-font-size)",
      ],
    ])
  })

  test("keeps stylesheets that read every token as the spec derives", () => {
    expect(
      readProblems(tokens, [
        { css: panelSheet, file: "panel.css" },
        { css: sidePanelSheet, file: "side-panel.css" },
      ]),
    ).toEqual([])
  })

  test("flags a wrong fallback, an unknown name, a stray style query and a token nobody reads", () => {
    const bad = `:where(.ui-panel) {
  gap: var(--ui-panel-gap, 0px);
  padding: var(--ui-panel-padding, var(--ui-space-3));
  padding-block: var(--ui-panel-padding-block, var(--ui-space-4));
  font-size: var(--ui-panel-title-font-size, 1rem);
  border-width: var(--ui-panel-border-width, var(--ui-border-width));
  max-inline-size: var(--ui-side-panel-open-max-inline-size, 60ch);

  @container style(--ui-panel-padding: 0px) {
    color: red;
  }
}
`
    expect(readProblems(tokens, [{ css: bad, file: "panel.css" }])).toEqual([
      "panel.css:2 reads --ui-panel-gap, which no token spec derives: read a token src/component-api/<component>/api.ts lists, or add it there",
      "panel.css:3 reads var(--ui-panel-padding, var(--ui-space-3)): the token spec derives var(--ui-panel-padding, var(--ui-space-4))",
      "panel.css:4 reads var(--ui-panel-padding-block, var(--ui-space-4)): the token spec derives var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)))",
      "panel.css:5 reads var(--ui-panel-title-font-size, 1rem): the token spec derives var(--ui-panel-title-font-size)",
      "panel.css:6 reads var(--ui-panel-border-width, var(--ui-border-width)): the token spec derives var(--ui-panel-border-width, var(--_border-width))",
      "panel.css:9 queries --ui-panel-padding, which a theme that leaves it unset gets the fallback of, though the query is false: mark it presence in its spec when setting it at all switches something on",
      "--ui-panel-bg-color is in the token spec, but no component stylesheet reads it: read it, or remove it from the spec",
      "--ui-side-panel-open-max-inline-size is marked presence in the token spec, but no style query tests it: remove presence",
      "--ui-side-panel-bg-color is in the token spec, but no component stylesheet reads it: read it, or remove it from the spec",
    ])
  })
})

test("theme.css and the component stylesheets follow the token spec", () => {
  const sheets = stylesheets()
  expect(sheets).toContain("packages/opui/css/components/drawer.css")
  expect(sheets).toContain("packages/opui/css/compat/drawer.css")
  const { outputs, problems } = generate({
    read: (file: string) => readFileSync(file, "utf8"),
    sheets,
  })
  expect(problems).toEqual([])
  for (const [file, code] of outputs) {
    expect(
      readFileSync(file, "utf8"),
      `${file} is stale: run pnpm build-tokens`,
    ).toBe(code)
  }
})
