import { colorToOklch, formatOklch, parseOklch } from "./color-utils"
import { exampleTheme } from "./example-themes"
import {
  COMPONENT_RADII,
  CORNERS,
  FOLLOW_RADIUS,
  cornersTokens,
  cornersUpdate,
  type Theme,
  type ThemeTokens,
} from "./theme"
import {
  BALANCED_PRIMARY,
  MONOCHROME_PRIMARY,
  brandTokens,
  brandUpdate,
  type SchemeColors,
} from "./theme-brand"
import {
  CONTROLS,
  SCALE_KNOBS,
  canonical,
  controlTokens,
  isChanged,
  isFollow,
  matchOption,
  nullIfBase,
  ownTokens,
  scaledValue,
  tidy,
  type ChoiceControl,
  type Control,
  type RangeControl,
} from "./theme-builder-controls"
import { MOODS, type Remix } from "./theme-remix"

export type Resolver = {
  colors: SchemeColors
  defaults: ThemeTokens
  px: (css: string) => number | null
}

export type ThemeUpdate = Record<string, string | null>

type ControlInput = number | string | { dark?: string; light: string } | null

const PALETTE = "var(--ui-palette-source)"

const PRIMARY = "var(--ui-primary-source)"

const BRAND_CHROMA = "0.012"

const round = (value: number, digits = 4) => +value.toFixed(digits)

const toColor = (value: string) => {
  const parsed = parseOklch(value)
  return parsed && formatOklch(parsed, parsed.alpha)
}

const resolveColors = (expressions: string[], resolve: Resolver) => {
  const resolved = resolve.colors(
    expressions.map((expression) => `oklch(from ${expression} l c h / alpha)`),
  )
  return new Map(
    expressions.map((expression, index) => [
      expression,
      {
        dark: toColor(resolved[index].dark),
        light: toColor(resolved[index].light),
      },
    ]),
  )
}

const lazy = <Value>(get: () => Value) => {
  let read: { value: Value } | undefined
  return () => (read ??= { value: get() }).value
}

const grayHue = (color: string | null) => {
  const oklch = color ? colorToOklch(color) : null
  return oklch && `${Math.round(oklch.H)}`
}

const readTheme = (
  { preset, tokens }: Theme,
  resolve: Resolver,
  palette = lazy(
    () => resolveColors([PALETTE], resolve).get(PALETTE)?.light ?? null,
  ),
) => {
  const { defaults } = resolve
  const base = exampleTheme(preset)?.tokens ?? {}
  const valueOf = (token: string) => tokens[token] ?? base[token]
  const same = (token: string, a?: string, b?: string) =>
    canonical(a, token, defaults) === canonical(b, token, defaults)

  const fittedPrimary = lazy(() => {
    const color = palette()
    return color && brandTokens(color, resolve.colors)["--ui-primary-source"]
  })

  const isFitted = (primary: string) => {
    const source = valueOf("--ui-palette-source")
    const brand = source ? colorToOklch(source) : null
    const sides = primary
      .match(/^light-dark\((.*)\)$/)?.[1]
      .split(/,(?![^(]*\))/)
      .map((side) => side.trim())
    if (!source || !brand || sides?.length !== 2) return false
    const others = sides.filter((side) => !same("", side, source))
    return (
      others.length === 1 &&
      others.every((side) => {
        const fit = colorToOklch(side)
        return (
          !!fit &&
          Math.abs(fit.C - brand.C) < 0.002 &&
          (brand.C < 0.002 ||
            Math.abs(((fit.H - brand.H + 540) % 360) - 180) < 0.2)
        )
      })
    )
  }

  const tone = lazy(() => {
    const token = "--ui-primary-source"
    const primary = valueOf(token)
    if (same(token, primary, BALANCED_PRIMARY)) return "balanced"
    if (same(token, primary, MONOCHROME_PRIMARY)) return "monochrome"
    if (
      primary?.startsWith("light-dark(") &&
      !primary.includes("var(") &&
      !isFitted(primary) &&
      !same(token, primary, fittedPrimary() ?? undefined)
    ) {
      return "dual"
    }
    return "brand"
  })

  const choiceValue = (control: ChoiceControl) => {
    if (control.dynamic === "primary-tone") {
      return tone() === "dual" ? "brand" : tone()
    }
    if (
      control.dynamic === "brand-hue" &&
      palette() &&
      same("--ui-gray-chroma", valueOf("--ui-gray-chroma"), BRAND_CHROMA) &&
      same("--ui-gray-hue", valueOf("--ui-gray-hue"), grayHue(palette()) ?? "")
    ) {
      return "brand"
    }
    return matchOption(control.options, valueOf, defaults)?.value ?? null
  }

  return { base, choiceValue, fittedPrimary, palette, same, tone, valueOf }
}

