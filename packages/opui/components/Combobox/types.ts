export type ComboboxItem = {
  label: string
  value?: string | undefined
}

export type Props = {
  for: string
  items?: (ComboboxItem | string)[] | undefined
  label?: string | undefined
}
