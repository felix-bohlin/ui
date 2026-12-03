import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { generate, stylesheets } from "../../scripts/build-tokens.mjs"
import { fallbackChain } from "../../packages/opui/bin/stylesheet.mjs"
import { specTokens } from "../../src/tokens/catalog"
import { switchQueries, tokenScopes } from "../../src/tokens/selectors"

const sheets = stylesheets()
const { outputs, problems } = generate({
  read: (file: string) => readFileSync(file, "utf8"),
  sheets,
})
const json = JSON.parse(outputs.get("packages/opui/tokens.json")!)
const builder = JSON.parse(outputs.get("src/utils/theme-builder-tokens.json")!)
const opui = (name: string) =>
  Object.values(json)
    .flatMap((group) => Object.values(group as object))
    .find((token) => token.$extensions.opui.cssVar === name)?.$extensions.opui

test("theme.css and the stylesheets follow the token spec", () => {
  expect(sheets).toContain("packages/opui/css/components/drawer.css")
  expect(sheets).toContain("packages/opui/css/compat/drawer.css")
  expect(sheets).toContain("packages/opui/core/normalize.css")
  expect(problems).toEqual([])
  for (const [file, code] of outputs) {
    expect(
      readFileSync(file, "utf8"),
      `${file} is stale: run pnpm build-tokens`,
    ).toBe(code)
  }
})

