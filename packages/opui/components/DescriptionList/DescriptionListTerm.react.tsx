import type { DescriptionListTermProps as Props } from "./types.react"

export default function DescriptionListTerm({ children, ...rest }: Props) {
  return <dt {...rest}>{children}</dt>
}
