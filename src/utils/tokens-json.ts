import { varOf } from "../../packages/opui/bin/stylesheet.mjs"
import { scaledTokens, themeTokenSections } from "./theme-tokens"

const NUMBER = /^-?\d*\.?\d+$/
const LENGTH = /^(-?\d*\.?\d+)(px|rem)$/

const tokenValue = (
  value: string,
  type: string | undefined,
  paths: Map<string, string>,
) => {
  if (type === "number" && NUMBER.test(value)) return Number(value)
  const length = type === "dimension" ? value.match(LENGTH) : null
  if (length) return { unit: length[2], value: Number(length[1]) }
  const alias = varOf(value)
  if (alias && alias.fallback === undefined && paths.has(alias.token))
    return `{${paths.get(alias.token)}}`
  return value
}

export const tokensJson = () => {
  const sections = themeTokenSections().filter(
    (section) => section.tokens.length > 0,
  )
  const scaled = scaledTokens()
  const paths = new Map(
    sections.flatMap((section) =>
      section.tokens.map((token) => [
        token.name,
        `${section.key}.${token.name.replace(/^--/, "")}`,
      ]),
    ),
  )
  return Object.fromEntries(
    sections.map((section) => [
      section.key,
      Object.fromEntries(
        section.tokens.map((token) => {
          const { type } = token
          const value = tokenValue(token.value, type, paths)
          const modes = {
            ...(token.dark && { dark: token.dark }),
            ...(token.moreContrast &&
              token.moreContrast !== token.value && {
                "more-contrast": token.moreContrast,
              }),
          }
          return [
            token.name.replace(/^--/, ""),
            {
              $description: token.description,
              $extensions: {
                opui: {
                  ...(!token.optional &&
                    value !== token.value && { css: token.value }),
                  cssVar: token.name,
                  ...(token.optional && { example: token.value }),
                  ...(Object.keys(modes).length > 0 && { modes }),
                  ...(token.optional && { optional: true }),
                  ...(token.promise && { promise: token.promise }),
                  ...(scaled.has(token.name) && {
                    scaledBy: scaled.get(token.name),
                  }),
                  tier: token.tier,
                },
              },
              ...(type && { $type: type }),
              ...(!token.optional && { $value: value }),
            },
          ]
        }),
      ),
    ]),
  )
}
