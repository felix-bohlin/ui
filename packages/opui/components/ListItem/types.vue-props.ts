import type { Component, Slot } from "vue"
import type { DefaultSlots } from "../vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps<Component>

export type Slots = {
  description?: Slot | undefined
  end?: Slot | undefined
  "icon-checked"?: Slot | undefined
  label?: Slot | undefined
  start?: Slot | undefined
  submenu?: Slot | undefined
} & DefaultSlots
