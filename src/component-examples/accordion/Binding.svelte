<script lang="ts">
  import {
    Accordion,
    AccordionContent,
    AccordionSummary,
    Button,
  } from "opui-css/svelte"

  let open = $state(false)
</script>

<Accordion bind:open class="accordion-binding">
  <AccordionSummary>Do you offer refunds?</AccordionSummary>
  <AccordionContent>
    <p>Within 14 days of purchase, for any reason.</p>
  </AccordionContent>
</Accordion>
<p class="accordion-binding-text">Refunds are {open ? "open" : "closed"}.</p>
<Button class="accordion-binding-toggle" onclick={() => (open = !open)}>
  Toggle refunds
</Button>
