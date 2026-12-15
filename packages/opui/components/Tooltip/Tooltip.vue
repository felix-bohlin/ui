<script setup lang="ts">
import { useRestAttrs } from "../vue"
import Anchor from "../Anchor/Anchor.vue"
import type { Props, Slots } from "./types.vue-props"

const { arrow, positionArea } = defineProps<Props>()
defineSlots<Slots>()

defineOptions({
  inheritAttrs: false,
})

const attrs = useRestAttrs()
</script>

<template>
  <Anchor
    as="span"
    :class="['ui-tooltip', { 'ui-arrow': arrow }, $attrs.class]"
    :positionArea="positionArea"
    v-bind="attrs"
  >
    <slot></slot>
  </Anchor>
</template>
