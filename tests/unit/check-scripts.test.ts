import { execFileSync, spawnSync } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import stylelint from "stylelint"
import { describe, expect, onTestFinished, test } from "vitest"
import { featureIds, patterns } from "../../packages/opui/scripts/features.mjs"
import {
  exceptionProblems,
  fallbackProblems,
  lackingIds,
  unusedSharedFeatures,
} from "../../scripts/check-browser-support.mjs"
import { findProblems } from "../../scripts/check-characters.mjs"
import { problems } from "../../scripts/check-commits.mjs"
import {
  checkClassOrder,
  checkClassPrefix,
  checkClient,
  checkContext,
  checkDestructuring,
  checkExampleClient,
  checkExampleWrapper,
  checkIndexSignature,
  checkTextSlotSpace,
  checkLoopKeys,
  checkModel,
  checkPropsType,
  checkProvide,
  checkReactExample,
  checkReactProps,
  checkRest,
  checkSolidProps,
  checkOptionalUndefined,
  checkSortedKeys,
  checkTypeNames,
  checkTypesImport,
  checkAstroClassLists,
  checkVueAttrs,
  emptyPropsType,
  vueClassOrder,
  withoutBoundBranches,
} from "../../scripts/check-components.mjs"
import { colorProblems } from "../../scripts/check-colors.mjs"
import {
  allowlistErrors,
  customProperties,
  literals,
  primitives,
} from "../../scripts/check-css-vars.mjs"
import { fileProblems } from "../../scripts/check-file.mjs"
import {
  frameworkIndex,
  indexProblems,
  readHeadings,
  readKeywords,
  readPage,
  readPreamble,
  readSections,
  slotText,
} from "../../scripts/generate-search-index.mjs"
import { localBaselines } from "../../scripts/check-screenshot-authors.mjs"
import { releasedApi } from "../../scripts/released-api.mjs"
import { sortSource } from "../../scripts/sort-css.mjs"
import logicalShorthands from "../../scripts/stylelint-logical-shorthands.mjs"
import {
  detectedFeatureIds,
  htmlFeatureIds,
} from "../../src/component-api/browser-features.mjs"
import { SHARED_FEATURES } from "../../src/utils/browser-support"

const EM_DASH = String.fromCodePoint(0x2014)
const MIDDLE_DOT = String.fromCodePoint(0x00b7)

describe("sort-css", () => {
  test("sorts declarations alphabetically, with --_motion first among the private ones", async () => {
    expect(
      await sortSource(
        "a.css",
        ".a {\n  --_size: 1;\n  --_accent: red;\n  --_motion: 1;\n  color: red;\n  background: blue;\n}\n",
      ),
    ).toBe(
      ".a {\n  --_motion: 1;\n  --_accent: red;\n  --_size: 1;\n  background: blue;\n  color: red;\n}\n",
    )
  })

  test("sorts the <style> blocks of a component and leaves the markup", async () => {
    const source =
      '---\nconst b = 1\n---\n<p style="color: red; background: blue">b</p>\n<style>\n  p {\n    color: red;\n    background: blue;\n  }\n</style>\n'
    expect(await sortSource("A.astro", source)).toBe(
      source.replace(
        "    color: red;\n    background: blue;",
        "    background: blue;\n    color: red;",
      ),
    )
  })

  test("leaves sorted CSS as it is", async () => {
    const sorted =
      ".a {\n  --_motion: 1;\n  --_accent: red;\n  background: blue;\n  color: red;\n}\n"
    expect(await sortSource("a.css", sorted)).toBe(sorted)
  })
})

describe("check-browser-support", () => {
  const samples: Record<string, string> = {
    "alt-text-generated-content": '.a::after { content: "*" / ""; }',
    "anchor-positioning": ".a { anchor-name: --a; }",
    attr: '.a { content: attr(data-label type(<string>), ""); }',
    "backdrop-filter": "::backdrop { backdrop-filter: blur(4px); }",
    "box-decoration-break": ".a { box-decoration-break: clone; }",
    "calc-size": ".a { block-size: calc-size(auto, size); }",
    "color-mix": ".a { color: color-mix(in oklch, red, blue); }",
    "container-queries": "@container (inline-size > 30em) { .a { gap: 0; } }",
    "container-scroll-state-queries":
      "@container scroll-state(stuck: top) { .a { gap: 0; } }",
    "container-style-queries":
      "@container not style(--ui-contrast: more) { .a { gap: 0; } }",
    "corner-shape": ".a { corner-shape: squircle; }",
    "customizable-select": "select { appearance: base-select; }",
    "details-content": "details::details-content { opacity: 0; }",
    "dir-pseudo": ".a:dir(rtl) { scale: -1 1; }",
    "display-animation": ".a { transition: display 1s allow-discrete; }",
    "exp-functions": ".a { font-size: calc(1rem * pow(1.2, 2)); }",
    "field-sizing": "textarea { field-sizing: content; }",
    "flexbox-flex-wrap-balance": ".a { flex-wrap: balance; }",
    "gap-decorations": ".a { row-rule: 1px solid; }",
    has: ".a:has(> svg) { gap: 0; }",
    if: ".a { --b: if(style(--c): 0px; else: 1px); }",
    "interest-invokers": ".a { interest-delay: 0.5s; }",
    "interpolate-size": ":root { interpolate-size: allow-keywords; }",
    lh: ".a { block-size: 0.5lh; }",
    "light-dark": ".a { color: light-dark(white, black); }",
    "logical-properties": ".a { overflow-inline: auto; }",
    marker: "li::marker { color: red; }",
    "nth-child-of": ".a:nth-child(2 of .b) { gap: 0; }",
    "open-pseudo": "select:open { gap: 0; }",
    "overflow-clip": ".a { overflow: clip; }",
    overlay: ".a { transition: opacity 1s, overlay 1s allow-discrete; }",
    popover: ".a:popover-open { opacity: 1; }",
    "progress-function": ".a { --p: progress(100vi, 20rem, 80rem); }",
    "reading-flow": ".a { display: grid; reading-flow: grid-rows; }",
    "registered-custom-properties":
      '@property --a { inherits: false; initial-value: 0; syntax: "<number>"; }',
    "relative-color": ".a { color: oklch(from red l c h); }",
    "round-mod-rem": ".a { line-height: round(up, 1.4em, 4px); }",
    scope: "@scope (.a) { p { gap: 0; } }",
    "scroll-buttons": ".a::scroll-button(inline-start) { content: ''; }",
    "scroll-driven-animations": ".a { animation-timeline: scroll(); }",
    "scroll-marker-targets": ".a::scroll-marker:target-current { gap: 0; }",
    "scroll-markers": ".a { scroll-marker-group: after; }",
    "scroll-snap": ".a { scroll-snap-type: x mandatory; }",
    "scrollbar-gutter": ".a { scrollbar-gutter: stable; }",
    "scrollbar-width": ".a { scrollbar-width: thin; }",
    "sibling-count": ".a { --n: sibling-count(); }",
    "starting-style": "@starting-style { .a { opacity: 0; } }",
    state: ".a:state(drag-over) { gap: 0; }",
    subgrid: ".a { grid-template-columns: subgrid; }",
    "text-box": ".a { text-box: trim-both cap alphabetic; }",
    "text-fit": ".a { text-fit: shrink; }",
    "text-wrap-pretty": ".a { text-wrap: pretty; }",
    "transition-behavior": ".a { transition-behavior: allow-discrete; }",
    "trig-functions": ".a { inset: calc(50% * sin(45deg)); }",
    "user-pseudos": "input:user-invalid { color: red; }",
  }

  test("every pattern detects its feature", () => {
    expect(Object.keys(samples)).toEqual(patterns.map(({ id }) => id))
    expect(
      Object.entries(samples).filter(
        ([id, css]) => !featureIds(css).includes(id),
      ),
    ).toEqual([])
  })

  test("finds each shared feature in a sheet, and reports the ones it doesn't use", () => {
    const shared: Record<string, string> = {
      "cascade-layers": "@layer a { .a { gap: 0; } }",
      "color-mix": ".a { color: color-mix(in oklch, red, blue); }",
      "light-dark": ".a { color: light-dark(white, black); }",
      nesting: ".a { @media (width > 30em) { gap: 0; } }",
      oklab: ".a { color: oklch(50% 0.1 200); }",
      "relative-color": ".a { color: oklch(from red l c h); }",
    }
    expect(Object.keys(shared)).toEqual(SHARED_FEATURES)
    expect(
      Object.entries(shared).filter(([id, css]) =>
        unusedSharedFeatures(css).includes(id),
      ),
    ).toEqual([])
    expect(
      unusedSharedFeatures("@media (width > 30em) { .a { color: red; } }"),
    ).toEqual(SHARED_FEATURES)
  })

  test("the patterns skip near misses", () => {
    expect(
      featureIds(
        ".a[open] { --_overlay: 1rlh; block-size: 2rem; overflow: hidden; transition: opacity 1s; }",
      ),
    ).toEqual([])
    expect(featureIds(".a { overflow-clip-margin: 4px; }")).toEqual([])
    expect(featureIds(".a::before { content: attr(data-label); }")).toEqual([])
  })

  test("anchor positioning is found in every property, function and at-rule of its compat keys", () => {
    expect(
      [
        ".a { position-area: block-end; }",
        ".a { position-try-fallbacks: flip-block; }",
        ".a { position-visibility: anchors-visible; }",
        ".a { anchor-scope: --a; }",
        ".a { inset-block-start: anchor(end); }",
        ".a { min-inline-size: anchor-size(inline); }",
        "@position-try --a { inset: auto; }",
      ].filter((css) => !featureIds(css).includes("anchor-positioning")),
    ).toEqual([])
  })

  const detected = (source: string, example: string) =>
    detectedFeatureIds({
      classes: [],
      examples: [example],
      stylesheets: [{ file: "sample.css", source }],
    })

  test("a rule inside @scope applies only when its root can match the examples", () => {
    const css =
      "@scope (.ui-rich-text) to (.ui-not-rich-text) { .ui-callout { border: 0; } }"
    expect(detected(css, `<div class="ui-callout"></div>`)).toEqual([])
    expect(
      detected(
        css,
        `<div class="ui-rich-text"><div class="ui-callout"></div></div>`,
      ),
    ).toEqual(["scope"])
  })

  test("counts a feature in a selector only for the branch of the list that holds it", () => {
    const css = ".ui-list, .ui-field select::picker(select) { padding: 0; }"
    expect(detected(css, `<ul class="ui-list"></ul>`)).toEqual([])
    expect(
      detected(css, `<div class="ui-field"><select></select></div>`),
    ).toEqual(["customizable-select"])
  })

  test("reads the HTML features from the attributes and elements of the examples", () => {
    expect(
      htmlFeatureIds([
        '<dialog closedby="any" id="d"><button commandfor="d" command="close" interestfor="t">Close</button></dialog>',
        '<div id="t" popover="hint"></div><details name="a"></details><datalist id="l"></datalist>',
      ]),
    ).toEqual([
      "datalist",
      "details-name",
      "dialog-closedby",
      "interest-invokers",
      "invoker-commands",
      "popover",
      "popover-hint",
    ])
    expect(
      htmlFeatureIds([
        '<div closedby="any" name="a"><input list="l" /><button popovertarget="p">Open</button></div>',
      ]),
    ).toEqual([])
  })

  test("reports a core id the page already uses and an ignored id it doesn't use", () => {
    expect(
      exceptionProblems({
        core: ["overflow-clip", "scrollbar-gutter"],
        detected: ["has", "overflow-clip", "popover"],
        ignore: ["marker", "popover"],
      }),
    ).toEqual({ core: ["overflow-clip"], ignore: ["marker"] })
    expect(
      exceptionProblems({
        core: ["scrollbar-gutter"],
        detected: ["has", "popover"],
        ignore: ["popover"],
      }),
    ).toEqual({ core: [], ignore: [] })
  })

  test("asks for a fallback sentence for each id some browser lacks, and for no other", () => {
    expect(lackingIds(["has", "nesting"])).toEqual([])
    expect(
      fallbackProblems({
        fallbacks: { has: "Without :has()", overlay: "Without overlay" },
        lacking: ["corner-shape", "overlay"],
      }),
    ).toEqual({ missing: ["corner-shape"], unneeded: ["has"] })
    expect(
      fallbackProblems({
        fallbacks: { overlay: "Without overlay" },
        lacking: ["overlay"],
      }),
    ).toEqual({ missing: [], unneeded: [] })
  })
})

