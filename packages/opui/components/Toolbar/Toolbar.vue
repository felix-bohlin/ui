<script setup lang="ts">
import type { Props, Slots } from "./types.vue-props"

const { orientation, role } = defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <div
    :class="['ui-toolbar', { 'ui-vertical': orientation === 'vertical' }]"
    :role="role ?? 'group'"
  >
    <slot></slot>
  </div>
</template>
