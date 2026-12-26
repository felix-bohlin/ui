<script setup lang="ts">
import { Checkbox } from "opui-css/vue"
</script>

<template>
  <Checkbox checked hide-label name="checkbox-basics">Checked</Checkbox>
  <Checkbox hide-label name="checkbox-basics">Unchecked</Checkbox>
  <Checkbox hide-label indeterminate name="checkbox-basics"
    >Indeterminate</Checkbox
  >
  <Checkbox disabled hide-label name="checkbox-basics">Disabled</Checkbox>
  <Checkbox checked disabled hide-label name="checkbox-basics"
    >Checked and disabled</Checkbox
  >
</template>
