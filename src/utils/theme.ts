import { EXAMPLE_THEMES, exampleTheme } from "./example-themes"
import { splitHue } from "./palette-hue"
import { readStored, removeStored, writeStored } from "./storage"
import { BUNDLED_FONTS, fontImports, webFontIds } from "./theme-fonts"

export type ThemeTokens = Record<string, string>

export type Theme = { preset: string | null; tokens: ThemeTokens }

export type StoredTheme = Theme & { css: string }

export const THEME_KEY = "opui-theme"

export const THEME_SESSION_KEY = "opui-theme-session"

export const THEME_SESSION_GAP = 30 * 60 * 1000

export const PRESETS_WITHOUT_COLOR_SCROLL = ["vice-city"]

export const VIEW_KEYS = {
  colorScroll: "color-scroll",
  contrast: "contrast",
  mode: "theme",
} as const

const LEGACY_KEYS = [
  "opui-custom-theme",
  "opui-custom-theme-dark",
  "opui-custom-theme-light",
  "opui-example-theme",
]

export const LAYERS = `@layer libraries, theme, normalize, components.prose, components.root, components.extended, components.compat, utils;
@layer theme.palette, theme.base, theme.custom, theme.severity;
`

export const PLACEHOLDER_CSS = `${LAYERS}
@layer theme.custom {
  /* Change a setting to build your theme */
}
`

const HANDBACK = [
  "--ui-border-color",
  "--ui-field-border-color",
  "--ui-field-helper-text-color",
  "--ui-focus-ring-color",
  "--ui-text",
  "--ui-text-strong",
  "--ui-text-subtle",
]

const UNSET = ["--ui-focus-border-color"]

const CONTRAST_FLOOR = new Map([["--ui-focus-ring-width", "3px"]])

export const BRAND_SWATCHES = [
  { label: "Red", value: "oklch(0.626 0.193 23)" },
  { label: "Orange", value: "oklch(0.691 0.191 45)" },
  { label: "Green", value: "oklch(0.641 0.133 158)" },
  { label: "Teal", value: "oklch(0.649 0.114 182)" },
  { label: "Blue", value: "oklch(0.649 0.193 252)" },
  { label: "Indigo", value: "oklch(0.544 0.191 267)" },
  { label: "Purple", value: "oklch(0.556 0.183 306)" },
  { label: "Pink", value: "oklch(0.617 0.208 346)" },
]

export const CORNERS = [
  { label: "None", value: "0" },
  { label: "Small", value: "0.25rem" },
  { label: "Medium", value: "0.5rem" },
  { label: "Large", value: "1rem" },
]

export const BRAND_TOKENS = ["--ui-palette-source", "--ui-primary-source"]

export const CORNER_TOKENS = [
  "--ui-button-radius",
  "--ui-chip-radius",
  "--ui-dialog-radius",
  "--ui-field-radius",
  "--ui-menu-radius",
  "--ui-radius",
  "--ui-radius-small",
  "--ui-radius-x-small",
]

export const COMPONENT_RADII = CORNER_TOKENS.filter(
  (name) => !name.startsWith("--ui-radius"),
)

export const FOLLOW_RADIUS = "var(--ui-radius)"

const CONTROL_RADII = [
  "--ui-button-radius",
  "--ui-chip-radius",
  "--ui-field-radius",
]

export const FONT_TOKENS = ["--ui-font-family-body", "--ui-font-family-heading"]

const isBrowser = typeof window !== "undefined"

