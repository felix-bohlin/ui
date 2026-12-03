import { tokenCatalog } from "./catalog.ts"
import {
  fallbackProblems,
  readProblems,
  specProblems,
  themeCssProblems,
} from "./checks.ts"
import { localDefaults } from "./local-defaults.ts"
import { TOKEN_SECTIONS } from "./sections.ts"
import type { TokenSection } from "./spec.ts"
import { tokensJson } from "./tokens-json.ts"

const TOKENS_JSON = "packages/opui/tokens.json"
const BUILDER_TOKENS = "src/utils/theme-builder-tokens.json"
const LOCAL_DEFAULTS = "src/component-api/local-defaults.json"

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`

export const buildTokens = ({
  palette,
  sections = TOKEN_SECTIONS,
  sheets,
  theme,
}: {
  palette: string
  sections?: TokenSection[]
  sheets: { css: string; file: string }[]
  theme: string
}) => {
  const tokens = tokenCatalog({ palette, sections, theme })
  const builder = Object.fromEntries(
    tokens
      .filter((token) => token.kind !== "local")
      .map((token) => [
        token.name,
        {
          ...(token.promise && { promise: token.promise }),
          ...(token.type && { type: token.type }),
        },
      ]),
  )
  return {
    outputs: new Map([
      [BUILDER_TOKENS, json(builder)],
      [LOCAL_DEFAULTS, json(localDefaults(sheets))],
      [
        TOKENS_JSON,
        json(
          tokensJson(
            sections.map((section) => ({
              key: section.key,
              tokens: tokens.filter((token) => token.section === section.key),
            })),
          ),
        ),
      ],
    ]),
    problems: [
      ...specProblems(tokens),
      ...themeCssProblems(theme, tokens, sections),
      ...readProblems(tokens, sheets),
      ...fallbackProblems(tokens, sheets),
    ],
  }
}
