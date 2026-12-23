import ts from "typescript"
import type { ComponentApi } from "../src/component-api/types.ts"
import {
  FRAMEWORKS,
  HYDRATED_FRAMEWORK_IDS,
  type HydratedFrameworkId,
} from "../src/utils/framework.js"
import { devOnly, groupWarning, selectionImport } from "./component-emit.ts"
import {
  code,
  declaration,
  declaredIn,
  type Fragment,
  fragment,
  named,
  type Part,
  reads,
  uses,
} from "./component-fragment.ts"
import type { Frontmatter } from "./component-reader.ts"
import {
  at,
  byName,
  declarationAt,
  elementsIn,
  isArrayType,
  parenthesized,
  type Refusal,
  spreads,
  unionMembers,
  unsupported,
} from "./component-shared.ts"
import type {
  CodeFacts,
  Position,
  TreeAttribute,
  TreeElement,
  TreeNode,
} from "./component-tree.ts"

type Bindable = { prop: string; type: string }

type ModelBase = Bindable & {
  bindables: Bindable[]
  refusal?: undefined
  reported?: string
}

type ElementModel<Facts> = ModelBase & {
  element: TreeElement<Facts>
  kind: "checked" | "checkedItem" | "forward" | "open" | "radio"
}

type GroupModel = ModelBase & {
  kind: "group"
  local: string
  name: string
  read: string
}

type RadioGroupModel<Facts> = ModelBase & {
  kind: "radioGroup"
  local: string
  radios: Map<TreeElement<Facts>, string>
}

export type Model<Facts = unknown> =
  | ElementModel<Facts>
  | GroupModel
  | RadioGroupModel<Facts>
  | { kind?: undefined; prop?: undefined; refusal: Refusal }

export type Item<Facts = unknown> = {
  checked?: string
  checkedCode: string
  defaultGrouped: string
  group: string
  grouped: string
  input: TreeElement<Facts>
  parent: string
  value?: string
}

type Element = TreeElement<CodeFacts>

type ModelComponent = {
  file: string
  item?: Item<CodeFacts>
  model?: Model<CodeFacts>
  name: string
  provide?: { value: { code: string; key: string }[] }
  rootElements: readonly Element[]
}

type Modelled<Known> = ModelComponent & { model: Known }

type ItemComponent = ModelComponent & { item: Item<CodeFacts> }

type Rewrite = (code: string) => Part

type Writer = { rewrite: Rewrite }

type CheckedAttribute<Facts> = Extract<
  TreeAttribute<Facts>,
  { kind: "expression" }
> & { name: "checked" }

type ReactWriter = Writer & {
  attribute: (item: CheckedAttribute<CodeFacts>) => Part
}

type SolidWriter = Writer & { control: (read: Part, initial: Part) => Part }

type Bound = { attributes: Part[]; condition: string }

type Rename = [local: string, read: string, declared?: string]

type NodeParts = {
  bound?: Bound | Bound[]
  checked?: Part[]
  end: Part[]
  rename: Rename[]
  rest: Part[]
}

export type ContextEntry =
  | { code: string; key: string; text?: undefined }
  | { code?: undefined; key: string; text: Fragment | string }

type VueModel = { multiple: boolean; type: string; value?: string }

type PropParts = {
  added: string[]
  bound: Bindable[]
  dropped: string[]
  initial: [prop: string, name: string][]
  unset: string[]
}

type ScriptParts = { after: Part[]; before: Part[] }

type Parts<Port> = {
  attributes?: (node: Element, port: Port) => Partial<NodeParts>
  context?: ContextEntry[]
  model?: VueModel
  props?: Partial<PropParts>
  rename?: Rename[]
  script?: (rewrite: Rewrite) => Partial<ScriptParts>
}

type FrameworkParts = {
  react: Parts<ReactWriter>
  solid: Parts<SolidWriter>
  svelte: Parts<Writer>
  vue: Parts<Writer>
}

export type ModelApi = Partial<Pick<ComponentApi, "root">> &
  Pick<ComponentApi, "component" | "model" | "options" | "parts">

type ModelInput<Facts> = {
  api?: ModelApi
  apis?: ReadonlyMap<string, ComponentApi>
  file: string
  folder: string
  frontmatter: Frontmatter
  item?: Item<Facts>
  tree: readonly TreeNode<Facts>[]
}