const UNSAFE_VALUE = /[{};<>\\\p{Cc}]|\/\*|@import|image-set\(|url\(/iu

const CLOSING: Record<string, string> = { "(": ")", "[": "]" }

const isBalanced = (value: string) => {
  const open: string[] = []
  let quote = ""
  for (const char of value) {
    if (quote) {
      if (char === quote) quote = ""
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char in CLOSING) {
      open.push(CLOSING[char])
    } else if (char === ")" || char === "]") {
      if (open.pop() !== char) return false
    } else if (char === "!") {
      return false
    }
  }
  return quote === "" && open.length === 0
}

const TOKEN_NAME = /^--ui-[a-z\d-]+$/

const ICON_TOKEN = /^--ui-icon-[a-z-]+$/

const ICON_IMAGE = /^url\("data:image\/svg\+xml,[^"\\{};<>\p{Cc}]*"\)$/u

export const isSafeToken = (name: string, value: string) =>
  TOKEN_NAME.test(name) &&
  value.trim() !== "" &&
  ((ICON_TOKEN.test(name) && ICON_IMAGE.test(value.trim())) ||
    (!UNSAFE_VALUE.test(value) && isBalanced(value)))

const EVENT_NAME = "theme:change"

const sortTokens = (tokens: ThemeTokens) =>
  Object.fromEntries(
    Object.entries(tokens).toSorted(([a], [b]) => a.localeCompare(b)),
  )

const rule = (selector: string, entries: [string, string][], indent = "  ") =>
  `${indent}${selector} {\n${entries
    .map(([name, value]) => `${indent}  ${name}: ${value};`)
    .join("\n")}\n${indent}}`

const emptyTheme = (): Theme => ({ preset: null, tokens: {} })

const presetCss = (preset: string | null) =>
  EXAMPLE_THEMES.find((theme) => theme.name === preset)?.css ?? ""

export const presetBrand = (preset: string | null) => {
  const tokens =
    EXAMPLE_THEMES.find((theme) => theme.name === preset)?.tokens ?? {}
  const source = tokens["--ui-palette-source"]
  const primary = source
    ? tokens["--ui-primary-source"]?.replaceAll(
        "var(--ui-palette-source)",
        source,
      )
    : tokens["--ui-primary-source"]
  return primary && !primary.includes("var(") ? primary : source
}

export type IconBlock = { comment: string; tokens: string[] }

const commentLines = (comment: string, indent: string) =>
  [
    `${indent}/*`,
    ...comment.split("\n").map((line) => `${indent} * ${line}`),
    `${indent} */`,
  ].join("\n")

export const customCss = (tokens: ThemeTokens, icons?: IconBlock | null) => {
  const { hue, tokens: scoped } = splitHue(tokens)
  const all = Object.entries(sortTokens(scoped))
  if (all.length === 0 && hue === undefined) return ""
  const iconEntries = icons
    ? all.filter(([name]) => icons.tokens.includes(name))
    : []
  const entries = all.filter((entry) => !iconEntries.includes(entry))
  const handback = entries
    .filter(
      ([name]) =>
        HANDBACK.includes(name) ||
        UNSET.includes(name) ||
        CONTRAST_FLOOR.has(name),
    )
    .map(([name, value]): [string, string] => [
      name,
      CONTRAST_FLOOR.has(name)
        ? `max(${value}, ${CONTRAST_FLOOR.get(name)})`
        : UNSET.includes(name)
          ? "initial"
          : "revert-layer",
    ])
  return [
    "@layer theme.custom {",
    ...(entries.length > 0
      ? [rule(":where(html, .ui-scope, .ui-contrast-more)", entries)]
      : []),
    ...(hue === undefined
      ? []
      : [
          ...(entries.length > 0 ? [""] : []),
          rule(":where(html)", [["--ui-palette-hue", hue]]),
        ]),
    ...(icons && iconEntries.length > 0
      ? [
          ...(entries.length > 0 || hue !== undefined ? [""] : []),
          commentLines(icons.comment, "  "),
          rule(":where(html, .ui-scope, .ui-contrast-more)", iconEntries),
        ]
      : []),
    ...(handback.length > 0
      ? [
          "",
          "  @media (prefers-contrast: more) {",
          rule(
            ":where(\n      html:not(.ui-contrast-normal),\n      html:not(.ui-contrast-normal) .ui-scope\n    )",
            handback,
            "    ",
          ),
          "  }",
          "",
          rule(
            ":where(.ui-contrast-more, .ui-contrast-more .ui-scope)",
            handback,
          ),
        ]
      : []),
    "}",
    "",
  ].join("\n")
}

const FONT_FAMILY_TOKENS = [...FONT_TOKENS, "--ui-font-family-code"]

export const themeFontIds = ({ preset, tokens }: Theme) => {
  const base = EXAMPLE_THEMES.find((theme) => theme.name === preset)?.tokens
  return webFontIds(
    FONT_FAMILY_TOKENS.map((name) => tokens[name] ?? base?.[name]),
  ).filter((id) => !BUNDLED_FONTS.includes(id))
}

export const baseTokens = ({ preset, tokens }: Theme): ThemeTokens => {
  const base = exampleTheme(preset)?.tokens ?? {}
  const radius = tokens["--ui-control-radius"] ?? base["--ui-control-radius"]
  return {
    ...(radius === undefined
      ? {}
      : Object.fromEntries(CONTROL_RADII.map((name) => [name, radius]))),
    ...base,
  }
}

const followsUnset = (theme: Theme, name: string) => {
  const base = baseTokens(theme)
  return (
    [...CONTROL_RADII, "--ui-dialog-radius"].includes(name) &&
    !(name in base) &&
    !Object.values({ ...base, ...theme.tokens }).some((value) =>
      value.includes(`var(${name})`),
    )
  )
}

export const writtenTokens = (theme: Theme) =>
  Object.fromEntries(
    Object.entries(theme.tokens).filter(
      ([name, value]) => value !== FOLLOW_RADIUS || !followsUnset(theme, name),
    ),
  )

export const exportCss = (theme: Theme, icons?: IconBlock | null) => {
  const base = presetCss(theme.preset)
  const custom = customCss(writtenTokens(theme), icons)
  const imports = fontImports(themeFontIds(theme))
  const fonts = imports ? `${imports}\n\n` : ""
  if (!base && !custom) return PLACEHOLDER_CSS
  if (!base) return `${fonts}${LAYERS}\n${custom}`
  return `${fonts}${custom ? `${base.trimEnd()}\n\n${custom}` : base}`
}

export const normalizeTheme = (value: unknown): Theme => {
  if (!value || typeof value !== "object") return emptyTheme()
  const { preset, tokens } = value as Partial<Theme>
  const entries = Object.entries(
    tokens && typeof tokens === "object" ? tokens : {},
  )
  return {
    preset:
      typeof preset === "string" &&
      EXAMPLE_THEMES.some((theme) => theme.name === preset)
        ? preset
        : null,
    tokens: sortTokens(
      Object.fromEntries(
        entries.filter(
          ([name, token]) =>
            typeof token === "string" && isSafeToken(name, token),
        ),
      ),
    ),
  }
}

const LEGACY_PALETTE = ["--ui-palette-chroma", "--ui-palette-hue"]

const LEGACY_SIZES: Record<string, string> = {
  1: "0.25rem",
  2: "0.5rem",
  3: "1rem",
  4: "1.25rem",
}

export const migrateLegacy = (read: (key: string) => unknown) => {
  const preset = read("opui-example-theme")
  const config =
    read("opui-custom-theme-light") ??
    read("opui-custom-theme-dark") ??
    read("opui-custom-theme")
  if (preset === null && config === null) return null
  const tokens: ThemeTokens = {}
  if (config && typeof config === "object") {
    for (const [name, value] of Object.entries(config)) {
      if (typeof value === "string" && !LEGACY_PALETTE.includes(name)) {
        const size = /^var\(--(?:radius|size)-(\d)\)$/.exec(value)?.[1]
        tokens[name] = (size && LEGACY_SIZES[size]) || value
      }
    }
    const { "--ui-palette-chroma": chroma, "--ui-palette-hue": hue } =
      config as Record<string, unknown>
    if (typeof hue === "string" || typeof chroma === "string") {
      tokens["--ui-palette-source"] =
        `oklch(58% ${+(0.21 * Number(chroma ?? 0.5)).toFixed(3)} ${hue ?? 145})`
      tokens["--ui-primary-source"] =
        "light-dark(var(--ui-color-9), var(--ui-color-6))"
    }
  }
  return normalizeTheme({ preset, tokens })
}

const readLegacy = (key: string) => {
  try {
    const value = localStorage.getItem(key)
    if (value === null) return null
    return key === "opui-example-theme" ? value : JSON.parse(value)
  } catch {
    return null
  }
}

const store = (theme: Theme): StoredTheme => ({
  ...theme,
  css: customCss(writtenTokens(theme)),
})

const apply = (theme: StoredTheme) => {
  window.themeUtils.applyThemeCss(theme.preset, theme.css, theme.tokens)
}

const emit = (theme: Theme) => {
  document.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: theme }))
}

