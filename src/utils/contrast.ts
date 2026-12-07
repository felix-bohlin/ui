import { probeColors } from "./color-probe"
import type { Theme } from "./theme"
import { contrastRatio } from "./theme-brand"
import {
  THEME_EXCEPTIONS,
  promiseColor,
  themeTokenPromises,
} from "./theme-token-promises"

type Scheme = "dark" | "light"

type ContrastMode = { contrast?: "more"; scheme: Scheme }

export type Rgba = [number, number, number, number]

type ContrastPair = {
  against: string
  bg: string
  fg: string
  ratio: number
  token: string
}

export type ContrastStatus = "fail" | "pass" | "preset"

export type ContrastResult = {
  back: Rgba | null
  exception?: string
  fore: Rgba | null
  mode: ContrastMode
  status: ContrastStatus
  value: number | null
}

export type ContrastRow = ContrastPair & { results: ContrastResult[] }

export const CONTRAST_MODES: ContrastMode[] = [
  { scheme: "light" },
  { scheme: "dark" },
  { contrast: "more", scheme: "light" },
  { contrast: "more", scheme: "dark" },
]

export const CONTRAST_LABELS: Record<string, string> = {
  "--ui-choice-border-color": "Checkbox and radio border",
  "--ui-code-block-bg-color": "Code block",
  "--ui-code-block-text-color": "Code block text",
  "--ui-critical": "Error color",
  "--ui-critical-fill": "Error fill",
  "--ui-critical-text": "Error text",
  "--ui-field-border-color": "Field border",
  "--ui-field-helper-text-color": "Field help text",
  "--ui-field-label-text-color": "Field label",
  "--ui-field-required-text-color": "Required field marker",
  "--ui-focus-border-color": "Focus border, or the page",
  "--ui-focus-highlight": "Focus highlight",
  "--ui-focus-ring-color": "Focus ring",
  "--ui-info": "Info color",
  "--ui-info-fill": "Info fill",
  "--ui-info-text": "Info text",
  "--ui-invalid-text": "Invalid field message",
  "--ui-link-visited-text-color": "Visited link",
  "--ui-neutral": "Neutral color",
  "--ui-neutral-fill": "Neutral fill",
  "--ui-neutral-text": "Neutral text",
  "--ui-on-fill": "Text on status fills",
  "--ui-on-focus-highlight": "Text on the focus highlight",
  "--ui-on-inverse": "Text on inverse surface",
  "--ui-on-primary": "Text on brand fill",
  "--ui-on-selected-strong": "Text on selected fill",
  "--ui-on-warning": "Text on warning fill",
  "--ui-palette-fill": "Accent fill",
  "--ui-palette-on-strong": "Text on palette fill",
  "--ui-palette-on-tonal": "Text on palette tonal fill",
  "--ui-palette-strong": "Palette fill",
  "--ui-palette-text": "Palette text",
  "--ui-palette-tonal": "Palette tonal fill",
  "--ui-primary": "Brand fill",
  "--ui-primary-text": "Brand text",
  "--ui-selected-strong": "Selected fill",
  "--ui-success": "Success color",
  "--ui-success-fill": "Success fill",
  "--ui-success-text": "Success text",
  "--ui-surface": "Page",
  "--ui-surface-filled": "Filled surface",
  "--ui-surface-inverse": "Inverse surface",
  "--ui-surface-raised": "Raised surface",
  "--ui-surface-tonal": "Tonal surface",
  "--ui-text": "Text",
  "--ui-text-strong": "Strong text",
  "--ui-text-subtle": "Subtle text",
  "--ui-warning": "Warning color",
  "--ui-warning-fill": "Warning fill",
  "--ui-warning-text": "Warning text",
}

const PAGE = "var(--ui-surface)"

const SENTINEL: Rgba = [1 / 255, 2 / 255, 3 / 255, 1]

const clip = (value: number) => Math.min(1, Math.max(0, value))

export const tokenOf = (color: string) => color.match(/--ui-[\w-]+/)?.[0] ?? ""

export const colorLabel = (color: string) =>
  CONTRAST_LABELS[tokenOf(color)] ?? tokenOf(color)

export const pageMore = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue("--ui-contrast")
    .trim() === "more"

export const modeLabel = ({ contrast, scheme }: ContrastMode) =>
  `${scheme === "dark" ? "Dark" : "Light"}${contrast === "more" ? " with more contrast" : ""}`

export const formatRatio = (value: number | null) =>
  value === null ? "n/a" : (Math.floor(value * 100) / 100).toFixed(2)

export const parseSrgb = (value: string): Rgba | null => {
  const match = value.match(
    /^color\(srgb ([^\s/)]+) ([^\s/)]+) ([^\s/)]+)(?: \/ ([^\s/)]+))?\)$/,
  )
  if (!match) return null
  const channels = match
    .slice(1)
    .map((channel, index) =>
      channel === undefined && index === 3 ? 1 : Number(channel),
    )
  if (channels.some((channel) => !Number.isFinite(channel))) return null
  const rgba = channels.map(clip) as Rgba
  return rgba.every(
    (channel, index) => Math.abs(channel - SENTINEL[index]) < 1e-4,
  )
    ? null
    : rgba
}

export const composite = (top: Rgba, base: Rgba): Rgba => {
  const alpha = top[3] + base[3] * (1 - top[3])
  if (alpha === 0) return [0, 0, 0, 0]
  const channel = (index: number) =>
    (top[index] * top[3] + base[index] * base[3] * (1 - top[3])) / alpha
  return [channel(0), channel(1), channel(2), alpha]
}

