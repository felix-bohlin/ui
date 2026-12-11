import { kebab } from "../utils/kebab.ts"

const alternatives = (words: readonly string[]) =>
  [...words]
    .toSorted((a, b) => b.length - a.length || a.localeCompare(b))
    .join("|")

const SIZE_STEPS = ["x-small", "small", "large", "x-large"] as const

const AXES = [
  "block",
  "block-end",
  "block-start",
  "inline",
  "inline-end",
  "inline-start",
]

const ENDINGS = [
  "accent",
  "bg-color",
  "blur",
  "border-color",
  "border-width",
  "checked",
  "edge",
  "focus",
  "font-size",
  "font-weight",
  "gap",
  "hover",
  "inset",
  "lightness",
  "line-height",
  "offset",
  "on-accent",
  "opacity",
  "position-area",
  "radius",
  "shadow",
  "strength",
  "text-align",
  "text-color",
  "translate",
  ...["margin", "padding"].flatMap((box) => [
    box,
    ...AXES.map((axis) => `${box}-${axis}`),
  ]),
  ...["", "max-", "min-"].flatMap((bound) =>
    ["", "block-", "inline-"].map((axis) => `${bound}${axis}size`),
  ),
]

const STATES = [
  "active",
  "checked",
  "current",
  "disabled",
  "focus",
  "hover",
  "invalid",
  "open",
  "selected",
  "visited",
]

const PREFIXES: Record<string, string[]> = {
  accordion: ["Accordion"],
  anchor: ["Anchor"],
  avatar: ["Avatar"],
  badge: ["Badge"],
  breadcrumb: ["Breadcrumb"],
  button: ["Button"],
  callout: ["Callout"],
  card: ["Card"],
  carousel: ["Carousel"],
  chip: ["Chip"],
  choice: ["Checkbox", "Radio", "Switch"],
  code: ["Typography"],
  "control-group": ["ControlGroup"],
  dialog: ["Dialog"],
  divider: ["Divider"],
  drawer: ["Drawer"],
  field: ["Field", "FieldGroup"],
  fieldset: ["Fieldset"],
  kbd: ["Typography"],
  link: ["Typography"],
  list: ["List"],
  menu: ["Field", "Menu"],
  message: ["Message"],
  progress: ["Progress"],
  radio: ["Radio"],
  range: ["Range"],
  rating: ["Rating"],
  "rich-text": ["Typography"],
  select: ["Field"],
  spinner: ["Spinner"],
  stepper: ["Stepper"],
  switch: ["Switch"],
  table: ["Table"],
  tabs: ["Tabs"],
  timeline: ["Timeline"],
  toast: ["Toaster"],
  "toggle-button": ["ToggleButton"],
  "toggle-group": ["ToggleGroup"],
  tooltip: ["Tooltip"],
}

export const PARTS: Record<string, string[]> = {
  accordion: ["content", "icon", "summary"],
  badge: ["dot"],
  button: ["icon", "text"],
  callout: ["content", "icon", "title"],
  card: ["actions", "description", "header", "title"],
  carousel: ["button", "button-icon", "media"],
  chip: ["icon"],
  choice: ["card", "label", "ripple"],
  code: ["block"],
  "control-group": ["button", "inner"],
  dialog: ["content", "divider", "footer", "title"],
  drawer: ["block-side", "divider", "handle", "inline-side", "title"],
  field: [
    "affix",
    "border",
    "end-text",
    "group",
    "helper",
    "label",
    "placeholder",
    "required",
    "start-text",
  ],
  fieldset: ["legend"],
  list: ["divider", "item"],
  menu: ["divider", "heading", "item"],
  message: ["avatar"],
  progress: ["value"],
  radio: ["dot"],
  range: ["thumb", "track"],
  "rich-text": ["flow", "heading"],
  select: ["arrow", "check", "heading"],
  switch: ["thumb", "track"],
  table: ["caption", "cell", "column", "footer", "header", "row"],
  tabs: ["divider", "indicator", "line"],
  "toggle-group": ["button", "inner"],
}

const VARIANTS = ["filled", "outlined"]

export const partProblem = (part: string) =>
  [...SIZE_STEPS, ...STATES, ...VARIANTS, ...ENDINGS]
    .toSorted((a, b) => b.length - a.length)
    .find((word) => `-${part}-`.includes(`-${word}-`))

