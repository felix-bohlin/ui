import { baseTokens, type Theme, type ThemeTokens } from "./theme"

export const inlineTokens = (defaults: ThemeTokens, theme: Theme) =>
  Object.entries({
    ...defaults,
    ...baseTokens(theme),
    ...theme.tokens,
  })
    .map(([token, value]) => `${token}: ${value}`)
    .join("; ")
