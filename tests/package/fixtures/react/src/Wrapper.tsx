import { Checkbox } from "opui-css/react"

export function Wrapper({
  label,
  size,
}: {
  label?: string
  size?: "small" | "large"
}) {
  return <Checkbox label={label} size={size} />
}
