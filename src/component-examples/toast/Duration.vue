<script setup lang="ts">
import { Button, Toaster } from "opui-css/vue"
</script>

<template>
  <Button
    command="--toast"
    commandfor="toast-duration-1"
    data-toast="Export started. You'll get an email when the file is ready."
    variant="filled"
    >Export report</Button
  >
  <Toaster
    aria-label="Export notifications"
    :duration="10000"
    id="toast-duration-1"
  />
</template>
