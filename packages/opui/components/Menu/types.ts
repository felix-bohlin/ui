export type MenuItem<Link = never> = {
  as?: Link | undefined
  borderTop?: boolean | undefined
  color?: "critical" | undefined
  disabled?: boolean | undefined
  href?: string | undefined
  keepOpen?: boolean | undefined
  label: string
  shortcut?: string | undefined
}

export type Props = {
  align?: "start" | "center" | "end" | undefined
  bordered?: boolean | undefined
  dense?: boolean | undefined
  id: string
  items?: MenuItem[] | undefined
  orientation?: "horizontal" | "vertical" | undefined
  popover?: "auto" | "manual" | undefined
  side?: "block-end" | "block-start" | "inline-end" | "inline-start" | undefined
}

export type Slots<S> = {
  iconChecked?: S | undefined
}

export type Context = {
  rootId?: string | undefined
}
