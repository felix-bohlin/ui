import type { Slot } from "vue"
import type { DefaultSlots } from "../vue"
import type {
  Props as BaseProps,
  RadioInputProps as BaseRadioInputProps,
} from "./types"

export type Props = BaseProps

export type PropsWithModel = Props & { modelValue?: string | number | boolean }

export type RadioInputProps = BaseRadioInputProps

export type RadioInputPropsWithModel = RadioInputProps & {
  modelValue?: string | number | boolean
}

export type Slots = { "end-text"?: Slot } & DefaultSlots
