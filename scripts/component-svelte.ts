import { slotProp } from "../src/component-api/frameworks.ts"
import {
  chosenSpreadCode,
  componentImport,
  contextLines,
  contextModule,
  contextModules,
  eventRoots,
  hydratingRoots,
  propsImport,
  rewriteFragment,
  rewriteStatementFragment,
  scriptImports,
  slotOrder,
} from "./component-emit.ts"
import {
  asFragment,
  code,
  importsOf,
  localName,
  join,
  named,
  type Part,
  typed,
  uses,
  withoutImport,
} from "./component-fragment.ts"
import type { Component } from "./component-meaning.ts"
import { bindingFor, isCheckedAttribute } from "./component-models.ts"
import type { AnalysedAttribute, AnalysedElement } from "./component-tree.ts"
import { eventProp } from "./component-types.ts"
import {
  byName,
  declarationAt,
  filtersSpread,
  propKey,
  unsupported,
} from "./component-shared.ts"
import { classMayBeEmpty, onlyClass } from "./component-values.ts"
import type { Attribute } from "./markup-nodes.ts"
import { svelteRender, templatePrinter } from "./print-template.ts"

type Prop = { default?: string; local: string; prop: string }

const CONTENT = named("../content.svelte", "content")

const DEFINED = named("../attrs", "defined")

const DEV = named("../dev", "DEV")

const ELEMENTS = typed("svelte/elements", "SvelteHTMLElements")

const UNTRACK = named("svelte", "untrack")

const COMPONENT_TAG_CHECKS = ["disabledLink"]

