import type { FrameworkId } from "../../utils/framework"

export const OPTIONS = {
  color: ["none", "primary", "critical"],
  icon: ["none", "start", "end", "only"],
  size: ["x-small", "small", "medium", "large"],
  variant: ["transparent", "outlined", "tonal", "filled"],
} as const

export type Choice = keyof typeof OPTIONS

export type ButtonState = {
  [Name in Choice]: (typeof OPTIONS)[Name][number]
} & {
  disabled: boolean
  label: string
  round: boolean
}

export type Prop = keyof ButtonState

const DEFAULTS = {
  color: "none",
  disabled: false,
  round: false,
  size: "medium",
  variant: "transparent",
} as const satisfies Partial<ButtonState>

const PROPS = ["color", "disabled", "round", "size", "variant"] as const

export const START: ButtonState = {
  color: "primary",
  disabled: false,
  icon: "none",
  label: "Save",
  round: false,
  size: "medium",
  variant: "filled",
}

const CLASS_PROPS = ["color", "round", "size", "variant"] as const

const classFor = (state: ButtonState, prop: (typeof CLASS_PROPS)[number]) =>
  state[prop] === DEFAULTS[prop]
    ? []
    : [{ name: `ui-${prop === "round" ? prop : state[prop]}`, prop }]

const modifiers = (state: ButtonState) =>
  CLASS_PROPS.flatMap((prop) => classFor(state, prop))

export const buttonClass = (state: ButtonState) =>
  ["ui-button", ...modifiers(state).map(({ name }) => name)].join(" ")