let memory: Theme | null = null

if (isBrowser) {
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_KEY || event.key === null) memory = null
  })
}

const read = () => {
  if (memory) return memory
  const stored = readStored<unknown>(THEME_KEY, null)
  if (stored !== null) return normalizeTheme(stored)
  const legacy = migrateLegacy(readLegacy)
  if (!legacy) return emptyTheme()
  const next = store(legacy)
  writeStored(THEME_KEY, next)
  for (const key of LEGACY_KEYS) removeStored(key)
  memory = legacy
  apply(next)
  return legacy
}

export const cornersOf = (theme: Theme) => {
  const { tokens } = theme
  if (CORNER_TOKENS.every((name) => !(name in tokens))) return null
  const value = tokens["--ui-radius"]
  const macro = cornersTokens(value ?? "")
  return CORNERS.some((option) => option.value === value) &&
    CORNER_TOKENS.every(
      (name) =>
        tokens[name] === macro[name] ||
        (!(name in tokens) && followsUnset(theme, name)),
    )
    ? value
    : "custom"
}

export const cornersUpdate = (tokens: ThemeTokens, value: string | null) => {
  const update = cornersTokens(value)
  if (value !== null) {
    for (const name of COMPONENT_RADII) {
      if (tokens[name] !== undefined && tokens[name] !== FOLLOW_RADIUS) {
        delete update[name]
      }
    }
  }
  return update
}

