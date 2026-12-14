<script setup lang="ts">
import { Button, Popover } from "opui-css/vue"
</script>

<template>
  <Button
    command="toggle-popover"
    commandfor="popover-match-width-1"
    variant="outlined"
  >
    Studio B, Saturday 14:00
  </Button>
  <Popover id="popover-match-width-1" matchWidth>
    <p>Two hours, with the backline and a drum kit included.</p>
  </Popover>
</template>
