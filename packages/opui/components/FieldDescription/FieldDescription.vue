<script setup lang="ts">
import type { Slots } from "./types.vue-props"

defineSlots<Slots>()
</script>

<template>
  <p class="ui-description">
    <slot />
  </p>
</template>
