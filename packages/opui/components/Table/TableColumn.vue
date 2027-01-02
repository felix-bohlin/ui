<script setup lang="ts">
import { styleAttrs, styleObject } from "../style"
import type { TableColumnProps as Props } from "./types.vue-props"

const { width } = defineProps<Props>()
</script>

<template>
  <col v-bind="styleAttrs(styleObject({ width }))" />
</template>
