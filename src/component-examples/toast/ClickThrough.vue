<script setup lang="ts">
import { Button, Toaster } from "opui-css/vue"
</script>

<template>
  <Button
    command="--toast"
    commandfor="toast-click-through-1"
    data-toast="Tap the woodpile to pick up a log"
    variant="outlined"
  >
    Show a tip
  </Button>
  <Toaster aria-label="Game tips" click-through id="toast-click-through-1" />
</template>
