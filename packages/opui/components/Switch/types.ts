export type Props = {
  card?: boolean | undefined
  endText?: string | undefined
  error?: boolean | undefined
  hideLabel?: boolean | undefined
  label?: string | undefined
  orientation?: "horizontal" | "vertical" | undefined
  size?: "x-small" | "small" | "medium" | "large" | undefined
  spread?: boolean | undefined
  variant?: "elevated" | "outlined" | "tonal" | undefined
}

export type Slots<S> = {
  endText?: string | S | undefined
  iconChecked?: S | undefined
  iconUnchecked?: S | undefined
}

export type SwitchInputProps = {}
