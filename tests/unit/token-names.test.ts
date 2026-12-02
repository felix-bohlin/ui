import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import {
  NAME_EXCEPTIONS,
  nameProblem,
  parseTokenName,
  sizeFamily,
  tokenName,
  tokenPrefix,
  tokenType,
} from "../../src/component-api/token-names"
const names = Object.values(
  JSON.parse(readFileSync("packages/opui/tokens.json", "utf8")),
).flatMap((group) =>
  Object.values(group as object).map((token) => token.$extensions.opui.cssVar),
)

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

  test("every component token in tokens.json without -filled derives back from its parts", () => {
    const parsed = names
      .map(parseTokenName)
      .filter((name) => name?.kind === "component" && !name.variant)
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
    expect(parseTokenName("--ui-button-hover")).toMatchObject({
      ending: "hover",
      kind: "component",
    })
  })

  test("reads a global, primitive or scale token by the production of the global grammar it follows", () => {
    expect(
      [
        "--ui-color-12",
        "--ui-font-size-300",
        "--ui-font-size-control-small",
        "--ui-on-primary-tonal",
        "--ui-palette-on-tonal",
        "--ui-radius-round",
        "--ui-space-0-5",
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
        { family: "space", name: "--ui-space-0-5", step: "0-5" },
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

  test("every token in tokens.json parses, or is an exception until it is renamed", () => {
    expect(names.length).toBeGreaterThan(500)
    expect(
      names.filter((name) => !parseTokenName(name) && !NAME_EXCEPTIONS[name]),
    ).toEqual([])
  })

  test("every exception is a token that doesn't parse, renamed to one that does", () => {
    for (const [name, { renamed }] of Object.entries(NAME_EXCEPTIONS)) {
      expect(names, name).toContain(name)
      expect(parseTokenName(name), name).toBeUndefined()
      expect(parseTokenName(renamed), renamed).toBeDefined()
      expect(names, renamed).not.toContain(renamed)
    }
  })
})

describe("naming problems", () => {
  test("flags a name with no ending, a state before the part and a global outside the grammar", () => {
    expect(
      [
        "--ui-card-spacing",
        "--ui-rich-text-heading-margin-start",
        "--ui-list-hover-item-bg-color",
        "--ui-panel-gap",
        "--ui-font-weight-bold",
      ].map(nameProblem),
    ).toEqual([
      "end in the property it sets, a value type, -accent, -strength or -lightness",
      "end in the property it sets, a value type, -accent, -strength or -lightness",
      expect.stringContaining("puts its state after its part"),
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
      "--ui-code-bg-alpha-dark",
      "--ui-ease-enter",
      "--ui-ease-move",
      "--ui-focus-ring-style",
      "--ui-icon-check",
      "--ui-palette-source",
      "--ui-shadow-color",
      "--ui-shadow-overlay",
      "--ui-surface-image",
    ].map(tokenType),
  ).toEqual([
    "color",
    "dimension",
    "number",
    "cubicBezier",
    undefined,
    "strokeStyle",
    undefined,
    "color",
    "color",
    "shadow",
    undefined,
  ])
})
