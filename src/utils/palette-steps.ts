import paletteSource from "@opui/core/palette.css?raw"
import { paletteSteps as steps } from "../tokens/catalog"

export const paletteSteps = (css = paletteSource) => steps(css)
