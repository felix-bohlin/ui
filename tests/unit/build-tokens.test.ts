import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import {
  componentPages,
  generate,
  stylesheets,
  tokenExports,
} from "../../scripts/build-tokens.mjs"
import { fallbackChain } from "../../packages/opui/bin/stylesheet.mjs"
import { tokenData } from "../../packages/opui/bin/token-file.mjs"
import { type CatalogToken, specTokens } from "../../src/tokens/catalog"
import { scaleProblems } from "../../src/tokens/checks/entries"
import { exportDescriptionProblems } from "../../src/tokens/checks/export"
import { contrastTokens } from "../../src/tokens/contrast"
import { switchQueries, tokenScopes } from "../../src/tokens/selectors"
import { scaledTokens } from "../../src/tokens/tokens-json"

const sheets = stylesheets()
const exports = tokenExports()
const components = await componentPages()
const { outputs, problems } = generate({
  components,
  exports,
  read: (file: string) => readFileSync(file, "utf8"),
  sheets,
})
const json = JSON.parse(outputs.get("packages/opui/tokens.json")!)
const builder = JSON.parse(outputs.get("src/utils/theme-builder-tokens.json")!)
const facts = (token: { $extensions: Record<string, any> }) =>
  token.$extensions["dev.opui"]
const entries = Object.entries(json)
  .filter(([key]) => !key.startsWith("$"))
  .map(([, token]: [string, any]) => ({ token }))
const opui = (name: string) =>
  entries.map(({ token }) => facts(token)).find((it) => it.cssVar === name)

test("theme.base.css and the stylesheets follow the token spec", () => {
  expect(sheets).toContain("packages/opui/css/components/drawer.css")
  expect(sheets).toContain("packages/opui/css/compat/drawer.css")
  expect(sheets).toContain("packages/opui/css/normalize.css")
  expect(exports).toContain("packages/opui/tokens/bootstrap.resolver.json")
  expect(exports).toContain("packages/opui/tokens/default.resolver.json")
  expect(components.length).toBeGreaterThan(50)
  expect(problems).toEqual([])
  for (const [file, code] of outputs) {
    expect(
      readFileSync(file, "utf8"),
      `${file} is stale: run pnpm build-tokens`,
    ).toBe(code)
  }
})

test("the theme check reads every token of tokens.json back with the facts it was written with", () => {
  const data = tokenData(json)
  const written = entries.map(({ token }) => facts(token))
  expect([...data.keys()].toSorted()).toEqual(
    written.map((it) => it.cssVar).toSorted(),
  )
  for (const it of written) expect(data.get(it.cssVar)).toMatchObject(it)
})

test("samples the export description check must flag and must keep", () => {
  const tokens = [
    { description: "Space between items.", name: "--ui-gap" },
    { description: "Corner of every control.", name: "--ui-radius" },
  ] as CatalogToken[]
  const resolver = (sources: Record<string, { $description?: string }>) => ({
    sets: {
      base: {
        $extensions: {
          "dev.opui": { format: 1, omitted: {}, version: "6.0.0" },
        },
        sources: [sources],
      },
    },
  })
  expect(
    exportDescriptionProblems(tokens, [
      {
        file: "kept.resolver.json",
        resolver: resolver({
          "ui-gap": { $description: "Space between items." },
          "ui-old-gap": { $description: "A deprecated name." },
          "ui-radius": { $description: "Corner of every control." },
        }),
      },
      {
        file: "stale.resolver.json",
        resolver: resolver({
          "ui-gap": { $description: "Space between the items." },
          "ui-radius": {},
        }),
      },
    ]),
  ).toEqual([
    "stale.resolver.json is stale: it describes --ui-gap and --ui-radius in other words than the token catalog. Run pnpm build-token-export, which exports the themes again with the catalog's descriptions",
  ])
})

test("every token has a design token type, unless the format has none for it", () => {
  expect(
    entries
      .map(({ token }) => token)
      .filter(
        (token) =>
          !token.$type && !facts(token).status && facts(token).kind !== "local",
      )
      .map((token) => facts(token).cssVar)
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
    "--ui-ease-shape",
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
    "--ui-icon-retry",
    "--ui-icon-show",
    "--ui-icon-sort",
    "--ui-icon-success",
    "--ui-icon-warning",
    "--ui-link-focus",
    "--ui-surface-image",
    "--ui-surface-image-raised",
    "--ui-table-caption-text-align",
    "--ui-toggle-button-checked",
  ])
})

