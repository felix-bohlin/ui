import type { CatalogToken } from "./catalog.ts"
import { scaleProblems, specProblems } from "./checks/entries.ts"
import {
  exportDescriptionProblems,
  exportedTokens,
  exportProblems,
} from "./checks/export.ts"
import { fallbackProblems, readProblems } from "./checks/reads.ts"
import { registrationProblems, themeCssProblems } from "./checks/theme.ts"
import { tierProblems } from "./checks/tiers.ts"
import { contrastTokens } from "./contrast.ts"
import { localDefaults } from "./local-defaults.ts"
import {
  deprecationProblems,
  type DeprecatedToken,
  renameProblems,
  withoutShims,
} from "./deprecated.ts"
import { DEPRECATED_TOKENS, RENAMED_TOKENS } from "./renamed.ts"
import { TOKEN_SECTIONS } from "./sections.ts"
import { switchQueries, tokenScopes } from "./selectors.ts"
import { tokenTiers, type TokenSection } from "./spec.ts"
import { tokenModel } from "./model.ts"
import { tokensJson } from "./tokens-json.ts"

const TOKENS_JSON = "packages/opui/tokens.json"
const BUILDER_TOKENS = "src/utils/theme-builder-tokens.json"
const LOCAL_DEFAULTS = "src/component-api/local-defaults.json"
const TIER_COUNTS = "src/tokens/tier-counts.json"
const THEME = "packages/opui/css/theme.base.css"
const PALETTE = "packages/opui/css/theme.palette.css"

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`

const tierCounts = (tokens: CatalogToken[]) =>
  Object.fromEntries(
    tokenTiers
      .filter((tier) => tier !== "local")
      .map((tier) => [
        tier,
        tokens.filter((token) => token.tier === tier).length,
      ]),
  )

export const builderTokens = (tokens: CatalogToken[]) =>
  Object.fromEntries(
    tokens
      .filter((token) => token.kind !== "local")
      .map((token) => [
        token.name,
        {
          ...(token.kind === "optional" &&
            !token.perComponent &&
            token.fallback !== undefined && { fallback: token.fallback }),
          kind: token.kind,
          ...(token.perComponent && { perComponent: true }),
          ...(token.presence && { presence: true }),
          ...(token.promise && { promise: token.promise }),
          ...(token.type && { type: token.type }),
        },
      ]),
  )

export const buildTokens = ({
  components,
  deprecated = DEPRECATED_TOKENS,
  exports = [],
  palette: shimmedPalette,
  renamed = RENAMED_TOKENS,
  resolver,
  sections = TOKEN_SECTIONS,
  sheets: shimmedSheets,
  theme: shimmedTheme,
  version,
}: {
  components?: { name: string; page: string; stylesheets: string[] }[]
  deprecated?: Record<string, DeprecatedToken>
  exports?: { file: string; resolver: unknown }[]
  palette: string
  renamed?: Record<string, string>
  resolver?: unknown
  sections?: TokenSection[]
  sheets: { css: string; file: string }[]
  theme: string
  version: string
}) => {
  const model = tokenModel({
    deprecated,
    palette: shimmedPalette,
    sections,
    theme: shimmedTheme,
  })
  const { palette, theme, tokens } = model
  const sheets = shimmedSheets.map(({ css, file }) => ({
    css: withoutShims(css, deprecated),
    file,
  }))
  const builder = builderTokens(tokens)
  const exported = exportedTokens(resolver)
  return {
    outputs: new Map([
      [BUILDER_TOKENS, json(builder)],
      [LOCAL_DEFAULTS, json(localDefaults(sheets))],
      [TIER_COUNTS, json(tierCounts(tokens))],
      [
        TOKENS_JSON,
        json(
          tokensJson(model.sections, {
            derived: {
              followsContrast: contrastTokens({
                sheets,
                themes: [theme, palette],
                tokens: model.themeTokens,
              }),
              queriedBy: switchQueries(
                sheets.map(({ css }) => css),
                new Set(
                  tokens
                    .filter((token) => token.kind === "switch")
                    .map((token) => token.name),
                ),
              ),
              scopes: tokenScopes([theme, palette]),
            },
            deprecated,
            exported: exported?.values,
            renamed,
            version,
          }),
        ),
      ],
    ]),
    problems: [
      ...specProblems(tokens),
      ...themeCssProblems(theme, tokens, sections),
      ...readProblems(tokens, sheets),
      ...fallbackProblems(tokens, sheets),
      ...renameProblems(tokens, renamed),
      ...registrationProblems(theme, tokens),
      ...scaleProblems(tokens),
      ...(components
        ? tierProblems({
            components,
            sections,
            sheets: sheets.filter(({ file }) => file !== PALETTE),
            themes: [theme, palette],
            tokens,
          })
        : []),
      ...exportProblems(tokens, exported, version),
      ...exportDescriptionProblems(tokens, exports),
      ...deprecationProblems({
        declared: new Set(
          tokens.filter((token) => !token.optional).map(({ name }) => name),
        ),
        deprecated,
        names: new Set(tokens.map(({ name }) => name)),
        renamed,
        sheets: shimmedSheets,
        sources: [
          { css: shimmedTheme, file: THEME },
          { css: shimmedPalette, file: PALETTE },
        ],
        version,
      }),
    ],
  }
}
