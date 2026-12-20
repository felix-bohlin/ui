import type { Slot } from "vue"
import type { Props as BaseProps } from "./types"

export type Props = BaseProps

export type Slots = {
  "icon-checked"?: Slot | undefined
  "icon-unchecked"?: Slot | undefined
}
