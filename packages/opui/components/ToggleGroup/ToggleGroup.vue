<script setup lang="ts" generic="Multiple extends boolean = false">
import { computed, provide, reactive, useId } from "vue"
import { useBound, useRestAttrs } from "../vue"
import { ToggleGroupKey } from "./context.vue"
import { DEV, warnUnnamedGroup } from "../dev"
import { defined } from "../attrs"
import type { Props, Slots } from "./types.vue-props"

type Model = Multiple extends true ? string[] : string

const { multiple, name, orientation, overflow, role, size } = defineProps<
  Props & { multiple?: Multiple }
>()
defineSlots<Slots>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

const model = defineModel<Model>({
  default: undefined as never,
})

const bound = useBound()

const uid = useId()

const groupName = computed(() => name || `toggle-group-${uid}`)

const inputType = computed(() => (multiple ? "checkbox" : "radio"))

if (DEV) warnUnnamedGroup("ToggleGroup", attrs.value)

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
  >
    <slot></slot>
  </div>
</template>
