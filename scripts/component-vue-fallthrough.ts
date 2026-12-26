import ts from "typescript"
import { allValues, scriptValues } from "./component-analysis.ts"
import {
  declaration,
  type Import,
  named,
  type Part,
  typed,
  uses,
} from "./component-fragment.ts"
import type { Component } from "./component-meaning.ts"
import type { bindingFor } from "./component-models.ts"
import {
  at,
  declarationAt,
  elementsIn,
  filtersRest,
  spreads,
  unsupported,
} from "./component-shared.ts"
import type {
  AnalysedAttribute,
  AnalysedElement,
  Reads,
} from "./component-tree.ts"
import { withoutClassEntry } from "./component-values.ts"
import type { VueEntry } from "./component-vue-attributes.ts"

type Text = NonNullable<Part>

type Read = Text | ((read: ts.Node) => Part)

type Reading = readonly [local: string, read: Read]

type Model = Pick<ReturnType<typeof bindingFor<"vue">>, "attributes">

const HTML_ATTRIBUTES = typed("vue", "HTMLAttributes")

const REST_ATTRS = uses(
  "const attrs = useRestAttrs()",
  named("../vue", "useRestAttrs"),
)

const WAYS = {
  component: "on a root that is a component",
  defined: "on a root with an attribute of its own before them",
  filtered: "without a dashed prop the component reads",
  inherited: "through Vue's fallthrough",
  inner: "on an element that isn't the root",
  paired: "on a root written once bound and once not",
}

type Way = keyof typeof WAYS

const isMember = (read: ts.Node) =>
  (ts.isPropertyAccessExpression(read.parent) ||
    ts.isElementAccessExpression(read.parent)) &&
  read.parent.expression === read &&
  !read.parent.questionDotToken

const isEntriesArgument = (read: ts.Node) =>
  ts.isCallExpression(read.parent) &&
  read.parent.arguments.length === 1 &&
  read.parent.arguments[0] === read &&
  ts.isPropertyAccessExpression(read.parent.expression) &&
  ts.isIdentifier(read.parent.expression.expression) &&
  read.parent.expression.expression.text === "Object" &&
  read.parent.expression.name.text === "entries"

export const declaredProp = (name: string) =>
  name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())

const dashedProps = ({ props }: Component, used: ReadonlySet<string>) =>
  props.filter(({ local, prop }) => prop.includes("-") && used.has(local))

const wayOf = (
  component: Component,
  dashed: boolean,
  paired: AnalysedElement | undefined,
) => {
  const { rest, restOnRoot, rootElements } = component
  const elements =
    restOnRoot && !dashed && !paired
      ? rootElements.filter((node) => !node.component)
      : []
  const filters = elements.some((node) =>
    node.attributes.some(
      (item) =>
        item.kind === "spread" &&
        filtersRest(node, item, component, declaredProp),
    ),
  )
  const fits: Record<Way, boolean> = {
    component:
      restOnRoot && !dashed && rootElements.some((node) => node.component),
    defined: filters,
    filtered: restOnRoot && dashed,
    inherited: elements.length > 0 && !filters,
    inner: !restOnRoot || !rootElements.every((node) => spreads(node, rest)),
    paired: paired !== undefined,
  }
  const ways = (Object.keys(WAYS) as Way[]).filter((way) => fits[way])
  if (ways.length === 1) return ways[0]
  throw unsupported(
    "BC505",
    at(component.file, rootElements.at(0)?.position),
    `\`${rest}\` in ${ways.length || "no"} ways at once: ${ways.map((way) => WAYS[way]).join(", and ")}`,
    "pass it on in one way",
  )
}

const refuseMergedStyle = (component: Component) => {
  const merges = (item: AnalysedAttribute) =>
    "shape" in item && item.shape.calls.has("mergeStyle")
  if (!allValues(component).some(({ shape }) => shape.calls.has("mergeStyle")))
    return
  throw unsupported(
    "BC502",
    at(
      component.file,
      elementsIn(component.tree).find((node) => node.attributes.some(merges))
        ?.position,
    ),
    `mergeStyle with ${component.rest} on an inner element`,
  )
}

