import { describe, expect, test } from "vitest"
import {
  blankComments,
  calls,
  fallbackChain,
  isRootSelector,
  outranks,
  ruleSelectors,
  scanStylesheet,
  specificity,
  subjectClasses,
  subjectOf,
  tidy,
  varOf,
} from "../../packages/opui/bin/stylesheet.mjs"

const ROOT = {
  contrast: false,
  contrastBy: [],
  dark: false,
  media: [],
  print: false,
  rtl: false,
  styles: [],
  supportsNot: [],
}

describe("blankComments", () => {
  test("blanks each comment but its line breaks, and keeps a comment marker in a string", () => {
    expect(blankComments('a /* b\nc */ d "/* e */"')).toBe(
      'a     \n     d "/* e */"',
    )
  })
})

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
  const { blocks, comments, declarations, reads } = scanStylesheet(panel)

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
      start: panel.indexOf("var(\n"),
      token: "--ui-panel-bg-color",
    })
    expect(
      reads.filter(({ kind, start }) => !panel.startsWith(`${kind}(`, start)),
    ).toEqual([])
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
        start: 11,
        token: "--ui-x",
        value: "on",
      },
      {
        call: "style(--ui-y)",
        kind: "style",
        line: 1,
        start: 33,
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
      @media (prefers-contrast: more) {
        .ui-contrast-more { --a: media-and-class; }
      }
      @media not (prefers-color-scheme: dark) { :where(html) { --a: not-dark; } }
      @media not all and (prefers-contrast: more) { :where(html) { --a: not-more; } }
      :where(.ui-dark-sidebar, .ui-contrast-more-note) { --a: look-alike; }
      :where(html) { --a: root-again; }
    `).declarations.map(({ scope, value }) => [value, scope])
    expect(scopes).toEqual([
      ["root", ROOT],
      ["dark-class", { ...ROOT, dark: true }],
      ["not-every-selector", ROOT],
      ["dark-media", { ...ROOT, dark: true }],
      ["contrast-class", { ...ROOT, contrast: true, contrastBy: ["class"] }],
      ["contrast-media", { ...ROOT, contrast: true, contrastBy: ["media"] }],
      [
        "contrast-query",
        {
          ...ROOT,
          contrast: true,
          contrastBy: ["style"],
          styles: [{ token: "--ui-contrast", value: "more" }],
        },
      ],
      ["print", { ...ROOT, print: true }],
      ["wide", { ...ROOT, media: ["(min-width: 40em)"] }],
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
      [
        "dark-contrast",
        { ...ROOT, contrast: true, contrastBy: ["media"], dark: true },
      ],
      [
        "media-and-class",
        { ...ROOT, contrast: true, contrastBy: ["media", "class"] },
      ],
      ["not-dark", { ...ROOT, media: ["not (prefers-color-scheme: dark)"] }],
      [
        "not-more",
        { ...ROOT, media: ["not all and (prefers-contrast: more)"] },
      ],
      ["look-alike", ROOT],
      ["root-again", ROOT],
    ])
  })

  test("lists every block with the line it opens on and its rules, its own last", () => {
    expect(blocks).toEqual([
      { line: 1, rules: ["@layer components.root"] },
      { line: 2, rules: ["@layer components.root", ":where(.ui-panel)"] },
      {
        line: 16,
        rules: [
          "@layer components.root",
          ":where(.ui-panel)",
          "@container style(--ui-panel-title-font-size)",
        ],
      },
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

describe("selectors", () => {
  test("the subject is the compound after the last combinator, outside parentheses, brackets and quotes", () => {
    expect(subjectOf(".a .b > .c")).toBe(".c")
    expect(subjectOf(".a:is(.b .c)")).toBe(".a:is(.b .c)")
    expect(subjectOf('.a[data-x="a b"]')).toBe('.a[data-x="a b"]')
    expect(subjectOf(".a ~ .b + .c.d")).toBe(".c.d")
  })

  test("the subject's classes include the classes every :is() or :where() alternative requires", () => {
    expect(subjectClasses(".toolbar .ui-button:hover")).toEqual(["ui-button"])
    expect(subjectClasses(".ui-button.ui-critical")).toEqual([
      "ui-button",
      "ui-critical",
    ])
    expect(subjectClasses(":where(.ui-button.ui-x, .ui-button.ui-y)")).toEqual([
      "ui-button",
    ])
    expect(subjectClasses(":is(.ui-button, .ui-chip)")).toEqual([])
    expect(subjectClasses(".ui-button:not(.ui-chip)")).toEqual(["ui-button"])
    expect(subjectClasses('.x[class~=".ui-button"]')).toEqual(["x"])
    expect(subjectClasses(".ui-button::before")).toEqual([])
    expect(subjectClasses(".ui-button > *")).toEqual([])
  })

  test("a root selector is one compound that names html or :root", () => {
    expect(
      [
        "html",
        ":root",
        "html:not(.ui-contrast-normal)",
        ":where(html)",
        "html.ui-dark",
      ].map(isRootSelector),
    ).toEqual([true, true, true, true, true])
    expect(
      [
        "html .ui-scope",
        ".ui-scope",
        ":where(html, .ui-scope)",
        "body",
        ".html",
      ].map(isRootSelector),
    ).toEqual([false, false, false, false, false])
  })

  test("resolves nesting, & and @scope into the selectors a declaration applies to", () => {
    expect(ruleSelectors([":where(html, .ui-scope)"])).toEqual([
      "html",
      ".ui-scope",
    ])
    expect(ruleSelectors([".toolbar", "& .ui-button:hover"])).toEqual([
      ".toolbar .ui-button:hover",
    ])
    expect(ruleSelectors([".ui-button", ".toolbar &"])).toEqual([
      ".toolbar .ui-button",
    ])
    expect(ruleSelectors([".a, .b", ".c"])).toEqual([".a .c", ".b .c"])
    expect(
      ruleSelectors([
        "@layer theme.custom",
        "html",
        "@media (prefers-contrast: more)",
        "&, & .ui-scope",
      ]),
    ).toEqual(["html", "html .ui-scope"])
    expect(ruleSelectors(["@scope (.card)", ":scope > .ui-button"])).toEqual([
      ".card > .ui-button",
    ])
    expect(ruleSelectors(["@scope (.card)", ".ui-button"])).toEqual([
      ".card .ui-button",
    ])
    expect(ruleSelectors(["@media (min-width: 40em)"])).toEqual([])
  })
})

describe("the cascade", () => {
  test("names each layer in the order it first appears, with its parents, and puts each declaration in its layer", () => {
    const { declarations, layers } = scanStylesheet(`
      @layer theme.custom, utils;
      @layer theme {
        @layer base { :root { --a: base; } }
        :root { --a: theme; }
      }
      @layer { :root { --a: anonymous; } }
      :root { --a: unlayered; }
    `)
    expect(layers).toEqual([
      "theme",
      "theme.custom",
      "utils",
      "theme.base",
      "(anonymous 1)",
    ])
    expect(declarations.map(({ layer, value }) => [value, layer])).toEqual([
      ["base", "theme.base"],
      ["theme", "theme"],
      ["anonymous", "(anonymous 1)"],
      ["unlayered", undefined],
    ])
  })

  test.each([
    ["html", [0, 0, 1]],
    [":root", [0, 1, 0]],
    [":where(html, .ui-scope)", [0, 0, 0]],
    [":is(.a, #b) .c", [1, 1, 0]],
    ["a:not(.b, .c .d)", [0, 2, 1]],
    ['.x[data-y="a.b"]::before', [0, 2, 1]],
    ["li:nth-child(2n of .x)", [0, 2, 1]],
    ["html:not(.ui-contrast-normal) .ui-scope", [0, 2, 1]],
  ])("%s has the specificity %o", (selector, expected) => {
    expect(specificity(selector)).toEqual(expected)
  })

  test("samples a declaration must outrank and must not", () => {
    const pair = (css: string) => {
      const { declarations, layers } = scanStylesheet(css)
      return outranks(declarations[1], declarations[0], layers)
    }
    expect(
      [
        ":where(html) { --a: 1; } :where(.x) { --a: 2; }",
        "@layer a, b; @layer a { :root { --a: 1; } } @layer b { :where(.x) { --a: 2; } }",
        "@layer a { :root { --a: 1; } } :where(.x) { --a: 2; }",
        "@layer a { @layer b { :root { --a: 1; } } :where(.x) { --a: 2; } }",
        ":root { --a: 1; } .x:is(html, .y) { --a: 2; }",
        ".x { --a: 1 !important; } @layer a { :where(.y) { --a: 2 !important; } }",
        ":where(html) { --a: 1; } .x { & { --a: 2; } }",
      ].map(pair),
    ).toEqual(Array.from({ length: 7 }, () => true))
    expect(
      [
        ":root { --a: 1; } :where(.x) { --a: 2; }",
        "@layer b, a; @layer a { :root { --a: 1; } } @layer b { .x .y { --a: 2; } }",
        ":where(.x) { --a: 1; } @layer a { .x .y { --a: 2; } }",
        "@layer a { :root { --a: 1; } @layer b { .x .y { --a: 2; } } }",
        ".x, #y { --a: 1; } .x.z { --a: 2; }",
        ":where(.x) { --a: 1 !important; } .y { --a: 2; }",
        "@layer a { .x { --a: 1 !important; } } :where(.y) { --a: 2 !important; }",
        "@scope (.card) { .x { --a: 1; } } :where(.card) .x { --a: 2; }",
      ].map(pair),
    ).toEqual(Array.from({ length: 8 }, () => false))
  })
})

test("tidy collapses whitespace around parentheses and commas, and leaves strings alone", () => {
  expect(tidy(' var( --a ,\n  "x ,  y" ) ')).toBe('var(--a, "x ,  y")')
  expect(tidy("light-dark(red,blue )")).toBe("light-dark(red, blue)")
})
