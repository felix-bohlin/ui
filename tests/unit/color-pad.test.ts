import { expect, test } from "vitest"
import {
  PAD_BOTTOM,
  PAD_TOP,
  maxChroma,
  padColor,
  padPoint,
} from "../../src/utils/color-pad"
import { oklchGamut } from "../../src/utils/color-utils"

const HUES = Array.from({ length: 12 }, (_, index) => index * 30)

test("the strongest chroma of a hue stays inside sRGB", () => {
  for (const hue of HUES) {
    const chroma = maxChroma(0.6, hue)
    expect(oklchGamut(0.6, chroma, hue), `${hue}`).toBe("srgb")
    expect(oklchGamut(0.6, chroma + 0.005, hue), `${hue}`).not.toBe("srgb")
  }
})

test("a point on the pad reads back as the same point", () => {
  for (const [x, y] of [
    [0.1, 0.2],
    [0.5, 0.5],
    [0.9, 0.8],
  ]) {
    const point = padPoint(padColor(x, y, 1))
    expect(point.x).toBeCloseTo(x, 1)
    expect(point.y).toBeCloseTo(y, 1)
  }
})

test("the pad stops at its edges", () => {
  expect(padColor(-1, -1, 1)).toMatchObject({ H: 0, L: PAD_TOP })
  expect(padColor(2, 2, 1)).toMatchObject({ H: 359, L: PAD_BOTTOM })
})

test("vividness scales the chroma down to gray", () => {
  const full = padColor(0.7, 0.5, 1)
  expect(padColor(0.7, 0.5, 0.5).C).toBeCloseTo(full.C / 2, 2)
  expect(padColor(0.7, 0.5, 0).C).toBe(0)
})
