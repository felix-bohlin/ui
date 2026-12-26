import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { catalog } from "../../src/component-api/catalog.glob"
import {
  addedComponents,
  changelogSections,
  changesSince,
  releaseHeadings,
} from "../../src/utils/changelog-file"
import { inWords, listOf } from "../../src/utils/count-words"
import { FRAMEWORK_IDS } from "../../src/utils/framework"
import { migratingAnchor } from "../../src/utils/migrating"
import { classNamesIn } from "../../src/utils/package-source"
import { themeTokens } from "../../src/utils/theme-tokens"
import { added, whatsNewFor } from "../../src/utils/whats-new"
import releasedApi from "./released-api.json"
import releasedTokens from "./released-tokens.json"

const changelog = readFileSync("packages/opui/CHANGELOG.md", "utf8")
const sectionsOf = (text: string) => changelogSections(text)
const sections = sectionsOf(changelog)

const name = (entry: string) => entry.match(/^- `([^`]+)`/)?.[1]
const tier = (leading: string) => (/^[A-Z]/.test(leading) ? 0 : 1)
const compare = (a: string, b: string) => {
  const [x, y] = [name(a) ?? "", name(b) ?? ""]
  return tier(x) - tier(y) || x.localeCompare(y, "en")
}

const unnamed = (entries: string[]) => entries.filter((entry) => !name(entry))
const SECTIONS = ["Breaking", "Removed", "Added", "Changed", "Fixed"]
const sectionOrder = (text: string) => {
  const titles = sectionsOf(text).map((section) => section.title)
  return titles.join() ===
    SECTIONS.filter((title) => titles.includes(title)).join() &&
    new Set(titles).size === titles.length
    ? []
    : titles
}

describe.each(sections)("$title", ({ entries }) => {
  test("every entry starts with a backticked name", () => {
    expect(
      unnamed(entries),
      "start every entry with the component name in backticks: - `Tabs` take a `variant` prop.",
    ).toEqual([])
  })

  test("entries are sorted by their leading name", () => {
    expect(
      entries,
      "sort the entries by their backticked name: components A to Z, then files and tokens (theme.base.css, normalize.css)",
    ).toEqual(entries.toSorted(compare))
  })
})

test("the unreleased version has sections", () => {
  expect(sections.map((section) => section.title)).toEqual(
    expect.arrayContaining(["Breaking", "Added"]),
  )
})

const headings = releaseHeadings(changelog)
const HEADING = /^(\d+)\.(\d+)\.(\d+)(?: - (?:\d{4}-\d{2}-\d{2}|Unreleased))?$/

test("every release heading is a version with a date or Unreleased", () => {
  expect(headings.filter((heading) => !HEADING.test(heading))).toEqual([])
})

test("only the newest release is unreleased", () => {
  expect(
    headings.slice(1).filter((heading) => heading.endsWith(" - Unreleased")),
  ).toEqual([])
})

test("the newest release is the package version", () => {
  const { version } = JSON.parse(
    readFileSync("packages/opui/package.json", "utf8"),
  )
  expect(headings[0]?.split(" ")[0]).toBe(version.split("-")[0])
})

test("releases go from newest to oldest", () => {
  const versions = headings.map((heading) =>
    (heading.match(HEADING) ?? []).slice(1, 4).map(Number),
  )
  const newer = (a: number[], b: number[]) =>
    a[0] - b[0] || a[1] - b[1] || a[2] - b[2]
  expect(
    headings.filter(
      (_, index) =>
        index > 0 && newer(versions[index - 1], versions[index]) <= 0,
    ),
  ).toEqual([])
})

test("the unreleased sections come in order", () => {
  expect(
    sectionOrder(changelog),
    "Breaking, Removed, Added, Changed and Fixed, in that order and each once",
  ).toEqual([])
})

const pageOf = catalog.pageOfComponent
const subjects = (entry: string) =>
  [
    ...(entry.match(/^- ((?:`[A-Z]\w*`(?:,? and |, )?)+)/)?.[1] ?? "").matchAll(
      /`(\w+)`/g,
    ),
  ].map(([, component]) => component)
const noted = sections.filter(({ title }) =>
  ["Added", "Breaking", "Changed"].includes(title),
)

type Section = (typeof sections)[number]
type Page = (component: string) => string | undefined
const notesOf = (slug: string) =>
  FRAMEWORK_IDS.flatMap((framework) => whatsNewFor(framework, slug))

const unpaged = (noted: Section[], page: Page) =>
  noted
    .flatMap(({ entries }) => entries.flatMap(subjects))
    .filter((component) => !page(component))

const unnoted = (
  { entries, title }: Section,
  page: Page,
  notes: (slug: string) => string[],
) => {
  const breaking = title === "Breaking"
  return entries.flatMap((entry) =>
    subjects(entry)
      .filter(
        (component) =>
          !notes(page(component) ?? "").some(
            (note) => note.startsWith("Breaking:") === breaking,
          ),
      )
      .map(
        (component) =>
          `${component} (${page(component)}): ${entry.slice(0, 60)}`,
      ),
  )
}

const unmigrated = (all: Section[], page: Page, migrating: string) =>
  all
    .filter(({ title }) => title === "Breaking")
    .flatMap(({ entries }) => entries.flatMap(subjects))
    .filter((component, index, list) => list.indexOf(component) === index)
    .filter((component) => !migratingAnchor(migrating, page(component) ?? ""))
    .map((component) => `${component} (${page(component)})`)

test("every component an entry starts with has a docs page", () => {
  expect(
    unpaged(noted, pageOf),
    "map it to its page in COMPONENT_PAGES in src/component-api/catalog.ts",
  ).toEqual([])
})

test.each(noted)(
  "$title entries have a What's new note on the page of each component they start with",
  (section) => {
    expect(
      unnoted(section, pageOf, notesOf),
      `add a ${section.title === "Breaking" ? "Breaking: " : ""}note for these pages to src/utils/whats-new.ts`,
    ).toEqual([])
  },
)

const reworked = (
  all: Section[],
  page: Page,
  isNew: (slug: string) => boolean,
) =>
  all
    .filter(({ title }) => title === "Changed" || title === "Fixed")
    .flatMap(({ entries, title }) =>
      entries.flatMap((entry) =>
        subjects(entry)
          .filter((component) => isNew(page(component) ?? ""))
          .map((component) => `${title}: ${component}: ${entry.slice(0, 60)}`),
      ),
    )

test("Changed and Fixed entries don't start with a component the version adds", () => {
  expect(
    reworked(sections, pageOf, (slug) => added.has(slug)),
    "the version adds these components (their pages are in `added` in src/utils/whats-new.ts), so there is no released behavior to change or fix: fold the change into the component's Added entry",
  ).toEqual([])
})

const migrating = readFileSync("packages/opui/MIGRATING.md", "utf8")

test("Breaking entries have a MIGRATING.md section for each component they start with", () => {
  expect(
    unmigrated(sections, pageOf, migrating),
    "add a ## section for the page to packages/opui/MIGRATING.md, or map the page to its section in MIGRATING_SECTIONS in src/utils/migrating.ts",
  ).toEqual([])
})

const sinceRelease = (version: string) => changesSince(changelog, version)

const namedIn = (text: string) => {
  const names = new Set(
    [...text.matchAll(/`([^`]+)`/g)].flatMap(
      ([, span]) => span.match(/(?:--|\.)[\w-]+/g) ?? [],
    ),
  )
  const ranges = [...text.matchAll(/`([^`]*?)(\d+)` to `\1(\d+)`/g)].map(
    ([, prefix, from, to]) => ({ from: Number(from), prefix, to: Number(to) }),
  )
  return (name: string) =>
    names.has(name) ||
    ranges.some(({ from, prefix, to }) => {
      const step = name.startsWith(prefix) ? name.slice(prefix.length) : ""
      return /^\d+$/.test(step) && Number(step) >= from && Number(step) <= to
    })
}

test("classes added since the last release are named in the CHANGELOG", () => {
  const named = namedIn(sinceRelease(releasedApi.version))
  const released = new Set(releasedApi.classes)
  expect(
    [...classNamesIn(["packages/opui/css"])]
      .filter((name) => !released.has(name) && !named(name))
      .toSorted(),
    "name each class in backticks in an entry of the unreleased version",
  ).toEqual([])
})

test("theme tokens added since the last release are named in the CHANGELOG", () => {
  const text = sinceRelease(releasedTokens.version)
  const named = namedIn(text)
  const released = new Set(releasedTokens.tokens)
  const prefixed = text.includes("`--ui-`")
  expect(
    themeTokens()
      .map((token) => token.name)
      .filter(
        (name) =>
          !released.has(name) &&
          !(prefixed && released.has(`--${name.replace(/^--ui-/, "")}`)) &&
          !named(name),
      )
      .toSorted(),
    "name each token in backticks in an entry of the unreleased version, or a range such as `--ui-space-1` to `--ui-space-12`",
  ).toEqual([])
})

const exampleThemes = readdirSync("packages/opui/themes")
  .filter((file) => file.endsWith(".css"))
  .map((file) => file.slice(0, -".css".length))
  .toSorted()

const themeSummary = (text: string, themes: string[]) => {
  const unreleased = text.split(/^## /m)[1] ?? ""
  const summary = unreleased.match(/\S+ example themes in `themes\/` \([^)]*\)/)
  const expected = `${inWords(themes.length)} example themes in \`themes/\` (${listOf(themes.map((theme) => `\`${theme}\``))})`
  return !summary || summary[0] === expected
    ? []
    : [
        `The summary of the unreleased version says "${summary[0]}": write "${expected}", from the files in packages/opui/themes/.`,
      ]
}

test("the summary counts and names the example themes in packages/opui/themes/", () => {
  expect(themeSummary(changelog, exampleThemes)).toEqual([])
})

const componentSummary = (text: string) => {
  const [version] = releaseHeadings(text)[0].split(" ")
  const unreleased = text.split(/^## /m)[1] ?? ""
  const summary = unreleased.match(
    /^- \*\*New components\*\*: (`\w+`(?:(?:, | and )`\w+`)*)/m,
  )
  const expected = listOf(
    addedComponents(text, version).map((component) => `\`${component}\``),
  )
  return !summary || summary[1] === expected
    ? []
    : [
        `The summary of the unreleased version names the new components ${summary[1]}: write ${expected}, from its Added entries.`,
      ]
}