const ROLES = {
  duration: ["fast", "shape", "slow"],
  ease: ["enter", "exit", "move", "shape"],
  "font-family": ["body", "code", "code-inline", "heading", "kbd"],
  "font-size": [
    "body",
    "caption",
    "control",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "large",
    "small",
  ],
  "font-weight": ["body", "emphasis", "heading", "label"],
  icon: [
    "check",
    "clear",
    "close",
    "critical",
    "decrease",
    "expand",
    "hide",
    "increase",
    "info",
    "invalid",
    "next",
    "rating",
    "rating-empty",
    "show",
    "sort",
    "success",
    "warning",
  ],
  "letter-spacing": ["caps", "display", "heading"],
  "line-height": ["body", "compact", "tight"],
  shadow: ["control", "elevated", "overlay", "scroll", "selected", "surface"],
}

const TUNINGS = {
  border: ["strength"],
  "code-bg": ["strength"],
  "control-accent": ["max-chroma", "min-lightness"],
  gray: ["chroma", "hue"],
  "intent-fill": ["max-lightness"],
  palette: ["chroma", "hue", "hue-rotate-by", "source"],
  primary: ["source"],
  shadow: ["source"],
  space: ["scale"],
  text: ["strength"],
  "text-disabled": ["strength"],
}

const INTENTS = ["critical", "info", "invalid", "neutral", "success", "warning"]
export const SPACE_STEPS = ["1", "2", "3", "4", "5", "6", "7", "8", "12"]
const STEP = `(?<step>${alternatives(SIZE_STEPS)})`
const SCHEME = "(?<scheme>dark|light)"

const GLOBAL_GRAMMAR = [
  ["color scheme", "(?<family>color-scheme)"],
  ["preference", "(?<family>contrast|density|motion)"],
  ...Object.entries(TUNINGS).map(([family, tunings]) => [
    "tuning",
    `(?<family>${family})-(?<tuning>${alternatives(tunings)})(?:-${SCHEME})?`,
  ]),
  [
    "state tuning",
    "(?<family>state)-(?<state>active|disabled|hover|selected)-(?<tuning>alpha-accent|alpha-dark|alpha-light|opacity|scale)",
  ],
  ["palette step", "(?<family>color|gray)-(?<step>[1-9]|1[0-6])"],
  ["scale step", "(?<family>font-size)-(?<step>[1-9]00)"],
  ["space step", `(?<family>space)-(?<step>${alternatives(SPACE_STEPS)})`],
  [
    "palette shade",
    "(?<family>palette)-(?:(?<on>on)-)?(?<role>accent|border|fill|strong|text|tonal)(?:-(?<variant>subtle))?",
  ],
  [
    "job color",
    `(?:(?<on>on)-)?(?<family>${alternatives([...INTENTS, "focus-highlight", "primary", "selected"])})(?:-(?<variant>fill|strong|text|tonal))?`,
  ],
  ["on fill", "(?<on>on)-(?<family>fill|inverse)"],
  ["text", "(?<family>text)(?:-(?<variant>disabled|strong|subtle))?"],
  [
    "surface",
    "(?<family>surface)(?:-(?<ending>image))?(?:-(?<variant>filled|inverse|overlay|raised|tonal))?(?:-(?<state>hover))?",
  ],
  ["border color", "(?<family>border-color)(?:-(?<variant>raised))?"],
  ...Object.entries(ROLES).map(([family, roles]) => [
    "role",
    `(?<family>${family})(?:-(?<role>${alternatives(roles)}))?(?:-${STEP})?`,
  ]),
  [
    "size step",
    `(?<family>${alternatives(["border-width", "control-radius", "control-size", "icon-size", "radius", "underline-offset"])})(?:-(?:${STEP}|(?<role>round)))?`,
  ],
  [
    "control",
    "(?<family>control)-(?:(?<state>disabled)|(?<ending>accent|bg-color|border-color|icon-size|on-accent)(?:-(?<variant>filled))?)",
  ],
  ["focus", "(?<family>focus)-(?<ending>border-color|border-width)"],
  [
    "outline",
    "(?<family>focus-ring)-(?<ending>color|inset|offset|style|width)",
  ],
  ["backdrop", "(?<family>backdrop)-(?<ending>bg-color|blur)"],
  ["track", "(?<family>track)-(?<ending>bg-color)"],
  ["description", "(?<family>description)-(?<ending>text-color)"],
  [
    "underline",
    "(?<family>underline)(?:-(?<state>hover))?-(?<ending>thickness)",
  ],
  [
    "safe area",
    "(?<family>safe-area)-(?<ending>inset)-(?<axis>(?:block|inline)-(?:start|end))",
  ],
  [
    "fluid",
    "(?<family>fluid)-(?:(?<ending>(?:max|min)-inline-size)|(?<tuning>progress))",
  ],
  ["target", "(?<family>target)-(?<ending>min-size)"],
  ["rhythm", "(?<family>rhythm)-(?<ending>step)"],
].map(
  ([production, pattern]) =>
    [production, new RegExp(`^--ui-${pattern}$`)] as const,
)

