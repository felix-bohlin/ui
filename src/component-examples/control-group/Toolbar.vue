<script setup lang="ts">
import { Button, ControlGroup } from "opui-css/vue"
</script>

<template>
  <ControlGroup aria-label="Clipboard" role="toolbar" variant="outlined">
    <Button>Cut</Button>
    <Button>Copy</Button>
    <Button disabled>Paste</Button>
  </ControlGroup>
</template>