type Placed<Facts> = { node: TreeElement<Facts>; parent?: TreeElement<Facts> }

export const isCheckedAttribute = <Facts>(
  entry: TreeAttribute<Facts>,
): entry is CheckedAttribute<Facts> =>
  entry.kind === "expression" && entry.name === "checked"

const arrayValue = (model: { type: string }) =>
  unionMembers(model.type).some(isArrayType)

const CALL_HANDLER = named("../solid", "callHandler")
const COMPUTED = named("vue", "computed")
const CONTROL = named("../solid", "control")
const DEV = named("../dev", "DEV")
const RELAY_CHECKED = named("../svelte", "relayChecked")
const RELAY_OPEN = named("../svelte", "relayOpen")
const SERVER_ONLY = named("../svelte", "serverOnly")
const SOLID_UNTRACK = named("solid-js", "untrack")
const SVELTE_UNTRACK = named("svelte", "untrack")
const USE_BOUND = named("../vue", "useBound")
const V_CHECKED = named("../vue", "vChecked")
const USE_MODEL = named("vue", "useModel")
const WATCH_EFFECT = named("vue", "watchEffect")

const modelRef = (name: string) =>
  declaration(
    name,
    uses(`const ${name} = useModel(props, "modelValue")`, USE_MODEL),
  )

const vueModelOf = (component: { file: string }, multiple = false) => ({
  multiple,
  type: `${component.file.split("/").at(-2)}Model`,
})

const report = (
  component: Modelled<GroupModel>,
  callback: string,
  multiple: string,
  selected: string,
) =>
  arrayValue(component.model)
    ? uses(
        `if (${multiple}) ${callback}?.(checkedValues(input, ${selected}))\n  else ${callback}?.(input.value)`,
        named(selectionImport(component), "checkedValues"),
      )
    : fragment(`${callback}?.(${component.model.read})`)

const BOUND = declaration("bound", uses("const bound = useBound()", USE_BOUND))

const NOTHING = {}

const checkedOf = (node: Element) =>
  node.attributes.find((item) => isCheckedAttribute(item))!

const solidControl = (model: ElementModel<CodeFacts>): Parts<SolidWriter> => ({
  attributes: (node) =>
    node === model.element
      ? {
          rest: [
            reads("{...checkedControl.server}", "checkedControl"),
            reads("ref={[props.ref, checkedControl.ref]}", "checkedControl"),
          ],
        }
      : {},
  props: { added: ["checked", "ref"] },
  script: () => ({
    before: [
      declaration(
        "checkedControl",
        uses("const checkedControl = control(() => props.checked)", CONTROL),
      ),
    ],
  }),
})

const vueControl = (
  component: Modelled<ElementModel<CodeFacts>>,
): Parts<Writer> => ({
  attributes: (node) =>
    node === component.model.element
      ? { bound: { attributes: ['v-model="model"'], condition: "bound" } }
      : {},
  model: {
    ...vueModelOf(component),
    value: arrayValue(component.model)
      ? "CheckboxValue<Model>"
      : "RadioValue<Model>",
  },
  props: { added: ["value"] },
  script: () => ({ before: [modelRef("model"), BOUND] }),
})

const svelteRelay = (
  model: ElementModel<CodeFacts>,
  {
    added,
    attributes,
    script,
  }: { added: string[]; attributes: Part[]; script: Part[] },
): Parts<Writer> => ({
  attributes: (node) => (node === model.element ? { end: attributes } : {}),
  props: { added, bound: model.bindables },
  script: () => ({ before: script }),
})

const checked = (
  component: Modelled<ElementModel<CodeFacts>>,
): FrameworkParts => {
  const { model } = component
  return {
    react: NOTHING,
    solid: solidControl(model),
    svelte: svelteRelay(model, {
      added: ["defaultChecked", "value"],
      attributes: [
        uses(
          "{@attach relayChecked(\n  relay,\n  () => checked,\n  () =>\n    group === undefined || value === undefined\n      ? undefined\n      : group.includes(value),\n)}",
          RELAY_CHECKED,
        ),
        "defaultChecked={defaultChecked ?? initialChecked}",
        "{value}",
      ],
      script: [
        declaration(
          "initialChecked",
          uses(
            "const initialChecked = untrack(() =>\n  group !== undefined && value !== undefined\n    ? group.includes(value)\n    : checked,\n)",
            SVELTE_UNTRACK,
          ),
        ),
        declaration(
          "relay",
          uses(
            "const relay = (input: HTMLInputElement) => {\n  checked = input.checked\n  if (value !== undefined) {\n    group = toggleInGroup(group ?? [], value, input.checked)\n  }\n}",
            named("../group", "toggleInGroup"),
          ),
        ),
      ],
    }),
    vue: vueControl(component),
  }
}

