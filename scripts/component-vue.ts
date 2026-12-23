import ts from "typescript"
import { isVueElementTag } from "../src/utils/framework.js"
import {
  reactKinds,
  reactPropsOf,
  resolveReactProp,
} from "./example-react-props.ts"
import {
  chosenSpreadCode,
  componentImport,
  contextLines,
  contextModule,
  contextModules,
  devOnly,
  eventRoots,
  hydratingRoots,
  indent,
  propsImport,
  rewriteFragment,
  type RewriteOptions,
  rewriteStatementFragment,
  scriptImports,
  styleImports,
  styleOption,
} from "./component-emit.ts"
import {
  arrowBody,
  asFragment,
  code,
  declaration,
  type Fragment,
  fragment,
  importsOf,
  join,
  named,
  needed,
  needsOf,
  type Part,
  reads,
  typed,
  uses,
} from "./component-fragment.ts"
import type { Component } from "./component-meaning.ts"
import { bindingFor, isCheckedAttribute } from "./component-models.ts"
import { emitsTypeOf } from "./component-types.ts"
import { allValues, scriptValues, valuesIn } from "./component-analysis.ts"
import {
  aliasedName,
  at,
  byName,
  classMayBeEmpty,
  declarationAt,
  elementsIn,
  filtersRest,
  itemBinding,
  onlyClass,
  propKey,
  staticClass,
  unsupported,
  withoutClassEntry,
} from "./component-shared.ts"
import type {
  AnalysedAttribute,
  AnalysedEach,
  AnalysedElement,
  Reads,
} from "./component-tree.ts"
import {
  vueAttributeList,
  type VueEntry,
  type VueMember,
} from "./component-vue-attributes.ts"
import type { Attribute } from "./markup-nodes.ts"
import {
  type Paired,
  templatePrinter,
  vueAttribute,
  vueBinding,
  vueName,
  vueSlot,
} from "./print-template.ts"

type Text = NonNullable<Part>

type Renamed = Text | ((read: ts.Node) => Part)

type Scope = Omit<RewriteOptions, "declared" | "rename"> & {
  declared: ReadonlySet<string>
  declares?: ReadonlySet<string>
  rename: ReadonlyMap<string, Renamed>
}

const textEntry = (part: Part): VueEntry => ({ kind: "text", part })

const declaredProp = (name: string) =>
  name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())

const COMPUTED = named("vue", "computed")
const TO_REF = named("vue", "toRef")

const DEFINED = named("../attrs", "defined")

const HTML_ATTRIBUTES = typed("vue", "HTMLAttributes")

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