test("the summary names the components the version adds", () => {
  expect(componentSummary(changelog)).toEqual([])
})

describe("the changelog rules flag their samples", () => {
  const log = (...lines: string[]) =>
    [
      "# Changelog",
      "",
      "## 6.0.0 - Unreleased",
      "",
      ...lines,
      "",
      "## 5.4.3 - 2026-01-01",
      "",
      "### Fixed",
      "",
      "- `Card` is fixed.",
      "",
    ].join("\n")

  test("a summary that misses an example theme", () => {
    const summary = log(
      "- **Themes**: two example themes in `themes/` (`brutalist` and `material`).",
    )
    expect(themeSummary(summary, ["brutalist", "material"])).toEqual([])
    expect(themeSummary(summary, ["brutalist", "govuk", "material"])).toEqual([
      'The summary of the unreleased version says "two example themes in `themes/` (`brutalist` and `material`)": write "three example themes in `themes/` (`brutalist`, `govuk` and `material`)", from the files in packages/opui/themes/.',
    ])
  })

  test("a summary that misses a new component", () => {
    const summary = (names: string) =>
      log(
        `- **New components**: ${names}, which replaces \`Toast\`, and the \`Layout\` classes.`,
        "",
        "### Added",
        "",
        "- `Menu` component: a menu.",
        "- `Popover` component: a panel.",
        "- `Tabs` take a `variant` prop.",
        "- `Toaster` component: toasts.",
      )
    expect(
      componentSummary(summary("`Menu`, `Popover` and `Toaster`")),
    ).toEqual([])
    expect(componentSummary(summary("`Menu` and `Toaster`"))).toEqual([
      "The summary of the unreleased version names the new components `Menu` and `Toaster`: write `Menu`, `Popover` and `Toaster`, from its Added entries.",
    ])
  })

  test("an entry without a backticked name", () => {
    const [added] = sectionsOf(log("### Added", "", "- Tabs take a variant."))
    expect(unnamed(added.entries)).toEqual(["- Tabs take a variant."])
  })

  test("entries out of order", () => {
    const [added] = sectionsOf(
      log(
        "### Added",
        "",
        "- `theme.base.css` has a token.",
        "- `Tabs` take a variant.",
      ),
    )
    expect(added.entries.toSorted(compare)).toEqual([
      "- `Tabs` take a variant.",
      "- `theme.base.css` has a token.",
    ])
  })

  test("a component without a page, a note or a MIGRATING section", () => {
    const page: Page = (component) =>
      component === "Tabs" ? "tabs" : undefined
    const [breaking] = sectionsOf(
      log("### Breaking", "", "- `Tabs` and `Nope` drop `x`."),
    )
    expect(unpaged([breaking], page)).toEqual(["Nope"])
    expect(
      unnoted(breaking, page, (slug) =>
        slug === "tabs" ? ["Breaking: gone."] : [],
      ),
    ).toEqual(["Nope (undefined): - `Tabs` and `Nope` drop `x`."])
    expect(
      unnoted(breaking, page, (slug) => (slug === "tabs" ? ["Added x."] : [])),
    ).toContain("Tabs (tabs): - `Tabs` and `Nope` drop `x`.")
    expect(unmigrated([breaking], page, "## Tabs\n")).toEqual([
      "Nope (undefined)",
    ])
    expect(unmigrated([breaking], page, "")).toEqual([
      "Tabs (tabs)",
      "Nope (undefined)",
    ])
  })

  test("a Changed or Fixed entry on a component the version adds", () => {
    const page: Page = (component) => component.toLowerCase()
    const all = sectionsOf(
      log(
        "### Added",
        "",
        "- `Menu` component.",
        "",
        "### Changed",
        "",
        "- `Menu` and `Tabs` get a gap.",
        "",
        "### Fixed",
        "",
        "- `Tabs` keep their focus ring.",
      ),
    )
    expect(reworked(all, page, (slug) => slug === "menu")).toEqual([
      "Changed: Menu: - `Menu` and `Tabs` get a gap.",
    ])
  })

  test("a class or token is named by its backticks or a range", () => {
    const named = namedIn(
      "- `Tabs` add `.ui-tab-line`, `--ui-tab-gap` and `--ui-space-1` to `--ui-space-4`.",
    )
    expect(
      [
        ".ui-tab-line",
        "--ui-tab-gap",
        "--ui-space-2",
        ".ui-other",
        "--ui-space-5",
      ].filter(named),
    ).toEqual([".ui-tab-line", "--ui-tab-gap", "--ui-space-2"])
  })

  test("sections out of order or twice", () => {
    expect(
      sectionOrder(
        log(
          "### Fixed",
          "",
          "- `Card` is fixed.",
          "",
          "### Added",
          "",
          "- `Tabs` take a variant.",
        ),
      ),
    ).toEqual(["Fixed", "Added"])
    expect(
      sectionOrder(
        log("### Added", "", "- `A` b.", "", "### Added", "", "- `C` d."),
      ),
    ).toEqual(["Added", "Added"])
    expect(
      sectionOrder(
        log("### Breaking", "", "- `A` b.", "", "### Fixed", "", "- `C` d."),
      ),
    ).toEqual([])
  })

  test("a heading that is no version with a date or Unreleased", () => {
    expect(
      ["6.0.0 - Unreleased", "5.4.3 - 2026-01-01", "5.4.3"].filter((heading) =>
        HEADING.test(heading),
      ),
    ).toHaveLength(3)
    expect(
      ["Version 6", "6.0 - Unreleased", "6.0.0 - soon"].filter((heading) =>
        HEADING.test(heading),
      ),
    ).toEqual([])
  })

  test("only the unreleased version's sections are read", () => {
    expect(
      sectionsOf(log("### Added", "", "- `Tabs` take a variant.")).map(
        ({ title }) => title,
      ),
    ).toEqual(["Added"])
  })
})
