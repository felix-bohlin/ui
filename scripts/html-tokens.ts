import {
  type DefaultTreeAdapterTypes,
  foreignContent,
  html,
  parseFragment,
  type Token,
  Tokenizer,
  TokenizerMode,
} from "parse5"

type Source = { end: number; raw: string; start: number }

export type HtmlElement = {
  attrs: { name: string; raw?: string; value: string }[]
  children: HtmlNode[]
  close: string
  end: number
  namespace: html.NS
  open: string
  start: number
  tag: string
  type: "element"
}

export type HtmlText = Source & { type: "text"; value: string }

type HtmlComment = Source & { type: "comment"; value: string }

export type HtmlNode = HtmlComment | HtmlElement | HtmlText

type View = {
  attrs?: string[]
  children?: View[]
  tag?: string
  type: string
  value?: string
}

export const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
])

export const BOOLEAN_ATTRIBUTES = new Set([
  "allowfullscreen",
  "async",
  "autofocus",
  "autoplay",
  "checked",
  "controls",
  "default",
  "defer",
  "disabled",
  "formnovalidate",
  "hidden",
  "inert",
  "loop",
  "multiple",
  "muted",
  "nomodule",
  "novalidate",
  "open",
  "playsinline",
  "popover",
  "readonly",
  "required",
  "reversed",
  "selected",
])

const TEXT_MODES = new Map([
  ["iframe", TokenizerMode.RAWTEXT],
  ["noembed", TokenizerMode.RAWTEXT],
  ["noframes", TokenizerMode.RAWTEXT],
  ["noscript", TokenizerMode.RAWTEXT],
  ["plaintext", TokenizerMode.PLAINTEXT],
  ["script", TokenizerMode.SCRIPT_DATA],
  ["style", TokenizerMode.RAWTEXT],
  ["textarea", TokenizerMode.RCDATA],
  ["title", TokenizerMode.RCDATA],
  ["xmp", TokenizerMode.RAWTEXT],
])

const TOLERATED_ERRORS = new Set([
  "duplicate-attribute",
  "incorrectly-opened-comment",
])

