import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"
import {
  jobColorProblems,
  nameProblem,
  PARTS,
  parseTokenName,
  partProblem,
  sizeFamily,
  SPACE_STEPS,
  tokenName,
  tokenPrefix,
  tokenType,
} from "../../src/tokens/token-names"
import { TOKEN_SECTIONS } from "../../src/tokens/sections"
const names = Object.entries(
  JSON.parse(readFileSync("packages/opui/tokens.json", "utf8")),
)
  .filter(([key]) => !key.startsWith("$"))
  .map(([, token]: [string, any]) => token.$extensions["dev.opui"])
  .filter((facts) => !facts.status)
  .map((facts) => facts.cssVar)

describe("deriving a name", () => {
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
    [
      { axis: "inline", property: "padding", step: "x-small" },
      "--ui-card-padding-inline-x-small",
    ],
    [
      { property: "bg-color", variant: "outlined" },
      "--ui-card-outlined-bg-color",
    ],
    [{ property: "accent", variant: "filled" }, "--ui-card-accent-filled"],
  ] as const)("%o derives %s", (fields, name) => {
    expect(tokenName("card", fields)).toBe(name)
  })

  test("an axis only names a size, margin or padding, and max only bounds a size", () => {
    expect(() =>
      tokenName("card", { axis: "block", property: "radius" }),
    ).toThrow("an axis names a size, margin or padding, not -radius")
    expect(() => tokenName("card", { max: true, property: "gap" })).toThrow(
      "max only bounds a size, not -gap",
    )
  })

  test("a component's prefix is its kebab-cased name, or the one prefix it is listed under", () => {
    expect(
      [
        "Card",
        "Checkbox",
        "Radio",
        "SidePanel",
        "Switch",
        "Toaster",
        "ToggleButton",
      ].map(tokenPrefix),
    ).toEqual([
      "card",
      "choice",
      "radio",
      "side-panel",
      "switch",
      "toast",
      "toggle-button",
    ])
  })

  test("every component token in tokens.json derives back from its parts", () => {
    const parsed = names
      .map(parseTokenName)
      .filter((name) => name?.kind === "component")
    expect(parsed.length).toBeGreaterThan(300)
    expect(
      parsed.filter(
        (name) =>
          name &&
          tokenName(name.prefix ?? "", {
            part: name.part,
            property: name.ending ?? "",
            state: name.state,
            step: name.step,
            variant: name.variant as "filled" | "outlined" | undefined,
          }) !== name.name,
      ),
    ).toEqual([])
  })
})

