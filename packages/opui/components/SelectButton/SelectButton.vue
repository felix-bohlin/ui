<script setup lang="ts">
import type { Props } from "./types.vue-props"

defineProps<Props>()
</script>

<template>
  <button>
    <component is="selectedcontent"></component>
  </button>
</template>
