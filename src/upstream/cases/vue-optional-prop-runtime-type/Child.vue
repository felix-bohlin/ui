<script setup lang="ts">
defineProps<{ size?: "small" | "large" | undefined }>()
</script>

<template>
  <span>{{ size }}</span>
</template>
