<script setup lang="ts">
import { Stepper } from "opui-css/vue"

const items = [
  { href: "#", label: "Varukorg" },
  { href: "#", label: "Leverans", state: "error" as const },
  { href: "#", label: "Betalning" },
  { href: "#", label: "Granska" },
]
</script>

<template>
  <Stepper
    aria-label="Kassans steg"
    complete-label=", klar"
    :current="2"
    error-label=", fel"
    :items="items"
    lang="sv"
  />
</template>
