import { Combobox, Field } from "opui-css/react"

export default function Label() {
  return (
    <div lang="sv">
      <Field htmlFor="combobox-label-1" label="Basist">
        <input
          id="combobox-label-1"
          list="combobox-label-1-list"
          placeholder="Sök basister"
        />
        <Combobox
          htmlFor="combobox-label-1"
          items={["Adam Groove", "Kinga Headstock", "Mohini Hertz"]}
          label="Förslag"
        />
      </Field>
    </div>
  )
}
