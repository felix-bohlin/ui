<script setup lang="ts">
import { useRestAttrs } from "../vue"
import { defined } from "../attrs"
import type { Props, Slots } from "./types.vue-props"

const { color, orientation, overflow, role, size, variant } =
  defineProps<Props>()
defineSlots<Slots>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()
</script>

<template>
  <div
    :class="[
      'ui-control-group',
      { 'ui-vertical': orientation === 'vertical' },
      color && `ui-${color}`,
      overflow && overflow !== 'wrap' && `ui-overflow-${overflow}`,
      size && size !== 'medium' && `ui-${size}`,
      variant && variant !== 'transparent' && `ui-${variant}`,
      $attrs.class,
    ]"
    :focusgroup="
      role === 'toolbar'
        ? orientation === 'vertical'
          ? 'toolbar block'
          : 'toolbar inline'
        : undefined
    "
    :role="role ?? 'group'"
    v-bind="defined(attrs)"
  >
    <slot></slot>
  </div>
</template>
