<script setup lang="ts">
import { Button, Toaster, toast } from "opui-css/vue"
</script>

<template>
  <Button
    id="toast-script-1-button"
    variant="filled"
    @click="toast.success('Changes saved')"
    >Save changes</Button
  >
  <Toaster aria-label="Settings notifications" id="toast-script-1" />
</template>
