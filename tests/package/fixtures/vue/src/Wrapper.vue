<script setup lang="ts">
import { Checkbox } from "opui-css/vue"

const props = defineProps<{
  label?: string
  size?: "small" | "large"
  value?: string
}>()
</script>

<template>
  <Checkbox v-bind="props" />
</template>
