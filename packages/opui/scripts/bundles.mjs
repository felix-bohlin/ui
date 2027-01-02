import { baselineYear, baselineYears, withoutCompat } from "./features.mjs"

const library = ["css/imports.css"]

export const bundles = [
  { inputs: library, out: "opui.css" },
  {
    inputs: ["css/components.css", "css/compat.css"],
    out: "opui.components.css",
  },
  { inputs: ["css/open-props.css"], out: "op.css" },
  ...baselineYears().map((year) => ({
    inputs: library,
    out: `opui.baseline-${year}.css`,
    plugins: [baselineYear(year)],
  })),
  { inputs: library, out: "opui.no-compat.css", plugins: [withoutCompat()] },
]
