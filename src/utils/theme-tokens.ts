import paletteSource from "@opui/core/palette.css?raw"
import themeSource from "@opui/css/theme.css?raw"
import { tokenCatalog } from "../tokens/catalog"
import { TOKEN_SECTIONS } from "../tokens/sections"
import { parseThemeTokens } from "../tokens/theme-css"

const catalogTokens = () =>
  tokenCatalog({ palette: paletteSource, theme: themeSource })

export const themeTokenSections = () => {
  const tokens = catalogTokens()
  const notes = new Map(
    parseThemeTokens(themeSource).map((section) => [
      section.title,
      section.note,
    ]),
  )
  return TOKEN_SECTIONS.map((section) => ({
    key: section.key,
    note: section.note ?? notes.get(section.title),
    title: section.title,
    tokens: tokens.filter((token) => token.section === section.key),
  }))
}

export const themeTokens = () =>
  catalogTokens().filter((token) => token.kind !== "local")

const SCALE_PRIMITIVES = ["--ui-density", "--ui-space-scale"]
const EXTENT = /-(gap|inset|margin|padding|size|space)(-|$)/

export const scaledTokens = (tokens = themeTokens()) => {
  const scaled = new Map<string, string>()
  const primitiveOf = (value: string) =>
    SCALE_PRIMITIVES.find((primitive) => value.includes(`var(${primitive})`)) ??
    [...scaled].find(([name]) => value.includes(`var(${name})`))?.[1]
  let grew = true
  while (grew) {
    grew = false
    for (const token of tokens) {
      if (scaled.has(token.name) || !EXTENT.test(token.name)) continue
      const primitive = primitiveOf(token.value)
      if (primitive) {
        scaled.set(token.name, primitive)
        grew = true
      }
    }
  }
  return scaled
}
