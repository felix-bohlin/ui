import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { expect, test } from "vitest"
import opui from "../../packages/opui/package.json"
import { themeTokens } from "../../src/utils/theme-tokens"
import { changesSince, sectionsIn } from "../../src/utils/changelog-file"
import released from "./released-tokens.json"

const TOKENS_JSON = "packages/opui/tokens.json"

const tokenPaths = (json: Record<string, unknown>) =>
  new Map(
    Object.entries(json)
      .filter(([group]) => !group.startsWith("$"))
      .flatMap(([group, tokens]) =>
        Object.entries(
          tokens as Record<
            string,
            { $extensions: Record<string, { cssVar: string }> }
          >,
        ).map(([key, token]) => [
          token.$extensions["dev.opui"].cssVar,
          `${group}.${key}`,
        ]),
      ),
  )

if (process.env.RELEASED_RECORD) {
  const paths = existsSync(TOKENS_JSON)
    ? Object.fromEntries(
        [...tokenPaths(JSON.parse(readFileSync(TOKENS_JSON, "utf8")))].toSorted(
          ([a], [b]) => a.localeCompare(b),
        ),
      )
    : undefined
  writeFileSync(
    "tests/unit/released-tokens.json",
    `${JSON.stringify(
      {
        version: opui.version,
        tokens: themeTokens()
          .map((token) => token.name)
          .toSorted(),
        ...(paths && { paths }),
      },
      null,
      2,
    )}\n`,
  )
}

const { paths: releasedPaths = {} } = released as {
  paths?: Record<string, string>
}

const changelog = readFileSync("packages/opui/CHANGELOG.md", "utf8")
const breaking = sectionsIn(changesSince(changelog, released.version))
  .filter(({ title }) => title === "Breaking" || title === "Removed")
  .map(({ body }) => body)
  .join("\n")

const breakingOnly = sectionsIn(changesSince(changelog, released.version))
  .filter(({ title }) => title === "Breaking")
  .map(({ body }) => body)
  .join("\n")

const moved = (
  paths: Record<string, string>,
  current: Map<string, string>,
  logged: string,
) =>
  Object.entries(paths).flatMap(([name, path]) =>
    current.get(name) === path || logged.includes(`\`${name}\``)
      ? []
      : [`${name}: ${path} is now ${current.get(name) ?? "gone"}`],
  )

const unlogged = (tokens: string[], current: Set<string>, logged: string) => {
  const prefixed = logged.includes("`--ui-`")
  return tokens.filter(
    (name) =>
      !current.has(name) &&
      !(prefixed && current.has(`--ui-${name.slice(2)}`)) &&
      !logged.includes(`\`${name}\``),
  )
}

test("released tokens still exist or are logged as Breaking or Removed", () => {
  expect(
    unlogged(
      released.tokens,
      new Set(themeTokens().map((token) => token.name)),
      breaking,
    ),
    "removed without a Breaking or Removed entry",
  ).toEqual([])
})

test("the rule flags a token that disappeared without an entry", () => {
  const current = new Set(["--ui-kept", "--ui-renamed"])
  expect(unlogged(["--ui-kept", "--ui-gone"], current, "")).toEqual([
    "--ui-gone",
  ])
  expect(unlogged(["--ui-gone"], current, "- `--ui-gone` is gone.")).toEqual([])
  expect(
    unlogged(["--renamed"], current, "- Tokens gain the `--ui-` prefix."),
  ).toEqual([])
})

test("released tokens keep their tokens.json path or are named in a Breaking entry", () => {
  expect(
    moved(
      releasedPaths,
      tokenPaths(JSON.parse(readFileSync(TOKENS_JSON, "utf8"))),
      breakingOnly,
    ),
    "a design tool's alias to the old path breaks",
  ).toEqual([])
})

test("the paths start with the first recorded release that ships tokens.json, since 5.4.3 has none", () => {
  expect("paths" in released).toBe(released.version !== "5.4.3")
})

test("the path rule flags a token that moved without a Breaking entry", () => {
  const current = new Map([
    ["--ui-kept", "card.ui-kept"],
    ["--ui-moved", "panel.ui-moved"],
  ])
  const paths = {
    "--ui-gone": "card.ui-gone",
    "--ui-kept": "card.ui-kept",
    "--ui-moved": "card.ui-moved",
  }
  expect(moved(paths, current, "")).toEqual([
    "--ui-gone: card.ui-gone is now gone",
    "--ui-moved: card.ui-moved is now panel.ui-moved",
  ])
  expect(
    moved(paths, current, "- `--ui-moved` moves to `panel`, `--ui-gone` goes."),
  ).toEqual([])
})

test("the released version is in the CHANGELOG", () => {
  expect(changelog).toContain(`\n## ${released.version} `)
})