const radio = (
  component: Modelled<ElementModel<CodeFacts>>,
): FrameworkParts => {
  const { model } = component
  return {
    react: NOTHING,
    solid: solidControl(model),
    svelte: svelteRelay(model, {
      added: ["checked", "defaultChecked", "value"],
      attributes: [
        uses(
          "{@attach relayChecked(\n  relay,\n  () => checked ?? undefined,\n  () => (group === undefined ? undefined : group === (value ?? true)),\n)}",
          RELAY_CHECKED,
        ),
        "defaultChecked={defaultChecked ?? initialChecked}",
        "{value}",
      ],
      script: [
        declaration(
          "initialChecked",
          uses(
            "const initialChecked = untrack(() =>\n  group !== undefined ? group === (value ?? true) : checked,\n)",
            SVELTE_UNTRACK,
          ),
        ),
        declaration(
          "relay",
          "const relay = (input: HTMLInputElement) => {\n  if (input.checked) group = value ?? true\n  else if (group === (value ?? true)) group = undefined\n}",
        ),
      ],
    }),
    vue: vueControl(component),
  }
}

const open = ({
  model,
}: Modelled<ElementModel<CodeFacts>>): FrameworkParts => ({
  react: NOTHING,
  solid: NOTHING,
  svelte: svelteRelay(model, {
    added: [],
    attributes: [
      uses(
        "{@attach relayOpen(\n  (details) => (open = details.open),\n  () => open,\n)}",
        RELAY_OPEN,
      ),
      uses("{...serverOnly({ open: initialOpen })}", SERVER_ONLY),
    ],
    script: [
      declaration(
        "initialOpen",
        uses("const initialOpen = untrack(() => open)", SVELTE_UNTRACK),
      ),
    ],
  }),
  vue: NOTHING,
})

const forward = (
  component: Modelled<ElementModel<CodeFacts>>,
): FrameworkParts => {
  const { model } = component
  return {
    react: NOTHING,
    solid: NOTHING,
    svelte: {
      attributes: (node) =>
        node === model.element
          ? { end: model.bindables.map(({ prop }) => `bind:${prop}`) }
          : {},
      props: { bound: model.bindables },
    },
    vue: vueControl(component),
  }
}

const controlled = (model: { prop: string }): Partial<PropParts> => ({
  added: ["defaultValue", "onValueChange"],
  initial: [[model.prop, "defaultValue"]],
})

