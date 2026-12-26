<script setup lang="ts">
import { Checkbox } from "opui-css/vue"
</script>

<template>
  <div class="example-row">
    <Checkbox checked hide-label name="checkbox-sizes" size="x-small"
      >X-small</Checkbox
    >
    <Checkbox checked hide-label name="checkbox-sizes" size="small"
      >Small</Checkbox
    >
    <Checkbox checked hide-label name="checkbox-sizes">Medium</Checkbox>
    <Checkbox checked hide-label name="checkbox-sizes" size="large"
      >Large</Checkbox
    >
  </div>
  <div class="example-row">
    <Checkbox checked name="checkbox-sizes" size="x-small">X-small</Checkbox>
    <Checkbox checked name="checkbox-sizes" size="small">Small</Checkbox>
    <Checkbox checked name="checkbox-sizes">Medium</Checkbox>
    <Checkbox checked name="checkbox-sizes" size="large">Large</Checkbox>
  </div>
</template>
