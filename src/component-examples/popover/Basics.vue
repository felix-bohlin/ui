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
    <p>Orders ship within two business days. Tracking arrives by email.</p>
  </Popover>
</template>
