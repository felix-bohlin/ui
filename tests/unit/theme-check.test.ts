import { readFileSync } from "node:fs"
import { describe, expect, expectTypeOf, test } from "vitest"
import type * as declared from "../../packages/opui/bin/check.mjs"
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
  inheritedRevert,
  renamedToken,
  restatedFallback,
  scaledSize,
  scopeHue,
  switchAncestor,
  switchValue,
  unknownToken,
  unmeasuredContrast,
} from "../../packages/opui/bin/theme-rules.mjs"
import { tokenData } from "../../packages/opui/bin/token-file.mjs"
import { generate, stylesheets } from "../../scripts/build-tokens.mjs"
import { EXAMPLE_THEMES } from "../../src/utils/example-themes"
import {
  CORNERS,
  cornersTokens,
  customCss,
  exportCss,
  writtenTokens,
} from "../../src/utils/theme"
import { CONTROLS } from "../../src/utils/theme-builder-controls"
import { applyControl } from "../../src/utils/theme-control-state"
import { BRAND, resolverFor } from "./theme-resolver"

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

const messages = (css: string, only?: string) =>
  checkTheme(css, { tokens })
    .problems.filter(({ rule }) => only === undefined || rule === only)
    .map(({ message }) => message)

const ruleMessages = (rule: (typeof THEME_RULES)[number], css: string) =>
  rule(scanStylesheet(css), data).map(({ message }) => message)

const BUILDER_EXCEPTIONS = {
  "contrast-revert": {
    "--ui-button-on-accent":
      "the Gray option of Default controls writes white, 5.3:1 on --ui-neutral and 8.5:1 under more contrast, and black, 11.3:1 on --ui-neutral-text in dark mode and 15.6:1 under more contrast",
    "--ui-critical":
      "the Error color control writes the brand's color: the meter's bar in its worst range, the file upload's error border and remove overlay, and the critical button's outline and hover tints paint it as is, at the contrast the brand gives it; text and fills come from --ui-critical-text and --ui-critical-fill, which theme.base.css still clamps from it under more contrast",
    "--ui-info":
      "the Info color control writes the brand's color: only the abbr and dfn underline paints it as is; text and fills come from --ui-info-text and --ui-info-fill, which theme.base.css still clamps from it under more contrast",
    "--ui-neutral":
      "the Neutral color control writes the brand's color, which no component paints as is: text and fills come from --ui-neutral-text and --ui-neutral-fill, which theme.base.css still clamps from it under more contrast",
    "--ui-success":
      "the Success color control writes the brand's color, which no component paints as is: text and fills come from --ui-success-text and --ui-success-fill, which theme.base.css still clamps from it under more contrast",
  },
  "unmeasured-contrast": {
    "--ui-button-on-accent":
      "the Gray option of Default controls writes white, 5.3:1 on --ui-neutral and 8.5:1 under more contrast, and black, 11.3:1 on --ui-neutral-text in dark mode and 15.6:1 under more contrast",
    "--ui-field-border-color":
      "the Field border color control writes it, and the builder's contrast report measures it against --ui-surface in light and dark mode at both contrast levels",
    "--ui-focus-ring-color":
      "the Focus ring color control writes it, and the builder's contrast report measures it against the focused border or --ui-surface in light and dark mode at both contrast levels",
    "--ui-text":
      "the Text control writes it, and the builder's contrast report measures it against --ui-surface in light and dark mode at both contrast levels",
    "--ui-text-strong":
      "the Strong text control writes it, and the builder's contrast report measures it against --ui-surface in light and dark mode at both contrast levels",
    "--ui-text-subtle":
      "the Subtle text control writes it, and the builder's contrast report measures it against --ui-surface in light and dark mode at both contrast levels",
  },
}

