import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { checkTheme } from "../../packages/opui/bin/check-theme.mjs"
import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"
import {
  DOCS_URL,
  THEME_RULES,
  contrastRevert,
  deprecatedToken,
  emUnit,
  everyScope,
  exceptionProblems,
  renamedToken,
  restatedFallback,
  scaledSize,
  switchAncestor,
  switchValue,
  tokenData,
  unknownToken,
} from "../../packages/opui/bin/theme-rules.mjs"
import { generate, stylesheets } from "../../scripts/build-tokens.mjs"
import { exportCss } from "../../src/utils/theme"
import { CONTROLS, scaledValue } from "../../src/utils/theme-builder-controls"

const tokens = JSON.parse(
  generate({
    read: (file: string) => readFileSync(file, "utf8"),
    sheets: stylesheets(),
  }).outputs.get("packages/opui/tokens.json")!,
)
const data = tokenData(tokens)

const theme = (declarations: string) =>
  `@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n${declarations}\n  }\n}`

const flagged = (rule: (typeof THEME_RULES)[number], css: string) =>
  rule(scanStylesheet(css), data).map(({ line, token }) => `${line} ${token}`)

const messages = (css: string) =>
  checkTheme(css, { tokens }).problems.map(({ message }) => message)

const ruleMessages = (rule: (typeof THEME_RULES)[number], css: string) =>
  rule(scanStylesheet(css), data).map(({ message }) => message)

const BUILDER_EXCEPTIONS = {
  "contrast-revert": {
    "--ui-border-color-raised":
      "the Raised edges control's None takes the edge off raised surfaces in every mode",
    "--ui-button-on-accent":
      "the Gray option of Default controls writes white, 5.3:1 on --ui-neutral and 8.5:1 under more contrast, and black, 11.3:1 on --ui-neutral-text in dark mode and 15.6:1 under more contrast",
    "--ui-choice-ripple-bg-color":
      "the Hover circle control's Hide turns the circle off in every mode",
    "--ui-code-bg-color":
      "the Inline code background control's None is lighter than the 6% theme.css lowers the background to under more contrast",
    "--ui-critical":
      "the Error color control writes the brand's color; components draw text and fills from --ui-critical-text and --ui-critical-fill, which theme.css still clamps from it under more contrast",
    "--ui-info":
      "the Info color control writes the brand's color; components draw text and fills from --ui-info-text and --ui-info-fill, which theme.css still clamps from it under more contrast",
    "--ui-neutral":
      "the Neutral color control writes the brand's color; components draw text and fills from --ui-neutral-text and --ui-neutral-fill, which theme.css still clamps from it under more contrast",
    "--ui-state-active-alpha-dark":
      "the Feedback strength control's Minimal and Subtle write 10%, below the 20% theme.css lowers the pressed tint to under more contrast",
    "--ui-success":
      "the Success color control writes the brand's color; components draw text and fills from --ui-success-text and --ui-success-fill, which theme.css still clamps from it under more contrast",
    "--ui-text":
      "the Theme builder hands back only the border, helper text, focus and subtle text colors under more contrast (HANDBACK in src/utils/theme.ts), and holds the text colors it writes to their promise in normal mode",
    "--ui-text-strong":
      "the Theme builder hands back only the border, helper text, focus and subtle text colors under more contrast (HANDBACK in src/utils/theme.ts), and holds the text colors it writes to their promise in normal mode",
  },
  "restated-fallback": {
    "--ui-button-hover":
      "the Hover effect control writes the default too, so it replaces a preset's effect",
    "--ui-button-radius":
      "the Button shape control writes --ui-radius, so it replaces a preset's --ui-control-radius",
  },
}