const colorText = (color: string | null) => color ?? "not set"

const colorState = (
  { dark, light }: { dark: string | null; light: string | null },
  dual: boolean,
) => ({
  dark,
  dual,
  light,
  text: dual
    ? `Light ${colorText(light)}, dark ${colorText(dark)}`
    : colorText(light),
})

export const rangeText = (control: RangeControl, value: number) =>
  control.display === "percent"
    ? `${Math.round(value * 100)}%`
    : `${round(value)}${control.unit}`

const rangeNumber = (
  control: RangeControl,
  valueOf: (token: string) => string | undefined,
  { defaults, px }: Resolver,
) => {
  const value = valueOf(control.token)?.trim()
  const toUnit = (number: number, unit: string) =>
    control.unit === "rem" && unit === "px"
      ? number / 16
      : control.unit === "px" && unit === "rem"
        ? number * 16
        : number
  const plain = value?.match(/^(-?[\d.]+)(px|rem)?$/)
  if (plain) return toUnit(Number(plain[1]), plain[2] ?? control.unit)
  const scaled = value?.match(
    /^calc\((-?[\d.]+)(px|rem) \* var\(--ui-density\)\)$/,
  )
  if (scaled) return toUnit(Number(scaled[1]), scaled[2])
  if (control.unit === "") {
    return Number(defaults[control.token] ?? control.min)
  }
  const length = px(
    `var(${control.token}${control.fallback ? `, ${control.fallback}` : ""})`,
  )
  if (length === null) return control.min
  const knob = control.scale && SCALE_KNOBS[control.scale]
  const factor = knob ? Number(valueOf(knob) ?? defaults[knob] ?? 1) : 1
  return toUnit(length / factor, "px")
}

export const readControls = (
  theme: Theme,
  resolve: Resolver,
  opened = new Set<string>(),
) => {
  const colors = resolveColors(
    [
      PALETTE,
      PRIMARY,
      ...CONTROLS.flatMap((control) =>
        control.kind === "color" ? [`var(${control.token})`] : [],
      ),
    ],
    resolve,
  )
  const { base, choiceValue, same, tone, valueOf } = readTheme(
    theme,
    resolve,
    () => colors.get(PALETTE)?.light ?? null,
  )

  const read = (control: Control) => {
    const changed = isChanged(control, theme.tokens, base)
    const source = theme.preset ? "Preset" : "Default"
    const owner = changed ? "Your" : source
    const shown = { changed, origin: changed ? "Changed" : `${source} value` }

    if (control.kind === "brand") {
      const dual = opened.has(control.id) || tone() === "dual"
      return {
        ...shown,
        ...colorState(colors.get(dual ? PRIMARY : PALETTE)!, dual),
        kind: control.kind,
      }
    }

    if (control.kind === "color") {
      const pair = colors.get(`var(${control.token})`)!
      const differs = !!pair.light && !!pair.dark && pair.light !== pair.dark
      return {
        ...shown,
        ...colorState(pair, opened.has(control.id) || differs),
        kind: control.kind,
      }
    }

    if (control.kind === "corners") {
      const radius = valueOf("--ui-radius")
      const match = CORNERS.find((corner) =>
        same("--ui-radius", radius, corner.value),
      )
      return {
        ...shown,
        kind: control.kind,
        text: `${match?.label ?? `${owner} value`}, ${radius ?? resolve.defaults["--ui-radius"]}`,
        value: match?.value ?? null,
      }
    }

    if (control.kind === "choice") {
      const value = choiceValue(control)
      const tokens = controlTokens(control)
      const custom = control.icons ? `${owner} icons` : `${owner} value`
      const text = () => {
        if (control.options.some((option) => option.value === value)) return ""
        if (control.icons) return custom
        if (tokens.length === 1) {
          return `${custom}, ${tidy(valueOf(tokens[0]) ?? "not set")}`
        }
        const set = tokens.flatMap((token) => {
          const written = valueOf(token)
          return written === undefined ? [] : [`${token}: ${tidy(written)}`]
        })
        return `${owner} values: ${set.join("; ")}`
      }
      return { ...shown, custom, kind: control.kind, text: text(), value }
    }

    const value = rangeNumber(control, valueOf, resolve)
    const written = valueOf(control.token)
    const formatted = rangeText(control, value)
    return {
      ...shown,
      kind: control.kind,
      text:
        control.follows && (written === undefined || isFollow(written))
          ? `${control.follows}, ${formatted}`
          : formatted,
      value: Math.min(control.max, Math.max(control.min, value)),
    }
  }

  const controls = new Map(
    CONTROLS.map((control) => [control.id, read(control)]),
  )
  const valueIn = (id: string) => {
    const state = controls.get(id)
    return state && "value" in state ? state.value : null
  }
  return {
    controls,
    moods: MOODS.filter(
      (mood) =>
        same("--ui-radius", valueOf("--ui-radius"), mood.corners) &&
        Object.entries(mood.choices).every(
          ([id, value]) => valueIn(id) === value,
        ),
    ).map((mood) => mood.id),
  }
}

