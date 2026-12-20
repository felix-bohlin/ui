<script setup lang="ts">
import type { Slots } from "./types.vue-props"

defineSlots<Slots>()
</script>

<template>
  <div class="ui-content">
    <slot />
  </div>
</template>