describe("theme check", () => {
  test("every value a Theme builder control writes passes in the builder's export", () => {
    const written = CONTROLS.flatMap((control) => {
      if (control.kind === "choice") {
        return control.options.map(({ label, tokens: set }) => ({
          label: `${control.label}: ${label}`,
          set,
        }))
      }
      if (control.kind === "range") {
        return [control.min, control.max].map((value) => ({
          label: `${control.label}: ${value}`,
          set: {
            [control.token]: scaledValue(control, `${value}${control.unit}`),
          },
        }))
      }
      if (control.kind === "color") {
        return [
          {
            label: control.label,
            set: Object.fromEntries(
              [control.token, ...(control.follow ?? [])].map((name) => [
                name,
                "oklch(0.5 0.1 250)",
              ]),
            ),
          },
        ]
      }
      return []
    })
    expect(written.length).toBeGreaterThan(100)
    const results = written.map(({ label, set }) => ({
      label,
      ...checkTheme(exportCss({ preset: null, tokens: set }), {
        exceptions: BUILDER_EXCEPTIONS,
        tokens,
      }),
    }))
    expect(
      results.flatMap(({ label, problems }) =>
        problems.map(({ message, rule }) => `${label}: ${rule}: ${message}`),
      ),
    ).toEqual([])
    const used = new Set(
      results.flatMap(({ excepted }) =>
        excepted.map(({ rule, token }) => `${rule} ${token}`),
      ),
    )
    expect(
      Object.entries(BUILDER_EXCEPTIONS)
        .flatMap(([rule, set]) =>
          Object.keys(set).map((token) => `${rule} ${token}`),
        )
        .filter((key) => !used.has(key)),
    ).toEqual([])
  })

  test("the command reads the package's tokens.json, and flags what the build's does", () => {
    const css = theme(
      [
        "    --ui-buton-hover: shade-all;",
        "    --ui-button-edge: shaed;",
        "    --ui-kbd-font-size: 12px;",
        "    --ui-text: oklch(0.3 0 0);",
      ].join("\n"),
    )
    expect(checkTheme(css).problems).toEqual(
      checkTheme(css, { tokens }).problems,
    )
    expect(checkTheme(css).problems).toHaveLength(4)
  })

  test("reads the facts each rule needs from tokens.json", () => {
    expect(data.get("--ui-button-hover")).toMatchObject({
      kind: "switch",
      options: ["layer", "none", "shade", "shade-all"],
      queriedBy: [".ui-button", ".ui-toggle-button"],
    })
    expect(data.get("--ui-primary")?.scopes).toEqual([
      ".ui-contrast-more",
      ".ui-scope",
    ])
    expect(data.get("--ui-color-9")?.scopes).toEqual([".ui-scope"])
    expect(data.get("--ui-density")?.scopes).toBeUndefined()
    expect(data.get("--ui-text")?.promise).toEqual({
      against: ["--ui-surface"],
      ratio: 4.5,
    })
    expect(data.get("--ui-button-on-accent")?.fallback).toEqual([
      "--ui-control-on-accent",
      "--ui-palette-on-strong",
    ])
    expect(data.get("--ui-space-4")).toMatchObject({
      scaledBy: "--ui-space-scale",
      value: "calc(1rem * var(--ui-space-scale))",
    })
    expect(data.get("--ui-kbd-font-size")?.unit).toBe("em")
    expect(data.get("--ui-font-size-caption")?.value).toBe(
      "var(--ui-font-size-100)",
    )
    expect(data.get("--ui-drawer-radius")).toMatchObject({
      kind: "renamed",
      renamedTo: "--ui-drawer-block-radius",
      status: "renamed",
    })
  })

  test('samples tokenData must read: the facts under $extensions["dev.opui"], the type, and the CSS, an alias as a var()', () => {
    const sample = tokenData({
      $extensions: { "dev.opui": { format: 1, version: "6.0.0" } },
      x: {
        "ui-x-gap": {
          $extensions: {
            "dev.opui": { cssVar: "--ui-x-gap", kind: "optional" },
          },
        },
        "ui-x-hover": {
          $extensions: {
            "dev.opui": {
              css: "shade",
              cssVar: "--ui-x-hover",
              kind: "switch",
              options: ["shade", "none"],
            },
          },
        },
        "ui-x-inset": {
          $extensions: {
            "dev.opui": { cssVar: "--ui-x-inset", kind: "optional" },
          },
          $value: "{x.ui-x-gap}",
        },
        "ui-x-margin": {
          $extensions: {
            "dev.opui": { cssVar: "--ui-x-margin", kind: "optional" },
          },
          $value: "{z.ui-z-gap}",
        },
        "ui-x-size": {
          $extensions: {
            "dev.opui": {
              css: "2rem",
              cssVar: "--ui-x-size",
              followsContrast: true,
              kind: "declared",
            },
          },
          $type: "dimension",
          $value: { unit: "px", value: 32 },
        },
        "ui-x-space": {
          $deprecated: "Renamed to --ui-x-gap",
          $extensions: {
            "dev.opui": {
              cssVar: "--ui-x-space",
              renamedTo: "--ui-x-gap",
              status: "renamed",
            },
          },
        },
        "ui-x-step": {
          $extensions: {
            "dev.opui": { cssVar: "--ui-x-step", kind: "declared" },
          },
          $type: "number",
          $value: 2,
        },
        "ui-x-stride": {
          $deprecated:
            "Renamed to --ui-x-size. The old name works until 7.0.0.",
          $extensions: {
            "dev.opui": {
              cssVar: "--ui-x-stride",
              removeIn: "7.0.0",
              renamedTo: "--ui-x-size",
              since: "6.1.0",
              status: "deprecated",
            },
          },
          $type: "dimension",
          $value: "{x.ui-x-size}",
        },
        "ui-x-width": {
          $extensions: {
            "dev.opui": {
              css: "var(--ui-x-size)",
              cssVar: "--ui-x-width",
              kind: "declared",
            },
          },
          $value: "{x.ui-x-size}",
        },
      },
      y: null,
    })
    expect([...sample]).toEqual([
      ["--ui-x-gap", { cssVar: "--ui-x-gap", kind: "optional" }],
      [
        "--ui-x-hover",
        {
          css: "shade",
          cssVar: "--ui-x-hover",
          kind: "switch",
          options: ["shade", "none"],
          value: "shade",
        },
      ],
      [
        "--ui-x-inset",
        { cssVar: "--ui-x-inset", kind: "optional", value: "var(--ui-x-gap)" },
      ],
      ["--ui-x-margin", { cssVar: "--ui-x-margin", kind: "optional" }],
      [
        "--ui-x-size",
        {
          css: "2rem",
          cssVar: "--ui-x-size",
          followsContrast: true,
          kind: "declared",
          type: "dimension",
          value: "2rem",
        },
      ],
      [
        "--ui-x-space",
        {
          cssVar: "--ui-x-space",
          kind: "renamed",
          renamedTo: "--ui-x-gap",
          status: "renamed",
        },
      ],
      [
        "--ui-x-step",
        { cssVar: "--ui-x-step", kind: "declared", type: "number" },
      ],
      [
        "--ui-x-stride",
        {
          cssVar: "--ui-x-stride",
          kind: "renamed",
          removeIn: "7.0.0",
          renamedTo: "--ui-x-size",
          since: "6.1.0",
          status: "deprecated",
          type: "dimension",
          value: "var(--ui-x-size)",
        },
      ],
      [
        "--ui-x-width",
        {
          css: "var(--ui-x-size)",
          cssVar: "--ui-x-width",
          kind: "declared",
          value: "var(--ui-x-size)",
        },
      ],
    ])
    expect(tokenData(null).size).toBe(0)
  })

  test("every rule has an id, a severity and a section on the customizing guide its problems link to", () => {
    const guide = readFileSync("src/docs/guide/customizing.astro", "utf8")
    expect(DOCS_URL).toBe("https://opui.dev/html/guide/customizing/#check-")
    const ids = THEME_RULES.map(({ id }) => id)
    expect(ids).toEqual([...new Set(ids)].toSorted())
    for (const { id, severity } of THEME_RULES) {
      expect(guide, id).toContain(`id="check-${id}"`)
      expect(["error", "warning"]).toContain(severity)
    }
    expect(
      checkTheme(theme("    --ui-buton-hover: none;"), { tokens }).problems,
    ).toEqual([
      expect.objectContaining({
        line: 3,
        rule: "unknown-token",
        severity: "error",
        token: "--ui-buton-hover",
        url: `${DOCS_URL}unknown-token`,
      }),
    ])
  })

  test("orders the problems by line, then by rule", () => {
    expect(
      checkTheme(
        `:root {\n  --ui-kbd-font-size: 12px;\n  --ui-text: oklch(0.3 0 0);\n}`,
        { tokens },
      ).problems.map(({ line, rule }) => `${line} ${rule}`),
    ).toEqual(["2 em-unit", "3 contrast-revert", "3 every-scope"])
  })

  test("leaves out a problem its exceptions list, and returns it with the reason", () => {
    const css = theme("    --ui-text: oklch(0.3 0 0);")
    const exceptions = {
      "contrast-revert": { "--ui-text": "7.1:1 on the theme's white surface" },
    }
    expect(checkTheme(css, { exceptions, tokens })).toMatchObject({
      excepted: [
        {
          reason: "7.1:1 on the theme's white surface",
          rule: "contrast-revert",
          token: "--ui-text",
        },
      ],
      problems: [],
    })
    expect(contrastRevert(scanStylesheet(css), data, { exceptions })).toEqual(
      [],
    )
    expect(
      checkTheme(css, {
        exceptions: { "every-scope": { "--ui-text": "no such problem" } },
        tokens,
      }).problems,
    ).toHaveLength(1)
  })

  test("refuses exceptions it can't read, naming each mistake", () => {
    expect(exceptionProblems({})).toEqual([])
    expect(exceptionProblems([])).toEqual([
      expect.stringContaining("Exceptions are an object of rule ids"),
    ])
    expect(
      exceptionProblems({
        "contrast-revert": { "--ui-text": " ", "ui-text": "a reason" },
        "contrast-revrt": {},
        "em-unit": "a reason",
      }),
    ).toEqual([
      "contrast-revert: --ui-text needs the reason it is excepted",
      "contrast-revert: ui-text is no custom property",
      expect.stringMatching(
        /^contrast-revrt is no rule of the theme check\. The rules are contrast-revert, /,
      ),
      "em-unit takes an object of tokens and the reason each one is excepted",
    ])
    expect(() =>
      checkTheme("", { exceptions: { "contrast-revrt": {} } } as never),
    ).toThrow(TypeError)
  })
})

