<script setup lang="ts">
import { Radio } from "opui-css/vue"
</script>

<template>
  <div class="example-row">
    <Radio
      checked
      hide-label
      name="radio-sizes-x-small"
      size="x-small"
      value="selected"
      >Selected</Radio
    >
    <Radio
      checked
      hide-label
      name="radio-sizes-small"
      size="small"
      value="selected"
      >Selected</Radio
    >
    <Radio checked hide-label name="radio-sizes-medium" value="selected"
      >Selected</Radio
    >
    <Radio
      checked
      hide-label
      name="radio-sizes-large"
      size="large"
      value="selected"
      >Selected</Radio
    >
  </div>
  <div class="example-row">
    <Radio name="radio-sizes-x-small" size="x-small" value="other"
      >X-small</Radio
    >
    <Radio name="radio-sizes-small" size="small" value="other">Small</Radio>
    <Radio name="radio-sizes-medium" value="other">Medium</Radio>
    <Radio name="radio-sizes-large" size="large" value="other">Large</Radio>
  </div>
</template>
