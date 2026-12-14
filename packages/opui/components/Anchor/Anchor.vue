<script setup lang="ts">
import { mergeStyle, styleAttrs } from "../style"
import { extendsAnchor } from "./root"
import { classAttrs } from "../cx"
import type { Props, Slots } from "./types.vue-props"

const { positionArea } = defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <span
    v-bind="{
      ...classAttrs([!extendsAnchor($attrs.class) && 'ui-anchor']),
      ...styleAttrs(
        mergeStyle({ '--ui-anchor-position-area': positionArea }, {}),
      ),
    }"
  >
    <slot></slot>
  </span>
</template>