export const cornersTokens = (value: string | null) =>
  Object.fromEntries(
    CORNER_TOKENS.map((name) => [
      name,
      value === null
        ? null
        : name === "--ui-radius"
          ? value
          : name === "--ui-radius-small"
            ? "min(5px, var(--ui-radius))"
            : name === "--ui-radius-x-small"
              ? "min(2px, var(--ui-radius))"
              : FOLLOW_RADIUS,
    ]),
  ) as Record<string, string | null>

export const themeStore = {
  get() {
    if (!isBrowser) return emptyTheme()
    return read()
  },

  set(theme: Theme) {
    if (!isBrowser) return
    const next = store(normalizeTheme(theme))
    memory = { preset: next.preset, tokens: next.tokens }
    writeStored(THEME_KEY, next)
    apply(next)
    emit(next)
  },

  update(tokens: Record<string, string | null>) {
    const current = themeStore.get()
    const next = { ...current.tokens }
    for (const [name, value] of Object.entries(tokens)) {
      if (value === null) delete next[name]
      else next[name] = value
    }
    if (
      isBrowser &&
      BRAND_TOKENS.some((name) => next[name] !== current.tokens[name]) &&
      window.themeUtils.getStoredColorScroll() !== "off"
    ) {
      window.themeUtils.setColorScroll(false)
    }
    themeStore.set({ ...current, tokens: next })
  },

  setPreset(preset: string | null) {
    themeStore.set({ ...themeStore.get(), preset })
  },

  reset() {
    themeStore.set({ preset: themeStore.get().preset, tokens: {} })
  },

  subscribe(handler: (theme: Theme) => void) {
    if (!isBrowser) return () => {}
    const onChange = (event: Event) =>
      handler((event as CustomEvent<Theme>).detail)
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_KEY || event.key === null) {
        handler(themeStore.get())
      }
    }
    document.addEventListener(EVENT_NAME, onChange)
    window.addEventListener("storage", onStorage)
    return () => {
      document.removeEventListener(EVENT_NAME, onChange)
      window.removeEventListener("storage", onStorage)
    }
  },
}