const group = (component: Modelled<GroupModel>): FrameworkParts => {
  const { model } = component
  const provided = component.provide?.value ?? []
  const generic = arrayValue(model)
  return {
    react: {
      context: [
        { code: "change", key: "change" },
        { code: "defaultValue", key: "defaultValue" },
        ...provided,
      ],
      props: controlled(model),
      script: () => ({
        before: [
          declaration(
            "change",
            uses(
              code`const change = useHandler((input: HTMLInputElement) => {\n  ${report(component, "onValueChange", "multiple", model.local)}\n})`,
              named("../react", "useHandler"),
            ),
          ),
        ],
      }),
    },
    solid: {
      context: [
        { code: "change", key: "change" },
        { code: "props.defaultValue", key: "defaultValue" },
        ...provided,
      ],
      props: controlled(model),
      script: () => ({
        before: [
          declaration(
            "change",
            code`const change = (input: HTMLInputElement) => {\n  ${report(component, "props.onValueChange", "props.multiple", `props.${model.prop}`)}\n}`,
          ),
        ],
      }),
    },
    svelte: {
      context: [
        {
          key: "change",
          text: uses(
            `change(input) {\nif (input.checked${generic ? ' || input.type === "checkbox"' : ""}) ${model.prop} = ${model.read}\nelse if (${model.prop} === input.value) ${model.prop} = undefined\n},`,
            ...(generic
              ? [named(selectionImport(component), "selectionOf")]
              : []),
          ),
        },
        ...provided,
      ],
      props: { bound: model.bindables },
    },
    vue: {
      attributes: (node) =>
        node === component.rootElements[0] ? { end: ['@change="change"'] } : {},
      context: [
        { key: "bound", text: "bound" },
        ...provided.map((entry) =>
          entry.key === model.prop
            ? { key: entry.key, text: `${entry.key}: model` }
            : entry,
        ),
      ],
      model: vueModelOf(component, generic),
      props: {
        added: generic ? ["multiple"] : [],
        dropped: [model.prop],
        initial: [[model.prop, "modelValue"]],
      },
      script: (rewrite) => ({
        after: [
          declaration(
            "change",
            code`const change = (event: Event) => {\n  const input = event.target\n  if (!bound.value || !(input instanceof HTMLInputElement) || input.name !== ${rewrite(model.name)}) return\n  model.value = ${
              generic
                ? uses(
                    "selectionOf(input, multiple, model.value)",
                    named(selectionImport(component), "selectionOf"),
                  )
                : "input.value"
            } as typeof model.value\n}`,
          ),
        ],
        before: [modelRef("model"), BOUND],
      }),
    },
  }
}

const radioGroup = (
  component: Modelled<RadioGroupModel<CodeFacts>>,
): FrameworkParts => {
  const { model } = component
  const radioOf = (node: Element, port: Writer) => {
    const value = model.radios.get(node)
    return value === undefined
      ? undefined
      : {
          checked: port.rewrite(checkedOf(node).code),
          value: port.rewrite(value),
        }
  }
  return {
    react: {
      attributes: (node, port) => {
        const radio = radioOf(node, port)
        return radio
          ? {
              checked: [
                code`checked={${model.local} !== undefined ? ${radio.checked} : undefined}`,
                code`defaultChecked={${model.local} !== undefined ? undefined : ${radio.checked}}`,
                code`onChange={() => onValueChange?.(${radio.value})}`,
              ],
            }
          : {}
      },
      props: controlled(model),
      rename: [[model.local, `${model.local} ?? defaultValue`]],
    },
    solid: {
      attributes: (node, port) => {
        const radio = radioOf(node, port)
        if (!radio) return {}
        const control = port.control(
          code`() => props.${model.prop} === undefined ? undefined : ${radio.checked}`,
          code`props.${model.prop} === undefined ? ${radio.checked} : undefined`,
        )
        return {
          checked: [
            code`{...${control}.server}`,
            code`onChange={() => props.onValueChange?.(${radio.value})}`,
            code`ref={${control}.ref}`,
          ],
        }
      },
      props: controlled(model),
      rename: [[model.local, `props.${model.prop} ?? props.defaultValue`]],
    },
    svelte: {
      attributes: (node, port) => {
        const radio = radioOf(node, port)
        return radio
          ? {
              checked: [],
              end: [
                uses(
                  code`defaultChecked={untrack(() => ${radio.checked})}`,
                  SVELTE_UNTRACK,
                ),
                uses(
                  code`{@attach relayChecked(\n  (input) => {\n    if (input.checked) ${model.local} = ${radio.value}\n    else if (${radio.checked}) ${model.local} = undefined\n  },\n  () => (${model.local} === undefined ? undefined : ${radio.checked}),\n)}`,
                  RELAY_CHECKED,
                ),
              ],
            }
          : {}
      },
      props: { bound: [{ prop: model.prop, type: model.type }] },
    },
    vue: {
      attributes: (node) =>
        model.radios.has(node)
          ? {
              bound: {
                attributes: ['v-model="modelValue"'],
                condition: "bound",
              },
              checked: [],
            }
          : {},
      model: vueModelOf(component),
      rename: [[model.local, "model.value", "model"]],
      script: () => ({
        before: [
          modelRef("modelValue"),
          BOUND,
          declaration(
            "model",
            uses(
              reads(
                `const model = computed(() => modelValue.value ?? ${model.local})`,
                "modelValue",
                model.local,
              ),
              COMPUTED,
            ),
          ),
        ],
      }),
    },
  }
}

