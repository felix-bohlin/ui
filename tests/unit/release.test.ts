import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import opui from "../../packages/opui/package.json"
import released from "./released-api.json"
import { recommendationOf } from "../../src/utils/checklist"
import {
  installName,
  isUnreleased,
  newer,
  npmTag,
  packageVersion,
  prerelease,
  publishedVersion,
  releaseVersion,
  unreleased,
} from "../../src/utils/release"
import { releaseLists } from "../../src/utils/release-lists"
import { parseTodo, slugify } from "../../src/utils/todo"

const changelog = [
  "# Changelog",
  "",
  "## 6.0.0 - Unreleased",
  "",
  "## 5.4.3 - 2025-11-02",
].join("\n")

describe("newer", () => {
  test.each([
    ["6.0.0", "5.4.3", true],
    ["5.4.4", "5.4.3", true],
    ["5.10.0", "5.9.0", true],
    ["6.0.0-rc.1", "5.4.3", true],
    ["6.0.0", "6.0.0-rc.1", true],
    ["5.4.3", "5.4.3", false],
    ["5.4.2", "5.4.3", false],
    ["6.0.0-rc.1", "6.0.0", false],
  ])("%s is newer than %s: %s", (version, than, expected) => {
    expect(newer(version, than)).toBe(expected)
  })
})

describe("isUnreleased", () => {
  test("a version newer than the published one without a date", () => {
    expect(isUnreleased("6.0.0", "5.4.3", changelog)).toBe(true)
  })

  test("a release candidate of the next version", () => {
    expect(isUnreleased("6.0.0-rc.1", "5.4.3", changelog)).toBe(true)
  })

  test("a version the release script dated, before the guards catch up", () => {
    expect(
      isUnreleased(
        "6.0.0",
        "5.4.3",
        changelog.replace("6.0.0 - Unreleased", "6.0.0 - 2026-11-01"),
      ),
    ).toBe(false)
  })

  test("the published version", () => {
    expect(isUnreleased("5.4.3", "5.4.3", changelog)).toBe(false)
  })
})

test("reads the package and the released guards", () => {
  expect(packageVersion).toBe(opui.version)
  expect(publishedVersion).toBe(released.version)
  expect(releaseVersion).toBe(opui.version.split("-")[0])
  expect(prerelease).toBe(opui.version.includes("-"))
  expect(unreleased).toBe(
    isUnreleased(
      opui.version,
      released.version,
      readFileSync("packages/opui/CHANGELOG.md", "utf8"),
    ),
  )
  expect(installName).toBe(
    prerelease && unreleased ? `opui-css@${npmTag}` : "opui-css",
  )
})

const releaseChecks = readdirSync("docs/releases")
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({
    components: readFileSync(`docs/releases/${file}`, "utf8").match(
      /^## Components\n([\s\S]*?)(?=^## |(?![\s\S]))/m,
    )?.[1],
    file,
  }))
  .filter(({ components }) => components !== undefined)

test.each(releaseChecks)(
  "the Components checks in docs/releases/$file link every component page",
  ({ components }) => {
    const pages = readdirSync("src/docs/components")
      .filter((file) => file.endsWith(".astro"))
      .map((file) => file.replace(/\.astro$/, ""))
    expect(
      pages.filter(
        (slug) => !components?.includes(`/html/components/${slug}/`),
      ),
      "add a check for the page under ## Components",
    ).toEqual([])
  },
)

const repeatedHeadlines = (source: string) => {
  const keys = parseTodo(source).all.flatMap((section) =>
    section.items.map((item) => slugify(item.text)),
  )
  return keys.filter((key, index) => keys.indexOf(key) !== index)
}

test("repeatedHeadlines finds two items with the same headline", () => {
  expect(
    repeatedHeadlines(
      ["## Scope", "", "- [ ] Same", "", "## Launch", "", "- [x] Same"].join(
        "\n",
      ),
    ),
  ).toEqual(["same"])
})

test.each(readdirSync("docs/releases").filter((file) => file.endsWith(".md")))(
  "every item in docs/releases/%s has its own headline",
  (file) => {
    expect(
      repeatedHeadlines(readFileSync(`docs/releases/${file}`, "utf8")),
      "the /checks and /checklist pages save checks and comments under the headline: reword one of the items",
    ).toEqual([])
  },
)

const untriaged = (source: string, replies: string[]) => {
  const lines = source.split("\n")
  return parseTodo(source)
    .sections.flatMap((section) => section.items)
    .filter((item) => {
      const at = lines.indexOf(item.line)
      const { notes, recommended } = recommendationOf(item, replies)
      return (
        !lines[at + 1]?.startsWith("  - Summary: ") ||
        Boolean(lines[at + 2]?.startsWith("  - Recommended: ")) !==
          Boolean(recommended) ||
        notes.some(
          (note) =>
            note.kind === "item" && /^(Recommended|Summary):/.test(note.text),
        )
      )
    })
    .map((item) => item.text)
}

const longSummaries = (source: string) =>
  parseTodo(source)
    .sections.flatMap((section) => section.items)
    .flatMap(({ summary = "" }) => {
      const prose = summary.replace(/`[^`]*`/g, "code")
      return prose.endsWith(".") &&
        !/[.?!] [A-Z]/.test(prose) &&
        prose.length <= 140
        ? []
        : [summary]
    })

test.each([
  [
    "untriaged",
    untriaged(
      [
        "## Launch",
        "",
        "- [ ] No summary",
        "  - Write the post.",
        "- [ ] A reply the page doesn't offer",
        "  - Summary: A post.",
        "  - Recommended: Ship it.",
        "- [ ] Out of order",
        "  - Recommended: Do it.",
        "  - Summary: A post.",
        "- [x] Done needs none",
      ].join("\n"),
      ["Do it"],
    ),
    ["No summary", "A reply the page doesn't offer", "Out of order"],
  ],
  [
    "longSummaries",
    longSummaries(
      [
        "## Launch",
        "",
        "- [ ] Two sentences",
        "  - Summary: A post. It says what changed.",
        "- [ ] No period",
        "  - Summary: A post",
      ].join("\n"),
    ),
    ["A post. It says what changed.", "A post"],
  ],
])("the %s rule flags its sample", (_, flagged, expected) => {
  expect(flagged).toEqual(expected)
})

describe.each(Object.values(releaseLists))("$href", ({ file, replies }) => {
  const source = readFileSync(file, "utf8")

  test(`starts every open item in ${file} with a Summary, then a Recommended reply when one fits`, () => {
    expect(
      untriaged(source, replies),
      `give each open item a "Summary:" note first, and when one of the page's replies (${replies.join(", ")}) fits, a "Recommended: <reply>. <reason>" note second`,
    ).toEqual([])
  })

  test(`keeps each summary in ${file} to one sentence of 140 characters at most`, () => {
    expect(longSummaries(source)).toEqual([])
  })
})
