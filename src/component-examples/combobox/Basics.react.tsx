import { Combobox, Field } from "opui-css/react"

export default function Basics() {
  return (
    <Field htmlFor="combobox-basics-1" label="Bassist">
      <input
        id="combobox-basics-1"
        list="combobox-basics-1-list"
        placeholder="Search bassists"
      />
      <Combobox
        htmlFor="combobox-basics-1"
        items={["Adam Groove", "Kinga Headstock", "Mohini Hertz"]}
      />
    </Field>
  )
}