describe("theme check", () => {
  test("every value a Theme builder control writes passes in the builder's export, on its own and over each preset", () => {
    const resolve = resolverFor()
    const written = CONTROLS.flatMap((control) => {
      const inputs: { input: number | string; label: string }[] =
        control.kind === "choice" || control.kind === "corners"
          ? (control.kind === "corners" ? CORNERS : control.options).map(
              ({ label, value }) => ({ input: value, label }),
            )
          : control.kind === "range"
            ? [control.min, control.max].map((value) => ({
                input: value,
                label: `${value}`,
              }))
            : [{ input: BRAND, label: BRAND }]
      return inputs.map(({ input, label }) => ({
        id: control.id,
        input,
        label: `${control.label}: ${label}`,
      }))
    })
    expect(written.length).toBeGreaterThan(100)
    expect(EXAMPLE_THEMES).toHaveLength(6)
    const results = [undefined, ...EXAMPLE_THEMES].flatMap((preset) =>
      written.flatMap(({ id, input, label }) => {
        const part = applyControl(
          { preset: preset?.name ?? null, tokens: {} },
          id,
          input,
          resolve,
        )
        const kept = Object.fromEntries(
          Object.entries(part).flatMap(([name, value]) =>
            value === null ? [] : [[name, value]],
          ),
        )
        if (Object.keys(kept).length === 0) return []
        return [
          {
            label: `${preset?.name ?? "no preset"}: ${label}`,
            ...checkTheme(
              exportCss({ preset: preset?.name ?? null, tokens: kept }).replace(
                preset?.css.trimEnd() ?? "",
                "",
              ),
              {
                base: preset?.css,
                exceptions: BUILDER_EXCEPTIONS,
                tokens,
              },
            ),
          },
        ]
      }),
    )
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

  test("the builder's export leaves out the component radii the check calls restated, and no other", () => {
    const corners = Object.fromEntries(
      Object.entries(cornersTokens("1rem")).flatMap(([name, value]) =>
        value === null ? [] : [[name, value]],
      ),
    )
    const left = [undefined, ...EXAMPLE_THEMES].flatMap((preset) =>
      [corners, { ...corners, "--ui-control-radius": "1.5rem" }].map((all) => {
        const written = writtenTokens({
          preset: preset?.name ?? null,
          tokens: all,
        })
        const out = Object.keys(all).filter((name) => !(name in written))
        expect(out, preset?.name).toEqual(
          checkTheme(customCss(all), { base: preset?.css, tokens })
            .problems.filter(({ rule }) => rule === "restated-fallback")
            .map(({ token }) => token),
        )
        return out.length
      }),
    )
    expect(new Set(left)).toEqual(new Set([0, 1, 3, 4]))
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
    expect(checkTheme(css).problems).toHaveLength(5)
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
      "calc( var(--ui-font-size-100) * var(--ui-font-scale) )",
    )
    expect(data.get("--ui-card-padding")).toMatchObject({
      section: "card",
      value: "var(--ui-space-4)",
    })
  })

  test('samples tokenData must read: the facts under $extensions["dev.opui"], the type, and the CSS, an alias as a var(), in a group or not', () => {
    const sample = tokenData({
      $extensions: { "dev.opui": { format: 1, version: "6.0.0" } },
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
        $value: "{ui-x-gap}",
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
        $deprecated: "Renamed to --ui-x-size. The old name works until 7.0.0.",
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
        $value: "{ui-x-size}",
      },
      y: {
        "ui-x-width": {
          $extensions: {
            "dev.opui": {
              css: "var(--ui-x-size)",
              cssVar: "--ui-x-width",
              kind: "declared",
            },
          },
          $value: "{ui-x-size}",
        },
        "ui-y-gap": {
          $extensions: {
            "dev.opui": { cssVar: "--ui-y-gap", kind: "optional" },
          },
          $value: "{y.ui-x-width}",
        },
      },
      z: null,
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
      [
        "--ui-y-gap",
        { cssVar: "--ui-y-gap", kind: "optional", value: "var(--ui-x-width)" },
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

  test("check.d.mts declares checkTheme as check-theme.mjs types it, every rule id included", () => {
    expectTypeOf(checkTheme).toEqualTypeOf<typeof declared.checkTheme>()
  })

  test("orders the problems by line, then by rule", () => {
    expect(
      checkTheme(
        `:root {\n  --ui-kbd-font-size: 12px;\n  --ui-text: oklch(0.3 0 0);\n}`,
        { tokens },
      ).problems.map(({ line, rule }) => `${line} ${rule}`),
    ).toEqual([
      "2 em-unit",
      "3 contrast-revert",
      "3 every-scope",
      "3 unmeasured-contrast",
    ])
  })

  test("leaves out a problem its exceptions list, and returns it with the reason", () => {
    const css = theme("    --ui-text: oklch(0.3 0 0);")
    const exceptions = {
      "contrast-revert": { "--ui-text": "7.1:1 on the theme's white surface" },
      "unmeasured-contrast": {
        "--ui-text": "7.1:1 on the theme's white surface",
      },
    }
    expect(checkTheme(css, { exceptions, tokens })).toMatchObject({
      excepted: [
        {
          reason: "7.1:1 on the theme's white surface",
          rule: "contrast-revert",
          token: "--ui-text",
        },
        {
          reason: "7.1:1 on the theme's white surface",
          rule: "unmeasured-contrast",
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
    ).toHaveLength(2)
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
      [
        "--ui-hover-button",
        "--ui-raduis",
        "--ui-card-pading",
        "--ui-border-radius",
        "--ui-gap",
        "--ui-text-color",
      ].map(
        (name) =>
          messages(theme(`    ${name}: 0;`))[0].match(
            /Did you mean (.*)\?/,
          )?.[1],
      ),
    ).toEqual([
      "--ui-button-hover",
      "--ui-radius",
      "--ui-card-padding",
      "--ui-radius",
      undefined,
      undefined,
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
            to: "--ui-drawer-block-side-radius",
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
          "--ui-drawer-corner-radius is renamed to --ui-drawer-block-side-radius since 6.1.0. The old name still works, but 7.0.0 removes it: set --ui-drawer-block-side-radius instead",
        rule: "deprecated-token",
        severity: "warning",
      },
    ])
    expect(found(theme("    --ui-drawer-block-side-radius: 1rem;"))).toEqual([])
    expect(found(theme("    --ui-drawer-corner-radiu: 0px;"))).toEqual([
      expect.objectContaining({
        message: expect.not.stringContaining("--ui-drawer-corner-radius"),
        rule: "unknown-token",
      }),
    ])
    expect(
      flagged(
        deprecatedToken,
        theme("    --ui-drawer-block-side-radius: 0px;"),
      ),
    ).toEqual([])
  }, 60_000)

  test("samples the renamed-token rule must flag and must keep, for a name a deprecation dropped at its major", () => {
    const renamed = JSON.parse(
      generate({
        read: (file: string) => readFileSync(file, "utf8"),
        renamed: {
          "--ui-drawer-corner-radius": "--ui-drawer-block-side-radius",
        },
        sheets: stylesheets(),
      }).outputs.get("packages/opui/tokens.json")!,
    )
    const found = (css: string) =>
      checkTheme(css, { tokens: renamed }).problems.map(
        ({ message, rule, severity }) => ({ message, rule, severity }),
      )
    expect(found(theme("    --ui-drawer-corner-radius: 0px;"))).toEqual([
      {
        message:
          "--ui-drawer-corner-radius is renamed to --ui-drawer-block-side-radius: set that instead, since no stylesheet reads --ui-drawer-corner-radius any more",
        rule: "renamed-token",
        severity: "error",
      },
    ])
    expect(found(theme("    --ui-drawer-block-side-radius: 1rem;"))).toEqual([])
    expect(
      flagged(renamedToken, theme("    --ui-drawer-corner-radius: 0px;")),
    ).toEqual([])
  }, 60_000)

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
        "@media (prefers-contrast: more) { :root { --ui-text: oklch(0 0 0); } }",
        ":where(html, .ui-scope) { --ui-text: oklch(0.2 0 0); }\n@media (prefers-contrast: more) { :where(html, .ui-scope) { --ui-text: oklch(0 0 0); } }",
      ].flatMap((css) => flagged(everyScope, css)),
    ).toEqual([
      "1 --ui-primary",
      "1 --ui-text",
      "1 --ui-color-9",
      "1 --ui-primary",
      "2 --ui-primary",
      "1 --ui-text",
      "1 --ui-text",
    ])
    expect(everyScope.severity).toBe("warning")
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
        `@layer theme.custom {
  :where(html, .ui-scope) {
    --ui-surface: oklch(0.99 0 0);
  }
  @media (prefers-contrast: more) {
    :where(html:not(.ui-contrast-normal), html:not(.ui-contrast-normal) .ui-scope) {
      --ui-surface: oklch(1 0 0);
    }
  }
  :where(.ui-contrast-more, .ui-contrast-more .ui-scope) {
    --ui-surface: oklch(1 0 0);
  }
}`,
        ":where(html, .ui-scope) { --ui-text: oklch(0.2 0 0); }\n:where(.ui-contrast-more, .ui-contrast-more .ui-scope) { --ui-text: revert-layer; }",
      ].flatMap((css) => flagged(everyScope, css)),
    ).toEqual([])
  })

  test("samples the scope-hue rule must flag and must keep", () => {
    expect(
      [
        theme("    --ui-palette-source: oklch(0.5 0.13 294);"),
        ":where(html, .ui-scope) { --ui-palette-source: #6750a4; }",
        ".ui-dark .ui-scope { --ui-palette-source: oklch(from var(--ui-info) l c h); }",
      ].flatMap((css) => flagged(scopeHue, css)),
    ).toEqual([
      "3 --ui-palette-source",
      "1 --ui-palette-source",
      "1 --ui-palette-source",
    ])
    expect(scopeHue.severity).toBe("warning")
    expect(
      ruleMessages(
        scopeHue,
        theme("    --ui-palette-source: oklch(0.5 0.13 294);"),
      ),
    ).toEqual([
      expect.stringContaining(
        "set --ui-palette-hue to your hue on :where(html)",
      ),
    ])
    expect(
      [
        theme(
          "    --ui-palette-source: oklch(0.5 0.13 var(--ui-palette-hue));",
        ),
        theme(
          "    --ui-palette-source: oklch(0.5 calc(0.21 * var(--ui-palette-chroma)) var(--ui-palette-hue));",
        ),
        ":root { --ui-palette-source: oklch(0.5 0.13 294); }",
        ".ui-critical { --ui-palette-source: oklch(0.5 0.13 25); }",
        theme("    --ui-palette-source: revert-layer;"),
        theme("    --ui-primary-source: oklch(0.5 0.13 294);"),
      ].flatMap((css) => flagged(scopeHue, css)),
    ).toEqual([])
  })

  test("samples the unmeasured-contrast rule must flag and must keep", () => {
    expect(
      [
        theme("    --ui-text: oklch(0.3 0 0);"),
        theme("    --ui-on-primary: light-dark(oklch(1 0 0), oklch(0 0 0));"),
        theme("    --ui-text: oklch(from var(--ui-primary) 0.3 c h);"),
        theme("    --ui-button-on-accent: oklch(1 0 0);"),
        theme("    --ui-field-border-color: oklch(0.6 0 0);"),
        theme(
          "    --ui-text: var(--ui-text-strong);\n    --ui-text: oklch(0.3 0 0);\n    --ui-text: oklch(0.2 0 0);",
        ),
      ].flatMap((css) => flagged(unmeasuredContrast, css)),
    ).toEqual([
      "3 --ui-text",
      "3 --ui-on-primary",
      "3 --ui-text",
      "3 --ui-button-on-accent",
      "3 --ui-field-border-color",
      "4 --ui-text",
    ])
    expect(
      [
        theme("    --ui-primary: oklch(0.85 0.1 265);"),
        theme("    --ui-surface: oklch(0.2 0 0);"),
        theme("    --ui-text: var(--ui-text-strong);"),
        theme(
          "    --ui-text: oklch(from var(--ui-surface) calc(l - 0.6) c h);",
        ),
        theme("    --ui-text: currentColor;"),
        theme("    --ui-text: revert-layer;"),
        theme("    --ui-focus-ring-color: transparent;"),
      ].flatMap((css) => flagged(unmeasuredContrast, css)),
    ).toEqual([])
    expect(
      ruleMessages(unmeasuredContrast, theme("    --ui-text: oklch(0.3 0 0);")),
    ).toEqual([
      expect.stringContaining(
        "theme.base.css no longer derives it to keep its promise of 4.5:1 against --ui-surface. The check measures contrast only when the theme sets both colors to plain values: paste the theme into the Theme builder (https://opui.dev/theme-builder), whose contrast report measures it in light and dark mode at both contrast levels, and whose export writes theme-exceptions.json with the lowest ratio for each color that passes",
      ),
    ])
    expect(
      ruleMessages(
        unmeasuredContrast,
        theme("    --ui-button-on-accent: oklch(1 0 0);"),
      ),
    ).toEqual([
      expect.stringContaining(
        "stands in for --ui-palette-on-strong, which theme.base.css derives to keep 4.5:1 against --ui-palette-strong. The check measures contrast only when the theme sets both colors to plain values, and the Theme builder's contrast report measures --ui-palette-on-strong, not --ui-button-on-accent",
      ),
    ])
  })

  test("unmeasured-contrast measures a color whose surface is a plain color too, in every mode", () => {
    const messages = (css: string) => ruleMessages(unmeasuredContrast, css)
    expect(
      [
        "    --ui-surface: #fff;\n    --ui-text: oklch(0.3 0 0);",
        "    --ui-surface: light-dark(white, black);\n    --ui-text: light-dark(rgb(0 0 0 / 90%), hsl(0 0% 100%));",
        "    --ui-button-accent: #036;\n    --ui-button-on-accent: #ffff;",
        "    --ui-message-outgoing-bg-color: rgb(0, 51, 102);\n    --ui-message-outgoing-text-color: white;",
      ].flatMap((lines) => messages(theme(lines))),
    ).toEqual([])
    expect(
      [
        "    --ui-surface: #fff;\n    --ui-text: #777;",
        "    --ui-surface: light-dark(white, black);\n    --ui-text: oklch(0.3 0 0);",
        "    --ui-button-accent: #036;\n    --ui-button-on-accent: #000;",
        "    --ui-surface: white;\n    --ui-text: rgb(0 0 0 / 40%);",
      ].flatMap((lines) => messages(theme(lines))),
    ).toEqual([
      expect.stringContaining(
        "#777 measures 4.47:1 against --ui-surface in light mode, and it needs 4.5:1",
      ),
      expect.stringMatching(
        /measures 1\.\d+:1 against --ui-surface in dark mode, and it needs 4\.5:1/,
      ),
      expect.stringMatching(
        /measures 1\.\d+:1 against --ui-button-accent in light mode/,
      ),
      expect.stringMatching(/measures 2\.\d+:1 against --ui-surface/),
    ])
    const modes = `${theme("    --ui-surface: white;\n    --ui-text: #333;")}\n@layer theme.custom {\n  :where(.ui-dark) {\n    --ui-surface: #222;\n  }\n}`
    expect(messages(modes)).toEqual([
      expect.stringContaining("against --ui-surface in dark mode"),
    ])
    expect(
      [
        theme(
          "    --ui-surface: color(display-p3 1 1 1);\n    --ui-text: #000;",
        ),
        theme(
          "    --ui-surface: rgb(255 255 255 / 50%);\n    --ui-text: #000;",
        ),
        `${theme("    --ui-surface: white;\n    --ui-text: #000;")}\n@media (width > 40rem) {\n  html {\n    --ui-surface: black;\n  }\n}`,
        `${theme("    --ui-surface: white;\n    --ui-text: #000;")}\n.card {\n  --ui-surface: black;\n}`,
      ].map((css) => messages(css).join()),
    ).toEqual(
      Array.from({ length: 4 }, () =>
        expect.stringContaining("only when the theme sets both colors"),
      ),
    )
  })

  test("samples the contrast-revert rule must flag and must keep", () => {
    const contrastBlocks = (revert: string) =>
      `@media (prefers-contrast: more) {\n  :where(html:not(.ui-contrast-normal), html:not(.ui-contrast-normal) .ui-scope) {\n${revert}\n  }\n}\n:where(.ui-contrast-more, .ui-contrast-more .ui-scope) {\n${revert}\n}`
    const kept = (main: string, revert = "") =>
      `${theme(main)}\n${contrastBlocks(revert)}`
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
        `${theme("    --ui-focus-ring-width: 1px;")}\n@media (prefers-contrast: more) { :where(html, .ui-scope) { --ui-focus-ring-width: 3px; } }`,
        theme("    --ui-focus-ring-width: 0.25rem;"),
        theme("    --ui-state-active-alpha-dark: 25%;"),
        theme("    --ui-primary-tonal: oklch(0.9 0.05 250);"),
        `@layer theme.custom {\n${contrastBlocks("    --ui-text: revert-layer;")}\n  :where(html, .ui-scope, .ui-contrast-more) { --ui-text: oklch(0.3 0 0); }\n}`,
        `:root { --ui-text: oklch(0.3 0 0); }\n${contrastBlocks("    --ui-text: revert-layer;")}`,
        `${theme("    --ui-text: oklch(0.3 0 0);")}\n@media (prefers-color-scheme: dark) {\n${contrastBlocks("    --ui-text: revert-layer;")}\n}`,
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
      "3 --ui-focus-ring-width",
      "3 --ui-focus-ring-width",
      "3 --ui-state-active-alpha-dark",
      "3 --ui-primary-tonal",
      "10 --ui-text",
      "1 --ui-text",
      "3 --ui-text",
    ])
    expect(
      messages(
        `@layer theme.custom {\n${contrastBlocks("    --ui-text: revert-layer;")}\n  :where(html, .ui-scope, .ui-contrast-more) { --ui-text: oklch(0.3 0 0); }\n}`,
        "contrast-revert",
      ),
    ).toEqual([
      expect.stringContaining(
        "The lines under @media (prefers-contrast: more) on line 4 and .ui-contrast-more on line 8 lose to this one in the cascade. --ui-text promises 4.5:1 against --ui-surface. Move those lines after this one, in the same or a later layer, at the same or a higher specificity,",
      ),
    ])
    expect(
      messages(
        `${theme("    --ui-text: oklch(0.3 0 0);")}\n@layer theme.base {\n${contrastBlocks("    --ui-text: revert-layer;")}\n}`,
        "contrast-revert",
      ),
    ).toEqual([expect.stringContaining("lose to this one in the cascade")])
    expect(
      flagged(
        contrastRevert,
        `${theme("    --ui-text: oklch(0.3 0 0);")}\n@layer theme.base {\n${contrastBlocks("    --ui-text: revert-layer;")}\n}`,
      ),
    ).toEqual([])
    expect(
      ruleMessages(contrastRevert, theme("    --ui-focus-ring-width: 1px;")),
    ).toEqual([
      expect.stringContaining(
        "keeps this value under @media (prefers-contrast: more) and .ui-contrast-more, where more contrast changes what --ui-focus-ring-width resolves to",
      ),
    ])
    expect(
      ruleMessages(
        contrastRevert,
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
        theme(
          "    --ui-button-on-accent: oklch(1 0 0);\n    --ui-button-accent: oklch(0.4 0.1 250);",
        ),
        theme(
          "    --ui-primary-tonal: oklch(0.9 0.05 250);\n    --ui-on-primary-tonal: oklch(0.2 0 0);",
        ),
        theme("    --ui-choice-ripple-bg-color: transparent;"),
        theme("    --ui-timeline-current-shadow: none;"),
        theme("    --ui-border-color-raised: Transparent;"),
        theme("    --ui-focus-ring-width: 3px;"),
        theme("    --ui-focus-ring-width: 4px;"),
        theme("    --ui-state-active-alpha-dark: 20%;"),
        theme("    --ui-state-active-alpha-dark: 10%;"),
        `@media (prefers-contrast: more) { html:not(.ui-contrast-normal) { --ui-text: revert-layer; } }\n.ui-contrast-more { --ui-text: revert-layer; }\n${theme("    --ui-text: oklch(0.3 0 0);")}`,
        `@media (prefers-color-scheme: dark) {\n${theme("    --ui-text: oklch(0.9 0 0);")}\n}\n${contrastBlocks("    --ui-text: revert-layer;")}`,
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
        "var(--ui-font-size-caption, var(--ui-font-size-body))",
      ].flatMap((value) =>
        flagged(emUnit, theme(`    --ui-kbd-font-size: ${value};`)),
      ),
    ).toEqual(Array.from({ length: 5 }, () => "3 --ui-kbd-font-size"))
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

  test("samples the inherited-revert rule must flag and must keep", () => {
    const section = (line: string) =>
      `:where(.ui-contrast-more, .ui-contrast-more .ui-scope) {\n${line}\n}`
    expect(
      [
        section("  --ui-focus-border-color: revert-layer;"),
        section("  --ui-accordion-summary-open-bg-color: revert-layer;"),
        section("  --ui-tabs-selected-bg-color: REVERT-LAYER;"),
        `@media (prefers-contrast: more) {\n  .ui-contrast-more { --ui-focus-border-color: revert-layer; }\n}`,
      ].flatMap((css) => flagged(inheritedRevert, css)),
    ).toEqual([
      "2 --ui-focus-border-color",
      "2 --ui-accordion-summary-open-bg-color",
      "2 --ui-tabs-selected-bg-color",
      "2 --ui-focus-border-color",
    ])
    expect(
      ruleMessages(
        inheritedRevert,
        section("  --ui-focus-border-color: revert-layer;"),
      ),
    ).toEqual([
      "--ui-focus-border-color: revert-layer hands it back to theme.base.css, which doesn't set it, so a .ui-contrast-more section keeps the value it inherits from the page. Write initial, which unsets it on the section too",
    ])
    expect(
      [
        section("  --ui-border-color: revert-layer;"),
        section("  --ui-focus-border-color: initial;"),
        section("  --ui-focus-border-color: oklch(0.4 0.1 250);"),
        `@media (prefers-contrast: more) {\n  :where(html:not(.ui-contrast-normal), html:not(.ui-contrast-normal) .ui-scope) { --ui-focus-border-color: revert-layer; }\n}`,
        theme("    --ui-focus-border-color: revert-layer;"),
      ].flatMap((css) => flagged(inheritedRevert, css)),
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
    const dialog = "    --ui-dialog-radius: var(--ui-radius);"
    const reads = [
      `${theme(dialog)}\n.panel { border-radius: calc(var( --ui-dialog-radius ) / 2); }`,
      `${theme(dialog)}\n.panel { border-radius: var(--ui-dialog-radius, 0px); }`,
      `${theme(dialog)}\n@container style(--ui-dialog-radius: 1rem) { .panel { color: red; } }`,
      theme(
        `${dialog}\n    --ui-drawer-block-side-radius: var(--ui-dialog-radius);`,
      ),
      theme(
        "    --ui-field-radius: var(--ui-radius);\n    --ui-choice-card-radius: var(--ui-field-radius, 4px);",
      ),
    ]
    expect(reads.flatMap((css) => flagged(restatedFallback, css))).toEqual([])
    const same = [
      `${theme(dialog)}\n.panel { border-radius: var(--ui-dialog-radius, var(--ui-radius)); }`,
      theme(
        "    --ui-field-radius: var(--ui-radius);\n    --ui-choice-card-radius: var(--ui-field-radius, var(--ui-control-radius, var(--ui-radius)));",
      ),
      `${theme(dialog)}\n.panel { border-radius: var(--ui-radius); }`,
    ]
    expect(same.flatMap((css) => flagged(restatedFallback, css))).toEqual([
      "3 --ui-dialog-radius",
      "3 --ui-field-radius",
      "3 --ui-dialog-radius",
    ])
    const base = (declarations: string) => ({
      base: scanStylesheet(theme(declarations)),
    })
    const withBase = (css: string, below: string) =>
      restatedFallback(scanStylesheet(css), data, base(below)).map(
        ({ line, token }) => `${line} ${token}`,
      )
    expect(
      [
        withBase(
          theme("    --ui-chip-text-color: var(--ui-text-strong);"),
          "    --ui-chip-text-color: var(--ui-text);",
        ),
        withBase(
          theme(
            "    --ui-button-on-accent-filled: var(--ui-control-on-accent);",
          ),
          "    --ui-button-on-accent: oklch(1 0 0);",
        ),
        withBase(
          theme("    --ui-button-hover: shade;"),
          "    --ui-button-hover: none;",
        ),
        withBase(
          theme(dialog),
          "    --ui-drawer-block-side-radius: var(--ui-dialog-radius);",
        ),
      ].flat(),
    ).toEqual([])
    expect(
      withBase(
        theme("    --ui-chip-text-color: var( --ui-text );"),
        "    --ui-chip-text-color: var(--ui-text);",
      ),
    ).toEqual(["3 --ui-chip-text-color"])
    expect(
      restatedFallback(
        scanStylesheet(theme("    --ui-button-hover: none;")),
        data,
        base("    --ui-button-hover: none;"),
      ).map(({ message }) => message),
    ).toEqual([
      "--ui-button-hover: none repeats what the base theme sets on its line 3. Drop the line: the base's value applies without it",
    ])
    expect(
      restatedFallback(
        scanStylesheet(theme("    --ui-button-hover: none;")),
        data,
        {
          base: scanStylesheet(
            `${theme("    --ui-button-hover: shade;")}\n@media (prefers-reduced-transparency: reduce) {\n  :where(html) {\n    --ui-button-hover: none;\n  }\n}`,
          ),
        },
      ),
    ).toEqual([])
    expect(
      checkTheme(theme("    --ui-button-hover: shade;"), {
        base: theme("    --ui-button-hover: none;"),
        tokens,
      }).problems,
    ).toEqual([])
    expect(
      checkTheme(theme("    --ui-button-hover: shade;"), { tokens }).problems,
    ).toEqual([expect.objectContaining({ rule: "restated-fallback" })])
  })

  test("samples the scaled-size rule must flag and must keep", () => {
    expect(
      [
        "    --ui-control-size: 2rem;",
        "    --ui-space-4: 1rem;",
        "    --ui-card-padding: 1.5rem;",
        "    --ui-control-size-small: calc(2rem + var(--brand-extra));",
        "    --ui-space-4: -1rem;",
        "    --ui-font-size-control: 0.875rem;",
        "    --ui-font-size-h4: var(--ui-font-size-400);",
      ].flatMap((line) => flagged(scaledSize, theme(line))),
    ).toEqual([
      "3 --ui-control-size",
      "3 --ui-space-4",
      "3 --ui-card-padding",
      "3 --ui-control-size-small",
      "3 --ui-space-4",
      "3 --ui-font-size-control",
      "3 --ui-font-size-h4",
    ])
    expect(messages(theme("    --ui-control-size: 2rem;"))).toEqual([
      expect.stringContaining("drops --ui-density"),
    ])
    expect(messages(theme("    --ui-control-size: 2rem;"))).toEqual([
      expect.stringContaining("Write the length for a density of 1"),
    ])
    expect(messages(theme("    --ui-card-padding: 1.5rem;"))).toEqual([
      expect.stringContaining("at the --ui-space-scale your theme sets"),
    ])
    expect(
      [
        "    --ui-button-padding-inline: 12px;",
        "    --ui-button-text-padding-inline: 0.75rem;",
        "    --ui-dialog-margin-block-start: 100px;",
        "    --ui-carousel-button-icon-size: 24px;",
        "    --ui-letter-spacing-caps: 1px;",
      ].flatMap((line) => ruleMessages(scaledSize, theme(line))),
    ).toEqual([
      "--ui-button-padding-inline: 12px is a fixed length, but its default, 1.5ex, follows the font size, which 12px doesn't. Write it in ex, as the default does",
      "--ui-button-text-padding-inline: 0.75rem is a fixed length, but its default, 1.5ex, follows the font size, which 0.75rem doesn't. Write it in ex, as the default does",
      "--ui-dialog-margin-block-start: 100px is a fixed length, but its default, 15dvb, follows the viewport, which 100px doesn't. Write it in dvb, as the default does",
      "--ui-carousel-button-icon-size: 24px is a fixed length, but its default, 60%, follows the size it is a percentage of, which 24px doesn't. Write it in %, as the default does",
      "--ui-letter-spacing-caps: 1px is a fixed length, but its default, 0.06em, follows the font size, which 1px doesn't. Write it in em, as the default does",
    ])
    expect(
      ruleMessages(scaledSize, theme("    --ui-card-padding: 24px;")),
    ).toEqual([expect.not.stringContaining("/ <")])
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
        "    --ui-button-padding-inline: calc(1ex + 2px);",
        "    --ui-button-padding-inline: var(--brand-padding);",
        "    --ui-dialog-max-inline-size: 500px;",
        "    --ui-drawer-block-size: 600px;",
        "    --ui-kbd-font-size: 12px;",
        "    --ui-font-size-400: 1.25rem;",
        "    --ui-font-size-h4: calc(var(--ui-font-size-400) * var(--ui-font-scale));",
        "    --ui-font-size-h4: var(--ui-font-size-large);",
      ].flatMap((line) => flagged(scaledSize, theme(line))),
    ).toEqual([])
  })
})