describe("theme rules", () => {
  test("samples the unknown-token rule must flag and must keep", () => {
    expect(messages(theme("    --ui-buton-hover: shade-all;"))).toEqual([
      expect.stringContaining("Did you mean --ui-button-hover?"),
    ])
    expect(
      flagged(unknownToken, theme("    --ui-color-17: oklch(0.5 0.1 250);")),
    ).toEqual(["3 --ui-color-17"])
    expect(
      messages(theme("    --ui-brand-accent: oklch(0.5 0.1 250);")),
    ).toEqual([expect.stringContaining("like --brand-")])
    expect(
      flagged(
        unknownToken,
        theme(
          [
            "    --brand-accent: oklch(0.5 0.1 250);",
            "    --ui-color-16: oklch(0.2 0.05 250);",
            "    --ui-drawer-radius: 0px;",
            '    --ui-icon-close: url("data:image/svg+xml,%3Csvg;%7B%7D%3C/svg%3E");',
            "    --ui-motion: 0.5;",
          ].join("\n"),
        ) +
          "\n@container style(--ui-buton-hover: x) {\n  .ui-button { --brand-accent: none; }\n}",
      ),
    ).toEqual([])
  })

  test("samples the deprecated-token rule must flag and must keep", () => {
    const deprecated = JSON.parse(
      generate({
        deprecated: {
          "--ui-drawer-corner-radius": {
            removeIn: "7.0.0",
            since: "6.1.0",
            to: "--ui-drawer-block-radius",
          },
        },
        read: (file: string) => readFileSync(file, "utf8"),
        sheets: stylesheets(),
      }).outputs.get("packages/opui/tokens.json")!,
    )
    const found = (css: string) =>
      checkTheme(css, { tokens: deprecated }).problems.map(
        ({ message, rule, severity }) => ({ message, rule, severity }),
      )
    expect(found(theme("    --ui-drawer-corner-radius: 0px;"))).toEqual([
      {
        message:
          "--ui-drawer-corner-radius is renamed to --ui-drawer-block-radius since 6.1.0. The old name still works, but 7.0.0 removes it: set --ui-drawer-block-radius instead",
        rule: "deprecated-token",
        severity: "warning",
      },
    ])
    expect(found(theme("    --ui-drawer-block-radius: 1rem;"))).toEqual([])
    expect(found(theme("    --ui-drawer-corner-radiu: 0px;"))).toEqual([
      expect.objectContaining({
        message: expect.not.stringContaining("--ui-drawer-corner-radius"),
        rule: "unknown-token",
      }),
    ])
    expect(
      flagged(deprecatedToken, theme("    --ui-drawer-radius: 0px;")),
    ).toEqual([])
  })

  test("samples the renamed-token rule must flag and must keep", () => {
    expect(messages(theme("    --ui-drawer-radius: 0px;"))).toEqual([
      "--ui-drawer-radius is renamed to --ui-drawer-block-radius: set that instead, since no stylesheet reads --ui-drawer-radius any more",
    ])
    expect(
      flagged(renamedToken, theme("    --ui-drawer-block-radius: 0px;")),
    ).toEqual([])
  })

  test("samples the switch-value rule must flag and must keep", () => {
    expect(messages(theme("    --ui-button-edge: shaed;"))).toEqual([
      expect.stringContaining("--ui-button-edge: shaed matches no style query"),
    ])
    expect(messages(theme("    --ui-button-hover: Layer !important;"))).toEqual(
      [expect.stringContaining("It takes layer, none, shade or shade-all")],
    )
    expect(
      flagged(
        switchValue,
        theme(
          [
            "    --ui-button-edge: revert-layer;",
            "    --ui-button-edge: shade !important;",
            "    --ui-button-hover: var(--brand-hover);",
            "    --ui-choice-checked: initial;",
          ].join("\n"),
        ),
      ),
    ).toEqual([])
  })

  test("samples the switch-ancestor rule must flag and must keep", () => {
    expect(
      [
        ".toolbar .ui-button { --ui-button-edge: shade; }",
        ".toolbar { & .ui-button:hover { --ui-button-hover: none; } }",
        ".ui-button { .toolbar & { --ui-button-hover: none; } }",
        "@layer theme.custom { :where(html, .ui-toggle-button) { --ui-button-hover: none; } }",
        "@scope (.card) { .ui-button { --ui-button-focus: ring; } }",
        "@media (prefers-contrast: more) { .ui-field { --ui-contrast: more; } }",
      ].flatMap((css) => flagged(switchAncestor, css)),
    ).toEqual([
      "1 --ui-button-edge",
      "1 --ui-button-hover",
      "1 --ui-button-hover",
      "1 --ui-button-hover",
      "1 --ui-button-focus",
      "1 --ui-contrast",
    ])
    expect(
      messages(".toolbar .ui-button { --ui-button-edge: shade; }"),
    ).toEqual([
      expect.stringContaining(
        "--ui-button-edge is set on .toolbar .ui-button, a .ui-button element itself",
      ),
    ])
    expect(
      [
        ".toolbar { --ui-button-edge: shade; }",
        ":where(html) { --ui-button-hover: none; }",
        ".ui-button > * { --ui-button-hover: none; }",
        ".ui-button::before { --ui-button-hover: none; }",
        ".ui-button-group { --ui-button-hover: none; }",
        ".ui-chip { --ui-button-hover: none; }",
        ".ui-button { --ui-button-hover-bg-color: none; }",
        "@container style(--ui-button-hover: none) { .toolbar { --ui-button-edge: none; } }",
      ].flatMap((css) => flagged(switchAncestor, css)),
    ).toEqual([])
  })

  test("samples the every-scope rule must flag and must keep", () => {
    expect(
      [
        ":root { --ui-primary: oklch(0.5 0.2 250); }",
        "@layer theme.custom { :where(html) { --ui-text: oklch(0.2 0 0); } }",
        ":root { --ui-color-9: oklch(0.5 0.2 250); }",
        ":where(html, .ui-scope) { --ui-primary: oklch(0.5 0.2 250); }",
        ":where(html, .ui-scope, .ui-contrast-more) { --ui-primary: oklch(0.5 0.2 250); }\n@media (prefers-color-scheme: dark) { :root { --ui-primary: oklch(0.7 0.2 250); } }",
      ].flatMap((css) => flagged(everyScope, css)),
    ).toEqual([
      "1 --ui-primary",
      "1 --ui-text",
      "1 --ui-color-9",
      "1 --ui-primary",
      "2 --ui-primary",
    ])
    expect(
      ruleMessages(everyScope, ":root { --ui-primary: oklch(0.5 0.2 250); }"),
    ).toEqual([
      expect.stringContaining(
        "Set it on :where(html, .ui-contrast-more, .ui-scope)",
      ),
    ])
    expect(
      [
        ":where(html, .ui-scope, .ui-contrast-more) { --ui-primary: oklch(0.5 0.2 250); }",
        ":root { --ui-primary: red; } .ui-scope, .ui-contrast-more { --ui-primary: red; }",
        "html { &, & .ui-scope, & .ui-contrast-more { --ui-primary: red; } }",
        ":where(html, .ui-scope) { --ui-color-9: red; }",
        ":root { --ui-palette-hue: 250; --ui-density: 0.9; }",
        ".my-card { --ui-primary: red; }",
        ":root { --ui-primary: revert-layer; }",
        "@media (prefers-contrast: more) { :root { --ui-text: oklch(0 0 0); } }",
      ].flatMap((css) => flagged(everyScope, css)),
    ).toEqual([])
  })

  test("samples the contrast-revert rule must flag and must keep", () => {
    const kept = (main: string, revert = "") =>
      `${theme(main)}\n@media (prefers-contrast: more) {\n  :where(html:not(.ui-contrast-normal), html:not(.ui-contrast-normal) .ui-scope) {\n${revert}\n  }\n}\n:where(.ui-contrast-more, .ui-contrast-more .ui-scope) {\n${revert}\n}`
    expect(
      [
        theme("    --ui-text: oklch(0.3 0 0);"),
        theme("    --ui-text: light-dark(oklch(0.2 0 0), oklch(0.95 0 0));"),
        theme("    --ui-text: oklch(from var(--ui-primary) 0.3 c h);"),
        `${theme("    --ui-text: oklch(0.3 0 0);")}\n@media (prefers-contrast: more) { :where(html, .ui-scope) { --ui-text: revert-layer; } }`,
        `${theme("    --ui-text: oklch(0.3 0 0);")}\n@media (prefers-contrast: more) { .ui-contrast-more { --ui-text: revert-layer; } }`,
        theme("    --ui-button-on-accent: oklch(1 0 0);"),
        theme("    --ui-focus-ring-color: oklch(0.4 0.1 250);"),
        `@media (prefers-color-scheme: dark) { :where(html, .ui-scope, .ui-contrast-more) { --ui-on-inverse: oklch(0 0 0); } }`,
        theme("    --ui-link-hover-text-color: oklch(0.333 0.078 249);"),
        theme("    --ui-focus-ring-width: 1px;"),
        theme("    --ui-border-strength-light: 20%;"),
        theme("    --ui-border-color: oklch(0.95 0 0);"),
        theme(
          "    --ui-button-on-accent: oklch(1 0 0);\n    --ui-button-accent: oklch(0.4 0.1 250);",
        ),
        `${theme("    --ui-focus-ring-width: 1px;")}\n@media (prefers-contrast: more) { :where(html, .ui-scope) { --ui-focus-ring-width: 3px; } }`,
      ].flatMap((css) => flagged(contrastRevert, css)),
    ).toEqual([
      "3 --ui-text",
      "3 --ui-text",
      "3 --ui-text",
      "3 --ui-text",
      "3 --ui-text",
      "3 --ui-button-on-accent",
      "3 --ui-focus-ring-color",
      "1 --ui-on-inverse",
      "3 --ui-link-hover-text-color",
      "3 --ui-focus-ring-width",
      "3 --ui-border-strength-light",
      "3 --ui-border-color",
      "4 --ui-button-accent",
      "3 --ui-focus-ring-width",
    ])
    expect(
      ruleMessages(contrastRevert, theme("    --ui-focus-ring-width: 1px;")),
    ).toEqual([
      expect.stringContaining(
        "keeps this value under @media (prefers-contrast: more) and .ui-contrast-more, where more contrast changes what --ui-focus-ring-width resolves to",
      ),
    ])
    expect(
      messages(
        `${theme("    --ui-text: oklch(0.3 0 0);")}\n@media (prefers-contrast: more) { :where(html, .ui-scope) { --ui-text: revert-layer; } }`,
      ),
    ).toEqual([
      expect.stringContaining("keeps this value under .ui-contrast-more,"),
    ])
    expect(
      [
        kept("    --ui-text: oklch(0.3 0 0);", "    --ui-text: revert-layer;"),
        kept("    --ui-text: oklch(0.3 0 0);", "    --ui-text: oklch(0 0 0);"),
        `@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n    --ui-text: oklch(0.3 0 0);\n    @media (prefers-contrast: more) { --ui-text: revert-layer; }\n  }\n  :where(.ui-contrast-more, .ui-contrast-more .ui-scope) { --ui-text: revert-layer; }\n}`,
        `${theme("    --ui-text: oklch(0.3 0 0);")}\n@container style(--ui-contrast: more) { .ui-scope { --ui-text: revert-layer; } }`,
        theme(
          "    --ui-text: oklch(0.3 0 0);\n    --ui-surface: oklch(1 0 0);",
        ),
        theme(
          "    --ui-text: oklch(0.3 0 0);\n    --ui-surface: oklch(1 0 0);\n    --ui-text-strong: oklch(0.2 0 0);",
        ),
        theme("    --ui-text: var(--ui-gray-12);"),
        theme(
          "    --ui-text: oklch(from var(--ui-primary) calc(l * 0.5) c h);",
        ),
        theme("    --ui-text: currentcolor;"),
        theme("    --ui-surface: oklch(1 0 0);"),
        theme("    --ui-focus-ring-width: var(--brand-ring);"),
        theme("    --ui-focus-ring-width: revert-layer;"),
        kept(
          "    --ui-focus-ring-width: 1px;",
          "    --ui-focus-ring-width: 3px;",
        ),
        `@layer theme.custom {\n  :where(html, .ui-scope, .ui-contrast-more) {\n    --ui-border-strength-light: 20%;\n    @media (prefers-contrast: more) { --ui-border-strength-light: revert-layer; }\n  }\n  :where(.ui-contrast-more, .ui-contrast-more .ui-scope) { --ui-border-strength-light: revert-layer; }\n}`,
        theme("    --ui-radius: 4px;"),
      ].flatMap((css) => flagged(contrastRevert, css)),
    ).toEqual([])
    expect(
      flagged(
        contrastRevert,
        kept(
          "    --ui-text: oklch(0.3 0 0);\n    --ui-surface: oklch(1 0 0);",
          "    --ui-surface: revert-layer;",
        ),
      ),
    ).toEqual(["3 --ui-text"])
  })

  test("samples the em-unit rule must flag and must keep", () => {
    expect(
      [
        "0.75rem",
        "12px",
        "var(--ui-font-size-caption)",
        "calc(var(--ui-font-size-body) - 2px)",
      ].flatMap((value) =>
        flagged(emUnit, theme(`    --ui-kbd-font-size: ${value};`)),
      ),
    ).toEqual(Array.from({ length: 4 }, () => "3 --ui-kbd-font-size"))
    expect(
      [
        "    --ui-kbd-font-size: 0.75em;",
        "    --ui-kbd-font-size: calc(1em - 2px);",
        "    --ui-kbd-font-size: var(--brand-kbd);",
        "    --ui-kbd-font-size: revert-layer;",
        "    --ui-kbd-font-size: 80%;",
        "    --ui-chip-font-size: var(--ui-font-size-caption);",
      ].flatMap((line) => flagged(emUnit, theme(line))),
    ).toEqual([])
  })

  test("samples the restated-fallback rule must flag and must keep", () => {
    expect(
      [
        "    --ui-chip-text-color: var(--ui-text-strong);",
        "    --ui-chip-text-color: var( --ui-text-strong );",
        "    --ui-button-on-accent-filled: var(--ui-control-on-accent);",
        "    --ui-button-on-accent-filled: var(--ui-button-on-accent, var(--ui-control-on-accent, var(--ui-palette-on-strong)));",
        "    --ui-button-edge: none;",
        "    --ui-button-radius: var(--ui-radius);",
      ].flatMap((line) => flagged(restatedFallback, theme(line))),
    ).toEqual([
      "3 --ui-chip-text-color",
      "3 --ui-chip-text-color",
      "3 --ui-button-on-accent-filled",
      "3 --ui-button-on-accent-filled",
      "3 --ui-button-edge",
      "3 --ui-button-radius",
    ])
    expect(
      [
        theme(
          "    --ui-button-on-accent-filled: var(--ui-control-on-accent);\n    --ui-button-on-accent: oklch(1 0 0);",
        ),
        `${theme("    --ui-chip-text-color: oklch(0.3 0 0);")}\n.area { --ui-chip-text-color: var(--ui-text-strong); }`,
        theme(
          "    --ui-accordion-padding: var(--ui-card-padding, var(--ui-space-4));",
        ),
        theme("    --ui-chip-text-color: var(--ui-text);"),
        theme("    --ui-text-subtle: var(--ui-text-subtle);"),
        theme("    --ui-kbd-font-size: 1em;"),
        theme("    --ui-button-edge: shade;"),
      ].flatMap((css) => flagged(restatedFallback, css)),
    ).toEqual([])
  })

  test("samples the scaled-size rule must flag and must keep", () => {
    expect(
      [
        "    --ui-control-size: 2rem;",
        "    --ui-space-4: 1rem;",
        "    --ui-card-padding: 1.5rem;",
        "    --ui-control-size-small: calc(2rem + var(--brand-extra));",
        "    --ui-space-4: -1rem;",
      ].flatMap((line) => flagged(scaledSize, theme(line))),
    ).toEqual([
      "3 --ui-control-size",
      "3 --ui-space-4",
      "3 --ui-card-padding",
      "3 --ui-control-size-small",
      "3 --ui-space-4",
    ])
    expect(messages(theme("    --ui-control-size: 2rem;"))).toEqual([
      expect.stringContaining("drops --ui-density"),
    ])
    expect(
      [
        "    --ui-control-size-small: calc(2rem * var(--ui-density));",
        "    --ui-control-size-small: calc(2rem * var(--ui-density) / 0.9);",
        "    --ui-button-size: var(--ui-control-size-large);",
        "    --ui-button-size: calc(var(--ui-control-size) + 4px);",
        "    --ui-control-size: revert-layer;",
        "    --ui-radius: 4px;",
        "    --ui-card-padding: 0px;",
        "    --ui-card-padding: calc(0px * var(--ui-space-scale));",
        "    --ui-card-padding: var(--brand-gap-4px);",
        "    --ui-button-padding-inline: 0.75em;",
      ].flatMap((line) => flagged(scaledSize, theme(line))),
    ).toEqual([])
  })
})
