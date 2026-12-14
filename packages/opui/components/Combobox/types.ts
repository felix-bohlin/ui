export type ComboboxItem = {
  label: string
  value?: string
}

export type Props = {
  for: string
  items?: (ComboboxItem | string)[]
  label?: string
}