const RAW_ATTRIBUTE =
  /[\t\n\f\r /]+([^\t\n\f\r />=]+)(?:[\t\n\f\r ]*=[\t\n\f\r ]*("[^"]*"|'[^']*'|[^\t\n\f\r >]+))?/g

const repeatedAttribute = (open: string) => {
  const seen = new Map<string, string>()
  for (const [, name, raw = ""] of open
    .replace(/^<[^\t\n\f\r />]+/, "")
    .matchAll(RAW_ATTRIBUTE)) {
    const key = name.toLowerCase()
    if (seen.has(key) && seen.get(key) !== raw) return key
    seen.set(key, raw)
  }
  return undefined
}

const LEADING_NEWLINE = new Set(["listing", "pre", "textarea"])

const SVG_HTML_POINTS = new Set(["desc", "foreignObject", "title"])

const namespaceOf = (tag: string, parent: HtmlElement | undefined) => {
  const inHtml =
    !parent ||
    parent.namespace === html.NS.HTML ||
    (parent.namespace === html.NS.SVG && SVG_HTML_POINTS.has(parent.tag))
  if (!inHtml) return parent.namespace
  if (tag === "svg") return html.NS.SVG
  if (tag === "math") return html.NS.MATHML
  return html.NS.HTML
}

const isForeign = (element: HtmlElement | undefined) =>
  !!element &&
  element.namespace !== html.NS.HTML &&
  !(element.namespace === html.NS.SVG && SVG_HTML_POINTS.has(element.tag))

const fail = (source: string, offset: number, message: string) => {
  const line = source.slice(0, offset).split("\n").length
  return new Error(`${message} (line ${line})`)
}

const attributesOf = (
  token: Token.TagToken,
  namespace: html.NS,
  source: string,
) => {
  const raw = new Map(
    Object.entries(token.location?.attrs ?? {}).map(
      ([name, { endOffset, startOffset }]) => [
        name,
        source.slice(startOffset, endOffset),
      ],
    ),
  )
  const names = token.attrs.map(({ name }) => name)
  if (namespace === html.NS.SVG) foreignContent.adjustTokenSVGAttrs(token)
  if (namespace === html.NS.MATHML) foreignContent.adjustTokenMathMLAttrs(token)
  return token.attrs.map(({ name, value }, index) => ({
    name,
    raw: raw.get(names[index]),
    value,
  }))
}

const parseTree = (source: string) => {
  const root: HtmlElement = {
    attrs: [],
    children: [],
    close: "",
    end: 0,
    namespace: html.NS.HTML,
    open: "",
    start: 0,
    tag: "",
    type: "element",
  }
  const stack = [root]
  const top = () => stack[stack.length - 1]
  let offset = 0
  let chars = ""
  const flush = (end: number) => {
    if (offset < end) {
      const parent = top()
      const first =
        parent.children.length === 0 &&
        parent.namespace === html.NS.HTML &&
        LEADING_NEWLINE.has(parent.tag)
      parent.children.push({
        end,
        raw: source.slice(offset, end),
        start: offset,
        type: "text",
        value: first ? chars.replace(/^\n/, "") : chars,
      })
    }
    chars = ""
  }
  const onText = (token: Token.CharacterToken) => {
    chars += token.chars
  }
  const placed = ({ location }: Token.Token) => {
    if (!location) throw new Error("a token without its place in the source")
    return location
  }
  const tokenizer = new Tokenizer(
    { sourceCodeLocationInfo: true },
    {
      onCharacter: onText,
      onComment: (token) => {
        const location = placed(token)
        flush(location.startOffset)
        top().children.push({
          end: location.endOffset,
          raw: source.slice(location.startOffset, location.endOffset),
          start: location.startOffset,
          type: "comment",
          value: token.data,
        })
        offset = location.endOffset
      },
      onDoctype: (token) => {
        throw fail(source, placed(token).startOffset, "a <!DOCTYPE>")
      },
      onEndTag: (token) => {
        const location = placed(token)
        flush(location.startOffset)
        offset = location.endOffset
        const element = top()
        if (element === root) {
          throw fail(
            source,
            location.startOffset,
            `a stray </${token.tagName}>`,
          )
        }
        if (element.tag.toLowerCase() !== token.tagName) {
          throw fail(
            source,
            location.startOffset,
            `</${token.tagName}> closes <${element.tag}>`,
          )
        }
        element.close = source.slice(location.startOffset, location.endOffset)
        element.end = location.endOffset
        stack.pop()
        tokenizer.inForeignNode = isForeign(top())
      },
      onEof: () => flush(source.length),
      onNullCharacter: onText,
      onParseError: (error) => {
        if (TOLERATED_ERRORS.has(error.code)) return
        throw fail(source, error.startOffset, `the parse error ${error.code}`)
      },
      onStartTag: (token) => {
        const location = placed(token)
        flush(location.startOffset)
        offset = location.endOffset
        const repeated = repeatedAttribute(
          source.slice(location.startOffset, location.endOffset),
        )
        if (repeated) {
          throw Object.assign(
            fail(
              source,
              location.startOffset,
              `the attribute ${repeated} twice with different values on <${token.tagName}>`,
            ),
            { attribute: repeated },
          )
        }
        const parent = top()
        const namespace = namespaceOf(token.tagName, parent)
        const name = token.tagName
        if (namespace === html.NS.SVG) {
          foreignContent.adjustTokenSVGTagName(token)
        }
        const element: HtmlElement = {
          attrs: attributesOf(token, namespace, source),
          children: [],
          close: "",
          end: location.endOffset,
          namespace,
          open: source.slice(location.startOffset, location.endOffset),
          start: location.startOffset,
          tag: token.tagName,
          type: "element",
        }
        parent.children.push(element)
        const isHtml = namespace === html.NS.HTML
        if (isHtml && VOID_ELEMENTS.has(name)) return
        if (token.selfClosing) {
          if (isHtml) {
            throw fail(
              source,
              location.startOffset,
              `a self-closing <${name}/>`,
            )
          }
          return
        }
        stack.push(element)
        const mode = isHtml ? TEXT_MODES.get(name) : undefined
        if (mode !== undefined) tokenizer.state = mode
        tokenizer.inForeignNode = isForeign(element)
      },
      onWhitespaceCharacter: onText,
    },
  )
  tokenizer.write(source, true)
  if (stack.length > 1) {
    throw fail(source, top().start, `an unclosed <${top().tag}>`)
  }
  return root.children
}

const p5Children = (node: DefaultTreeAdapterTypes.Element) =>
  "content" in node
    ? (node as DefaultTreeAdapterTypes.Template).content.childNodes
    : node.childNodes

const describe = (node: HtmlNode) =>
  node.type === "element"
    ? `<${node.tag}>`
    : node.type === "text"
      ? JSON.stringify(node.value.slice(0, 40))
      : "a comment"

const browserView = (nodes: readonly HtmlNode[]): View[] =>
  nodes.map((node) =>
    node.type === "element"
      ? {
          attrs: node.attrs.map(({ name, value }) => `${name}=${value}`),
          children: node.tag === "select" ? [] : browserView(node.children),
          tag: node.tag,
          type: "element",
        }
      : { type: node.type, value: node.value },
  )

const parse5View = (
  nodes: readonly DefaultTreeAdapterTypes.ChildNode[],
): View[] =>
  nodes.map((node) =>
    "tagName" in node
      ? {
          attrs: node.attrs.map(
            ({ name, prefix, value }) =>
              `${prefix ? `${prefix}:` : ""}${name}=${value}`,
          ),
          children:
            node.tagName === "select" ? [] : parse5View(p5Children(node)),
          tag: node.tagName,
          type: "element",
        }
      : node.nodeName === "#comment"
        ? { type: "comment", value: node.data }
        : { type: "text", value: "value" in node ? node.value : undefined },
  )

const firstDifference = (
  ours: readonly View[],
  theirs: readonly View[],
  nodes: readonly HtmlNode[],
  path: string[] = [],
): { at: string[]; node?: HtmlNode } | undefined => {
  for (let index = 0; index < Math.max(ours.length, theirs.length); index++) {
    const [a, b] = [ours[index], theirs[index]]
    const at = [...path, a ? describe(nodes[index]) : "the end"]
    if (
      !a ||
      !b ||
      a.type !== b.type ||
      a.tag !== b.tag ||
      a.value !== b.value ||
      a.attrs?.join("\n") !== b.attrs?.join("\n")
    ) {
      return { at, node: nodes[index] }
    }
    const node = nodes[index]
    if (node.type === "element") {
      const inner = firstDifference(
        a.children ?? [],
        b.children ?? [],
        node.children,
        at,
      )
      if (inner) return inner
    }
  }
}

export const parseHtml = (source: string) => {
  const nodes = parseTree(source)
  const difference = firstDifference(
    browserView(nodes),
    parse5View(parseFragment(source).childNodes),
    nodes,
  )
  if (difference) {
    throw fail(
      source,
      difference.node?.start ?? source.length,
      `the HTML parser builds a different tree at ${difference.at.join(" > ")}`,
    )
  }
  return nodes
}

export const serialize = (nodes: readonly HtmlNode[]): string =>
  nodes
    .map((node) =>
      node.type === "element"
        ? node.open + serialize(node.children) + node.close
        : node.raw,
    )
    .join("")
