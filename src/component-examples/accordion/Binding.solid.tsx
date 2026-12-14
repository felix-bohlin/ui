/** @jsxImportSource @solidjs/web */
import { createSignal } from "solid-js"
import {
  Accordion,
  AccordionContent,
  AccordionSummary,
  Button,
} from "opui-css/solid"

export default function Binding() {
  const [open, setOpen] = createSignal(false)

  return (
    <>
      <Accordion
        class="accordion-binding"
        open={open()}
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <AccordionSummary>Do you offer refunds?</AccordionSummary>
        <AccordionContent>
          <p>Within 14 days of purchase, for any reason.</p>
        </AccordionContent>
      </Accordion>
      <p class="accordion-binding-text">
        Refunds are {open() ? "open" : "closed"}.
      </p>
      <Button class="accordion-binding-toggle" onClick={() => setOpen(!open())}>
        Toggle refunds
      </Button>
    </>
  )
}
