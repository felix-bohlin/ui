<script setup lang="ts">
import type { Props, Slots } from "./types.vue-props"

const { description, label, size } = defineProps<Props>()
defineSlots<Slots>()
</script>

<template>
  <dl :class="['ui-stat', size && size !== 'medium' && `ui-${size}`]">
    <dt class="ui-label">{{ label }}<slot name="label" /></dt>
    <dd class="ui-value">
      <slot />
    </dd>
    <dd v-if="description || $slots.description" class="ui-description">
      {{ description }}{{ " " }}<slot name="description" />
    </dd>
  </dl>
</template>
