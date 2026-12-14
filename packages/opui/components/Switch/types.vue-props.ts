import type { Slot } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  Props as BaseProps,
  SwitchInputProps as BaseSwitchInputProps,
} from "./types"

export type Props = BaseProps

export type PropsWithModel = Props & {
  modelValue?: boolean | (string | number)[]
}

export type SwitchInputProps = BaseSwitchInputProps

export type SwitchInputPropsWithModel = SwitchInputProps & {
  modelValue?: boolean | (string | number)[]
}

export type Slots = {
  "end-text"?: Slot
  "icon-checked"?: Slot
  "icon-unchecked"?: Slot
} & DefaultSlots
