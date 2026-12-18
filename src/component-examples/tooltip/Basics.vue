<script setup lang="ts">
import { Button, Tooltip, TooltipContent } from "opui-css/vue"
</script>

<template>
  <Tooltip>
    <Button aria-describedby="tooltip-basics-1" interestfor="tooltip-basics-1"
      >Save</Button
    >
    <TooltipContent id="tooltip-basics-1">Save your changes</TooltipContent>
  </Tooltip>
</template>
