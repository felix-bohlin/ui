<script setup lang="ts">
import { Button } from "opui-css/vue"
</script>

<template>
  <Button aria-label="Close" variant="tonal">
    <span aria-hidden="true">✕</span>
  </Button>
  <Button aria-label="Play" round variant="filled">
    <span aria-hidden="true">▶</span>
  </Button>
  <Button aria-label="More options" size="small" variant="outlined">
    <span aria-hidden="true">⋯</span>
  </Button>
</template>
