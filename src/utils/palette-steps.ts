import paletteSource from "@opui/core/palette.css?raw"
import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"

const STEP = /^--ui-(color|gray)-(\d+)$/
const LIGHTNESS = /^oklch\(\s*from var\(--ui-palette-source\)\s+([\d.]+%)/

export const paletteSteps = (css = paletteSource) =>
  scanStylesheet(css).declarations.flatMap(({ property, value }) => {
    const [, family, step] = property.match(STEP) ?? []
    return family
      ? [
          {
            family,
            lightness: value.match(LIGHTNESS)?.[1],
            name: property,
            step: Number(step),
            value,
          },
        ]
      : []
  })
