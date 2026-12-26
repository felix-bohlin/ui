<script setup lang="ts">
import { Switch } from "opui-css/vue"
</script>

<template>
  <div class="example-row">
    <Switch checked hide-label name="switch-sizes" size="x-small"
      >X-small</Switch
    >
    <Switch checked hide-label name="switch-sizes" size="small">Small</Switch>
    <Switch checked hide-label name="switch-sizes">Medium</Switch>
    <Switch checked hide-label name="switch-sizes" size="large">Large</Switch>
  </div>
  <div class="example-row">
    <Switch checked name="switch-sizes" size="x-small">X-small</Switch>
    <Switch checked name="switch-sizes" size="small">Small</Switch>
    <Switch checked name="switch-sizes">Medium</Switch>
    <Switch checked name="switch-sizes" size="large">Large</Switch>
  </div>
</template>
