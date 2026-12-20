/** @jsxImportSource @solidjs/web */
import { Field, SelectButton } from "opui-css/solid"

export default function Multiple() {
  return (
    <Field for="select-multiple-1" label="Countries">
      <select id="select-multiple-1" multiple name="countries" size="1">
        <SelectButton />
        <option selected value="dk">
          Denmark
        </option>
        <option value="fi">Finland</option>
        <option disabled value="is">
          Iceland
        </option>
        <option selected value="no">
          Norway
        </option>
        <option value="se">Sweden</option>
      </select>
    </Field>
  )
}