describe("parsing a name", () => {
  test("reads a component token into its prefix, components, part, state, ending, size step and variant", () => {
    expect(parseTokenName("--ui-choice-card-selected-bg-color")).toEqual({
      components: ["Checkbox", "Radio", "Switch"],
      ending: "bg-color",
      kind: "component",
      name: "--ui-choice-card-selected-bg-color",
      part: "card",
      prefix: "choice",
      state: "selected",
    })
    expect(parseTokenName("--ui-toast-max-inline-size")).toMatchObject({
      components: ["Toaster"],
      ending: "max-inline-size",
      prefix: "toast",
    })
    expect(parseTokenName("--ui-switch-track-inline-size-large")).toMatchObject(
      { ending: "inline-size", part: "track", step: "large" },
    )
    expect(parseTokenName("--ui-button-on-accent-filled")).toMatchObject({
      ending: "on-accent",
      variant: "filled",
    })
    expect(parseTokenName("--ui-chip-outlined-bg-color")).toEqual({
      components: ["Chip"],
      ending: "bg-color",
      kind: "component",
      name: "--ui-chip-outlined-bg-color",
      prefix: "chip",
      variant: "outlined",
    })
    expect(parseTokenName("--ui-button-hover")).toMatchObject({
      ending: "hover",
      kind: "component",
    })
  })

  test("reads a global, primitive or scale token by the production of the global grammar it follows", () => {
    expect(
      [
        "--ui-color-12",
        "--ui-density",
        "--ui-font-size-300",
        "--ui-font-size-control-small",
        "--ui-on-primary-tonal",
        "--ui-palette-on-tonal",
        "--ui-radius-round",
        "--ui-space-12",
        "--ui-state-hover-alpha-light",
        "--ui-surface-tonal-hover",
        "--ui-text-strength-dark",
      ].map((name) => {
        const { kind, production, ...parts } = parseTokenName(name) ?? {}
        return [kind, production, parts]
      }),
    ).toEqual([
      [
        "global",
        "palette step",
        { family: "color", name: "--ui-color-12", step: "12" },
      ],
      ["global", "preference", { family: "density", name: "--ui-density" }],
      [
        "global",
        "scale step",
        { family: "font-size", name: "--ui-font-size-300", step: "300" },
      ],
      [
        "global",
        "role",
        {
          family: "font-size",
          name: "--ui-font-size-control-small",
          role: "control",
          step: "small",
        },
      ],
      [
        "global",
        "job color",
        {
          family: "primary",
          name: "--ui-on-primary-tonal",
          on: "on",
          variant: "tonal",
        },
      ],
      [
        "global",
        "palette shade",
        {
          family: "palette",
          name: "--ui-palette-on-tonal",
          on: "on",
          role: "tonal",
        },
      ],
      [
        "global",
        "size step",
        { family: "radius", name: "--ui-radius-round", role: "round" },
      ],
      [
        "global",
        "space step",
        { family: "space", name: "--ui-space-12", step: "12" },
      ],
      [
        "global",
        "state tuning",
        {
          family: "state",
          name: "--ui-state-hover-alpha-light",
          state: "hover",
          tuning: "alpha-light",
        },
      ],
      [
        "global",
        "surface",
        {
          family: "surface",
          name: "--ui-surface-tonal-hover",
          state: "hover",
          variant: "tonal",
        },
      ],
      [
        "global",
        "tuning",
        {
          family: "text",
          name: "--ui-text-strength-dark",
          scheme: "dark",
          tuning: "strength",
        },
      ],
    ])
  })

  test("reads a private property into its part and ending", () => {
    expect(
      ["--_size", "--_thumb-checked-bg-color", "--_icon-image"].map(
        parseTokenName,
      ),
    ).toEqual([
      { ending: "size", kind: "private", name: "--_size" },
      {
        ending: "bg-color",
        kind: "private",
        name: "--_thumb-checked-bg-color",
        part: "thumb-checked",
      },
      { kind: "private", name: "--_icon-image", part: "icon-image" },
    ])
  })

  test("every token in tokens.json parses", () => {
    expect(names.length).toBeGreaterThan(500)
    expect(names.filter((name) => !parseTokenName(name))).toEqual([])
  })

  test("refuses a part its component doesn't have, a word of another family, a state before a state and a size step as a part", () => {
    expect(
      [
        "--ui-button-banana-radius",
        "--ui-button-hover-hover",
        "--ui-button-small-radius",
        "--ui-duration-h1",
        "--ui-shadow-kbd",
        "--ui-space-0-5",
        "--ui-space-999",
        "--ui-space-hue",
      ].map(parseTokenName),
    ).toEqual(Array(8).fill(undefined))
  })

  test("SPACE_STEPS are the space steps theme.base.css declares, in order", () => {
    expect(
      scanStylesheet(
        readFileSync("packages/opui/css/theme.base.css", "utf8"),
      ).declarations.flatMap(
        ({ property }) => property.match(/^--ui-space-(\d+)$/)?.slice(1) ?? [],
      ),
    ).toEqual(SPACE_STEPS)
  })

  test("PARTS lists the parts the catalog's component entries use, and only those", () => {
    const used = new Map<string, Set<string>>()
    const use = (prefix = "", part?: string) => {
      if (part) used.set(prefix, new Set([...(used.get(prefix) ?? []), part]))
    }
    for (const section of TOKEN_SECTIONS) {
      if (!("tokens" in section)) continue
      if (Array.isArray(section.tokens)) {
        for (const entry of section.tokens) use(section.key, entry.part)
        continue
      }
      for (const name of Object.keys(section.tokens)) {
        const parsed = parseTokenName(name)
        if (parsed?.kind === "component") use(parsed.prefix, parsed.part)
      }
    }
    expect(PARTS).toEqual(
      Object.fromEntries(
        [...used]
          .map(([prefix, parts]) => [prefix, [...parts].toSorted()] as const)
          .toSorted(([a], [b]) => a.localeCompare(b)),
      ),
    )
    expect(Object.keys(PARTS)).toEqual(Object.keys(PARTS).toSorted())
    for (const parts of Object.values(PARTS)) {
      expect(parts).toEqual(parts.toSorted())
    }
  })

  test("no part is a size step, state or ending, which the rule finds in a sample", () => {
    expect(Object.values(PARTS).flat().filter(partProblem)).toEqual([])
    expect(
      [
        "hover",
        "item-bg-color",
        "outlined",
        "small",
        "thumb-x-large",
        "track-gap",
      ].map(partProblem),
    ).toEqual(["hover", "bg-color", "outlined", "small", "x-large", "gap"])
    expect(["button-icon", "end-text", "item"].map(partProblem)).toEqual(
      Array(3).fill(undefined),
    )
  })
})

