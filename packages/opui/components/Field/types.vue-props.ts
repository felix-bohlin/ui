import type { Slot } from "vue"
import type { DefaultSlots } from "../vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps

export type Slots = {
  bottom?: Slot | undefined
  end?: Slot | undefined
  "end-text"?: Slot | undefined
  label?: Slot | undefined
  start?: Slot | undefined
  "start-text"?: Slot | undefined
  top?: Slot | undefined
} & DefaultSlots
