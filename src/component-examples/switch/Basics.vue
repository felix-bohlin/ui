<script setup lang="ts">
import { Switch } from "opui-css/vue"
</script>

<template>
  <Switch checked hide-label name="switch-basics" value="wifi">Wi-Fi</Switch>
  <Switch hide-label name="switch-basics" value="bluetooth">Bluetooth</Switch>
  <Switch checked disabled hide-label name="switch-basics" value="location"
    >Location</Switch
  >
  <Switch disabled hide-label name="switch-basics" value="airplane-mode"
    >Airplane mode</Switch
  >
</template>
