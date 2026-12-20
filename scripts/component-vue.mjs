import ts from "typescript"
import { isVueElementTag } from "../src/utils/framework.js"
import {
  reactKinds,
  reactPropsOf,
  resolveReactProp,
} from "./example-react-props.mjs"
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
  rewriteStatementFragment,
  scriptImports,
  styleImports,
  styleOption,
} from "./component-emit.mjs"
import {
  arrowBody,
  asFragment,
  code,
  declaration,
  fragment,
  importsOf,
  join,
  named,
  needed,
  needsOf,
  reads,
  typed,
  uses,
} from "./component-fragment.ts"
import { bindingFor, isCheckedAttribute } from "./component-models.mjs"
import { emitsTypeOf } from "./component-types.mjs"
import { allValues, scriptValues, valuesIn } from "./component-analysis.mjs"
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
} from "./component-shared.mjs"
import { vueAttributeList } from "./component-vue-attributes.mjs"
import {
  templatePrinter,
  vueAttribute,
  vueBinding,
  vueName,
  vueSlot,
} from "./print-template.ts"

const declaredProp = (name) =>
  name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())

const COMPUTED = named("vue", "computed")
const TO_REF = named("vue", "toRef")

const DEFINED = named("../attrs", "defined")

const HTML_ATTRIBUTES = typed("vue", "HTMLAttributes")

const isMember = (read) =>
  (ts.isPropertyAccessExpression(read.parent) ||
    ts.isElementAccessExpression(read.parent)) &&
  read.parent.expression === read &&
  !read.parent.questionDotToken

const isEntriesArgument = (read) =>
  ts.isCallExpression(read.parent) &&
  read.parent.arguments.length === 1 &&
  read.parent.arguments[0] === read &&
  ts.isPropertyAccessExpression(read.parent.expression) &&
  ts.isIdentifier(read.parent.expression.expression) &&
  read.parent.expression.expression.text === "Object" &&
  read.parent.expression.name.text === "entries"

