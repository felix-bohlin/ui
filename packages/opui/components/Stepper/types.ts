export type StepperItemProps<Link = never> = {
  as?: Link | undefined
  completeLabel?: string | undefined
  current?: boolean | undefined
  description?: string | undefined
  errorLabel?: string | undefined
  href?: string | undefined
  label?: string | undefined
  state?: "complete" | "error" | undefined
}

export type Props = {
  complete?: boolean | undefined
  completeLabel?: string | undefined
  current?: number | undefined
  errorLabel?: string | undefined
  items?: StepperItemProps[] | undefined
  orientation?: "auto" | "horizontal" | "vertical" | undefined
  size?: "small" | "medium" | undefined
}

export type StepperItemSlots<S> = {
  description?: string | S | undefined
  iconComplete?: S | undefined
  label?: string | S | undefined
}
