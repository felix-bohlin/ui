<script
  setup
  lang="ts"
  generic="
    Multiple extends boolean = false,
    Model extends ToggleGroupModel<Multiple> | undefined =
      | ToggleGroupModel<Multiple>
      | undefined
  "
>
import { computed, provide, reactive, useId, useModel } from "vue"
import { type ModelEmits, useBound, useRestAttrs } from "../vue"
import { selectionOf } from "./selection"
import { ToggleGroupKey } from "./context.vue"
import { DEV, warnUnnamedGroup } from "../dev"
import { defined } from "../attrs"
import type {
  PropsWithModel as Props,
  Slots,
  ToggleGroupModel,
} from "./types.vue-props"

const { multiple, name, orientation, overflow, role, size, ...props } =
  defineProps<Props<Multiple, Model>>()
defineSlots<Slots>()
defineEmits<ModelEmits<Model>>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

const model = useModel(props, "modelValue")

const bound = useBound()

const uid = useId()

const groupName = computed(() => name || `toggle-group-${uid}`)

const inputType = computed(() => (multiple ? "checkbox" : "radio"))

if (DEV) warnUnnamedGroup("ToggleGroup", attrs.value)

const change = (event: Event) => {
  const input = event.target
  if (
    !bound.value ||
    !(input instanceof HTMLInputElement) ||
    input.name !== groupName.value
  )
    return
  model.value = selectionOf(input, multiple, model.value) as typeof model.value
}

provide(ToggleGroupKey, reactive({ bound, groupName, inputType, value: model }))
</script>

<template>
  <div
    :class="[
      'ui-toggle-group',
      { 'ui-vertical': orientation === 'vertical' },
      overflow && overflow !== 'wrap' && `ui-overflow-${overflow}`,
      size && size !== 'medium' && `ui-${size}`,
      $attrs.class,
    ]"
    :focusgroup="
      multiple
        ? orientation === 'vertical'
          ? 'toolbar block'
          : 'toolbar inline'
        : undefined
    "
    :role="role ?? (multiple ? 'group' : 'radiogroup')"
    v-bind="defined(attrs)"
    @change="change"
  >
    <slot />
  </div>
</template>
