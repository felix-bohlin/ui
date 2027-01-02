<script setup lang="ts">
import Child from "./Child.vue"

const size = 1 as unknown as "small"
</script>

<template>
  <Child :size="size" />
</template>
