import type { ThemeTokens } from "./theme"

const HUE = "--ui-palette-hue"

const SOURCE = "--ui-palette-source"

const PLAIN = /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+(-?[\d.]+)(?:deg)?\s*\)$/i

const ON_HUE =
  /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+var\(--ui-palette-hue\)\s*\)$/i

const NUMBER = /^-?[\d.]+(?:deg)?$/i

export const splitHue = (tokens: ThemeTokens) => {
  const { [HUE]: hue, ...rest } = tokens
  const plain = rest[SOURCE]?.trim().match(PLAIN)
  if (!plain) return { hue, tokens: rest }
  const [, lightness, chroma, angle] = plain
  return {
    hue: angle,
    tokens: {
      ...rest,
      [SOURCE]: `oklch(${lightness} ${chroma} var(${HUE}))`,
    },
  }
}

export const foldHue = (tokens: ThemeTokens) => {
  const onHue = tokens[SOURCE]?.trim().match(ON_HUE)
  const hue = tokens[HUE]?.trim()
  if (!onHue || !hue || !NUMBER.test(hue)) return tokens
  return {
    ...Object.fromEntries(
      Object.entries(tokens).filter(([name]) => name !== HUE),
    ),
    [SOURCE]: `oklch(${onHue[1]} ${onHue[2]} ${hue})`,
  }
}
