import paletteSource from "@opui/core/palette.css?raw"
import { specTokens } from "../tokens/catalog"

export const themeTokenDescriptions: Record<string, string> =
  Object.fromEntries(
    specTokens(paletteSource)
      .map((token) => [token.name, token.description])
      .toSorted(([a], [b]) => (a < b ? -1 : 1)),
  )
