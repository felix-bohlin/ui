import { describe, expect, test } from "vitest"
import { exampleTheme } from "../../src/utils/example-themes"
import { exportCss } from "../../src/utils/theme"
import { imageColor, parsePaste } from "../../src/utils/theme-import"

describe("parsePaste", () => {
  test("is nothing for empty or plain text", () => {
    expect(parsePaste("")).toEqual({ kind: "none" })
    expect(parsePaste("hello there")).toEqual({ kind: "none" })
  })

  test("reads hex, rgb and oklch colors in order, once each", () => {
    expect(
      parsePaste(
        "Brand #0af, then rgb(10, 20, 30) and oklch(0.6 0.1 200) #0af",
      ),
    ).toEqual({
      colors: ["#00aaff", "rgb(10, 20, 30)", "oklch(0.6 0.1 200)"],
      kind: "colors",
    })
  })

  test("reads the tokens of a theme.css and keeps unsafe ones out", () => {
    const paste = parsePaste(`
      @layer theme.custom {
        :where(html, .ui-scope, .ui-contrast-more) {
          --ui-radius: 1rem;
          --ui-font-family-body: "DM Sans", sans-serif;
          --ui-shadow-elevated: url(evil);
          --not-ours: 1;
        }
      }`)
    expect(paste).toEqual({
      kind: "css",
      theme: {
        preset: null,
        tokens: {
          "--ui-font-family-body": '"DM Sans", sans-serif',
          "--ui-radius": "1rem",
        },
      },
    })
  })

  test("reads a last declaration that has no semicolon", () => {
    expect(parsePaste(":root{--ui-radius:1rem;--ui-space-scale:1.1}")).toEqual({
      kind: "css",
      theme: {
        preset: null,
        tokens: { "--ui-radius": "1rem", "--ui-space-scale": "1.1" },
      },
    })
    expect(parsePaste("--ui-radius: 0")).toEqual({
      kind: "css",
      theme: { preset: null, tokens: { "--ui-radius": "0" } },
    })
  })

  test("reads an export back without the values it sets under more contrast", () => {
    const tokens = {
      "--ui-focus-ring-width": "1px",
      "--ui-text-subtle": "oklch(0.68 0 0)",
    }
    expect(parsePaste(exportCss({ preset: null, tokens }))).toEqual({
      kind: "css",
      theme: { preset: null, tokens },
    })
  })

  test("reads an exported brand color back with its hue", () => {
    const tokens = {
      "--ui-palette-source": "oklch(0.6 0.15 30)",
      "--ui-radius": "1rem",
    }
    expect(parsePaste(exportCss({ preset: null, tokens }))).toEqual({
      kind: "css",
      theme: { preset: null, tokens },
    })
  })

  test("reads a dark line into the dark side of a color, and names one it leaves out because the builder holds no dark side for it", () => {
    expect(
      parsePaste(`
        :root {
          --ui-primary: oklch(0.5 0.2 250);
          --ui-radius: 4px;
          --ui-surface: light-dark(oklch(1 0 0), oklch(0.2 0 0));
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --ui-primary: oklch(0.7 0.15 250);
            --ui-radius: 8px;
            --ui-text: oklch(0.9 0 0);
          }
        }
        .ui-dark { --ui-surface: light-dark(oklch(0.9 0 0), oklch(0.1 0 0)); }
        @media print { :root { --ui-surface: oklch(1 0 0); } }`),
    ).toEqual({
      darkLeftOut: ["--ui-radius", "--ui-text"],
      kind: "css",
      theme: {
        preset: null,
        tokens: {
          "--ui-primary": "light-dark(oklch(0.5 0.2 250), oklch(0.7 0.15 250))",
          "--ui-radius": "4px",
          "--ui-surface": "light-dark(oklch(1 0 0), oklch(0.1 0 0))",
        },
      },
    })
  })

  test("recognizes an export built on a preset", () => {
    const paste = parsePaste(
      exportCss({ preset: "material", tokens: { "--ui-radius": "0" } }),
    )
    expect(paste).toEqual({
      kind: "css",
      theme: { preset: "material", tokens: { "--ui-radius": "0" } },
    })
    expect(parsePaste(exampleTheme("shadcn")!.css)).toEqual({
      kind: "css",
      theme: { preset: "shadcn", tokens: {} },
    })
  })
})

describe("imageColor", () => {
  const pixels = (colors: [number, number, number][], each = 1) =>
    colors.flatMap((rgb) =>
      Array(each)
        .fill([...rgb, 255])
        .flat(),
    )

  test("takes the dominant saturated hue and ignores grays", () => {
    const color = imageColor(
      pixels([[200, 200, 200]], 50).concat(
        pixels([[30, 90, 220]], 10),
        pixels([[220, 40, 40]], 3),
      ),
    )
    expect(color).toMatch(/^oklch\(0\.\d+ 0\.\d+ 2[5-7]\d(\.\d+)?\)$/)
  })

  test("is null for a gray image", () => {
    expect(imageColor(pixels([[128, 128, 128]], 20))).toBeNull()
  })

  test("skips transparent pixels", () => {
    const data = [220, 40, 40, 0, 30, 90, 220, 255]
    expect(imageColor(data)).toMatch(/ 2[5-7]\d(\.\d+)?\)$/)
  })
})
