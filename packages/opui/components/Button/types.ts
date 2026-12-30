export type Props<Link = never> = {
  color?: "critical" | "primary" | undefined
  round?: boolean | undefined
  size?: "x-small" | "small" | "medium" | "large" | undefined
  variant?: "filled" | "outlined" | "tonal" | "transparent" | undefined
} & (
  | {
      as?: "a" | Link | undefined
      disabled?: boolean | undefined
      href: string
    }
  | {
      as?: "button" | undefined
      disabled?: boolean | undefined
      href?: string | undefined
    }
)

export type Slots<S> =
  | {
      "aria-label": string
      children?: S | undefined
    }
  | {
      "aria-labelledby": string
      children?: S | undefined
    }
  | {
      "aria-label"?: string | undefined
      "aria-labelledby"?: string | undefined
      children: S
    }
