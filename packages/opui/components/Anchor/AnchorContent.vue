<script setup lang="ts">
import { DEV, warnMissingId } from "../dev"
import type { AnchorContentProps as Props, Slots } from "./types.vue-props"

const { as: Tag = "div", id, popover } = defineProps<Props>()
defineSlots<Slots>()

if (DEV && popover) {
  warnMissingId("AnchorContent", id, "interestfor")
}
</script>

<template>
  <component :is="Tag" class="ui-floating" :id="id" :popover="popover">
    <slot></slot>
  </component>
</template>
