import { Checkbox } from "opui-css/solid"

export function Wrapper(props: { label?: string; size?: "small" | "large" }) {
  return <Checkbox label={props.label} size={props.size} />
}
