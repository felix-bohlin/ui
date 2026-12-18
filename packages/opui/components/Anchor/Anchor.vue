<script setup lang="ts">
import { mergeStyle, styleAttrs } from "../style"
import { extendsAnchor } from "./root"
import { classAttrs } from "../cx"
import type { Props, Slots } from "./types.vue-props"

const { as: Tag = "div", positionArea } = defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <component
    :is="Tag"
    v-bind="{
      ...classAttrs([!extendsAnchor($attrs.class) && 'ui-anchor']),
      ...styleAttrs(
        mergeStyle({ '--ui-anchor-position-area': positionArea }, {}),
      ),
    }"
  >
    <slot></slot>
  </component>
</template>
