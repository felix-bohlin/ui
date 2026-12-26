<script setup lang="ts">
import type { Slots } from "./types.vue-props"

defineSlots<Slots>()
</script>

<template>
  <div class="ui-panel">
    <slot />
  </div>
</template>