const componentPattern = (prefixes: string, parts?: string) =>
  new RegExp(
    `^--ui-(?<prefix>${prefixes})-${parts ? `(?:(?<part>${parts})-)??` : ""}(?:(?<variant>outlined)-)?(?:(?<state>${alternatives(STATES)})-(?!(?:${alternatives(ENDINGS.filter((ending) => STATES.includes(ending)))})(?:-|$)))?(?<ending>${alternatives(ENDINGS)})(?:-${STEP})?(?:-(?<filled>filled))?$`,
  )

const COMPONENT = componentPattern(
  alternatives(Object.keys(PREFIXES)),
  "[a-z0-9-]+?",
)

const PREFIX_PATTERNS = Object.keys(PREFIXES).map((prefix) =>
  componentPattern(prefix, PARTS[prefix] && alternatives(PARTS[prefix])),
)

const PRIVATE = [
  new RegExp(
    `^--_(?:(?<part>[a-z0-9-]+?)-)??(?<ending>${alternatives(ENDINGS)})$`,
  ),
  /^--_(?<part>[a-z0-9-]+)$/,
]

type ParsedName = {
  axis?: string
  components?: string[]
  ending?: string
  family?: string
  kind: "component" | "global" | "private"
  name: string
  on?: string
  part?: string
  prefix?: string
  production?: string
  role?: string
  scheme?: string
  state?: string
  step?: string
  tuning?: string
  variant?: string
}

const groupsOf = (match: RegExpMatchArray) =>
  Object.fromEntries(
    Object.entries(match.groups ?? {}).filter(
      ([, value]) => value !== undefined,
    ),
  )

const componentMatch = (name: string) =>
  PREFIX_PATTERNS.map((pattern) => name.match(pattern)).find(Boolean)

export const parseTokenName = (name: string): ParsedName | undefined => {
  for (const pattern of PRIVATE) {
    const match = name.match(pattern)
    if (match) return { kind: "private", name, ...groupsOf(match) }
  }
  const component = componentMatch(name)
  if (component?.groups) {
    const { filled, ...groups } = groupsOf(component)
    return {
      components: PREFIXES[component.groups.prefix],
      kind: "component",
      name,
      ...groups,
      ...(filled && { variant: filled }),
    }
  }
  for (const [production, pattern] of GLOBAL_GRAMMAR) {
    const match = name.match(pattern)
    if (match) return { kind: "global", name, production, ...groupsOf(match) }
  }
  return undefined
}

export const nameProblem = (name: string) => {
  if (parseTokenName(name)) return undefined
  const prefix = Object.keys(PREFIXES).find((candidate) =>
    name.startsWith(`--ui-${candidate}-`),
  )
  const { part = "" } = name.match(COMPONENT)?.groups ?? {}
  const word = partProblem(part)
  if (prefix && word && word !== part && STATES.includes(word)) {
    return "a component token puts its state after its part and before the ending it sets (--ui-list-item-hover-bg-color)"
  }
  if (prefix && word) {
    return `${word} is a size step, state, variant or ending, never a part: a component token is its prefix, its part, its variant or state, its ending, then a size step (--ui-button-padding-inline-small)`
  }
  if (prefix && part) {
    const parts = PARTS[prefix] ?? []
    const known =
      parts.length > 1
        ? `its parts are ${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`
        : parts.length === 1
          ? `its part is ${parts[0]}`
          : "it has no parts"
    return `${part} is no part of a --ui-${prefix}- token, ${known}: name one, or add ${part} to PARTS in src/tokens/token-names.ts`
  }
  if (prefix) {
    return "end in the property it sets, a value type, -accent, -strength or -lightness"
  }
  return "a global token is a family and the words the global grammar in src/tokens/token-names.ts allows after it: a primitive ends in what it tunes, then the scheme (--ui-text-strength-dark)"
}

const PART_SIZES = ["block-size", "inline-size", "size"]

export const nameScale = (name: string) => {
  const ending = parseTokenName(name)?.ending
  if (ending === undefined) return undefined
  if (/^(?:gap|inset|margin|padding)(?:-|$)/.test(ending)) {
    return "--ui-space-scale"
  }
  return PART_SIZES.includes(ending) ? "--ui-density" : undefined
}

