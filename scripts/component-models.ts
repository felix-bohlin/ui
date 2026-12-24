import ts from "typescript"
import type { ComponentApi } from "../src/component-api/types.ts"
import {
  FRAMEWORKS,
  HYDRATED_FRAMEWORK_IDS,
  type HydratedFrameworkId,
} from "../src/utils/framework.js"
import type { AnalysedComponent } from "./component-analysis.ts"
import { devOnly, groupWarning, selectionImport } from "./component-emit.ts"
import {
  code,
  declaration,
  declaredIn,
  type Fragment,
  fragment,
  localName,
  named,
  type Part,
  reads,
  uses,
} from "./component-fragment.ts"
import {
  at,
  byName,
  childLists,
  declarationAt,
  elementsIn,
  folderOf,
  isArrayType,
  parenthesized,
  type Refusal,
  sourceFileOf,
  spreads,
  staticAttribute,
  unionMembers,
  unsupported,
} from "./component-shared.ts"
import type {
  AnalysedAttribute,
  AnalysedElement,
  AnalysedNode,
  Position,
} from "./component-tree.ts"

type Bindable = { prop: string; type: string }

type ModelBase = Bindable & {
  bindables: Bindable[]
  refusal?: undefined
  reported?: string
}

type ElementModel = ModelBase & {
  element: AnalysedElement
  kind: "checked" | "checkedItem" | "forward" | "open" | "radio"
}

type GroupModel = ModelBase & {
  kind: "group"
  local: string
  name: string
  read: string
}

type RadioGroupModel = ModelBase & {
  kind: "radioGroup"
  local: string
  radios: Map<AnalysedElement, string>
}

export type Model =
  | ElementModel
  | GroupModel
  | RadioGroupModel
  | { kind?: undefined; prop?: undefined; refusal: Refusal }

export type Item = {
  checked?: string
  checkedCode: string
  defaultGrouped: string
  group: string
  grouped: string
  input: AnalysedElement
  parent: string
  value?: string
}

type ModelComponent = Pick<
  AnalysedComponent,
  "file" | "provide" | "rootElements"
> & { item?: Item; model?: Model; name: string }

type Modelled<Known> = ModelComponent & { model: Known }

type ItemComponent = ModelComponent & { item: Item }

type Rewrite = (code: string) => Part

type Writer = { rewrite: Rewrite }

type CheckedAttribute = Extract<AnalysedAttribute, { kind: "expression" }> & {
  name: "checked"
}

