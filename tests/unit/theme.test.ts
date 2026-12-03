import { describe, expect, test } from "vitest"
import tokensJson from "../../packages/opui/tokens.json" with { type: "json" }
import { colorToOklch } from "../../src/utils/color-utils"
import { exampleTheme } from "../../src/utils/example-themes"
import {
  BRAND_SWATCHES,
  CORNER_TOKENS,
  LAYERS,
  PLACEHOLDER_CSS,
  cornersOf,
  cornersTokens,
  cornersUpdate,
  customCss,
  exportCss,
  migrateLegacy,
  normalizeTheme,
  presetBrand,
} from "../../src/utils/theme"

describe("customCss", () => {
  test("is empty without tokens", () => {
    expect(customCss({})).toBe("")
  })

  test("writes sorted tokens to every scope in the theme.custom layer", () => {
    expect(customCss({ "--ui-radius": "1rem", "--ui-density": "0.9" }))
      .toBe(`@layer theme.custom {
  :where(html, .ui-scope, .ui-contrast-more) {
    --ui-density: 0.9;
    --ui-radius: 1rem;
  }
}
`)
  })

  test("hands contrast-sensitive roles back under more contrast", () => {
    const css = customCss({
      "--ui-radius": "1rem",
      "--ui-text-subtle": "oklch(0.68 0 0)",
    })
    expect(css).toContain("@media (prefers-contrast: more)")
    expect(css).toContain(
      ":where(.ui-contrast-more, .ui-contrast-more .ui-scope) {\n    --ui-text-subtle: revert-layer;\n  }",
    )
    expect(css.match(/--ui-radius/g)).toHaveLength(1)
  })

  test("keeps a user's focus ring width under more contrast, at least as wide as theme.css's there", () => {
    const more =
      tokensJson["focus-ring"]["ui-focus-ring-width"].$extensions.opui.modes[
        "more-contrast"
      ]
    const wide = customCss({ "--ui-focus-ring-width": "5px" })
    expect(wide).not.toContain("revert-layer")
    expect(wide).toContain(
      `:where(.ui-contrast-more, .ui-contrast-more .ui-scope) {\n    --ui-focus-ring-width: max(5px, ${more});\n  }`,
    )
    expect(customCss({ "--ui-focus-ring-width": "1px" })).toContain(
      `@media (prefers-contrast: more) {\n    :where(\n      html:not(.ui-contrast-normal),\n      html:not(.ui-contrast-normal) .ui-scope\n    ) {\n      --ui-focus-ring-width: max(1px, ${more});`,
    )
  })
})

describe("exportCss", () => {
  test("gives a placeholder for the default theme", () => {
    expect(exportCss({ preset: null, tokens: {} })).toBe(PLACEHOLDER_CSS)
  })

  test("starts with the layer order without a preset", () => {
    expect(exportCss({ preset: null, tokens: { "--ui-radius": "0" } })).toMatch(
      new RegExp(`^${LAYERS.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`),
    )
  })

  test("puts the user tokens after the preset", () => {
    const css = exportCss({
      preset: "material",
      tokens: { "--ui-radius": "0" },
    })
    expect(css.startsWith(exampleTheme("material")!.css.trimEnd())).toBe(true)
    expect(css.trimEnd().endsWith("--ui-radius: 0;\n  }\n}")).toBe(true)
  })

  test("imports a web font from Fontsource before the layers", () => {
    const css = exportCss({
      preset: null,
      tokens: {
        "--ui-font-family-heading": '"Playfair Display", Georgia, serif',
      },
    })
    expect(css.startsWith("@import url(")).toBe(true)
    expect(css).toContain("fontsource/css/playfair-display@latest/700.css")
    expect(css.indexOf("@layer")).toBeGreaterThan(css.lastIndexOf("@import"))
  })

  test("names no import for a bundled or system font", () => {
    expect(
      exportCss({
        preset: null,
        tokens: { "--ui-font-family-body": '"DM Sans", Avenir, sans-serif' },
      }),
    ).not.toContain("@import")
    expect(
      exportCss({
        preset: null,
        tokens: { "--ui-font-family-body": "system-ui" },
      }),
    ).not.toContain("@import")
  })
})

