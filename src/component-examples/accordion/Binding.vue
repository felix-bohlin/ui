<script setup lang="ts">
import { ref } from "vue"
import {
  Accordion,
  AccordionContent,
  AccordionSummary,
  Button,
} from "opui-css/vue"

const open = ref(false)
</script>

<template>
  <Accordion
    class="accordion-binding"
    :open="open"
    @toggle="open = ($event.target as HTMLDetailsElement).open"
  >
    <AccordionSummary>Do you offer refunds?</AccordionSummary>
    <AccordionContent>
      <p>Within 14 days of purchase, for any reason.</p>
    </AccordionContent>
  </Accordion>
  <p class="accordion-binding-text">
    Refunds are {{ open ? "open" : "closed" }}.
  </p>
  <Button class="accordion-binding-toggle" @click="open = !open">
    Toggle refunds
  </Button>
</template>
