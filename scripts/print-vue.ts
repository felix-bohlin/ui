import { parserOptions } from "@vue/compiler-dom"
import {
  asFragment,
  code,
  fragment,
  needsOf,
  type Part,
} from "./component-fragment.ts"
import { attributeText, markupAttribute } from "./example-encoders.mjs"
import {
  atEdge,
  type Attribute,
  type Edges,
  type ElementNode,
  type ElementParts,
  type LoopHead,
  type MarkupNode,
  runLayout,
  selfCloses,
  type TextNode,
  type TextPart,
} from "./markup-nodes.ts"

export const SPACE = '{{ " " }}'

export const sourceText = (node: TextNode) =>
  node.value === " " || node.inline ? SPACE : node.value

export const renderedText = (
  parts: readonly TextPart[],
  position: Edges & { between?: boolean; blank?: boolean },
) =>
  parts
    .map((part, at) => {
      if (part.text !== undefined) return part.text
      if (part.role !== "space") return runLayout(part)
      return position.between || (position.blank && atEdge(parts, at, position))
        ? SPACE
        : " "
    })
    .join("")

export const vueSlot = (name: string) =>
  name.includes("-") ? `['${name}']` : `.${name}`

export const vueInterpolation = (value: Part) => code`{{ ${value} }}`

const escaped = (value: Part) => {
  const written = asFragment(value)
  return fragment(attributeText(written.code), needsOf([written]))
}

export const vueBinding = (attribute: string, value: Part) =>
  code`${attribute}="${escaped(value)}"`

export const vueAttribute = (
  item: Attribute,
  value?: Part,
  { slotted = false } = {},
) => {
  if (item.kind === "boolean") return item.name
  if (item.kind === "static") {
    return slotted && item.name === "value"
      ? vueBinding(
          ":value.attr",
          `'${item.value.replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`,
        )
      : markupAttribute(item.name, item.value, false)
  }
  return vueBinding(`:${item.name}`, value ?? item.code)
}

export const vueFor = ({ index, item, key, list }: LoopHead) =>
  code`${vueBinding("v-for", code`${index ? `(${item}, ${index})` : item} in ${list}`)} ${vueBinding(":key", key)}`

export const vueTemplate = (clause: Part, content: Part) =>
  code`<template ${clause}>${content}</template>`

const { isNativeTag } = parserOptions
if (!isNativeTag) {
  throw new Error("@vue/compiler-dom no longer sets parserOptions.isNativeTag")
}

export const slotInputs = (children: readonly MarkupNode[]): Set<ElementNode> =>
  new Set(
    children.flatMap((child) =>
      child.type === "fragment"
        ? [...slotInputs(child.children)]
        : child.type === "element" &&
            child.tag === "input" &&
            !child.component &&
            !child.attributes.some((item) => item.name === "readonly")
          ? [child]
          : [],
    ),
  )

export const vueElement = (
  node: ElementNode,
  {
    attributes,
    content = "",
    emptyElements,
    is = node.tag,
  }: ElementParts & { is?: Part },
) => {
  const named = !node.component && !isNativeTag(node.tag)
  const tag = node.variable || named ? "component" : node.tag
  const listed = asFragment(attributes)
  const open = code`<${tag}${node.variable ? code` ${vueBinding(":is", is)}` : named ? ` is="${node.tag}"` : ""}${listed.code ? code` ${listed}` : ""}`
  return selfCloses(node, asFragment(content).code, emptyElements)
    ? code`${open} />`
    : code`${open}>${content}</${tag}>`
}
