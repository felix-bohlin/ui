/** @jsxImportSource @solidjs/web */
import { createSignal, onSettled } from "solid-js"
import { Combobox, Field } from "opui-css/solid"

export default function ComboboxItems() {
  const [items, setItems] = createSignal([
    "Adam Groove",
    "Kinga Headstock",
    "Mohini Hertz",
  ])

  onSettled(() => {
    const replace = (event: Event) =>
      setItems((event as CustomEvent<string[]>).detail)
    addEventListener("opui-scenario-items", replace)
    return () => removeEventListener("opui-scenario-items", replace)
  })

  return (
    <Field for="scenario-combobox" label="Bassist">
      <input id="scenario-combobox" list="scenario-combobox-list" />
      <Combobox for="scenario-combobox" items={items()} />
    </Field>
  )
}
