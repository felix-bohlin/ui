import type { ComboboxItem } from "./types"

export const comboboxOptions = (items: (ComboboxItem | string)[]) =>
  items.map((item) =>
    typeof item === "string"
      ? { label: item, value: item }
      : { label: item.label, value: item.value ?? item.label },
  )
