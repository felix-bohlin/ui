import { readdirSync } from "node:fs"
import { describe, expect, test } from "vitest"
import {
  customProperties,
  customPropertyRows,
  declaredCustomProperties,
  pageStylesheets,
} from "../../src/component-api/custom-properties"

const stylesheets = readdirSync("packages/opui/css/components")
  .filter((file) => file.endsWith(".css"))
  .map((file) => file.replace(/\.css$/, ""))
  .toSorted()

const RESTATED_DEFAULT = /\bdefaults? to\b/i

const restatedDefaults = (
  rows: { default?: string[]; description: string; name: string }[],
) =>
  rows
    .filter((row) => row.default && RESTATED_DEFAULT.test(row.description))
    .map((row) => row.name)

const pages = readdirSync("src/docs/components")
  .filter((file) => file.endsWith(".astro"))
  .map((file) => file.replace(/\.astro$/, ""))

describe("component custom properties", () => {
  test.each(stylesheets)(
    "%s.css documents every --_ property it declares",
    (stylesheet) => {
      expect(
        Object.keys(customProperties[stylesheet] ?? {}),
        `document the --_ properties ${stylesheet}.css declares, and only those, with sorted keys`,
      ).toEqual(declaredCustomProperties(stylesheet))
    },
  )

  test("no description restates the default the table shows", () => {
    expect(
      stylesheets.flatMap((stylesheet) =>
        restatedDefaults(customPropertyRows(stylesheet)).map(
          (name) => `${stylesheet}.css ${name}`,
        ),
      ),
      "the Default column shows the value or fallback chain pnpm build-tokens reads from the stylesheet: say what the property is for and which classes and states set it, not its default",
    ).toEqual([])
  })

  test("every documented stylesheet exists", () => {
    for (const stylesheet of Object.keys(customProperties)) {
      expect(stylesheets).toContain(stylesheet)
    }
  })

  test("every stylesheet with properties is shown on a page", () => {
    const shown = new Set(pages.flatMap(pageStylesheets))
    for (const stylesheet of stylesheets) {
      if (declaredCustomProperties(stylesheet).length > 0) {
        expect(shown, stylesheet).toContain(stylesheet)
      }
    }
  })
})

test("samples the restated default rule must flag and keep", () => {
  expect(
    restatedDefaults([
      {
        default: ["--ui-ease"],
        description: "Easing of the transitions. Defaults to `--ui-ease`.",
        name: "--_ease",
      },
      {
        default: ["--ui-ease"],
        description: "Easing of the transitions.",
        name: "--_kept",
      },
      {
        description: "Set by the states. Defaults to `0` in a group.",
        name: "--_scale",
      },
    ]),
  ).toEqual(["--_ease"])
})

test("reads the stylesheets and the pages", () => {
  expect(stylesheets.length).toBeGreaterThan(0)
  expect(pages.length).toBeGreaterThan(0)
})