describe("normalizeTheme", () => {
  test("drops unknown presets and anything that is not a --ui- token", () => {
    expect(
      normalizeTheme({
        preset: "nope",
        tokens: { "--ui-radius": "1rem", "--x": "1", "--ui-empty": " " },
      }),
    ).toEqual({ preset: null, tokens: { "--ui-radius": "1rem" } })
    expect(normalizeTheme("junk")).toEqual({ preset: null, tokens: {} })
  })

  test("drops values that could break out of the generated rule", () => {
    expect(
      normalizeTheme({
        preset: null,
        tokens: {
          "--ui-radius": "1rem",
          "--ui-surface": "red; } body { color: red",
          "--ui-text": "url(https://example.com)",
          "--ui-font-family-body": '"DM Sans", sans-serif',
          "--ui-shadow-control": "var(--x",
        },
      }).tokens,
    ).toEqual({
      "--ui-font-family-body": '"DM Sans", sans-serif',
      "--ui-radius": "1rem",
    })
  })

  test("keeps an SVG data URI on an icon token and nothing else that loads a URL", () => {
    const icon = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M0 0'/%3E%3C/svg%3E")`
    expect(
      normalizeTheme({
        preset: null,
        tokens: {
          "--ui-icon-check": icon,
          "--ui-icon-close": 'url("https://example.com/x.svg")',
          "--ui-icon-info": `url("data:image/svg+xml,%3Csvg%3E"); } body { color: red`,
          "--ui-icon-warning": `url("data:image/svg+xml,a"b")`,
          "--ui-surface": icon,
        },
      }).tokens,
    ).toEqual({ "--ui-icon-check": icon })
  })

  test("renames the tokens a theme saved from a release candidate may hold, keeping a value set under the new name", () => {
    expect(
      normalizeTheme({
        preset: null,
        tokens: {
          "--ui-code-bg-alpha-dark": "8%",
          "--ui-code-bg-alpha-light": "10%",
          "--ui-code-bg-strength-light": "14%",
          "--ui-drawer-handle-border-color": "oklch(0.5 0 0)",
          "--ui-drawer-radius": "0px",
          "--ui-field-invalid-helper-font-weight": "700",
          "--ui-radius": "1rem",
        },
      }).tokens,
    ).toEqual({
      "--ui-code-bg-strength-dark": "8%",
      "--ui-code-bg-strength-light": "14%",
      "--ui-drawer-block-radius": "0px",
      "--ui-drawer-handle-bg-color": "oklch(0.5 0 0)",
      "--ui-field-helper-invalid-font-weight": "700",
      "--ui-radius": "1rem",
    })
  })
})

describe("migrateLegacy", () => {
  const storage =
    (values: Record<string, unknown>) =>
    (key: string): unknown =>
      values[key] ?? null

  test("returns null when nothing was stored", () => {
    expect(migrateLegacy(storage({}))).toBeNull()
  })

  test("keeps the preset and turns the palette primitives into a source", () => {
    expect(
      migrateLegacy(
        storage({
          "opui-custom-theme-light": {
            "--ui-palette-chroma": "0.5",
            "--ui-palette-hue": "20",
            "--ui-radius": "0",
            "enable-grays": "false",
          },
          "opui-example-theme": "material",
        }),
      ),
    ).toEqual({
      preset: "material",
      tokens: {
        "--ui-palette-source": "oklch(58% 0.105 20)",
        "--ui-primary-source":
          "light-dark(var(--ui-color-9), var(--ui-color-6))",
        "--ui-radius": "0",
      },
    })
  })
})

describe("migrateLegacy fallbacks", () => {
  test("reads a dark-only config and maps old size tokens to rem", () => {
    expect(
      migrateLegacy((key) =>
        key === "opui-custom-theme-dark"
          ? { "--ui-button-radius": "var(--radius-2)", "--ui-radius": "1rem" }
          : null,
      ),
    ).toEqual({
      preset: null,
      tokens: { "--ui-button-radius": "0.5rem", "--ui-radius": "1rem" },
    })
  })

  test("renames the tokens renamed since a release candidate", () => {
    expect(
      migrateLegacy((key) =>
        key === "opui-custom-theme"
          ? { "--ui-code-bg-alpha-dark": "8%", "--ui-radius": "1rem" }
          : null,
      ),
    ).toEqual({
      preset: null,
      tokens: { "--ui-code-bg-strength-dark": "8%", "--ui-radius": "1rem" },
    })
  })
})

describe("corners", () => {
  test("round-trips every option and reports the preset and custom states", () => {
    expect(cornersOf({})).toBeNull()
    const tokens = Object.fromEntries(
      Object.entries(cornersTokens("1rem")).filter(
        (entry): entry is [string, string] => entry[1] !== null,
      ),
    )
    expect(Object.keys(tokens)).toEqual(CORNER_TOKENS)
    expect(cornersOf(tokens)).toBe("1rem")
    expect(cornersOf({ ...tokens, "--ui-button-radius": "2rem" })).toBe(
      "custom",
    )
    expect(
      Object.values(cornersTokens(null)).every((value) => value === null),
    ).toBe(true)
  })
})

describe("cornersUpdate", () => {
  test("keeps component radii the user set to their own value", () => {
    const update = cornersUpdate(
      { "--ui-button-radius": "var(--ui-radius)", "--ui-chip-radius": "2rem" },
      "0",
    )
    expect(update["--ui-radius"]).toBe("0")
    expect(update["--ui-button-radius"]).toBe("var(--ui-radius)")
    expect("--ui-chip-radius" in update).toBe(false)
  })
})

describe("brand", () => {
  test("swatches run in ascending hue", () => {
    const hues = BRAND_SWATCHES.map((swatch) => colorToOklch(swatch.value)!.H)
    expect(hues).toEqual(hues.toSorted((a, b) => a - b))
  })

  test("presetBrand reads the example theme's brand", () => {
    expect(presetBrand(null)).toBeUndefined()
    expect(presetBrand("bootstrap")).toBe("oklch(0.578 0.228 260)")
    expect(presetBrand("brutalist")).toBe("oklch(0.675 0.1725 259.5)")
    expect(presetBrand("material")).toBe(
      "light-dark(oklch(0.496 0.13 294), oklch(from oklch(0.496 0.13 294) 0.835 0.095 calc(h + 4)))",
    )
    expect(presetBrand("shadcn")).toBe(
      "light-dark(oklch(0.205 0 0), oklch(0.922 0 0))",
    )
  })
})
