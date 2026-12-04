import { tokenCatalog, type CatalogToken } from "./catalog.ts"
import {
  exportedTokens,
  exportProblems,
  fallbackProblems,
  readProblems,
  registrationProblems,
  renameProblems,
  scaleProblems,
  specProblems,
  themeCssProblems,
} from "./checks.ts"
import { contrastTokens } from "./contrast.ts"
import { localDefaults } from "./local-defaults.ts"
import {
  deprecationProblems,
  type DeprecatedToken,
  withoutShims,
} from "./deprecated.ts"
import { DEPRECATED_TOKENS, RENAMED_TOKENS } from "./renamed.ts"
import { TOKEN_SECTIONS } from "./sections.ts"
import { switchQueries, tokenScopes } from "./selectors.ts"
import { tokenTiers, type TokenSection } from "./spec.ts"
import { tokensJson } from "./tokens-json.ts"

const TOKENS_JSON = "packages/opui/tokens.json"
const BUILDER_TOKENS = "src/utils/theme-builder-tokens.json"
const LOCAL_DEFAULTS = "src/component-api/local-defaults.json"
const RENAMED = "src/utils/renamed-tokens.json"
const TIER_COUNTS = "src/tokens/tier-counts.json"
const THEME = "packages/opui/css/theme.css"
const PALETTE = "packages/opui/core/palette.css"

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
          group: token.section,
          kind: token.kind,
          ...(token.perComponent && { perComponent: true }),
          ...(token.presence && { presence: true }),
          ...(token.promise && { promise: token.promise }),
          ...(token.type && { type: token.type }),
        },
      ]),
  )

export const buildTokens = ({
  deprecated = DEPRECATED_TOKENS,
  palette: shimmedPalette,
  renamed = RENAMED_TOKENS,
  resolver,
  sections = TOKEN_SECTIONS,
  sheets: shimmedSheets,
  theme: shimmedTheme,
  version,
}: {
  deprecated?: Record<string, DeprecatedToken>
  palette: string
  renamed?: Record<string, string>
  resolver?: unknown
  sections?: TokenSection[]
  sheets: { css: string; file: string }[]
  theme: string
  version: string
}) => {
  const palette = withoutShims(shimmedPalette, deprecated)
  const sheets = shimmedSheets.map(({ css, file }) => ({
    css: withoutShims(css, deprecated),
    file,
  }))
  const theme = withoutShims(shimmedTheme, deprecated)
  const tokens = tokenCatalog({ palette, sections, theme })
  const builder = builderTokens(tokens)
  const exported = exportedTokens(resolver)
  return {
    outputs: new Map([
      [BUILDER_TOKENS, json(builder)],
      [LOCAL_DEFAULTS, json(localDefaults(sheets))],
      [
        RENAMED,
        json(
          Object.fromEntries(
            [
              ...Object.entries(renamed),
              ...Object.entries(deprecated).map(([from, { to }]) => [from, to]),
            ].toSorted(([a], [b]) => a.localeCompare(b)),
          ),
        ),
      ],
      [TIER_COUNTS, json(tierCounts(tokens))],
      [
        TOKENS_JSON,
        json(
          tokensJson(
            sections.map((section) => ({
              key: section.key,
              tokens: tokens.filter((token) => token.section === section.key),
            })),
            {
              derived: {
                followsContrast: contrastTokens({
                  sheets,
                  themes: [theme, palette],
                  tokens: tokens.filter((token) => token.kind !== "local"),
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
            },
          ),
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
      ...exportProblems(tokens, exported, version),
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
