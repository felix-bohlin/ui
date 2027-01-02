<script setup lang="ts">
import type { Slots } from "./types.vue-props"

defineSlots<Slots>()
</script>

<template>
  <tbody>
    <slot />
  </tbody>
</template>
