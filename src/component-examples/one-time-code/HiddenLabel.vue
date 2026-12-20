<script setup lang="ts">
import { OneTimeCode } from "opui-css/vue"
</script>

<template>
  <OneTimeCode
    for="one-time-code-hidden-label-1"
    hide-label
    label="Verification code"
  >
    <input
      autocomplete="one-time-code"
      id="one-time-code-hidden-label-1"
      inputmode="numeric"
      maxlength="6"
      name="code"
      pattern="[0-9]{6}"
    />
  </OneTimeCode>
</template>
