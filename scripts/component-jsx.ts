import { slotProp } from "../src/component-api/frameworks.ts"
import { indent } from "./component-emit.ts"
import { asFragment, code, type Part } from "./component-fragment.ts"
import type { AnalysedElement } from "./component-tree.ts"
import type { MarkupNode, SlotNode } from "./markup-nodes.ts"
import {
  type JsxDialect,
  type JsxHooks,
  jsxPrinter,
  sourceText,
} from "./print-jsx.ts"

type NamedParts = { declared: ReadonlySet<string>; slots: readonly string[] }

type PortHooks<Scope> = Pick<
  JsxHooks<Scope>,
  "each" | "lists" | "narrow" | "tag"
> & {
  attributes: (node: AnalysedElement, scope: Scope) => readonly Part[]
  rewrite: (source: string, scope: Scope, how?: { test?: boolean }) => Part
  slotCode: (name: string, scope?: Scope, rendered?: boolean) => Part
  stringSlots: readonly { local: string; slot: string }[]
}

export const tagNamer = (
  component: NamedParts,
  shadowed: readonly string[] = [],
) => {
  const taken = new Set([
    ...component.declared,
    ...component.slots.map((slot) => slotProp(slot)),
    ...shadowed,
  ])
  return (name: string) => {
    const camel = `${name[0].toLowerCase()}${name.slice(1)}`
    return taken.has(camel) ? `${camel}Tag` : camel
  }
}

export const componentPrinter = <Scope>(
  dialect: JsxDialect,
  { attributes, rewrite, slotCode, stringSlots, ...hooks }: PortHooks<Scope>,
) => {
  const stringSlot = (node: MarkupNode) =>
    node.type === "slot"
      ? stringSlots.find(({ slot }) => slot === node.name)
      : undefined
  return jsxPrinter<Scope>(dialect, {
    ...hooks,
    bare: (only, scope) => {
      if (only.type === "slot" && only.fallback.length === 0) {
        return asFragment(slotCode(slotProp(only.name), scope, true))
      }
      if (only.type === "expression")
        return asFragment(rewrite(only.code, scope))
      return undefined
    },
    emptyElements: "every",
    ignored: (node) => stringSlot(node) !== undefined,
    merges: (before, after) =>
      [
        [before, after],
        [after, before],
      ].some(
        ([slot, expression]) =>
          expression.type === "expression" &&
          stringSlot(slot)?.local === expression.code.trim(),
      ),
    other: (node: SlotNode, scope, { branch, siblings }) => {
      const name = slotProp(node.name)
      const string = stringSlot(node)
      if (string) {
        return siblings.some(
          (sibling) =>
            sibling.type === "expression" &&
            sibling.code.trim() === string.local,
        )
          ? ""
          : code`{${slotCode(name)}}`
      }
      if (node.fallback.length === 0) {
        return code`{${slotCode(name, scope, true)}}`
      }
      return code`{${slotCode(name, scope)} === undefined ? (${branch(node.fallback, scope)}) : (${slotCode(name, scope, true)})}`
    },
    props: (node: AnalysedElement, scope) => ({
      attributes: attributes(node, scope),
    }),
    rewrite,
    text: sourceText,
  })
}

export const componentFunction = (
  name: string,
  parameters: string,
  body: readonly string[],
  returned: string,
  typeParameters = "",
) =>
  `export default function ${name}${typeParameters}(${parameters}) {\n${body.map((line) => `  ${line}\n`).join("")}${body.length ? "\n" : ""}  return (\n${indent(returned, 4)}\n  )\n}\n`
