export type Props = {
  endText?: string | undefined
  for: string
  grouped?: boolean | undefined
  hideLabel?: boolean | undefined
  label?: string | undefined
  size?: "x-small" | "small" | "medium" | "large" | undefined
}

export type Slots<S> = {
  endText?: string | S | undefined
  label?: string | S | undefined
}