export const toSvelte = (component: Component) => {
  const {
    components,
    derived,
    element,
    imports,
    propsType,
    provide,
    reads,
    rest,
    slots,
    stringSlots,
    tree,
    trimmedSlots,
    uid,
    warnings,
  } = component
  const model = bindingFor(component, "svelte")
  const options = {
    falseCalls: new Set(
      COMPONENT_TAG_CHECKS.flatMap(
        (name) => localName(imports, "../tag", name) ?? [],
      ),
    ),
    rename: new Map(
      trimmedSlots.map(({ local, slot }) => [local, slotProp(slot)] as const),
    ),
    ids: component.ids,
    slotHas: (name: string) => slotProp(name),
  }
  const props = component.props.filter(
    ({ local }) => !stringSlots.some((entry) => entry.local === local),
  )
  const reserved = derived.find(({ name }) => name.startsWith("$"))
  if (reserved) {
    throw unsupported(
      "BC302",
      declarationAt(component, reserved.name),
      `the const \`${reserved.name}\`, whose \`$\` prefix Svelte reserves`,
      "rename the const in the Astro file",
    )
  }
  const rewrite = (source: string) => rewriteFragment(source, options)
  const bindableProps = model.props.bound.map(({ prop }) => prop)
  const listened = eventRoots(component)
  const carried = listened.every((node) =>
    node.attributes.some(
      (item) => item.kind === "spread" && item.code === rest,
    ),
  )
  const handlers = carried
    ? []
    : component.events.map((event) => eventProp("svelte", event))
  const hydrating = hydratingRoots(component, listened)
  const plainProps = [...model.props.added, ...handlers]
  const added = [...bindableProps, ...plainProps]
    .filter((prop) => !props.some((entry) => entry.prop === prop))
    .map((prop): Prop => ({ local: prop, prop }))
  const clash = added.find(({ local }) => component.declared.has(local))
  if (clash) {
    throw unsupported(
      "BC301",
      declarationAt(component, clash.local),
      `the name \`${clash.local}\`, which the Svelte port also declares as a prop`,
      "rename the import or const in the Astro file",
    )
  }
  const entries = [...props, ...added]
    .toSorted((a, b) => byName(a.prop, b.prop))
    .map(({ default: fallback, local, prop }) =>
      bindableProps.includes(prop)
        ? `${prop} = $bindable(${fallback ?? ""})`
        : `${prop === local ? prop : `${propKey(prop)}: ${local}`}${fallback ? ` = ${fallback}` : ""}`,
    )
  const slotEntries = slotOrder(slots).map((slot) => slotProp(slot))
  const restIsProps =
    !!rest &&
    entries.length === 0 &&
    slotEntries.length === 0 &&
    !component.declared.has("props")
  if (restIsProps) options.rename.set(rest, "props")
  const restName = restIsProps ? "props" : rest
  const attribute = (
    node: AnalysedElement,
    item: AnalysedAttribute,
    plain: (item: Attribute) => Part,
  ) => {
    if (item.kind === "class") {
      const value = rewrite(onlyClass(item.code, { object: true }) ?? item.code)
      if (
        !classMayBeEmpty(item.code) ||
        !node.attributes.some((entry) => entry.kind === "spread")
      ) {
        return code`class={${value}}`
      }
      return uses(code`{...classAttrs(${value})}`, named("../cx", "classAttrs"))
    }
    if (item.kind === "spread") {
      const cast =
        item.code === rest &&
        !node.variable &&
        !node.component &&
        !node.custom &&
        ((element && node.tag !== element) || !!item.cast)
      const filtered = filtersSpread(node, item, component)
      const value = filtered
        ? uses(
            code`defined(${item.code === rest ? restName : rewrite(item.code)})`,
            DEFINED,
          )
        : restName
      const spread = cast
        ? uses(
            code`${value} as SvelteHTMLElements[${JSON.stringify(node.tag)}]`,
            ELEMENTS,
          )
        : filtered
          ? value
          : rewrite(item.code)
      if (item.condition !== undefined) {
        const plain = !node.variable && !node.component && !node.custom
        const chosen = chosenSpreadCode(
          item,
          plain
            ? uses(
                `(${restName} as SvelteHTMLElements[${JSON.stringify(node.tag)}])`,
                ELEMENTS,
              )
            : `(${restName} as object)`,
          rewrite(item.condition),
        )
        return filtered
          ? uses(code`{...defined(${chosen})}`, DEFINED)
          : code`{...(${chosen})}`
      }
      return code`{...${spread}}`
    }
    return plain(item)
  }
  const print = templatePrinter<void>("svelte", {
    attributes: (node: AnalysedElement, _, plain) => {
      const hydratingTest = hydrating.get(node)
      const modelAttributes = model.attributes(node, { rewrite })
      const spreadAt = node.attributes.findIndex(
        (item) => item.kind === "spread" && item.code === rest,
      )
      const restAt = listened.includes(node) ? spreadAt : -1
      const listeners = listened.includes(node)
        ? [
            ...handlers.map((handler) => `{${handler}}`),
            ...(hydrating.has(node)
              ? [
                  hydratingTest
                    ? code`data-hydrating={${rewrite(hydratingTest)} ? "" : undefined}`
                    : 'data-hydrating=""',
                  uses("{@attach hydrated}", named("../svelte", "hydrated")),
                ]
              : []),
          ]
        : []
      return [
        ...node.attributes.flatMap((item, index) => [
          ...(index === spreadAt ? modelAttributes.rest : []),
          ...(index === restAt ? listeners : []),
          ...(modelAttributes.checked && isCheckedAttribute(item)
            ? modelAttributes.checked
            : [attribute(node, item, plain)]),
        ]),
        ...(spreadAt === -1 ? modelAttributes.rest : []),
        ...(restAt === -1 ? listeners : []),
        ...modelAttributes.end,
      ]
    },
    claim: (node, __, { siblings }) => {
      if (node.type === "expression") {
        const string = stringSlots.find(
          ({ local }) => local === node.code.trim(),
        )
        if (!string) return undefined
        return siblings.some(
          (sibling) => sibling.type === "slot" && sibling.name === string.slot,
        )
          ? ""
          : uses(svelteRender("content", { argument: string.prop }), CONTENT)
      }
      if (node.type === "slot") {
        const name = slotProp(node.name)
        return stringSlots.some(({ slot }) => slot === node.name) ||
          component.stringTypedSlots.includes(name)
          ? uses(svelteRender("content", { argument: name }), CONTENT)
          : undefined
      }
      return undefined
    },
    rewrite,
  })
  const markup = print(tree)
  const lines = [
    ...entries.map((entry) => `    ${entry},`),
    ...(slotEntries.length
      ? ["", "    // Snippets", ...slotEntries.map((entry) => `    ${entry},`)]
      : []),
    ...(rest ? [`    ...${rest}`] : []),
  ]
  const modelScript = model.script(rewrite)
  const script = [
    ...reads.map(({ context, name }) =>
      uses(
        `const ${name} = get${context.name}Context()`,
        named(contextModule(context, "svelte"), `get${context.name}Context`),
      ),
    ),
    ...(uid ? ["const uid = $props.id()"] : []),
    ...modelScript.before,
    ...derived.map(({ code: source, fn, name, tracked }) =>
      fn || !tracked
        ? code`const ${name} = ${rewrite(source)}`
        : code`const ${name} = $derived(${rewrite(source)})`,
    ),
    ...warnings.map(({ block, code: source }) =>
      uses(
        block
          ? code`if (DEV) untrack(() => {\n${rewriteStatementFragment(source, options)}\n})`
          : code`if (DEV) untrack(() => ${rewrite(source)})`,
        DEV,
        UNTRACK,
      ),
    ),
    ...modelScript.after,
    ...(provide
      ? [
          uses(
            code`set${provide.context.name}Context({\n${join(
              model.context.map(
                ({ code: source, key, text }) =>
                  text ?? code`get ${key}() {\nreturn ${rewrite(source)}\n},`,
              ),
              "\n",
            )}\n})`,
            named(
              contextModule(provide.context, "svelte"),
              `set${provide.context.name}Context`,
            ),
          ),
        ]
      : []),
  ].map(asFragment)
  const needed = importsOf([...script, markup])
  const importLines = [
    ...scriptImports(component),
    ...needed.line("svelte"),
    ...needed.line("../content.svelte"),
    ...needed.rest([
      "../attrs",
      "../cx",
      "../dev",
      "svelte/elements",
      ...contextModules(component, "svelte"),
    ]),
    ...components
      .map((entry) => componentImport(entry, ".svelte"))
      .toSorted(byName),
    ...contextLines(component, "svelte", needed),
    ...needed.merged(withoutImport(imports, "../tag", COMPONENT_TAG_CHECKS), [
      "../attrs",
      "../dev",
      "../cx",
    ]),
    propsImport(propsType, "types.svelte"),
    ...needed.line("svelte/elements"),
  ]
  return `<script lang="ts">\n${importLines.map((line) => `  ${line}`).join("\n")}\n\n  ${restIsProps ? "let props: Props = $props()" : `let {\n${lines.join("\n")}\n  }: Props = $props()`}\n${script.length ? `\n${script.map((line) => `  ${line.code}`).join("\n")}\n` : ""}</script>\n\n${markup.code}\n`
}
