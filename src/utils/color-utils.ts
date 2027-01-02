/**
 * Minimal hex ↔ OKLCH conversion utilities.
 *
 * Used by the theme brand color to move a picked color's lightness until it
 * reads against the surface.
 *
 * Algorithm: hex → linear sRGB → OKLab → OKLCH  (Björn Ottosson, 2020)
 */

function toLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

/** Convert a 6-digit hex string (e.g. "#3b62d9") to OKLCH components. */
function hexToOklch(hex: string): { L: number; C: number; H: number } {
  return srgbToOklch(
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  )
}

export function srgbToOklch(
  r: number,
  g: number,
  b: number,
): { L: number; C: number; H: number } {
  const lr = toLinear(r)
  const lg = toLinear(g)
  const lb = toLinear(b)

  // linear sRGB → OKLab (cube-root stage)
  const l_ = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  )
  const m_ = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  )
  const s_ = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  )

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_

  const C = Math.sqrt(a * a + bk * bk)
  let H = Math.atan2(bk, a) * (180 / Math.PI)
  if (H < 0) H += 360

  return { L, C, H }
}

export type Oklch = { C: number; H: number; L: number }

function oklchToLinearSrgb(
  L: number,
  C: number,
  H: number,
): [number, number, number] {
  const hRad = H * (Math.PI / 180)
  const a = C * Math.cos(hRad)
  const b = C * Math.sin(hRad)

  // OKLab → linear sRGB (cube stage)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b

  const l = l_ * l_ * l_
  const m = m_ * m_ * m_
  const s = s_ * s_ * s_

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const oklchToLab = (L: number, C: number, H: number) => {
  const hRad = H * (Math.PI / 180)
  return [L, C * Math.cos(hRad), C * Math.sin(hRad)]
}

const toGamma = (channel: number) =>
  channel <= 0.0031308
    ? 12.92 * channel
    : 1.055 * Math.pow(channel, 1 / 2.4) - 0.055

const toSrgb = (L: number, C: number, H: number) =>
  oklchToLinearSrgb(L, C, H).map(toGamma)

const inSrgb = (channels: number[]) =>
  channels.every((channel) => channel >= 0 && channel <= 1)

const clip = (channels: number[]) =>
  channels.map((channel) => Math.min(1, Math.max(0, channel)))

const srgbDistance = (L: number, C: number, H: number, clipped: number[]) => {
  const { C: c, H: h, L: l } = srgbToOklch(clipped[0], clipped[1], clipped[2])
  const [l1, a1, b1] = oklchToLab(L, C, H)
  const [l2, a2, b2] = oklchToLab(l, c, h)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

const JND = 0.02
const MAPPING_EPSILON = 0.0001

function oklchToSrgbGamut(L: number, C: number, H: number) {
  if (L >= 1) return [1, 1, 1]
  if (L <= 0) return [0, 0, 0]
  const origin = toSrgb(L, C, H)
  if (inSrgb(origin)) return origin
  let clipped = clip(origin)
  if (srgbDistance(L, C, H, clipped) < JND) return clipped
  let min = 0
  let max = C
  let minInGamut = true
  while (max - min > MAPPING_EPSILON) {
    const chroma = (min + max) / 2
    const current = toSrgb(L, chroma, H)
    if (minInGamut && inSrgb(current)) {
      min = chroma
      continue
    }
    clipped = clip(current)
    const distance = srgbDistance(L, chroma, H, clipped)
    if (distance < JND) {
      if (JND - distance < MAPPING_EPSILON) return clipped
      minInGamut = false
      min = chroma
    } else {
      max = chroma
    }
  }
  return clipped
}

export function oklchToHex(L: number, C: number, H: number) {
  return `#${clip(oklchToSrgbGamut(L, C, H))
    .map((channel) =>
      Math.round(channel * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`
}

const SRGB_TO_P3 = [
  [0.8224621209, 0.177537879, 0],
  [0.0331941989, 0.9668058011, 0],
  [0.0170826307, 0.0723974407, 0.9105199286],
]

const GAMUT_EPSILON = 0.0005

const inUnit = (channels: number[]) =>
  channels.every(
    (channel) => channel >= -GAMUT_EPSILON && channel <= 1 + GAMUT_EPSILON,
  )

const P3_LUMINANCE = [0.2289745641, 0.6917385218, 0.0792869141]

const SRGB_LUMINANCE = [0.2126, 0.7152, 0.0722]

const toP3 = (srgb: number[]) =>
  SRGB_TO_P3.map((row) =>
    row.reduce((sum, weight, index) => sum + weight * srgb[index], 0),
  )

const clippedLuminance = (channels: number[], weights: number[]) =>
  channels.reduce(
    (sum, channel, index) =>
      sum + weights[index] * Math.min(1, Math.max(0, channel)),
    0,
  )

export function oklchGamut(L: number, C: number, H: number) {
  const srgb = oklchToLinearSrgb(L, C, H)
  if (inUnit(srgb)) return "srgb"
  return inUnit(toP3(srgb)) ? "p3" : "wide"
}

export function oklchLuminances(L: number, C: number, H: number) {
  const srgb = oklchToLinearSrgb(L, C, H)
  return [
    clippedLuminance(srgb, SRGB_LUMINANCE),
    clippedLuminance(toP3(srgb), P3_LUMINANCE),
  ]
}

const NUMBER = String.raw`(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)`

const OKLCH = new RegExp(
  String.raw`^oklch\(\s*${NUMBER}(%?)\s+${NUMBER}(%?)\s+(?:${NUMBER}(?:deg)?|none)\s*(?:\/\s*${NUMBER}(%?)\s*)?\)$`,
  "i",
)

export function parseOklch(value: string): (Oklch & { alpha: number }) | null {
  const match = OKLCH.exec(value.trim())
  if (!match) return null
  const [, l, lPercent, c, cPercent, h, alpha, alphaPercent] = match
  const L = Number(l) / (lPercent ? 100 : 1)
  const C = cPercent ? (Number(c) * 0.4) / 100 : Number(c)
  const hue = h === undefined ? 0 : Number(h)
  return {
    C: Math.max(0, C),
    H: ((hue % 360) + 360) % 360,
    L: Math.min(1, Math.max(0, L)),
    alpha: alpha === undefined ? 1 : Number(alpha) / (alphaPercent ? 100 : 1),
  }
}

export function colorToOklch(value: string): Oklch | null {
  const trimmed = value.trim()
  if (/^#[\da-f]{6}$/i.test(trimmed)) return hexToOklch(trimmed)
  const parsed = parseOklch(trimmed)
  return parsed && { C: parsed.C, H: parsed.H, L: parsed.L }
}

const round = (value: number, digits: number) => +value.toFixed(digits)

export function formatOklch({ C, H, L }: Oklch, alpha = 1): string {
  const hue = round(C, 4) === 0 ? 0 : round(H, 2) % 360
  const color = `${round(L, 4)} ${round(C, 4)} ${hue}`
  return alpha < 1 ? `oklch(${color} / ${round(alpha, 3)})` : `oklch(${color})`
}
