<script setup lang="ts">
import type { CalloutContentSlots } from "./types.vue-props"

defineSlots<CalloutContentSlots>()
</script>

<template>
  <div class="ui-content">
    <slot />
  </div>
</template>
