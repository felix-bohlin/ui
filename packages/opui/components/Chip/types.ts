export type Props<Link = never> = {
  color?: "accent" | undefined
  dot?: boolean | undefined
  label?: string | undefined
  multiline?: boolean | undefined
  severity?: "critical" | "info" | "neutral" | "success" | "warning" | undefined
  size?: "x-small" | "small" | "medium" | "large" | undefined
  variant?: "outlined" | "tonal" | undefined
} & (
  | {
      as?: "div" | "span" | undefined
      disabled?: undefined
      href?: undefined
    }
  | {
      as?: undefined
      disabled?: boolean | undefined
      href?: string | undefined
    }
  | {
      as?: "a" | Link | undefined
      disabled?: boolean | undefined
      href: string
    }
  | {
      as: "button"
      disabled?: boolean | undefined
      href?: string | undefined
    }
)

export type Slots<S> = {
  end?: S | undefined
  label?: string | S | undefined
  start?: S | undefined
}
