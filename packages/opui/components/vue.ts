import {
  computed,
  getCurrentInstance,
  type HTMLAttributes,
  type ObjectDirective,
  onBeforeUpdate,
  shallowRef,
  useAttrs,
  type VNode,
} from "vue"
import { warnUnboundListener } from "./dev"

export type DefaultSlots = {
  default?: (() => VNode[]) | undefined
}

export type CheckboxValue<Model> =
  NonNullable<Model> extends readonly (infer Value extends string | number)[]
    ? Value
    : string | number

export type ModelEmits<Model> = { "update:modelValue": [value: Model] }

export type ModelProps<Model> = {
  modelModifiers?: Partial<Record<string, true>> | undefined
  modelValue?: Model | undefined
}

export type RadioValue<Model> =
  NonNullable<Model> extends infer Value extends string | number | boolean
    ? Value
    : never

export const useInputAttrs = () => {
  const attrs = useAttrs()
  return computed(() => {
    const { class: _class, style: _style, ...rest } = attrs
    return rest as HTMLAttributes
  })
}

export const useRestAttrs = <Attributes = HTMLAttributes>() => {
  const attrs = useAttrs()
  return computed(() => {
    const { class: _class, ...rest } = attrs
    return rest as Attributes
  })
}

export const useBound = () => {
  const instance = getCurrentInstance()
  const read = () => {
    const props = instance?.vnode.props
    if (!props) return false
    const bound = "model-value" in props || "modelValue" in props
    if (!bound) {
      warnUnboundListener(
        instance.type.__name ?? "component",
        "onUpdate:modelValue" in props || "onUpdate:model-value" in props,
      )
    }
    return bound
  }
  const bound = shallowRef(read())
  onBeforeUpdate(() => {
    bound.value = read()
  })
  return bound
}

export const vChecked: ObjectDirective<HTMLInputElement, boolean | undefined> =
  {
    beforeUpdate: (input, { oldValue, value }) => {
      if (value !== oldValue || input.type === "checkbox")
        input.checked = !!value
    },
    created: (input, { value }) => {
      input.checked = !!value
    },
    getSSRProps: ({ value }) => (value ? { checked: true } : {}),
  }

export const vHydrated: ObjectDirective<Element> = {
  mounted: (element) => element.removeAttribute("data-hydrating"),
}
