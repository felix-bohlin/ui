export type Props = {
  autoFit?: boolean | undefined
  dense?: boolean | undefined
  dropZone?: boolean | undefined
  endText?: string | undefined
  for: string
  hideLabel?: boolean | undefined
  label?: string | undefined
  size?: "x-small" | "small" | "medium" | "large" | undefined
  spread?: boolean | undefined
  startText?: string | undefined
  variant?: "outlined" | "filled" | undefined
}

export type Slots<S> = {
  bottom?: string | S | undefined
  end?: string | S | undefined
  endText?: string | S | undefined
  label?: string | S | undefined
  start?: string | S | undefined
  startText?: string | S | undefined
  top?: string | S | undefined
}
