import { describe, expect, test } from "vitest"
import {
  calls,
  fallbackChain,
  scanStylesheet,
  tidy,
  varOf,
} from "../../packages/opui/bin/stylesheet.mjs"

const ROOT = {
  contrast: false,
  dark: false,
  print: false,
  rtl: false,
  styles: [],
  supportsNot: [],
}

describe("calls", () => {
  test("finds every call with its start, past nesting, quotes and longer names", () => {
    expect(
      calls(
        'min(var(--a, var(--b, 1px)), 2px) "var(--c)" font-style(x) style(--d: var(--e))',
        ["style", "var"],
      ),
    ).toEqual([
      { call: "var(--a, var(--b, 1px))", name: "var", start: 4 },
      { call: "var(--b, 1px)", name: "var", start: 13 },
      { call: "style(--d: var(--e))", name: "style", start: 59 },
      { call: "var(--e)", name: "var", start: 70 },
    ])
  })
})

describe("scanStylesheet", () => {
  const panel = `@layer components.root {
  :where(.ui-panel) {
    /* var(--ui-panel-padding, 0px) in a comment is no read */
    --_bg-color: var(
      --ui-panel-bg-color,
      var(--ui-surface-overlay, var(--ui-surface-raised))
    );
    --_padding: var(--ui-panel-padding,var(--ui-space-4));
    --_title: "var(--ui-panel-gap, 0px); }";
    anchor-name: --ui-panel-anchor;
    padding-block: var(
      --ui-panel-padding-block,
      var(--ui-panel-padding, var(--ui-space-4))
    ) !important;

    @container style(--ui-panel-title-font-size) {
      font-size: var(--ui-panel-title-font-size);
    }
  }
}
`
  const { comments, declarations, reads } = scanStylesheet(panel)

  test("reads var() and style() calls at their own line, not in comments, strings or dashed idents", () => {
    expect(
      reads.map((read) => [
        read.line,
        read.call,
        read.kind === "var" ? read.chain : read.value,
      ]),
    ).toEqual([
      [
        4,
        "var(--ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised)))",
        ["--ui-surface-overlay", "--ui-surface-raised"],
      ],
      [
        6,
        "var(--ui-surface-overlay, var(--ui-surface-raised))",
        ["--ui-surface-raised"],
      ],
      [6, "var(--ui-surface-raised)", []],
      [8, "var(--ui-panel-padding, var(--ui-space-4))", ["--ui-space-4"]],
      [8, "var(--ui-space-4)", []],
      [
        11,
        "var(--ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)))",
        ["--ui-panel-padding", "--ui-space-4"],
      ],
      [13, "var(--ui-panel-padding, var(--ui-space-4))", ["--ui-space-4"]],
      [13, "var(--ui-space-4)", []],
      [16, "style(--ui-panel-title-font-size)", undefined],
      [17, "var(--ui-panel-title-font-size)", []],
    ])
    expect(reads[0]).toEqual({
      call: "var(--ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised)))",
      chain: ["--ui-surface-overlay", "--ui-surface-raised"],
      fallback: "var(--ui-surface-overlay, var(--ui-surface-raised))",
      kind: "var",
      line: 4,
      token: "--ui-panel-bg-color",
    })
  })

  test("reads the token and value a style() query tests, and skips a style() without one", () => {
    expect(
      scanStylesheet(
        "@container style(--ui-x: on) and style(--ui-y) and style(--ui-z, 1) {}",
      ).reads,
    ).toEqual([
      {
        call: "style(--ui-x: on)",
        kind: "style",
        line: 1,
        token: "--ui-x",
        value: "on",
      },
      {
        call: "style(--ui-y)",
        kind: "style",
        line: 1,
        token: "--ui-y",
        value: undefined,
      },
    ])
  })

  test("reads declarations with their rules, collapsed value, !important and source range", () => {
    expect(
      declarations.map(
        ({ end, important, line, property, rules, start, value }) => [
          line,
          property,
          value,
          important,
          rules.at(-1),
          panel.slice(start, end).split("\n")[0],
        ],
      ),
    ).toEqual([
      [
        4,
        "--_bg-color",
        "var( --ui-panel-bg-color, var(--ui-surface-overlay, var(--ui-surface-raised)) )",
        false,
        ":where(.ui-panel)",
        "--_bg-color: var(",
      ],
      [
        8,
        "--_padding",
        "var(--ui-panel-padding,var(--ui-space-4))",
        false,
        ":where(.ui-panel)",
        "--_padding: var(--ui-panel-padding,var(--ui-space-4))",
      ],
      [
        9,
        "--_title",
        '"var(--ui-panel-gap, 0px); }"',
        false,
        ":where(.ui-panel)",
        '--_title: "var(--ui-panel-gap, 0px); }"',
      ],
      [
        10,
        "anchor-name",
        "--ui-panel-anchor",
        false,
        ":where(.ui-panel)",
        "anchor-name: --ui-panel-anchor",
      ],
      [
        11,
        "padding-block",
        "var( --ui-panel-padding-block, var(--ui-panel-padding, var(--ui-space-4)) )",
        true,
        ":where(.ui-panel)",
        "padding-block: var(",
      ],
      [
        17,
        "font-size",
        "var(--ui-panel-title-font-size)",
        false,
        "@container style(--ui-panel-title-font-size)",
        "font-size: var(--ui-panel-title-font-size)",
      ],
    ])
    expect(declarations[0].rules).toEqual([
      "@layer components.root",
      ":where(.ui-panel)",
    ])
  })

  test("reads a declaration outside any rule and one without a semicolon", () => {
    expect(
      scanStylesheet("--ui-radius: 0; --ui-space-scale:1.1").declarations.map(
        ({ property, rules, value }) => [property, value, rules],
      ),
    ).toEqual([
      ["--ui-radius", "0", []],
      ["--ui-space-scale", "1.1", []],
    ])
  })

  test("gives every declaration the scope it applies in", () => {
    const scopes = scanStylesheet(`
      :where(html) { --a: root; }
      :where(html.ui-dark, .ui-dark .ui-scope) { --a: dark-class; }
      :where(html:not(.ui-dark), .ui-dark .ui-scope) { --a: not-every-selector; }
      @media (prefers-color-scheme: dark) { :where(html) { --a: dark-media; } }
      :where(.ui-contrast-more) { --a: contrast-class; }
      @media (prefers-contrast: more) { :where(html) { --a: contrast-media; } }
      .x { @container style(--ui-contrast: more) { --a: contrast-query; } }
      @media only print { :where(html) { --a: print; } }
      @media (min-width: 40em) { :where(html) { --a: wide; } }
      :where(html:dir(rtl)) { --a: rtl; }
      @supports not (color: oklch(0 0 0)) { :where(html) { --a: supports-not; } }
      @supports (color: oklch(0 0 0)) { :where(html) { --a: supports; } }
      @container style(--ui-x: on) and style(--ui-y) { .x { --a: style-query; } }
      @media (prefers-color-scheme: dark) {
        @media (prefers-contrast: more) { :where(html) { --a: dark-contrast; } }
      }
      :where(html) { --a: root-again; }
    `).declarations.map(({ scope, value }) => [value, scope])
    expect(scopes).toEqual([
      ["root", ROOT],
      ["dark-class", { ...ROOT, dark: true }],
      ["not-every-selector", ROOT],
      ["dark-media", { ...ROOT, dark: true }],
      ["contrast-class", { ...ROOT, contrast: true }],
      ["contrast-media", { ...ROOT, contrast: true }],
      [
        "contrast-query",
        {
          ...ROOT,
          contrast: true,
          styles: [{ token: "--ui-contrast", value: "more" }],
        },
      ],
      ["print", { ...ROOT, print: true }],
      ["wide", ROOT],
      ["rtl", { ...ROOT, rtl: true }],
      ["supports-not", { ...ROOT, supportsNot: ["(color: oklch(0 0 0))"] }],
      ["supports", ROOT],
      [
        "style-query",
        {
          ...ROOT,
          styles: [
            { token: "--ui-x", value: "on" },
            { token: "--ui-y", value: undefined },
          ],
        },
      ],
      ["dark-contrast", { ...ROOT, contrast: true, dark: true }],
      ["root-again", ROOT],
    ])
  })

  test("keeps the comments with their line and the rules around them", () => {
    expect(comments).toEqual([
      {
        line: 3,
        rules: ["@layer components.root", ":where(.ui-panel)"],
        scope: ROOT,
        text: " var(--ui-panel-padding, 0px) in a comment is no read ",
      },
    ])
  })
})

