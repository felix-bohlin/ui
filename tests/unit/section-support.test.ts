import { parse } from "@astrojs/compiler"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import postcss from "postcss"
import { browsers } from "web-features"
import { expect, test } from "vitest"
import { featureIds } from "../../packages/opui/scripts/features.mjs"
import { catalog } from "../../src/component-api/catalog.glob"
import { upstreamBugs } from "../../src/upstream/index"
import type { UpstreamBug } from "../../src/upstream/types"
import { compatCss } from "../../src/utils/compat"
import {
  allSectionBadges,
  lackingEngines,
  pageOutline,
  SECTION_FEATURES,
  sectionSupportProblems,
  sectionTitle,
  UNBADGED,
} from "../../src/utils/section-support"

const DOCS = new URL("../../src/docs/components/", import.meta.url)

const EXAMPLES = new URL("../../src/component-examples/", import.meta.url)

const exampleFeatures = (page: string, example: string) => {
  const file = new URL(`${page}/${example}.html`, EXAMPLES)
  return existsSync(file)
    ? catalog.exampleFeaturesOf(page, [readFileSync(file, "utf8")])
    : []
}

const compatFeatures = (name: string) => {
  const ids: string[] = []
  postcss
    .parse(compatCss[`${name}.css`] ?? "")
    .walkAtRules("supports", (rule) => {
      if (/^not\s/.test(rule.params)) ids.push(...featureIds(rule.params))
    })
  return ids
}

const outlineOf = async (source: string) =>
  pageOutline((await parse(source)).ast)

const outlines = Object.fromEntries(
  await Promise.all(
    readdirSync(DOCS)
      .filter((file) => file.endsWith(".astro"))
      .map(async (file) => [
        file.replace(/\.astro$/, ""),
        await outlineOf(readFileSync(new URL(file, DOCS), "utf8")),
      ]),
  ),
)

const today = new Date().toISOString().slice(0, 10)

const latestIos = browsers.safari_ios.releases
  .filter((release) => release.date <= today)
  .at(-1)!.version

test("every section badge shows under its section and goes once it's stale", () => {
  expect(allSectionBadges().length).toBeGreaterThan(0)
  expect(
    sectionSupportProblems({
      bugs: upstreamBugs,
      compatFeatures,
      exampleFeatures,
      features: SECTION_FEATURES,
      featuresOf: catalog.featuresOf,
      ios: latestIos,
      lacking: lackingEngines,
      outlines,
      unbadged: UNBADGED,
    }),
  ).toEqual([])
})

test("every section badge has a section title and a note to show", () => {
  expect(
    allSectionBadges()
      .filter(({ note, target }) => {
        const [page, id] = target.split("#")
        return !note || !sectionTitle(outlines[page], id)
      })
      .map(({ engine, target }) => `${target} (${engine})`),
  ).toEqual([])
})