export const toVue = (component) => {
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
          node.attributes.some((item) => item.shape?.calls.has("mergeStyle")),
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
  if (providedReader) {
    throw unsupported(
      "BC403",
      at(component.file, provide.position),
      `the provided \`${providedReader.key}\`, which reads a slot`,
      "Vue doesn't track slots, so a provided value can't follow one: provide a prop instead",
    )
  }
  const reactiveDerived = new Set()
  for (const { name, reads: valueReads } of derived) {
    if (
      valueReads.contexts.length > 0 ||
      valueReads.props.length > 0 ||
      valueReads.rest ||
      valueReads.slots.length > 0 ||
      valueReads.derived.some((read) => reactiveDerived.has(read))
    ) {
      reactiveDerived.add(name)
    }
  }
  const computedConsts = derived.filter(
    ({ fn, name }) => !fn && !getters.has(name) && reactiveDerived.has(name),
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
      model.attributes(node, {}).bound !== undefined,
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
  const attrsRead = (text, typedRead) =>
    untypedAttrs && typedRead ? uses(text, HTML_ATTRIBUTES) : text
  const rename = new Map([
    ...props.flatMap(({ local, prop }) =>
      prop === "class"
        ? [[local, "$attrs.class"]]
        : prop === "style"
          ? [[local, "$attrs.style"]]
          : prop.includes("-")
            ? [[local, attrsRead(`attrs['${prop}']`, true)]]
            : [],
    ),
    ...(restUsed ? [[rest, (read) => attrsRead("attrs", isMember(read))]] : []),
    ...trimmedSlots.map(({ local, slot }) => [local, `$slots${vueSlot(slot)}`]),
    ...[...getters].map((name) => [name, reads(`${name}()`, name)]),
    ...model.rename.map(([local, source, template = source]) => [
      local,
      template,
    ]),
  ])
  if (classInScript && !inheritsAttrs) {
    throw unsupported(
      "BC504",
      declarationAt(component, classProp.local),
      `\`${classProp.local}\` in the frontmatter of a component that passes its attributes to an inner element`,
      "read it in the template",
    )
  }
  const callerClass = (node, { code: source, reads: classReads }) => {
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
  const scriptRename = new Map([
    ...rename,
    ...(inheritsAttrs && restUsed
      ? [[rest, (read) => attrsRead("attrs", !isEntriesArgument(read))]]
      : []),
    ...(classInScript
      ? [[classProp.local, attrsRead("attrs.class", true)]]
      : []),
    ...(!inheritsAttrs && restUsed ? [[rest, "attrs.value"]] : []),
    ...(!inheritsAttrs
      ? attributeProps.map(({ local, prop }) => [
          local,
          `attrs.value['${prop}']`,
        ])
      : []),
    ...computedConsts.map(({ name }) => [name, reads(`${name}.value`, name)]),
    ...trimmedSlots.map(({ local, slot }) => [local, `slots${vueSlot(slot)}`]),
    ...model.rename,
  ])
  const declared = new Set(derived.map(({ name }) => name))
  const template = {
    declared,
    rename,
    ids: component.ids,
    slotHas: (name) => `$slots${vueSlot(name)}`,
    style: styleOption(component, []),
  }
  const script = {
    declared,
    rename: scriptRename,
    ids: component.ids,
    slotHas: (name) => `slots${vueSlot(name)}`,
    style: styleOption(component, []),
  }
  const nameIn = (scope, name) => {
    const value = scope.rename.get(name)
    return value === undefined
      ? scope.declared.has(name)
        ? reads(name, name)
        : name
      : value
  }
  const modelType = model.model?.type
  const generic = model.model
    ? model.model.multiple
      ? {
          parameter: `Multiple extends boolean = false, Model extends ${modelType}<Multiple> | undefined = ${modelType}<Multiple> | undefined`,
          props: "Props<Multiple, Model>",
        }
      : {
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
      const names = []
      const visit = (node) => {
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
  const castsToFalse = (prop) => {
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
  const rewrite = (source, scope) => rewriteFragment(source, scope)
  const filteredSpread = (node, item, spread) =>
    filtersRest(node, item, component, declaredProp)
      ? uses(code`defined(${spread})`, DEFINED)
      : spread
  const definedSpread = (item, spread) =>
    item.defined === true ? uses(code`defined(${spread})`, DEFINED) : spread
  const attribute = (node, item, scope, plain) => {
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
            ? [{ kind: "object", value: filteredSpread(node, item, object) }]
            : []),
          ...forwarded.map((key) => ({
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
  const print = templatePrinter("vue", {
    attributes: (node, scope, plain) => {
      const modelAttributes = model.attributes(node, {
        rewrite: (source) => rewrite(source, scope),
      })
      const ownChecked = modelAttributes.checked
        ? node.attributes.find(isCheckedAttribute)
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
      const last = ownAttributes.indexOf(spreads.at(-1))
      const merged = (item) => {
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
      const bound =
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
            rename: new Map([...scope.rename, ...modelAttributes.rename]),
          }
        : scope
      const own = ownChecked && {
        code: rewrite(ownChecked.code, scope),
        name: "checked",
      }
      const listedFor = (extra, checked, attributeScope = bindScope) =>
        vueAttributeList(
          [
            ...bound.flatMap((entry) =>
              entry.kind === "bound"
                ? [entry.entry]
                : attribute(node, entry, attributeScope, plain),
            ),
            ...extra.map((part) => ({ kind: "text", part })),
            ...(listened.includes(node)
              ? events.map((event) => ({
                  kind: "text",
                  part: vueBinding(`@${event}`, `emit('${event}', $event)`),
                }))
              : []),
            ...(hydrating.has(node)
              ? [
                  {
                    kind: "text",
                    part: hydrating.get(node)
                      ? vueBinding(
                          ":data-hydrating",
                          code`${rewrite(hydrating.get(node), scope)} ? '' : undefined`,
                        )
                      : 'data-hydrating=""',
                  },
                  {
                    kind: "text",
                    part: uses("v-hydrated", named("../vue", "vHydrated")),
                  },
                ]
              : []),
            ...((rootElements.includes(node) ||
              (multiRoot &&
                node.attributes.some(
                  (entry) => entry.kind === "spread" && entry.code === rest,
                ))) &&
            !inheritsAttrs &&
            !node.attributes.some((entry) => entry.kind === "class")
              ? [
                  {
                    empty: true,
                    kind: "bind",
                    name: ":class",
                    value: "$attrs.class",
                  },
                ]
              : []),
            ...(checked
              ? [
                  {
                    kind: "object",
                    leads: true,
                    value: uses(
                      code`defined({ ${checked.name === checked.code.code ? checked.name : code`${checked.name}: ${checked.code}`} })`,
                      DEFINED,
                    ),
                  },
                ]
              : []),
          ],
          at(component.file, node.position),
        )
      const pairs = [modelAttributes.bound ?? []].flat()
      if (!pairs.length) return listedFor(modelAttributes.end, own)
      return pairs.reduceRight(
        (alternate, pair) => ({
          alternate,
          consequent: listedFor([...pair.attributes, ...modelAttributes.end]),
          test: pair.condition,
        }),
        listedFor(modelAttributes.end, own, scope),
      )
    },
    loop: (node, scope) => {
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
                ...node.consts.map(({ code: source, name }) => [
                  name,
                  rewrite(source, scope),
                ]),
              ]),
            },
      }
    },
    plainTag: isVueElementTag,
    rewrite,
    tag: (node, scope) => nameIn(scope, node.tag),
  })
  const rowLists = []
  const rowsOf = (node, scope) => {
    const loopValues = [...node.consts, ...valuesIn(node.children)]
    const tags = elementsIn(node.children)
      .filter((element) => element.variable)
      .map((element) => element.tag)
    const readsOf = (name) =>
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
    const free = (bases) => {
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
    const readInConsts = (local) =>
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
    : undefined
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
  const declarations = derived.map(({ code: source, fn, name }) =>
    declaration(
      name,
      fn || !reactiveDerived.has(name)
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
              ? [...typeImports, modelType].toSorted(byName)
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
