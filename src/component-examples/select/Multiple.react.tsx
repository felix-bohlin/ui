import { Field, SelectButton } from "opui-css/react"

export default function Multiple() {
  return (
    <Field htmlFor="select-multiple-1" label="Countries">
      <select
        id="select-multiple-1"
        multiple
        name="countries"
        size={1}
        defaultValue={["dk", "no"]}
      >
        <SelectButton />
        <option value="dk">Denmark</option>
        <option value="fi">Finland</option>
        <option disabled value="is">
          Iceland
        </option>
        <option value="no">Norway</option>
        <option value="se">Sweden</option>
      </select>
    </Field>
  )
}