export const sizeFamily = (name: string) => {
  const step = SIZE_STEPS.find((size) => size === parseTokenName(name)?.step)
  if (!step) return undefined
  const stem = name.replace(new RegExp(`-${step}(?=(?:-filled)?$)`), "")
  return [stem, ...SIZE_STEPS.map((size) => `${stem}-${size}`)]
}

const ENDING_TYPES: Record<string, string> = {
  accent: "color",
  "bg-color": "color",
  blur: "dimension",
  "border-color": "color",
  "border-width": "dimension",
  color: "color",
  "font-weight": "fontWeight",
  gap: "dimension",
  inset: "dimension",
  lightness: "number",
  "line-height": "number",
  offset: "dimension",
  "on-accent": "color",
  opacity: "number",
  radius: "dimension",
  shadow: "shadow",
  step: "dimension",
  strength: "number",
  style: "strokeStyle",
  "text-color": "color",
  thickness: "dimension",
  width: "dimension",
}

const FAMILY_TYPES: Record<string, string> = {
  "border-color": "color",
  "border-width": "dimension",
  color: "color",
  "control-radius": "dimension",
  "control-size": "dimension",
  critical: "color",
  density: "number",
  duration: "duration",
  ease: "cubicBezier",
  fill: "color",
  "focus-highlight": "color",
  "font-family": "fontFamily",
  "font-size": "dimension",
  "font-weight": "fontWeight",
  gray: "color",
  "icon-size": "dimension",
  info: "color",
  invalid: "color",
  inverse: "color",
  "letter-spacing": "dimension",
  "line-height": "number",
  motion: "number",
  neutral: "color",
  palette: "color",
  primary: "color",
  radius: "dimension",
  selected: "color",
  shadow: "shadow",
  space: "dimension",
  success: "color",
  surface: "color",
  text: "color",
  "underline-offset": "dimension",
  warning: "color",
}

const endingType = (ending: string) =>
  /^(margin|padding)|size$/.test(ending) ? "dimension" : ENDING_TYPES[ending]

export const tokenType = (name: string) => {
  const parsed = parseTokenName(name)
  if (!parsed) return undefined
  const { ending, family = "", role, tuning } = parsed
  if (tuning) return tuning === "source" ? "color" : "number"
  if (ending) return endingType(ending)
  return family === "ease" && ["move", "shape"].includes(role ?? "")
    ? undefined
    : FAMILY_TYPES[family]
}

type TokenFacts = {
  ending?: string
  family?: string
  kind: string
  name: string
  type?: string
}

const PAINT_ENDINGS = ["image"]

export const jobColorProblems = (tokens: readonly TokenFacts[]) => {
  const colors = new Set(
    tokens
      .filter(
        ({ family, kind, name, type }) =>
          kind === "global" && type === "color" && name === `--ui-${family}`,
      )
      .map(({ family }) => family),
  )
  return tokens
    .filter(
      ({ ending, family, kind }) =>
        kind === "global" &&
        ending !== undefined &&
        colors.has(family) &&
        !PAINT_ENDINGS.includes(ending),
    )
    .map(
      ({ ending, family, name }) =>
        `${name} gives --ui-${family}, a color named by its job, the -${ending} of a part: a job color takes only another paint of the same job (-image), so the part's color takes an ending too, like --ui-focus-ring-color beside --ui-focus-ring-width in the outline production of src/tokens/token-names.ts`,
    )
}

export const tokenPrefix = (component: string) => {
  const slug = kebab(component)
  const prefixes = Object.keys(PREFIXES).filter((prefix) =>
    PREFIXES[prefix].includes(component),
  )
  return prefixes.includes(slug) || prefixes.length !== 1 ? slug : prefixes[0]
}

export type NameFields = {
  axis?: string
  max?: true
  part?: string
  property: string
  state?: string
  step?: string
  variant?: "filled" | "outlined"
}

const endingOf = ({ axis, max, property }: NameFields) => {
  if (property === "size") {
    return [max && "max", axis, "size"].filter(Boolean).join("-")
  }
  if (max) throw new Error(`max only bounds a size, not -${property}`)
  if (axis && !["margin", "padding"].includes(property)) {
    throw new Error(`an axis names a size, margin or padding, not -${property}`)
  }
  return [property, axis].filter(Boolean).join("-")
}

export const propertyType = (fields: NameFields) => endingType(endingOf(fields))

export const tokenName = (prefix: string, fields: NameFields) => {
  const { part, state, step, variant } = fields
  const filled = variant === "filled"
  return `--ui-${[prefix, part, !filled && variant, state, endingOf(fields), step, filled && variant].filter(Boolean).join("-")}`
}