type ReactWriter = Writer & {
  attribute: (item: CheckedAttribute) => Part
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
  attributes?: (node: AnalysedElement, port: Port) => Partial<NodeParts>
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

type Apis = ReadonlyMap<string, Pick<ComponentApi, "model">>

type Placed = { node: AnalysedElement; parent?: AnalysedElement }

export const isCheckedAttribute = (
  entry: AnalysedAttribute,
): entry is CheckedAttribute =>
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

const checkedOf = (node: AnalysedElement) =>
  node.attributes.find((item) => isCheckedAttribute(item))!

const solidControl = (model: ElementModel): Parts<SolidWriter> => ({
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

const vueControl = (component: Modelled<ElementModel>): Parts<Writer> => ({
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
  model: ElementModel,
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

const checked = (component: Modelled<ElementModel>): FrameworkParts => {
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

const radio = (component: Modelled<ElementModel>): FrameworkParts => {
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

const open = ({ model }: Modelled<ElementModel>): FrameworkParts => ({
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

const forward = (component: Modelled<ElementModel>): FrameworkParts => {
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

const radioGroup = (component: Modelled<RadioGroupModel>): FrameworkParts => {
  const { model } = component
  const radioOf = (node: AnalysedElement, port: Writer) => {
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
  model?: ElementModel,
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
  checkedItem: (component: ItemComponent & Modelled<ElementModel>) =>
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
    attributes: (node: AnalysedElement, port: Port): NodeParts => ({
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

const radioGroupOf = (
  { props, tree }: Pick<AnalysedComponent, "props" | "tree">,
  declared: { prop: string },
) => {
  const prop = props.find((entry) => entry.prop === declared.prop)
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

const matchesCompound = (node: AnalysedElement, compound: string) => {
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

const elementsWithParents = (
  nodes: readonly AnalysedNode[],
  parent?: AnalysedElement,
): Placed[] =>
  nodes.flatMap((node) => [
    ...(node.type === "element" ? [{ node, parent }] : []),
    ...childLists(node).flatMap((children) =>
      elementsWithParents(children, node.type === "element" ? node : parent),
    ),
  ])

const matchesSelector = (entry: Placed, compounds: readonly string[]) => {
  const [last, ...ancestors] = compounds
  if (!matchesCompound(entry.node, last)) return false
  return ancestors.length === 0
    ? true
    : !!entry.parent && matchesCompound(entry.parent, ancestors[0])
}

const modelOf = (
  component: AnalysedComponent,
  api: ModelApi | undefined,
  apis: Apis,
  item: Item | undefined,
): Model | undefined => {
  const { file, props, provide, rest, tree } = component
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
  if (provide) {
    const shared = provide.value.some(
      ({ code, key }) => key === declared.prop && code === declared.prop,
    )
    if (!shared) return describe("which its context doesn't share")
    const prop = props.find((entry) => entry.prop === declared.prop)
    if (!prop || prop.local !== declared.prop) {
      return describe(
        "whose prop the destructuring doesn't keep by name",
        prop?.position,
      )
    }
    const multiple = unionMembers(declared.type).some(isArrayType)
    if (multiple && !props.some(({ prop }) => prop === "multiple")) {
      return describe("whose array value needs a multiple prop")
    }
    const groupName = provide.value.find(({ key }) => key === "groupName")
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
    const group = radioGroupOf(component, declared)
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
        apis.get(
          `${node.component.folder ?? folderOf(file)}/${node.component.name}`,
        )?.model,
    )
    if (children.length !== 1) {
      return describe(`whose part ${part.selector} matches no element`)
    }
    const [element] = children
    if (!spreads(element, rest)) {
      return describe(
        `whose component doesn't spread ${rest}`,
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
  if (!spreads(element, rest)) {
    return describe(`whose element doesn't spread ${rest}`, element.position)
  }
  const prop = props.find((entry) => entry.prop === declared.prop)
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

const recognizeModel = (
  component: AnalysedComponent,
  api: ModelApi | undefined,
  apis: Apis,
  item: Item | undefined,
): Model | undefined => {
  const model = modelOf(component, api, apis, item)
  const reported = api?.model?.reported
  return model && !model.refusal && reported ? { ...model, reported } : model
}

const groupDefaultOf = (
  file: string,
  grouped: { code: string; name: string; position?: Position },
  parent: string,
) => {
  const sourceFile = sourceFileOf(`(${grouped.code})`, "grouped.ts")
  const reads: ts.PropertyAccessExpression[] = []
  let other: string | undefined
  const visit = (node: ts.Node) => {
    if (
      ts.isPropertyAccessExpression(node) &&
      node.questionDotToken &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === parent &&
      node.name.text === "value"
    ) {
      reads.push(node)
      return
    }
    if (
      ts.isIdentifier(node) &&
      node.text === parent &&
      !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)
    ) {
      let read: ts.Node = node
      while (
        (ts.isPropertyAccessExpression(read.parent) ||
          ts.isElementAccessExpression(read.parent) ||
          ts.isNonNullExpression(read.parent)) &&
        read.parent.expression === read
      ) {
        read = read.parent
      }
      other ??= read.getText(sourceFile)
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  if (other !== undefined || reads.length === 0) {
    throw unsupported(
      "BC112",
      at(file, grouped.position),
      `the group read as \`${other ?? parent}\` in \`${grouped.name}\``,
      `read the group's value as \`${parent}?.value\`, which the compiler turns into \`${parent}?.defaultValue\` for the item's default`,
    )
  }
  return reads.toReversed().reduce((code, read) => {
    const start = read.getStart(sourceFile) - 1
    const end = read.getEnd() - 1
    return `${code.slice(0, start)}${parent}?.defaultValue${code.slice(end)}`
  }, grouped.code)
}

const recognizeItem = (
  {
    derived,
    file,
    imports,
    props,
    reads: contexts,
    rest,
    tree,
  }: AnalysedComponent,
  apis: Apis,
): Item | undefined => {
  const groupOf = ({ context }: (typeof contexts)[number]) =>
    context.folder ?? folderOf(file)
  const read = contexts.find((entry) => {
    const group = groupOf(entry)
    return apis.get(`${group}/${group}`)?.model
  })
  const checked = elementsIn(tree).filter(
    (node) =>
      node.tag === "input" &&
      node.attributes.some((entry) => isCheckedAttribute(entry)),
  )
  const [input] = checked
  if (!read || !input) return undefined
  const isSelected = localName(imports, selectionImport({ file }), "isSelected")
  const grouped = derived.find(
    ({ reads: { contexts: from }, shape }) =>
      from.includes(read.name) &&
      isSelected !== undefined &&
      shape.calls.has(isSelected),
  )
  if (!grouped || checked.length > 1 || !spreads(input, rest)) {
    throw unsupported(
      "BC112",
      at(file, input.position),
      `an input whose checked state the compiler can't tie to \`${read.name}\`, the group it reads`,
      `compare the two in a const, \`isSelected(${read.name}?.value, value)\` with isSelected from ToggleGroup/selection.ts, and check the one input that spreads ${rest ?? "the rest"} with it`,
    )
  }
  return {
    checked: props.find(({ prop }) => prop === "checked")?.local,
    checkedCode: checkedOf(input).code,
    defaultGrouped: groupDefaultOf(file, grouped, read.name),
    group: groupOf(read),
    grouped: grouped.name,
    input,
    parent: read.name,
    value: props.find(({ prop }) => prop === "value")?.local,
  }
}

export const recognize = (
  component: AnalysedComponent,
  api: ModelApi | undefined,
  apis: Apis,
) => {
  const item = recognizeItem(component, apis)
  return { item, model: recognizeModel(component, api, apis, item) }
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
  } & Pick<AnalysedComponent, "derived" | "props">,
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
