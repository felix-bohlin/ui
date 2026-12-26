<script setup lang="ts">
import "../../elements/select-all.js"
import type { Slots } from "./types.vue-props"

defineSlots<Slots>()
</script>

<template>
  <opui-select-all class="ui-select-all">
    <slot />
  </opui-select-all>
</template>
