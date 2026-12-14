/** @jsxImportSource @solidjs/web */
import { Combobox, Field } from "opui-css/solid"

export default function Basics() {
  return (
    <Field for="combobox-basics-1" label="Bassist">
      <input
        id="combobox-basics-1"
        list="combobox-basics-1-list"
        placeholder="Search bassists"
      />
      <Combobox
        for="combobox-basics-1"
        items={["Adam Groove", "Kinga Headstock", "Mohini Hertz"]}
      />
    </Field>
  )
}