const groupItem = (
  component: ItemComponent,
  model?: ElementModel<CodeFacts>,
): FrameworkParts => {
  const { item } = component
  const change = (call: Part) =>
    code`onChange={(event) => {\n  ${item.parent}?.change?.(event.currentTarget)\n  ${call}\n}}`
  return {
    react: {
      attributes: (node, port) => {
        if (node !== item.input) return {}
        const defaultGrouped = port.rewrite(item.defaultGrouped)
        return {
          checked: [
            port.attribute(checkedOf(node)),
            item.checked
              ? code`defaultChecked={${item.grouped} !== undefined ? undefined : ${item.checked} === undefined ? (${defaultGrouped} ?? defaultChecked) : defaultChecked}`
              : code`defaultChecked={${item.grouped} !== undefined ? undefined : (${defaultGrouped} ?? defaultChecked)}`,
          ],
          end: [change("onChange?.(event)")],
        }
      },
      props: { added: ["defaultChecked", "onChange"] },
      script: () => ({
        after: [
          devOnly(
            groupWarning(
              component,
              item,
              `${item.checked ?? "undefined"} ?? defaultChecked`,
            ),
          ),
        ],
      }),
    },
    solid: {
      attributes: (node, port) => {
        if (node !== item.input) return {}
        const control = port.control(
          code`() => ${port.rewrite(checkedOf(node).code)}`,
          code`${port.rewrite(item.defaultGrouped)} ?? props.defaultChecked`,
        )
        return {
          checked: [code`{...${control}.server}`],
          end: [
            code`ref={[props.ref, ${control}.ref]}`,
            change(uses("callHandler(props.onChange, event)", CALL_HANDLER)),
          ],
        }
      },
      props: { added: ["defaultChecked", "onChange", "ref"] },
      script: (rewrite) => ({
        after: [
          uses(
            code`if (DEV) untrack(() =>\n${groupWarning(
              component,
              item,
              code`${rewrite(item.checked ?? "undefined")} ?? props.defaultChecked`,
              rewrite(item.grouped),
            )}\n)`,
            DEV,
            SOLID_UNTRACK,
          ),
        ],
      }),
    },
    svelte: {
      attributes: (node) =>
        node === item.input
          ? {
              checked: [
                uses(
                  "{@attach relayChecked(change, isChecked)}",
                  RELAY_CHECKED,
                ),
                `defaultChecked={${item.grouped} === undefined ? (defaultChecked ?? initialChecked) : initialChecked}`,
              ],
            }
          : {},
      props: {
        added: ["defaultChecked"],
        bound: model ? model.bindables : [],
      },
      script: (rewrite) => ({
        after: [
          uses(
            code`if (DEV) untrack(() => ${groupWarning(component, item, `${item.checked ?? "undefined"} ?? defaultChecked`)})`,
            DEV,
            SVELTE_UNTRACK,
          ),
          declaration(
            "isChecked",
            code`const isChecked = () => ${rewrite(item.checkedCode)}`,
          ),
          declaration(
            "initialChecked",
            uses(
              "const initialChecked = untrack(() => isChecked() ?? !!defaultChecked)",
              SVELTE_UNTRACK,
            ),
          ),
          declaration(
            "change",
            `const change = (input: HTMLInputElement) => {\n${[
              ...(model
                ? [
                    `if (${item.grouped} === undefined) ${model.prop} = input.checked`,
                  ]
                : []),
              item.value
                ? `if (${item.value} !== undefined) ${item.parent}?.change?.(input)`
                : `${item.parent}?.change?.(input)`,
            ]
              .map((line) => `  ${line}\n`)
              .join("")}}`,
          ),
        ],
      }),
    },
    vue: {
      attributes: (node) =>
        node === item.input
          ? {
              bound: [
                {
                  attributes: [uses(`v-checked="${item.grouped}"`, V_CHECKED)],
                  condition: `${item.parent}?.bound`,
                },
                ...(model
                  ? [{ attributes: ['v-model="model"'], condition: "bound" }]
                  : []),
              ],
              checked: [],
              rename:
                model && item.checked
                  ? [[item.checked, `model ?? ${item.checked}`]]
                  : [],
            }
          : {},
      model: model ? vueModelOf(component) : undefined,
      props: { unset: item.checked ? ["checked"] : [] },
      script: () => ({
        after: [
          uses(
            code`if (DEV) watchEffect(() =>\n  ${groupWarning(
              component,
              item,
              model && item.checked
                ? `${item.checked} ?? model.value`
                : (item.checked ?? "undefined"),
              reads(`${item.grouped}.value`, item.grouped),
            )},\n)`,
            DEV,
            WATCH_EFFECT,
          ),
        ],
        before: model ? [modelRef("model"), BOUND] : [],
      }),
    },
  }
}

