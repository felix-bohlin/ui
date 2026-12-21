import { readdirSync, readFileSync } from "node:fs"
import { browsers } from "web-features"
import { expect, test } from "vitest"
import { catalog } from "../../src/component-api/catalog.glob"
import { upstreamBugs } from "../../src/upstream/index"
import type { UpstreamBug } from "../../src/upstream/types"
import {
  allSectionBadges,
  SECTION_FEATURES,
  sectionSupportProblems,
  sectionTitle,
} from "../../src/utils/section-support"

const DOCS = new URL("../../src/docs/components/", import.meta.url)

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
      features: SECTION_FEATURES,
      featuresOf: catalog.featuresOf,
      ios: latestIos,
      pages,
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
      features: {
        "page#three": [{ feature: "focusgroup", note: "No arrow keys." }],
        "page#two": [{ feature: "nesting", note: "No nesting." }],
      },
      featuresOf: () => ["nesting"],
      ios: "27.2",
      pages: { page },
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
  ])
  expect(sectionTitle(page, "two")).toBe("Two")
  expect(
    sectionTitle(
      '<section id="a">\n<h2>A</h2>\n<h3 id="b">Role &amp; <code>b</code></h3>',
      "b",
    ),
  ).toBe("Role & b")
})
