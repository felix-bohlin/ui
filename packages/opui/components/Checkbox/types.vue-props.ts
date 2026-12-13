import type { Slot } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  CheckboxInputProps as BaseCheckboxInputProps,
  Props as BaseProps,
} from "./types"

export type CheckboxInputProps = BaseCheckboxInputProps

export type CheckboxInputPropsWithModel = CheckboxInputProps & {
  modelValue?: boolean | (string | number)[]
}

export type Props = BaseProps

export type PropsWithModel = Props & {
  modelValue?: boolean | (string | number)[]
}

export type Slots = { "end-text"?: Slot } & DefaultSlots
