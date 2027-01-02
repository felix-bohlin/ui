/** @jsxImportSource @solidjs/web */
import { Combobox, Field } from "opui-css/solid"

export default function Label() {
  return (
    <div lang="sv">
      <Field for="combobox-label-1" label="Basist">
        <input
          id="combobox-label-1"
          list="combobox-label-1-list"
          placeholder="Sök basister"
        />
        <Combobox
          for="combobox-label-1"
          items={["Adam Groove", "Kinga Headstock", "Mohini Hertz"]}
          label="Förslag"
        />
      </Field>
    </div>
  )
}
