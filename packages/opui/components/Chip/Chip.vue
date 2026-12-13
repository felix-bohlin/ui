<script setup lang="ts">
import { computed } from "vue"
import { useRestAttrs } from "../vue"
import { disabledLink, tagAttrs } from "../tag"
import { defined } from "../attrs"
import type { Props, Slots } from "./types.vue-props"

const {
  as,
  color,
  disabled,
  dot,
  href,
  label,
  multiline,
  severity,
  size,
  variant = "tonal",
} = defineProps<Props>()
defineSlots<Slots>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

const Tag = computed(() =>
  disabledLink(as, disabled) ? "a" : as || (href ? "a" : "div"),
)
</script>

<template>
  <component
    :is="Tag"
    :class="[
      'ui-chip',
      { 'ui-dot': dot, 'ui-multiline': multiline },
      color && `ui-${color}`,
      severity && `ui-${severity}`,
      size && size !== 'medium' && `ui-${size}`,
      variant !== 'tonal' && `ui-${variant}`,
      $attrs.class,
    ]"
    v-bind="{ ...tagAttrs(Tag, disabled, href), ...defined(attrs) }"
  >
    <slot name="start"></slot
    ><span v-if="label || $slots.label" class="ui-text">
      {{ label }}{{ " " }}<slot name="label"></slot> </span
    ><slot name="end"></slot>
  </component>
</template>