const none = (): FrameworkParts => ({
  react: NOTHING,
  solid: NOTHING,
  svelte: NOTHING,
  vue: NOTHING,
})

export const MODEL_KINDS = {
  checked,
  checkedItem: (component: ItemComponent & Modelled<ElementModel<CodeFacts>>) =>
    groupItem(component, component.model),
  forward,
  group,
  item: (component: ItemComponent) => groupItem(component),
  none,
  open,
  radio,
  radioGroup,
}

const shapeOf = <Port>(
  parts: Parts<Port>,
  context: ContextEntry[],
  refusal: Refusal | undefined,
) => {
  const script = (rewrite: Rewrite): ScriptParts => ({
    after: [],
    before: [],
    ...parts.script?.(rewrite),
  })
  const { after, before } = script((text) => text)
  return {
    attributes: (node: Element, port: Port): NodeParts => ({
      bound: undefined,
      checked: undefined,
      end: [],
      rename: [],
      rest: [],
      ...parts.attributes?.(node, port),
    }),
    context: parts.context ?? context,
    declares: [
      ...declaredIn([...before, ...after]),
      ...(parts.model ? ["props"] : []),
    ].toSorted(byName),
    model: parts.model,
    props: {
      added: [],
      bound: [],
      dropped: [],
      initial: [],
      unset: [],
      ...parts.props,
    } satisfies PropParts as PropParts,
    refusal,
    rename: parts.rename ?? [],
    script,
  }
}

const CONTROLS = new Set(["input", "select", "textarea"])

const radioGroupOf = <Facts>(
  tree: readonly TreeNode<Facts>[],
  frontmatter: Frontmatter,
  declared: { prop: string },
) => {
  const prop = frontmatter.props.find((entry) => entry.prop === declared.prop)
  const radios = elementsIn(tree).filter(
    (node) => node.tag === "input" && staticAttribute(node, "type") === "radio",
  )
  if (declared.prop !== "value" || !prop || radios.length === 0) {
    return undefined
  }
  const values = radios.map((radio) => {
    const value = radio.attributes.find((item) => item.name === "value")
    const checked = radio.attributes.find((item) => isCheckedAttribute(item))
    if (
      !checked ||
      (value?.kind !== "expression" && value?.kind !== "static")
    ) {
      return undefined
    }
    const test = parenthesized(checked.code, "checked.ts")
    if (
      !ts.isBinaryExpression(test) ||
      test.operatorToken.kind !== ts.SyntaxKind.EqualsEqualsEqualsToken
    ) {
      return undefined
    }
    const compared = test.right.getText()
    return value.kind === "static"
      ? compared === value.value || compared === JSON.stringify(value.value)
        ? JSON.stringify(value.value)
        : undefined
      : compared === value.code.trim()
        ? value.code.trim()
        : undefined
  })
  if (values.includes(undefined)) return undefined
  return {
    local: prop.local,
    radios: new Map(radios.map((radio, index) => [radio, values[index]!])),
  }
}

const staticAttribute = (node: TreeElement, name: string) =>
  node.attributes
    .filter((item) => item.kind === "static")
    .find((item) => item.name === name)?.value

