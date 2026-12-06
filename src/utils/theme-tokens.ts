import paletteSource from "@opui/core/theme.palette.css?raw"
import themeSource from "@opui/css/theme.base.css?raw"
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
