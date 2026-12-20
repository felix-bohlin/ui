import type { VNode } from "vue"
import type { DefaultSlots, ModelProps, RadioValue } from "../vue"
import type {
  Props as BaseProps,
  RadioInputProps as BaseRadioInputProps,
} from "./types"

export type RadioModel = string | number | boolean

export type Props = BaseProps

export type PropsWithModel<
  Model extends RadioModel | undefined = RadioModel | undefined,
> = Props &
  ModelProps<Model> & { value?: NoInfer<RadioValue<Model>> | undefined }

export type RadioInputProps = BaseRadioInputProps

export type RadioInputPropsWithModel<
  Model extends RadioModel | undefined = RadioModel | undefined,
> = RadioInputProps &
  ModelProps<Model> & { value?: NoInfer<RadioValue<Model>> | undefined }

export type Slots = { "end-text"?: (() => VNode[]) | undefined } & DefaultSlots
