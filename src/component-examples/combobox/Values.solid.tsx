/** @jsxImportSource @solidjs/web */
import { Combobox, Field } from "opui-css/solid"

export default function Values() {
  return (
    <Field for="combobox-values-1" label="Send to">
      <input
        id="combobox-values-1"
        list="combobox-values-1-list"
        placeholder="name@bassmail.example"
        type="email"
      />
      <Combobox
        for="combobox-values-1"
        items={[
          { label: "Adam Groove", value: "adam@bassmail.example" },
          { label: "Kinga Headstock", value: "kinga@bassmail.example" },
          { label: "Mohini Hertz", value: "mohini@bassmail.example" },
        ]}
      />
    </Field>
  )
}
