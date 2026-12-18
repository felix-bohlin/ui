"use client"

import { useState } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionSummary,
  Button,
} from "opui-css/react"

export default function Binding() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Accordion
        className="accordion-binding"
        open={open}
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <AccordionSummary>Do you offer refunds?</AccordionSummary>
        <AccordionContent>
          <p>Within 14 days of purchase, for any reason.</p>
        </AccordionContent>
      </Accordion>
      <p className="accordion-binding-text">
        Refunds are {open ? "open" : "closed"}.
      </p>
      <Button
        className="accordion-binding-toggle"
        onClick={() => setOpen(!open)}
      >
        Toggle refunds
      </Button>
    </>
  )
}
