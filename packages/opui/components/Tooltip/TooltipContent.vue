<script setup lang="ts">
import { useRestAttrs } from "../vue"
import { DEV, warnMissingId } from "../dev"
import { defined } from "../attrs"
import type { TooltipContentProps as Props, Slots } from "./types.vue-props"

const { id } = defineProps<Props>()
defineSlots<Slots>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()

if (DEV) warnMissingId("TooltipContent", id, "interestfor")
</script>

<template>
  <span
    :class="['ui-floating', $attrs.class]"
    :id="id"
    popover="hint"
    v-bind="defined(attrs)"
  >
    <slot></slot>
  </span>
</template>
