<script setup lang="ts">
import type { AccordionSummarySlots } from "./types.vue-props"

defineSlots<AccordionSummarySlots>()
</script>

<template>
  <summary>
    <slot />{{ " " }}<slot v-if="$slots.marker" name="marker" />
    <svg
      v-else
      aria-hidden="true"
      class="ui-marker"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
    />
  </summary>
</template>
