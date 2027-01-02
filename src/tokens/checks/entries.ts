import { absoluteLength } from "../../../packages/opui/bin/stylesheet.mjs"
import { inTheme, type CatalogToken, type SpecToken } from "../catalog.ts"
import { sectionFile } from "../sections.ts"
import { nameScale } from "../token-names.ts"
import { readsScale, scaledTokens } from "../tokens-json.ts"

const LOCAL = "--_"

const namesOf = (link: string) => {
  if (link.includes(LOCAL)) return []
  if (!link.includes("(")) return [link]
  return link.match(/--ui-[\w-]+/g) ?? [link]
}

export const specProblems = (tokens: SpecToken[]) => {
  const names = new Set(tokens.map((token) => token.name))
  return tokens.flatMap((token) => {
    const problems: string[] = []
    const at = `${sectionFile(token.section)}: ${token.name}`
    const { chain, unset } = token
    if (unset === undefined) {
      if (chain.some((link) => link.includes(LOCAL))) {
        problems.push(
          `${at} falls back to a local token, which a theme never sees, so its chain can't say what an unset theme gets: say it in the description's unset`,
        )
      }
    } else if (chain.length > 0) {
      const named = namesOf(chain[0])
      if (
        named.length > 0 &&
        !named.some((name) => unset.includes(`\`${name}\``))
      ) {
        problems.push(
          `${at} says what an unset theme gets in its own words without naming the first link of its fallback (${named.map((name) => `\`${name}\``).join(" or ")}): name it in backticks, or leave out unset to let the chain say it`,
        )
      }
    }
    if (
      token.kind === "optional" &&
      token.example === undefined &&
      chain[0]?.includes(LOCAL)
    ) {
      problems.push(
        `${at} falls back to ${chain[0]}, which reads a local token no theme can set, so theme.base.css has no value an unset theme gets to list: give the entry an example`,
      )
    }
    if (token.kind === "switch" && token.fallback !== undefined) {
      if (!token.options?.includes(token.fallback)) {
        problems.push(
          `${at} falls back to ${token.fallback}, which is none of its options`,
        )
      }
    }
    for (const against of token.promise?.against ?? []) {
      for (const name of against.match(/--ui-[\w-]+/g) ?? []) {
        if (!names.has(name)) {
          problems.push(`${at} promises contrast against ${name}, no token`)
        }
      }
    }
    return problems
  })
}

const NAMED = {
  "--ui-density": "the size of a part",
  "--ui-font-scale": "a font size",
  "--ui-space-scale": "a space",
}

export const scaleProblems = (tokens: CatalogToken[]) => {
  const themed = tokens.filter(inTheme)
  const scaled = scaledTokens(themed)
  return themed.flatMap((token) => {
    const at = `${sectionFile(token.section)}: ${token.name}`
    const named = nameScale(token.name)
    const read = readsScale(token.value, scaled)
    if (token.unscaled !== undefined) {
      if (!named) {
        return [
          `${at} says why it follows none of --ui-density, --ui-font-scale and --ui-space-scale, but its name names no space, font size or size of a part, so no theme expects it to: remove unscaled`,
        ]
      }
      return read
        ? [
            `${at} says why it follows none of --ui-density, --ui-font-scale and --ui-space-scale, but its default ${token.value} follows ${read}: remove unscaled`,
          ]
        : []
    }
    if (!named || read === named) return []
    const what = NAMED[named]
    if (read) {
      return [
        `${at} names ${what}, so a theme expects it to follow ${named}, but its default ${token.value} follows ${read}: scale the default by ${named} instead`,
      ]
    }
    if (!absoluteLength(token.value)) return []
    return [
      `${at} names ${what}, so a theme expects it to follow ${named}, but its default ${token.value} is an absolute length that doesn't: scale the default by ${named}, make it relative to the text, or say in the entry's unscaled why it follows none of them`,
    ]
  })
}
