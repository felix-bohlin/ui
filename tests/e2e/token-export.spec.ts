import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import {
  exportFile,
  generate,
  themes,
} from "../../scripts/build-token-export.mjs"
import { modeTokens, TOKEN_MODES } from "../../src/utils/dtcg-tokens"
import { flattenTokens, resolveDocument } from "../dtcg-resolver"

const read = (file: string) => readFileSync(file, "utf8")

test("the token exports and tokens.json hold the values Chromium computes for every theme, scheme and contrast", async ({
  page,
}) => {
  const { descriptions, facts, outputs, problems, readings } = await generate({
    page,
    read,
  })
  expect([...outputs.keys()]).toEqual([
    ...themes().map(exportFile),
    "packages/opui/tokens.json",
  ])
  expect(problems).toEqual([])
  for (const [file, code] of outputs) {
    expect(read(file), `${file} is stale: run pnpm build-token-export`).toBe(
      code,
    )
  }
  for (const theme of themes()) {
    const document = JSON.parse(read(exportFile(theme)))
    const { modes } = modeTokens(facts, readings.get(theme), descriptions)
    const deprecated = new Map(
      [...flattenTokens(document.sets.base.sources[0])].flatMap(
        ([path, token]) =>
          "$deprecated" in token
            ? [[path, String(token.$value).slice(1, -1)] as const]
            : [],
      ),
    )
    for (const mode of TOKEN_MODES) {
      const resolved = resolveDocument(document, { mode: mode.name })
      for (const [path, target] of deprecated) {
        expect(
          resolved.get(path)?.$value,
          `${theme} ${mode.name} ${path}`,
        ).toEqual(resolved.get(target)?.$value)
        resolved.delete(path)
      }
      expect(
        Object.fromEntries(resolved),
        `${theme} ${mode.name} resolved from ${exportFile(theme)}`,
      ).toEqual(Object.fromEntries(modes[mode.name]))
    }
  }
})

test("the hex fallback of every color in sRGB is the sRGB color Chromium converts it to", async ({
  page,
}) => {
  const colors = new Map<string, string>()
  const collect = (value: unknown) => {
    if (typeof value !== "object" || value === null) return
    if ("colorSpace" in value && "components" in value && "hex" in value) {
      const [l, c, h] = value.components as (number | string)[]
      colors.set(`oklch(${l} ${c} ${h})`, String(value.hex))
      return
    }
    Object.values(value).forEach(collect)
  }
  for (const theme of themes()) collect(JSON.parse(read(exportFile(theme))))
  const channels = await page.evaluate(
    (list) => {
      const element = document.createElement("div")
      document.body.append(element)
      return list.map((color) => {
        element.style.color = `color(from ${color} srgb r g b)`
        return /^color\(srgb (\S+) (\S+) (\S+)\)$/
          .exec(getComputedStyle(element).color)!
          .slice(1)
          .map(Number)
      })
    },
    [...colors.keys()],
  )
  const inGamut = [...colors].flatMap(([color, hex], index) =>
    channels[index].every((channel) => channel >= 0 && channel <= 1)
      ? [{ color, hex, rgb: channels[index] }]
      : [],
  )
  expect(inGamut.length).toBeGreaterThan(colors.size / 2)
  expect(
    inGamut.flatMap(({ color, hex, rgb }) => {
      const ours = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
      return rgb.some(
        (channel, at) => Math.abs(Math.round(channel * 255) - ours[at]) > 1,
      )
        ? [`${color}: ${hex}, Chromium ${rgb.join(" ")}`]
        : []
    }),
  ).toEqual([])
})