export const toVue = (component: Component) => {
  const {
    components,
    derived,
    imports,
    props,
    propsType,
    provide,
    reads: contextReads,
    rest,
    restOnRoot,
    rootElements,
    slots,
    tree,
    trimmedSlots,
    uid,
    variableTags,
    warnings,
  } = component
  const model = bindingFor(component, "vue")
  const values = allValues(component)
  const used = new Set([
    ...values.flatMap(({ reads: valueReads }) => [...valueReads.names.keys()]),
    ...variableTags,
  ])
  const usedInScript = new Set(
    scriptValues(component).flatMap(({ reads: valueReads }) => [
      ...valueReads.names.keys(),
    ]),
  )
  const attrsOnInner = !restOnRoot
  const { chosenRest, multiRoot } = component
  const allAttrs = multiRoot || chosenRest
  const computedAttrs = attrsOnInner && !allAttrs
  const attributeProps = props.filter(
    ({ local, prop }) => prop.includes("-") && used.has(local),
  )
  const restUsed =
    values.some(
      ({ code: source, reads: valueReads }) =>
        source !== rest && valueReads.rest,
    ) || attributeProps.length > 0
  if (
    attrsOnInner &&
    values.some(({ shape }) => shape.calls.has("mergeStyle"))
  ) {
    throw unsupported(
      "BC502",
      at(
        component.file,
        elementsIn(component.tree).find((node) =>
          node.attributes.some(
            (item) => "shape" in item && item.shape.calls.has("mergeStyle"),
          ),
        )?.position,
      ),
      `mergeStyle with ${rest} on an inner element`,
    )
  }
  const classProp = props.find(({ prop }) => prop === "class")
  const classInScript = classProp && usedInScript.has(classProp.local)
  const getters = new Set(
    derived
      .filter(({ fn, readsSlot }) => !fn && readsSlot)
      .map(({ name }) => name),
  )
  const providedReader = provide?.value.find(({ readsSlot }) => readsSlot)
  if (provide && providedReader) {
    throw unsupported(
      "BC403",
      at(component.file, provide.position),
      `the provided \`${providedReader.key}\`, which reads a slot`,
      "Vue doesn't track slots, so a provided value can't follow one: provide a prop instead",
    )
  }
  const computedConsts = derived.filter(
    ({ fn, name, tracked }) => !fn && !getters.has(name) && tracked,
  )
  const derivedNames = new Set(computedConsts.map(({ name }) => name))
  const events = component.events ?? []
  const listened = eventRoots(component)
  const hydrating = hydratingRoots(component, listened)
  if (events.length > 0 && used.has("emit")) {
    throw unsupported(
      "BC301",
      declarationAt(component, "emit"),
      "the name `emit`, which the Vue port also declares for its events",
      "rename the prop or const in the Astro file",
    )
  }
  const pairedRoot = rootElements.find(
    (node) =>
      !node.component &&
      !node.custom &&
      !node.variable &&
      model.attributes(node, { rewrite: (source) => source }).bound !==
        undefined,
  )
  const explicitAttrs = pairedRoot !== undefined
  const filteredAttrs =
    restOnRoot && attributeProps.length > 0 && !explicitAttrs
  const definedRoot =
    restOnRoot &&
    !explicitAttrs &&
    !filteredAttrs &&
    rootElements.some((node) =>
      node.attributes.some(
        (item) =>
          item.kind === "spread" &&
          item.condition === undefined &&
          filtersRest(node, item, component, declaredProp),
      ),
    )
  const componentRoot =
    restOnRoot &&
    !explicitAttrs &&
    !filteredAttrs &&
    !definedRoot &&
    rootElements.some(
      (node) =>
        node.component &&
        node.attributes.some(
          (item) => item.kind === "spread" && item.code === rest,
        ),
    )
  const inheritsAttrs = !(
    attrsOnInner ||
    explicitAttrs ||
    filteredAttrs ||
    definedRoot ||
    componentRoot
  )
  const plainAttrs =
    inheritsAttrs &&
    (allAttrs || explicitAttrs || restUsed || definedRoot || classInScript)
  const untypedAttrs = plainAttrs && !explicitAttrs
  const attrsRead = (text: string, typedRead: boolean): Text =>
    untypedAttrs && typedRead ? uses(text, HTML_ATTRIBUTES) : text
  const rename = new Map<string, Renamed>([
    ...props.flatMap(({ local, prop }): [string, Text][] =>
      prop === "class"
        ? [[local, "$attrs.class"]]
        : prop === "style"
          ? [[local, "$attrs.style"]]
          : prop.includes("-")
            ? [[local, attrsRead(`attrs['${prop}']`, true)]]
            : [],
    ),
    ...(rest && restUsed
      ? [[rest, (read: ts.Node) => attrsRead("attrs", isMember(read))] as const]
      : []),
    ...trimmedSlots.map(
      ({ local, slot }) => [local, `$slots${vueSlot(slot)}`] as const,
    ),
    ...[...getters].map((name) => [name, reads(`${name}()`, name)] as const),
    ...model.rename.map(
      ([local, source, template = source]) => [local, template] as const,
    ),
  ])
  if (classInScript && !inheritsAttrs) {
    throw unsupported(
      "BC504",
      declarationAt(component, classProp.local),
      `\`${classProp.local}\` in the frontmatter of a component that passes its attributes to an inner element`,
      "read it in the template",
    )
  }
  const callerClass = (
    node: AnalysedElement,
    { code: source, reads: classReads }: { code: string; reads: Reads },
  ) => {
    if (!classProp || !inheritsAttrs || !rootElements.includes(node)) {
      return source
    }
    const { code: kept, dropped } = withoutClassEntry(source, classProp.local)
    if (!dropped && classReads.names.has(classProp.local)) {
      throw unsupported(
        "BC504",
        at(component.file, node.position),
        `a class list on the root that reads \`${classProp.local}\` without ending in it`,
        `end the list in \`${classProp.local}\``,
      )
    }
    return kept
  }
  const scriptRename = new Map<string, Renamed>([
    ...rename,
    ...(rest && inheritsAttrs && restUsed
      ? [
          [
            rest,
            (read: ts.Node) => attrsRead("attrs", !isEntriesArgument(read)),
          ] as const,
        ]
      : []),
    ...(classInScript
      ? [[classProp.local, attrsRead("attrs.class", true)] as const]
      : []),
    ...(rest && !inheritsAttrs && restUsed
      ? [[rest, "attrs.value"] as const]
      : []),
    ...(!inheritsAttrs
      ? attributeProps.map(
          ({ local, prop }) => [local, `attrs.value['${prop}']`] as const,
        )
      : []),
    ...computedConsts.map(
      ({ name }) => [name, reads(`${name}.value`, name)] as const,
    ),
    ...trimmedSlots.map(
      ({ local, slot }) => [local, `slots${vueSlot(slot)}`] as const,
    ),
    ...model.rename.map(([local, read]) => [local, read] as const),
  ])
  const declared = new Set(derived.map(({ name }) => name))
  const template: Scope = {
    declared,
    rename,
    ids: component.ids,
    slotHas: (name: string) => `$slots${vueSlot(name)}`,
    style: styleOption(component, []),
  }
  const script: Scope = {
    declared,
    rename: scriptRename,
    ids: component.ids,
    slotHas: (name: string) => `slots${vueSlot(name)}`,
    style: styleOption(component, []),
  }
  const nameIn = (scope: Scope, name: string) => {
    const value = scope.rename.get(name)
    return value === undefined || typeof value === "function"
      ? scope.declared.has(name)
        ? reads(name, name)
        : name
      : value
  }
  const modelType = model.model?.type
  const generic = model.model
    ? model.model.multiple
      ? {
          modelType: model.model.type,
          parameter: `Multiple extends boolean = false, Model extends ${modelType}<Multiple> | undefined = ${modelType}<Multiple> | undefined`,
          props: "Props<Multiple, Model>",
        }
      : {
          modelType: model.model.type,
          parameter: `Model extends ${modelType} | undefined`,
          props: "Props<Model>",
        }
    : undefined
  const forwarded = [
    ...new Set([
      ...(component.baseProps ?? []).filter(
        (key) => key !== component.model?.prop,
      ),
      ...model.props.added,
    ]),
  ]
    .filter(
      (key) =>
        key !== "class" &&
        key !== "style" &&
        !props.some((entry) => entry.prop === key),
    )
    .toSorted(byName)
  const checkedForUndefined = new Set(
    component.warnings.flatMap(({ code: source }) => {
      const names: string[] = []
      const visit = (node: ts.Node) => {
        if (
          ts.isBinaryExpression(node) &&
          [
            ts.SyntaxKind.EqualsEqualsEqualsToken,
            ts.SyntaxKind.ExclamationEqualsEqualsToken,
          ].includes(node.operatorToken.kind) &&
          ts.isIdentifier(node.left) &&
          ts.isIdentifier(node.right) &&
          node.right.text === "undefined"
        ) {
          names.push(node.left.text)
        }
        ts.forEachChild(node, visit)
      }
      visit(ts.createSourceFile("warning.ts", source, ts.ScriptTarget.Latest))
      return names
    }),
  )
  const castsToFalse = (prop: string) => {
    if (!component.element || component.baseProps?.includes(prop)) return false
    const attributes = reactPropsOf(component.element, false) ?? new Map()
    return reactKinds(
      attributes,
      resolveReactProp(attributes, prop) ?? prop,
    ).has("boolean")
  }
  const declaredProps = [
    ...forwarded.map((key) => ({ prop: key, text: key })),
    ...props
      .filter(
        ({ local, prop }) =>
          prop !== "class" &&
          prop !== "style" &&
          !prop.includes("-") &&
          !model.props.dropped.includes(prop) &&
          (used.has(local) ||
            prop === component.model?.prop ||
            model.props.added.includes(prop)),
      )
      .map(({ default: fallback, local, prop }) => ({
        prop,
        text: `${local === prop ? prop : `${propKey(prop)}: ${local}`}${
          fallback
            ? ` = ${fallback}`
            : model.props.unset.includes(prop) ||
                checkedForUndefined.has(local) ||
                castsToFalse(prop)
              ? " = undefined"
              : ""
        }`,
      })),
  ]
    .toSorted((a, b) => byName(a.prop, b.prop))
    .map(({ text }) => text)
  const slotsInScript = scriptValues(component).some(
    ({ reads: valueReads }) => valueReads.slots.length > 0,
  )
  const rewrite = (source: string, scope: Scope) =>
    rewriteFragment(source, scope)
  const filteredSpread = (
    node: AnalysedElement,
    item: AnalysedAttribute,
    spread: Text,
  ) =>
    filtersRest(node, item, component, declaredProp)
      ? uses(code`defined(${spread})`, DEFINED)
      : spread
  const definedSpread = (item: { defined?: boolean }, spread: Text) =>
    item.defined === true ? uses(code`defined(${spread})`, DEFINED) : spread
  const attribute = (
    node: AnalysedElement,
    item: AnalysedAttribute,
    scope: Scope,
    plain: (item: Attribute) => Part,
  ): VueEntry[] => {
    if (item.kind === "class") {
      const source = callerClass(node, item)
      if (source === undefined) return []
      const text = source === item.code ? undefined : staticClass(source)
      return [
        text === undefined
          ? {
              empty: classMayBeEmpty(onlyClass(source) ?? source),
              kind: "bind",
              name: ":class",
              value: rewrite(onlyClass(source) ?? source, scope),
            }
          : {
              kind: "text",
              part: vueAttribute({
                kind: "static",
                name: "class",
                value: text,
              }),
            },
      ]
    }
    if (item.kind === "spread") {
      if (item.code === rest && item.condition !== undefined) {
        return [
          {
            kind: "object",
            value: filteredSpread(
              node,
              item,
              chosenSpreadCode(item, "attrs", rewrite(item.condition, scope)),
            ),
          },
        ]
      }
      if (item.code === rest) {
        const object =
          rootElements.includes(node) && !explicitAttrs
            ? filteredAttrs
              ? "restAttrs"
              : definedRoot
                ? "attrs"
                : componentRoot && node.component
                  ? "attrs"
                  : undefined
            : "attrs"
        if (object && !node.component && forwarded.length > 0) {
          return [
            {
              kind: "object",
              value: uses(
                code`defined({ ...${object}, ${forwarded.join(", ")} })`,
                DEFINED,
              ),
            },
          ]
        }
        return [
          ...(object
            ? ([
                { kind: "object", value: filteredSpread(node, item, object) },
              ] satisfies VueEntry[])
            : []),
          ...forwarded.map((key): VueEntry => ({
            kind: "bind",
            name: `:${key}`,
            value: key,
          })),
        ]
      }
      return [
        {
          kind: "object",
          value: definedSpread(item, rewrite(item.code, scope)),
        },
      ]
    }
    if (item.kind === "static" || item.kind === "boolean") {
      return [{ kind: "text", part: plain(item) }]
    }
    if (rootElements.includes(node) && inheritsAttrs && item.reads.rest) {
      throw unsupported(
        "BC503",
        at(component.file, node.position),
        `the attribute \`${item.name}\` on the root element, which reads \`${rest}\``,
        "Vue merges the attributes that fall through after it, so the caller's value wins: destructure the prop in the Astro file",
      )
    }
    return [
      {
        kind: "bind",
        name: `:${vueName(item.name, !!node.component)}`,
        value: rewrite(item.code, scope),
      },
    ]
  }
  const print = templatePrinter<Scope>("vue", {
    attributes: (node: AnalysedElement, scope, plain) => {
      const hydratingTest = hydrating.get(node)
      const modelAttributes = model.attributes(node, {
        rewrite: (source: string) => rewrite(source, scope),
      })
      const ownChecked = modelAttributes.checked
        ? node.attributes.find((item) => isCheckedAttribute(item))
        : undefined
      const ownAttributes = node.attributes.filter(
        (item) => item !== ownChecked,
      )
      const spreads = ownAttributes.filter(
        (item) =>
          item.kind === "spread" &&
          !(
            item.code === rest &&
            item.condition === undefined &&
            rootElements.includes(node) &&
            !definedRoot
          ),
      )
      const first = ownAttributes.indexOf(spreads[0])
      const last = ownAttributes.indexOf(spreads.at(-1)!)
      const merged = (item: AnalysedAttribute): VueMember => {
        if (item.kind === "spread") {
          return {
            spread:
              item.code === rest
                ? filteredSpread(
                    node,
                    item,
                    item.condition === undefined
                      ? "attrs"
                      : chosenSpreadCode(
                          item,
                          "attrs",
                          rewrite(item.condition, scope),
                        ),
                  )
                : definedSpread(item, rewrite(item.code, scope)),
          }
        }
        if (item.kind === "static") {
          return {
            code: rewrite(JSON.stringify(item.value), scope),
            key: item.name,
          }
        }
        if (item.kind === "boolean") return { code: "true", key: item.name }
        if (item.kind === "expression") {
          return { code: rewrite(item.code, scope), key: item.name }
        }
        throw unsupported(
          "BC501",
          at(component.file, node.position),
          `a class list between two spreads on <${node.tag}>`,
        )
      }
      const bound: (AnalysedAttribute | { entry: VueEntry; kind: "bound" })[] =
        spreads.length > 1
          ? [
              ...ownAttributes.slice(0, first),
              {
                entry: {
                  kind: "object",
                  members: ownAttributes.slice(first, last + 1).map(merged),
                },
                kind: "bound",
              },
              ...ownAttributes.slice(last + 1),
            ]
          : ownAttributes
      const bindScope = modelAttributes.rename.length
        ? {
            ...scope,
            rename: new Map([
              ...scope.rename,
              ...modelAttributes.rename.map(
                ([local, read]) => [local, read] as const,
              ),
            ]),
          }
        : scope
      const own = ownChecked && {
        code: rewrite(ownChecked.code, scope),
        name: "checked",
      }
      const listedFor = (
        extra: readonly Part[],
        checked?: { code: Fragment; name: string },
        attributeScope = bindScope,
      ) =>
        vueAttributeList(
          [
            ...bound.flatMap((entry) =>
              entry.kind === "bound"
                ? [entry.entry]
                : attribute(node, entry, attributeScope, plain),
            ),
            ...extra.map(textEntry),
            ...(listened.includes(node)
              ? events.map((event) =>
                  textEntry(
                    vueBinding(`@${event}`, `emit('${event}', $event)`),
                  ),
                )
              : []),
            ...(hydrating.has(node)
              ? [
                  textEntry(
                    hydratingTest
                      ? vueBinding(
                          ":data-hydrating",
                          code`${rewrite(hydratingTest, scope)} ? '' : undefined`,
                        )
                      : 'data-hydrating=""',
                  ),
                  textEntry(uses("v-hydrated", named("../vue", "vHydrated"))),
                ]
              : []),
            ...((rootElements.includes(node) ||
              (multiRoot &&
                node.attributes.some(
                  (entry) => entry.kind === "spread" && entry.code === rest,
                ))) &&
            !inheritsAttrs &&
            !node.attributes.some((entry) => entry.kind === "class")
              ? ([
                  {
                    empty: true,
                    kind: "bind",
                    name: ":class",
                    value: "$attrs.class",
                  },
                ] satisfies VueEntry[])
              : []),
            ...(checked
              ? ([
                  {
                    kind: "object",
                    leads: true,
                    value: uses(
                      code`defined({ ${checked.name === checked.code.code ? checked.name : code`${checked.name}: ${checked.code}`} })`,
                      DEFINED,
                    ),
                  },
                ] satisfies VueEntry[])
              : []),
          ],
          at(component.file, node.position),
        )
      const pairs = [modelAttributes.bound ?? []].flat()
      if (!pairs.length) return listedFor(modelAttributes.end, own)
      return pairs.reduceRight<Paired | readonly Part[]>(
        (alternate, pair) => ({
          alternate,
          consequent: listedFor([...pair.attributes, ...modelAttributes.end]),
          test: pair.condition,
        }),
        listedFor(modelAttributes.end, own, scope),
      )
    },
    loop: (node: AnalysedEach, scope) => {
      const rows = rowsOf(node, scope)
      const declares = new Set([...(scope.declares ?? []), ...node.declares])
      return {
        head: {
          index: node.index,
          item: rows?.item ?? node.item,
          key: node.key,
          list: rows ? rows.name : rewrite(node.list, scope),
        },
        scope: rows
          ? { ...scope, declares }
          : {
              ...scope,
              declares,
              rename: new Map([
                ...scope.rename,
                ...node.consts.map(
                  ({ code: source, name }) =>
                    [name, rewrite(source, scope)] as const,
                ),
              ]),
            },
      }
    },
    plainTag: isVueElementTag,
    rewrite,
    tag: (node, scope) => nameIn(scope, node.tag),
  })
  const rowLists: Fragment[] = []
  const rowsOf = (node: AnalysedEach, scope: Scope) => {
    const loopValues = [...node.consts, ...valuesIn(node.children)]
    const tags = elementsIn(node.children)
      .filter((element) => element.variable)
      .map((element) => element.tag)
    const readsOf = (name: string) =>
      loopValues.reduce(
        (total, value) => total + (value.reads.names.get(name) ?? 0),
        tags.filter((tag) => tag === name).length,
      )
    if (!node.consts.some(({ name }) => readsOf(name) > 1)) return undefined
    const inTemplate = [node, ...node.consts].some(
      (value) =>
        value.readsSlot ||
        value.reads.loop.some((name) => scope.declares?.has(name)),
    )
    if (inTemplate) return undefined
    const binding = itemBinding(node.item)
    if (!binding) {
      throw unsupported(
        "BC203",
        at(component.file, node.position),
        `the loop item \`${node.item}\`, whose consts the Vue port computes once per row`,
        "take the item as one name, or as an object pattern of plain names",
      )
    }
    const declares = new Set([
      ...(binding.name ? [binding.name] : []),
      ...binding.fields.map(({ local }) => local),
      ...(binding.rest ? [binding.rest] : []),
      ...node.consts.map(({ name }) => name),
      node.index,
    ])
    const free = (bases: readonly string[]) => {
      const found = bases.find((base) => !used.has(base) && !declares.has(base))
      if (!found) {
        throw unsupported(
          "BC301",
          at(component.file, node.position),
          `the names ${bases.join(", ")}`,
          "rename one: the Vue port declares it for the rows of a loop",
        )
      }
      return found
    }
    const name = free([
      "rows",
      ...(/^[A-Za-z_$][\w$]*$/.test(node.list.trim())
        ? [`${node.list.trim()}Rows`]
        : []),
      `rows${rowLists.length + 1}`,
    ])
    used.add(name)
    const key = free(["item", "entry", "row"])
    const readInConsts = (local: string) =>
      node.consts.some(({ reads: constReads }) => constReads.names.has(local))
    const fields = binding.fields.filter(({ local }) => readInConsts(local))
    const pattern = binding.name
      ? undefined
      : binding.rest && readInConsts(binding.rest)
        ? node.item
        : fields.length
          ? `{ ${fields.map(({ key: field, local }) => (field === local ? local : `${field}: ${local}`)).join(", ")} }`
          : undefined
    const parameter = binding.name ?? key
    const rowScope = {
      ...script,
      declared: new Set([...declared].filter((local) => !declares.has(local))),
      rename: new Map(
        [...script.rename].filter(([local]) => !declares.has(local)),
      ),
    }
    const usesIndex = node.consts.some(({ reads: constReads }) =>
      constReads.names.has(node.index),
    )
    const entries = [
      ...node.consts.map(({ name: local }) => local),
      binding.name && binding.name !== key ? `${key}: ${binding.name}` : key,
    ].toSorted(byName)
    rowLists.push(
      declaration(
        name,
        uses(
          code`const ${name} = computed(() =>\n  ${rewrite(node.list, script)}${node.optional ? "?." : "."}map((${parameter}${usesIndex ? `, ${node.index}` : ""}) => {\n${join(
            [
              ...(pattern ? [`const ${pattern} = ${parameter}`] : []),
              ...node.consts.map(
                ({ code: source, name: local }) =>
                  code`const ${local} = ${rewrite(source, rowScope)}`,
              ),
              `return { ${entries.join(", ")} }`,
            ].map((line) => code`    ${line}\n`),
          )}  }),\n)`,
          COMPUTED,
        ),
      ),
    )
    return {
      item: `{ ${[
        ...node.consts.map(({ name: local }) => local),
        `${key}: ${node.item}`,
      ]
        .toSorted(byName)
        .join(", ")} }`,
      name,
    }
  }
  const markup = print(tree, template)
  const slotsType =
    propsType !== "Props" &&
    (component.folderSlots || slots.some((slot) => slot !== "default"))
      ? `${component.name}Slots`
      : "Slots"
  const emitsType = emitsTypeOf(propsType)
  const provided = provide
    ? model.context.map(
        ({ code: source, key, text }) =>
          text ??
          (derivedNames.has(source)
            ? reads(source === key ? key : `${key}: ${source}`, source)
            : component.props.some(({ local }) => local === source)
              ? uses(
                  code`${key}: toRef(() => ${rewrite(source, script)})`,
                  TO_REF,
                )
              : uses(
                  code`${key}: computed(() => ${arrowBody(rewrite(source, script))})`,
                  COMPUTED,
                )),
      )
    : []
  const vueProps = generic?.props ?? "Props"
  const propsLine = generic
    ? declaredProps.length
      ? `const { ${[...declaredProps, "...props"].join(", ")} } = defineProps<${vueProps}>()`
      : `const props = defineProps<${vueProps}>()`
    : declaredProps.length
      ? `const { ${declaredProps.join(", ")} } = defineProps<${vueProps}>()`
      : undefined
  const emitted = [
    ...(events.length ? [emitsType] : []),
    ...(generic ? ["ModelEmits<Model>"] : []),
  ].join(" & ")
  const emitsLine = uses(
    emitted
      ? events.length
        ? `const emit = defineEmits<${emitted}>()`
        : `defineEmits<${emitted}>()`
      : "",
    ...(generic ? [typed("../vue", "ModelEmits")] : []),
  )
  const slotsLine = slotsInScript
    ? `const slots = defineSlots<${slotsType}>()`
    : `defineSlots<${slotsType}>()`
  const declarations: Fragment[] = derived.map(
    ({ code: source, fn, name, tracked }) =>
      declaration(
        name,
        fn || !tracked
          ? code`const ${name} = ${rewrite(source, script)}`
          : getters.has(name)
            ? code`const ${name} = () => ${arrowBody(rewrite(source, script))}`
            : derivedNames.has(aliasedName(component, source))
              ? code`const ${name} = ${fragment(aliasedName(component, source), needsOf([rewrite(source, script)]))}`
              : uses(
                  code`const ${name} = computed(() => ${arrowBody(rewrite(source, script))})`,
                  COMPUTED,
                ),
      ),
  )
  const modelScript = model.script((source) => rewrite(source, script))
  const statements = [
    ...(filteredAttrs
      ? [
          uses(
            `const restAttrs = computed(() => {\n  const { ${attributeProps.map(({ local, prop }) => `${JSON.stringify(prop)}: _${local}, `).join("")}...rest } = attrs.value\n  return rest\n})`,
            COMPUTED,
          ),
        ]
      : []),
    ...modelScript.before,
    ...contextReads.map(({ context, name }) =>
      uses(
        `const ${name} = inject(${context.name}Key, undefined)`,
        named("vue", "inject"),
        named(contextModule(context, "vue"), `${context.name}Key`),
      ),
    ),
    ...(uid ? [uses("const uid = useId()", named("vue", "useId"))] : []),
    ...declarations,
    ...rowLists,
    ...warnings.map(({ code: source }) =>
      devOnly(rewriteStatementFragment(source, script)),
    ),
    ...modelScript.after,
    ...(provide
      ? [
          uses(
            code`provide(${provide.context.name}Key, reactive({ ${join(provided, ", ")} }))`,
            named("vue", "provide"),
            named("vue", "reactive"),
            named(
              contextModule(provide.context, "vue"),
              `${provide.context.name}Key`,
            ),
          ),
        ]
      : []),
  ].map(asFragment)
  const kept = new Set(
    needed(
      [markup, ...statements.filter((line) => !declarations.includes(line))],
      declarations,
    ),
  )
  const keptStatements = statements.filter(
    (line) => !declarations.includes(line) || kept.has(line),
  )
  const attrsLine = computedAttrs
    ? uses("const attrs = useInputAttrs()", named("../vue", "useInputAttrs"))
    : explicitAttrs
      ? uses(
          `const attrs = useRestAttrs<IntrinsicElementAttributes[${JSON.stringify(pairedRoot.tag)}]>()`,
          named("../vue", "useRestAttrs"),
          typed("vue", "IntrinsicElementAttributes"),
        )
      : !inheritsAttrs
        ? uses("const attrs = useRestAttrs()", named("../vue", "useRestAttrs"))
        : plainAttrs
          ? importsOf([markup, ...keptStatements]).has(
              HTML_ATTRIBUTES.module,
              HTML_ATTRIBUTES.name,
            )
            ? uses(
                "const attrs = useAttrs() as HTMLAttributes",
                named("vue", "useAttrs"),
                HTML_ATTRIBUTES,
              )
            : uses("const attrs = useAttrs()", named("vue", "useAttrs"))
          : undefined
  const setupLines = [...(attrsLine ? [attrsLine] : []), ...keptStatements]
  const imported = importsOf([markup, emitsLine, ...setupLines])
  const typeImports = [
    ...(events.length ? [emitsType] : []),
    ...(slots.length ? [slotsType] : []),
  ]
  const importLines = [
    ...scriptImports(component),
    ...imported.line("vue"),
    ...imported.line("../vue"),
    ...imported.line("../whitespace.vue"),
    ...imported.rest([
      "../attrs",
      "../cx",
      "../dev",
      "../style",
      ...contextModules(component, "vue"),
    ]),
    ...components
      .map((entry) => componentImport(entry, ".vue"))
      .toSorted(byName),
    ...contextLines(component, "vue", imported),
    ...imported.merged(styleImports(imports, [markup, ...setupLines]), [
      "../attrs",
      "../dev",
      "../cx",
      "../style",
    ]),
    ...(propsLine
      ? [
          propsImport(
            generic ? `${propsType}WithModel` : propsType,
            "types.vue-props",
            generic
              ? [...typeImports, generic.modelType].toSorted(byName)
              : typeImports,
          ),
        ]
      : typeImports.length
        ? [`import type { ${typeImports.join(", ")} } from "./types.vue-props"`]
        : []),
  ]
  const setup = [
    importLines.join("\n"),
    [
      ...(propsLine ? [propsLine] : []),
      ...(slots.length ? [slotsLine] : []),
      ...(emitted ? [emitsLine.code] : []),
    ].join("\n"),
    ...(inheritsAttrs ? [] : ["defineOptions({\n  inheritAttrs: false,\n})"]),
    ...setupLines.map((line) => line.code),
  ].filter(Boolean)
  const templateBlock = `<template>\n${indent(markup.code, 2)}\n</template>\n`
  return setup.length
    ? `<script setup lang="ts"${generic ? ` generic="${generic.parameter}"` : ""}>\n${setup.join("\n\n")}\n</script>\n\n${templateBlock}`
    : templateBlock
}
