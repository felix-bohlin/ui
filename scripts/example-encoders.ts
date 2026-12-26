import { type DefaultTreeAdapterTypes, parseFragment } from "parse5"
import ts from "typescript"

type Quote = "'" | '"'

const NBSP = " "

const textOf = (nodes: readonly DefaultTreeAdapterTypes.ChildNode[]) =>
  nodes.map((node) => ("value" in node ? node.value : "")).join("")

const elementOf = (source: string) => {
  const [element] = parseFragment(source).childNodes
  if (!("attrs" in element)) throw new Error(`${source} is not an element`)
  return element
}

export const decodeText = (source: string) =>
  textOf(parseFragment(source).childNodes)

export const decodeTextarea = (source: string) =>
  textOf(elementOf(`<textarea>${source}</textarea>`).childNodes)

export const decodeAttribute = (raw: string, quote: Quote = '"') =>
  elementOf(`<a b=${quote}${raw}${quote}>`).attrs[0].value

export const htmlText = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replaceAll(NBSP, "&nbsp;")

export const markupText = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;")

const ambiguousAmpersand = (tail: string, quote: Quote) => {
  const head = /^&#?[A-Za-z0-9]*;?/.exec(tail)?.[0] ?? ""
  const probe = head + (tail[head.length] ?? "")
  if (/^&#?[A-Za-z0-9]+;/.test(head)) return true
  const escaped = probe.replaceAll(quote, quote === '"' ? "&quot;" : "&#39;")
  return decodeAttribute(escaped, quote) !== probe
}

export const attributeText = (value: string, quote: Quote = '"') => {
  let encoded = ""
  for (let index = 0; index < value.length; index++) {
    const character = value[index]
    if (character === quote) {
      encoded += quote === '"' ? "&quot;" : "&#39;"
    } else if (character === "&") {
      encoded += ambiguousAmpersand(value.slice(index), quote) ? "&amp;" : "&"
    } else {
      encoded += character === NBSP ? "&nbsp;" : character
    }
  }
  return encoded
}

const lineBreaks = (encoded: string) =>
  encoded.replace(/\n/g, "&#10;").replace(/\r/g, "&#13;")

export const markupAttribute = (
  name: string,
  value: string,
  braces: boolean,
  quote?: Quote,
) => {
  const quoted = value.includes('"') && !value.includes("'")
  if (braces && (/[{}\n\r]/.test(value) || quoted)) {
    return `${name}={${JSON.stringify(value)}}`
  }
  const mark = quote ?? (quoted ? "'" : '"')
  return `${name}=${mark}${lineBreaks(attributeText(value, mark))}${mark}`
}

const jsxDecoded = (source: string) => {
  const { outputText } = ts.transpileModule(`<p>${source}</p>`, {
    compilerOptions: { jsx: ts.JsxEmit.React, jsxFactory: "h" },
    fileName: "text.tsx",
  })
  return new Function(
    "h",
    `return ${outputText.replace(/^"use strict";\s*/, "")}`,
  )((_: unknown, __: unknown, ...children: string[]) => children.join(""))
}

const stableReferences = new Map<string, boolean>()

const jsxReferenceIsStable = (reference: string) => {
  if (!stableReferences.has(reference)) {
    stableReferences.set(
      reference,
      jsxDecoded(reference) === decodeText(reference),
    )
  }
  return stableReferences.get(reference)
}

const jsxEscaped = (decoded: string) =>
  decoded
    .replace(/&(?=#?[A-Za-z0-9]+;)/g, "&amp;")
    .replace(/[{}<>]/g, (character) => `{${JSON.stringify(character)}}`)
    .replaceAll(NBSP, "&nbsp;")

export const jsxText = (source: string) =>
  source
    .split(/(&#?[A-Za-z0-9]+;)/)
    .map((part, index) =>
      index % 2 === 1 && jsxReferenceIsStable(part)
        ? part
        : jsxEscaped(decodeText(part)),
    )
    .join("")

const jsxAttributes = new Map<string, boolean>()

const jsxAttributeIsStable = (value: string, quote: Quote) => {
  const key = quote + value
  if (!jsxAttributes.has(key)) {
    const { outputText } = ts.transpileModule(
      `<p a=${quote}${value}${quote} />`,
      {
        compilerOptions: { jsx: ts.JsxEmit.React, jsxFactory: "h" },
        fileName: "attribute.tsx",
      },
    )
    const props = new Function(
      "h",
      `return ${outputText.replace(/^"use strict";\s*/, "")}`,
    )((_: unknown, properties: Record<string, string>) => properties)
    jsxAttributes.set(key, props.a === value)
  }
  return jsxAttributes.get(key)
}

export const jsxAttribute = (name: string, value: string) => {
  const literal = (quote: Quote) => `${name}=${quote}${value}${quote}`
  if ((value.includes('"') && value.includes("'")) || /[\n\r]/.test(value)) {
    return `${name}={${JSON.stringify(value)}}`
  }
  const quote = value.includes('"') ? "'" : '"'
  return !value.includes("&") || jsxAttributeIsStable(value, quote)
    ? literal(quote)
    : `${name}={${JSON.stringify(value)}}`
}

export const templateLiteral = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")
