"use client"

import { useEffect, useState } from "react"
import { Combobox, Field } from "opui-css/react"

export default function ComboboxItems() {
  const [items, setItems] = useState([
    "Adam Groove",
    "Kinga Headstock",
    "Mohini Hertz",
  ])

  useEffect(() => {
    const replace = (event: Event) =>
      setItems((event as CustomEvent<string[]>).detail)
    addEventListener("opui-scenario-items", replace)
    return () => removeEventListener("opui-scenario-items", replace)
  }, [])

  return (
    <Field htmlFor="scenario-combobox" label="Bassist">
      <input id="scenario-combobox" list="scenario-combobox-list" />
      <Combobox htmlFor="scenario-combobox" items={items} />
    </Field>
  )
}
