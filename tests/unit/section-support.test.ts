import { existsSync, readdirSync, readFileSync } from "node:fs"
import { browsers } from "web-features"
import { expect, test } from "vitest"
import { catalog } from "../../src/component-api/catalog.glob"
import { upstreamBugs } from "../../src/upstream/index"
import type { UpstreamBug } from "../../src/upstream/types"
import {
  allSectionBadges,
  lackingEngines,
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

const pages = Object.fromEntries(
  readdirSync(DOCS)
    .filter((file) => file.endsWith(".astro"))
    .map((file) => [
      file.replace(/\.astro$/, ""),
      readFileSync(new URL(file, DOCS), "utf8"),
    ]),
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
      exampleFeatures,
      features: SECTION_FEATURES,
      featuresOf: catalog.featuresOf,
      ios: latestIos,
      lacking: lackingEngines,
      pages,
      unbadged: UNBADGED,
    }),
  ).toEqual([])
})

test("every section with a badge has a title for the Browser support page", () => {
  expect(
    allSectionBadges()
      .map(({ target }) => target)
      .filter((target) => {
        const [page, id] = target.split("#")
        return !sectionTitle(pages[page], id)
      }),
  ).toEqual([])
})

test("the section badge check flags a badge out of step with the repo", () => {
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
    '<section id="one">',
    "  <h2>One</h2>",
    '  <SectionSupport section="one" />',
    "</section>",
    '<section id="two">',
    "  <h2>Two</h2>",
    '  <SectionSupport section="two" />',
    "</section>",
    '<section id="three">',
    "  <h2>Three</h2>",
    "</section>",
    '<section id="four">',
    "  <h2>Four</h2>",
    '  <SectionSupport section="four" />',
    "</section>",
  ].join("\n")
  const examples = [
    '<AutoExample name="Basics" />',
    '<section id="three">',
    "  <h2>Three</h2>",
    '  <SectionSupport section="three" />',
    '  <AutoExample name="Groups" />',
    "</section>",
    '<section id="five">',
    "  <h2>Five</h2>",
    '  <AutoExample name="Keys" />',
    '  <h3 id="six">Six</h3>',
    '  <AutoExample name="Shapes" />',
    '  <AutoExample name="Rounder" />',
    "</section>",
  ].join("\n")
  const uses: Record<string, string[]> = {
    Basics: ["nesting", "text-fit"],
    Groups: ["focusgroup", "gap-decorations"],
    Keys: ["focusgroup", "gap-decorations", "text-fit"],
    Rounder: ["corner-shape", "gap-decorations"],
    Shapes: ["corner-shape", "marker", "nesting", "scroll-markers"],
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
      exampleFeatures: (page, example) =>
        page === "examples" ? uses[example] : [],
      features: {
        "examples#three": [{ feature: "focusgroup", note: "No arrow keys." }],
        "page#three": [{ feature: "focusgroup", note: "No arrow keys." }],
        "page#two": [{ feature: "nesting", note: "No nesting." }],
      },
      featuresOf: (page) =>
        page === "examples"
          ? [
              "corner-shape",
              "focusgroup",
              "gap-decorations",
              "nesting",
              "scroll-markers",
              "text-fit",
            ]
          : ["nesting"],
      ios: "27.2",
      lacking: (feature) =>
        feature === "nesting"
          ? []
          : feature === "corner-shape"
            ? ["Gecko", "WebKit"]
            : ["WebKit"],
      pages: { examples, page },
      unbadged: {
        "examples#five": [{ feature: "text-fit", reason: "Same." }],
        "examples#six": [{ feature: "scroll-markers", reason: "Same." }],
        "examples#three": [{ feature: "focusgroup", reason: "Same." }],
      },
    }),
  ).toEqual([
    "missing#one: there's no src/docs/components/missing.astro: name a component page",
    'page#gone: src/docs/components/page.astro has no section or heading with id="gone": name one of its sections',
    'page#three: add <SectionSupport section="three" /> under the heading of #three in src/docs/components/page.astro, so its badges show',
    'src/docs/components/page.astro: <SectionSupport section="four" /> has nothing to show: remove it, or give page#four a feature in SECTION_FEATURES of src/utils/section-support.ts or a docs note in src/upstream/',
    "page#three: the page page doesn't use focusgroup, so its badge doesn't apply: check the web-features id",
    "page#two: every engine supports nesting now: remove it from SECTION_FEATURES in src/utils/section-support.ts",
    "vue-b: docs notes show only for browser bugs: remove them",
    "ios-c: its docs notes show a badge for a bug the tests can't run: set checkedIn to the iOS version you last saw it in",
    "ios-d: last checked in iOS 27.1, and iOS 27.2 is out: check it on an iPhone with its steps and set checkedIn, or remove the entry and its docs notes once it's fixed",
    "webkit-e: its docs notes need a bug the tests check, so the badge goes once the browser fixes it: track an engine bug of tests/expectations.ts",
    "examples#five: its examples use focusgroup, which WebKit doesn't fully support, and the chips at the top of the page only cover a feature that the first example or most examples use: give the section a badge in SECTION_FEATURES of src/utils/section-support.ts with a note on what differs, or, when nothing does, list it in UNBADGED with the reason",
    "examples#six: its examples use corner-shape, which Gecko and WebKit don't fully support, and the chips at the top of the page only cover a feature that the first example or most examples use: give the section a badge in SECTION_FEATURES of src/utils/section-support.ts with a note on what differs, or, when nothing does, list it in UNBADGED with the reason",
    "examples#five: the check doesn't ask for a badge for text-fit anymore, so it needs no entry in UNBADGED of src/utils/section-support.ts: remove it",
    "examples#three: focusgroup has a badge in SECTION_FEATURES, so it needs no entry in UNBADGED of src/utils/section-support.ts: remove it",
  ])
  expect(sectionTitle(page, "two")).toBe("Two")
  expect(
    sectionTitle(
      '<section id="a">\n<h2>A</h2>\n<h3 id="b">Role &amp; <code>b</code></h3>',
      "b",
    ),
  ).toBe("Role & b")
})