export type ControlState = NonNullable<
  ReturnType<ReturnType<typeof readControls>["controls"]["get"]>
>

const resetControl = (
  control: Control,
  tokens: ThemeTokens,
  base: ThemeTokens,
): ThemeUpdate =>
  control.kind === "corners"
    ? Object.fromEntries(
        Object.keys(cornersTokens(null))
          .filter(
            (token) =>
              !COMPONENT_RADII.includes(token) || isFollow(tokens[token]),
          )
          .map((token) => [token, null]),
      )
    : Object.fromEntries(
        ownTokens(control, tokens).map((token) => [
          token,
          COMPONENT_RADII.includes(token) &&
          "--ui-radius" in tokens &&
          (base[token] === undefined || isFollow(base[token]))
            ? FOLLOW_RADIUS
            : null,
        ]),
      )

const chooseOption = (
  control: ChoiceControl,
  value: string,
  { fittedPrimary, palette }: ReturnType<typeof readTheme>,
): ThemeUpdate => {
  if (control.dynamic === "primary-tone") {
    return {
      "--ui-primary-source":
        value === "balanced"
          ? BALANCED_PRIMARY
          : value === "monochrome"
            ? MONOCHROME_PRIMARY
            : fittedPrimary(),
    }
  }
  if (control.dynamic === "brand-hue" && value === "brand") {
    return {
      "--ui-gray-chroma": BRAND_CHROMA,
      "--ui-gray-hue": grayHue(palette()),
    }
  }
  const option = control.options.find((entry) => entry.value === value)
  return Object.fromEntries(
    controlTokens(control).map((token) => [
      token,
      option?.tokens[token] ?? null,
    ]),
  )
}

export const applyControl = (
  theme: Theme,
  id: string,
  input: ControlInput,
  resolve: Resolver,
): ThemeUpdate => {
  const control = CONTROLS.find((entry) => entry.id === id)
  if (!control) throw new Error(`The theme builder has no ${id} control`)
  const { tokens } = theme
  const read = readTheme(theme, resolve)
  if (input === null) return resetControl(control, tokens, read.base)
  if (control.kind === "range") {
    return {
      [control.token]: scaledValue(control, `${Number(input)}${control.unit}`),
    }
  }
  if (control.kind === "corners") return cornersUpdate(tokens, `${input}`)
  if (control.kind === "choice") {
    return nullIfBase(
      chooseOption(control, `${input}`, read),
      read.base,
      resolve.defaults,
    )
  }
  const { dark, light } =
    typeof input === "object" ? input : { dark: undefined, light: `${input}` }
  const color = dark ? `light-dark(${light}, ${dark})` : light
  if (control.kind === "color") return { [control.token]: color }
  return {
    ...brandUpdate(
      {
        ...tokens,
        "--ui-palette-source":
          tokens["--ui-palette-source"] ?? read.palette() ?? "",
      },
      light,
      resolve.colors,
    ),
    ...(dark ? { "--ui-primary-source": color } : {}),
  }
}

export const applyRemix = (
  theme: Theme,
  remix: Remix,
  resolve: Resolver,
): ThemeUpdate => {
  const base = exampleTheme(theme.preset)?.tokens ?? {}
  return Object.assign(
    {},
    ...remix.parts.map((part) =>
      nullIfBase(part.tokens, base, resolve.defaults),
    ),
    remix.brand ? applyControl(theme, "brand", remix.brand, resolve) : {},
  )
}
