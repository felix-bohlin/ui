<script setup lang="ts">
import { Button, Popover } from "opui-css/vue"
</script>

<template>
  <Button
    command="toggle-popover"
    commandfor="popover-basics-1"
    variant="outlined"
  >
    Shipping
  </Button>
  <Popover id="popover-basics-1">
    <p>Basses ship within two business days, in a hard case.</p>
  </Popover>
</template>
