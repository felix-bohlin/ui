import { tokenCatalog } from "./catalog.ts"
import { type DeprecatedToken, withoutShims } from "./deprecated.ts"
import { DEPRECATED_TOKENS } from "./renamed.ts"
import { TOKEN_SECTIONS } from "./sections.ts"
import type { TokenSection } from "./spec.ts"
import { parseThemeTokens } from "./theme-css.ts"

export const tokenModel = ({
  deprecated = DEPRECATED_TOKENS,
  palette: shimmedPalette,
  sections = TOKEN_SECTIONS,
  theme: shimmedTheme,
}: {
  deprecated?: Record<string, DeprecatedToken>
  palette: string
  sections?: TokenSection[]
  theme: string
}) => {
  const palette = withoutShims(shimmedPalette, deprecated)
  const theme = withoutShims(shimmedTheme, deprecated)
  const tokens = tokenCatalog({ palette, sections, theme })
  const notes = new Map(
    parseThemeTokens(theme).map((section) => [section.title, section.note]),
  )
  return {
    palette,
    sections: sections.map((section) => ({
      key: section.key,
      note: section.note ?? notes.get(section.title),
      title: section.title,
      tokens: tokens.filter((token) => token.section === section.key),
    })),
    theme,
    themeTokens: tokens.filter((token) => token.kind !== "local"),
    tokens,
  }
}
