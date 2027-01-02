export type Props<Link = never> = {
  borderBottom?: boolean | undefined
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
      as?: undefined
      choice?: undefined
      disabled?: boolean | undefined
      href?: string | undefined
    }
  | {
      as: "button"
      choice?: undefined
      disabled?: boolean | undefined
      href?: string | undefined
    }
  | {
      as?: undefined
      choice?: "checkbox" | "radio" | "switch" | undefined
      disabled?: undefined
      href?: undefined
    }
)

export type Slots<S> = {
  actions?: S | undefined
  description?: string | S | undefined
  end?: S | undefined
  iconChecked?: S | undefined
  label?: string | S | undefined
  start?: S | undefined
  startActions?: S | undefined
  submenu?: S | undefined
}
