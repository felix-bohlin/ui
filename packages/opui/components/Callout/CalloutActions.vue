<script setup lang="ts">
import type { CalloutActionsSlots } from "./types.vue-props"

defineSlots<CalloutActionsSlots>()
</script>

<template>
  <div class="ui-actions">
    <slot />
  </div>
</template>
