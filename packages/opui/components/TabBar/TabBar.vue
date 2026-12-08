<script setup lang="ts">
import type { Props, Slots } from "./types.vue-props"

defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <nav class="ui-tab-bar">
    <slot></slot>
  </nav>
</template>
