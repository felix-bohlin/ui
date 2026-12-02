import paletteSource from "@opui/core/palette.css?raw"
import { specTokens } from "../tokens/catalog"
import type { TokenTier } from "../tokens/spec"

export const themeTokenTiers: Record<string, TokenTier> = Object.fromEntries(
  specTokens(paletteSource)
    .filter((token) => token.tier !== "global" && token.kind !== "local")
    .map((token) => [token.name, token.tier])
    .toSorted(([a], [b]) => (a < b ? -1 : 1)),
)
