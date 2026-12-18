export type MenuItem<Link = never> = {
  as?: Link
  borderTop?: boolean
  color?: "critical"
  disabled?: boolean
  href?: string
  keepOpen?: boolean
  label: string
  shortcut?: string
}

export type Props = {
  align?: "start" | "center" | "end"
  bordered?: boolean
  dense?: boolean
  id: string
  items?: MenuItem[]
  orientation?: "horizontal" | "vertical"
  popover?: "auto" | "manual"
  side?: "block-end" | "block-start" | "inline-end" | "inline-start"
}

export type Slots<S> = {
  iconChecked?: S
}

export type Context = {
  rootId?: string
}
