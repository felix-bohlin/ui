import ts from "typescript"
import { slotProp } from "../src/component-api/frameworks.ts"
import { reactAttributeName } from "./example-react-props.ts"
import {
  componentImport,
  contextLines,
  contextModule,
  devOnly,
  eventRoots,
  hydratingRoots,
  objectCode,
  propsImport,
  propsOnRoot,
  rewriteFragment,
  rewriteStatementFragment,
  scriptImports,
  slotOrder,
  styleImports,
  styleOption,
  chosenSpreadCode,
  type RewriteOptions,
  wholeRest,
} from "./component-emit.ts"
import {
  code,
  asFragment,
  declaration,
  declaredIn,
  type Fragment,
  importsOf,
  named,
  typed,
  uses,
} from "./component-fragment.ts"
import { componentFunction, componentPrinter } from "./component-jsx.ts"
import type { Component } from "./component-meaning.ts"
import { bindingFor, isCheckedAttribute } from "./component-models.ts"
import type {
  AnalysedAttribute,
  AnalysedEach,
  AnalysedElement,
} from "./component-tree.ts"
import { eventProp } from "./component-types.ts"
import {
  at,
  byName,
  classText,
  declarationAt,
  filtersSpread,
  isIdentifierName,
  sourceFileOf,
  unsupported,
} from "./component-shared.ts"
import { JSX_DIALECTS, jsxAttributeCode, jsxName } from "./print-jsx.ts"

type SpreadAttribute = Extract<AnalysedAttribute, { kind: "spread" }>

const REACT = JSX_DIALECTS.react

const DEFINED = named("../attrs", "defined")

const FILLED = named("../attrs", "filled")