export const pairContrast = (
  fg: Rgba,
  bg: Rgba,
  page: Rgba,
  canvas: Rgba = [1, 1, 1, 1],
) => {
  const back = composite(bg, composite(page, canvas))
  const fore = composite(fg, back)
  return {
    back,
    fore,
    value: contrastRatio(
      [fore[0], fore[1], fore[2]],
      [back[0], back[1], back[2]],
    ),
  }
}

export const promisePairs = (promises = themeTokenPromises): ContrastPair[] =>
  Object.entries(promises).flatMap(([token, { against, fallback, ratio }]) =>
    against.map((surface) => ({
      against: surface,
      bg: promiseColor(surface),
      fg: fallback ? `var(${token}, var(${fallback}))` : `var(${token})`,
      ratio,
      token,
    })),
  )

export const exceptionFor = (
  { preset, tokens }: Theme,
  { contrast, scheme }: ContrastMode,
  token: string,
) =>
  contrast === "more" || !preset || Object.hasOwn(tokens, token)
    ? undefined
    : THEME_EXCEPTIONS[preset]?.[scheme]?.[token]

export const sameColor = (a?: Rgba | null, b?: Rgba | null) =>
  a === b ||
  (!!a &&
    !!b &&
    a.every((channel, index) => Math.abs(channel - b[index]) < 1e-4))

export const evaluatePair = (
  pair: ContrastPair,
  colors: Map<string, Rgba | null>,
  mode: ContrastMode,
  theme: Theme,
  unset = colors,
): ContrastResult => {
  const fg = colors.get(pair.fg)
  const bg = colors.get(pair.bg)
  const page = colors.get(PAGE)
  const measured =
    fg && bg && page
      ? pairContrast(fg, bg, page, colors.get("Canvas") ?? undefined)
      : null
  const value = measured?.value ?? null
  const exception = [pair.fg, pair.bg, PAGE].every((color) =>
    sameColor(colors.get(color), unset.get(color)),
  )
    ? exceptionFor(theme, mode, pair.token)
    : undefined
  return {
    back: measured?.back ?? null,
    exception,
    fore: measured?.fore ?? null,
    mode,
    status:
      value !== null && value >= pair.ratio
        ? "pass"
        : exception
          ? "preset"
          : "fail",
    value,
  }
}

const resolveColors = (
  root: Element,
  sets: { colors: string[]; unset?: string[] }[],
  modes: ContrastMode[],
) => {
  const values = probeColors(
    root,
    sets.flatMap(({ colors, unset = [] }) =>
      modes.map(({ contrast, scheme }) => ({
        className: `ui-${scheme}${contrast === "more" ? " ui-contrast-more" : ""}${unset.length > 0 ? " ui-scope" : ""}`,
        colors: colors.map(
          (color) => `color(from ${color} srgb r g b / alpha)`,
        ),
        unset,
      })),
    ),
  )
  return sets.map(({ colors }, set) =>
    modes.map(
      (_, mode) =>
        new Map(
          colors.map((color, index) => [
            color,
            parseSrgb(values[set * modes.length + mode][index]),
          ]),
        ),
    ),
  )
}

export const checkPromises = (
  root: Element,
  theme: Theme,
  modes = CONTRAST_MODES,
): ContrastRow[] => {
  const pairs = promisePairs()
  const colors = [
    ...new Set(["Canvas", PAGE, ...pairs.flatMap(({ bg, fg }) => [fg, bg])]),
  ]
  const names = Object.keys(theme.tokens)
  const excepted = pairs.filter(
    ({ token }) =>
      names.length > 0 &&
      modes.some((mode) => exceptionFor(theme, mode, token)),
  )
  const [resolved, unset = resolved] = resolveColors(
    root,
    [
      { colors },
      ...(excepted.length > 0
        ? [
            {
              colors: [
                ...new Set([
                  PAGE,
                  ...excepted.flatMap(({ bg, fg }) => [fg, bg]),
                ]),
              ],
              unset: names,
            },
          ]
        : []),
    ],
    modes,
  )
  return pairs.map((pair) => ({
    ...pair,
    results: modes.map((mode, index) =>
      evaluatePair(pair, resolved[index], mode, theme, unset[index]),
    ),
  }))
}

export const summarize = (rows: ContrastRow[]) => {
  const failing = rows.filter((row) =>
    row.results.some((result) => result.status === "fail"),
  )
  return {
    checks: rows.length,
    failing: failing.length,
    failingByMode: (rows[0]?.results ?? []).map(
      (_, index) =>
        rows.filter((row) => row.results[index].status === "fail").length,
    ),
    preset: rows.filter(
      (row) =>
        !failing.includes(row) &&
        row.results.some((result) => result.status === "preset"),
    ).length,
  }
}

export const summaryText = (
  { checks, failing, failingByMode, preset }: ReturnType<typeof summarize>,
  modes = CONTRAST_MODES,
) => {
  if (failing > 0) {
    return {
      detail: `: ${failingByMode
        .flatMap((count, index) =>
          count > 0 ? [`${count} in ${modeLabel(modes[index])}`] : [],
        )
        .join(", ")}.`,
      title: `${failing} of ${checks} checks ${failing === 1 ? "fails" : "fail"}`,
    }
  }
  if (preset > 0) {
    return {
      detail: `. The other ${preset === 1 ? "one keeps" : `${preset} keep`} the preset's original colors on purpose.`,
      title: `${checks - preset} of ${checks} checks pass`,
    }
  }
  return { detail: " in every mode.", title: `All ${checks} checks pass` }
}

export const noFailuresText = ({ preset }: ReturnType<typeof summarize>) =>
  preset > 0
    ? `No failures. ${preset === 1 ? "One check keeps" : `${preset} checks keep`} the preset's original colors below the minimum on purpose.`
    : "No failures. Every pair reaches its minimum in all four modes."
