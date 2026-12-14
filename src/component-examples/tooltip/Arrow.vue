<script setup lang="ts">
import { Button, Tooltip, TooltipContent } from "opui-css/vue"
</script>

<template>
  <Tooltip arrow>
    <Button aria-describedby="tooltip-arrow-1" interestfor="tooltip-arrow-1"
      >Save</Button
    >
    <TooltipContent id="tooltip-arrow-1">Save your changes</TooltipContent>
  </Tooltip>
</template>