test("the section badge check flags a badge out of step with the repo", async () => {
  const bug = (fields: Partial<UpstreamBug>): UpstreamBug => ({
    actual: "Broken.",
    context: "It hurts.",
    docs: [{ note: "It breaks.", section: "page#one" }],
    expected: "Works.",
    id: "webkit-a",
    issues: [],
    project: "WebKit",
    search: [],
    seenIn: "WebKit 26.6",
    status: "to file",
    steps: ["Open the test case."],
    summary: "It breaks.",
    title: "It breaks",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_A" },
    workaround: "None.",
    ...fields,
  })
  const page = [
    "<Component>",
    '  <section id="one">',
    "    <h2>One</h2>",
    '    <SectionSupport section="one" />',
    "  </section>",
    '  <section id="two">',
    "    <h2>Two</h2>",
    '    <SectionSupport section="two" />',
    "  </section>",
    '  <section id="three">',
    "    <h2>Three</h2>",
    "  </section>",
    '  <section id="four">',
    "    <h2>Four</h2>",
    '    <SectionSupport section="four" />',
    "  </section>",
    '  <SectionSupport section="two" />',
    "  <SectionSupport />",
    "</Component>",
  ].join("\n")
  const examples = [
    "<Component>",
    '  <section id="intro">',
    "    <h2>Intro</h2>",
    '    <AutoExample name="Basics" />',
    "  </section>",
    '  <section id="three">',
    "    <h2>Three</h2>",
    '    <SectionSupport section="three" />',
    '    <AutoExample name="Groups" />',
    "  </section>",
    '  <section id="five">',
    "    <h2>Five</h2>",
    '    <AutoExample name="Keys" />',
    '    <h3 id="six">Six</h3>',
    '    <AutoExample name="Shapes" />',
    '    <AutoExample name="Rounder" />',
    "    <h3>Untitled</h3>",
    '    <AutoExample name="Hints" />',
    "  </section>",
    '  <h2 id="seven">Seven</h2>',
    '  <AutoExample name="Tabs" />',
    "  <AutoExample name={name} />",
    '  <Fragment slot="accessibility">',
    '    <AutoExample name="Aside" />',
    "  </Fragment>",
    "</Component>",
  ].join("\n")
  const uses: Record<string, string[]> = {
    Aside: ["box-decoration-break"],
    Basics: ["nesting", "text-fit"],
    Groups: ["focusgroup", "gap-decorations"],
    Hints: ["gap-decorations", "if", "popover-hint"],
    Keys: ["focusgroup", "gap-decorations", "text-fit"],
    Rounder: ["corner-shape", "gap-decorations"],
    Shapes: ["corner-shape", "marker", "nesting", "scroll-markers"],
    Tabs: ["text-wrap-pretty"],
  }
  const lacking: Record<string, string[]> = {
    "corner-shape": ["Gecko", "WebKit"],
    "interest-invokers": ["Gecko", "WebKit"],
    nesting: [],
    "text-wrap-pretty": ["Gecko"],
  }
  expect(
    sectionSupportProblems({
      bugs: [
        bug({ docs: [{ note: "Gone.", section: "page#gone" }] }),
        bug({
          id: "vue-b",
          tracker: { kind: "github", repo: "vuejs/core" },
        }),
        bug({ id: "ios-c", project: "iOS Safari", tracks: undefined }),
        bug({
          checkedIn: "27.1",
          id: "ios-d",
          project: "iOS Safari",
          tracks: undefined,
        }),
        bug({ id: "webkit-e", tracks: undefined }),
        bug({
          docs: [{ note: "Nowhere.", section: "missing#one" }],
          id: "webkit-f",
        }),
      ],
      compatFeatures: (name) => (name === "carousel" ? ["scroll-markers"] : []),
      exampleFeatures: (page, example) =>
        page === "examples" ? uses[example] : [],
      features: {
        "examples#three": ["focusgroup"],
        "page#three": ["focusgroup"],
        "page#two": ["nesting"],
      },
      featuresOf: (page) =>
        page === "examples"
          ? [
              "box-decoration-break",
              "corner-shape",
              "focusgroup",
              "gap-decorations",
              "if",
              "nesting",
              "popover-hint",
              "scroll-markers",
              "text-fit",
              "text-wrap-pretty",
            ]
          : ["nesting"],
      ios: "27.2",
      lacking: (feature) => lacking[feature] ?? ["WebKit"],
      outlines: {
        examples: await outlineOf(examples),
        page: await outlineOf(page),
      },
      unbadged: {
        "examples#five": [
          { compat: "typography", feature: "if", reason: "Same." },
          {
            feature: "popover-hint",
            onlyWith: "interest-invokers",
            reason: "Same.",
          },
          { compat: "typography", feature: "text-fit", reason: "Same." },
        ],
        "examples#seven": [
          {
            feature: "text-wrap-pretty",
            onlyWith: "popover-hint",
            reason: "Same.",
          },
        ],
        "examples#six": [
          { compat: "carousel", feature: "scroll-markers", reason: "Same." },
        ],
        "examples#three": [
          { compat: "typography", feature: "focusgroup", reason: "Same." },
        ],
      },
    }),
  ).toEqual([
    "missing#one: there's no src/docs/components/missing.astro: name a component page",
    'page#gone: src/docs/components/page.astro has no section or heading with id="gone" and a title: name one of its sections',
    'page#three: add <SectionSupport section="three" /> under the heading of #three in src/docs/components/page.astro, so its badges show',
    'src/docs/components/examples.astro: an <AutoExample> without a quoted name: write name="<Example>", so the section badge check can read the features it uses',
    'src/docs/components/page.astro: <SectionSupport section="four" /> has nothing to show: remove it, or give page#four a feature in SECTION_FEATURES of src/utils/section-support.ts or a docs note in src/upstream/',
    'src/docs/components/page.astro: <SectionSupport section="two" /> sits outside every section: move it under the heading of #two',
    'src/docs/components/page.astro: a <SectionSupport> without a quoted section: write section="<id>" with the id of the section it sits in',
    "page#three: the page page doesn't use focusgroup, so its badge doesn't apply: check the web-features id",
    "page#two: every engine supports nesting now: remove it from SECTION_FEATURES in src/utils/section-support.ts",
    "vue-b: docs notes show only for browser bugs: remove them",
    "ios-c: its docs notes show a badge for a bug the tests can't run: set checkedIn to the iOS version you last saw it in",
    "ios-d: last checked in iOS 27.1, and iOS 27.2 is out: check it on an iPhone with its steps and set checkedIn, or remove the entry and its docs notes once it's fixed",
    "webkit-e: its docs notes need a bug the tests check, so the badge goes once the browser fixes it: track an engine bug of tests/expectations.ts",
    "examples#five: its examples use focusgroup, which WebKit doesn't fully support, and the chips at the top of the page only cover a feature that the first example or most examples use: give the section a badge in SECTION_FEATURES of src/utils/section-support.ts, which shows the page's fallback for it from src/component-api/pages.ts, or, when nothing differs, list it in UNBADGED with the compat file that stands in for it or the feature it only shows with",
    "examples#six: its examples use corner-shape, which Gecko and WebKit don't fully support, and the chips at the top of the page only cover a feature that the first example or most examples use: give the section a badge in SECTION_FEATURES of src/utils/section-support.ts, which shows the page's fallback for it from src/component-api/pages.ts, or, when nothing differs, list it in UNBADGED with the compat file that stands in for it or the feature it only shows with",
    "examples#five: UNBADGED in src/utils/section-support.ts skips if, but css/compat/typography.css has no @supports not block for if now: move it to SECTION_FEATURES, so the section gets a badge",
    "examples#five: the check doesn't ask for a badge for text-fit anymore, so it needs no entry in UNBADGED of src/utils/section-support.ts: remove it",
    "examples#seven: UNBADGED in src/utils/section-support.ts skips text-wrap-pretty, but it only shows with popover-hint, and Gecko supports popover-hint now: move it to SECTION_FEATURES, so the section gets a badge",
    "examples#three: focusgroup has a badge in SECTION_FEATURES, so it needs no entry in UNBADGED of src/utils/section-support.ts: remove it",
  ])
  const outline = await outlineOf(
    '<section id="a">\n<h2>A</h2>\n<h3 id="b">Role &amp; <code>b</code></h3>\n</section>',
  )
  expect(sectionTitle(outline, "a")).toBe("A")
  expect(sectionTitle(outline, "b")).toBe("Role & b")
})