describe("varOf and fallbackChain", () => {
  test.each([
    ["0px", ["0px"]],
    ["var(--ui-space-4)", ["--ui-space-4"]],
    [
      "var(--ui-surface-overlay, var(--ui-surface-raised))",
      ["--ui-surface-overlay", "--ui-surface-raised"],
    ],
    ["var( --a ,\n  1px )", ["--a", "1px"]],
    ["min(80dvb, 650px)", ["min(80dvb, 650px)"]],
    ["var(--a, 1px) var(--b, 2px)", ["var(--a, 1px) var(--b, 2px)"]],
  ])("the fallback %s chains %o", (value, chain) => {
    expect(fallbackChain(value)).toEqual(chain)
  })

  test("reads a value that is one var() call, and nothing else", () => {
    expect(varOf("var(--a, var(--b, 1px))")).toEqual({
      chain: ["--b", "1px"],
      fallback: "var(--b, 1px)",
      token: "--a",
    })
    expect(varOf("var(--a)")).toEqual({
      chain: [],
      fallback: undefined,
      token: "--a",
    })
    expect(varOf("var(--a, 1px) var(--b, 2px)")).toBeUndefined()
    expect(varOf("calc(var(--a) * 2)")).toBeUndefined()
  })
})

test("tidy collapses whitespace around parentheses and commas, and leaves strings alone", () => {
  expect(tidy(' var( --a ,\n  "x ,  y" ) ')).toBe('var(--a, "x ,  y")')
  expect(tidy("light-dark(red,blue )")).toBe("light-dark(red, blue)")
})
