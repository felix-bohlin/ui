import { scanStylesheet, tidy } from "../../packages/opui/bin/stylesheet.mjs"
import { foldHue } from "./palette-hue"

const files = import.meta.glob<string>("../../packages/opui/themes/*.css", {
  eager: true,
  import: "default",
  query: "?raw",
})

const LABELS = new Map([
  ["govuk", "GOV.UK"],
  ["vice-city", "Vice City"],
])

export const EXAMPLE_THEMES = Object.entries(files)
  .map(([path, css]) => {
    const name = path.match(/themes\/([^/]+)\.css$/)![1]
    const { declarations } = scanStylesheet(css)
    const block = declarations
      .find(({ rules }) => /^:where\(html[^)]*\)$/.test(rules.at(-1) ?? ""))
      ?.rules.join(" > ")
    const tokens = foldHue(
      Object.fromEntries(
        declarations
          .filter(
            ({ property, rules }) =>
              (rules.join(" > ") === block && property.startsWith("--")) ||
              (rules.at(-1) === ":where(html)" &&
                property === "--ui-palette-hue"),
          )
          .map(({ property, value }) => [property, tidy(value)]),
      ),
    )
    return {
      css,
      label: LABELS.get(name) ?? `${name[0].toUpperCase()}${name.slice(1)}`,
      name,
      tokens,
    }
  })
  .toSorted((a, b) => a.name.localeCompare(b.name))

export const exampleTheme = (name?: string | null) =>
  EXAMPLE_THEMES.find((theme) => theme.name === name)