describe("check-characters", () => {
  test("reports each forbidden character on a line once, with its file and line", () => {
    expect(
      findProblems(
        `a.md:3:one ${EM_DASH} two ${EM_DASH}\nb.ts:12:const time = "a${MIDDLE_DOT}b: c"\n`,
      ),
    ).toEqual(["a.md:3: em dash (U+2014)", "b.ts:12: middle dot (U+00B7)"])
  })

  test("reports nothing without matches", () => {
    expect(findProblems("")).toEqual([])
  })
})

describe("check-commits", () => {
  test("accepts a prefixed subject", () => {
    expect(problems("fix: keep the menu open\n\nWith a body.")).toEqual([])
    expect(problems("feat!: drop IconButton")).toEqual([])
  })

  test("reports a missing prefix, a long subject and a forbidden character", () => {
    expect(problems(`Update ${"the menu ".repeat(12)}${EM_DASH}`)).toEqual([
      expect.stringContaining("must start with chore, docs, feat"),
      "must have a subject of at most 100 characters, not 116",
      expect.stringContaining("em dash"),
    ])
  })

  test("only checks the characters of a merge commit", () => {
    expect(problems(`Merge branch 'main' ${"a".repeat(100)}`, true)).toEqual([])
    expect(problems(`Merge branch 'main'\n\n${MIDDLE_DOT}`, true)).toEqual([
      expect.stringContaining("middle dot"),
    ])
  })
})

describe("check-css-vars", () => {
  test("reports literal lengths but not zero", () => {
    expect(
      literals(".ui-a { margin: 0px; padding: 4px 0.5rem; }", new Set()),
    ).toEqual(["padding: 4px", "padding: 0.5rem"])
  })

  test("reports every absolute unit, not the units that scale with the type", () => {
    expect(
      literals(
        ".ui-a { margin: 1cm 2in 3mm 4pc; padding: 5pt 6Q 1em 2ex 3lh 4ch; }",
        new Set(),
      ),
    ).toEqual([
      "margin: 1cm",
      "margin: 2in",
      "margin: 3mm",
      "margin: 4pc",
      "padding: 5pt",
      "padding: 6Q",
    ])
  })

  test("reads style attributes and style blocks, and declares only what CSS or a style object sets", () => {
    const { declared, read } = customProperties(
      "src/A.astro",
      `---
const knob = (name: string) => name
const size = knob("--ui-tpyo")
---
<div style="--_gap: 1rem; color: var(--ui-text-strnog)"></div>
<div style={\`--count: \${size}\`}></div>
<p style={{ "--_size": size }}>{"--ui-string"}</p>
<style>
  @container style(--ui-contrast: more) {
    .a { --_accent: var(--ui-primary); }
  }
</style>
<script>
  element.style.setProperty("--_x", "1")
</script>`,
    )
    expect([...declared].toSorted()).toEqual([
      "--_accent",
      "--_gap",
      "--_size",
      "--_x",
      "--count",
    ])
    expect([...read].toSorted()).toEqual([
      "--ui-contrast",
      "--ui-primary",
      "--ui-text-strnog",
    ])
  })

  test("counts the optional tokens commented out in theme.base.css as declared", () => {
    expect([
      ...customProperties(
        "css/theme.base.css",
        ":root {\n  --ui-a: 1;\n  /* --ui-b: var(--ui-a); */\n  /* a note */\n}",
      ).declared,
    ]).toEqual(["--ui-b", "--ui-a"])
    expect([
      ...customProperties("css/a.css", "/* --ui-b: 1; */").declared,
    ]).toEqual([])
  })

  test("skips a documented input's :where() default, round() steps, @property initial values and / 1rem divisors", () => {
    const source = `
      @property --_angle { inherits: false; initial-value: 2px; syntax: "<length>"; }
      :where(.ui-a) {
        --_size: 2.5rem;
        inline-size: round(var(--_x), 1px);
        line-height: calc(var(--_y) / 1rem);
      }
      .ui-a.ui-large { --_size: 3rem; }
    `
    expect(literals(source, new Set(["--_size"]))).toEqual(["--_size: 3rem"])
    expect(literals(source, new Set())).toEqual([
      "--_size: 2.5rem",
      "--_size: 3rem",
    ])
  })

  test("reports palette steps and Open Props, not global or local tokens", () => {
    expect(
      primitives(
        new Set([
          "--_size",
          "--size-2",
          "--ui-color-7",
          "--ui-font-size-3",
          "--ui-gray-3",
          "--ui-text",
        ]),
        new Set(["--size-2"]),
      ),
    ).toEqual(["--size-2", "--ui-color-7", "--ui-font-size-3", "--ui-gray-3"])
  })

  test("reports reads the allowlist doesn't list, and entries that are gone", () => {
    expect(
      allowlistErrors(
        {
          "css/components/a.css": {
            literals: ["margin: 2px", "padding: 4px"],
            primitives: [],
          },
        },
        {
          "css/components/a.css": { literals: ["margin: 2px"] },
          "css/components/b.css": { primitives: ["--ui-gray-3"] },
        },
      ),
    ).toEqual([
      expect.stringMatching(
        /^padding: 4px in css\/components\/a\.css is a literal length/,
      ),
      expect.stringMatching(
        /^--ui-gray-3 is listed for css\/components\/b\.css .* no longer there/,
      ),
    ])
  })
})