test("lists every token that says in its own words what an unset theme gets, though its fallback has a chain", () => {
  expect(
    specTokens(readFileSync("packages/opui/css/theme.palette.css", "utf8"))
      .filter((token) => token.unset !== undefined && token.chain.length > 0)
      .map((token) => token.name)
      .toSorted(),
  ).toEqual([
    "--ui-avatar-border-color",
    "--ui-button-accent-filled",
    "--ui-button-icon-padding-inline",
    "--ui-button-radius",
    "--ui-button-selected-bg-color",
    "--ui-card-actions-padding-block",
    "--ui-chip-icon-padding-inline",
    "--ui-chip-icon-size",
    "--ui-chip-padding-inline",
    "--ui-choice-card-selected-bg-color",
    "--ui-choice-on-accent",
    "--ui-ease-move",
    "--ui-ease-shape",
    "--ui-field-accent",
    "--ui-field-focus-border-color",
    "--ui-field-radius",
    "--ui-link-hover-text-color",
    "--ui-list-item-hover-bg-color",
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
    readFileSync("packages/opui/css/theme.palette.css", "utf8"),
  )
    .filter((token) => token.presence)
    .map((token) => token.name)
  expect(presence.length).toBeGreaterThan(0)
  expect(
    entries
      .map(({ token }) => facts(token))
      .filter((it) => it.presence)
      .map((it) => it.cssVar),
  ).toEqual(presence)
  expect(opui("--ui-accordion-padding")?.presence).toBe(true)
  expect(opui("--ui-card-padding")).not.toHaveProperty("presence")
})

test("tokens.json holds native values where the CSS allows and the CSS beside them", () => {
  expect(json["ui-control-accent-min-lightness-dark"]).toMatchObject({
    $type: "number",
    $value: 0.8,
  })
  expect(facts(json["ui-control-accent-min-lightness-dark"])).toMatchObject({
    css: "0.8",
    modes: { "more-contrast": "0.9" },
  })
  expect(json["ui-border-width"]).toMatchObject({
    $type: "dimension",
    $value: { unit: "px", value: 1 },
  })
  expect(json["ui-field-font-size"]).toMatchObject({
    $type: "dimension",
    $value: "{ui-font-size-control}",
  })
  expect(json["ui-text-strength-light"]).toMatchObject({
    $type: "number",
    $value: 0.87,
  })
  expect(facts(json["ui-text-strength-light"]).css).toBe("87%")
  expect(json["ui-selected"]).toMatchObject({
    $extensions: {
      "dev.opui": { kind: "optional", perComponent: true, tier: "global" },
    },
  })
  expect(json["ui-selected"].$value).toBeUndefined()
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
    section: "card",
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
  expect(opui("--ui-anchor-position-area")).toEqual({
    cssVar: "--ui-anchor-position-area",
    example: "self-start self-end",
    kind: "local",
    section: "local-tokens",
  })
  expect(opui("--ui-color-1")).toMatchObject({ kind: "palette" })
})

test("tokens.json lists the scopes theme.base.css derives a token on again, the components that test each switch and the unit of a size", () => {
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

test("tokens.json gives a length token the primitive its default reads as scaledBy, and none to one whose default reads neither", () => {
  expect(opui("--ui-card-padding")?.scaledBy).toBe("--ui-space-scale")
  expect(opui("--ui-button-size")?.scaledBy).toBe("--ui-density")
  expect(opui("--ui-badge-size")?.scaledBy).toBe("--ui-density")
  expect(opui("--ui-switch-thumb-inset")?.scaledBy).toBe("--ui-space-scale")
  expect(opui("--ui-button-padding-inline")).not.toHaveProperty("scaledBy")
  expect(opui("--ui-tabs-size")).not.toHaveProperty("scaledBy")
  expect(opui("--ui-range-thumb-size")).not.toHaveProperty("scaledBy")
  expect(opui("--ui-safe-area-inset-block-start")).not.toHaveProperty(
    "scaledBy",
  )
  expect(opui("--ui-drawer-inline-size")).not.toHaveProperty("scaledBy")
  expect(opui("--ui-radius")).not.toHaveProperty("scaledBy")
  expect(
    specTokens()
      .filter(({ unscaled }) => unscaled !== undefined)
      .map(({ name }) => name)
      .toSorted(),
  ).toEqual([
    "--ui-accordion-icon-size",
    "--ui-callout-icon-size",
    "--ui-carousel-button-icon-size",
    "--ui-chip-icon-size",
    "--ui-control-group-gap",
    "--ui-drawer-block-size",
    "--ui-drawer-inline-size",
    "--ui-focus-ring-inset",
    "--ui-safe-area-inset-block-end",
    "--ui-safe-area-inset-block-start",
    "--ui-safe-area-inset-inline-end",
    "--ui-safe-area-inset-inline-start",
    "--ui-select-check-size",
    "--ui-tabs-indicator-size",
    "--ui-toggle-group-gap",
  ])
})

test("samples the scale check must flag and must keep", () => {
  const token = (
    name: string,
    value: string,
    unscaled?: string,
  ): CatalogToken => ({
    chain: [],
    description: "",
    kind: "optional",
    name,
    section: "card",
    tier: "component",
    value,
    ...(unscaled !== undefined && { unscaled }),
  })
  const problemsOf = (tokens: CatalogToken[]) =>
    scaleProblems(tokens).map((problem) => problem.split(" ")[1])
  expect(
    [
      [token("--ui-card-gap", "12px")],
      [token("--ui-tabs-size", "calc(48px + 1ex)")],
      [token("--ui-card-radius", "4px", "a reason")],
      [
        token(
          "--ui-card-padding",
          "calc(1rem * var(--ui-space-scale))",
          "a reason",
        ),
      ],
      [
        token("--ui-space-4", "calc(1rem * var(--ui-space-scale))"),
        token("--ui-card-gap", "var(--ui-space-4)"),
        token("--ui-card-padding", "var(--ui-card-gap)", "a reason"),
      ],
      [
        token("--ui-space-5", "calc(1.25rem * var(--ui-space-scale))"),
        token("--ui-badge-size", "var(--ui-space-5)"),
      ],
      [token("--ui-card-gap", "calc(1rem * var(--ui-density))")],
    ].flatMap(problemsOf),
  ).toEqual([
    "--ui-card-gap",
    "--ui-tabs-size",
    "--ui-card-radius",
    "--ui-card-padding",
    "--ui-card-padding",
    "--ui-badge-size",
    "--ui-card-gap",
  ])
  expect(scaleProblems([token("--ui-card-gap", "12px")])).toEqual([
    expect.stringContaining(
      "names a space, so a theme expects it to follow --ui-space-scale, but its default 12px is an absolute length that doesn't",
    ),
  ])
  expect(
    scaleProblems([
      token("--ui-space-5", "calc(1.25rem * var(--ui-space-scale))"),
      token("--ui-badge-size", "var(--ui-space-5)"),
    ]),
  ).toEqual([
    expect.stringContaining(
      "names the size of a part, so a theme expects it to follow --ui-density, but its default var(--ui-space-5) follows --ui-space-scale",
    ),
  ])
  expect(
    [
      [token("--ui-badge-size", "calc(1.25rem * var(--ui-density))")],
      [token("--ui-card-gap", "var(--ui-space-4)")],
      [token("--ui-tabs-size", "auto")],
      [token("--ui-card-header-gap", "0px")],
      [token("--ui-button-padding-inline", "1.5ex")],
      [token("--ui-drawer-inline-size", "375px", "a reason")],
      [token("--ui-card-radius", "4px")],
      [{ ...token("--ui-card-gap", "12px"), kind: "local" as const }],
    ].flatMap(problemsOf),
  ).toEqual([])
  expect([
    ...scaledTokens([
      token("--ui-space-4", "calc(1rem * var(--ui-space-scale))"),
      token("--ui-card-padding", "var(--ui-space-4)"),
      token("--ui-badge-size", "var(--ui-card-padding)"),
      token("--ui-tabs-size", "auto"),
      token("--ui-card-gap", "1.5ex"),
      token("--ui-card-header-gap", "12px"),
      token("--ui-drawer-inline-size", "auto", "a reason"),
      token("--ui-card-radius", "var(--ui-space-4)"),
    ]),
  ]).toEqual([
    ["--ui-space-4", "--ui-space-scale"],
    ["--ui-card-padding", "--ui-space-scale"],
    ["--ui-badge-size", "--ui-space-scale"],
  ])
})

test("tokens.json marks the tokens whose value more contrast changes, colors or not", () => {
  expect(opui("--ui-text")?.followsContrast).toBe(true)
  expect(opui("--ui-backdrop-bg-color")?.followsContrast).toBe(true)
  expect(opui("--ui-timeline-current-shadow")?.followsContrast).toBe(true)
  expect(opui("--ui-warning-fill")?.followsContrast).toBe(true)
  expect(opui("--ui-on-warning")?.followsContrast).toBe(true)
  expect(opui("--ui-warning")).not.toHaveProperty("followsContrast")
  expect(opui("--ui-tabs-border-color")).not.toHaveProperty("followsContrast")
  expect(opui("--ui-radius")).not.toHaveProperty("followsContrast")
  expect(
    entries
      .map(({ token }) => token)
      .filter(
        (token) => facts(token).followsContrast && token.$type !== "color",
      )
      .map((token) => facts(token).cssVar)
      .toSorted(),
  ).toEqual([
    "--ui-border-strength-dark",
    "--ui-border-strength-light",
    "--ui-code-bg-strength-dark",
    "--ui-code-bg-strength-light",
    "--ui-contrast",
    "--ui-control-accent-min-lightness-dark",
    "--ui-field-border-strength",
    "--ui-focus-ring-inset",
    "--ui-focus-ring-width",
    "--ui-state-active-alpha-dark",
    "--ui-state-selected-alpha-accent",
    "--ui-text-disabled-strength",
    "--ui-text-strength-dark",
    "--ui-text-strength-light",
    "--ui-timeline-current-shadow",
  ])
})

test("samples the contrast reader must find and must skip", () => {
  const token = (
    name: string,
    kind: CatalogToken["kind"],
    fallback?: string,
    perComponent?: true,
  ): CatalogToken => ({
    chain: [],
    description: "",
    kind,
    name,
    section: "panel",
    tier: "component",
    value: "",
    ...(fallback !== undefined && { fallback }),
    ...(perComponent && { perComponent }),
  })
  const theme = `:where(html, .ui-scope, .ui-contrast-more) {
    --ui-a: 1;
    --ui-b: var(--ui-a);
    --ui-c: oklch(0.5 0 0);
    --ui-d: var(--ui-c);
    --ui-text: var(--ui-a);
  }
  @media (prefers-contrast: more) {
    :where(html:not(.ui-contrast-normal)) { --ui-a: 2; }
  }
  :where(.ui-contrast-more) { --ui-a: 2; }
  :where(.ui-critical) { --ui-c: var(--ui-a); }
  @media print { :where(html) { --ui-d: var(--ui-a); } }`
  const panel = `:where(.ui-panel) {
    --_border: var(--ui-b);
    color: var(--ui-c);
    background: var(--ui-f, var(--ui-a));
    border-color: var(--ui-i, var(--ui-a));
    outline-color: var(--ui-j);

    @container style(--ui-g) { --_border: var(--ui-g); }
    @container style(--ui-h) { color: var(--ui-h); }
  }
  :where(.ui-panel.ui-dense) { color: var(--ui-b); }
  :where(.ui-note) {
    color: var(--ui-b);

    @container style(--ui-k) { color: var(--ui-k); }
  }
  :where(.ui-code) {
    @container style(--ui-m) { color: var(--ui-m); }
  }
  :where(.ui-summary) { --_text: var(--ui-n, currentColor); }
  :where(.ui-row) {
    --_hover: var(--ui-o);

    &:hover { color: var(--_hover); }
  }
  :where(.ui-callout) { --_tone: var(--ui-text); }
  :where(.ui-chip) { --_tone: var(--ui-c); }
  :where(.ui-toaster) {
    & > .ui-callout { @container style(--ui-p) { --_tone: var(--ui-p); } }
    & > .ui-chip { @container style(--ui-q) { --_tone: var(--ui-q); } }
  }`
  expect([
    ...contrastTokens({
      sheets: [{ css: panel, file: "packages/opui/css/components/panel.css" }],
      themes: [theme],
      tokens: [
        token("--ui-a", "declared"),
        token("--ui-b", "declared"),
        token("--ui-c", "declared"),
        token("--ui-d", "declared"),
        token("--ui-e", "optional", "var(--ui-b)"),
        token("--ui-f", "optional"),
        token("--ui-g", "optional", undefined, true),
        token("--ui-h", "opt-in"),
        token("--ui-i", "optional", "transparent"),
        token("--ui-j", "optional"),
        token("--ui-k", "opt-in"),
        token("--ui-m", "opt-in"),
        token("--ui-n", "optional", "currentColor"),
        token("--ui-o", "opt-in"),
        token("--ui-p", "opt-in"),
        token("--ui-q", "opt-in"),
        token("--ui-text", "declared"),
      ],
    }),
  ]).toEqual([
    "--ui-a",
    "--ui-b",
    "--ui-e",
    "--ui-f",
    "--ui-g",
    "--ui-k",
    "--ui-m",
    "--ui-n",
    "--ui-o",
    "--ui-p",
    "--ui-text",
  ])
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
  const tokens = entries.filter(
    ({ token }) => !facts(token).status && facts(token).kind !== "local",
  )
  expect(Object.keys(builder)).toEqual(
    tokens.map(({ token }) => facts(token).cssVar),
  )
  for (const { token } of tokens) {
    const { cssVar, fallback, kind, presence, promise } = facts(token)
    const { fallback: css, perComponent, ...rest } = builder[cssVar]
    expect(rest, cssVar).toEqual({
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
    expect(facts(token).perComponent === true, cssVar).toBe(
      perComponent === true,
    )
  }
  expect(JSON.stringify(builder)).not.toContain("$description")
})
