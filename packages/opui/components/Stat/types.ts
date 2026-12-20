export type Props = {
  description?: string | undefined
  label?: string | undefined
  size?: "small" | "medium" | "large" | undefined
}

export type Slots<S> = {
  description?: string | S | undefined
  label?: string | S | undefined
}