describe("check-colors", () => {
  test("reports colors outside comments, and skips tests, TODO.md and generated files", () => {
    expect(
      colorProblems("a.css", "/* #fff */\n.a {\n  color: rgb(0 0 0);\n}\n"),
    ).toEqual(["a.css:3: rgb(...)"])
    expect(colorProblems("tests/unit/a.test.ts", 'const a = "#fff"')).toEqual(
      [],
    )
    expect(colorProblems("notes.txt", "#fff")).toEqual([])
    expect(
      colorProblems(
        "src/component-examples/button/Colors.react.tsx",
        "<a>#2482</a>",
      ),
    ).toEqual([])
    expect(
      colorProblems("src/component-examples/button/Gone.react.tsx", "#2482"),
    ).toEqual(["src/component-examples/button/Gone.react.tsx:1: #2482"])
    expect(colorProblems("docs/notes.md", "PR `#418`")).toEqual([
      "docs/notes.md:1: #418",
    ])
    expect(colorProblems("TODO.md", "PR `#418`")).toEqual([])
    expect(colorProblems("testsuite.css", ".a { color: #fff }")).toEqual([
      "testsuite.css:1: #fff",
    ])
  })
})

describe("check-file", () => {
  test("reports nothing for a clean file", async () => {
    expect(
      await fileProblems(
        "packages/opui/css/components/a.css",
        ".a {\n  color: oklch(0 0 0);\n  inset: 0;\n}\n",
      ),
    ).toEqual([])
  })

  test("reports forbidden characters, colors and unsorted declarations with their fix", async () => {
    expect(
      await fileProblems(
        "packages/opui/css/components/a.css",
        `/* one ${EM_DASH} two */\n.a {\n  inset: 0;\n  color: #fff;\n}\n`,
      ),
    ).toEqual([
      "packages/opui/css/components/a.css:1: em dash (U+2014). Use a comma, a slash or parentheses instead.",
      "packages/opui/css/components/a.css:4: #fff is not OKLCH. Write every color as oklch().",
      "packages/opui/css/components/a.css: CSS declarations are out of order. Run pnpm sort-css.",
    ])
  })

  test("only checks the declaration order inside the sort-css globs", async () => {
    expect(
      await fileProblems(
        "scripts/a.css",
        ".a {\n  inset: 0;\n  color: red;\n}\n",
      ),
    ).toEqual([])
  })
})

describe("check-screenshot-authors", () => {
  const BOT = "41898282+github-actions[bot]@users.noreply.github.com"

  test("reports the baselines whose last change isn't the bot's", () => {
    const log = [
      `\0${BOT}`,
      "",
      "a.png",
      "\0me@example.com",
      "",
      "a.png",
      "b.png",
      `\0${BOT}`,
      "",
      "b.png",
    ].join("\n")
    expect(localBaselines(["a.png", "b.png", "c.png"], log)).toEqual([
      { author: "me@example.com", file: "b.png" },
      { author: undefined, file: "c.png" },
    ])
  })

  test("reports nothing when the bot made every last change", () => {
    expect(localBaselines(["a.png"], `\0${BOT}\n\na.png`)).toEqual([])
  })
})