test("every token has a design token type, unless the format has none for it", () => {
  expect(
    Object.values(json)
      .flatMap((group) => Object.values(group as object))
      .filter(
        (token) =>
          !token.$type &&
          !["local", "renamed"].includes(token.$extensions.opui.kind),
      )
      .map((token) => token.$extensions.opui.cssVar)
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

test("lists every token that says in its own words what an unset theme gets, though its fallback has a chain", () => {
  expect(
    specTokens(readFileSync("packages/opui/core/palette.css", "utf8"))
      .filter((token) => token.unset !== undefined && token.chain.length > 0)
      .map((token) => token.name)
      .toSorted(),
  ).toEqual([
    "--ui-avatar-border-color",
    "--ui-button-accent-filled",
    "--ui-button-active-translate",
    "--ui-button-icon-padding-inline",
    "--ui-button-radius",
    "--ui-button-selected-bg-color",
    "--ui-card-actions-padding-block",
    "--ui-chip-icon-padding-inline",
    "--ui-chip-icon-size",
    "--ui-chip-padding-inline",
    "--ui-choice-card-selected-bg-color",
    "--ui-choice-checked-border-color",
    "--ui-choice-on-accent",
    "--ui-dialog-margin-block-start",
    "--ui-ease-move",
    "--ui-field-accent",
    "--ui-field-focus-border-color",
    "--ui-field-radius",
    "--ui-focus-border-width",
    "--ui-link-hover-text-color",
    "--ui-link-visited-text-color",
    "--ui-list-item-hover-bg-color",
    "--ui-menu-padding-inline",
    "--ui-message-radius",
    "--ui-radio-dot-bg-color",
    "--ui-rich-text-flow-gap",
    "--ui-rich-text-heading-margin-block-end",
    "--ui-rich-text-heading-margin-block-start",
    "--ui-select-check-size",
    "--ui-select-heading-bg-color",
    "--ui-select-selected-bg-color",
    "--ui-select-selected-text-color",
    "--ui-spinner-border-width",
    "--ui-surface-overlay",
    "--ui-switch-thumb-border-color",
    "--ui-switch-thumb-checked-bg-color",
    "--ui-switch-thumb-inset",
    "--ui-switch-track-bg-color",
    "--ui-table-row-hover-bg-color",
    "--ui-tabs-selected-bg-color",
    "--ui-tabs-selected-radius",
    "--ui-timeline-current-shadow",
    "--ui-toggle-button-hover-bg-color",
  ])
})

test("tokens.json marks the optional tokens that change the output by being set at all as presence", () => {
  const presence = specTokens(
    readFileSync("packages/opui/core/palette.css", "utf8"),
  )
    .filter((token) => token.presence)
    .map((token) => token.name)
  expect(presence.length).toBeGreaterThan(0)
  expect(
    Object.values(json)
      .flatMap((group) => Object.values(group as object))
      .filter((token) => token.$extensions.opui.presence)
      .map((token) => token.$extensions.opui.cssVar),
  ).toEqual(presence)
  expect(opui("--ui-accordion-padding")?.presence).toBe(true)
  expect(opui("--ui-card-padding")).not.toHaveProperty("presence")
})

test("tokens.json holds native values where the CSS allows and the CSS beside them", () => {
  expect(json.contrast["ui-control-accent-min-lightness-dark"]).toMatchObject({
    $type: "number",
    $value: 0.8,
  })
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
    $extensions: { opui: { kind: "optional", tier: "global" } },
  })
  expect(json.state["ui-selected"].$value).toBeUndefined()
})

test("tokens.json gives each token its kind, fallback chain, options and size steps", () => {
  expect(opui("--ui-radius")).toMatchObject({
    kind: "declared",
    sizes: {
      "x-small": "--ui-radius-x-small",
      small: "--ui-radius-small",
      large: "--ui-radius-large",
    },
  })
  expect(opui("--ui-control-size")).toMatchObject({ scaledBy: "--ui-density" })
  expect(opui("--ui-button-radius")).toMatchObject({
    fallback: ["--ui-control-radius", "--ui-radius"],
    kind: "optional",
  })
  expect(opui("--ui-card-padding")).toEqual({
    cssVar: "--ui-card-padding",
    fallback: ["--ui-space-4"],
    kind: "optional",
    scaledBy: "--ui-space-scale",
    tier: "component",
  })
  expect(opui("--ui-button-hover")).toMatchObject({
    fallback: ["shade"],
    kind: "switch",
    options: ["layer", "none", "shade", "shade-all"],
  })
  expect(opui("--ui-palette-source")).toMatchObject({
    example: "oklch(0.58 calc(0.21 * 0.5) 240)",
    kind: "opt-in",
  })
  expect(opui("--ui-selected")).not.toHaveProperty("fallback")
  expect(opui("--ui-anchor-position-area")).toMatchObject({ kind: "local" })
  expect(opui("--ui-color-1")).toMatchObject({ kind: "palette" })
})

test("tokens.json lists the scopes theme.css derives a token on again, the components that test each switch and the unit of a size", () => {
  expect(opui("--ui-primary")?.scopes).toEqual([
    ".ui-contrast-more",
    ".ui-scope",
  ])
  expect(opui("--ui-color-9")?.scopes).toEqual([".ui-scope"])
  expect(opui("--ui-density")).not.toHaveProperty("scopes")
  expect(opui("--ui-button-hover")?.queriedBy).toEqual([
    ".ui-button",
    ".ui-toggle-button",
  ])
  expect(opui("--ui-contrast")?.queriedBy).toContain(".ui-field")
  expect(opui("--ui-motion")).not.toHaveProperty("queriedBy")
  expect(opui("--ui-kbd-font-size")?.unit).toBe("em")
  expect(opui("--ui-chip-font-size")).not.toHaveProperty("unit")
})

test("samples the scope and switch readers must find and must skip", () => {
  expect([
    ...tokenScopes([
      `:where(html, .ui-scope, .ui-contrast-more) { --ui-a: 1; }
      :where(html) { --ui-b: 1; }
      @layer x { .ui-scope { & { --ui-c: 1; } } }
      :where(.ui-contrast-more) { --ui-d: 1; }
      .ui-scope .ui-button { --ui-e: 1; }
      :where(.ui-scope) { --_f: 1; }`,
    ]),
  ]).toEqual([
    ["--ui-a", [".ui-contrast-more", ".ui-scope"]],
    ["--ui-c", [".ui-scope"]],
  ])
  const switches = new Set(["--ui-x-edge", "--ui-x-hover"])
  expect([
    ...switchQueries(
      [
        `:where(.ui-x) {
          @container style(--ui-x-edge: shade) { &:hover { color: red; } }
        }
        @container style(--ui-x-hover: none) { .ui-y > .ui-label { color: red; } }
        @container style(--ui-x-hover: none) { .ui-z.ui-big { color: red; } }
        .ui-w { color: if(style(--ui-x-edge: shade): red; else: blue); }
        @container style(--ui-x-edge: shade) { .ui-w { color: red; } }
        @container style(--ui-motion: 0) { .ui-v { color: red; } }`,
      ],
      switches,
    ),
  ]).toEqual([
    ["--ui-x-edge", [".ui-x"]],
    ["--ui-x-hover", [".ui-big.ui-z", ".ui-label"]],
  ])
})

test("the Theme builder map holds the facts of every theme token, and no description", () => {
  const tokens = Object.entries(json)
    .flatMap(([group, entries]) =>
      Object.values(entries as object).map((token) => ({ group, token })),
    )
    .filter(
      ({ token }) =>
        !["local", "renamed"].includes(token.$extensions.opui.kind),
    )
  expect(Object.keys(builder)).toEqual(
    tokens.map(({ token }) => token.$extensions.opui.cssVar),
  )
  for (const { group, token } of tokens) {
    const { cssVar, fallback, kind, presence, promise } = token.$extensions.opui
    const { fallback: css, perComponent, ...facts } = builder[cssVar]
    expect(facts, cssVar).toEqual({
      group,
      kind,
      ...(presence && { presence }),
      ...(promise && { promise }),
      ...(token.$type && { type: token.$type }),
    })
    expect(css === undefined ? undefined : fallbackChain(css), cssVar).toEqual(
      kind === "optional" ? fallback : undefined,
    )
    expect(perComponent === true, cssVar).toBe(
      kind === "optional" && fallback === undefined,
    )
  }
  expect(JSON.stringify(builder)).not.toContain("$description")
})
