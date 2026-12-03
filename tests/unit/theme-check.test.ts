import { readFileSync, readdirSync } from "node:fs"
import { describe, expect, test } from "vitest"
import {
  checkTheme,
  packageThemeRules,
  themeRules,
} from "../../packages/opui/bin/check-theme.mjs"
import { generate, stylesheets } from "../../scripts/build-tokens.mjs"

const rules = themeRules({
  tokens: JSON.parse(
    generate({
      read: (file: string) => readFileSync(file, "utf8"),
      sheets: stylesheets(),
    }).outputs.get("packages/opui/tokens.json")!,
  ),
})

const theme = (declarations: string) =>
  `@layer theme.custom {\n  :where(html) {\n${declarations}\n  }\n}`

const messages = (css: string) =>
  checkTheme(css, rules).problems.map(({ message }) => message)

describe("theme check", () => {
  test("every example theme sets opui tokens, and each mode a value it has", () => {
    const themes = readdirSync("packages/opui/themes").filter((file) =>
      file.endsWith(".css"),
    )
    expect(themes.length).toBeGreaterThan(0)
    expect(
      themes.flatMap((file) =>
        checkTheme(
          readFileSync(`packages/opui/themes/${file}`, "utf8"),
          rules,
        ).problems.map(({ line, message }) => `${file}:${line}: ${message}`),
      ),
    ).toEqual([])
  })

  test("every token a Theme builder control writes is an opui token, and each mode a value it has", () => {
    const builder = [
      ...readFileSync("src/utils/theme-builder-controls.ts", "utf8").matchAll(
        /"(--ui-[\w-]+)":\s*"([^"]+)"/g,
      ),
    ]
    expect(builder.length).toBeGreaterThan(0)
    expect(
      messages(
        theme(
          builder.map(([, name, value]) => `${name}: ${value};`).join("\n"),
        ),
      ),
    ).toEqual([])
  })

  test("the modes are the options of the switch tokens in tokens.json", () => {
    expect(rules.modes.get("--ui-button-hover")).toEqual([
      "layer",
      "none",
      "shade",
      "shade-all",
    ])
    expect(rules.modes.get("--ui-control-disabled")).toEqual(["fade", "gray"])
    expect(rules.modes.get("--ui-contrast")).toEqual(["more", "normal"])
    expect(rules.modes.has("--ui-motion")).toBe(false)
    expect(rules.modes.has("--ui-anchor-position-area")).toBe(false)
    expect([...rules.modes.keys()]).toEqual([...rules.modes.keys()].toSorted())
  })

  test("samples the modes rule must read: a switch token's options, sorted", () => {
    const sample = themeRules({
      tokens: {
        x: {
          "ui-x-gap": {
            $extensions: { opui: { cssVar: "--ui-x-gap", kind: "optional" } },
          },
          "ui-x-hover": {
            $extensions: {
              opui: {
                cssVar: "--ui-x-hover",
                kind: "switch",
                options: ["shade", "none"],
              },
            },
          },
          "ui-x-space": {
            $deprecated: "Renamed to --ui-x-gap",
            $extensions: {
              opui: {
                cssVar: "--ui-x-space",
                kind: "renamed",
                renamedTo: "--ui-x-gap",
              },
            },
          },
        },
      },
    })
    expect([...sample.modes]).toEqual([["--ui-x-hover", ["none", "shade"]]])
    expect([...sample.names]).toEqual(["--ui-x-gap", "--ui-x-hover"])
    expect([...sample.renamed]).toEqual([["--ui-x-space", "--ui-x-gap"]])
  })

  test("the command's rules, read from the package, flag the same samples", () => {
    const css = theme(
      "    --ui-buton-hover: shade-all;\n    --ui-button-edge: shaed;",
    )
    expect(checkTheme(css).problems).toEqual(checkTheme(css, rules).problems)
    expect(packageThemeRules().modes.get("--ui-button-edge")).toEqual([
      "none",
      "shade",
    ])
  })

  test("samples the theme check must flag", () => {
    expect(messages(theme("    --ui-buton-hover: shade-all;"))).toEqual([
      expect.stringContaining("Did you mean --ui-button-hover?"),
    ])
    expect(messages(theme("    --ui-button-edge: shaed;"))).toEqual([
      expect.stringContaining("--ui-button-edge: shaed matches no style query"),
    ])
    expect(messages(theme("    --ui-button-hover: Layer !important;"))).toEqual(
      [expect.stringContaining("It takes layer, none, shade or shade-all")],
    )
    expect(messages(theme("    --ui-color-17: oklch(0.5 0.1 250);"))).toEqual([
      expect.stringContaining("--ui-color-17 is no opui token"),
    ])
    expect(messages(theme("    --ui-drawer-radius: 0px;"))).toEqual([
      "--ui-drawer-radius is renamed to --ui-drawer-block-radius: set that instead, since no stylesheet reads --ui-drawer-radius any more",
    ])
    expect(
      messages(theme("    --ui-brand-accent: oklch(0.5 0.1 250);")),
    ).toEqual([expect.stringContaining("like --brand-")])
    expect(
      checkTheme(
        `:where(html) {\n  --ui-radius: 4px;\n\n  --ui-buton-hover: none;\n}`,
        rules,
      ).problems.map(({ line }) => line),
    ).toEqual([4])
  })

  test("samples the theme check must keep", () => {
    expect(
      checkTheme(
        theme(
          [
            "    --brand-accent: oklch(0.5 0.1 250);",
            "    --ui-button-edge: revert-layer;",
            "    --ui-button-edge: none !important;",
            "    --ui-button-hover: var(--brand-hover);",
            "    --ui-choice-checked: initial;",
            "    --ui-color-16: oklch(0.2 0.05 250);",
            '    --ui-icon-close: url("data:image/svg+xml,%3Csvg;%7B%7D%3C/svg%3E");',
            "    --ui-motion: 0.5;",
            "    --ui-primary: oklch(0.5 0.1 250);",
          ].join("\n"),
        ) +
          "\n@container style(--ui-buton-hover: x) {\n  .ui-button { --brand-accent: none; }\n}",
        rules,
      ),
    ).toEqual({ problems: [], tokens: 8 })
  })
})
