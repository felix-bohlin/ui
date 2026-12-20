<script setup lang="ts">
import "../../elements/select-all.js"
import type { Slots } from "./types.vue-props"

defineSlots<Slots>()
</script>

<template>
  <component is="opui-select-all" class="ui-select-all">
    <slot />
  </component>
</template>