describe("released-api", () => {
  const api = releasedApi(".", "src/component-api/custom-properties")

  test("finds the props, classes and inputs of the working tree", () => {
    expect(api.props).toMatchObject({
      Button: {
        Button: expect.arrayContaining([
          "as",
          "color",
          "href",
          "size",
          "variant",
        ]),
      },
    })
    expect([...api.classes]).toContain(".ui-button")
    expect(Object.values(api.inputs).flat()).toContain("--_accent")
  })

  test("finds props for every component folder", () => {
    expect(Object.keys(api.props).toSorted()).toEqual(
      readdirSync("packages/opui/components", { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map(({ name }) => name)
        .toSorted(),
    )
  })
})

describe("file discovery", { timeout: 15_000 }, () => {
  const UNSORTED = `/* one ${EM_DASH} two */\n.a {\n  inset: 0;\n  color: #fff;\n}\n`
  const SORTED = ".a {\n  color: oklch(100% 0 0);\n  inset: 0;\n}\n"

  const repo = (files: Record<string, string>) => {
    const root = mkdtempSync(join(tmpdir(), "opui-scan-"))
    onTestFinished(() => rmSync(root, { force: true, recursive: true }))
    execFileSync("git", ["init", "-q"], { cwd: root })
    for (const [file, text] of Object.entries({
      ".gitignore": "ignored/\n",
      "scripts/generated-files.json": '{ "files": ["generated/out.css"] }\n',
      ...files,
    })) {
      mkdirSync(dirname(join(root, file)), { recursive: true })
      writeFileSync(join(root, file), text)
    }
    return (script: string, ...args: string[]) => {
      const { status, stderr } = spawnSync("node", [script, ...args], {
        encoding: "utf-8",
        env: { ...process.env, OPUI_ROOT: root },
      })
      return { status, stderr }
    }
  }

  test("each check scans its own files and skips the rest", () => {
    const run = repo({
      "generated/out.css": UNSORTED,
      "ignored/a.css": UNSORTED,
      "notes/a.css": UNSORTED,
      "src/a.css": UNSORTED,
      "tests/a.css": UNSORTED,
    })
    const characters = run("scripts/check-characters.mjs")
    expect(characters.status).toBe(1)
    expect(characters.stderr).toContain("src/a.css:1: em dash")
    expect(characters.stderr).not.toContain("ignored/")

    const colors = run("scripts/check-colors.mjs")
    expect(colors.status).toBe(1)
    expect(colors.stderr).toContain("src/a.css:4: #fff")
    expect(colors.stderr).toContain("notes/a.css:4: #fff")
    expect(colors.stderr).not.toMatch(/generated\/|ignored\/|tests\//)

    const sorted = run("scripts/sort-css.mjs", "--check")
    expect(sorted.status).toBe(1)
    expect(sorted.stderr).toContain("src/a.css")
    expect(sorted.stderr).not.toContain("notes/a.css")
  })

  test("each check passes once its files are fixed", () => {
    const run = repo({ "notes/a.css": SORTED, "src/a.css": SORTED })
    expect(run("scripts/check-characters.mjs").status).toBe(0)
    expect(run("scripts/check-colors.mjs").status).toBe(0)
    expect(run("scripts/sort-css.mjs", "--check").status).toBe(0)
  })
})

describe("check-ratchets", () => {
  test("the hand-written examples list grows only with the intended trailer", () => {
    const dir = mkdtempSync(join(tmpdir(), "opui-ratchets-"))
    onTestFinished(() => rmSync(dir, { force: true, recursive: true }))
    const git = (...args: string[]) =>
      execFileSync(
        "git",
        ["-c", "user.email=a@example.com", "-c", "user.name=A", ...args],
        { cwd: dir, encoding: "utf8", stdio: "pipe" },
      )
    const list = join(dir, "scripts/hand-written-examples.json")
    mkdirSync(join(dir, "scripts"))
    git("init", "-q", "-b", "main")
    writeFileSync(list, JSON.stringify({ "a/B.vue": "reason" }))
    git("add", ".")
    git("commit", "-q", "-m", "chore: add the list")
    git("checkout", "-q", "-b", "work")
    const run = () =>
      spawnSync(
        "node",
        [join(process.cwd(), "scripts/check-ratchets.mjs"), "main"],
        { cwd: dir, encoding: "utf8" },
      )

    writeFileSync(list, JSON.stringify({ "a/B.vue": "reason" }))
    expect(run().status).toBe(0)

    writeFileSync(
      list,
      JSON.stringify({ "a/B.vue": "reason", "a/C.vue": "reason" }),
    )
    git("commit", "-q", "-am", "chore: write C by hand")
    const refused = run()
    expect(refused.status).toBe(1)
    expect(refused.stderr).toContain(
      'scripts/hand-written-examples.json gained "a/C.vue"',
    )

    git(
      "commit",
      "-q",
      "--amend",
      "--no-edit",
      "--trailer",
      "Ledger-Change: intended",
    )
    expect(run().status).toBe(0)

    writeFileSync(list, JSON.stringify({}))
    git(
      "commit",
      "-q",
      "-am",
      "chore: generate B",
      "--trailer",
      "Ledger-Change: intended",
    )
    git("checkout", "-q", "-b", "shrink", "main")
    writeFileSync(list, JSON.stringify({}))
    git("commit", "-q", "-am", "chore: generate B")
    expect(run().status).toBe(0)
  }, 15_000)

  test("an allowlist keeps the entries of a file moved with git and refuses a new one", () => {
    const dir = mkdtempSync(join(tmpdir(), "opui-renames-"))
    onTestFinished(() => rmSync(dir, { force: true, recursive: true }))
    const git = (...args: string[]) =>
      execFileSync(
        "git",
        ["-c", "user.email=a@example.com", "-c", "user.name=A", ...args],
        { cwd: dir, encoding: "utf8", stdio: "pipe" },
      )
    const list = join(dir, "scripts/css-vars-allowlist.json")
    const allow = (file: string, literals: string[]) =>
      writeFileSync(list, JSON.stringify({ [file]: { literals } }))
    mkdirSync(join(dir, "scripts"))
    mkdirSync(join(dir, "packages/opui/core"), { recursive: true })
    writeFileSync(
      join(dir, "packages/opui/core/a.css"),
      "body {\n  min-inline-size: 320px;\n}\n",
    )
    allow("core/a.css", ["min-inline-size: 320px"])
    git("init", "-q", "-b", "main")
    git("add", ".")
    git("commit", "-q", "-m", "chore: add the sheet")
    git("checkout", "-q", "-b", "work")
    const run = () =>
      spawnSync(
        "node",
        [join(process.cwd(), "scripts/check-ratchets.mjs"), "main"],
        { cwd: dir, encoding: "utf8" },
      )

    git("mv", "packages/opui/core", "packages/opui/css")
    allow("css/a.css", ["min-inline-size: 320px"])
    git("commit", "-q", "-am", "refactor: move the sheet")
    expect(run().status).toBe(0)

    allow("css/a.css", ["max-inline-size: 90rem", "min-inline-size: 320px"])
    git("commit", "-q", "-am", "feat: allow another literal")
    const refused = run()
    expect(refused.status).toBe(1)
    expect(refused.stderr).toContain(
      'scripts/css-vars-allowlist.json gained "css/a.css: literals: max-inline-size: 90rem"',
    )
  }, 15_000)

  test("the token count of a tier grows only with the intended trailer", () => {
    const dir = mkdtempSync(join(tmpdir(), "opui-tiers-"))
    onTestFinished(() => rmSync(dir, { force: true, recursive: true }))
    const git = (...args: string[]) =>
      execFileSync(
        "git",
        ["-c", "user.email=a@example.com", "-c", "user.name=A", ...args],
        { cwd: dir, encoding: "utf8", stdio: "pipe" },
      )
    const counts = join(dir, "src/tokens/tier-counts.json")
    mkdirSync(join(dir, "src/tokens"), { recursive: true })
    git("init", "-q", "-b", "main")
    writeFileSync(counts, JSON.stringify({ global: 3, primitive: 2 }))
    git("add", ".")
    git("commit", "-q", "-m", "chore: count the tokens")
    git("checkout", "-q", "-b", "work")
    const run = () =>
      spawnSync(
        "node",
        [join(process.cwd(), "scripts/check-ratchets.mjs"), "main"],
        { cwd: dir, encoding: "utf8" },
      )

    writeFileSync(counts, JSON.stringify({ global: 2, primitive: 2 }))
    git("commit", "-q", "-am", "chore: drop a global token")
    expect(run().status).toBe(0)

    writeFileSync(counts, JSON.stringify({ global: 2, primitive: 3 }))
    git("commit", "-q", "-am", "feat: add a primitive token")
    const refused = run()
    expect(refused.status).toBe(1)
    expect(refused.stderr).toContain(
      "src/tokens/tier-counts.json counts 3 primitive tokens, 1 more than the base",
    )

    git(
      "commit",
      "-q",
      "--amend",
      "--no-edit",
      "--trailer",
      "Ledger-Change: intended",
    )
    expect(run().status).toBe(0)
  }, 15_000)
})

describe("checkAstroClassLists", () => {
  const source = (body: string, imports = "") =>
    `---\n${imports}\nconst Tag = "div"\n---\n${body}\n`

  test("flags class:list on a variable tag, also inside another element", async () => {
    expect(
      await checkAstroClassLists(
        source('<Tag class:list={["ui-a", className]}><slot /></Tag>'),
      ),
    ).toEqual([
      '<Tag> is a variable tag with class:list, which Astro renders after the other attributes; use class={cx([...])} and import cx from "../cx"',
    ])
    expect(
      await checkAstroClassLists(
        source('<section><Tag class:list={["a"]} /></section>'),
      ),
    ).toHaveLength(1)
  })

  test("flags every variable tag", async () => {
    expect(
      await checkAstroClassLists(
        source('<Root class:list={["a"]}><Label class:list={["b"]} /></Root>'),
      ),
    ).toHaveLength(2)
  })

  test("allows class:list on an element and on an imported component", async () => {
    expect(
      await checkAstroClassLists(
        source(
          '<div class:list={["a"]} /><Anchor class:list={["b"]} /><Ns.Part class:list={["c"]} />',
          'import Anchor from "../Anchor/Anchor.astro"\nimport * as Ns from "./ns"',
        ),
      ),
    ).toEqual([])
    expect(
      await checkAstroClassLists(
        source('<Part class:list={["c"]} />', 'import { Part } from "./part"'),
      ),
    ).toEqual([])
  })

  test("flags cx on an element", async () => {
    expect(
      await checkAstroClassLists(
        source(
          '<label class={cx([hidden ? "ui-sr-only" : "ui-label"])} />',
          'import { cx } from "../cx"',
        ),
      ),
    ).toEqual([
      "<label> is an element with class={cx([...])}; use class:list, which Astro keeps in place on an element",
    ])
  })

  test("allows cx on a variable tag", async () => {
    expect(
      await checkAstroClassLists(
        source(
          '<Tag class={cx(["ui-a", className])} />',
          'import { cx } from "../cx"',
        ),
      ),
    ).toEqual([])
  })
})

describe("check-components", () => {
  test("types come from the component's own types file", () => {
    expect(
      checkTypesImport(
        "Badge.react.tsx",
        'import type { Props } from "./types.astro"',
      ),
    ).toEqual([
      "imports types from ./types.astro; import them from ./types.react",
    ])
    expect(
      checkTypesImport(
        "Badge.react.tsx",
        'import type { Props } from "./types.react"',
      ),
    ).toEqual([])
  })

  test("classes start with ui-, and className comes last", () => {
    const lists = [
      [
        "className",
        '"ui-badge"',
        '{ "ui-small": small, large: isLarge }',
        'size === "s" ? "ui-s" : "big"',
      ],
    ]
    expect(checkClassPrefix(lists, "cx")).toEqual([
      'cx has the class "large"; prefix it with ui-',
      'cx has the class "big"; prefix it with ui-',
    ])
    expect(checkClassOrder(lists, "cx")).toEqual([
      "className must be the last entry in cx",
    ])
    expect(checkClassOrder([['"ui-badge"', "className"]], "cx")).toEqual([])
  })

  test("Vue's class order leaves out the caller's class and one-class lists, and still sees a swap", () => {
    expect(
      vueClassOrder("ui-card ui-${variant} className\nui-content className"),
    ).toBe("ui-card ui-${variant}")
    expect(vueClassOrder("ui-card ui-${variant}")).toBe(
      vueClassOrder("ui-card ui-${variant} className"),
    )
    expect(vueClassOrder("ui-${variant} ui-card")).not.toBe(
      vueClassOrder("ui-card ui-${variant} className"),
    )
  })

  test("a Vue control's bound branch is left out of the class lists", () => {
    const pair =
      '<input v-if="bound" :class="[\'ui-input\']" v-model="modelValue" />\n<input v-else :class="[\'ui-input\']" />'
    expect(withoutBoundBranches(pair)).toBe(
      "\n<input v-else :class=\"['ui-input']\" />",
    )
    const select =
      '<select v-if="bound" v-model="modelValue"><div :class="[\'ui-list\']"></div></select><select v-else><div :class="[\'ui-list\']"></div></select>'
    expect(withoutBoundBranches(select)).toBe(
      "<select v-else><div :class=\"['ui-list']\"></div></select>",
    )
    const roots =
      '<fieldset v-if="name" :class="[\'ui-rating\']"></fieldset><meter v-else :class="[\'ui-rating\']" />'
    expect(withoutBoundBranches(roots)).toBe(roots)
    const nested =
      '<span v-if="bound" :class="[\'ui-a\']"><span>x</span><b :class="[\'ui-b\']"></b></span><span v-else :class="[\'ui-a\']"></span>'
    expect(withoutBoundBranches(nested)).toBe(
      "<span v-else :class=\"['ui-a']\"></span>",
    )
    const arrow =
      '<input v-if="bound" @input="(event) => emit(event)" v-model="modelValue" /><input v-else />'
    expect(withoutBoundBranches(arrow)).toBe("<input v-else />")
    const sfc = `<script setup lang="ts">\nconst bound = useBound()\n</script>\n\n<template>\n  ${pair}\n</template>\n`
    expect(withoutBoundBranches(sfc)).toBe(
      `<script setup lang="ts">\nconst bound = useBound()\n</script>\n\n<template>\n  \n<input v-else :class="['ui-input']" />\n</template>\n`,
    )
  })

  test('a text prop and its slot are joined by {" "} in the Astro source, not a line break', () => {
    expect(
      checkTextSlotSpace(
        '<span>\n  {endText}{" "}\n  <slot name="end-text" />\n</span>\n',
      ),
    ).toEqual([])
    expect(
      checkTextSlotSpace(
        '<span>\n  {endText}\n  <slot name="end-text" />\n</span>\n',
      ),
    ).toEqual([expect.stringContaining('end the line with {endText}{" "}')])
  })

  test('"use client" marks exactly the React components with state, handlers or an element script', () => {
    const stateful =
      "export default function A() {\n  const [open] = useState(false)\n  return open\n}\n"
    const plain = "export default function A() {\n  return null\n}\n"
    expect(checkClient(`"use client"\n\n${stateful}`)).toEqual([])
    expect(checkClient(plain)).toEqual([])
    expect(checkClient(stateful)).toEqual([
      expect.stringContaining('start it with "use client"'),
    ])
    expect(checkClient(`"use client"\n\n${plain}`)).toEqual([
      expect.stringContaining("uses no context, state"),
    ])
    const listening =
      'export default function A({ onDismiss, ref }) {\n  const rootRef = useListener(ref, "dismiss", onDismiss)\n  return <div ref={rootRef} />\n}\n'
    expect(checkClient(listening)).toEqual([
      expect.stringContaining('start it with "use client"'),
    ])
    const element = `import "../../elements/sample.js"\n\n${plain}`
    expect(checkClient(`"use client"\n\n${element}`)).toEqual([])
    expect(checkClient(element)).toEqual([
      expect.stringContaining('start it with "use client"'),
    ])
  })

  test("props are declared, not taken from an index signature", () => {
    expect(
      checkIndexSignature("type Props = {\n  [key: string]: unknown\n}"),
    ).toEqual(["uses an index signature; declare the props explicitly"])
    expect(checkIndexSignature("type Props = {\n  label: string\n}")).toEqual(
      [],
    )
  })

  test("an optional prop takes undefined", () => {
    expect(
      checkOptionalUndefined(
        "types.ts",
        "export type Props = { label?: string; onChange?: (value: string) => void }",
      ),
    ).toEqual([
      "Props has an optional label that doesn't take undefined: write `label?: string | undefined`, so a caller can pass a value that may be undefined, such as the props a wrapper passes on, under exactOptionalPropertyTypes",
      "Props has an optional onChange that doesn't take undefined: write `onChange?: ((value: string) => void) | undefined`, so a caller can pass a value that may be undefined, such as the props a wrapper passes on, under exactOptionalPropertyTypes",
    ])
    expect(
      checkOptionalUndefined(
        "elements.ts",
        "interface Attributes { label?: string | undefined; onSort?: Handler }",
      ),
    ).toEqual([expect.stringMatching(/^Attributes has an optional onSort/)])
    expect(
      checkOptionalUndefined(
        "types.ts",
        "export type Props = { href?: undefined; label?: string | undefined; onChange?: ((value: string) => void) | undefined; size: string; title?: string | RemoveAttribute; value?: unknown }",
      ),
    ).toEqual([])
  })

  test("type keys are sorted", () => {
    expect(
      checkSortedKeys(
        "types.ts",
        "export type Props = { size?: string; color?: string }",
      ),
    ).toEqual(["Props keys are not sorted: expected color, size"])
    expect(
      checkSortedKeys(
        "types.ts",
        "export type Props = { color?: string; size?: string }",
      ),
    ).toEqual([])
  })

  test("props are destructured in order, slots last", () => {
    expect(
      checkDestructuring(
        "Badge.astro",
        "---\nconst { size, color, ...rest } = Astro.props\n---\n<span />\n",
      ),
    ).toEqual(["props are not destructured in order: expected color, size"])
    expect(
      checkDestructuring(
        "Badge.astro",
        "---\nconst { color, size, ...rest } = Astro.props\n---\n<span />\n",
      ),
    ).toEqual([])
    expect(
      checkDestructuring(
        "Badge.react.tsx",
        "export default function Badge({ children, size, color, ...rest }: Props) {\n  return null\n}\n",
        ["children"],
      ),
    ).toEqual([
      "props are not destructured in order, slots last: expected color, size, children",
    ])
  })

  test("emptyPropsType resolves a Vue props type to {} directly or through its base in types.ts", () => {
    const vueTypes =
      'import type {\n  CardContentProps as BaseCardContentProps,\n  Props as BaseProps,\n} from "./types"\n\nexport type CardContentProps = BaseCardContentProps\n\nexport type CardFooterProps = {}\n\nexport type Props = BaseProps\n'
    const types =
      'export type CardContentProps = {}\n\nexport type Props = {\n  as?: "div" | undefined\n}\n'
    expect(emptyPropsType(vueTypes, types, "CardContentProps")).toBe(true)
    expect(emptyPropsType(vueTypes, types, "CardFooterProps")).toBe(true)
    expect(emptyPropsType(vueTypes, types, "Props")).toBe(false)
    expect(emptyPropsType(vueTypes, types, "CardHeaderProps")).toBe(false)
  })

  test("props and slots are typed with the framework's types file", () => {
    const vue = (imports: string) =>
      `<script setup lang="ts">\nimport type { ${imports} } from "./types.vue-props"\n\ndefineProps<Props>()\ndefineSlots<Slots>()\n</script>\n`
    expect(
      checkPropsType(
        "TabsItem.vue",
        vue("TabsItemProps as Props, TabsItemSlots as Slots"),
        "vue",
        "TabsItemProps",
      ),
    ).toEqual([])
    expect(
      checkPropsType(
        "TabsItem.vue",
        vue("TabsItemProps as Props, Slots"),
        "vue",
        "TabsItemProps",
      ),
    ).toEqual([])
    expect(
      checkPropsType(
        "CheckboxInput.vue",
        vue("CheckboxInputProps as Props, Slots"),
        "vue",
        "CheckboxInputPropsWithModel",
      ),
    ).toEqual([
      'does not import CheckboxInputPropsWithModel from "./types.vue-props": a component takes its props type from its framework\'s types file, Props for the root and <Root><Part>Props for a part, and PropsWithModel or <Root><Part>PropsWithModel for a Vue component with a model, unless a Vue component whose props type is {} leaves out defineProps',
    ])
    expect(
      checkPropsType(
        "TabsItem.vue",
        vue("TabsItemProps as Props, TabsItemProps as Slots"),
        "vue",
        "TabsItemProps",
      ),
    ).toEqual([
      'types defineSlots with Slots, not with Slots or TabsItemSlots from "./types.vue-props"',
    ])
    const empty = (imports: string) =>
      `<script setup lang="ts">\nimport type { ${imports} } from "./types.vue-props"\n\ndefineSlots<Slots>()\n</script>\n`
    expect(
      checkPropsType("TableRow.vue", empty("Slots"), "vue", "TableRowProps", {
        empty: true,
      }),
    ).toEqual([])
    expect(
      checkPropsType("TableRow.vue", empty("Slots"), "vue", "TableRowProps"),
    ).toEqual([expect.stringContaining("does not import TableRowProps")])
    expect(
      checkPropsType("TableRow.vue", vue("Slots"), "vue", "TableRowProps", {
        empty: true,
      }),
    ).toEqual([expect.stringContaining("does not import TableRowProps")])
    expect(
      checkPropsType(
        "Tabs.astro",
        '---\nimport type { Props as TabsProps } from "./types.astro"\nconst { ...rest } = Astro.props\n---\n',
        "astro",
        "Props",
      ),
    ).toEqual([
      "imports Props as TabsProps: import it as Props, the type Astro reads for Astro.props",
    ])
    expect(
      checkPropsType(
        "Tabs.react.tsx",
        'import type { Props } from "./types.react"\n\nexport default function Tabs({ ...rest }) {\n  return <div {...rest} />\n}\n',
        "react",
        "Props",
      ),
    ).toEqual([
      'does not type its props with Props from "./types.react": annotate the props parameter with it',
    ])
  })

  test("a list in a React, Svelte or Vue component gives each row a key", () => {
    const react = (rows: string) =>
      `export default function List({ items }: Props) {\n  return <ul>{${rows}}</ul>\n}\n`
    expect(
      checkLoopKeys(
        "List.react.tsx",
        react("items.map((item, index) => (<li key={index}>{item}</li>))"),
      ),
    ).toEqual([])
    expect(
      checkLoopKeys(
        "List.react.tsx",
        react("items.map((item) => (<li>{item}</li>))"),
      ),
    ).toEqual([
      "builds <li>{item}</li> with .map() and no key: React matches the rows of a list by their key, so give each row key={...}, the field the api.ts option of the list names as its key, such as item.value, and the index otherwise",
    ])
    expect(
      checkLoopKeys(
        "List.react.tsx",
        react(
          'items.map((item, index) => typeof item === "object" ? <li key={index}>{item.label}</li> : <li>{item}</li>)',
        ),
      ),
    ).toHaveLength(1)
    expect(
      checkLoopKeys(
        "List.react.tsx",
        react("items.map((item) => { return <>{item}</> })"),
      ),
    ).toHaveLength(1)
    expect(
      checkLoopKeys(
        "List.svelte",
        "<ul>\n  {#each items ?? [] as { label, ...item }, index (index)}\n    <li {...item}>{label}</li>\n  {/each}\n</ul>\n",
      ),
    ).toEqual([])
    expect(
      checkLoopKeys(
        "List.svelte",
        "<ul>\n  {#each items as { label }, index}\n    <li>{label}</li>\n  {/each}\n</ul>\n",
      ),
    ).toEqual([
      "has {#each items as { label }, index} without a key: Svelte matches the rows of a list by their key, so end the block's opening with (key), the field the api.ts option of the list names as its key, such as item.value, and the index otherwise",
    ])
    expect(
      checkLoopKeys(
        "List.vue",
        '<template>\n  <ul>\n    <li v-for="item in items" :key="item.value" :title="item.value > 1 ? \'a\' : \'b\'">{{ item.label }}</li>\n  </ul>\n</template>\n',
      ),
    ).toEqual([])
    expect(
      checkLoopKeys(
        "List.vue",
        '<template>\n  <ul>\n    <li v-for="(item, index) in items" :title="item">{{ item }}</li>\n    <li :key="1" />\n  </ul>\n</template>\n',
      ),
    ).toEqual([
      'has v-for="(item, index) in items" on <li> without :key: Vue matches the rows of a list by their key, so bind :key on the element with v-for, the field the api.ts option of the list names as its key, such as item.value, and the index otherwise',
    ])
    expect(checkLoopKeys("List.solid.tsx", "items.map(() => <li />)")).toEqual(
      [],
    )
  })

  test("a Solid port reads props as props.x and omits them in order", () => {
    const solid = (body: string) =>
      `/** @jsxImportSource @solidjs/web */\nimport { omit } from "solid-js"\n\nexport default function Badge(props: Props) {\n${body}\n}\n`
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class", "size", "children", "end")\n  return <span {...rest} />',
        ),
        ["end"],
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "size", "class")\n  return <span {...rest} />',
        ),
      ),
    ).toEqual([expect.stringContaining("expected class, size")])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "children", "class")\n  return <span {...rest} />',
        ),
      ),
    ).toEqual([expect.stringContaining("expected class, children")])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid('  const rest = omit(props, "class")\n  return <span />'),
      ),
    ).toEqual([expect.stringContaining("never spreads it")])
    expect(
      checkSolidProps("Badge.solid.tsx", solid("  return <span />"), [], true),
    ).toEqual([expect.stringContaining("does not take the rest with omit")])
    expect(
      checkSolidProps("Badge.solid.tsx", solid("  return <span />"), [], false),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid("  return <span {...props} />"),
        [],
        true,
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid("  return <span {...defined(props)} />"),
        [],
        true,
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid("  return <span {...props} title={props.label} />"),
        [],
        true,
      ),
    ).toEqual([expect.stringContaining("does not take the rest with omit")])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class", "children")\n  return props.children && <span {...rest}>{props.children}</span>',
        ),
      ),
    ).toEqual([expect.stringContaining("reads props.children 2 times")])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class", "items", "end")\n  const resolvedEnd = children(() => props.end)\n  return (\n    <ul {...rest}>\n      <For each={props.items}>\n        {(item) => <li>{item}{resolvedEnd() && <i>{props.end}</i>}</li>}\n      </For>\n    </ul>\n  )',
        ),
        ["end"],
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class", "items")\n  return <ul {...rest}>{props.items.map((item) => <li>{item}</li>)}</ul>',
        ),
      ),
    ).toEqual([expect.stringContaining("builds JSX with .map()")])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class", "items")\n  const labels = props.items.map((item) => item.label)\n  return <ul {...rest}><For each={labels}>{(label) => <li>{label}</li>}</For></ul>',
        ),
      ),
    ).toEqual([])
    for (const condition of [
      'title={props.label ? "Labelled" : rest.title}',
      "title={props.label && rest.title}",
      "title={(rest.title || props.label)}",
      "aria-label={label() ?? rest.title}",
    ]) {
      expect(
        checkSolidProps(
          "Badge.solid.tsx",
          solid(
            `  const rest = omit(props, "label")\n  return <span {...rest}><Button ${condition} /></span>`,
          ),
        ),
      ).toEqual([
        expect.stringContaining(
          `passes the condition ${condition} to <Button>`,
        ),
      ])
    }
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "label")\n  const title = () => (props.label ? "Labelled" : rest.title)\n  const fallback = "Close"\n  return (\n    <span title={props.label ? "Labelled" : rest.title} {...rest}>\n      <Button aria-label={fallback || "Close"} disabled={!(props.label && rest.title)} title={title()} />\n    </span>\n  )',
        ),
      ),
    ).toEqual([])
    for (const tag of [
      'const Tag = dynamic("selectedcontent")',
      'const Tag = dynamic(() => "selectedcontent")',
      'const tag = () => "selectedcontent"\n  const Tag = dynamic(tag)',
    ]) {
      expect(
        checkSolidProps(
          "Badge.solid.tsx",
          solid(
            `  const rest = omit(props, "class")\n  ${tag}\n  return <Tag {...rest} />`,
          ),
        ),
      ).toEqual([
        expect.stringContaining("calls dynamic() on a string literal"),
      ])
    }
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "as", "class")\n  const tag = () => props.as || "span"\n  const Tag = dynamic(tag)\n  return <Tag {...rest} />',
        ),
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class", "children")\n  const resolvedChildren = children(() => props.children)\n  return resolvedChildren() && <span {...rest}>{resolvedChildren()}</span>',
        ),
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class")\n  return <span {...(rest as object)} />',
        ),
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const rest = omit(props, "class")\n  return <span {...(props.size ? (rest as object) : {})} />',
        ),
      ),
    ).toEqual([])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        solid(
          '  const all = mergeProps({ size: "medium" }, props)\n  return <span />',
        ),
      ),
    ).toEqual([expect.stringContaining("calls mergeProps()")])
    expect(
      checkSolidProps(
        "Badge.solid.tsx",
        "export default function Badge({ size }: Props) {\n  return <span />\n}\n",
      ),
    ).toEqual([
      expect.stringContaining("does not start with"),
      expect.stringContaining("destructures its props"),
    ])
  })

  test("rest is captured and spread", () => {
    const astro = (body: string) =>
      `---\nconst { size, ...rest } = Astro.props\n---\n${body}\n`
    expect(checkRest("Badge.astro", astro("<span {...rest} />"))).toEqual([])
    expect(
      checkRest(
        "Badge.astro",
        astro("<span {...(size ? { ...rest, size } : rest)} />"),
      ),
    ).toEqual([])
    expect(checkRest("Badge.astro", astro("<span />"))).toEqual([
      expect.stringContaining("captures ...rest but never spreads it"),
    ])
    expect(
      checkRest(
        "Badge.astro",
        "---\nconst { size } = Astro.props\n---\n<span />\n",
      ),
    ).toEqual([expect.stringContaining("does not capture ...rest")])
    expect(
      checkRest(
        "TableHead.astro",
        "---\nconst { ...rest } = Astro.props\n---\n<thead><slot /></thead>\n",
      ),
    ).toEqual([
      expect.stringContaining("captures ...rest but never spreads it"),
    ])
    const svelte = (script: string, markup: string) =>
      `<script lang="ts">\n  let { class: className, ...rest } = $props()\n  ${script}\n</script>\n\n${markup}\n`
    const unspread = [
      expect.stringContaining("captures ...rest but never spreads it"),
    ]
    expect(
      checkRest(
        "A.svelte",
        svelte(
          'const attrs = $derived({ ...rest, "data-a": "" })',
          "<div class={className} {...attrs}></div>",
        ),
      ),
    ).toEqual([])
    expect(
      checkRest(
        "A.svelte",
        svelte(
          'const attrs = $derived({ ...rest, "data-a": "" })',
          "<div class={className}></div>",
        ),
      ),
    ).toEqual(unspread)
    expect(
      checkRest(
        "A.svelte",
        svelte(
          "$effect(() => {\n    hasName({ ...rest, label: className })\n  })",
          "<div class={className}></div>",
        ),
      ),
    ).toEqual(unspread)
    expect(
      checkRest(
        "A.react.tsx",
        "export default function A({ href, ...rest }: Props) {\n  const attrs = useMemo(() => ({ ...rest, href }), [rest, href])\n  return <a href={href} />\n}\n",
      ),
    ).toEqual(unspread)
    expect(
      checkRest(
        "A.react.tsx",
        "export default function A(rest: Props) {\n  return <a {...defined(rest)} />\n}\n",
      ),
    ).toEqual([])
    expect(
      checkRest(
        "A.react.tsx",
        "export default function A(rest: Props) {\n  return <a href={defined(rest).href} />\n}\n",
      ),
    ).toEqual(["does not spread rest onto the root element"])
  })

  test("Vue binds the attributes it stops inheriting", () => {
    const options = "defineOptions({ inheritAttrs: false })"
    expect(checkVueAttrs(`${options}\n<input v-bind="$attrs" />`)).toEqual([])
    expect(checkVueAttrs(`${options}\n<input />`)).toEqual([
      expect.stringContaining('bind them with v-bind="$attrs"'),
    ])
  })

  test("Svelte and Vue models match the api.ts model", () => {
    const api = { api: "api.ts", svelte: ["value"], vue: ["modelValue"] }
    expect(
      checkModel(
        "Tabs.svelte",
        '<script lang="ts">\n  let { value = $bindable(), ...rest } = $props()\n</script>\n',
        "svelte",
        api,
      ),
    ).toEqual([])
    expect(
      checkModel(
        "Tabs.svelte",
        '<script lang="ts">\n  let { open = $bindable(), ...rest } = $props()\n</script>\n',
        "svelte",
        api,
      ),
    ).toEqual([
      "binds open with $bindable(), but the model in api.ts lists value for Svelte: bind exactly those",
    ])
    expect(
      checkModel(
        "Tabs.vue",
        '<script setup lang="ts">\nconst model = useModel(props, "modelValue")\n</script>\n',
        "vue",
        api,
      ),
    ).toEqual([])
    expect(
      checkModel(
        "Tabs.vue",
        '<script setup lang="ts">\ndefineProps<Props>()\n</script>\n',
        "vue",
        api,
      ),
    ).toEqual([
      "calls useModel 0 time(s), but the model in api.ts lists 1 for Vue: call it once per model entry",
    ])
  })

  test("Vue provides a reactive() context", () => {
    const vue = (body: string) =>
      `<script setup lang="ts">\nimport { provide, reactive } from "vue"\n${body}\n</script>\n`
    expect(
      checkProvide("Tabs.vue", vue("provide(TabsKey, reactive({ value }))")),
    ).toEqual([])
    expect(
      checkProvide(
        "Tabs.vue",
        vue("const context = reactive({ value })\nprovide(TabsKey, context)"),
      ),
    ).toEqual([])
    expect(
      checkProvide(
        "Tabs.vue",
        vue("const context = { value }\nprovide(TabsKey, context)"),
      ),
    ).toEqual([
      "provides TabsKey without reactive(): Vue provides the Context object as reactive({ ... })",
    ])
  })

  test("a React provider takes a memoized value, never an object literal", () => {
    const react = (body: string, value: string) =>
      `export default function Tabs({ value, children }: Props) {\n${body}  return <TabsContext value={${value}}>{children}</TabsContext>\n}\n`
    expect(
      checkReactProps(
        "Tabs.react.tsx",
        react(
          "  const context = useMemo<Context>(() => ({ value }), [value])\n",
          "context",
        ),
      ),
    ).toEqual([])
    expect(checkReactProps("Tabs.react.tsx", react("", "{ value }"))).toEqual([
      "passes <TabsContext> an object literal as its value: it is a new object on every render, so every consumer renders again. Memoize it (const context = useMemo<Context>(() => ({ ... }), [...]))",
    ])
    expect(
      checkReactProps("Tabs.react.tsx", react("", "({ value })")),
    ).toHaveLength(1)
  })

  test("context files export their names, use the Context type and build on the framework", () => {
    const react = (imports: string) =>
      `import { ${imports} } from "react"\nimport type { Context } from "./types"\n\nexport const TabsContext = createContext<Context | undefined>(undefined)\n\nexport const useTabsContext = () => useContext(TabsContext)\n`
    expect(
      checkContext(
        "context.react.ts",
        react("createContext, useContext"),
        "Tabs",
      ),
    ).toEqual([])
    expect(
      checkContext("context.react.ts", react("createContext"), "Tabs"),
    ).toEqual([
      'does not import useContext from "react": build the context the way the other components do (copy Tabs)',
    ])
    expect(
      checkContext(
        "context.vue.ts",
        'import type { InjectionKey } from "vue"\n\nexport const Key = Symbol() as InjectionKey<string>\n',
        "Tabs",
      ),
    ).toEqual([
      "exports Key: a context.vue.ts exports TabsKey",
      "does not take its shape from the Context type in ./types",
    ])
    expect(
      checkContext(
        "context.react.ts",
        'import { createContext, useContext } from "react"\nimport type { Context } from "./types"\n\nconst TabsContext = createContext<Context | undefined>(undefined)\nconst useTabsContext = () => useContext(TabsContext)\n\nexport { TabsContext, useTabsContext }\n',
        "Tabs",
      ),
    ).toEqual([])
    const svelte = (types: string) =>
      `/** @import { Context } from "./types" */\nimport { getContext, setContext } from "svelte"\n\nconst key = Symbol()\n\n/** @type {${types}} */\nexport const getTabsContext = () => getContext(key)\nexport const setTabsContext = (context) => setContext(key, context)\n`
    expect(
      checkContext(
        "context.svelte.js",
        svelte("() => Context | undefined"),
        "Tabs",
      ),
    ).toEqual([])
    expect(
      checkContext("context.svelte.js", svelte("() => unknown"), "Tabs"),
    ).toEqual(["does not take its shape from the Context type in ./types"])
  })

  test('"use client" marks exactly the React examples with client hooks or function props', () => {
    const example = (body: string) =>
      `export default function A() {\n  ${body}\n}\n`
    const client = (body: string) => `"use client"\n\n${example(body)}`
    expect(
      checkExampleClient("A.react.tsx", example("const id = useId()")),
    ).toEqual([])
    expect(
      checkExampleClient(
        "A.react.tsx",
        example("return <List render={(item) => item} />"),
      ),
    ).toEqual([expect.stringContaining('start it with "use client"')])
    expect(
      checkExampleClient(
        "A.react.tsx",
        example(
          "const render = (item) => item\n  return <List render={render} />",
        ),
      ),
    ).toEqual([expect.stringContaining('start it with "use client"')])
    expect(
      checkExampleClient("A.react.tsx", example("const t = useToast()")),
    ).toEqual([expect.stringContaining('start it with "use client"')])
    expect(
      checkExampleClient(
        "A.react.tsx",
        `function valueText(value: number) {\n  return value\n}\n\n${example("return <Range valueText={valueText} />")}`,
      ),
    ).toEqual([expect.stringContaining('start it with "use client"')])
    expect(
      checkExampleClient(
        "A.react.tsx",
        example(
          "const valueText = useCallback((value) => value, [])\n  return <Range valueText={valueText} />",
        ),
      ),
    ).toEqual([expect.stringContaining('start it with "use client"')])
    expect(
      checkExampleClient("A.react.tsx", client("const id = useId()")),
    ).toEqual([
      'starts with "use client" but uses no hooks, event handlers or function props',
    ])
  })

  test("React examples default-export a function named after the file", () => {
    const source = (imports: string, name: string) =>
      `import { ${imports} } from "opui-css/react"\n\nexport default function ${name}() {\n  return null\n}\n`
    expect(
      checkReactExample(
        "Basics.react.tsx",
        "Basics",
        source("Badge", "Basics"),
      ),
    ).toEqual([])
    expect(
      checkReactExample(
        "FieldGroup.react.tsx",
        "FieldGroup",
        source("FieldGroup", "FieldGroupExample"),
      ),
    ).toEqual([])
    expect(
      checkReactExample("Basics.react.tsx", "Basics", source("Badge", "Demo")),
    ).toEqual(["must default-export `function Basics()`, named after the file"])
  })

  test("examples don't wrap all of their content in example-row or example-column", () => {
    const wrapped =
      '<div class="example-row">\n  <span>a</span>\n  <div>b</div>\n</div>\n'
    const message =
      'wraps all of its content in example-row; drop the wrapper and set row on <AutoExample name="A">'
    expect(checkExampleWrapper("A.html", "A", wrapped)).toEqual([message])
    expect(
      checkExampleWrapper(
        "A.vue",
        "A",
        `<template>\n${wrapped}</template>\n\n<style>\n  span { color: red; }\n</style>\n`,
      ),
    ).toEqual([message])
    expect(
      checkExampleWrapper(
        "A.react.tsx",
        "A",
        'export default function A() {\n  return (\n    <>\n      <div className="example-row">a</div>\n    </>\n  )\n}\n',
      ),
    ).toEqual([message])
    expect(
      checkExampleWrapper(
        "A.html",
        "A",
        '<div class="example-row">a</div>\n<div class="example-row">b</div>\n',
      ),
    ).toEqual([])
  })

  test("props types are named Props and <Root><Part>Props", () => {
    expect(
      checkTypeNames(
        "types.react.ts",
        "export type Props = {}\nexport type TabsItemProps = {}\n",
        ["TabsItem"],
      ),
    ).toEqual([])
    expect(
      checkTypeNames("types.react.ts", "export type ItemProps = {}\n", [
        "TabsItem",
      ]),
    ).toEqual([
      "exports ItemProps: name the root's props Props and each part's <Root><Part>Props (Props, TabsItemProps)",
    ])
  })
})

