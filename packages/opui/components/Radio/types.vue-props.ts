import type { Slot } from "vue"
import type { DefaultSlots, ModelProps } from "../vue"
import type {
  Props as BaseProps,
  RadioInputProps as BaseRadioInputProps,
} from "./types"

export type RadioModel = string | number | boolean

export type Props = BaseProps

export type PropsWithModel<
  Model extends RadioModel | undefined = RadioModel | undefined,
> = Props & ModelProps<Model>

export type RadioInputProps = BaseRadioInputProps

export type RadioInputPropsWithModel<
  Model extends RadioModel | undefined = RadioModel | undefined,
> = RadioInputProps & ModelProps<Model>

export type Slots = { "end-text"?: Slot } & DefaultSlots