describe("naming problems", () => {
  test("flags a name with no ending, a state before the part, a part the component lacks, a step or state as a part and a global outside the grammar", () => {
    expect(
      [
        "--ui-card-spacing",
        "--ui-rich-text-heading-margin-start",
        "--ui-list-hover-item-bg-color",
        "--ui-button-banana-radius",
        "--ui-avatar-ring-radius",
        "--ui-drawer-block-radius",
        "--ui-button-hover-hover",
        "--ui-button-small-radius",
        "--ui-panel-gap",
        "--ui-font-weight-bold",
        "--ui-duration-h1",
      ].map(nameProblem),
    ).toEqual([
      "end in the property it sets, a value type, -accent, -strength or -lightness",
      "end in the property it sets, a value type, -accent, -strength or -lightness",
      expect.stringContaining("puts its state after its part"),
      "banana is no part of a --ui-button- token, its parts are icon and text: name one, or add banana to PARTS in src/tokens/token-names.ts",
      "ring is no part of a --ui-avatar- token, it has no parts: name one, or add ring to PARTS in src/tokens/token-names.ts",
      "block is no part of a --ui-drawer- token, its parts are block-side, divider, handle, inline-side and title: name one, or add block to PARTS in src/tokens/token-names.ts",
      expect.stringContaining("hover is a size step, state, variant or ending"),
      expect.stringContaining("small is a size step, state, variant or ending"),
      expect.stringContaining("a global token is a family"),
      expect.stringContaining("a global token is a family"),
      expect.stringContaining("a global token is a family"),
    ])
  })

  test("keeps names that follow the grammar", () => {
    expect(
      [
        "--_line-height",
        "--ui-button-padding-inline-small",
        "--ui-card-padding",
        "--ui-list-item-hover-bg-color",
        "--ui-rich-text-heading-margin-block-start",
        "--ui-table-caption-text-align",
        "--ui-text-disabled",
      ].map(nameProblem),
    ).toEqual(Array(7).fill(undefined))
  })

  test("no token gives a color named by its job the ending of a part, which the rule finds in a sample", () => {
    expect(
      jobColorProblems(
        names.flatMap((name) => {
          const parsed = parseTokenName(name)
          return parsed ? [{ ...parsed, type: tokenType(name) }] : []
        }),
      ),
    ).toEqual([])
    expect(
      jobColorProblems([
        {
          family: "focus-ring",
          kind: "global",
          name: "--ui-focus-ring",
          type: "color",
        },
        {
          ending: "width",
          family: "focus-ring",
          kind: "global",
          name: "--ui-focus-ring-width",
          type: "dimension",
        },
        {
          family: "surface",
          kind: "global",
          name: "--ui-surface",
          type: "color",
        },
        {
          ending: "image",
          family: "surface",
          kind: "global",
          name: "--ui-surface-image",
        },
      ]),
    ).toEqual([
      expect.stringContaining(
        "--ui-focus-ring-width gives --ui-focus-ring, a color named by its job, the -width of a part",
      ),
    ])
  })
})

test("a size step's family is its stem and every step of it", () => {
  expect(sizeFamily("--ui-control-radius-small")).toEqual([
    "--ui-control-radius",
    "--ui-control-radius-x-small",
    "--ui-control-radius-small",
    "--ui-control-radius-large",
    "--ui-control-radius-x-large",
  ])
  expect(sizeFamily("--ui-font-size-small")).toBeUndefined()
  expect(sizeFamily("--ui-space-4")).toBeUndefined()
})

test("a token's design token type follows from its parts", () => {
  expect(
    [
      "--ui-button-accent-filled",
      "--ui-card-padding-block",
      "--ui-code-bg-strength-dark",
      "--ui-ease-enter",
      "--ui-ease-move",
      "--ui-ease-shape",
      "--ui-focus-ring-color",
      "--ui-focus-ring-style",
      "--ui-icon-check",
      "--ui-palette-source",
      "--ui-shadow-overlay",
      "--ui-shadow-source",
      "--ui-surface-image",
    ].map(tokenType),
  ).toEqual([
    "color",
    "dimension",
    "number",
    "cubicBezier",
    undefined,
    undefined,
    "color",
    "strokeStyle",
    undefined,
    "color",
    "shadow",
    "color",
    undefined,
  ])
})