export const fallthroughOf = (component: Component, model: Model) => {
  const { chosenRest, multiRoot, props, rest, rootElements } = component
  const values = allValues(component)
  const dashed = dashedProps(
    component,
    new Set([
      ...values.flatMap(({ reads }) => [...reads.names.keys()]),
      ...component.variableTags,
    ]),
  )
  const paired = rootElements.find(
    (node) =>
      !node.component &&
      !node.custom &&
      !node.variable &&
      model.attributes(node, { rewrite: (source) => source }).bound !==
        undefined,
  )
  const way = wayOf(component, dashed.length > 0, paired)
  if (way === "inner") refuseMergedStyle(component)
  const inherits = way === "inherited"
  const restRead =
    dashed.length > 0 ||
    values.some(({ code, reads }) => code !== rest && reads.rest)
  const classProp = props.find(({ prop }) => prop === "class")
  const classInScript =
    classProp &&
    scriptValues(component).some(({ reads }) =>
      reads.names.has(classProp.local),
    )
  if (classInScript && !inherits) {
    throw unsupported(
      "BC504",
      declarationAt(component, classProp.local),
      `\`${classProp.local}\` in the frontmatter of a component that passes its attributes to an inner element`,
      "read it in the template",
    )
  }
  const typedRead = (text: string, isTyped = true): Text =>
    isTyped && inherits ? uses(text, HTML_ATTRIBUTES) : text
  const template: Reading[] = [
    ...props.flatMap(({ local, prop }): Reading[] =>
      prop === "class" || prop === "style"
        ? [[local, `$attrs.${prop}`]]
        : prop.includes("-")
          ? [[local, `attrs['${prop}']`]]
          : [],
    ),
    ...(rest && restRead
      ? [[rest, (read: ts.Node) => typedRead("attrs", isMember(read))] as const]
      : []),
  ]
  const script: Reading[] = [
    ...(rest && restRead
      ? [
          [
            rest,
            inherits
              ? (read: ts.Node) => typedRead("attrs", !isEntriesArgument(read))
              : "attrs.value",
          ] as const,
        ]
      : []),
    ...(classInScript
      ? [[classProp.local, typedRead("attrs.class")] as const]
      : []),
    ...dashed.map(
      ({ local, prop }) => [local, `attrs.value['${prop}']`] as const,
    ),
  ]
  const isRoot = (node: AnalysedElement) => rootElements.includes(node)

  return {
    callerClass: (node: AnalysedElement): VueEntry[] =>
      !inherits &&
      (isRoot(node) || (multiRoot && spreads(node, rest))) &&
      !node.attributes.some(({ kind }) => kind === "class")
        ? [
            {
              empty: true,
              kind: "bind",
              name: ":class",
              value: "$attrs.class",
            },
          ]
        : [],
    checkBound: (
      node: AnalysedElement,
      item: { name: string; reads: Reads },
    ) => {
      if (!inherits || !isRoot(node) || !item.reads.rest) return
      throw unsupported(
        "BC503",
        at(component.file, node.position),
        `the attribute \`${item.name}\` on the root element, which reads \`${rest}\``,
        "Vue merges the attributes that fall through after it, so the caller's value wins: destructure the prop in the Astro file",
      )
    },
    classList: (
      node: AnalysedElement,
      { code, reads }: { code: string; reads: Reads },
    ) => {
      if (!classProp || !inherits || !isRoot(node)) return code
      const { code: kept, dropped } = withoutClassEntry(code, classProp.local)
      if (dropped || !reads.names.has(classProp.local)) return kept
      throw unsupported(
        "BC504",
        at(component.file, node.position),
        `a class list on the root that reads \`${classProp.local}\` without ending in it`,
        `end the list in \`${classProp.local}\``,
      )
    },
    inherits,
    lines: (imports: readonly Import[]) => {
      const line = {
        component: REST_ATTRS,
        defined: REST_ATTRS,
        filtered: REST_ATTRS,
        inherited:
          !restRead && !classInScript
            ? undefined
            : imports.includes(HTML_ATTRIBUTES)
              ? uses(
                  "const attrs = useAttrs() as HTMLAttributes",
                  named("vue", "useAttrs"),
                  HTML_ATTRIBUTES,
                )
              : uses("const attrs = useAttrs()", named("vue", "useAttrs")),
        inner:
          multiRoot || chosenRest
            ? REST_ATTRS
            : uses(
                "const attrs = useInputAttrs()",
                named("../vue", "useInputAttrs"),
              ),
        paired: uses(
          `const attrs = useRestAttrs<IntrinsicElementAttributes[${JSON.stringify(paired?.tag)}]>()`,
          named("../vue", "useRestAttrs"),
          typed("vue", "IntrinsicElementAttributes"),
        ),
      }[way]
      return line ? [declaration("attrs", line)] : []
    },
    merges: way === "defined" || way === "inner",
    rest:
      way === "filtered"
        ? declaration(
            "restAttrs",
            uses(
              `const restAttrs = computed(() => {\n  const { ${dashed.map(({ local, prop }) => `${JSON.stringify(prop)}: _${local}, `).join("")}...rest } = attrs.value\n  return rest\n})`,
              named("vue", "computed"),
            ),
          )
        : undefined,
    script,
    spread: inherits ? undefined : way === "filtered" ? "restAttrs" : "attrs",
    template,
    way,
  }
}
