// @ts-check
import { splitTopLevel, tidy } from "./stylesheet.mjs"

/** @typedef {[number, number, number, number]} Rgba */

const NUMBER = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`

const NAMED = /** @type {Record<string, Rgba>} */ ({
  black: [0, 0, 0, 1],
  white: [1, 1, 1, 1],
})

/** @param {number} value */
const clip = (value) => Math.min(1, Math.max(0, value))

/** @param {number} channel */
const toGamma = (channel) =>
  channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055

/** @param {number} channel */
const toLinear = (channel) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4

/**
 * @param {string} text
 * @param {number} whole
 */
const amount = (text, whole) => {
  if (/^none$/i.test(text)) return 0
  const match = text.match(new RegExp(`^(${NUMBER})(%?)$`, "i"))
  if (!match) return undefined
  return match[2] ? (Number(match[1]) / 100) * whole : Number(match[1])
}

/** @param {string} text */
const degrees = (text) => amount(text.replace(/deg$/i, ""), 0)

/**
 * @param {number} lightness
 * @param {number} chroma
 * @param {number} hue
 * @returns {[number, number, number]}
 */
const oklchToSrgb = (lightness, chroma, hue) => {
  const angle = (hue * Math.PI) / 180
  const a = chroma * Math.cos(angle)
  const b = chroma * Math.sin(angle)
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    toGamma(clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    toGamma(clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    toGamma(clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)),
  ]
}

/**
 * @param {number} hue
 * @param {number} saturation
 * @param {number} lightness
 * @returns {[number, number, number]}
 */
const hslToSrgb = (hue, saturation, lightness) => {
  /** @param {number} offset */
  const channel = (offset) => {
    const k = (((offset + hue / 30) % 12) + 12) % 12
    return (
      lightness -
      saturation *
        Math.min(lightness, 1 - lightness) *
        Math.max(-1, Math.min(k - 3, 9 - k, 1))
    )
  }
  return [channel(0), channel(8), channel(4)]
}

/**
 * @param {string} text
 * @returns {Rgba | undefined}
 */
const parseHex = (text) => {
  const digits = text.match(
    /^#((?:[\da-f]{3}){1,2}|[\da-f]{4}|[\da-f]{8})$/i,
  )?.[1]
  if (!digits) return undefined
  const size = digits.length > 4 ? 2 : 1
  const channels = Array.from(
    { length: digits.length / size },
    (_, index) =>
      parseInt(
        digits.slice(index * size, (index + 1) * size).padEnd(2, digits[index]),
        16,
      ) / 255,
  )
  const [red, green, blue, alpha = 1] = channels
  return [red, green, blue, alpha]
}

/**
 * @param {string} value
 * @param {boolean} dark
 * @returns {Rgba | undefined}
 */
export const plainColor = (value, dark) => {
  const text = tidy(value).toLowerCase()
  if (text in NAMED) return NAMED[text]
  if (text.startsWith("#")) return parseHex(text)
  const call = text.match(/^(hsla?|light-dark|oklch|rgba?)\((.*)\)$/)
  if (!call) return undefined
  const [, name, inner] = call
  if (name === "light-dark") {
    const sides = splitTopLevel(inner, ",")
    return sides.length === 2
      ? plainColor(sides[dark ? 1 : 0], dark)
      : undefined
  }
  const parts = inner.split(/[\s,/]+/).filter(Boolean)
  if (parts.length < 3 || parts.length > 4) return undefined
  const [first, second, third] =
    name === "oklch"
      ? [amount(parts[0], 1), amount(parts[1], 0.4), degrees(parts[2])]
      : name.startsWith("hsl")
        ? [degrees(parts[0]), amount(parts[1], 100), amount(parts[2], 100)]
        : parts.slice(0, 3).map((part) => amount(part, 255))
  const alpha = parts.length > 3 ? amount(parts[3], 1) : 1
  if (
    first === undefined ||
    second === undefined ||
    third === undefined ||
    alpha === undefined
  ) {
    return undefined
  }
  const [red, green, blue] =
    name === "oklch"
      ? oklchToSrgb(clip(first), Math.max(0, second), third)
      : name.startsWith("hsl")
        ? hslToSrgb(first, clip(second / 100), clip(third / 100))
        : [clip(first / 255), clip(second / 255), clip(third / 255)]
  return [red, green, blue, clip(alpha)]
}

/** @param {number[]} color */
const luminance = ([red, green, blue]) =>
  0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue)

/**
 * @param {Rgba} text
 * @param {Rgba} surface
 */
export const contrastOf = (text, surface) => {
  if (surface[3] < 1) return undefined
  const shown = text
    .slice(0, 3)
    .map((channel, index) => channel * text[3] + surface[index] * (1 - text[3]))
  const [high, low] = [luminance(shown), luminance(surface)].toSorted(
    (a, b) => b - a,
  )
  return (high + 0.05) / (low + 0.05)
}