export const cleanLabel = (value: string) =>
  value.replace(/[{}<>&"%]/g, "").trim() || START.label

type Token = {
  kind?: "keyword" | "punctuation" | "string"
  prop?: Prop
  text: string
}

type Line = Token[]

const keyword = (text: string, prop?: Prop) => ({
  kind: "keyword" as const,
  prop,
  text,
})
const plain = (text: string, prop?: Prop) => ({ prop, text })
const punctuation = (text: string, prop?: Prop) => ({
  kind: "punctuation" as const,
  prop,
  text,
})
const string = (text: string, prop?: Prop) => ({
  kind: "string" as const,
  prop,
  text,
})

const lineLength = (line: Line) =>
  line.reduce((length, { text }) => length + text.length, 0)

const indent = (lines: Line[]) =>
  lines.map((line) => (line.length > 0 ? [plain("  "), ...line] : line))

const attribute = (name: string, value: string, prop?: Prop): Line => [
  plain(name, prop),
  punctuation("=", prop),
  string(`"${value}"`, prop),
]

const children = (state: ButtonState, framework: FrameworkId): Line[] => {
  const jsx = framework === "react" || framework === "solid"
  const icon = [
    punctuation("<", "icon"),
    keyword("svg", "icon"),
    plain(" ", "icon"),
    ...attribute("aria-hidden", "true", "icon"),
    punctuation(jsx ? ">{/* */}</" : "><!-- --></", "icon"),
    keyword("svg", "icon"),
    punctuation(">", "icon"),
  ]
  const label = plain(state.label, "label")
  if (state.icon === "none") return [[label]]
  if (state.icon === "only") return [icon]
  const text = [
    punctuation("<"),
    keyword("span"),
    plain(" "),
    ...attribute(framework === "react" ? "className" : "class", "ui-text"),
    punctuation(">"),
    label,
    punctuation("</"),
    keyword("span"),
    punctuation(">"),
  ]
  return state.icon === "start" ? [icon, text] : [text, icon]
}

const changedProps = (state: ButtonState) =>
  PROPS.filter((prop) => state[prop] !== DEFAULTS[prop])

const htmlAttributes = (state: ButtonState): Line[] => [
  [
    plain("class"),
    punctuation("="),
    string('"ui-button'),
    ...modifiers(state).flatMap(({ name, prop }) => [
      string(" "),
      string(name, prop),
    ]),
    string('"'),
  ],
  ...(state.disabled ? [[plain("disabled", "disabled")]] : []),
  attribute("type", "button"),
  ...(state.icon === "only"
    ? [attribute("aria-label", state.label, "label")]
    : []),
]

const componentAttributes = (state: ButtonState): Line[] => [
  ...(state.icon === "only"
    ? [attribute("aria-label", state.label, "label")]
    : []),
  ...changedProps(state).map((prop) =>
    typeof state[prop] === "boolean"
      ? [plain(prop, prop)]
      : attribute(prop, state[prop], prop),
  ),
]

const macroOptions = (state: ButtonState): Line[] => [
  ...(state.icon === "only"
    ? [
        [
          string('"aria-label"', "label"),
          punctuation(": ", "label"),
          string(`"${state.label}"`, "label"),
        ],
      ]
    : []),
  ...changedProps(state).map((prop) => [
    plain(prop, prop),
    punctuation(": ", prop),
    string(
      typeof state[prop] === "boolean" ? "true" : `"${state[prop]}"`,
      prop,
    ),
  ]),
]

const macro = (state: ButtonState, width: number): Line[] => {
  const options = macroOptions(state)
  const start = [punctuation("{% "), keyword("call"), plain(" Button")]
  const oneLine = [
    ...start,
    punctuation(options.length > 0 ? "({ " : "("),
    ...options.flatMap((option, index) =>
      index > 0 ? [punctuation(", "), ...option] : option,
    ),
    punctuation(options.length > 0 ? " }) %}" : ") %}"),
  ]
  const open =
    lineLength(oneLine) <= width
      ? [oneLine]
      : [
          [...start, punctuation("({")],
          ...indent(
            options.map((option, index) =>
              index < options.length - 1
                ? [...option, punctuation(",")]
                : option,
            ),
          ),
          [punctuation("}) %}")],
        ]
  const close = [punctuation("{% "), keyword("endcall"), punctuation(" %}")]
  return wrap(open, children(state, "nunjucks"), close, state, width)
}

const element = (
  state: ButtonState,
  framework: FrameworkId,
  width: number,
): Line[] => {
  const html = framework === "html"
  const tag = html ? "button" : "Button"
  const attributes = html ? htmlAttributes(state) : componentAttributes(state)
  const start = [punctuation("<"), keyword(tag)]
  const oneLine = [
    ...start,
    ...attributes.flatMap((entry) => [plain(" "), ...entry]),
    punctuation(">"),
  ]
  const open =
    lineLength(oneLine) <= width
      ? [oneLine]
      : [start, ...indent(attributes), [punctuation(">")]]
  const close = [punctuation("</"), keyword(tag), punctuation(">")]
  return wrap(open, children(state, framework), close, state, width)
}

const wrap = (
  open: Line[],
  content: Line[],
  close: Line,
  state: ButtonState,
  width: number,
): Line[] => {
  const oneLine = [...open.flat(), ...content.flat(), ...close]
  return open.length === 1 &&
    state.icon === "none" &&
    lineLength(oneLine) <= width
    ? [oneLine]
    : [...open, ...indent(content), close]
}

const scriptTag = (setup: boolean): Line => [
  punctuation("<"),
  keyword("script"),
  plain(setup ? " setup " : " "),
  ...attribute("lang", "ts"),
  punctuation(">"),
]
const scriptEnd = [punctuation("</"), keyword("script"), punctuation(">")]

export const snippet = (
  state: ButtonState,
  framework: FrameworkId,
  width: number,
): Line[] => {
  if (framework === "html") return element(state, framework, width)
  if (framework === "nunjucks") {
    return [
      [
        punctuation("{% "),
        keyword("from"),
        string(' "opui/index.njk" '),
        keyword("import"),
        plain(" Button"),
        punctuation(" %}"),
      ],
      [],
      ...macro(state, width),
    ]
  }
  const button = element(state, framework, width)
  const imports = [
    keyword("import"),
    punctuation(" { "),
    plain("Button"),
    punctuation(" } "),
    keyword("from"),
    string(` "opui-css/${framework}"`),
  ]
  if (framework === "astro") {
    return [[punctuation("---")], imports, [punctuation("---")], [], ...button]
  }
  if (framework === "svelte") {
    return [scriptTag(false), ...indent([imports]), scriptEnd, [], ...button]
  }
  if (framework === "vue") {
    return [
      scriptTag(true),
      imports,
      scriptEnd,
      [],
      [punctuation("<"), keyword("template"), punctuation(">")],
      ...indent(button),
      [punctuation("</"), keyword("template"), punctuation(">")],
    ]
  }
  return [imports, [], ...button]
}

export const snippetText = (lines: Line[]) =>
  lines.map((line) => line.map(({ text }) => text).join("")).join("\n")

export const NARROW = 40
export const WIDE = 64