const matchesCompound = (node: TreeElement, compound: string) => {
  const [, tag, classes, attributes] =
    /^([a-z-]*)((?:\.[\w-]+)*)((?:\[[\w-]+="[^"]*"\])*)$/.exec(compound) ?? []
  if (tag === undefined) return false
  if (tag && node.tag !== tag) return false
  const hasClasses = classes
    .split(".")
    .filter(Boolean)
    .every((name) => {
      const list = node.attributes.find((item) => item.kind === "class")
      return (
        (staticAttribute(node, "class") ?? "").split(/\s+/).includes(name) ||
        (list !== undefined && list.code.includes(`"${name}"`))
      )
    })
  const hasAttributes = [
    ...attributes.matchAll(/\[([\w-]+)="([^"]*)"\]/g),
  ].every(([, name, value]) => staticAttribute(node, name) === value)
  return hasClasses && hasAttributes
}

const elementsWithParents = <Facts>(
  nodes: readonly TreeNode<Facts>[],
  parent?: TreeElement<Facts>,
): Placed<Facts>[] =>
  nodes.flatMap((node) => {
    if (node.type === "element") {
      return [{ node, parent }, ...elementsWithParents(node.children, node)]
    }
    if (node.type === "if") {
      return [
        ...elementsWithParents(node.consequent, parent),
        ...elementsWithParents(node.alternate ?? [], parent),
      ]
    }
    if (node.type === "each") return elementsWithParents(node.children, parent)
    if (node.type === "slot") return elementsWithParents(node.fallback, parent)
    return []
  })

const matchesSelector = (
  entry: Placed<unknown>,
  compounds: readonly string[],
) => {
  const [last, ...ancestors] = compounds
  if (!matchesCompound(entry.node, last)) return false
  return ancestors.length === 0
    ? true
    : !!entry.parent && matchesCompound(entry.parent, ancestors[0])
}

const recognize = <Facts>({
  api,
  apis,
  file,
  folder,
  frontmatter,
  item,
  tree,
}: ModelInput<Facts>): Model<Facts> | undefined => {
  const declared = api?.model
  if (!declared) return undefined
  const describe = (what: string, position?: Position) => ({
    refusal: unsupported(
      "BC401",
      at(file, position),
      `the ${declared.prop} model of ${api.component}, ${what}`,
      "write the behavior by hand, or extend the model kinds in scripts/component-models.ts",
    ),
  })
  const bindables = declared.frameworks?.svelte ?? [
    { prop: declared.prop, type: declared.type },
  ]
  if (frontmatter.provide) {
    const shared = frontmatter.provide.value.some(
      ({ code, key }) => key === declared.prop && code === declared.prop,
    )
    if (!shared) return describe("which its context doesn't share")
    const prop = frontmatter.props.find((entry) => entry.prop === declared.prop)
    if (!prop || prop.local !== declared.prop) {
      return describe(
        "whose prop the destructuring doesn't keep by name",
        prop?.position,
      )
    }
    const multiple = unionMembers(declared.type).some(isArrayType)
    if (
      multiple &&
      !frontmatter.props.some(({ prop }) => prop === "multiple")
    ) {
      return describe("whose array value needs a multiple prop")
    }
    const groupName = frontmatter.provide.value.find(
      ({ key }) => key === "groupName",
    )
    if (!groupName) {
      return describe("whose context doesn't share groupName, its inputs' name")
    }
    return {
      bindables,
      kind: "group",
      local: prop.local,
      name: groupName.code,
      prop: declared.prop,
      read: multiple
        ? `selectionOf(input, multiple, ${prop.local})`
        : "input.value",
      type: declared.type,
    }
  }
  const part = api.parts.find((entry) => entry.model) ?? api.root
  if (!part) return describe("which no part in api.ts is marked as")
  const compounds = part.selector
    .split(">")
    .map((compound) => compound.trim())
    .toReversed()
  const matches = elementsWithParents(tree).filter((entry) =>
    matchesSelector(entry, compounds),
  )
  if (matches.length === 0) {
    const group = radioGroupOf(tree, frontmatter, declared)
    if (group) {
      return {
        bindables,
        kind: "radioGroup",
        local: group.local,
        prop: declared.prop,
        radios: group.radios,
        type: declared.type,
      }
    }
    const children = elementsIn(tree).filter(
      (node) =>
        node.component &&
        apis?.get(`${node.component.folder ?? folder}/${node.component.name}`)
          ?.model,
    )
    if (children.length !== 1) {
      return describe(`whose part ${part.selector} matches no element`)
    }
    const [element] = children
    if (!spreads(element, frontmatter.rest)) {
      return describe(
        `whose component doesn't spread ${frontmatter.rest}`,
        element.position,
      )
    }
    return {
      bindables,
      element,
      kind: "forward",
      prop: declared.prop,
      type: declared.type,
    }
  }
  if (matches.length !== 1) {
    return describe(
      `whose part ${part.selector} matches ${matches.length} elements`,
      matches[1].node.position,
    )
  }
  const element = matches[0].node
  if (element === item?.input && declared.prop === "checked") {
    return {
      bindables,
      element,
      kind: "checkedItem",
      prop: declared.prop,
      type: declared.type,
    }
  }
  const type = staticAttribute(element, "type")
  if (
    declared.prop === "value" &&
    CONTROLS.has(element.tag) &&
    type !== "checkbox" &&
    type !== "radio"
  ) {
    return {
      refusal: unsupported(
        "BC406",
        at(file, element.position),
        `the value model of ${api.component} on its own <${element.tag}>`,
        "a component no longer binds the value of its own control: the user writes the <input>, <select> or <textarea> in a Field. Remove the model from api.ts and the control from the component",
      ),
    }
  }
  const kind =
    declared.prop === "checked" &&
    element.tag === "input" &&
    type === "checkbox"
      ? "checked"
      : declared.prop === "value" && element.tag === "input" && type === "radio"
        ? "radio"
        : declared.prop === "open" && element.tag === "details"
          ? "open"
          : undefined
  if (!kind)
    return describe(
      "which isn't a checked or radio model of a control, or an open model of a details",
      element.position,
    )
  if (!spreads(element, frontmatter.rest)) {
    return describe(
      `whose element doesn't spread ${frontmatter.rest}`,
      element.position,
    )
  }
  const prop = frontmatter.props.find((entry) => entry.prop === declared.prop)
  if (prop) {
    return describe(
      `whose prop ${prop.local} is read by the component`,
      prop.position,
    )
  }
  return {
    bindables,
    element,
    kind,
    prop: declared.prop,
    type: declared.type,
  }
}

export const recognizeModel = <Facts>(
  input: ModelInput<Facts>,
): Model<Facts> | undefined => {
  const model = recognize(input)
  const reported = input.api?.model?.reported
  return model && !model.refusal && reported ? { ...model, reported } : model
}

const kindOf = ({ item, model }: Pick<ModelComponent, "item" | "model">) =>
  model ? model.kind : item ? "item" : "none"

export const bindingOf = (component: ModelComponent) => {
  const kind = kindOf(component)
  const partsOf =
    component.model?.refusal || !kind || !(kind in MODEL_KINDS)
      ? undefined
      : (MODEL_KINDS[kind] as (component: ModelComponent) => FrameworkParts)
  const parts = partsOf?.(component)
  const lacking = parts
    ? HYDRATED_FRAMEWORK_IDS.find((framework) => !parts[framework])
    : undefined
  const refusal =
    component.model?.refusal ??
    (!parts || lacking
      ? unsupported(
          "BC402",
          component.file,
          `the ${kind} model kind, which has no ${lacking ? `${lacking} entry` : "entry"}`,
          "give the kind an entry for every framework in MODEL_KINDS in scripts/component-models.ts, NOTHING where it adds nothing",
        )
      : undefined)
  const shape = <Port>(known: Parts<Port> | undefined) =>
    shapeOf<Port>(
      refusal || !known ? NOTHING : known,
      component.provide?.value ?? [],
      refusal,
    )
  return {
    kind,
    react: shape(parts?.react),
    solid: shape(parts?.solid),
    svelte: shape(parts?.svelte),
    vue: shape(parts?.vue),
  }
}

const labelOf = (framework: HydratedFrameworkId) =>
  FRAMEWORKS.find(({ id }) => id === framework)!.label

export const bindingFor = <Framework extends HydratedFrameworkId>(
  component: ModelComponent & {
    declared: ReadonlySet<string>
    derived: readonly { name: string; position?: Position }[]
    props: readonly { local: string; position?: Position }[]
  },
  framework: Framework,
) => {
  const binding = bindingOf(component)[framework]
  if (binding.refusal) throw binding.refusal
  const clash = binding.declares.find((name) => component.declared.has(name))
  if (clash) {
    throw unsupported(
      "BC301",
      declarationAt(component, clash),
      `the name \`${clash}\`, which the ${labelOf(framework)} port also declares for its ${component.model ? `${component.model.prop} model` : "group item"}`,
      "rename the prop or const in the Astro file",
    )
  }
  return binding
}
