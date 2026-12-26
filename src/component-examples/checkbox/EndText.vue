<script setup lang="ts">
import { Checkbox } from "opui-css/vue"
</script>

<template>
  <Checkbox end-text="Wrapped in recycled paper." name="checkbox-end-text">
    Gift wrap
  </Checkbox>
  <Checkbox
    end-text="Printed on the packing slip."
    name="checkbox-end-text"
    orientation="vertical"
  >
    Gift message
  </Checkbox>
</template>
