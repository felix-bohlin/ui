import themeSource from "@opui/css/theme.css?raw"
import { specTokens } from "../tokens/catalog"
import type { TokenTier } from "../tokens/spec"
import { parseThemeTokens as parseTheme } from "../tokens/theme-css"
import { paletteSteps } from "./palette-steps"
import { themeTokenTiers } from "./theme-token-tiers"

type ThemeToken = {
  dark?: string
  moreContrast?: string
  name: string
  optional?: boolean
  value: string
}

type ThemeSection = {
  note?: string
  title: string
  tokens: ThemeToken[]
}

const SECTIONS = [
  ["Color scheme", "color-scheme"],
  ["Palette", "palette"],
  ["Palette steps", "palette-steps"],
  ["Palette shades", "palette-shades"],
  ["Intent tokens", "intent"],
  ["Primary", "primary"],
  ["Text", "text"],
  ["Surfaces", "surfaces"],
  ["Borders", "borders"],
  ["Field / input", "field"],
  ["Focus ring", "focus-ring"],
  ["Typography", "typography"],
  ["Code", "code"],
  ["Spacing", "spacing"],
  ["Controls", "controls"],
  ["Control sizes", "control-sizes"],
  ["Accordion", "accordion"],
  ["Avatar", "avatar"],
  ["Badge", "badge"],
  ["Breadcrumb", "breadcrumb"],
  ["Button", "button"],
  ["Callout", "callout"],
  ["Card", "card"],
  ["Carousel", "carousel"],
  ["Chip", "chip"],
  ["Dialog", "dialog"],
  ["Drawer", "drawer"],
  ["List", "list"],
  ["Menu", "menu"],
  ["Message", "message"],
  ["Progress", "progress"],
  ["Range", "range"],
  ["Rating", "rating"],
  ["Select", "select"],
  ["Spinner", "spinner"],
  ["Stepper", "stepper"],
  ["Table", "table"],
  ["Tabs", "tabs"],
  ["Timeline", "timeline"],
  ["Toast", "toast"],
  ["Toggle button", "toggle-button"],
  ["Tooltip", "tooltip"],
  ["Divider", "divider"],
  ["Motion", "motion"],
  ["Contrast", "contrast"],
  ["State", "state"],
  ["Icons", "icons"],
  ["Choice controls", "choice-controls"],
  ["Elevation", "elevation"],
  ["Overlays", "overlays"],
  ["Safe areas", "safe-areas"],
  ["Local tokens", "local-tokens"],
]
const sectionOrder = (title: string) => {
  const index = SECTIONS.findIndex(([name]) => name === title)
  return index < 0 ? SECTIONS.length : index
}

export const sectionKey = (title: string) => {
  const key = SECTIONS.find(([name]) => name === title)?.[1]
  if (!key) {
    throw new Error(
      `The theme.css section "${title}" has no key: give it one in SECTIONS in src/utils/theme-tokens.ts. The key names the group in tokens.json, so it never changes once released.`,
    )
  }
  return key
}

export const parseThemeTokens = (css = themeSource): ThemeSection[] =>
  parseTheme(css).toSorted(
    (a, b) => sectionOrder(a.title) - sectionOrder(b.title),
  )

const LEGACY_OPTIONAL_GLOBALS = [
  "--ui-choice-accent",
  "--ui-menu-padding-block",
  "--ui-menu-radius",
  "--ui-on-selected",
  "--ui-selected",
] as const

export const OPTIONAL_GLOBALS: readonly string[] = [
  ...LEGACY_OPTIONAL_GLOBALS,
  ...specTokens()
    .filter((token) => token.perComponent)
    .map((token) => token.name),
].toSorted()

export const LOCAL_TOKENS: ThemeToken[] = [
  {
    name: "--ui-anchor-position-area",
    optional: true,
    value: "self-start self-end",
  },
]

export const tokenTier = (name: string): TokenTier =>
  LOCAL_TOKENS.some((token) => token.name === name)
    ? "local"
    : (themeTokenTiers[name] ?? "global")

const themeTokensIn = (sections: ThemeSection[]) =>
  sections.flatMap((section) => section.tokens)

export const themeTokenSections = (): ThemeSection[] =>
  [
    ...parseThemeTokens(),
    {
      note: "The 16 steps `core/palette.css` derives from `--ui-palette-source` on `:root`, `.ui-scope` and every severity scope, and the grays at their lightness. Components read the palette tokens, not the steps.",
      title: "Palette steps",
      tokens: paletteSteps().map(({ name, value }) => ({ name, value })),
    },
    {
      note: "Read by components but set on an element, by a prop or a style, for that element and everything inside it. A theme doesn't set them, and each component has its own default.",
      title: "Local tokens",
      tokens: LOCAL_TOKENS,
    },
  ]
    .filter((section) => section.tokens.length > 0)
    .toSorted((a, b) => sectionOrder(a.title) - sectionOrder(b.title))

export const themeTokens = () =>
  themeTokensIn(themeTokenSections()).filter(
    (token) => tokenTier(token.name) !== "local",
  )

const SCALE_PRIMITIVES = ["--ui-density", "--ui-space-scale"]
const EXTENT = /-(gap|inset|margin|padding|size|space)(-|$)/

export const scaledTokens = (tokens = themeTokens()) => {
  const scaled = new Map<string, string>()
  const primitiveOf = (value: string) =>
    SCALE_PRIMITIVES.find((primitive) => value.includes(`var(${primitive})`)) ??
    [...scaled].find(([name]) => value.includes(`var(${name})`))?.[1]
  let grew = true
  while (grew) {
    grew = false
    for (const token of tokens) {
      if (scaled.has(token.name) || !EXTENT.test(token.name)) continue
      const primitive = primitiveOf(token.value)
      if (primitive) {
        scaled.set(token.name, primitive)
        grew = true
      }
    }
  }
  return scaled
}
