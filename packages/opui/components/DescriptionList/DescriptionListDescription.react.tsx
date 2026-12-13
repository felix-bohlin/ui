import type { DescriptionListDescriptionProps as Props } from "./types.react"

export default function DescriptionListDescription({
  children,
  ...rest
}: Props) {
  return <dd {...rest}>{children}</dd>
}
