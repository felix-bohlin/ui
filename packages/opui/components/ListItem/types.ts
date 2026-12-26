export type Props<Link = never> = {
  borderTop?: boolean | undefined
  color?: "critical" | undefined
  description?: string | undefined
  for?: string | undefined
  inset?: boolean | undefined
  label?: string | undefined
} & (
  | {
      as?: "a" | Link | undefined
      choice?: undefined
      disabled?: boolean | undefined
      href: string
    }
  | {
      as: "button"
      choice?: undefined
      disabled?: boolean | undefined
      href?: undefined
    }
  | {
      as?: undefined
      choice?: "checkbox" | "radio" | "switch" | undefined
      disabled?: undefined
      href?: undefined
    }
)

export type Slots<S> = {
  description?: string | S | undefined
  end?: S | undefined
  iconChecked?: S | undefined
  label?: string | S | undefined
  start?: S | undefined
  submenu?: S | undefined
}