describe("generate-search-index", () => {
  const entry = (category: string, id = category) => ({
    category,
    description: "A page.",
    id,
    title: "Page",
    url: `/${id}/`,
  })

  test("reports a category without entries, an unknown category and an entry without a description", () => {
    expect(
      indexProblems([
        entry("API"),
        entry("Blocks"),
        entry("Component"),
        entry("Guide"),
        entry("Notes"),
        { ...entry("Guide", "guide-empty"), description: "" },
      ]),
    ).toEqual([
      "Unknown search categories: Notes",
      "Search categories without entries: Blog",
      "Search entries without a title, or without a description or page: guide-empty",
    ])
  })

  test("reads a slot as the text it renders, however its source is wrapped", () => {
    expect(
      slotText(
        "\n    Callouts call out for attention and are used\n    <strong>without</strong> interrupting the task.\n  ",
      ),
    ).toBe(
      "Callouts call out for attention and are used without interrupting the task.",
    )
  })

  test("accepts an index with every category", () => {
    expect(
      indexProblems(
        ["API", "Blocks", "Blog", "Component", "Guide"].map((id) => entry(id)),
      ),
    ).toEqual([])
  })

  test("accepts a section entry with a page instead of a description", () => {
    expect(
      indexProblems([
        ...["API", "Blocks", "Blog", "Component", "Guide"].map((id) =>
          entry(id),
        ),
        { ...entry("Guide", "guide-sizes"), description: "", page: "Button" },
      ]),
    ).toEqual([])
  })

  test("reports entries that share an id and paths without a trailing slash", () => {
    expect(
      indexProblems([
        ...["API", "Blocks", "Blog", "Component", "Guide"].map((id) =>
          entry(id),
        ),
        { ...entry("Guide", "Guide"), url: "/html/guide/theming/#tokens" },
        { ...entry("Guide", "guide-sizes"), url: "/html/guide/sizes#small" },
      ]),
    ).toEqual([
      "Search entries that share an id: Guide",
      "Search entries whose path doesn't end in a slash: guide-sizes",
    ])
  })

  test("reports an entry whose headings hold an expression the index can't read", () => {
    expect(
      indexProblems([
        ...["API", "Blocks", "Blog", "Component", "Guide"].map((id) =>
          entry(id),
        ),
        { ...entry("Blog", "blog-release"), headings: "{count} themes" },
      ]),
    ).toEqual([
      "Search entries whose title or headings hold an expression the index reads as source, so write those headings as text: blog-release",
    ])
  })

  test("reads text without tags, entities, string expressions or extra spaces", () => {
    expect(
      slotText(
        'Do I use <code>&lt;label&gt;</code>{" "}\n  or <DocLink href="/x">a <code>for</code></DocLink>?',
      ),
    ).toBe("Do I use <label> or a for?")
  })

  test("reads a string expression as the text it renders, markup and escapes included", () => {
    expect(
      slotText(
        String.raw`Use <code>{"<label>"}</code>, {'it\'s'}, {"&lt;"} and {"a\\nb"}.`,
      ),
    ).toBe(String.raw`Use <label>, it's, &lt; and a\nb.`)
    expect(slotText("Save {`$5`} now")).toBe("Save $5 now")
    expect(slotText("Hi {`${name}`}")).toBe("Hi {`${name}`}")
  })

  test("reads the preamble a framework renders, or the description a page exports", () => {
    const page =
      '<Fragment slot="preamble">\n  <p>Built on <DocLink href="/a">Anchor</DocLink>.</p>\n  <Conditional as="p">\n    <Fragment slot="components">Wrap it in <code>&lt;Tip&gt;</code>.</Fragment>\n    <Fragment slot="html">Add <code>.ui-tip</code>.</Fragment>\n    <Fragment slot="vue">Use <code>v-tip</code>.</Fragment>\n  </Conditional>\n</Fragment>'
    expect(
      (["html", "react", "vue"] as const).map((framework) =>
        readPreamble(page, framework),
      ),
    ).toEqual([
      "Built on Anchor. Add .ui-tip.",
      "Built on Anchor. Wrap it in <Tip>.",
      "Built on Anchor. Use v-tip.",
    ])
    expect(
      readPreamble(`export const description = "A tip."\n${page}`, "html"),
    ).toBe("A tip.")
  })

  test("refuses a title, preamble or heading it can't read as text", () => {
    const page = (body: string) =>
      readPage("page.astro", `<Fragment slot="title">Page</Fragment>\n${body}`)
    expect(() =>
      page(
        '<Fragment slot="preamble"><p>Use {name} to open it.</p></Fragment>',
      ),
    ).toThrow(
      "page.astro has a preamble or heading the search index can't read: write it as text, or export a description: Use {name} to open it.",
    )
    expect(() => page('<h2 id="title">{title}</h2>')).toThrow(
      "page.astro has a preamble or heading the search index can't read: write it as text, or export a description: {title}",
    )
    expect(() =>
      readPage("page.astro", '<Fragment slot="title">{"A"} {b}</Fragment>'),
    ).toThrow("page.astro has a title slot the search index can't read")
    expect(
      page(
        '<Fragment slot="preamble"><p>Use <code>{" "}name</code>.</p></Fragment>\n<h2 id="name">The name</h2>',
      ),
    ).toMatchObject({
      sections: [{ id: "name", title: "The name" }],
      title: "Page",
    })
  })

  test("reads a preamble whose Conditional slots are elements or hold Fragments", () => {
    const page = [
      '<Fragment slot="preamble">',
      "  <Fragment>Built on Anchor.</Fragment>",
      '  <Conditional as="div">',
      '    <p slot="components">Wrap it in <Fragment>the <code>Tip</code></Fragment> component.</p>',
      '    <p slot="html">Add <code>.ui-tip</code>.<br>Then style it.</p>',
      '    <p data-slot="react">Not a slot.</p>',
      "  </Conditional>",
      "  <Conditional>",
      '    <Fragment slot="react">See <Fragment><code>onOpen</code></Fragment>.</Fragment>',
      "  </Conditional>",
      "</Fragment>",
      "<p>After the preamble.</p>",
    ].join("\n")
    expect(
      (["html", "react", "vue"] as const).map((framework) =>
        readPreamble(page, framework),
      ),
    ).toEqual([
      "Built on Anchor. Add .ui-tip.Then style it.",
      "Built on Anchor. Wrap it in the Tip component. See onOpen.",
      "Built on Anchor. Wrap it in the Tip component.",
    ])
  })

  test("reads the id and title of each section and h3 with an id, once per id", () => {
    expect(
      readSections(
        '<section id="sizes">\n  <h2>Sizes</h2>\n  <h3 id="small">Small <code>sm</code></h3>\n</section>\n<section id="sizes">\n  <h2>Sizes again</h2>\n</section>\n<h2>Notes</h2>',
      ),
    ).toEqual([
      { id: "sizes", title: "Sizes" },
      { id: "small", title: "Small sm" },
    ])
  })

  test("reads the keywords a page exports", () => {
    expect(
      readKeywords(
        'export const description = "A page."\nexport const keywords = [\n  "modal",\n  "popup",\n]\n',
      ),
    ).toEqual(["modal", "popup"])
    expect(readKeywords('export const description = "A page."')).toEqual([])
  })

  test("keeps the shared entries and one framework's entries, without the framework id", () => {
    expect(
      frameworkIndex(
        [
          { ...entry("Blog", "blog-post"), url: "/blog/post" },
          {
            ...entry("Component", "component-button-html"),
            frameworkId: "html",
            url: "/html/components/button",
          },
          {
            ...entry("Component", "component-button-react"),
            frameworkId: "react",
            url: "/react/components/button",
          },
        ] as Parameters<typeof frameworkIndex>[0],
        "react",
      ).map(({ id, ...item }) => [id, "frameworkId" in item]),
    ).toEqual([
      ["blog-post", false],
      ["component-button-react", false],
    ])
  })

  test("reads the h2 of a section with an id and the h3s with an id, in order", () => {
    expect(
      readHeadings(
        '<section id="sizes">\n  <h2>Sizes</h2>\n  <h3 id="small">Small <code>sm</code></h3>\n  <h3>Draft</h3>\n</section>\n<section>\n  <h2>Notes</h2>\n</section>',
      ),
    ).toEqual(["Sizes", "Small sm"])
  })
})

describe("stylelint logical shorthands", () => {
  const lint = async (code: string) => {
    const { results } = await stylelint.lint({
      code,
      config: {
        plugins: [logicalShorthands],
        rules: { "opui/logical-shorthands": true },
      },
    })
    return results[0].warnings.map(({ text }) => text)
  }

  test("rejects a physical shorthand with more than one value", async () => {
    expect(await lint(".a { inset: 0 auto; margin: 1px 2px; }")).toEqual([
      expect.stringContaining('"inset" with more than one value'),
      expect.stringContaining('"margin" with more than one value'),
    ])
  })

  test("accepts one value, logical shorthands and one function", async () => {
    expect(
      await lint(
        ".a { margin: 1px !important; margin-inline: 1px 2px; padding: calc(1px + 2px); }",
      ),
    ).toEqual([])
  })
})
