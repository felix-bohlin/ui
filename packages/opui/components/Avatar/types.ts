export type Props<Link = never> = {
  label?: string | undefined
  shape?: "circle" | "rounded" | "squared" | "squircle" | undefined
  size?: "x-small" | "small" | "medium" | "large" | undefined
  src?: string | undefined
  variant?: "filled" | "outlined" | "tonal" | undefined
} & (
  | {
      as?: "div" | undefined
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

export type Named =
  | { label: string }
  | { "aria-label": string }
  | { "aria-labelledby": string }

export type AvatarGroupProps =
  | { "aria-label": string }
  | { "aria-labelledby": string }
