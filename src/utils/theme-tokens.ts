import themeSource from "@opui/css/theme.css?raw"
import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"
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

const HEADER = /^\s*\/\*\s*([^-.\s][^.]*?)(?:\s+-\s+(.*?))?\s*\*\/\s*$/
const OPTIONAL = /^\s*\/\*\s*(--[\w-]+):\s*(.*?);?\s*\*\/\s*$/
const THEME_SCOPE = /\bhtml\b/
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

type Line =
  | {
      kind: "declaration"
      contrast: boolean
      dark: boolean
      end: number
      name: string
      start: number
      value: string
    }
  | { kind: "header"; note?: string; title: string }
  | { kind: "optional"; name: string; value: string }

const themeLines = (css: string): Line[] => {
  const lines = css.split("\n")
  const { comments, declarations } = scanStylesheet(css)
  const commented = comments
    .filter((comment, index) => comments[index - 1]?.line !== comment.line)
    .flatMap(({ line, rules }): [number, Line][] => {
      const text = lines[line - 1]
      const header = text.match(HEADER)
      if (header) {
        return [[line, { kind: "header", note: header[2], title: header[1] }]]
      }
      const optional = text.match(OPTIONAL)
      return optional && rules.some((rule) => THEME_SCOPE.test(rule))
        ? [
            [
              line,
              {
                kind: "optional",
                name: optional[1],
                value: optional[2].trim(),
              },
            ],
          ]
        : []
    })
  const declared = declarations
    .filter(
      ({ property, rules, scope }) =>
        property.startsWith("--") &&
        !property.startsWith("--_") &&
        scope.supportsNot.length === 0 &&
        !scope.print &&
        // The right-to-left swap of a token, not another value of it.
        !scope.rtl &&
        (scope.contrast || rules.some((rule) => THEME_SCOPE.test(rule))),
    )
    .map(({ end, line, property, scope, start, value }): [number, Line] => [
      line,
      {
        contrast: scope.contrast,
        dark: scope.dark,
        end,
        kind: "declaration",
        name: property,
        start,
        value,
      },
    ])
  return [...commented, ...declared]
    .toSorted(([a], [b]) => a - b)
    .map(([, line]) => line)
}

export const parseThemeTokens = (css = themeSource): ThemeSection[] => {
  const sections: ThemeSection[] = []
  let section: ThemeSection | undefined
  for (const line of themeLines(css)) {
    if (line.kind === "header") {
      section = sections.find((candidate) => candidate.title === line.title)
      if (!section) {
        section = {
          note: line.note,
          title: line.title,
          tokens: [],
        }
        sections.push(section)
      }
      continue
    }
    if (line.kind === "optional" && section) {
      if (!themeTokensIn(sections).some((token) => token.name === line.name)) {
        section.tokens.push({
          name: line.name,
          optional: true,
          value: line.value,
        })
      }
      continue
    }
    if (line.kind !== "declaration" || !section) continue
    const existing = sections
      .flatMap((candidate) => candidate.tokens)
      .find((token) => token.name === line.name)
    if (line.contrast) {
      if (existing && !existing.moreContrast) existing.moreContrast = line.value
      continue
    }
    if (existing?.optional && !line.dark) {
      existing.optional = undefined
      existing.value = line.value
      continue
    }
    if (existing) {
      if (line.dark) existing.dark = line.value
      continue
    }
    if (line.dark) continue
    section.tokens.push({ name: line.name, value: line.value })
  }
  return sections.toSorted(
    (a, b) => sectionOrder(a.title) - sectionOrder(b.title),
  )
}

export const OPTIONAL_GLOBALS = [
  "--ui-border-color-raised",
  "--ui-choice-accent",
  "--ui-control-accent",
  "--ui-control-bg-color",
  "--ui-control-border-color",
  "--ui-control-border-color-filled",
  "--ui-control-icon-size",
  "--ui-control-on-accent",
  "--ui-control-radius-large",
  "--ui-control-radius-small",
  "--ui-focus-border-color",
  "--ui-font-size-control-large",
  "--ui-menu-padding-block",
  "--ui-menu-radius",
  "--ui-on-selected",
  "--ui-selected",
  "--ui-track-bg-color",
] as const

export const LOCAL_TOKENS: ThemeToken[] = [
  {
    name: "--ui-anchor-position-area",
    optional: true,
    value: "self-start self-end",
  },
]

export type TokenTier = "component" | "global" | "local" | "primitive" | "scale"

export const tokenTiers = [
  "primitive",
  "scale",
  "global",
  "component",
  "local",
] as const satisfies TokenTier[]

export const tokenTierNotes = {
  component: "Changes one component, like the button's corners.",
  global:
    "Changes one job everywhere, like the corners of every component. Some are unset until you set them.",
  local: "Changes one element. Set by a prop or a style, never by a theme.",
  primitive: "Changes many things at once, like the brand color.",
  scale: "A ready-made step for your own CSS. Components don't use it.",
} satisfies Record<TokenTier, string>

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

export const setThemeToken = (css: string, name: string, value: string) => {
  for (const line of themeLines(css)) {
    if (
      line.kind !== "declaration" ||
      line.contrast ||
      line.dark ||
      line.name !== name
    )
      continue
    return `${css.slice(0, line.start)}${name}: ${value}${css.slice(line.end)}`
  }
  throw new Error(`${name} is not declared in theme.css`)
}
