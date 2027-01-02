import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { SHARED_SHEETS } from "../../scripts/shared-sheets.mjs"

const BUNDLES = [
  "packages/opui/css/compat.css",
  "packages/opui/css/components.css",
]

const sharedSheetProblems = (imports: string, listed: string[]) => {
  const imported = [...imports.matchAll(/@import\s+"\.\/([^"]+)"/g)]
    .map(([, file]) => `packages/opui/css/${file}`)
    .filter((file) => !BUNDLES.includes(file))
  return [
    ...imported
      .filter((file) => !listed.includes(file))
      .map(
        (file) =>
          `css/imports.css loads ${file} on every page, but scripts/shared-sheets.mjs doesn't list it`,
      ),
    ...listed
      .filter((file) => !imported.includes(file))
      .map(
        (file) =>
          `scripts/shared-sheets.mjs lists ${file}, which css/imports.css doesn't load`,
      ),
    ...(listed.join() === listed.toSorted().join()
      ? []
      : ["scripts/shared-sheets.mjs lists the sheets out of order"]),
  ]
}

test("scripts/shared-sheets.mjs lists every sheet css/imports.css loads beside the component bundles", () => {
  expect(SHARED_SHEETS.length).toBeGreaterThan(0)
  expect(
    sharedSheetProblems(
      readFileSync("packages/opui/css/imports.css", "utf8"),
      SHARED_SHEETS,
    ),
    "the checks that read the shared sheets miss a sheet the list leaves out",
  ).toEqual([])
})

test("the shared sheet check flags a sheet the list leaves out, one it lists that no page loads and a list out of order", () => {
  expect(
    sharedSheetProblems(
      '@import "./layers.css";\n@import "./components.css";\n@import "./reset.css";\n',
      ["packages/opui/css/old.css", "packages/opui/css/layers.css"],
    ),
  ).toEqual([
    "css/imports.css loads packages/opui/css/reset.css on every page, but scripts/shared-sheets.mjs doesn't list it",
    "scripts/shared-sheets.mjs lists packages/opui/css/old.css, which css/imports.css doesn't load",
    "scripts/shared-sheets.mjs lists the sheets out of order",
  ])
})
