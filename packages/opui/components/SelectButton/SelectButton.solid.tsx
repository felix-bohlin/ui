/** @jsxImportSource @solidjs/web */
import type { Props } from "./types.solid"

export default function SelectButton(props: Props) {
  return (
    <button {...props}>
      <selectedcontent />
    </button>
  )
}
