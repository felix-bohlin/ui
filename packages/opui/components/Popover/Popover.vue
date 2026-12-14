<script setup lang="ts">
import { DEV, warnMissingId } from "../dev"
import type { Props, Slots } from "./types.vue-props"

const { align, id, matchWidth, popover = "auto", side } = defineProps<Props>()
defineSlots<Slots>()

if (DEV) warnMissingId("Popover", id)
</script>

<template>
  <div
    :class="[
      'ui-popover',
      { 'ui-match-width': matchWidth },
      align && align !== 'start' && `ui-align-${align}`,
      side && side !== 'block-end' && `ui-${side}`,
    ]"
    :id="id"
    :popover="popover === 'auto' ? '' : popover"
  >
    <slot></slot>
  </div>
</template>