const dependenciesOf = (text: string, locals: ReadonlySet<string>) => {
  const found = new Set<string>()
  const visit = (node: ts.Node) => {
    if (
      ts.isIdentifier(node) &&
      locals.has(node.text) &&
      !(
        ts.isPropertyAccessExpression(node.parent) && node.parent.name === node
      ) &&
      !(ts.isPropertyAssignment(node.parent) && node.parent.name === node)
    ) {
      let chain: ts.Expression = node
      while (
        ts.isPropertyAccessExpression(chain.parent) &&
        chain.parent.expression === chain &&
        !(
          ts.isCallExpression(chain.parent.parent) &&
          chain.parent.parent.expression === chain.parent
        )
      ) {
        chain = chain.parent
      }
      found.add(chain.getText())
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFileOf(`(${text})`, "expression.tsx"))
  return [...found].toSorted(byName)
}

export const toReact = (component: Component) => {
  const {
    components,
    derived,
    imports,
    propsType,
    provide,
    reads,
    rest,
    scripts,
    slots,
    stringSlots,
    tree,
    trimmedSlots,
    uid,
    variableTags,
    warnings,
  } = component
  const model = bindingFor(component, "react")
  const contextTypes = provide
    ? `${provide.context.folder ? `../${provide.context.folder}` : "."}/types`
    : ""
  const props = component.props.filter(
    ({ local }) => !stringSlots.some((entry) => entry.local === local),
  )
  const tagProps = props.filter(({ local }) => variableTags.includes(local))
  const reactPropOf = (entry: { prop: string }) =>
    reactAttributeName(
      component.baseProps?.includes(entry.prop) ? undefined : component.element,
      entry.prop,
    )
  const taken = component.declared
  const events = component.events ?? []
  const listened = eventRoots(component)
  const hydrating = new Map(
    [...hydratingRoots(component, listened)].map(
      ([node, test]) =>
        [
          node,
          test
            ? `data-hydrating={${test} ? "" : undefined}`
            : 'data-hydrating=""',
        ] as const,
    ),
  )
  const handlers = events.map((event) => eventProp("react", event))
  const clash = ["ref", "rootRef", ...handlers].find(
    (name) => events.length > 0 && taken.has(name),
  )
  if (clash) {
    throw unsupported(
      "BC301",
      declarationAt(component, clash),
      `the name \`${clash}\`, which the React port also declares for its events`,
      "rename the prop or const in the Astro file",
    )
  }
  const renamed = new Map(
    props
      .filter(
        (entry) =>
          entry.prop !== "class" &&
          !tagProps.includes(entry) &&
          entry.local === entry.prop &&
          isIdentifierName(reactPropOf(entry)) &&
          !taken.has(reactPropOf(entry)),
      )
      .map((entry) => [entry.local, reactPropOf(entry)] as const),
  )
  const rename = new Map([
    ...model.rename.map(([local, read]) => [local, read] as const),
    ...props
      .filter(({ prop }) => prop === "class")
      .map(({ local }) => [local, "className"] as const),
    ...renamed,
    ...trimmedSlots.map(({ local, slot }) => [local, slotProp(slot)] as const),
  ])
  const options = {
    rename,
    ids: component.ids,
    slotHas: (name: string) => uses(`filled(${slotProp(name)})`, FILLED),
    style: styleOption(component, ["style"]),
    trimmed: new Map(trimmedSlots.map(({ local, slot }) => [local, slot])),
  }
  const entries = props.map((entry) => {
    if (entry.prop === "class") return { key: "className", text: "className" }
    if (tagProps.includes(entry)) {
      return {
        key: entry.prop,
        text: `${entry.prop}: ${entry.local}${entry.default ? ` = ${entry.default}` : ""}`,
      }
    }
    const reactProp = reactPropOf(entry)
    const local = renamed.get(entry.local) ?? entry.local
    if (reactProp === local) {
      return {
        key: local,
        text: entry.default ? `${local} = ${entry.default}` : local,
      }
    }
    return {
      key: entry.local,
      text: `${JSON.stringify(reactProp)}: ${entry.local}${entry.default ? ` = ${entry.default}` : ""}`,
    }
  })
  const slotEntries = slotOrder(slots).map((slot) => slotProp(slot))
  const { multiRoot } = component
  const rewrite = (source: string, _scope?: void, how?: RewriteOptions) =>
    rewriteFragment(source, how ? { ...options, ...how } : options)
  const script = model.script(rewrite)
  const extraEntries = [
    ...model.props.added,
    ...(events.length ? [...handlers, "ref"] : []),
  ]
    .filter(
      (key, index, keys) =>
        keys.indexOf(key) === index &&
        !entries.some((entry) => entry.key === key),
    )
    .map((key) => ({ key, text: key }))
  const destructured = [
    ...[...entries, ...extraEntries]
      .toSorted((a, b) => byName(a.key, b.key))
      .map(({ text }) => text),
    ...slotEntries,
    ...(rest ? [`...${rest}`] : []),
  ]
  const destructuredNames = [
    ...[...entries, ...extraEntries].map(({ key }) => key),
    ...slotEntries,
    ...(rest ? [rest] : []),
  ]
  const body = [
    ...reads.map(({ context, name }) =>
      declaration(
        name,
        uses(
          `const ${name} = use${context.name}Context()`,
          named(contextModule(context, "react"), `use${context.name}Context`),
        ),
      ),
    ),
    ...(uid
      ? [
          declaration(
            "uid",
            uses("const uid = useId()", named("react", "useId")),
          ),
        ]
      : []),
    ...script.before.map(asFragment),
    ...derived.map(({ code: source, name }) =>
      declaration(name, code`const ${name} = ${rewrite(source)}`),
    ),
    ...warnings.map(({ code: source }) =>
      devOnly(rewriteStatementFragment(source, options)),
    ),
    ...script.after.map(asFragment),
    ...(events.length
      ? [
          declaration(
            "rootRef",
            uses(
              `const rootRef = ${hydrating.size ? "useHydrated(" : ""}${events.reduce(
                (ref, event, index) =>
                  `useListener(${ref}, ${JSON.stringify(event)}, ${handlers[index]})`,
                "ref",
              )}${hydrating.size ? ")" : ""}`,
              ...(hydrating.size ? [named("../react", "useHydrated")] : []),
              named("../react", "useListener"),
            ),
          ),
        ]
      : []),
  ]
  const hoisted = new Map<string, { name: string; spread: Fragment }>()
  const filteredRest = (spread: Fragment) => {
    if (!provide) return uses(code`{...defined(${spread})}`, DEFINED)
    if (!hoisted.has(spread.code)) {
      const name = ["attrs", "restAttrs", "definedAttrs"]
        .map((base) => (hoisted.size ? `${base}${hoisted.size + 1}` : base))
        .find((base) => !taken.has(base))!
      hoisted.set(spread.code, { name, spread })
    }
    return code`{...${hoisted.get(spread.code)!.name}}`
  }
  const restType = (node: AnalysedElement, item: SpreadAttribute) => {
    if (node.variable) {
      return uses(
        "HTMLAttributes<HTMLElement>",
        typed("react", "HTMLAttributes"),
      )
    }
    if (item.cast && !node.component && !node.custom) {
      return uses(
        `ComponentProps<${JSON.stringify(item.cast)}>`,
        typed("react", "ComponentProps"),
      )
    }
    return "object"
  }
  const attribute = (node: AnalysedElement, item: AnalysedAttribute) => {
    if (item.kind === "class") {
      const text = classText(item.code)
      if (text) return code`className={${rewrite(text)}}`
      return uses(
        code`className={cx(${rewrite(item.code)})}`,
        named("../cx", "cx"),
      )
    }
    if (item.kind === "spread") {
      const filtered = filtersSpread(node, item, component)
      if (item.condition !== undefined) {
        const chosen = chosenSpreadCode(
          item,
          code`(${item.code} as ${restType(node, item)})`,
          rewrite(item.condition),
        )
        return filtered
          ? uses(code`{...defined(${chosen})}`, DEFINED)
          : code`{...(${chosen})}`
      }
      if (
        item.code === rest &&
        (node.variable || (item.cast && !node.component && !node.custom))
      ) {
        const cast = code`${item.code} as ${restType(node, item)}`
        return filtered ? filteredRest(cast) : code`{...(${cast})}`
      }
      const spread = rewrite(item.code)
      if (filtered && item.code === rest) return filteredRest(spread)
      return filtered
        ? uses(code`{...defined(${spread})}`, DEFINED)
        : code`{...${spread}}`
    }
    const table =
      node.component || node.variable || node.custom
        ? undefined
        : REACT.propsOf(node.tag, false)
    return jsxAttributeCode(
      REACT,
      {
        item,
        name: jsxName(REACT, table, item.name, "keep")!,
        table,
        value: item.kind === "expression" ? rewrite(item.code) : undefined,
        where: `<${node.tag}>`,
      },
      {
        policy: "keep",
        refuse: (what) =>
          unsupported("BC201", at(component.file, node.position), what),
      },
    )
  }
  const elementAttributes = (node: AnalysedElement) => {
    const modelAttributes = model.attributes(node, {
      attribute: (entry) => attribute(node, entry),
      rewrite,
    })
    const spreadAt = node.attributes.findIndex(
      (entry) => entry.kind === "spread" && entry.code === rest,
    )
    const listens = listened.includes(node)
    const restAt = listens ? spreadAt : -1
    const rootRef = [
      ...(hydrating.has(node) ? [hydrating.get(node)] : []),
      "ref={rootRef}",
    ]
    return [
      ...node.attributes.flatMap((entry, index) => [
        ...(index === spreadAt ? modelAttributes.rest : []),
        ...(index === restAt ? rootRef : []),
        ...(modelAttributes.checked && isCheckedAttribute(entry)
          ? modelAttributes.checked
          : [attribute(node, entry)]),
      ]),
      ...(spreadAt === -1 ? modelAttributes.rest : []),
      ...modelAttributes.end,
      ...(node.external
        ? [
            'dangerouslySetInnerHTML={{ __html: "" }}',
            "suppressHydrationWarning",
          ]
        : []),
      ...(listens && restAt === -1 ? rootRef : []),
    ]
  }
  const { render } = componentPrinter<void>(REACT, {
    attributes: elementAttributes,
    each: (node: AnalysedEach) => ({
      consts: node.consts.map(
        ({ code: source, name }) => code`const ${name} = ${rewrite(source)}`,
      ),
      list: node.list,
      parameters: `${node.item}${node.index ? `, ${node.index}` : ""}`,
    }),
    rewrite,
    slotCode: (name) => name,
    stringSlots,
  })
  const whole = wholeRest(component)
  const [rootNode] = tree
  const rendered = render(whole ? propsOnRoot(tree) : tree)
  const locals = new Set([...destructuredNames, ...declaredIn(body)])
  const contextName = ["context", "contextValue", "providedContext"].find(
    (name) => !locals.has(name),
  )!
  if (provide) {
    const contextCode = rewrite(
      objectCode(model.context.filter((entry) => entry.code !== undefined)),
    )
    if (
      locals.has("Context") ||
      imports.some((line) => /\bContext\b/.test(line))
    ) {
      throw unsupported(
        "BC301",
        declarationAt(component, "Context"),
        "the name `Context`, which the React port imports for the type of its provided value",
        "rename the prop, const or import in the Astro file",
      )
    }
    const dependencies = dependenciesOf(contextCode.code, locals)
    if (rest && dependencies.includes(rest)) {
      throw unsupported(
        "BC405",
        at(component.file, provide.position),
        `\`${rest}\` itself in the provided context value, an object that is new on every render, so the memo of the React port would never hold`,
        `read a member of it (\`${rest}.id\`) or destructure the attribute in the Astro file`,
      )
    }
    const unstable = derived.find(
      ({ name, newEachRender }) => newEachRender && dependencies.includes(name),
    )
    if (unstable) {
      throw unsupported(
        "BC405",
        at(component.file, provide.position),
        `the const \`${unstable.name}\` in the provided context value, a function, an object or an array that is new on every render, itself or through a condition or another const, so the memo of the React port would never hold`,
        "provide the primitive values it is built from in the Astro file",
      )
    }
    body.push(
      ...[...hoisted.values()].map(({ name, spread }) =>
        declaration(
          name,
          uses(code`const ${name} = defined(${spread})`, DEFINED),
        ),
      ),
      declaration(
        contextName,
        uses(
          code`const ${contextName} = useMemo<Context>(\n  () => (${contextCode}),\n  [${dependencies.join(", ")}],\n)`,
          named("react", "useMemo"),
          typed(contextTypes, "Context"),
        ),
      ),
    )
  }
  const returned = provide
    ? uses(
        code`<${provide.context.name}Context value={${contextName}}>${rootNode.type === "if" ? code`{${rendered}}` : rendered}</${provide.context.name}Context>`,
        named(
          contextModule(provide.context, "react"),
          `${provide.context.name}Context`,
        ),
      )
    : multiRoot
      ? code`<>${rendered}</>`
      : rendered
  const linkType = component.linked
    ? uses("", typed("react", "ComponentType"))
    : undefined
  const needed = importsOf([...body, returned, linkType])
  const importLines = [
    ...needed.line("react"),
    ...scriptImports(component),
    ...needed.line("../attrs"),
    ...needed.line("../cx"),
    ...needed.line("../react"),
    ...components
      .map((entry) => componentImport(entry, ".react"))
      .toSorted(byName),
    ...contextLines(component, "react", needed),
    ...needed.rest(["../dev", "../style", contextTypes]),
    ...needed.merged(styleImports(imports, [...body, returned]), [
      "../dev",
      "../style",
    ]),
    propsImport(propsType, "types.react"),
    ...needed.line(contextTypes),
  ]
  const client =
    reads.length > 0 ||
    provide ||
    scripts.length > 0 ||
    events.length > 0 ||
    model.props.added.length > 0
  return `${client ? '"use client"\n\n' : ""}${importLines.join("\n")}\n\n${componentFunction(
    component.name,
    `${whole ? "props" : destructured.length === 1 && rest ? rest : `{ ${destructured.join(", ")} }`}: Props${component.linked ? "<Link>" : ""}`,
    body.map((line) => line.code),
    returned.code,
    component.linked
      ? "<Link extends ComponentType<any> = ComponentType<any>>"
      : "",
  )}`
}
